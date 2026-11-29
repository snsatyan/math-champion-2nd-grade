import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { StudentProgress } from '../data/types'
import {
  exportProgressJson,
  importProgressJson,
  loadProgress,
  resetProgress,
  saveProgress,
} from '../lib/storage'
import { setMuted } from '../lib/audio'

interface ProgressContextValue {
  progress: StudentProgress
  setProgress: (next: StudentProgress) => void
  updateProgress: (fn: (p: StudentProgress) => StudentProgress) => void
  toggleMute: () => void
  exportJson: () => string
  importJson: (json: string) => void
  reset: () => void
}

const ProgressContext = createContext<ProgressContextValue | null>(null)

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgressState] = useState<StudentProgress>(() => loadProgress())

  useEffect(() => {
    setMuted(progress.muted)
  }, [progress.muted])

  const setProgress = useCallback((next: StudentProgress) => {
    saveProgress(next)
    setProgressState(next)
  }, [])

  const updateProgress = useCallback((fn: (p: StudentProgress) => StudentProgress) => {
    setProgressState((prev) => {
      const next = fn(prev)
      saveProgress(next)
      return next
    })
  }, [])

  const toggleMute = useCallback(() => {
    updateProgress((p) => {
      const muted = !p.muted
      setMuted(muted)
      return { ...p, muted }
    })
  }, [updateProgress])

  const exportJson = useCallback(() => exportProgressJson(progress), [progress])

  const importJson = useCallback(
    (json: string) => {
      const next = importProgressJson(json)
      setProgressState(next)
    },
    [],
  )

  const reset = useCallback(() => {
    const empty = resetProgress()
    setMuted(false)
    setProgressState(empty)
  }, [])

  const value = useMemo(
    () => ({
      progress,
      setProgress,
      updateProgress,
      toggleMute,
      exportJson,
      importJson,
      reset,
    }),
    [progress, setProgress, updateProgress, toggleMute, exportJson, importJson, reset],
  )

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext)
  if (!ctx) throw new Error('useProgress must be used within ProgressProvider')
  return ctx
}
