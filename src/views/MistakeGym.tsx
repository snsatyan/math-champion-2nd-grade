import confetti from 'canvas-confetti'
import { useMemo, useState } from 'react'
import { ChoiceButtons } from '../components/ChoiceButtons'
import { Diagram } from '../components/Diagram'
import { ReadAloudButton } from '../components/ReadAloudButton'
import { Scratchpad } from '../components/Scratchpad'
import { TopBar } from '../components/TopBar'
import { useProgress } from '../context/ProgressContext'
import { findQuestionById } from '../data/curriculum'
import type { Question } from '../data/types'
import { playCorrect, playIncorrect } from '../lib/audio'
import { resolveMistake } from '../lib/storage'

interface Props {
  onHome: () => void
}

export function MistakeGym({ onHome }: Props) {
  const { progress, updateProgress, toggleMute } = useProgress()
  const open = useMemo(
    () => progress.mistakes.filter((m) => !m.resolved && (m.tier === 4 || m.tier === 5)),
    [progress.mistakes],
  )
  const [activeId, setActiveId] = useState<string | null>(open[0]?.questionId ?? null)
  const [feedback, setFeedback] = useState<'none' | 'wrong' | 'correct'>('none')
  const [selected, setSelected] = useState<string | null>(null)

  const question: Question | null = activeId ? findQuestionById(activeId) : null

  return (
    <div className="mx-auto max-w-3xl px-3 pb-10 pt-3">
      <TopBar
        title="Mistake Gym"
        muted={progress.muted}
        onToggleMute={toggleMute}
        onBack={onHome}
      />

      {open.length === 0 ? (
        <div className="card-panel p-6 text-center">
          <p className="text-2xl font-black text-slate-800">No tough misses right now!</p>
          <p className="mt-2 font-bold text-slate-600">
            Missed 4- and 5-point questions will show up here for rematch practice.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {open.map((m) => (
              <button
                key={m.questionId}
                type="button"
                className={`chunky-btn px-3 text-sm ${
                  activeId === m.questionId ? 'bg-rose-500 text-white' : 'bg-white text-slate-700'
                }`}
                onClick={() => {
                  setActiveId(m.questionId)
                  setFeedback('none')
                  setSelected(null)
                }}
              >
                {m.tier}★ · {m.topic}
              </button>
            ))}
          </div>

          {question ? (
            <>
              <section className="card-panel p-5">
                <p className="text-xl font-black text-slate-800">{question.prompt}</p>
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
                disabled={feedback === 'correct'}
                selectedId={selected}
                correctId={question.correctId}
                showResult={feedback !== 'none'}
                onSelect={(id) => {
                  setSelected(id)
                  if (id === question.correctId) {
                    setFeedback('correct')
                    playCorrect()
                    void confetti({ particleCount: 70, spread: 50, origin: { y: 0.7 } })
                    updateProgress((p) => resolveMistake(p, question.id))
                  } else {
                    setFeedback('wrong')
                    playIncorrect()
                  }
                }}
              />
              {feedback === 'wrong' ? (
                <div className="rounded-3xl bg-amber-100 p-4 font-extrabold text-amber-900">
                  Hint: {question.hint}
                </div>
              ) : null}
              {feedback === 'correct' ? (
                <div className="rounded-3xl bg-emerald-100 p-4 font-extrabold text-emerald-900">
                  Fixed! {question.explanation}
                </div>
              ) : null}
            </>
          ) : (
            <p className="font-bold text-slate-600">Question data missing for this entry.</p>
          )}
        </div>
      )}
    </div>
  )
}
