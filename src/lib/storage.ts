import { CLEARS_AFTER_STREAK, getMisconceptionDef } from '../data/misconceptions'
import type {
  DayProgress,
  ExamProgress,
  MistakeEntry,
  MisconceptionProgress,
  SessionCheckpoint,
  StudentProgress,
} from '../data/types'

const STORAGE_KEY = 'math-champion-2nd-grade-progress'

function todayKey(): string {
  return new Date().toISOString().slice(0, 10)
}

export function createEmptyProgress(studentName = 'Champion'): StudentProgress {
  const now = new Date().toISOString()
  return {
    version: 1,
    studentName,
    totalStars: 0,
    streak: 0,
    lastPlayedDate: null,
    days: {},
    exams: {},
    mistakes: [],
    misconceptions: [],
    checkpoint: null,
    badges: [],
    muted: false,
    createdAt: now,
    updatedAt: now,
  }
}

export function loadProgress(): StudentProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createEmptyProgress()
    const parsed = JSON.parse(raw) as StudentProgress
    if (parsed.version !== 1) return createEmptyProgress()
    if (!Array.isArray(parsed.misconceptions)) parsed.misconceptions = []
    if (parsed.checkpoint === undefined) parsed.checkpoint = null
    return parsed
  } catch {
    return createEmptyProgress()
  }
}

export function saveProgress(progress: StudentProgress): void {
  const next = { ...progress, updatedAt: new Date().toISOString() }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
}

export function exportProgressJson(progress: StudentProgress): string {
  return JSON.stringify(progress, null, 2)
}

export function importProgressJson(json: string): StudentProgress {
  const parsed = JSON.parse(json) as StudentProgress
  if (parsed.version !== 1 || typeof parsed.totalStars !== 'number') {
    throw new Error('Invalid progress file')
  }
  saveProgress(parsed)
  return parsed
}

export function resetProgress(): StudentProgress {
  const empty = createEmptyProgress()
  saveProgress(empty)
  return empty
}

export function setCheckpoint(
  progress: StudentProgress,
  checkpoint: SessionCheckpoint,
): StudentProgress {
  return { ...progress, checkpoint }
}

export function clearCheckpoint(progress: StudentProgress): StudentProgress {
  return { ...progress, checkpoint: null }
}

export function dayKey(week: number, day: number): string {
  return `w${week}d${day}`
}

export function examKey(examNumber: number): string {
  return `exam${examNumber}`
}

export function touchStreak(progress: StudentProgress): StudentProgress {
  const today = todayKey()
  if (progress.lastPlayedDate === today) return progress

  let streak = 1
  if (progress.lastPlayedDate) {
    const prev = new Date(progress.lastPlayedDate + 'T12:00:00')
    const curr = new Date(today + 'T12:00:00')
    const diffDays = Math.round((curr.getTime() - prev.getTime()) / 86400000)
    streak = diffDays === 1 ? progress.streak + 1 : 1
  }

  return { ...progress, streak, lastPlayedDate: today }
}

export function upsertDayProgress(
  progress: StudentProgress,
  key: string,
  day: DayProgress,
): StudentProgress {
  const prev = progress.days[key]
  const starDelta = day.starsEarned - (prev?.starsEarned ?? 0)
  const merged: DayProgress = {
    ...day,
    attemptHistory: day.attemptHistory ?? prev?.attemptHistory ?? [],
    usedQuestionIds: day.usedQuestionIds ?? prev?.usedQuestionIds ?? [],
  }
  const next = touchStreak({
    ...progress,
    totalStars: Math.max(0, progress.totalStars + starDelta),
    days: { ...progress.days, [key]: merged },
  })
  return awardBadges(next)
}

export function upsertExamProgress(
  progress: StudentProgress,
  key: string,
  exam: ExamProgress,
): StudentProgress {
  const prev = progress.exams[key]
  const starDelta = exam.score - (prev?.score ?? 0)
  const next = touchStreak({
    ...progress,
    totalStars: Math.max(0, progress.totalStars + starDelta),
    exams: { ...progress.exams, [key]: exam },
  })
  return awardBadges(next)
}

export function logMistake(
  progress: StudentProgress,
  entry: Omit<MistakeEntry, 'missedAt' | 'resolved'>,
): StudentProgress {
  const exists = progress.mistakes.some(
    (m) => m.questionId === entry.questionId && !m.resolved,
  )
  if (exists) return progress
  return {
    ...progress,
    mistakes: [
      {
        ...entry,
        missedAt: new Date().toISOString(),
        resolved: false,
      },
      ...progress.mistakes,
    ],
  }
}

export function resolveMistake(
  progress: StudentProgress,
  questionId: string,
): StudentProgress {
  return {
    ...progress,
    mistakes: progress.mistakes.map((m) =>
      m.questionId === questionId ? { ...m, resolved: true } : m,
    ),
  }
}

export function openMisconceptions(progress: StudentProgress): MisconceptionProgress[] {
  return (progress.misconceptions ?? []).filter((m) => !m.cleared)
}

