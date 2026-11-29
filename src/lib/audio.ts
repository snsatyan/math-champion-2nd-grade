let ctx: AudioContext | null = null
let muted = false

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    ctx = new AC()
  }
  return ctx
}

export function setMuted(value: boolean): void {
  muted = value
}

export function isMuted(): boolean {
  return muted
}

function tone(
  freq: number,
  start: number,
  duration: number,
  type: OscillatorType = 'sine',
  gain = 0.08,
): void {
  if (muted) return
  const audio = getCtx()
  if (!audio) return
  void audio.resume()

  const osc = audio.createOscillator()
  const g = audio.createGain()
  osc.type = type
  osc.frequency.value = freq
  g.gain.setValueAtTime(0.0001, audio.currentTime + start)
  g.gain.exponentialRampToValueAtTime(gain, audio.currentTime + start + 0.02)
  g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + start + duration)
  osc.connect(g)
  g.connect(audio.destination)
  osc.start(audio.currentTime + start)
  osc.stop(audio.currentTime + start + duration + 0.02)
}

export function playClick(): void {
  tone(660, 0, 0.06, 'triangle', 0.05)
}

export function playCorrect(): void {
  tone(523.25, 0, 0.12, 'sine', 0.09)
  tone(659.25, 0.1, 0.12, 'sine', 0.09)
  tone(783.99, 0.2, 0.18, 'sine', 0.1)
}

export function playIncorrect(): void {
  tone(220, 0, 0.14, 'triangle', 0.06)
  tone(180, 0.12, 0.16, 'triangle', 0.05)
}

export function playFanfare(): void {
  tone(392, 0, 0.12, 'sine', 0.08)
  tone(523.25, 0.1, 0.12, 'sine', 0.08)
  tone(659.25, 0.2, 0.12, 'sine', 0.09)
  tone(783.99, 0.32, 0.22, 'sine', 0.1)
}
