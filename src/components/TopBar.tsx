import { ArrowLeft, Volume2, VolumeX } from 'lucide-react'
import { playClick } from '../lib/audio'

interface Props {
  title: string
  muted: boolean
  onToggleMute: () => void
  onBack?: () => void
  rightSlot?: React.ReactNode
}

export function TopBar({ title, muted, onToggleMute, onBack, rightSlot }: Props) {
  return (
    <header className="sticky top-0 z-30 mb-4 flex items-center gap-3 rounded-3xl bg-white/80 px-3 py-3 shadow-sm backdrop-blur-md">
      {onBack ? (
        <button
          type="button"
          className="chunky-btn inline-flex min-h-[48px] items-center gap-1 bg-sky-100 px-3 text-base text-sky-800"
          onClick={() => {
            playClick()
            onBack()
          }}
        >
          <ArrowLeft className="h-5 w-5" />
          Back
        </button>
      ) : (
        <div className="w-2" />
      )}
      <h1 className="flex-1 truncate text-center text-xl font-black text-slate-800 sm:text-2xl">{title}</h1>
      <div className="flex items-center gap-2">
        {rightSlot}
        <button
          type="button"
          aria-label={muted ? 'Unmute sounds' : 'Mute sounds'}
          className="chunky-btn inline-flex min-h-[48px] min-w-[48px] items-center justify-center bg-amber-100 text-amber-800"
          onClick={() => {
            playClick()
            onToggleMute()
          }}
        >
          {muted ? <VolumeX className="h-6 w-6" /> : <Volume2 className="h-6 w-6" />}
        </button>
      </div>
    </header>
  )
}
