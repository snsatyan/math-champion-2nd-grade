import {
  Brain,
  Dumbbell,
  Flame,
  Lock,
  Medal,
  Play,
  Star,
  Trophy,
  Users,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { TopBar } from '../components/TopBar'
import { useProgress } from '../context/ProgressContext'
import { getAllDays, getMockExams, WEEK_META } from '../data/curriculum'
import { playClick } from '../lib/audio'
import { dayKey, examKey, openMisconceptions } from '../lib/storage'
import { ParentModal } from './ParentModal'

interface Props {
  onOpenDay: (week: number, day: number) => void
  onOpenExam: (examNumber: 1 | 2 | 3 | 4) => void
  onOpenGym: () => void
  onOpenClinic: (misconceptionId?: string) => void
  onContinue: () => void
}

export function HomeMap({ onOpenDay, onOpenExam, onOpenGym, onOpenClinic, onContinue }: Props) {
  const { progress, toggleMute } = useProgress()
  const [parentOpen, setParentOpen] = useState(false)
  const days = useMemo(() => getAllDays(), [])
  const exams = useMemo(() => getMockExams(), [])

  const openMistakes = progress.mistakes.filter((m) => !m.resolved).length
  const openConfusions = openMisconceptions(progress).length

  return (
    <div className="mx-auto max-w-5xl px-3 pb-16 pt-3">
      <TopBar
        title="Math Champion 2nd Grade"
        muted={progress.muted}
        onToggleMute={toggleMute}
        rightSlot={
          <button
            type="button"
            className="chunky-btn hidden min-h-[48px] items-center gap-1 bg-violet-100 px-3 text-sm text-violet-800 sm:inline-flex"
            onClick={() => {
              playClick()
              setParentOpen(true)
            }}
          >
            <Users className="h-4 w-4" />
            Parent
          </button>
        }
      />

      <section className="card-panel mb-5 grid gap-3 p-5 sm:grid-cols-3">
        <Stat
          icon={<Trophy className="h-6 w-6 text-amber-500" />}
          label="Trophy Points"
          value={String(Math.round(progress.totalStars))}
        />
        <Stat
          icon={<Flame className="h-6 w-6 animate-flame text-orange-500" />}
          label="Day Streak"
          value={String(progress.streak)}
        />
        <Stat
          icon={<Medal className="h-6 w-6 text-emerald-500" />}
          label="Badges"
          value={String(progress.badges.length)}
        />
      </section>

      {progress.checkpoint ? (
        <section className="card-panel mb-5 border-4 border-emerald-300 bg-emerald-50/80 p-4">
          <p className="text-sm font-extrabold uppercase tracking-wide text-emerald-700">Saved spot</p>
          <p className="mt-1 text-xl font-black text-slate-800">{progress.checkpoint.label}</p>
          <button
            type="button"
            className="chunky-btn mt-3 inline-flex items-center gap-2 bg-emerald-500 px-6 text-white shadow-md"
            onClick={() => {
              playClick()
              onContinue()
            }}
          >
            <Play className="h-5 w-5 fill-white" />
            Continue
          </button>
        </section>
      ) : null}

      <div className="mb-5 flex flex-wrap gap-3">
        <button
          type="button"
          className="chunky-btn inline-flex items-center gap-2 bg-rose-500 px-5 text-white shadow-md"
          onClick={() => {
            playClick()
            onOpenGym()
          }}
        >
          <Dumbbell className="h-5 w-5" />
          Mistake Gym ({openMistakes})
        </button>
        <button
          type="button"
          className="chunky-btn inline-flex items-center gap-2 bg-violet-500 px-5 text-white shadow-md"
          onClick={() => {
            playClick()
            onOpenClinic()
          }}
        >
          <Brain className="h-5 w-5" />
          Confusion Clinic ({openConfusions})
        </button>
        <button
          type="button"
          className="chunky-btn inline-flex items-center gap-2 bg-indigo-500 px-5 text-white shadow-md sm:hidden"
          onClick={() => {
            playClick()
            setParentOpen(true)
          }}
        >
          Parent Mode
        </button>
      </div>

      <h2 className="mb-3 text-2xl font-black text-slate-800">Adventure Trail · Weeks 1–12</h2>
      <div className="space-y-4">
        {WEEK_META.map((week) => {
          const weekDays = days.filter((d) => d.week === week.week)
          return (
            <section key={week.week} className="card-panel p-4 sm:p-5">
              <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <p className="text-sm font-extrabold uppercase tracking-wide text-sky-600">
                    Phase {week.phase}
                  </p>
                  <h3 className="text-xl font-black text-slate-800">
                    Week {week.week}: {week.title}
                  </h3>
                  <p className="text-sm font-bold text-slate-500">{week.focus}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                {weekDays.map((d) => {
                  const key = dayKey(d.week, d.day)
                  const done = progress.days[key]
                  const prevCompleted = Boolean(
                    progress.days[
                      dayKey(d.day === 1 ? d.week - 1 : d.week, d.day === 1 ? 5 : d.day - 1)
                    ]?.completed,
                  )
                  const unlocked =
                    d.week === 1 || prevCompleted || Boolean(done?.completed)

                  return (
                    <button
                      key={d.id}
                      type="button"
                      disabled={!unlocked}
                      className={`chunky-btn flex flex-col items-start px-3 py-3 text-left ${
                        done?.completed
                          ? 'bg-emerald-400 text-white'
                          : unlocked
                            ? 'bg-sky-400 text-white'
                            : 'cursor-not-allowed bg-slate-200 text-slate-400'
                      }`}
                      onClick={() => {
                        if (!unlocked) return
                        playClick()
                        onOpenDay(d.week, d.day)
                      }}
                    >
                      <span className="text-sm font-bold opacity-90">Day {d.day}</span>
                      <span className="line-clamp-2 text-base font-black">{d.title}</span>
                      <span className="mt-2 inline-flex items-center gap-1 text-sm font-extrabold">
                        {unlocked ? (
                          <>
                            <Star className="h-4 w-4 fill-white" />
                            {done ? Math.round(done.starsEarned) : 0}/{done?.maxStars ?? 19}
                          </>
                        ) : (
                          <>
                            <Lock className="h-4 w-4" /> Locked
                          </>
                        )}
                      </span>
                    </button>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>

      <h2 className="mb-3 mt-8 text-2xl font-black text-slate-800">Championship Mock Exams</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {exams.map((exam) => {
          const done = progress.exams[examKey(exam.examNumber)]
          const priorDone =
            exam.examNumber === 1
              ? Boolean(progress.days[dayKey(12, 5)]?.completed) ||
                Object.keys(progress.days).length >= 20
              : Boolean(progress.exams[examKey(exam.examNumber - 1)]?.completed) ||
                Boolean(done?.completed)
          const unlocked = priorDone || exam.examNumber === 1
          return (
            <button
              key={exam.id}
              type="button"
              disabled={!unlocked}
              className={`chunky-btn p-4 text-left ${
                done?.completed
                  ? 'bg-amber-400 text-amber-950'
                  : unlocked
                    ? 'bg-indigo-500 text-white'
                    : 'cursor-not-allowed bg-slate-200 text-slate-400'
              }`}
              onClick={() => {
                if (!unlocked) return
                playClick()
                onOpenExam(exam.examNumber)
              }}
            >
              <p className="text-sm font-bold opacity-90">Exam {exam.examNumber}</p>
              <p className="text-xl font-black">{exam.title}</p>
              <p className="mt-1 text-sm font-bold opacity-90">{exam.description}</p>
              {done?.completed ? (
                <p className="mt-2 font-black">
                  Score {done.score}/{done.maxScore}
                </p>
              ) : null}
            </button>
          )
        })}
      </div>

      {parentOpen ? <ParentModal onClose={() => setParentOpen(false)} /> : null}
    </div>
  )
}

function Stat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-white/70 p-3">
      {icon}
      <div>
        <p className="text-xs font-extrabold uppercase tracking-wide text-slate-500">{label}</p>
        <p className="text-2xl font-black text-slate-800">{value}</p>
      </div>
    </div>
  )
}
