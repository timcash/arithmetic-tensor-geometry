import { useLayoutEffect, useRef } from 'react'
import 'katex/dist/katex.min.css'
import { ease } from './motion.js'
import { drawContents } from './contents.js'
import { frame } from './paint.js'
import { geometry, compose } from './compose.js'
import { groupKey } from './groups.js'

export default function Scene({ slide, time, focus }) {
  const canvas = useRef(null)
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
      drag
    function draw() {
      if (!w || !h) return
      ctx.clearRect(0, 0, w, h)
      const { progress } = time.current
      const blend = st.from ? time.current.blend : 1
      if (blend >= 1) st.from = null
      const u = progress * 3 - st.focus
      const emphasis = ease(u / 0.14) * ease((1 - u) / 0.11) * blend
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
      drawContents(ctx, f, st.last, anchors, progress, st.focus, blend, st.from?.slide)
    }
    function resize() {
      if (!el.isConnected) return
      const d = Math.min(devicePixelRatio || 1, 2)
      w = el.clientWidth
      h = el.clientHeight
      el.width = w * d
      el.height = h * d
      ctx.scale(d, d)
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
    resize()
    raf = requestAnimationFrame(tick)
    return () => {
      st.redraw = null
      ro.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [slide, time])
  return (
    <canvas
      ref={canvas}
      className="space"
      aria-label={slide.title + '. Drag to rotate. Double-click to reset.'}
    />
  )
}
