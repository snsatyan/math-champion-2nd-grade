type SpeakHandlers = {
  onStart?: () => void
  onEnd?: () => void
}

export function speak(text: string, handlers?: SpeakHandlers): void {
  if (typeof window === 'undefined' || !window.speechSynthesis) return
  window.speechSynthesis.cancel()
  const utter = new SpeechSynthesisUtterance(text)
  utter.rate = 0.92
  utter.pitch = 1.05
  utter.lang = 'en-US'
  utter.onstart = () => handlers?.onStart?.()
  utter.onend = () => handlers?.onEnd?.()
  utter.onerror = () => handlers?.onEnd?.()
  window.speechSynthesis.speak(utter)
  // Some browsers fire start late; mark speaking soon for UI
  handlers?.onStart?.()
}

export function stopSpeaking(): void {
  if (typeof window === 'undefined' || !window.speechSynthesis) return
  window.speechSynthesis.cancel()
}

export function isSpeaking(): boolean {
  if (typeof window === 'undefined' || !window.speechSynthesis) return false
  return window.speechSynthesis.speaking
}
