import { Eraser, Pencil } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { playClick } from '../lib/audio'

const COLORS = ['#0f172a', '#e11d48', '#2563eb', '#059669', '#d97706']

export function Scratchpad({ defaultOpen = false }: { defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen)
  const [color, setColor] = useState(COLORS[0]!)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)
  const last = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => {
    if (!open) return
    const canvas = canvasRef.current
    if (!canvas) return
    const parent = canvas.parentElement
    if (!parent) return
    const resize = () => {
      const rect = parent.getBoundingClientRect()
      const ratio = window.devicePixelRatio || 1
      canvas.width = rect.width * ratio
      canvas.height = 180 * ratio
      canvas.style.width = `${rect.width}px`
      canvas.style.height = '180px'
      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'
        ctx.lineWidth = 4
      }
    }
    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [open])

  const pos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    return { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }

  const start = (e: React.PointerEvent<HTMLCanvasElement>) => {
    drawing.current = true
    last.current = pos(e)
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current || !last.current) return
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return
    const p = pos(e)
    ctx.strokeStyle = color
    ctx.beginPath()
    ctx.moveTo(last.current.x, last.current.y)
    ctx.lineTo(p.x, p.y)
    ctx.stroke()
    last.current = p
  }

  const end = () => {
    drawing.current = false
    last.current = null
  }

  const clear = () => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    playClick()
  }

  return (
    <div className="card-panel mt-3 overflow-hidden">
      <button
        type="button"
        className="flex w-full items-center justify-between px-4 py-3 text-left text-lg font-extrabold text-slate-700"
        onClick={() => {
          playClick()
          setOpen((v) => !v)
        }}
      >
        <span className="inline-flex items-center gap-2">
          <Pencil className="h-5 w-5 text-sky-500" />
          Doodle Pad
        </span>
        <span className="text-sky-600">{open ? 'Hide' : 'Open'}</span>
      </button>
      {open ? (
        <div className="border-t border-sky-100 px-3 pb-3">
          <div className="mb-2 flex flex-wrap items-center gap-2 pt-2">
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                aria-label={`Pen color ${c}`}
                className={`h-10 w-10 rounded-full border-4 ${color === c ? 'border-slate-800 scale-110' : 'border-white'}`}
                style={{ backgroundColor: c }}
                onClick={() => {
                  playClick()
                  setColor(c)
                }}
              />
            ))}
            <button
              type="button"
              className="chunky-btn ml-auto inline-flex items-center gap-2 bg-rose-100 px-4 text-base text-rose-700"
              onClick={clear}
            >
              <Eraser className="h-5 w-5" />
              Clear
            </button>
          </div>
          <div className="overflow-hidden rounded-2xl border-2 border-dashed border-sky-200 bg-white">
            <canvas
              ref={canvasRef}
              className="touch-none block h-[180px] w-full cursor-crosshair"
              onPointerDown={start}
              onPointerMove={move}
              onPointerUp={end}
              onPointerLeave={end}
            />
          </div>
        </div>
      ) : null}
    </div>
  )
}
