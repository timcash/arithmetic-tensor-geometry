import { useLayoutEffect, useRef } from 'react'
import { paintLens } from './projections.js'
import { cue } from './cues'

export default function Lens({ slide, time, focus }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const el = ref.current,
      ctx = el.getContext('2d')
    let raf, manual, drag, view, w, h, last
    function size() {
      w = el.clientWidth
      h = el.clientHeight
      const d = Math.min(window.devicePixelRatio, 2)
      el.width = w * d
      el.height = h * d
      ctx.setTransform(d, 0, 0, d, 0, 0)
      last = null
    }
    function draw() {
      const progress = time.current.progress
      if (w && h && progress !== last) {
        last = progress
        ctx.clearRect(0, 0, w, h)
        view = paintLens(ctx, w, h, slide.id, progress, manual)
        el.style.cursor = view ? (drag ? 'grabbing' : 'grab') : 'default'
      }
      raf = requestAnimationFrame(draw)
    }
    const clamp = (v, a, b) => Math.max(a, Math.min(v, b))
    function move(e) {
      if (!view || drag !== e.pointerId) return
      const box = el.getBoundingClientRect(),
        x = (e.clientX - box.left - view.left) / view.unit
      manual = view.sphere
        ? [clamp(x, 0, 2), 0]
        : [clamp(1 + x, 0.57, 1.32), clamp((view.y - e.clientY + box.top) / view.unit, -0.34, 0.34)]
      last = null
    }
    function start(e) {
      if (!view || (!view.sphere && e.clientX > innerWidth / 2) || e.button !== 0) return
      drag = e.pointerId
      el.setPointerCapture(drag)
      move(e)
    }
    function end() {
      drag = null
    }
    const observer = new ResizeObserver(size)
    observer.observe(el)
    size()
    draw()
    el.addEventListener('pointerdown', start)
    el.addEventListener('pointermove', move)
    el.addEventListener('lostpointercapture', end)
    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      el.removeEventListener('pointerdown', start)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('lostpointercapture', end)
    }
  }, [slide, time])
  return <canvas className="lens" ref={ref} role="img" aria-label={cue(slide, focus, 'blue').caption} />
}
