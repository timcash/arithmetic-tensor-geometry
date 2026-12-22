import { useLayoutEffect, useRef } from 'react'
import katex from 'katex'
import 'katex/dist/katex.min.css'
import { frame } from './paint.js'
import { model } from './geometry.js'

const colors = ['#234dea', '#526589', '#d85711']
export default function Scene({ slide, playing }) {
  const canvas = useRef(null)
  const labels = useRef([])
  const state = useRef({ time: 0, angle: [0, 0] })
  useLayoutEffect(() => {
    state.current = { time: 1.3, angle: [0, 0] }
  }, [slide])
  useLayoutEffect(() => {
    const el = canvas.current,
      ctx = el.getContext('2d')
    const st = state.current
    let w,
      h,
      raf,
      prev = performance.now(),
      drag,
      boxes
    function draw() {
      ctx.clearRect(0, 0, w, h)
      const f = frame(ctx, w, h, st.time, st.angle, slide.scene)
      const anchors = model(f, slide.scene, slide.id)
      f.flush()
      labels.current.forEach((label, i) => {
        const { x, y } = f.project(anchors[i])
        const box = boxes[i]
        const left = i === 0
        const lower = w < 640 && i !== 1
        const ax = lower ? box.left + box.width * 0.5 : left ? box.right + 10 : box.left - 10
        const ay = lower ? box.top - 8 : box.top + box.height * 0.42
        const c = colors[i]
        ctx.strokeStyle = c
        ctx.lineWidth = 1.15
        ctx.globalAlpha = 0.76
        ctx.beginPath()
        ctx.moveTo(ax, ay)
        if (lower) ctx.lineTo(ax, ay - 15)
        else ctx.lineTo(ax + (left ? 1 : -1) * Math.min(46, Math.abs(ax - x) * 0.38), ay)
        ctx.lineTo(x, y)
        ctx.stroke()
        ctx.globalAlpha = 1
        ctx.beginPath()
        ctx.arc(x, y, 4.4, 0, Math.PI * 2)
        ctx.fillStyle = c
        ctx.fill()
        ctx.strokeStyle = '#fff'
        ctx.lineWidth = 1.7
        ctx.stroke()
      })
    }
    function resize() {
      const d = Math.min(devicePixelRatio || 1, 2)
      w = el.clientWidth
      h = el.clientHeight
      el.width = w * d
      el.height = h * d
      ctx.scale(d, d)
      boxes = labels.current.map((label) => label.getBoundingClientRect())
      draw()
    }
    function tick(now) {
      if (now - prev >= 1000 / 40) {
        if (!drag) st.time = (st.time + Math.min(now - prev, 80) / 1000) % 10
        prev = now
        draw()
      }
      raf = requestAnimationFrame(tick)
    }
    el.onpointerdown = (e) => {
      el.setPointerCapture(e.pointerId)
      drag = [e.clientX, e.clientY, ...st.angle]
    }
    el.onpointermove = (e) => {
      if (!drag) return
      st.angle = [
        drag[2] - (e.clientX - drag[0]) * 0.008,
        Math.min(0.55, Math.max(-0.42, drag[3] - (e.clientY - drag[1]) * 0.006)),
      ]
      draw()
    }
    el.onlostpointercapture = () => (drag = null)
    el.ondblclick = () => {
      st.angle = [0, 0]
      draw()
    }
    const ro = new ResizeObserver(resize)
    ro.observe(el)
    labels.current.forEach((node) => ro.observe(node))
    resize()
    if (playing) raf = requestAnimationFrame(tick)
    return () => {
      ro.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [slide, playing])
  return (
    <>
      <canvas
        ref={canvas}
        className="space"
        aria-label={slide.title + '. Drag to rotate. Double-click to reset.'}
      />
      {slide.tags.map(([math, caption], i) => (
        <div
          className={'label l' + i}
          style={{ color: colors[i] }}
          key={i}
          ref={(el) => (labels.current[i] = el)}
        >
          <div
            dangerouslySetInnerHTML={{
              __html: katex.renderToString(math, { throwOnError: false, output: 'htmlAndMathml' }),
            }}
          />
          <span>{caption}</span>
        </div>
      ))}
    </>
  )
}
