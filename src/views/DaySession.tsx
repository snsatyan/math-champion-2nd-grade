import confetti from 'canvas-confetti'
import { RefreshCw, Star, Trophy } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { AttemptHistory } from '../components/AttemptHistory'
import { ChoiceButtons } from '../components/ChoiceButtons'
import { CoachCorner } from '../components/CoachCorner'
import { Diagram } from '../components/Diagram'
import { ReadAloudButton } from '../components/ReadAloudButton'
import { Scratchpad } from '../components/Scratchpad'
import { TopBar } from '../components/TopBar'
import { useBookmark } from '../context/BookmarkContext'
import { useProgress } from '../context/ProgressContext'
import { findQuestionById } from '../data/curriculum'
import { misconceptionForQuestion } from '../data/misconceptions'
import type {
  DayAnswerRecord,
  DayAttemptRecord,
  DayLesson,
  DayProgress,
  DaySessionBookmark,
  Question,
} from '../data/types'
import { playClick, playCorrect, playFanfare, playIncorrect } from '../lib/audio'
import {
  buildRetakeQuestions,
  RETAKE_THRESHOLD,
  scorePercent,
} from '../lib/retake'
import {
  clearCheckpoint,
  dayKey,
  logMistake,
  tagMisconception,
  upsertDayProgress,
} from '../lib/storage'
import { MisconceptionClinic } from './MisconceptionClinic'

interface Props {
  lesson: DayLesson
  stage: 'coach' | 'practice' | 'summary'
  onStage: (stage: 'coach' | 'practice' | 'summary') => void
  onHome: () => void
  initialBookmark?: DaySessionBookmark
}

function snapshotQuestions(questions: Question[]): DayAttemptRecord['questions'] {
  return questions.map((q) => ({
    id: q.id,
    prompt: q.prompt,
    choices: q.choices,
    correctId: q.correctId,
    explanation: q.explanation,
    hint: q.hint,
    tier: q.tier,
    topic: q.topic,
  }))
}

function resolveQuestionsFromIds(ids: string[] | undefined, fallback: Question[]): Question[] {
  if (!ids?.length) return fallback
  const resolved = ids
    .map((id) => {
      const base = id.split('__r')[0]!
      const found = findQuestionById(base) ?? findQuestionById(id)
      if (!found) return null
      return { ...found, id }
    })
    .filter(Boolean) as Question[]
  return resolved.length === 5 ? resolved : fallback
}

/** Prefer saved attemptHistory; otherwise rebuild one run from legacy day answers. */
function seedHistory(prior: DayProgress | undefined, lesson: DayLesson): DayAttemptRecord[] {
  if (prior?.attemptHistory && prior.attemptHistory.length > 0) return prior.attemptHistory
  if (!prior?.completed || !prior.answers || Object.keys(prior.answers).length === 0) return []
  return [
    {
      round: 1,
      completedAt: prior.completedAt ?? new Date().toISOString(),
      starsEarned: prior.starsEarned,
      maxStars: prior.maxStars,
      scorePercent: scorePercent(prior.starsEarned, prior.maxStars),
      questions: snapshotQuestions([...lesson.questions]),
      answers: prior.answers,
    },
  ]
}

