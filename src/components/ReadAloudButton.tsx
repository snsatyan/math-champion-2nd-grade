import { Headphones } from 'lucide-react'
import { playClick } from '../lib/audio'
import { speak } from '../lib/speech'

export function ReadAloudButton({ text, label = 'Read Question Aloud' }: { text: string; label?: string }) {
  return (
    <button
      type="button"
      className="chunky-btn inline-flex items-center gap-2 bg-indigo-100 px-4 text-base text-indigo-800"
      onClick={() => {
        playClick()
        speak(text)
      }}
    >
      <Headphones className="h-5 w-5" />
      {label}
    </button>
  )
}
