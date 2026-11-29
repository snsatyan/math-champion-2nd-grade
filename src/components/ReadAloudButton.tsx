import { Headphones, Square } from 'lucide-react'
import { useEffect, useState } from 'react'
import { playClick } from '../lib/audio'
import { speak, stopSpeaking } from '../lib/speech'

export function ReadAloudButton({ text, label = 'Read Question Aloud' }: { text: string; label?: string }) {
  const [speaking, setSpeaking] = useState(false)

  useEffect(() => {
    return () => stopSpeaking()
  }, [])

  if (speaking) {
    return (
      <button
        type="button"
        className="chunky-btn inline-flex items-center gap-2 bg-rose-500 px-4 text-base text-white"
        onClick={() => {
          playClick()
          stopSpeaking()
          setSpeaking(false)
        }}
      >
        <Square className="h-5 w-5 fill-white" />
        Stop Reading
      </button>
    )
  }

  return (
    <button
      type="button"
      className="chunky-btn inline-flex items-center gap-2 bg-indigo-100 px-4 text-base text-indigo-800"
      onClick={() => {
        playClick()
        speak(text, {
          onStart: () => setSpeaking(true),
          onEnd: () => setSpeaking(false),
        })
      }}
    >
      <Headphones className="h-5 w-5" />
      {label}
    </button>
  )
}
