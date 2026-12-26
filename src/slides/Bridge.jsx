import { useRef, useLayoutEffect } from 'react'
import { colors } from './colors'
import { sample, shear, cumulative, density } from './bridgeMath'

const [blue, teal, orange] = colors,
  ink = '#2c3748',
  slate = '#596473',
  light = '#cbd2d9'
const tau = 2 * Math.PI
const fmt = (n) => Number(n.toFixed(2)).toString().replace('-', '−')
const grid = (n) => Array.from({ length: n + 1 }, (_, i) => i / n)
const arc = grid(100)
const radius = (w, h) => Math.min(w * (w < 590 ? 0.19 : 0.161), h * 0.355)

// Both panels use the same world units. The same sample drives the geometry,
// the calculation and the projected position in the image.
function paint(ctx, w, h, id, t, manual) {
  const data = sample(id, t, manual)
  const R = radius(w, h),
    cy = h * 0.49
  const size = Math.min(21, Math.max(11, R * 0.122))
  const L = w * 0.24,
    B = w * 0.76,
    small = w < 590
  const at = (x, y, center = L) => [center + x * R, cy - y * R]
  const line = (pts, c = light, d = 1, fill, dash = []) => {
    ctx.beginPath()
    ctx.moveTo(...pts[0])
    for (let i = 1; i < pts.length; i++) ctx.lineTo(...pts[i])
    if (fill) {
      ctx.closePath()
      ctx.fillStyle = fill
      ctx.fill()
    }
    ctx.setLineDash(dash)
    ctx.strokeStyle = c
    ctx.lineWidth = d
    ctx.stroke()
    ctx.setLineDash([])
  }
  const dot = (p, c, r = 5) => {
    ctx.beginPath()
    ctx.arc(...p, r, 0, tau)
    ctx.fillStyle = c
    ctx.fill()
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 1.7
    ctx.stroke()
  }
  const write = (p, value, c = ink, s = size, serif = false) => {
    ctx.font = serif ? 'italic 500 ' + s + 'px Georgia, serif' : '550 ' + s + 'px Inter, sans-serif'
    ctx.fillStyle = c
    ctx.fillText(value, ...p)
  }
  const axes = (center, x0, x1, y0, y1, n) => {
    for (const m of grid(n)) {
      const x = x0 + (x1 - x0) * m,
        y = y0 + (y1 - y0) * m
      line([at(x, y0, center), at(x, y1, center)], '#dce1e7', 0.85)
      line([at(x0, y, center), at(x1, y, center)], '#dce1e7', 0.85)
    }
  }
  const footer = (center, label, c) => write([center, cy + R * 1.24], label, c, size)
  ctx.lineCap = ctx.lineJoin = 'round'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  if (id === 'circle-equation') {
    const { x, y } = data,
      a = x / 5,
      b = y / 5
    axes(L, -1, 1, -1, 1, 10)
    line([at(-1.09, 0), at(1.09, 0)], '#969da9', 1.2)
    line([at(0, -1.09), at(0, 1.09)], '#969da9', 1.2)
    line(
      arc.map((u) => at(Math.cos(tau * u), Math.sin(tau * u))),
      ink,
      1.8,
      '#344e7b07',
    )
    line([at(0, 0), at(a, 0), at(a, b)], '#0000', 1, '#2453e710')
    line([at(0, 0), at(a, 0)], blue, 4)
    line([at(a, 0), at(a, b)], teal, 4)
    line([at(0, 0), at(a, b)], orange, 3)
    dot(at(0, 0), ink, 4)
    dot(at(a, b), orange, small ? 5 : 7)
    if (Math.abs(a) > 0.27) write(at(a / 2, b > 0 ? -0.13 : 0.13), 'x', blue, size * 1.32, true)
    if (Math.abs(b) > 0.27) write(at(a + (a < 0 ? -0.12 : 0.12), b / 2), 'y', teal, size * 1.32, true)
    footer(L, '(' + fmt(x) + ', ' + fmt(y) + ')', ink)
    const q = Number((x * x).toFixed(2)),
      sq = Math.min(R * 0.235, size * 2.2)
    const left = (str, dx, col) => write(at(dx, -0.05, B), str, col, sq)
    write(at(-0.58, 0.35, B), 'x²', blue, sq, true)
    write(at(0.58, 0.35, B), 'y²', teal, sq, true)
    left(fmt(q), -0.58, blue)
    left('+', 0, slate)
    left(fmt(25 - q), 0.58, teal)
    const p = at(-1, -0.42, B)
    ctx.fillStyle = teal
    ctx.fillRect(...p, 2 * R, Math.max(8, R * 0.105))
    ctx.fillStyle = blue
    ctx.fillRect(...p, (2 * R * q) / 25, Math.max(8, R * 0.105))
    write(at(0, -0.86, B), '= 25', orange, sq)
    footer(B, 'r² = 5²', orange)
    return
  }
  if (id === 'shear' || id === 'tensor-section') {
    const vox = id === 'tensor-section'
    function block(center, k = 0) {
      const side = R * (vox ? 1.24 : 0.98)
      const project = (x, y, z) => {
        const [a, b, c] = shear([x - 0.5, y, z - 0.5], k)
        return [
          center + side * (a * 0.94 - c * 0.58 - (k ? 0.44 : 0)),
          cy + side * (a * 0.24 + c * 0.4 + 0.5 - b),
        ]
      }
      const quad = (a, b, c, d, fill, width = 1) => line([a, b, c, d], '#ffffffdd', width, fill)
      const shadow = ctx.createRadialGradient(
        center,
        cy + side * 0.76,
        0,
        center,
        cy + side * 0.76,
        side * 0.97,
      )
      shadow.addColorStop(0, '#1c304536')
      shadow.addColorStop(1, '#1c304500')
      ctx.save()
      ctx.translate(center, cy + side * 0.77)
      ctx.scale(1, 0.23)
      ctx.translate(-center, -cy - side * 0.76)
      ctx.fillStyle = shadow
      ctx.fillRect(center - side, cy - side, side * 2, side * 3)
      ctx.restore()
      const n = vox ? 3 : 1
      for (let layer = 0; layer < n; layer++) {
        const lit = vox && layer === data.k - 1
        const step = vox ? 0.37 : 1,
          lo = layer * step,
          hi = lo + (vox ? 0.26 : 1)
        for (let j = 0; j < 5; j++)
          for (let i = 0; i < 5; i++) {
            const x = i / 5,
              z = j / 5,
              e = 0.2
            const P = (a, b, c) => project(x + a * e, b, z + c * e)
            const fill = vox
              ? lit
                ? i + 5 * j === data.selected
                  ? orange
                  : teal
                : blue
              : k
                ? orange
                : blue
            ctx.globalAlpha = vox && !lit ? 0.095 : 1
            if (vox || i === 4) quad(P(1, lo, 0), P(1, hi, 0), P(1, hi, 1), P(1, lo, 1), fill + 'cc')
            if (vox || j === 4) quad(P(0, lo, 1), P(0, hi, 1), P(1, hi, 1), P(1, lo, 1), fill)
            quad(P(0, hi, 0), P(0, hi, 1), P(1, hi, 1), P(1, hi, 0), fill + (lit ? 'dc' : '70'))
            if (lit && (!small || i + 5 * j === data.selected))
              write(
                P(0.5, hi, 0.5),
                data.cells[j * 5 + i],
                '#fff',
                Math.max(9, Math.min(16, side * 0.067)),
              )
            ctx.globalAlpha = 1
          }
      }
      if (!vox) {
        for (const v of grid(5)) {
          line([project(v, 1, 0), project(v, 1, 1)], '#ffffffa0')
          line([project(1, v, 0), project(1, v, 1)], '#ffffffc9')
          line([project(0, v, 1), project(1, v, 1)], '#ffffffc9')
        }
        const p = project(1, 1, 1)
        dot(p, k ? orange : blue, 6)
        dot(project(1, 0, 1), teal, 5)
      }
    }
    block(L)
    if (vox) {
      const e = R * 0.385
      data.cells.forEach((v, i) => {
        const x = B + ((i % 5) - 2) * e,
          y = cy + (Math.floor(i / 5) - 2) * e
        ctx.fillStyle = i === data.selected ? orange : '#007f7912'
        ctx.fillRect(x - e * 0.47, y - e * 0.47, e * 0.94, e * 0.94)
        write([x, y], v, i === data.selected ? 'white' : teal, Math.min(24, e * 0.46))
      })
      footer(L, 'k = ' + data.k, teal)
      footer(B, 'M₃₅ = ' + data.cells[data.selected], orange)
    } else {
      block(B, data.k)
      footer(L, '(1, 1, 1)', blue)
      footer(B, '(' + fmt(1 + data.k) + ', 1, 1)', orange)
    }
    return
  }
  const reverse = id === 'density-slope'
  const { x, height, area } = data
  const curveCenter = reverse ? L : B,
    lineCenter = reverse ? B : L
  const showArea = id === 'density'
  function plot(center, fn, limit, col) {
    const pt = (a, b) => at(-0.94 + a * 1.88, -0.78 + (b * 1.56) / limit, center)
    axes(center, -0.94, 0.94, -0.78, 0.78, 8)
    line([pt(0, limit * 1.07), pt(0, 0), pt(1.05, 0)], '#596473', 1.4)
    for (const [u, v, label] of [
      [-0.1, 0, '0'],
      [-0.1, limit, limit],
      [1, -0.1 * limit, '1'],
    ])
      write(pt(u, v), label, slate, size * 0.92)
    if (fn === density && !reverse) {
      line([pt(0, 0), pt(x, 0), pt(x, height)], teal, 1.3, teal + '32')
      if (!showArea)
        for (const v of grid(22)) line([pt(v * x, 0), pt(v * x, v * height)], teal + '70', 1.2)
    }
    line(
      arc.map((v) => pt(v, fn(v))),
      col,
      small ? 2 : 3,
    )
    const tip = pt(x, fn(x))
    line([pt(x, 0), tip, pt(0, fn(x))], teal, 1.4, null, [4, 4])
    if (reverse && fn === cumulative) {
      line(
        [-0.21, 0.21].map((d) => pt(x + d, area + d * height)),
        teal,
        2.6,
      )
    }
    dot(tip, col, small ? 4 : 6)
    write(pt(x, (small && x > 0.86 ? -0.23 : -0.11) * limit), 'x', teal, size, true)
  }
  plot(lineCenter, density, 2, reverse ? orange : blue)
  footer(lineCenter, 'p(' + fmt(x) + ') = ' + fmt(height), reverse ? orange : blue)
  if (showArea) {
    line(
      arc.map((v) => at(0.71 * Math.cos(tau * v), 0.71 * Math.sin(tau * v), B)),
      '#dce4e9',
      R * 0.12,
    )
    line(
      arc.map((v) => at(0.71 * Math.sin(tau * v * area), 0.71 * Math.cos(tau * v * area), B)),
      orange,
      R * 0.12,
    )
    write(at(0, 0, B), fmt(area * 100) + '%', orange, size * (small ? 1.32 : 2))
    footer(B, 'P(X ≤ x)', orange)
  } else {
    plot(curveCenter, cumulative, 1, reverse ? blue : orange)
    footer(curveCenter, 'F(' + fmt(x) + ') = ' + Number(area.toFixed(4)), reverse ? blue : orange)
  }
}