export function DaySession({ lesson, stage, onStage, onHome, initialBookmark }: Props) {
  const { progress, updateProgress, toggleMute } = useProgress()
  const { registerSnapshot } = useBookmark()
  const key = dayKey(lesson.week, lesson.day)
  const prior = progress.days[key]
  const priorHistory = seedHistory(prior, lesson)
  const isRestart = Boolean(prior?.completed) && !initialBookmark

  const initialUsed =
    prior?.usedQuestionIds?.length
      ? prior.usedQuestionIds
      : lesson.questions.map((q) => q.id.split('__r')[0]!)
  const initialRound =
    initialBookmark?.retakeRound ??
    (isRestart ? Math.max(1, priorHistory.length) : 0)

  const [qIndex, setQIndex] = useState(initialBookmark?.qIndex ?? 0)
  const [attempts, setAttempts] = useState(initialBookmark?.attempts ?? 0)
  const [feedback, setFeedback] = useState(initialBookmark?.feedback ?? 'none')
  const [selected, setSelected] = useState<string | null>(initialBookmark?.selected ?? null)
  const [results, setResults] = useState<Record<string, DayAnswerRecord>>(
    initialBookmark?.results ?? {},
  )
  const [clinicId, setClinicId] = useState<string | null>(initialBookmark?.clinicId ?? null)
  const [retakeRound, setRetakeRound] = useState(initialRound)
  const [usedIds, setUsedIds] = useState<string[]>(initialUsed)
  const [history, setHistory] = useState<DayAttemptRecord[]>(priorHistory)
  const [summaryAccuracy, setSummaryAccuracy] = useState(
    priorHistory[priorHistory.length - 1]?.scorePercent ?? prior?.accuracy ?? 100,
  )

  const [activeQuestions, setActiveQuestions] = useState<Question[]>(() => {
    if (initialBookmark?.activeQuestionIds) {
      return resolveQuestionsFromIds(initialBookmark.activeQuestionIds, [...lesson.questions])
    }
    if (isRestart) {
      return buildRetakeQuestions(lesson, initialUsed, initialRound)
    }
    return [...lesson.questions]
  })

  // Persist legacy history seed + mark current restart set as used so the next run differs.
  useEffect(() => {
    if (!isRestart || initialBookmark) return
    const bases = activeQuestions.map((q) => q.id.split('__r')[0]!)
    const nextUsed = [...new Set([...usedIds, ...bases])]
    setUsedIds(nextUsed)
    updateProgress((p) => {
      const existing = p.days[key]
      if (!existing) return p
      return upsertDayProgress(p, key, {
        ...existing,
        attemptHistory: history,
        usedQuestionIds: nextUsed,
      })
    })
    // mount-only seed
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    registerSnapshot(() => {
      const stepLabel =
        stage === 'coach'
          ? 'Coach’s Corner'
          : stage === 'summary'
            ? 'Day Summary'
            : clinicId
              ? 'Confusion Clinic'
              : `Question ${qIndex + 1}`
      return {
        savedAt: new Date().toISOString(),
        label: `Week ${lesson.week} Day ${lesson.day} · ${stepLabel}${retakeRound ? ` · Run ${retakeRound + 1}` : ''}`,
        screen: { name: 'day', week: lesson.week, day: lesson.day, stage },
        day: {
          qIndex,
          attempts,
          feedback,
          selected,
          results,
          clinicId,
          retakeRound,
          activeQuestionIds: activeQuestions.map((q) => q.id),
        },
      }
    })
    return () => registerSnapshot(null)
  }, [
    registerSnapshot,
    lesson.week,
    lesson.day,
    stage,
    qIndex,
    attempts,
    feedback,
    selected,
    results,
    clinicId,
    retakeRound,
    activeQuestions,
  ])

  const question = activeQuestions[qIndex]!
  const maxStars = useMemo(
    () => activeQuestions.reduce((s, q) => s + q.tier, 0),
    [activeQuestions],
  )

  const awardStars = (q: Question, attemptCount: number) => {
    if (attemptCount <= 1) return q.tier
    return q.tier / 2
  }

  const archiveCurrentRun = (finalResults: Record<string, DayAnswerRecord>): DayAttemptRecord => {
    const starsEarned = Object.values(finalResults).reduce((s, r) => s + r.stars, 0)
    return {
      round: (history[history.length - 1]?.round ?? 0) + 1,
      completedAt: new Date().toISOString(),
      starsEarned,
      maxStars,
      scorePercent: scorePercent(starsEarned, maxStars),
      questions: snapshotQuestions(activeQuestions),
      answers: finalResults,
    }
  }

  const finishDay = (finalResults: Record<string, DayAnswerRecord>) => {
    const runStars = Object.values(finalResults).reduce((s, r) => s + r.stars, 0)
    const correctCount = Object.values(finalResults).filter((r) => r.correct).length
    const accuracy = Math.round((correctCount / activeQuestions.length) * 100)
    const pct = scorePercent(runStars, maxStars)
    const archived = archiveCurrentRun(finalResults)
    const nextHistory = [...history, archived]
    const nextUsed = [
      ...new Set([
        ...usedIds,
        ...activeQuestions.map((q) => q.id.split('__r')[0]!),
      ]),
    ]
    const bestStars = Math.max(prior?.starsEarned ?? 0, runStars)
    const bestAccuracy = Math.max(prior?.accuracy ?? 0, accuracy)
    setHistory(nextHistory)
    setUsedIds(nextUsed)
    setSummaryAccuracy(pct)
    updateProgress((p) => {
      const withDay = upsertDayProgress(p, key, {
        completed: true,
        starsEarned: bestStars,
        maxStars,
        accuracy: bestAccuracy,
        answers: finalResults,
        completedAt: new Date().toISOString(),
        attemptHistory: nextHistory,
        usedQuestionIds: nextUsed,
      })
      return clearCheckpoint(withDay)
    })
    playFanfare()
    void confetti({ particleCount: 120, spread: 70, origin: { y: 0.65 } })
    onStage('summary')
  }

  const startNewQuestionSet = (fromSummaryRetake: boolean) => {
    playClick()
    // If abandoning an in-progress run mid-day restart already archived on finish;
    // for summary retake, current results already archived in finishDay.
    const nextRound = retakeRound + 1
    const exclude = [
      ...usedIds,
      ...activeQuestions.map((q) => q.id.split('__r')[0]!),
    ]
    const fresh = buildRetakeQuestions(lesson, exclude, nextRound)
    setUsedIds((prev) => [...new Set([...prev, ...exclude, ...fresh.map((q) => q.id.split('__r')[0]!)])])
    setActiveQuestions(fresh)
    setRetakeRound(nextRound)
    setQIndex(0)
    setAttempts(0)
    setFeedback('none')
    setSelected(null)
    setResults({})
    setClinicId(null)
    onStage(fromSummaryRetake ? 'practice' : 'coach')
  }

  const handleAnswer = (choiceId: Question['correctId']) => {
    if (feedback === 'correct' || feedback === 'solved' || clinicId) return
    setSelected(choiceId)
    const nextAttempts = attempts + 1

    if (choiceId === question.correctId) {
      const stars = awardStars(question, nextAttempts)
      const entry: DayAnswerRecord = {
        correct: true,
        attempts: nextAttempts,
        stars,
        tier: question.tier,
        choiceId,
      }
      const nextResults = { ...results, [question.id]: entry }
      setResults(nextResults)
      setAttempts(nextAttempts)
      setFeedback('correct')
      playCorrect()
      void confetti({ particleCount: 80, spread: 55, origin: { y: 0.7 } })
      return
    }

    playIncorrect()
    if (nextAttempts === 1) {
      setAttempts(1)
      setFeedback('hint')
      return
    }

    const entry: DayAnswerRecord = {
      correct: false,
      attempts: 2,
      stars: 0,
      tier: question.tier,
      choiceId,
    }
    const nextResults = { ...results, [question.id]: entry }
    setResults(nextResults)
    setAttempts(2)
    setFeedback('solved')

    const misconception = misconceptionForQuestion(question)
    updateProgress((p) => {
      let next = logMistake(p, {
        questionId: question.id,
        week: lesson.week,
        day: lesson.day,
        prompt: question.prompt,
        topic: question.topic,
        tier: question.tier,
        misconceptionId: misconception.id,
      })
      next = tagMisconception(next, {
        misconceptionId: misconception.id,
        topic: question.topic,
        questionId: question.id,
      })
      return next
    })
  }

  const enterClinic = () => {
    const misconception = misconceptionForQuestion(question)
    setClinicId(misconception.id)
  }

  const resumeAfterClinic = () => {
    setClinicId(null)
    if (qIndex >= activeQuestions.length - 1) {
      finishDay(results)
      return
    }
    setQIndex((i) => i + 1)
    setAttempts(0)
    setFeedback('none')
    setSelected(null)
  }

  const goNext = () => {
    if (qIndex >= activeQuestions.length - 1) {
      finishDay(results)
      return
    }
    setQIndex((i) => i + 1)
    setAttempts(0)
    setFeedback('none')
    setSelected(null)
  }

  const starsEarned = Object.values(results).reduce((s, r) => s + r.stars, 0)
  const needsRetake = summaryAccuracy < RETAKE_THRESHOLD

  return (
    <div className="mx-auto max-w-3xl px-3 pb-10 pt-3">
      <TopBar
        title={
          clinicId
            ? 'Confusion Clinic'
            : `Week ${lesson.week} · Day ${lesson.day}${retakeRound ? ` · Run ${retakeRound + 1}` : ''}`
        }
        muted={progress.muted}
        onToggleMute={toggleMute}
        onBack={onHome}
        showSave={stage !== 'summary'}
        rightSlot={
          <div className="hidden items-center gap-1 rounded-2xl bg-amber-100 px-3 py-2 text-sm font-extrabold text-amber-800 sm:flex">
            <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
            {Math.round(starsEarned)}
          </div>
        }
      />

      {clinicId ? (
        <MisconceptionClinic
          misconceptionId={clinicId}
          embedded
          onHome={onHome}
          onCleared={() => {
            window.setTimeout(resumeAfterClinic, 900)
          }}
        />
      ) : null}

      {!clinicId && history.length > 0 && stage !== 'summary' ? (
        <div className="mb-4">
          <AttemptHistory attempts={history} />
        </div>
      ) : null}

      {!clinicId && stage === 'coach' ? (
        <>
          {retakeRound > 0 || isRestart ? (
            <div className="mb-4 rounded-3xl bg-sky-100 px-4 py-3 text-base font-extrabold text-sky-900">
              New question set for this concept! Previous Q&A stays in “Previous Q&A” above.
            </div>
          ) : null}
          <CoachCorner lesson={lesson} onStartPractice={() => onStage('practice')} />
        </>
      ) : null}

      {!clinicId && stage === 'practice' ? (
        <div className="animate-pop space-y-4">
          {retakeRound > 0 ? (
            <div className="rounded-3xl bg-amber-100 px-4 py-3 text-base font-extrabold text-amber-900">
              Run #{retakeRound + 1}: brand-new questions — same concept. Aim for {RETAKE_THRESHOLD}%+!
            </div>
          ) : null}
          <div className="flex flex-wrap items-center gap-2">
            {activeQuestions.map((q, i) => (
              <div
                key={q.id}
                className={`rounded-full px-3 py-1 text-sm font-extrabold ${
                  i === qIndex
                    ? 'bg-sky-500 text-white'
                    : results[q.id]
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-white/70 text-slate-500'
                }`}
              >
                Q{i + 1} · {q.tier}★
              </div>
            ))}
          </div>

          <section className="card-panel p-5">
            <div className="mb-2 inline-flex rounded-full bg-rose-100 px-3 py-1 text-sm font-extrabold text-rose-700">
              {question.tier}-Point Tier
              {qIndex === 4 ? ' · Boss Puzzle' : qIndex < 2 ? ' · Warm-Up' : ' · Strategy'}
            </div>
            <p className="text-xl font-black leading-snug text-slate-800 sm:text-2xl">{question.prompt}</p>
            <div className="mt-3">
              <ReadAloudButton text={question.prompt} />
            </div>
            {question.diagram ? (
              <div className="mt-4">
                <Diagram config={question.diagram} />
              </div>
            ) : null}
            <Scratchpad />
          </section>

          <ChoiceButtons
            choices={question.choices}
            disabled={feedback === 'correct' || feedback === 'solved'}
            selectedId={selected}
            correctId={question.correctId}
            showResult={feedback === 'correct' || feedback === 'solved'}
            onSelect={handleAnswer}
          />

          {feedback === 'hint' ? (
            <div className="animate-pop rounded-3xl bg-amber-100 p-4 text-base font-extrabold text-amber-900">
              Hint (try again for half stars!): {question.hint}
              {question.trapNote ? (
                <p className="mt-2 text-sm font-bold text-amber-800">Trap watch: {question.trapNote}</p>
              ) : null}
            </div>
          ) : null}

          {feedback === 'correct' ? (
            <div className="animate-pop rounded-3xl bg-emerald-100 p-4">
              <p className="text-xl font-black text-emerald-800">
                Champion move! +{awardStars(question, attempts)} stars
              </p>
              <p className="mt-2 text-base font-bold text-emerald-900">{question.explanation}</p>
              <button type="button" className="chunky-btn mt-3 bg-emerald-500 px-5 text-white" onClick={goNext}>
                {qIndex >= activeQuestions.length - 1 ? 'See Day Summary' : 'Next Question'}
              </button>
            </div>
          ) : null}

          {feedback === 'solved' ? (
            <div className="animate-pop rounded-3xl bg-violet-100 p-4">
              <p className="text-xl font-black text-violet-900">Trap tagged — let&apos;s clear it</p>
              <p className="mt-2 text-base font-bold text-violet-900">
                Misconception: <span className="underline">{misconceptionForQuestion(question).title}</span>
              </p>
              <p className="mt-2 text-base font-bold text-slate-800">{question.explanation}</p>
              <button type="button" className="chunky-btn mt-3 bg-violet-500 px-5 text-white" onClick={enterClinic}>
                Open Confusion Clinic
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      {!clinicId && stage === 'summary' ? (
        <div className="animate-pop space-y-4">
          <div className="card-panel p-6 text-center">
            <Trophy className="mx-auto h-16 w-16 text-amber-500" />
            <h2 className="mt-3 text-3xl font-black text-slate-800">
              {needsRetake ? 'Almost there!' : 'Day Complete!'}
            </h2>
            <p className="mt-2 text-lg font-bold text-slate-600">{lesson.title}</p>
            <p className="mt-4 text-4xl font-black text-amber-500">
              {Math.round(starsEarned)} / {maxStars} ★
            </p>
            <p className="mt-2 text-xl font-extrabold text-slate-700">Score {summaryAccuracy}%</p>

            {needsRetake ? (
              <div className="mt-4 rounded-3xl bg-amber-50 p-4 text-left">
                <p className="text-base font-extrabold text-amber-900">
                  Champions aim for {RETAKE_THRESHOLD}%+. Retake with a brand-new set — your previous
                  Q&A stays saved below.
                </p>
                <button
                  type="button"
                  className="chunky-btn mt-4 inline-flex w-full items-center justify-center gap-2 bg-amber-500 px-5 text-white"
                  onClick={() => startNewQuestionSet(true)}
                >
                  <RefreshCw className="h-5 w-5" />
                  Retake with New Questions
                </button>
              </div>
            ) : (
              <p className="mt-3 font-bold text-emerald-700">Great mastery on this concept!</p>
            )}

            <button
              type="button"
              className="chunky-btn mt-4 inline-flex w-full items-center justify-center gap-2 bg-violet-500 px-5 text-white"
              onClick={() => startNewQuestionSet(false)}
            >
              <RefreshCw className="h-5 w-5" />
              Restart Day with New Questions
            </button>

            <button type="button" className="chunky-btn mt-4 bg-sky-500 px-8 text-white" onClick={onHome}>
              Back to Adventure Map
            </button>
          </div>

          <AttemptHistory attempts={history} />
        </div>
      ) : null}
    </div>
  )
}
