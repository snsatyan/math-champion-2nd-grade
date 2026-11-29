import { useMemo, useState } from 'react'
import { BookmarkProvider } from './context/BookmarkContext'
import { ProgressProvider, useProgress } from './context/ProgressContext'
import { getAllDays, getMockExam, getMockExams } from './data/curriculum'
import type { AppScreen, SessionCheckpoint } from './data/types'
import { stopSpeaking } from './lib/speech'
import { DaySession } from './views/DaySession'
import { HomeMap } from './views/HomeMap'
import { MisconceptionClinic } from './views/MisconceptionClinic'
import { MistakeGym } from './views/MistakeGym'
import { MockExamView } from './views/MockExamView'

function AppShell() {
  const { progress } = useProgress()
  const [screen, setScreen] = useState<AppScreen>({ name: 'home' })
  const [resumePack, setResumePack] = useState<SessionCheckpoint | null>(null)
  const days = useMemo(() => getAllDays(), [])
  const exams = useMemo(() => getMockExams(), [])

  const goHome = () => {
    stopSpeaking()
    setResumePack(null)
    setScreen({ name: 'home' })
  }

  const resumeFromCheckpoint = () => {
    const cp = progress.checkpoint
    if (!cp) return
    stopSpeaking()
    setResumePack(cp)
    setScreen(cp.screen)
  }

  if (screen.name === 'day') {
    const lesson = days.find((d) => d.week === screen.week && d.day === screen.day)
    if (!lesson) {
      return (
        <div className="p-8 text-center font-black text-rose-600">
          Lesson not found. <button className="underline" onClick={goHome}>Home</button>
        </div>
      )
    }
    const dayBookmark =
      resumePack?.screen.name === 'day' &&
      resumePack.screen.week === screen.week &&
      resumePack.screen.day === screen.day
        ? resumePack.day
        : undefined
    return (
      <DaySession
        key={`w${screen.week}d${screen.day}-${dayBookmark ? 'resume' : 'fresh'}`}
        lesson={lesson}
        stage={screen.stage}
        onStage={(stage) => setScreen({ ...screen, stage })}
        onHome={goHome}
        initialBookmark={dayBookmark}
      />
    )
  }

  if (screen.name === 'exam') {
    const exam = getMockExam(screen.examNumber) ?? exams.find((e) => e.examNumber === screen.examNumber)
    if (!exam) {
      return (
        <div className="p-8 text-center font-black text-rose-600">
          Exam not found. <button className="underline" onClick={goHome}>Home</button>
        </div>
      )
    }
    const examBookmark =
      resumePack?.screen.name === 'exam' && resumePack.screen.examNumber === screen.examNumber
        ? resumePack.exam
        : undefined
    return (
      <MockExamView
        key={`exam${screen.examNumber}-${examBookmark ? 'resume' : 'fresh'}`}
        exam={exam}
        onHome={goHome}
        initialBookmark={examBookmark}
      />
    )
  }

  if (screen.name === 'mistake-gym') {
    return <MistakeGym onHome={goHome} />
  }

  if (screen.name === 'clinic') {
    const clinicBookmark =
      resumePack?.screen.name === 'clinic' ? resumePack.clinic : undefined
    return (
      <MisconceptionClinic
        key={`clinic-${clinicBookmark ? 'resume' : 'fresh'}`}
        misconceptionId={screen.misconceptionId}
        onHome={goHome}
        initialBookmark={clinicBookmark}
      />
    )
  }

  return (
    <HomeMap
      onOpenDay={(week, day) => {
        setResumePack(null)
        setScreen({ name: 'day', week, day, stage: 'coach' })
      }}
      onOpenExam={(examNumber) => {
        setResumePack(null)
        setScreen({ name: 'exam', examNumber })
      }}
      onOpenGym={() => {
        setResumePack(null)
        setScreen({ name: 'mistake-gym' })
      }}
      onOpenClinic={(misconceptionId) => {
        setResumePack(null)
        setScreen(
          misconceptionId
            ? { name: 'clinic', misconceptionId }
            : { name: 'clinic' },
        )
      }}
      onContinue={resumeFromCheckpoint}
    />
  )
}

export default function App() {
  return (
    <ProgressProvider>
      <BookmarkProvider>
        <AppShell />
      </BookmarkProvider>
    </ProgressProvider>
  )
}