export default function Bridge({ slide, time }) {
  const ref = useRef()
  useLayoutEffect(() => {
    const el = ref.current,
      ctx = el.getContext('2d')
    let w, h, raf, last, manual, drag
    function size() {
      const d = Math.min(2, devicePixelRatio)
      w = el.clientWidth
      h = el.clientHeight
      el.width = w * d
      el.height = h * d
      ctx.setTransform(d, 0, 0, d, 0, 0)
      last = null
    }
    function draw() {
      const t = time.current.progress
      if (w && h && t !== last) {
        last = t
        ctx.clearRect(0, 0, w, h)
        paint(ctx, w, h, slide.id, t, manual)
      }
      raf = requestAnimationFrame(draw)
    }
    function move(e) {
      if (drag !== e.pointerId) return
      const b = el.getBoundingClientRect(),
        r = radius(w, h),
        x = e.clientX - b.left - w * 0.24
      manual =
        slide.id === 'circle-equation'
          ? Math.atan2(0.49 * h - e.clientY + b.top, x) / tau
          : Math.max(0, Math.min(1, 0.5 + x / (1.88 * r)))
      last = null
    }
    el.onpointerdown = (e) => {
      drag = e.pointerId
      el.setPointerCapture(drag)
      move(e)
    }
    el.onpointermove = move
    el.onlostpointercapture = () => {
      drag = null
      manual = undefined
      last = null
    }
    const observer = new ResizeObserver(size)
    observer.observe(el)
    size()
    draw()
    return () => {
      observer.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [slide, time])
  return (
    <canvas
      ref={ref}
      className="bridge-scene"
      role="img"
      aria-label={slide.title + '. Drag across the source to explore.'}
    />
  )
}
