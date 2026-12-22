import { slides } from './groups.js'

export const SLIDE_MS = 9000
// Each side gets a local view, a flight to/from the network and a wide view.
export const MAP_MS = 8400
export const wrap = (i) => (i + slides.length) % slides.length
export const boundary = (i) => slides[i].area !== slides[wrap(i + 1)].area

const ease = (t) => {
  const x = Math.max(0, Math.min(1, t))
  return x * x * (3 - 2 * x)
}

// Two nested flights share one clock. First pull back from the model to the
// module stops, then from the neighborhood to the prerequisite graph.
export function camera(ms) {
  const local = ease(ms / 850)
  const wide = ease((ms - 1720) / 1160)
  return { local, wide }
}
export function atTime(index, elapsed) {
  const next = wrap(index + 1)
  if (elapsed < SLIDE_MS) {
    const progress = elapsed / SLIDE_MS
    return { index, phase: 'slide', progress, focus: Math.floor(progress * 3) }
  }
  const ms = elapsed - SLIDE_MS
  if (!boundary(index) || ms >= MAP_MS) return { index: next, phase: 'advance' }
  const entering = ms >= MAP_MS / 2
  return {
    index: entering ? next : index,
    phase: 'map',
    entering,
    ...camera(entering ? MAP_MS - ms : ms),
  }
}
