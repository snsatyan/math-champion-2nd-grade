import { Lightbulb, Sparkles } from 'lucide-react'
import { useState } from 'react'
import type { DayLesson } from '../data/types'
import { playClick, playCorrect } from '../lib/audio'
import { Diagram } from './Diagram'
import { ReadAloudButton } from './ReadAloudButton'
import { Scratchpad } from './Scratchpad'

interface Props {
  lesson: DayLesson
  onStartPractice: () => void
}

export function CoachCorner({ lesson, onStartPractice }: Props) {
  const [step, setStep] = useState(0)
  const { coachCorner, workedExample } = lesson
  const totalSteps = workedExample.steps.length
  const revealedAll = step > totalSteps

  return (
    <div className="animate-pop space-y-4">
      <section className="card-panel p-5">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-sm font-extrabold text-amber-800">
          <Sparkles className="h-4 w-4" />
          Coach's Corner
        </div>
        <h2 className="text-2xl font-black text-slate-800 sm:text-3xl">{coachCorner.strategyTitle}</h2>
        <p className="mt-2 text-lg font-bold leading-relaxed text-slate-700">{coachCorner.kidFriendlyBlurb}</p>
        <div className="mt-3 rounded-2xl bg-emerald-50 p-4 text-base font-extrabold text-emerald-800">
          <span className="mr-2 inline-flex items-center gap-1 text-emerald-600">
            <Lightbulb className="h-5 w-5" /> Secret Trick:
          </span>
          {coachCorner.secretTrick}
        </div>
        <div className="mt-4">
          <Diagram config={coachCorner.diagram} />
        </div>
        <p className="mt-3 rounded-2xl bg-sky-50 px-4 py-3 text-base font-extrabold text-sky-800">
          Practice tip: Open the <span className="underline">Doodle Pad</span> below and circle the
          buddy pairs with your finger or mouse!
        </p>
        <Scratchpad defaultOpen />
        <div className="mt-3">
          <ReadAloudButton
            text={`${coachCorner.strategyTitle}. ${coachCorner.kidFriendlyBlurb}. Secret trick: ${coachCorner.secretTrick}`}
            label="Read Concept Aloud"
          />
        </div>
      </section>

      <section className="card-panel p-5">
        <h3 className="text-xl font-black text-slate-800">Worked Example</h3>
        <p className="mt-2 text-lg font-bold text-slate-700">{workedExample.prompt}</p>
        <div className="mt-3">
          <ReadAloudButton text={workedExample.prompt} />
        </div>

        <div className="mt-4 space-y-3">
          {workedExample.steps.slice(0, Math.min(step, totalSteps)).map((s, i) => (
            <div key={i} className="animate-pop rounded-2xl bg-sky-50 p-4">
              <p className="text-sm font-extrabold uppercase tracking-wide text-sky-700">
                Step {i + 1}: {s.title}
              </p>
              <p className="mt-1 text-base font-bold text-slate-700">{s.body}</p>
              {s.diagram ? <div className="mt-2"><Diagram config={s.diagram} /></div> : null}
            </div>
          ))}
          {revealedAll ? (
            <div className="animate-pop rounded-2xl bg-amber-50 p-4 text-base font-extrabold text-amber-900">
              Trick Reveal: {workedExample.revealTrick}
            </div>
          ) : null}
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          {!revealedAll ? (
            <button
              type="button"
              className="chunky-btn bg-sky-500 px-5 text-white shadow-md"
              onClick={() => {
                playClick()
                setStep((s) => s + 1)
                if (step === totalSteps) playCorrect()
              }}
            >
              {step < totalSteps ? `Show Step ${step + 1}` : 'Reveal Trick'}
            </button>
          ) : (
            <button
              type="button"
              className="chunky-btn bg-emerald-500 px-6 text-white shadow-lg"
              onClick={() => {
                playCorrect()
                onStartPractice()
              }}
            >
              Start 5-Question Training!
            </button>
          )}
        </div>
      </section>
    </div>
  )
}
