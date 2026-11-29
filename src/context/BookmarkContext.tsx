import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type { SessionCheckpoint } from '../data/types'
import { playClick, playCorrect } from '../lib/audio'
import { setCheckpoint } from '../lib/storage'
import { useProgress } from './ProgressContext'

type SnapshotFn = () => SessionCheckpoint | null

interface BookmarkContextValue {
  /** Views call this whenever their resumable state changes. */
  registerSnapshot: (fn: SnapshotFn | null) => void
  /** Persist the current snapshot into localStorage progress. */
  saveNow: () => boolean
  justSaved: boolean
}

const BookmarkContext = createContext<BookmarkContextValue | null>(null)

export function BookmarkProvider({ children }: { children: ReactNode }) {
  const { updateProgress } = useProgress()
  const snapshotRef = useRef<SnapshotFn | null>(null)
  const [justSaved, setJustSaved] = useState(false)

  const registerSnapshot = useCallback((fn: SnapshotFn | null) => {
    snapshotRef.current = fn
  }, [])

  const saveNow = useCallback(() => {
    const snap = snapshotRef.current?.() ?? null
    if (!snap) return false
    playClick()
    updateProgress((p) => setCheckpoint(p, snap))
    setJustSaved(true)
    playCorrect()
    window.setTimeout(() => setJustSaved(false), 1600)
    return true
  }, [updateProgress])

  const value = useMemo(
    () => ({ registerSnapshot, saveNow, justSaved }),
    [registerSnapshot, saveNow, justSaved],
  )

  return <BookmarkContext.Provider value={value}>{children}</BookmarkContext.Provider>
}

export function useBookmark(): BookmarkContextValue {
  const ctx = useContext(BookmarkContext)
  if (!ctx) throw new Error('useBookmark must be used within BookmarkProvider')
  return ctx
}

export function useBookmarkMaybe(): BookmarkContextValue | null {
  return useContext(BookmarkContext)
}
