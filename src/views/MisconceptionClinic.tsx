import confetti from 'canvas-confetti'
import { Brain, CheckCircle2, Lightbulb, Sparkles } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { ChoiceButtons } from '../components/ChoiceButtons'
import { Diagram } from '../components/Diagram'
import { ReadAloudButton } from '../components/ReadAloudButton'
import { Scratchpad } from '../components/Scratchpad'
import { TopBar } from '../components/TopBar'
import { useBookmarkMaybe } from '../context/BookmarkContext'
import { useProgress } from '../context/ProgressContext'
import {
  CLEARS_AFTER_STREAK,
  drillQuestionsFor,
  getMisconceptionDef,
} from '../data/misconceptions'
import type { ClinicSessionBookmark, Question } from '../data/types'
import { playClick, playCorrect, playFanfare, playIncorrect } from '../lib/audio'
import { clearCheckpoint, openMisconceptions, recordClinicAnswer } from '../lib/storage'

interface Props {
  misconceptionId?: string
  /** When opened mid-day, resume the parent session after clear. */
  onCleared?: (id: string) => void
  onHome: () => void
  embedded?: boolean
  initialBookmark?: ClinicSessionBookmark
}

type Phase = 'pick' | 'reteach' | 'drill' | 'cleared'

export function MisconceptionClinic({
  misconceptionId: initialId,
  onCleared,
  onHome,
  embedded,
  initialBookmark,
}: Props) {
  const { progress, updateProgress, toggleMute } = useProgress()
  const bookmark = useBookmarkMaybe()
  const open = openMisconceptions(progress)

  const [activeId, setActiveId] = useState<string | null>(
    initialBookmark?.activeId ?? initialId ?? open[0]?.id ?? null,
  )
  const [phase, setPhase] = useState<Phase>(
    initialBookmark?.phase ?? (initialId ? 'reteach' : 'pick'),
  )
  const [step, setStep] = useState(initialBookmark?.step ?? 0)
  const [drillIndex, setDrillIndex] = useState(initialBookmark?.drillIndex ?? 0)
  const [feedback, setFeedback] = useState<'none' | 'hint' | 'correct' | 'wrong'>('none')
  const [selected, setSelected] = useState<string | null>(null)
  const [pendingClear, setPendingClear] = useState(false)

  useEffect(() => {
    if (embedded || !bookmark) return
    bookmark.registerSnapshot(() => {
      if (phase === 'cleared') return null
      return {
        savedAt: new Date().toISOString(),
        label: activeId
          ? `Confusion Clinic · ${getMisconceptionDef(activeId).title}`
          : 'Confusion Clinic',
        screen: { name: 'clinic', misconceptionId: activeId ?? undefined },
        clinic: { activeId, phase, step, drillIndex },
      }
    })
    return () => bookmark.registerSnapshot(null)
  }, [embedded, bookmark, activeId, phase, step, drillIndex])

  const def = activeId ? getMisconceptionDef(activeId) : null
  const drills = useMemo(
    () => (activeId ? drillQuestionsFor(activeId, { limit: 10 }) : []),
    [activeId],
  )
  const question: Question | null = drills.length
    ? drills[drillIndex % drills.length]!
    : null

  const openEntry = open.find((m) => m.id === activeId)
  const streakNeeded = CLEARS_AFTER_STREAK
  const streakNow = openEntry?.consecutiveCorrect ?? 0

  const startReteach = (id: string) => {
    playClick()
    setActiveId(id)
    setPhase('reteach')
    setStep(0)
    setDrillIndex(0)
    setFeedback('none')
    setSelected(null)
    setPendingClear(false)
  }

  const beginDrill = () => {
    playClick()
    setPhase('drill')
    setFeedback('none')
    setSelected(null)
  }

  const handleAnswer = (choiceId: Question['correctId']) => {
    if (!question || !activeId || feedback === 'correct' || pendingClear) return
    setSelected(choiceId)
    const correct = choiceId === question.correctId

    if (correct) {
      playCorrect()
      setFeedback('correct')
      void confetti({ particleCount: 60, spread: 50, origin: { y: 0.7 } })

      const snapshot = recordClinicAnswer(progress, activeId, true)
      updateProgress(() => snapshot.progress)

      if (snapshot.cleared) {
        setPendingClear(true)
        window.setTimeout(() => {
          setPhase('cleared')
          if (!embedded) {
            updateProgress((p) => clearCheckpoint(p))
          }
          playFanfare()
          void confetti({ particleCount: 120, spread: 70, origin: { y: 0.6 } })
          onCleared?.(activeId)
        }, 650)
      }
      return
    }

    playIncorrect()
    const snapshot = recordClinicAnswer(progress, activeId, false)
    updateProgress(() => snapshot.progress)
    setFeedback(feedback === 'none' ? 'hint' : 'wrong')
  }

  const nextDrill = () => {
    playClick()
    setDrillIndex((i) => i + 1)
    setFeedback('none')
    setSelected(null)
  }

  const body = (
    <div className="animate-pop space-y-4">
      {phase === 'pick' ? (
        <section className="card-panel p-5">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-violet-100 px-3 py-1 text-sm font-extrabold text-violet-800">
            <Brain className="h-4 w-4" /> Confusion Clinic
          </div>
          {open.length === 0 ? (
            <>
              <h2 className="text-2xl font-black text-slate-800">No open confusions!</h2>
              <p className="mt-2 font-bold text-slate-600">
                When a tough trap trips you twice, it shows up here for reteach + drill until clear.
              </p>
            </>
          ) : (
            <>
              <h2 className="text-2xl font-black text-slate-800">Pick a confusion to clear</h2>
              <p className="mt-1 font-bold text-slate-600">
                Need {streakNeeded} correct in a row to clear each tag.
              </p>
              <div className="mt-4 grid gap-3">
                {open.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className="chunky-btn bg-violet-500 px-4 text-left text-white"
                    onClick={() => startReteach(m.id)}
                  >
                    <span className="block text-lg font-black">{m.title}</span>
                    <span className="block text-sm font-bold opacity-90">
                      Trap: {m.trap} · streak {m.consecutiveCorrect}/{streakNeeded}
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}
        </section>
      ) : null}

      {phase === 'reteach' && def ? (
        <section className="card-panel space-y-3 p-5">
          <div className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-sm font-extrabold text-amber-800">
            <Lightbulb className="h-4 w-4" /> Reteach · {def.title}
          </div>
          <p className="text-lg font-bold text-slate-700">{def.reteach.blurb}</p>
          <div className="rounded-2xl bg-emerald-50 p-4 font-extrabold text-emerald-800">
            Secret Trick: {def.reteach.trick}
          </div>
          <Diagram config={def.reteach.diagram} />
          <ReadAloudButton
            text={`${def.title}. ${def.reteach.blurb}. Secret trick: ${def.reteach.trick}`}
            label="Read Reteach Aloud"
          />
          <div className="space-y-2">
            {def.reteach.steps.slice(0, step).map((s, i) => (
              <div key={i} className="animate-pop rounded-2xl bg-sky-50 p-3">
                <p className="text-sm font-extrabold uppercase text-sky-700">
                  Step {i + 1}: {s.title}
                </p>
                <p className="font-bold text-slate-700">{s.body}</p>
              </div>
            ))}
          </div>
          {step < def.reteach.steps.length ? (
            <button
              type="button"
              className="chunky-btn bg-sky-500 px-5 text-white"
              onClick={() => {
                playClick()
                setStep((s) => s + 1)
              }}
            >
              Show Step {step + 1}
            </button>
          ) : (
            <button type="button" className="chunky-btn bg-violet-500 px-5 text-white" onClick={beginDrill}>
              Start Clear-Up Drills!
            </button>
          )}
        </section>
      ) : null}

      {phase === 'drill' && question && def ? (
        <>
          <div className="flex flex-wrap items-center gap-2 rounded-3xl bg-white/80 px-4 py-3 font-extrabold text-slate-700">
            <Sparkles className="h-5 w-5 text-violet-500" />
            Clearing: {def.title}
            <span className="ml-auto rounded-full bg-violet-100 px-3 py-1 text-violet-800">
              Streak {streakNow}/{streakNeeded}
            </span>
          </div>
          <section className="card-panel p-5">
            <p className="text-sm font-extrabold uppercase text-rose-600">Clinic Drill</p>
            <p className="mt-2 text-xl font-black text-slate-800">{question.prompt}</p>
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
            disabled={feedback === 'correct' || pendingClear}
            selectedId={selected}
            correctId={question.correctId}
            showResult={feedback === 'correct' || feedback === 'wrong'}
            onSelect={handleAnswer}
          />
          {feedback === 'hint' ? (
            <div className="animate-pop rounded-3xl bg-amber-100 p-4 font-extrabold text-amber-900">
              Hint: {question.hint}
              <p className="mt-2 text-sm">Streak resets if you miss — try again!</p>
            </div>
          ) : null}
          {feedback === 'wrong' ? (
            <div className="animate-pop rounded-3xl bg-sky-100 p-4 font-extrabold text-sky-900">
              {question.explanation}
              <button type="button" className="chunky-btn mt-3 bg-sky-500 px-5 text-white" onClick={nextDrill}>
                Try Another Drill
              </button>
            </div>
          ) : null}
          {feedback === 'correct' && !pendingClear ? (
            <div className="animate-pop rounded-3xl bg-emerald-100 p-4 font-extrabold text-emerald-900">
              Nice! Keep the streak going ({Math.min(streakNow + 1, streakNeeded)}/{streakNeeded} after this hit).
              <p className="mt-1 text-base font-bold">{question.explanation}</p>
              <button type="button" className="chunky-btn mt-3 bg-emerald-500 px-5 text-white" onClick={nextDrill}>
                Next Drill
              </button>
            </div>
          ) : null}
          {feedback === 'correct' && pendingClear ? (
            <div className="animate-pop rounded-3xl bg-emerald-100 p-4 font-extrabold text-emerald-900">
              That clears it — great work!
            </div>
          ) : null}
        </>
      ) : null}

      {phase === 'cleared' && def ? (
        <section className="card-panel p-6 text-center">
          <CheckCircle2 className="mx-auto h-16 w-16 text-emerald-500" />
          <h2 className="mt-3 text-3xl font-black text-slate-800">Confusion Cleared!</h2>
          <p className="mt-2 text-lg font-bold text-slate-600">{def.title}</p>
          <p className="mt-1 font-bold text-emerald-700">
            {streakNeeded} correct in a row — trap defeated.
          </p>
          {!embedded ? (
            <button type="button" className="chunky-btn mt-6 bg-sky-500 px-8 text-white" onClick={onHome}>
              Back to Map
            </button>
          ) : (
            <p className="mt-4 font-bold text-slate-600">Returning to your day…</p>
          )}
        </section>
      ) : null}

      {phase === 'drill' && def && drills.length === 0 ? (
        <section className="card-panel p-5 font-bold text-slate-700">
          No drill questions found for this tag yet. Marking clear after reteach.
          <button
            type="button"
            className="chunky-btn mt-3 bg-emerald-500 px-5 text-white"
            onClick={() => {
              if (!activeId) return
              const snapshot = recordClinicAnswer(
                recordClinicAnswer(progress, activeId, true).progress,
                activeId,
                true,
              )
              updateProgress(() => snapshot.progress)
              setPhase('cleared')
              onCleared?.(activeId)
            }}
          >
            Mark Cleared
          </button>
        </section>
      ) : null}
    </div>
  )

  if (embedded) return body

  return (
    <div className="mx-auto max-w-3xl px-3 pb-10 pt-3">
      <TopBar
        title="Confusion Clinic"
        muted={progress.muted}
        onToggleMute={toggleMute}
        onBack={onHome}
        showSave={phase !== 'cleared'}
      />
      {body}
    </div>
  )
}