export function tagMisconception(
  progress: StudentProgress,
  opts: { misconceptionId: string; topic: string; questionId: string },
): StudentProgress {
  const def = getMisconceptionDef(opts.misconceptionId)
  const list = progress.misconceptions ?? []
  const existing = list.find((m) => m.id === opts.misconceptionId && !m.cleared)
  if (existing) {
    return {
      ...progress,
      misconceptions: list.map((m) =>
        m.id === opts.misconceptionId && !m.cleared
          ? {
              ...m,
              missCount: m.missCount + 1,
              consecutiveCorrect: 0,
              sourceQuestionIds: m.sourceQuestionIds.includes(opts.questionId)
                ? m.sourceQuestionIds
                : [...m.sourceQuestionIds, opts.questionId],
            }
          : m,
      ),
    }
  }
  const entry: MisconceptionProgress = {
    id: opts.misconceptionId,
    title: def.title,
    trap: def.trap,
    topic: opts.topic,
    openedAt: new Date().toISOString(),
    consecutiveCorrect: 0,
    missCount: 1,
    sourceQuestionIds: [opts.questionId],
    cleared: false,
  }
  return { ...progress, misconceptions: [entry, ...list] }
}

/** Record a clinic answer; clears after CLEARS_AFTER_STREAK consecutive corrects. */
export function recordClinicAnswer(
  progress: StudentProgress,
  misconceptionId: string,
  correct: boolean,
): { progress: StudentProgress; cleared: boolean; streak: number; needed: number } {
  const list = progress.misconceptions ?? []
  let cleared = false
  let streak = 0
  const nextList = list.map((m) => {
    if (m.id !== misconceptionId || m.cleared) return m
    if (correct) {
      streak = m.consecutiveCorrect + 1
      if (streak >= CLEARS_AFTER_STREAK) {
        cleared = true
        return {
          ...m,
          consecutiveCorrect: streak,
          cleared: true,
          clearedAt: new Date().toISOString(),
        }
      }
      return { ...m, consecutiveCorrect: streak }
    }
    streak = 0
    return {
      ...m,
      consecutiveCorrect: 0,
      missCount: m.missCount + 1,
    }
  })
  const withBadges = awardBadges({ ...progress, misconceptions: nextList })
  return {
    progress: withBadges,
    cleared,
    streak: cleared
      ? CLEARS_AFTER_STREAK
      : (nextList.find((m) => m.id === misconceptionId && !m.cleared)?.consecutiveCorrect ?? streak),
    needed: CLEARS_AFTER_STREAK,
  }
}

function awardBadges(progress: StudentProgress): StudentProgress {
  const badges = new Set(progress.badges)
  const completedDays = Object.values(progress.days).filter((d) => d.completed).length
  const completedExams = Object.values(progress.exams).filter((e) => e.completed).length

  if (progress.totalStars >= 20) badges.add('first-star-burst')
  if (progress.streak >= 3) badges.add('streak-3')
  if (progress.streak >= 7) badges.add('streak-7')
  if (completedDays >= 5) badges.add('week-warrior')
  if (completedDays >= 30) badges.add('halfway-hero')
  if (completedDays >= 60) badges.add('curriculum-complete')
  if (completedExams >= 1) badges.add('mock-rookie')
  if (completedExams >= 4) badges.add('exam-champion')
  if (progress.mistakes.some((m) => m.resolved)) badges.add('mistake-fixer')
  if ((progress.misconceptions ?? []).some((m) => m.cleared)) badges.add('confusion-cleared')
  if ((progress.misconceptions ?? []).filter((m) => m.cleared).length >= 5) {
    badges.add('misconception-hunter')
  }

  return { ...progress, badges: [...badges] }
}

export function tierAccuracy(progress: StudentProgress): {
  3: number
  4: number
  5: number
} {
  const tallies = {
    3: { correct: 0, total: 0 },
    4: { correct: 0, total: 0 },
    5: { correct: 0, total: 0 },
  }

  for (const day of Object.values(progress.days)) {
    for (const ans of Object.values(day.answers)) {
      const t = ans.tier
      if (t !== 3 && t !== 4 && t !== 5) continue
      tallies[t].total += 1
      if (ans.correct) tallies[t].correct += 1
    }
  }

  const pct = (c: number, t: number) => (t === 0 ? 0 : Math.round((c / t) * 100))
  return {
    3: pct(tallies[3].correct, tallies[3].total),
    4: pct(tallies[4].correct, tallies[4].total),
    5: pct(tallies[5].correct, tallies[5].total),
  }
}

export function weakestTopics(progress: StudentProgress, topicByQuestionId: Record<string, string>): string[] {
  const map = new Map<string, { wrong: number; total: number }>()
  for (const day of Object.values(progress.days)) {
    for (const [qid, ans] of Object.entries(day.answers)) {
      const topic = topicByQuestionId[qid] ?? 'General'
      const cur = map.get(topic) ?? { wrong: 0, total: 0 }
      cur.total += 1
      if (!ans.correct || ans.attempts > 1) cur.wrong += 1
      map.set(topic, cur)
    }
  }
  return [...map.entries()]
    .map(([topic, v]) => ({ topic, rate: v.total ? v.wrong / v.total : 0 }))
    .filter((x) => x.rate > 0)
    .sort((a, b) => b.rate - a.rate)
    .slice(0, 5)
    .map((x) => x.topic)
}

export function medalForExamScore(score: number, maxScore = 120): {
  medal: 'Gold' | 'Silver' | 'Bronze' | 'Participant'
  percentile: number
} {
  const pct = Math.round((score / maxScore) * 100)
  if (pct >= 90) return { medal: 'Gold', percentile: 95 }
  if (pct >= 75) return { medal: 'Silver', percentile: 80 }
  if (pct >= 55) return { medal: 'Bronze', percentile: 60 }
  return { medal: 'Participant', percentile: Math.max(20, pct) }
}
