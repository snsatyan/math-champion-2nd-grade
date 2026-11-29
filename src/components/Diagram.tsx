import type { ReactNode } from 'react'
import type { DiagramConfig } from '../data/types'

interface Props {
  config: DiagramConfig
  className?: string
}

export function Diagram({ config, className = '' }: Props) {
  if (config.kind === 'none') return null

  return (
    <div className={`w-full overflow-hidden rounded-2xl bg-sky-50/80 p-3 ${className}`}>
      <svg viewBox="0 0 320 180" className="mx-auto h-auto w-full max-w-md" role="img" aria-label={config.caption ?? config.kind}>
        {renderDiagram(config)}
      </svg>
      {config.caption ? (
        <p className="mt-1 text-center text-sm font-bold text-slate-600">{config.caption}</p>
      ) : null}
    </div>
  )
}

function renderDiagram(config: DiagramConfig) {
  switch (config.kind) {
    case 'number-line':
      return <NumberLine values={config.values ?? [0, 10, 20]} highlight={config.highlight} labels={config.labels} />
    case 'balance-scale':
      return <BalanceScale labels={config.labels ?? ['A', 'B']} values={config.values} />
    case 'venn':
      return <Venn labels={config.labels ?? ['Left', 'Both', 'Right']} values={config.values ?? [3, 2, 4]} />
    case 'grid':
      return <Grid rows={config.rows ?? 3} cols={config.cols ?? 3} highlight={config.highlight} labels={config.labels} />
    case 'paper-fold':
      return <PaperFold values={config.values} />
    case 'cube-stack':
      return <CubeStack values={config.values ?? [2, 3, 1]} />
    case 'cycle-beads':
      return <CycleBeads labels={config.labels ?? ['R', 'B', 'G']} highlight={config.highlight?.[0]} />
    case 'shapes-overlap':
      return <ShapesOverlap />
    case 'clock':
      return <ClockFace values={config.values ?? [3, 0]} />
    case 'coins':
      return <Coins labels={config.labels} values={config.values} />
    case 'calendar':
      return <CalendarGrid highlight={config.highlight} />
    case 'queue':
      return <Queue labels={config.labels ?? ['A', 'B', 'C', 'D', 'E']} highlight={config.highlight} />
    case 'magic-square':
      return <MagicSquare values={config.values ?? [2, 7, 6, 9, 5, 1, 4, 3, 8]} />
    case 'path-grid':
      return <PathGrid rows={config.rows ?? 3} cols={config.cols ?? 3} />
    case 'pairing':
      return <Pairing values={config.values ?? [6]} />
    case 'place-value':
      return <PlaceValue labels={config.labels ?? ['3', '4', '5']} />
    case 'reverse-machine':
      return <ReverseMachine labels={config.labels ?? ['+3', '×2']} values={config.values} />
    case 'staircase':
      return <Staircase values={config.values ?? [1, 2, 3, 4]} />
    case 'dice':
      return <DiceFace values={config.values ?? [5]} />
    default:
      return null
  }
}

function NumberLine({
  values,
  highlight,
  labels,
}: {
  values: number[]
  highlight?: number[]
  labels?: string[]
}) {
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = Math.max(1, max - min)
  const x = (v: number) => 30 + ((v - min) / span) * 260
  return (
    <g>
      <line x1="20" y1="90" x2="300" y2="90" stroke="#0ea5e9" strokeWidth="4" strokeLinecap="round" />
      {values.map((v, i) => (
        <g key={i}>
          <line x1={x(v)} y1="78" x2={x(v)} y2="102" stroke="#0369a1" strokeWidth="3" />
          <text x={x(v)} y="125" textAnchor="middle" fontSize="16" fontWeight="800" fill="#0f172a">
            {labels?.[i] ?? v}
          </text>
          {highlight?.includes(v) ? <circle cx={x(v)} cy="90" r="10" fill="#f59e0b" /> : null}
        </g>
      ))}
      {(highlight ?? []).filter((h) => !values.includes(h)).map((h, i) => (
        <g key={`h-${i}`}>
          <circle cx={x(h)} cy="90" r="10" fill="#fb7185" />
          <text x={x(h)} y="60" textAnchor="middle" fontSize="14" fontWeight="800" fill="#be123c">
            {h}
          </text>
        </g>
      ))}
    </g>
  )
}

