import type { DayLesson, MockExam, Question } from './types'
import { mockExams } from './exams'
import { week01 } from './weeks/week01'
import { week02 } from './weeks/week02'
import { week03 } from './weeks/week03'
import { week04 } from './weeks/week04'
import { week05 } from './weeks/week05'
import { week06 } from './weeks/week06'
import { week07 } from './weeks/week07'
import { week08 } from './weeks/week08'
import { week09 } from './weeks/week09'
import { week10 } from './weeks/week10'
import { week11 } from './weeks/week11'
import { week12 } from './weeks/week12'

export const WEEK_META = [
  { week: 1, title: 'Friendly Tens & Number Lines', focus: 'Make-10, jumps, missing digits', phase: 1 as const },
  { week: 2, title: 'Odd & Even Power', focus: 'Parity, handshakes, cycles', phase: 1 as const },
  { week: 3, title: 'Place Value Puzzles', focus: 'Digit values, greatest/smallest', phase: 1 as const },
  { week: 4, title: 'Sequences & Cycles', focus: 'Remainders and cumulative review', phase: 1 as const },
  { week: 5, title: 'Working Backward', focus: 'Reverse machines & sharing', phase: 2 as const },
  { week: 6, title: 'Shapes & Folds', focus: 'Symmetry, punching, overlaps', phase: 2 as const },
  { week: 7, title: 'Cubes & Perimeters', focus: '3D counts, dice, outlines', phase: 2 as const },
  { week: 8, title: 'Balance, Time & Money', focus: 'Scales, clocks, coins, calendars', phase: 2 as const },
  { week: 9, title: 'Venns & Line-Ups', focus: 'Overlap counting and queues', phase: 3 as const },
  { week: 10, title: 'Counting Champions', focus: 'Outfits, paths, handshakes', phase: 3 as const },
  { week: 11, title: 'Codes & Logic', focus: 'Cryptarithms, magic, liars', phase: 3 as const },
  { week: 12, title: 'Championship Week', focus: 'Warm-ups, pacing, mock exams', phase: 3 as const },
]

const ALL_WEEKS: DayLesson[][] = [
  week01, week02, week03, week04, week05, week06,
  week07, week08, week09, week10, week11, week12,
]

export function getAllDays(): DayLesson[] {
  return ALL_WEEKS.flat()
}

export function getMockExams(): MockExam[] {
  return mockExams
}

export function getMockExam(n: 1 | 2 | 3 | 4): MockExam | undefined {
  return mockExams.find((e) => e.examNumber === n)
}

export function findQuestionById(id: string): Question | null {
  for (const day of getAllDays()) {
    for (const q of day.questions) {
      if (q.id === id) return q
    }
  }
  for (const exam of mockExams) {
    for (const q of exam.questions) {
      if (q.id === id) return q
    }
  }
  return null
}

export function getQuestionTopicMap(): Record<string, string> {
  const map: Record<string, string> = {}
  for (const day of getAllDays()) {
    for (const q of day.questions) map[q.id] = q.topic
  }
  for (const exam of mockExams) {
    for (const q of exam.questions) map[q.id] = q.topic
  }
  return map
}
