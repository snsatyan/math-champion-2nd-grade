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
}): Question {
  const letters: Choice['id'][] = ['A', 'B', 'C', 'D', 'E']
  return {
    id: opts.id,
    tier: opts.tier,
    prompt: opts.prompt,
    choices: opts.answers.map((text, i) => choice(letters[i]!, text)),
    correctId: letters[opts.correct]!,
    hint: opts.hint,
    explanation: opts.explanation,
    trapNote: opts.trapNote,
    diagram: opts.diagram,
    topic: opts.topic,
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
