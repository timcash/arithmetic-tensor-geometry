import { useEffect, useRef, useState } from 'react'
import { Rotate3D, RotateCcw } from 'lucide-react'

const { sin, cos, PI, hypot } = Math
const tau = 2 * PI
const around = 52,
  along = 234

// A tube carried by a moving frame along a (2,3) torus knot.
function vertex(i, j) {
  const t = (tau * i) / along,
    u = (tau * j) / around
  const r = 2 + 0.88 * cos(3 * t),
    z = 1.12 * sin(3 * t)
  const dx = -2.64 * sin(3 * t),
    dy = 2 * r,
    dz = 3.36 * cos(3 * t)
  const d = hypot(dx, dy, dz),
    h = hypot(dx, dy)
  const a = 0.68 * cos(u),
    b = 0.68 * sin(u)
  const x = r + (a * dy + (b * dx * dz) / d) / h,
    y = (-a * dx + (b * dy * dz) / d) / h
  const theta = 2 * t - 0.22
  return [x * cos(theta) - y * sin(theta), x * sin(theta) + y * cos(theta), z - (b * h) / d]
}

const mesh = Array.from({ length: along * around }, (_, k) => vertex(Math.floor(k / around), k % around))
const faces = mesh.map((_, k) => {
  const next = (k + around) % mesh.length
  const step = k % around === around - 1 ? 1 - around : 1
  return [k, next, next + step, k + step]
})

function draw(canvas, [a, b], dark) {
  const ctx = canvas.getContext('2d')
  const scale = Math.min(devicePixelRatio || 1, 2.5)
  canvas.width = Math.round(canvas.clientWidth * scale)
  canvas.height = Math.round(canvas.clientHeight * scale)
  const points = mesh.map(([x, y, z]) => {
    const X = x * cos(b) - z * sin(b),
      Z = x * sin(b) + z * cos(b)
    return [X, y * cos(a) - Z * sin(a), y * sin(a) + Z * cos(a)]
  })
  const xs = points.map((p) => p[0]),
    ys = points.map((p) => p[1])
  const cx = (Math.max(...xs) + Math.min(...xs)) / 2,
    cy = (Math.max(...ys) + Math.min(...ys)) / 2
  const s = Math.min(
    canvas.width / 7.45,
    canvas.height / Math.max(6.85, Math.max(...ys) - Math.min(...ys) + 0.4),
  )
  ctx.setTransform(s, 0, 0, s, canvas.width / 2 - cx * s, canvas.height / 2 - cy * s)
  ctx.lineJoin = 'round'
  const sorted = []
  for (const f of faces) {
    const [p, q, r, t] = f.map((i) => points[i])
    const area = (r[0] - p[0]) * (t[1] - q[1]) - (r[1] - p[1]) * (t[0] - q[0])
    if (area < 0) sorted.push({ p, q, r, t, depth: p[2] + r[2] })
  }
  sorted.sort((a, b) => a.depth - b.depth)
  ctx.strokeStyle = dark ? '#ff8161' : '#dd421e'
  ctx.fillStyle = dark ? '#2d201c' : '#fff5e9'
  ctx.lineWidth = Math.max(0.011, (scale * 0.63) / s)
  for (const { p, q, r, t } of sorted) {
    ctx.beginPath()
    ctx.moveTo(p[0], p[1])
    ctx.lineTo(q[0], q[1])
    ctx.lineTo(r[0], r[1])
    ctx.lineTo(t[0], t[1])
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  }
}

const start = [0.68, 0.06]
export default function Figure({ dark }) {
  const ref = useRef(null)
  const [angle, set] = useState(start)
  const drag = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    const observer = new ResizeObserver(() => draw(canvas, angle, dark))
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [angle, dark])
  return (
    <div className="figure">
      <div className="grid" />
      <svg viewBox="0 0 550 400" className="axes" aria-hidden="true">
        <path d="M278 20V382 M42 324L508 89 M25 124L523 299" />
        <text x="287" y="30">
          z
        </text>
        <text x="516" y="89">
          y
        </text>
        <text x="532" y="302">
          x
        </text>
      </svg>
      <canvas
        ref={ref}
        aria-label="Rotatable wireframe trefoil knot. Drag or use arrow keys to rotate."
        tabIndex={0}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          drag.current = [e.clientX, e.clientY, ...angle]
        }}
        onPointerMove={(e) => {
          if (!drag.current) return
          const [x, y, a, b] = drag.current
          set([a + (e.clientY - y) * 0.009, b + (e.clientX - x) * 0.009])
        }}
        onLostPointerCapture={() => (drag.current = null)}
        onKeyDown={(e) => {
          const delta = {
            ArrowUp: [-0.1, 0],
            ArrowDown: [0.1, 0],
            ArrowLeft: [0, -0.1],
            ArrowRight: [0, 0.1],
          }[e.key]
          if (delta) {
            e.preventDefault()
            set(angle.map((v, i) => v + delta[i]))
          }
        }}
      />
      {angle === start ? (
        <span className="hint">
          <Rotate3D size={17} />
          Drag to rotate
        </span>
      ) : (
        <button className="hint" onClick={() => set(start)}>
          <RotateCcw size={14} />
          Reset view
        </button>
      )}
    </div>
  )
}
