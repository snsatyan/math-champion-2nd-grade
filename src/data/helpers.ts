import type {
  Choice,
  DayLesson,
  DiagramConfig,
  MockExamQuestion,
  PointTier,
  Question,
  WorkedStep,
} from './types'

export function choice(id: Choice['id'], text: string): Choice {
  return { id, text }
}

function rotateAnswers(
  id: string,
  answers: [string, string, string, string, string],
  correct: 0 | 1 | 2 | 3 | 4,
): { answers: [string, string, string, string, string]; correct: 0 | 1 | 2 | 3 | 4 } {
  const rot = [...id].reduce((s, c) => s + c.charCodeAt(0), 0) % 5
  if (rot === 0) return { answers, correct }
  const rotated = [...answers.slice(rot), ...answers.slice(0, rot)] as [
    string,
    string,
    string,
    string,
    string,
  ]
  return { answers: rotated, correct: ((correct - rot + 5) % 5) as 0 | 1 | 2 | 3 | 4 }
}

export function q(opts: {
  id: string
  tier: PointTier
  prompt: string
  answers: [string, string, string, string, string]
  correct: 0 | 1 | 2 | 3 | 4
  hint: string
  explanation: string
  topic: string
  trapNote?: string
  diagram?: DiagramConfig
  misconceptionId?: string
}): Question {
  const letters: Choice['id'][] = ['A', 'B', 'C', 'D', 'E']
  const { answers, correct } = rotateAnswers(opts.id, opts.answers, opts.correct)
  return {
    id: opts.id,
    tier: opts.tier,
    prompt: opts.prompt,
    choices: answers.map((text, i) => choice(letters[i]!, text)),
    correctId: letters[correct]!,
    hint: opts.hint,
    explanation: opts.explanation,
    trapNote: opts.trapNote,
    diagram: opts.diagram,
    topic: opts.topic,
    misconceptionId: opts.misconceptionId,
  }
}

export function day(opts: {
  week: number
  day: number
  title: string
  topic: string
  phase: 1 | 2 | 3
  strategyTitle: string
  blurb: string
  trick: string
  diagram: DiagramConfig
  examplePrompt: string
  steps: WorkedStep[]
  revealTrick: string
  questions: [Question, Question, Question, Question, Question]
}): DayLesson {
  return {
    week: opts.week,
    day: opts.day,
    id: `w${opts.week}d${opts.day}`,
    title: opts.title,
    topic: opts.topic,
    phase: opts.phase,
    coachCorner: {
      strategyTitle: opts.strategyTitle,
      kidFriendlyBlurb: opts.blurb,
      secretTrick: opts.trick,
      diagram: opts.diagram,
    },
    workedExample: {
      prompt: opts.examplePrompt,
      steps: opts.steps,
      revealTrick: opts.revealTrick,
    },
    questions: opts.questions,
  }
}

export function examQ(opts: {
  examNumber: 1 | 2 | 3 | 4
  number: number
  tier: PointTier
  prompt: string
  answers: [string, string, string, string, string]
  correct: 0 | 1 | 2 | 3 | 4
  hint: string
  explanation: string
  topic: string
  diagram?: DiagramConfig
}): MockExamQuestion {
  const base = q({
    id: `exam${opts.examNumber}-q${opts.number}`,
    tier: opts.tier,
    prompt: opts.prompt,
    answers: opts.answers,
    correct: opts.correct,
    hint: opts.hint,
    explanation: opts.explanation,
    topic: opts.topic,
    diagram: opts.diagram,
  })
  return {
    ...base,
    examNumber: opts.examNumber,
    number: opts.number,
  }
}
