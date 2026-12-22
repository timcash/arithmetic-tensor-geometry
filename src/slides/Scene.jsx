import { useLayoutEffect, useRef } from 'react'
import katex from 'katex'
import 'katex/dist/katex.min.css'
import { ease } from './motion.js'
import { drawContents } from './contents.js'
import { frame } from './paint.js'
import { geometry, compose } from './compose.js'
import { groupKey } from './groups.js'

import { colors, tint } from './colors.js'
export default function Scene({ slide, playing, time, focus }) {
  const canvas = useRef(null)
  const labels = useRef([])
  const state = useRef({ angle: [0, 0] })
  useLayoutEffect(() => {
    const st = state.current
    if (st.last?.slide !== slide) {
      st.from = st.last && groupKey(st.last.slide) === groupKey(slide) ? st.last : null
      if (!st.from) st.angle = [0, 0]
    }
    st.focus = focus
    if (st.last?.slide === slide) st.redraw?.()
  }, [slide, focus])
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
      if (!boxes || !w || !h) return
      ctx.clearRect(0, 0, w, h)
      const { progress, labels: opacity } = time.current
      const blend = st.from ? time.current.blend : 1
      if (blend >= 1) st.from = null
      const u = progress * 3 - st.focus
      const emphasis = playing ? ease(u / 0.14) * ease((1 - u) / 0.11) * blend : 1
      const f = frame(
        ctx,
        w,
        h,
        progress,
        st.angle,
        slide.scene,
        st.focus,
        st.from?.slide.scene,
        blend,
        emphasis,
      )
      st.last = geometry(slide, progress)
      const anchors = compose(f, st.from, st.last, blend)
      if (opacity > 0)
        labels.current.forEach((label, i) => {
          const { x, y } = f.project(anchors[i])
          const box = boxes[i]
          const left = i === 0
          const lower = w < 640 && !label.classList.contains('l1')
          const ax = lower ? box.left + box.width * 0.5 : left ? box.right + 10 : box.left - 10
          const ay = lower ? box.top - 8 : box.top + box.height * 0.42
          const active = st.focus === i
          const c = active ? tint('#858585', colors[i], emphasis) : '#858585'
          ctx.strokeStyle = c
          ctx.lineWidth = active ? 1.6 : 1
          ctx.globalAlpha = opacity * (active ? 0.43 + 0.47 * emphasis : 0.43)
          ctx.beginPath()
          ctx.moveTo(ax, ay)
          if (lower) ctx.lineTo(ax, ay - 15)
          else ctx.lineTo(ax + (left ? 1 : -1) * Math.min(46, Math.abs(ax - x) * 0.38), ay)
          ctx.lineTo(x, y)
          ctx.stroke()
          ctx.globalAlpha = opacity
          if (active) {
            ctx.beginPath()
            ctx.arc(x, y, 13, 0, Math.PI * 2)
            ctx.fillStyle = c + '26'
            ctx.fill()
          }
          ctx.beginPath()
          ctx.arc(x, y, active ? 5 : 3, 0, Math.PI * 2)
          ctx.fillStyle = c
          ctx.fill()
          ctx.strokeStyle = '#fff'
          ctx.lineWidth = 1.7
          ctx.stroke()
        })
      ctx.globalAlpha = 1
      drawContents(ctx, f, st.last, anchors, progress, st.focus, blend, st.from?.slide)
    }
    function resize() {
      if (!el.isConnected || labels.current.some((l) => !l)) return
      const d = Math.min(devicePixelRatio || 1, 2)
      w = el.clientWidth
      h = el.clientHeight
      el.width = w * d
      el.height = h * d
      ctx.scale(d, d)
      boxes = labels.current.map((l) => ({
        left: l.offsetLeft,
        top: l.offsetTop,
        width: l.offsetWidth,
        height: l.offsetHeight,
        right: l.offsetLeft + l.offsetWidth,
      }))
      draw()
    }
    function tick(now) {
      if (now - prev >= 1000 / 40) {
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
    st.redraw = draw
    const ro = new ResizeObserver(resize)
    ro.observe(el)
    labels.current.forEach((node) => ro.observe(node))
    resize()
    if (playing) raf = requestAnimationFrame(tick)
    return () => {
      st.redraw = null
      ro.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [slide, playing, time])
  return (
    <>
      <canvas
        ref={canvas}
        className="space"
        aria-label={slide.title + '. Drag to rotate. Double-click to reset.'}
      />
      {slide.tags.map(([, caption], i) => (
        <div
          className={
            'label l' +
            (['i-convexity', 'i-removing-the-mean', 'i-losing-a-dimension'].includes(slide.id)
              ? [0, 2, 1][i]
              : i)
          }
          style={{ color: focus === i ? colors[i] : '#626262' }}
          data-active={focus === i}
          key={i}
          ref={(el) => (labels.current[i] = el)}
        >
          <div
            dangerouslySetInnerHTML={{
              __html: katex.renderToString(slide.tags[i][0], {
                throwOnError: false,
                output: 'htmlAndMathml',
              }),
            }}
          />
          <span>{caption}</span>
        </div>
      ))}
    </>
  )
}
