import confetti from 'canvas-confetti'
import { Clock, Trophy } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { ChoiceButtons } from '../components/ChoiceButtons'
import { Diagram } from '../components/Diagram'
import { ReadAloudButton } from '../components/ReadAloudButton'
import { Scratchpad } from '../components/Scratchpad'
import { TopBar } from '../components/TopBar'
import { useBookmark } from '../context/BookmarkContext'
import { useProgress } from '../context/ProgressContext'
import type { ExamSessionBookmark, MockExam } from '../data/types'
import { playClick, playCorrect, playFanfare, playIncorrect } from '../lib/audio'
import { clearCheckpoint, examKey, medalForExamScore, upsertExamProgress } from '../lib/storage'

interface Props {
  exam: MockExam
  onHome: () => void
  initialBookmark?: ExamSessionBookmark
}

export function MockExamView({ exam, onHome, initialBookmark }: Props) {
  const { progress, updateProgress, toggleMute } = useProgress()
  const { registerSnapshot } = useBookmark()
  const [index, setIndex] = useState(initialBookmark?.index ?? 0)
  const [answers, setAnswers] = useState(initialBookmark?.answers ?? {})
  const [selected, setSelected] = useState<string | null>(null)
  const [timerOn, setTimerOn] = useState(initialBookmark?.timerOn ?? false)
  const [seconds, setSeconds] = useState(initialBookmark?.seconds ?? 0)
  const [done, setDone] = useState(initialBookmark?.done ?? false)

  useEffect(() => {
    registerSnapshot(() => {
      if (done) return null
      return {
        savedAt: new Date().toISOString(),
        label: `Exam ${exam.examNumber} · Question ${index + 1}/24`,
        screen: { name: 'exam', examNumber: exam.examNumber },
        exam: { index, answers, seconds, timerOn, done },
      }
    })
    return () => registerSnapshot(null)
  }, [registerSnapshot, exam.examNumber, index, answers, seconds, timerOn, done])

  const question = exam.questions[index]!
  const maxScore = useMemo(
    () => exam.questions.reduce((s, q) => s + q.tier, 0),
    [exam.questions],
  )

  useEffect(() => {
    if (!timerOn || done) return
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => window.clearInterval(id)
  }, [timerOn, done])

  const submitChoice = (choiceId: typeof question.correctId) => {
    setSelected(choiceId)
    const correct = choiceId === question.correctId
    if (correct) playCorrect()
    else playIncorrect()
    const next = {
      ...answers,
      [question.id]: { correct, choiceId },
    }
    setAnswers(next)

    window.setTimeout(() => {
      if (index >= exam.questions.length - 1) {
        finish(next)
      } else {
        setIndex((i) => i + 1)
        setSelected(null)
      }
    }, 650)
  }

  const finish = (finalAnswers: typeof answers) => {
    const correctByTier = { 3: 0, 4: 0, 5: 0 }
    let score = 0
    for (const q of exam.questions) {
      const ans = finalAnswers[q.id]
      if (ans?.correct) {
        score += q.tier
        correctByTier[q.tier] += 1
      }
    }
    updateProgress((p) => {
      const withExam = upsertExamProgress(p, examKey(exam.examNumber), {
        completed: true,
        score,
        maxScore,
        correctByTier,
        timeSeconds: seconds,
        completedAt: new Date().toISOString(),
        answers: finalAnswers,
      })
      return clearCheckpoint(withExam)
    })
    setDone(true)
    playFanfare()
    void confetti({ particleCount: 160, spread: 80, origin: { y: 0.6 } })
  }

  const score = Object.entries(answers).reduce((s, [id, a]) => {
    if (!a.correct) return s
    const q = exam.questions.find((x) => x.id === id)
    return s + (q?.tier ?? 0)
  }, 0)

  const medal = medalForExamScore(score, maxScore)
  const answered = Object.keys(answers).length

  if (done) {
    return (
      <div className="mx-auto max-w-3xl px-3 pb-10 pt-3">
        <TopBar title={exam.title} muted={progress.muted} onToggleMute={toggleMute} onBack={onHome} />
        <div className="card-panel animate-pop p-6 text-center">
          <Trophy className="mx-auto h-16 w-16 text-amber-500" />
          <h2 className="mt-3 text-3xl font-black text-slate-800">Exam Complete!</h2>
          <p className="mt-2 text-4xl font-black text-amber-500">
            {score} / {maxScore}
          </p>
          <p className="mt-3 text-xl font-extrabold text-slate-700">
            Medal tier: {medal.medal} · ~{medal.percentile}th percentile
          </p>
          <p className="mt-2 font-bold text-slate-500">
            Time: {Math.floor(seconds / 60)}m {seconds % 60}s
          </p>
          <button type="button" className="chunky-btn mt-6 bg-sky-500 px-8 text-white" onClick={onHome}>
            Back to Map
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl px-3 pb-10 pt-3">
      <TopBar
        title={`Exam ${exam.examNumber}`}
        muted={progress.muted}
        onToggleMute={toggleMute}
        onBack={onHome}
        showSave
        rightSlot={
          <button
            type="button"
            className="chunky-btn inline-flex min-h-[48px] items-center gap-1 bg-slate-100 px-3 text-sm text-slate-700"
            onClick={() => {
              playClick()
              setTimerOn((v) => !v)
            }}
          >
            <Clock className="h-4 w-4" />
            {timerOn ? `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}` : 'Timer'}
          </button>
        }
      />

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-3xl bg-white/70 px-4 py-3 font-extrabold text-slate-700">
        <span>
          Question {index + 1} / 24 · {question.tier}★
        </span>
        <span>
          Pacing {answered}/24 · Score {score}
        </span>
      </div>

      <section className="card-panel mb-4 p-5">
        <p className="text-xl font-black text-slate-800 sm:text-2xl">{question.prompt}</p>
        <div className="mt-3">
          <ReadAloudButton text={question.prompt} />
        </div>
        {question.diagram ? (
          <div className="mt-3">
            <Diagram config={question.diagram} />
          </div>
        ) : null}
        <Scratchpad />
      </section>

      <ChoiceButtons
        choices={question.choices}
        selectedId={selected}
        onSelect={submitChoice}
      />
    </div>
  )
}
