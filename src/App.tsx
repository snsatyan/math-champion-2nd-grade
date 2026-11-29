import { useMemo, useState } from 'react'
import { ProgressProvider } from './context/ProgressContext'
import { getAllDays, getMockExam, getMockExams } from './data/curriculum'
import type { AppScreen } from './data/types'
import { DaySession } from './views/DaySession'
import { HomeMap } from './views/HomeMap'
import { MisconceptionClinic } from './views/MisconceptionClinic'
import { MistakeGym } from './views/MistakeGym'
import { MockExamView } from './views/MockExamView'
import { stopSpeaking } from './lib/speech'

function AppShell() {
  const [screen, setScreen] = useState<AppScreen>({ name: 'home' })
  const days = useMemo(() => getAllDays(), [])
  const exams = useMemo(() => getMockExams(), [])

  const goHome = () => {
    stopSpeaking()
    setScreen({ name: 'home' })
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
    return (
      <DaySession
        lesson={lesson}
        stage={screen.stage}
        onStage={(stage) => setScreen({ ...screen, stage })}
        onHome={goHome}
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
    return <MockExamView exam={exam} onHome={goHome} />
  }

  if (screen.name === 'mistake-gym') {
    return <MistakeGym onHome={goHome} />
  }

  if (screen.name === 'clinic') {
    return (
      <MisconceptionClinic
        misconceptionId={screen.misconceptionId}
        onHome={goHome}
      />
    )
  }

  return (
    <HomeMap
      onOpenDay={(week, day) => setScreen({ name: 'day', week, day, stage: 'coach' })}
      onOpenExam={(examNumber) => setScreen({ name: 'exam', examNumber })}
      onOpenGym={() => setScreen({ name: 'mistake-gym' })}
      onOpenClinic={(misconceptionId) =>
        setScreen(
          misconceptionId
            ? { name: 'clinic', misconceptionId }
            : { name: 'clinic' },
        )
      }
    />
  )
}

export default function App() {
  return (
    <ProgressProvider>
      <AppShell />
    </ProgressProvider>
  )
}