function BalanceScale({ labels, values }: { labels: string[]; values?: number[] }) {
  return (
    <g>
      <line x1="160" y1="40" x2="160" y2="130" stroke="#64748b" strokeWidth="6" />
      <polygon points="145,130 175,130 190,160 130,160" fill="#94a3b8" />
      <line x1="60" y1="70" x2="260" y2="70" stroke="#475569" strokeWidth="6" strokeLinecap="round" />
      <rect x="40" y="70" width="70" height="40" rx="10" fill="#38bdf8" />
      <rect x="210" y="70" width="70" height="40" rx="10" fill="#34d399" />
      <text x="75" y="96" textAnchor="middle" fontSize="16" fontWeight="800" fill="#0f172a">
        {labels[0]}
        {values?.[0] != null ? `=${values[0]}` : ''}
      </text>
      <text x="245" y="96" textAnchor="middle" fontSize="16" fontWeight="800" fill="#0f172a">
        {labels[1]}
        {values?.[1] != null ? `=${values[1]}` : ''}
      </text>
      <text x="160" y="28" textAnchor="middle" fontSize="18" fontWeight="900" fill="#f59e0b">
        =
      </text>
    </g>
  )
}

function Venn({ labels, values }: { labels: string[]; values: number[] }) {
  return (
    <g>
      <circle cx="125" cy="90" r="55" fill="#38bdf8" fillOpacity="0.45" stroke="#0284c7" strokeWidth="3" />
      <circle cx="195" cy="90" r="55" fill="#34d399" fillOpacity="0.45" stroke="#059669" strokeWidth="3" />
      <text x="95" y="95" textAnchor="middle" fontSize="22" fontWeight="900" fill="#0f172a">
        {values[0]}
      </text>
      <text x="160" y="95" textAnchor="middle" fontSize="22" fontWeight="900" fill="#0f172a">
        {values[1]}
      </text>
      <text x="225" y="95" textAnchor="middle" fontSize="22" fontWeight="900" fill="#0f172a">
        {values[2]}
      </text>
      <text x="90" y="160" textAnchor="middle" fontSize="12" fontWeight="700" fill="#334155">
        {labels[0]}
      </text>
      <text x="160" y="28" textAnchor="middle" fontSize="12" fontWeight="700" fill="#334155">
        {labels[1]}
      </text>
      <text x="230" y="160" textAnchor="middle" fontSize="12" fontWeight="700" fill="#334155">
        {labels[2]}
      </text>
    </g>
  )
}

function Grid({
  rows,
  cols,
  highlight,
  labels,
}: {
  rows: number
  cols: number
  highlight?: number[]
  labels?: string[]
}) {
  const cell = Math.min(40, 240 / cols)
  const startX = (320 - cols * cell) / 2
  const startY = (180 - rows * cell) / 2
  const cells = []
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c
      const on = highlight?.includes(i)
      cells.push(
        <g key={i}>
          <rect
            x={startX + c * cell}
            y={startY + r * cell}
            width={cell - 4}
            height={cell - 4}
            rx="8"
            fill={on ? '#fbbf24' : '#e0f2fe'}
            stroke="#0284c7"
            strokeWidth="2"
          />
          {labels?.[i] ? (
            <text
              x={startX + c * cell + (cell - 4) / 2}
              y={startY + r * cell + (cell - 4) / 2 + 5}
              textAnchor="middle"
              fontSize="14"
              fontWeight="800"
              fill="#0f172a"
            >
              {labels[i]}
            </text>
          ) : null}
        </g>,
      )
    }
  }
  return <g>{cells}</g>
}

function PaperFold({ values }: { values?: number[] }) {
  const holes = values?.[0] ?? 1
  return (
    <g>
      <rect x="90" y="30" width="140" height="120" rx="8" fill="#fef3c7" stroke="#d97706" strokeWidth="3" />
      <path d="M90 30 L160 90 L90 150" fill="#fde68a" stroke="#d97706" strokeWidth="2" />
      {Array.from({ length: holes }).map((_, i) => (
        <circle key={i} cx={180 + (i % 2) * 20} cy={70 + Math.floor(i / 2) * 25} r="8" fill="#0ea5e9" />
      ))}
      <text x="160" y="170" textAnchor="middle" fontSize="12" fontWeight="700" fill="#92400e">
        Fold → punch → unfold
      </text>
    </g>
  )
}

function CubeStack({ values }: { values: number[] }) {
  const cubes: ReactNode[] = []
  let idx = 0
  values.forEach((h, col) => {
    for (let y = 0; y < h; y++) {
      const cx = 80 + col * 55
      const cy = 140 - y * 28
      cubes.push(
        <g key={idx++}>
          <polygon points={`${cx},${cy - 20} ${cx + 22},${cy - 10} ${cx + 22},${cy + 10} ${cx},${cy + 20} ${cx - 22},${cy + 10} ${cx - 22},${cy - 10}`} fill="#38bdf8" stroke="#0369a1" strokeWidth="2" />
          <polygon points={`${cx},${cy - 20} ${cx + 22},${cy - 10} ${cx},${cy} ${cx - 22},${cy - 10}`} fill="#7dd3fc" stroke="#0369a1" strokeWidth="1" />
        </g>,
      )
    }
  })
  return <g>{cubes}</g>
}

