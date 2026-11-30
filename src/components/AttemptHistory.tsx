import { BookOpen, CheckCircle2, XCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { DayAttemptRecord } from '../data/types'
import { playClick } from '../lib/audio'

interface Props {
  attempts: DayAttemptRecord[]
}

export function AttemptHistory({ attempts }: Props) {
  const [open, setOpen] = useState(false)
  const [round, setRound] = useState(Math.max(0, attempts.length - 1))

  useEffect(() => {
    setRound(Math.max(0, attempts.length - 1))
  }, [attempts.length])

  if (attempts.length === 0) return null

  const attempt = attempts[Math.max(0, Math.min(round, attempts.length - 1))]!

  return (
    <div className="card-panel overflow-hidden">
      <button
        type="button"
        className="flex w-full items-center justify-between px-4 py-3 text-left"
        onClick={() => {
          playClick()
          setOpen((v) => !v)
        }}
      >
        <span className="inline-flex items-center gap-2 text-lg font-extrabold text-slate-800">
          <BookOpen className="h-5 w-5 text-sky-500" />
          Previous Q&A ({attempts.length})
        </span>
        <span className="text-sky-600 font-extrabold">{open ? 'Hide' : 'Show'}</span>
      </button>

      {open ? (
        <div className="border-t border-sky-100 px-4 pb-4 pt-3 space-y-3">
          <div className="flex flex-wrap gap-2">
            {attempts.map((a, i) => (
              <button
                key={a.round}
                type="button"
                className={`chunky-btn min-h-[44px] px-3 text-sm ${
                  i === round ? 'bg-sky-500 text-white' : 'bg-sky-100 text-sky-800'
                }`}
                onClick={() => {
                  playClick()
                  setRound(i)
                }}
              >
                Run {a.round} · {a.scorePercent}%
              </button>
            ))}
          </div>

          <p className="text-sm font-bold text-slate-500">
            {attempt.starsEarned}/{attempt.maxStars} ★ · {new Date(attempt.completedAt).toLocaleString()}
          </p>

          <div className="space-y-3">
            {attempt.questions.map((q, idx) => {
              const ans = attempt.answers[q.id]
              const ok = ans?.correct
              return (
                <div key={q.id} className="rounded-2xl bg-slate-50 p-3 text-left">
                  <div className="mb-1 flex items-center gap-2 text-sm font-extrabold">
                    {ok ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <XCircle className="h-4 w-4 text-rose-500" />
                    )}
                    <span className="text-slate-600">
                      Q{idx + 1} · {q.tier}★ · {ok ? 'Correct' : 'Missed'}
                      {ans?.attempts ? ` · ${ans.attempts} try` : ''}
                    </span>
                  </div>
                  <p className="font-extrabold text-slate-800">{q.prompt}</p>
                  <ul className="mt-2 space-y-1">
                    {q.choices.map((c) => {
                      const isCorrect = c.id === q.correctId
                      const isPicked = ans?.choiceId === c.id
                      return (
                        <li
                          key={c.id}
                          className={`rounded-xl px-3 py-1 text-sm font-bold ${
                            isCorrect
                              ? 'bg-emerald-100 text-emerald-900'
                              : isPicked
                                ? 'bg-rose-100 text-rose-900'
                                : 'text-slate-600'
                          }`}
                        >
                          {c.id}. {c.text}
                          {isCorrect ? ' ✓' : ''}
                          {isPicked && !isCorrect ? ' (your pick)' : ''}
                        </li>
                      )
                    })}
                  </ul>
                  <p className="mt-2 text-sm font-bold text-sky-800">{q.explanation}</p>
                </div>
              )
            })}
          </div>
        </div>
      ) : null}
    </div>
  )
}
