import { getAllDays } from '../data/curriculum'
import type { DayLesson, PointTier, Question } from '../data/types'

const RETAKE_TIERS: PointTier[] = [3, 3, 4, 4, 5]

function topicRelated(a: string, b: string): boolean {
  const aa = a.toLowerCase()
  const bb = b.toLowerCase()
  if (aa === bb) return true
  if (aa.includes(bb) || bb.includes(aa)) return true
  const tokens = aa.split(/[^a-z0-9]+/).filter((t) => t.length > 3)
  return tokens.some((t) => bb.includes(t))
}

function stableShuffle<T>(items: T[], seed: string): T[] {
  const scored = items.map((item, i) => {
    const key = `${seed}:${i}`
    const h = [...key].reduce((s, c) => s + c.charCodeAt(0), 0)
    return { item, h }
  })
  scored.sort((a, b) => a.h - b.h)
  return scored.map((s) => s.item)
}

/**
 * Build a fresh 5-question set (tiers 3,3,4,4,5) for the same concept,
 * preferring unused questions from the same week/topic.
 */
export function buildRetakeQuestions(
  lesson: DayLesson,
  excludeIds: string[],
  retakeRound: number,
): Question[] {
  const exclude = new Set(excludeIds)
  const all = getAllDays()

  const sameWeek = all
    .filter((d) => d.week === lesson.week && d.id !== lesson.id)
    .flatMap((d) => d.questions)

  const sameTopic = all
    .filter((d) => topicRelated(d.topic, lesson.topic) || topicRelated(d.title, lesson.topic))
    .flatMap((d) => d.questions)

  const pool = [...sameWeek, ...sameTopic, ...all.flatMap((d) => d.questions)].filter(
    (q) => !exclude.has(q.id.split('__r')[0]!),
  )

  // Dedupe by base id
  const seen = new Set<string>()
  const unique: Question[] = []
  for (const q of pool) {
    const base = q.id.split('__r')[0]!
    if (seen.has(base)) continue
    seen.add(base)
    unique.push(q)
  }

  const picked: Question[] = []
  for (let i = 0; i < RETAKE_TIERS.length; i++) {
    const tier = RETAKE_TIERS[i]!
    const candidates = stableShuffle(
      unique.filter(
        (q) =>
          q.tier === tier &&
          !picked.some((p) => p.id.split('__r')[0] === q.id.split('__r')[0]),
      ),
      `${lesson.id}-r${retakeRound}-t${tier}-${i}`,
    )

    // Prefer topic-related first
    const preferred = candidates.filter(
      (q) => topicRelated(q.topic, lesson.topic) || topicRelated(q.topic, lesson.title),
    )
    const choice = preferred[0] ?? candidates[0]
    if (choice) {
      picked.push({
        ...choice,
        id: `${choice.id.split('__r')[0]}__r${retakeRound}`,
      })
    }
  }

  // Fallback: if we somehow couldn't fill 5, reuse lesson questions with new ids
  while (picked.length < 5) {
    const src = lesson.questions[picked.length]!
    picked.push({
      ...src,
      id: `${src.id.split('__r')[0]}__r${retakeRound}f${picked.length}`,
    })
  }

  return picked.slice(0, 5)
}

export function scorePercent(starsEarned: number, maxStars: number): number {
  if (maxStars <= 0) return 0
  return Math.round((starsEarned / maxStars) * 100)
}

export const RETAKE_THRESHOLD = 95
