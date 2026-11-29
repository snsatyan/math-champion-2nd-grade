import type { Choice } from '../data/types'
import { playClick } from '../lib/audio'

const COLORS = [
  'bg-sky-400 hover:bg-sky-500',
  'bg-emerald-400 hover:bg-emerald-500',
  'bg-amber-400 hover:bg-amber-500',
  'bg-rose-400 hover:bg-rose-500',
  'bg-violet-400 hover:bg-violet-500',
]

interface Props {
  choices: Choice[]
  disabled?: boolean
  selectedId?: string | null
  correctId?: string
  showResult?: boolean
  onSelect: (id: Choice['id']) => void
}

export function ChoiceButtons({
  choices,
  disabled,
  selectedId,
  correctId,
  showResult,
  onSelect,
}: Props) {
  return (
    <div className="grid gap-3">
      {choices.map((c, i) => {
        let style = COLORS[i % COLORS.length]
        if (showResult && c.id === correctId) style = 'bg-emerald-500 ring-4 ring-emerald-200'
        else if (showResult && selectedId === c.id && c.id !== correctId) style = 'bg-rose-500 ring-4 ring-rose-200'
        else if (selectedId === c.id) style = `${COLORS[i % COLORS.length]} ring-4 ring-white/70`

        return (
          <button
            key={c.id}
            type="button"
            disabled={disabled}
            className={`chunky-btn flex w-full items-center gap-3 px-4 text-left text-white shadow-md ${style} disabled:opacity-80`}
            onClick={() => {
              playClick()
              onSelect(c.id)
            }}
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/25 text-xl font-black">
              {c.id}
            </span>
            <span className="text-lg font-extrabold sm:text-xl">{c.text}</span>
          </button>
        )
      })}
    </div>
  )
}
