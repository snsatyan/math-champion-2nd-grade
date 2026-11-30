export type PointTier = 3 | 4 | 5

export type DiagramKind =
  | 'number-line'
  | 'balance-scale'
  | 'venn'
  | 'grid'
  | 'paper-fold'
  | 'cube-stack'
  | 'cycle-beads'
  | 'shapes-overlap'
  | 'clock'
  | 'coins'
  | 'calendar'
  | 'queue'
  | 'magic-square'
  | 'path-grid'
  | 'pairing'
  | 'place-value'
  | 'reverse-machine'
  | 'staircase'
  | 'dice'
  | 'none'

export interface DiagramConfig {
  kind: DiagramKind
  labels?: string[]
  values?: number[]
  highlight?: number[]
  rows?: number
  cols?: number
  caption?: string
  extra?: Record<string, string | number | boolean | number[] | string[]>
}

export interface Choice {
  id: 'A' | 'B' | 'C' | 'D' | 'E'
  text: string
}

export interface Question {
  id: string
  tier: PointTier
  prompt: string
  choices: Choice[]
  correctId: Choice['id']
  hint: string
  explanation: string
  trapNote?: string
  diagram?: DiagramConfig
  topic: string
  /** Optional explicit misconception tag; otherwise inferred from topic/trap. */
  misconceptionId?: string
}

export interface WorkedStep {
  title: string
  body: string
  diagram?: DiagramConfig
}

export interface DayLesson {
  week: number
  day: number
  id: string
  title: string
  topic: string
  phase: 1 | 2 | 3
  coachCorner: {
    strategyTitle: string
    kidFriendlyBlurb: string
    secretTrick: string
    diagram: DiagramConfig
  }
  workedExample: {
    prompt: string
    steps: WorkedStep[]
    revealTrick: string
  }
  questions: [Question, Question, Question, Question, Question]
}

export interface MockExamQuestion extends Question {
  examNumber: 1 | 2 | 3 | 4
  number: number
}

export interface MockExam {
  id: string
  examNumber: 1 | 2 | 3 | 4
  title: string
  description: string
  questions: MockExamQuestion[]
}

export interface MistakeEntry {
  questionId: string
  week?: number
  day?: number
  examNumber?: number
  prompt: string
  topic: string
  tier: PointTier
  misconceptionId?: string
  missedAt: string
  resolved: boolean
}

export interface MisconceptionProgress {
  id: string
  title: string
  trap: string
  topic: string
  openedAt: string
  clearedAt?: string
  consecutiveCorrect: number
  missCount: number
  sourceQuestionIds: string[]
  cleared: boolean
}

export interface DayAnswerRecord {
  correct: boolean
  attempts: number
  stars: number
  tier: PointTier
  choiceId?: Choice['id']
}

/** One finished (or replaced) run of a day — kept so restarts can review old Q&A. */
export interface DayAttemptRecord {
  round: number
  completedAt: string
  starsEarned: number
  maxStars: number
  scorePercent: number
  questions: Array<{
    id: string
    prompt: string
    choices: Choice[]
    correctId: Choice['id']
    explanation: string
    hint: string
    tier: PointTier
    topic: string
  }>
  answers: Record<string, DayAnswerRecord>
}

export interface DayProgress {
  completed: boolean
  starsEarned: number
  maxStars: number
  accuracy: number
  answers: Record<string, DayAnswerRecord>
  completedAt?: string
  /** Prior runs of this day (newest last). */
  attemptHistory?: DayAttemptRecord[]
  /** Base question ids already used across runs. */
  usedQuestionIds?: string[]
}

export interface ExamProgress {
  completed: boolean
  score: number
  maxScore: number
  correctByTier: { 3: number; 4: number; 5: number }
  timeSeconds?: number
  completedAt?: string
  answers: Record<string, { correct: boolean; choiceId: string }>
}

export type AppScreen =
  | { name: 'home' }
  | { name: 'day'; week: number; day: number; stage: 'coach' | 'practice' | 'summary' }
  | { name: 'exam'; examNumber: 1 | 2 | 3 | 4 }
  | { name: 'mistake-gym' }
  | { name: 'clinic'; misconceptionId?: string }

export interface DaySessionBookmark {
  qIndex: number
  attempts: number
  feedback: 'none' | 'hint' | 'correct' | 'solved'
  selected: string | null
  results: Record<string, DayAnswerRecord>
  clinicId: string | null
  retakeRound?: number
  activeQuestionIds?: string[]
}

export interface ExamSessionBookmark {
  index: number
  answers: Record<string, { correct: boolean; choiceId: string }>
  seconds: number
  timerOn: boolean
  done: boolean
}

export interface ClinicSessionBookmark {
  activeId: string | null
  phase: 'pick' | 'reteach' | 'drill' | 'cleared'
  step: number
  drillIndex: number
}

/** Kid-saved mid-activity resume point (stored in localStorage with progress). */
export interface SessionCheckpoint {
  savedAt: string
  label: string
  screen: AppScreen
  day?: DaySessionBookmark
  exam?: ExamSessionBookmark
  clinic?: ClinicSessionBookmark
}

export interface StudentProgress {
  version: 1
  studentName: string
  totalStars: number
  streak: number
  lastPlayedDate: string | null
  days: Record<string, DayProgress>
  exams: Record<string, ExamProgress>
  mistakes: MistakeEntry[]
  /** Open + cleared misconception tags for reteach loops. */
  misconceptions: MisconceptionProgress[]
  /** Last place the kid tapped Save — used by Continue. */
  checkpoint: SessionCheckpoint | null
  badges: string[]
  muted: boolean
  createdAt: string
  updatedAt: string
}