function CycleBeads({ labels, highlight }: { labels: string[]; highlight?: number }) {
  const colors = ['#fb7185', '#38bdf8', '#34d399', '#fbbf24', '#a78bfa']
  return (
    <g>
      {Array.from({ length: 12 }).map((_, i) => {
        const label = labels[i % labels.length]!
        const cx = 35 + i * 24
        const active = highlight != null && i === highlight - 1
        return (
          <g key={i}>
            <circle cx={cx} cy="90" r={active ? 14 : 11} fill={colors[i % colors.length]} stroke={active ? '#0f172a' : 'white'} strokeWidth={active ? 3 : 2} />
            <text x={cx} y="95" textAnchor="middle" fontSize="10" fontWeight="800" fill="white">
              {label[0]}
            </text>
          </g>
        )
      })}
    </g>
  )
}

function ShapesOverlap() {
  return (
    <g>
      <rect x="70" y="40" width="100" height="100" rx="12" fill="#38bdf8" fillOpacity="0.55" stroke="#0284c7" strokeWidth="3" />
      <circle cx="190" cy="95" r="55" fill="#fbbf24" fillOpacity="0.55" stroke="#d97706" strokeWidth="3" />
      <text x="160" y="100" textAnchor="middle" fontSize="16" fontWeight="800" fill="#0f172a">
        overlap
      </text>
    </g>
  )
}

function ClockFace({ values }: { values: number[] }) {
  const hour = values[0] ?? 3
  const minute = values[1] ?? 0
  const hourAngle = ((hour % 12) + minute / 60) * 30 - 90
  const minuteAngle = minute * 6 - 90
  const hx = 160 + Math.cos((hourAngle * Math.PI) / 180) * 35
  const hy = 90 + Math.sin((hourAngle * Math.PI) / 180) * 35
  const mx = 160 + Math.cos((minuteAngle * Math.PI) / 180) * 50
  const my = 90 + Math.sin((minuteAngle * Math.PI) / 180) * 50
  return (
    <g>
      <circle cx="160" cy="90" r="70" fill="#fff" stroke="#0ea5e9" strokeWidth="5" />
      {[12, 3, 6, 9].map((n, i) => {
        const a = ((n === 12 ? 0 : n) * 30 - 90) * (Math.PI / 180)
        const tx = 160 + Math.cos(a) * 55
        const ty = 90 + Math.sin(a) * 55
        return (
          <text key={i} x={tx} y={ty + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill="#0f172a">
            {n}
          </text>
        )
      })}
      <line x1="160" y1="90" x2={hx} y2={hy} stroke="#0f172a" strokeWidth="5" strokeLinecap="round" />
      <line x1="160" y1="90" x2={mx} y2={my} stroke="#fb7185" strokeWidth="3" strokeLinecap="round" />
      <circle cx="160" cy="90" r="5" fill="#f59e0b" />
    </g>
  )
}

function Coins({ labels, values }: { labels?: string[]; values?: number[] }) {
  const coins = labels ?? ['25¢', '10¢', '5¢', '1¢']
  return (
    <g>
      {coins.map((c, i) => (
        <g key={i}>
          <circle cx={55 + i * 70} cy="90" r="28" fill="#fde68a" stroke="#d97706" strokeWidth="4" />
          <text x={55 + i * 70} y="96" textAnchor="middle" fontSize="14" fontWeight="900" fill="#92400e">
            {c}
          </text>
          {values?.[i] != null ? (
            <text x={55 + i * 70} y="150" textAnchor="middle" fontSize="14" fontWeight="800" fill="#0f172a">
              ×{values[i]}
            </text>
          ) : null}
        </g>
      ))}
    </g>
  )
}

function CalendarGrid({ highlight }: { highlight?: number[] }) {
  const days = Array.from({ length: 14 }, (_, i) => i + 1)
  return (
    <g>
      {days.map((d, i) => {
        const col = i % 7
        const row = Math.floor(i / 7)
        const on = highlight?.includes(d)
        return (
          <g key={d}>
            <rect
              x={40 + col * 35}
              y={40 + row * 50}
              width="30"
              height="40"
              rx="8"
              fill={on ? '#fb7185' : '#e0f2fe'}
              stroke="#0284c7"
              strokeWidth="2"
            />
            <text x={55 + col * 35} y={65 + row * 50} textAnchor="middle" fontSize="14" fontWeight="800" fill="#0f172a">
              {d}
            </text>
          </g>
        )
      })}
    </g>
  )
}

function Queue({ labels, highlight }: { labels: string[]; highlight?: number[] }) {
  return (
    <g>
      {labels.map((lab, i) => {
        const on = highlight?.includes(i)
        return (
          <g key={i}>
            <circle cx={40 + i * 50} cy="90" r="22" fill={on ? '#fbbf24' : '#38bdf8'} stroke="#0f172a" strokeWidth="3" />
            <text x={40 + i * 50} y="96" textAnchor="middle" fontSize="14" fontWeight="900" fill="#0f172a">
              {lab}
            </text>
            <text x={40 + i * 50} y="140" textAnchor="middle" fontSize="12" fontWeight="700" fill="#64748b">
              #{i + 1}
            </text>
          </g>
        )
      })}
    </g>
  )
}

function MagicSquare({ values }: { values: number[] }) {
  return (
    <Grid
      rows={3}
      cols={3}
      labels={values.map(String)}
      highlight={[]}
    />
  )
}

function PathGrid({ rows, cols }: { rows: number; cols: number }) {
  return (
    <g>
      <Grid rows={rows} cols={cols} highlight={[0, rows * cols - 1]} />
      <text x="40" y="24" fontSize="12" fontWeight="800" fill="#059669">
        Start
      </text>
      <text x="250" y="170" fontSize="12" fontWeight="800" fill="#be123c">
        End
      </text>
    </g>
  )
}

function Pairing({ values }: { values: number[] }) {
  const n = values[0] ?? 6
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => (
        <circle key={i} cx={40 + (i % 6) * 45} cy={70 + Math.floor(i / 6) * 50} r="18" fill="#a78bfa" stroke="#5b21b6" strokeWidth="3" />
      ))}
      <text x="160" y="160" textAnchor="middle" fontSize="14" fontWeight="800" fill="#0f172a">
        Pair them up!
      </text>
    </g>
  )
}

