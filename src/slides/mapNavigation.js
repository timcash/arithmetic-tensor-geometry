// A second transform above the animated camera keeps the projection and
// its SVG lines, HTML labels and hit targets in the same coordinate space.
export const home = { x: 0, y: 0, scale: 1 }
const clamp = (n, lo, hi) => Math.max(lo, Math.min(n, hi))
export function moveMap(pose, from, to, factor, { width, height, top, bottom }) {
  const scale = clamp(pose.scale * factor, 0.65, 6)
  const ratio = scale / pose.scale
  const x = to.x - (from.x - pose.x) * ratio
  const y = to.y - (from.y - pose.y) * ratio
  // Keep a portion of the drawing reachable at the edges of the viewport.
  const margin = Math.min(0.19 * width, 0.24 * height) * Math.min(1, scale)
  return {
    scale,
    x: clamp(x, margin - width * scale, width - margin),
    y: clamp(y, top + margin - bottom * scale, bottom - margin - top * scale),
  }
}

export function gesture(points) {
  const [a, b] = points
  if (!b) return { ...a, distance: 0 }
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, distance: Math.hypot(a.x - b.x, a.y - b.y) }
}

export function attachMap(el, level, takeControl) {
  let pose = home,
    dragged = false,
    down,
    gestureScale = 1
  const points = new Map()
  const plane = el.querySelector('.map-plane')
  const listeners = new AbortController()
  const on = (event, fn, capture = false) =>
    el.addEventListener(event, fn, { capture, passive: false, signal: listeners.signal })
  function bounds() {
    const width = el.clientWidth,
      height = el.clientHeight
    return { width, height, top: height * (level === 'atlas' ? 0.22 : 0.34), bottom: 0.88 * height }
  }
  function apply(next, smooth = false) {
    pose = next
    plane.style.transition = smooth ? 'transform .38s cubic-bezier(.2,.8,.2,1)' : 'none'
    plane.style.transform = 'translate3d(' + pose.x + 'px,' + pose.y + 'px,0) scale(' + pose.scale + ')'
    el.classList.toggle('moved', pose !== home)
  }
  function move(from, to, factor, smooth = false) {
    takeControl()
    apply(moveMap(pose, from, to, factor, bounds()), smooth)
  }
  function zoom(factor) {
    const { width, top, bottom } = bounds()
    const center = { x: width / 2, y: (top + bottom) / 2 }
    if (!factor) {
      takeControl()
      apply(home, true)
    } else move(center, center, factor, true)
  }
  const point = (e) => ({ x: e.clientX, y: e.clientY })
  on('wheel', (e) => {
    e.preventDefault()
    const p = point(e)
    const delta = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? el.clientHeight : 1
    if (!e.ctrlKey && (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) * 0.35)) {
      move(
        p,
        { x: p.x - (e.deltaX || e.deltaY) * delta, y: p.y - (e.shiftKey ? 0 : e.deltaY) * delta },
        1,
      )
    } else move(p, p, Math.exp(clamp(-e.deltaY * delta * (e.ctrlKey ? 0.011 : 0.0025), -0.7, 0.7)))
  })
  on('pointerdown', (e) => {
    if (e.button !== 0) return
    if (!points.size) {
      dragged = false
      down = point(e)
    }
    points.set(e.pointerId, point(e))
    // Capture on the original element so a tap still activates the station.
    e.target.setPointerCapture(e.pointerId)
    if (points.size > 1) dragged = true
  })
  on('pointermove', (e) => {
    if (!points.has(e.pointerId)) return
    const p = point(e)
    if (!dragged && Math.hypot(down.x - p.x, down.y - p.y) < 5) return
    dragged = true
    el.classList.add('dragging')
    const from = gesture(points.values())
    points.set(e.pointerId, p)
    const to = gesture(points.values())
    move(from, to, from.distance && to.distance ? to.distance / from.distance : 1)
  })
  function release(e) {
    points.delete(e.pointerId)
    if (!points.size) el.classList.remove('dragging')
  }
  on('pointerup', release)
  on('pointercancel', release)
  on('lostpointercapture', release)
  on(
    'click',
    (e) => {
      if (dragged && e.detail !== 0) {
        e.preventDefault()
        e.stopPropagation()
      }
    },
    true,
  )
  on('dblclick', (e) => {
    if (dragged || e.target.closest('button')) return
    move(point(e), point(e), e.shiftKey ? 0.5 : 2, true)
  })
  // Safari reports trackpad pinches as gesture events.
  on('gesturestart', (e) => {
    e.preventDefault()
    gestureScale = 1
  })
  on('gesturechange', (e) => {
    e.preventDefault()
    move(point(e), point(e), e.scale / gestureScale)
    gestureScale = e.scale
  })
  return {
    zoom,
    dispose() {
      listeners.abort()
      el.classList.remove('dragging', 'moved')
      plane.style.transition = 'transform .8s cubic-bezier(.3,0,.2,1)'
      plane.style.transform = 'none'
    },
  }
}
