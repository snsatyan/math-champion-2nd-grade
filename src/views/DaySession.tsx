import confetti from 'canvas-confetti'
import { Star, Trophy } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { ChoiceButtons } from '../components/ChoiceButtons'
import { CoachCorner } from '../components/CoachCorner'
import { Diagram } from '../components/Diagram'
import { ReadAloudButton } from '../components/ReadAloudButton'
import { Scratchpad } from '../components/Scratchpad'
import { TopBar } from '../components/TopBar'
import { useBookmark } from '../context/BookmarkContext'
import { useProgress } from '../context/ProgressContext'
import { misconceptionForQuestion } from '../data/misconceptions'
import type { DayLesson, DaySessionBookmark, Question } from '../data/types'
import { playCorrect, playFanfare, playIncorrect } from '../lib/audio'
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

export function DaySession({ lesson, stage, onStage, onHome, initialBookmark }: Props) {
  const { progress, updateProgress, toggleMute } = useProgress()
  const { registerSnapshot } = useBookmark()
  const [qIndex, setQIndex] = useState(initialBookmark?.qIndex ?? 0)
  const [attempts, setAttempts] = useState(initialBookmark?.attempts ?? 0)
  const [feedback, setFeedback] = useState(initialBookmark?.feedback ?? 'none')
  const [selected, setSelected] = useState<string | null>(initialBookmark?.selected ?? null)
  const [results, setResults] = useState(
    initialBookmark?.results ??
      ({} as Record<string, { correct: boolean; attempts: number; stars: number; tier: 3 | 4 | 5 }>),
  )
  const [clinicId, setClinicId] = useState<string | null>(initialBookmark?.clinicId ?? null)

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
        label: `Week ${lesson.week} Day ${lesson.day} · ${stepLabel}`,
        screen: { name: 'day', week: lesson.week, day: lesson.day, stage },
        day: {
          qIndex,
          attempts,
          feedback,
          selected,
          results,
          clinicId,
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
  ])

  const question = lesson.questions[qIndex]!
  const maxStars = useMemo(
    () => lesson.questions.reduce((s, q) => s + q.tier, 0),
    [lesson.questions],
  )

  const awardStars = (q: Question, attemptCount: number) => {
    if (attemptCount <= 1) return q.tier
    return q.tier / 2
  }

  const finishDay = (finalResults: typeof results) => {
    const starsEarned = Object.values(finalResults).reduce((s, r) => s + r.stars, 0)
    const correctCount = Object.values(finalResults).filter((r) => r.correct).length
    updateProgress((p) => {
      const withDay = upsertDayProgress(p, dayKey(lesson.week, lesson.day), {
        completed: true,
        starsEarned,
        maxStars,
        accuracy: Math.round((correctCount / lesson.questions.length) * 100),
        answers: finalResults,
        completedAt: new Date().toISOString(),
      })
      return clearCheckpoint(withDay)
    })
    playFanfare()
    void confetti({ particleCount: 120, spread: 70, origin: { y: 0.65 } })
    onStage('summary')
  }

  const handleAnswer = (choiceId: Question['correctId']) => {
    if (feedback === 'correct' || feedback === 'solved' || clinicId) return
    setSelected(choiceId)
    const nextAttempts = attempts + 1

    if (choiceId === question.correctId) {
      const stars = awardStars(question, nextAttempts)
      const entry = { correct: true, attempts: nextAttempts, stars, tier: question.tier }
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

    const entry = { correct: false, attempts: 2, stars: 0, tier: question.tier }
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
    // Continue day after clearing the tagged trap
    if (qIndex >= lesson.questions.length - 1) {
      finishDay(results)
      return
    }
    setQIndex((i) => i + 1)
    setAttempts(0)
    setFeedback('none')
    setSelected(null)
  }

  const goNext = () => {
    if (qIndex >= lesson.questions.length - 1) {
      finishDay(results)
      return
    }
    setQIndex((i) => i + 1)
    setAttempts(0)
    setFeedback('none')
    setSelected(null)
  }

  const starsEarned = Object.values(results).reduce((s, r) => s + r.stars, 0)

  return (
    <div className="mx-auto max-w-3xl px-3 pb-10 pt-3">
      <TopBar
        title={
          clinicId
            ? 'Confusion Clinic'
            : `Week ${lesson.week} · Day ${lesson.day}`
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

      {!clinicId && stage === 'coach' ? (
        <CoachCorner lesson={lesson} onStartPractice={() => onStage('practice')} />
      ) : null}

      {!clinicId && stage === 'practice' ? (
        <div className="animate-pop space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {lesson.questions.map((q, i) => (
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
                {qIndex >= lesson.questions.length - 1 ? 'See Day Summary' : 'Next Question'}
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
              <p className="mt-2 text-sm font-bold text-violet-800">
                Confusion Clinic will reteach this trick, then drill until you get {2} correct in a row.
              </p>
              <button type="button" className="chunky-btn mt-3 bg-violet-500 px-5 text-white" onClick={enterClinic}>
                Open Confusion Clinic
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      {!clinicId && stage === 'summary' ? (
        <div className="animate-pop card-panel p-6 text-center">
          <Trophy className="mx-auto h-16 w-16 text-amber-500" />
          <h2 className="mt-3 text-3xl font-black text-slate-800">Day Complete!</h2>
          <p className="mt-2 text-lg font-bold text-slate-600">{lesson.title}</p>
          <p className="mt-4 text-4xl font-black text-amber-500">
            {Math.round(starsEarned)} / {maxStars} ★
          </p>
          <button type="button" className="chunky-btn mt-6 bg-sky-500 px-8 text-white" onClick={onHome}>
            Back to Adventure Map
          </button>
        </div>
      ) : null}
    </div>
  )
}