function PlaceValue({ labels }: { labels: string[] }) {
  const titles = ['Hundreds', 'Tens', 'Ones'].slice(-labels.length)
  return (
    <g>
      {labels.map((d, i) => (
        <g key={i}>
          <rect x={50 + i * 90} y="45" width="70" height="80" rx="14" fill="#fef3c7" stroke="#d97706" strokeWidth="3" />
          <text x={85 + i * 90} y="95" textAnchor="middle" fontSize="32" fontWeight="900" fill="#0f172a">
            {d}
          </text>
          <text x={85 + i * 90} y="150" textAnchor="middle" fontSize="12" fontWeight="700" fill="#92400e">
            {titles[i]}
          </text>
        </g>
      ))}
    </g>
  )
}

function ReverseMachine({ labels, values }: { labels: string[]; values?: number[] }) {
  return (
    <g>
      <rect x="30" y="60" width="60" height="50" rx="12" fill="#e0f2fe" stroke="#0284c7" strokeWidth="3" />
      <text x="60" y="92" textAnchor="middle" fontSize="16" fontWeight="800" fill="#0f172a">
        {values?.[0] ?? '?'}
      </text>
      <path d="M95 85 H130" stroke="#0f172a" strokeWidth="4" markerEnd="url(#arrow)" />
      <rect x="130" y="55" width="90" height="60" rx="14" fill="#fbbf24" stroke="#d97706" strokeWidth="3" />
      <text x="175" y="80" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0f172a">
        {labels[0]}
      </text>
      <text x="175" y="98" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0f172a">
        {labels[1] ?? ''}
      </text>
      <path d="M225 85 H255" stroke="#0f172a" strokeWidth="4" />
      <rect x="255" y="60" width="50" height="50" rx="12" fill="#bbf7d0" stroke="#059669" strokeWidth="3" />
      <text x="280" y="92" textAnchor="middle" fontSize="16" fontWeight="800" fill="#0f172a">
        {values?.[1] ?? '?'}
      </text>
      <defs>
        <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill="#0f172a" />
        </marker>
      </defs>
    </g>
  )
}

function Staircase({ values }: { values: number[] }) {
  return (
    <g>
      {values.map((h, i) => (
        <rect
          key={i}
          x={60 + i * 50}
          y={140 - h * 28}
          width="44"
          height={h * 28}
          rx="6"
          fill="#38bdf8"
          stroke="#0369a1"
          strokeWidth="3"
        />
      ))}
      <text x="160" y="170" textAnchor="middle" fontSize="12" fontWeight="700" fill="#334155">
        Find the perimeter
      </text>
    </g>
  )
}

function DiceFace({ values }: { values: number[] }) {
  const n = values[0] ?? 5
  const positions: Record<number, [number, number][]> = {
    1: [[0, 0]],
    2: [[-1, -1], [1, 1]],
    3: [[-1, -1], [0, 0], [1, 1]],
    4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
    5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
    6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
  }
  return (
    <g>
      <rect x="110" y="40" width="100" height="100" rx="18" fill="#fff" stroke="#0f172a" strokeWidth="4" />
      {(positions[n] ?? positions[5]!).map(([dx, dy], i) => (
        <circle key={i} cx={160 + dx * 24} cy={90 + dy * 24} r="8" fill="#0f172a" />
      ))}
    </g>
  )
}
