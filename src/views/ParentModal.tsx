import { Download, RotateCcw, Upload, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useProgress } from '../context/ProgressContext'
import { getQuestionTopicMap } from '../data/curriculum'
import { playClick } from '../lib/audio'
import { openMisconceptions, tierAccuracy, weakestTopics } from '../lib/storage'

interface Props {
  onClose: () => void
}

export function ParentModal({ onClose }: Props) {
  const { progress, exportJson, importJson, reset } = useProgress()
  const [a] = useState(() => 17)
  const [b] = useState(() => 28)
  const [answer, setAnswer] = useState('')
  const [unlocked, setUnlocked] = useState(false)
  const [error, setError] = useState('')
  const [importText, setImportText] = useState('')

  const accuracy = useMemo(() => tierAccuracy(progress), [progress])
  const weak = useMemo(
    () => weakestTopics(progress, getQuestionTopicMap()),
    [progress],
  )
  const confusions = useMemo(() => openMisconceptions(progress), [progress])
  const clearedCount = (progress.misconceptions ?? []).filter((m) => m.cleared).length

  const tryUnlock = () => {
    playClick()
    if (Number(answer) === a + b) {
      setUnlocked(true)
      setError('')
    } else {
      setError('Not quite — try the math check again.')
    }
  }

  const downloadBackup = () => {
    playClick()
    const blob = new Blob([exportJson()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `math-champion-progress-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-3 sm:items-center">
      <div className="card-panel max-h-[90vh] w-full max-w-lg overflow-y-auto p-5 animate-pop">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-2xl font-black text-slate-800">Parent Insights</h2>
          <button
            type="button"
            className="chunky-btn min-h-[44px] bg-slate-100 px-3"
            onClick={() => {
              playClick()
              onClose()
            }}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {!unlocked ? (
          <div>
            <p className="text-base font-bold text-slate-600">
              Grown-up check: What is {a} + {b}?
            </p>
            <input
              className="mt-3 w-full rounded-2xl border-2 border-sky-200 px-4 py-3 text-xl font-extrabold outline-none focus:border-sky-400"
              inputMode="numeric"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Type the answer"
            />
            {error ? <p className="mt-2 text-sm font-bold text-rose-600">{error}</p> : null}
            <button type="button" className="chunky-btn mt-4 w-full bg-violet-500 text-white" onClick={tryUnlock}>
              Unlock Parent Mode
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-2xl bg-sky-50 p-4">
              <p className="text-sm font-extrabold uppercase text-sky-700">Accuracy by tier</p>
              <ul className="mt-2 space-y-1 text-lg font-black text-slate-800">
                <li>3-point: {accuracy[3]}%</li>
                <li>4-point: {accuracy[4]}%</li>
                <li>5-point: {accuracy[5]}%</li>
              </ul>
            </div>

            <div className="rounded-2xl bg-amber-50 p-4">
              <p className="text-sm font-extrabold uppercase text-amber-700">Weakest topics</p>
              {weak.length === 0 ? (
                <p className="mt-2 font-bold text-slate-600">Not enough data yet — keep training!</p>
              ) : (
                <ul className="mt-2 list-disc space-y-1 pl-5 font-bold text-slate-800">
                  {weak.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-2xl bg-violet-50 p-4">
              <p className="text-sm font-extrabold uppercase text-violet-700">
                Misconceptions · {confusions.length} open · {clearedCount} cleared
              </p>
              {confusions.length === 0 ? (
                <p className="mt-2 font-bold text-slate-600">No open confusion tags right now.</p>
              ) : (
                <ul className="mt-2 list-disc space-y-1 pl-5 font-bold text-slate-800">
                  {confusions.map((m) => (
                    <li key={m.id}>
                      {m.title} — streak {m.consecutiveCorrect}/2 (misses: {m.missCount})
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="chunky-btn inline-flex items-center gap-2 bg-emerald-500 px-4 text-white"
                onClick={downloadBackup}
              >
                <Download className="h-5 w-5" />
                Export JSON
              </button>
              <button
                type="button"
                className="chunky-btn inline-flex items-center gap-2 bg-rose-100 px-4 text-rose-700"
                onClick={() => {
                  playClick()
                  if (confirm('Reset all progress? This cannot be undone.')) reset()
                }}
              >
                <RotateCcw className="h-5 w-5" />
                Reset Progress
              </button>
            </div>

            <div>
              <p className="mb-2 text-sm font-extrabold text-slate-600">Import backup JSON</p>
              <textarea
                className="h-28 w-full rounded-2xl border-2 border-slate-200 p-3 text-sm font-semibold"
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                placeholder="Paste exported JSON here"
              />
              <button
                type="button"
                className="chunky-btn mt-2 inline-flex items-center gap-2 bg-sky-500 px-4 text-white"
                onClick={() => {
                  playClick()
                  try {
                    importJson(importText)
                    setImportText('')
                    alert('Progress imported!')
                  } catch {
                    alert('Could not import that file. Check the JSON.')
                  }
                }}
              >
                <Upload className="h-5 w-5" />
                Import
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
