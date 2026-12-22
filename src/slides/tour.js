import { slides, neighborhoods } from './groups.js'
import { ease } from './motion.js'

export const SLIDE_MS = 9000
const FLIGHT = 1500
const MODULE_MS = 4800
const durations = {
  slide: SLIDE_MS,
  exit: 3000,
  unfold: 3000,
  atlas: 3900,
  hood: FLIGHT + SLIDE_MS,
  module: MODULE_MS,
  bridge: MODULE_MS,
  enter: 1300,
  back: FLIGHT,
  explore: Infinity,
}
export const wrap = (i) => (i + slides.length) % slides.length
export const boundary = (i) => slides[i].area !== slides[wrap(i + 1)].area
export const areaOf = (i) => neighborhoods.find((a) => a.key === slides[i].area)
export const branchOf = (i) => areaOf(i).modules.findIndex((m) => m.indices.includes(i))

// Keep overview pages out of the numbered lesson list and its stable links.
export function nextPage(index, phase) {
  const next = wrap(index + 1)
  if (phase === 'slide') {
    if (boundary(index)) return [index, 'exit']
    return [next, slides[index].moduleKey === slides[next].moduleKey ? 'slide' : 'bridge']
  }
  if (phase === 'exit') return [next, 'atlas']
  if (phase === 'atlas') return [index, 'hood']
  if (phase === 'hood') return [index, 'module']
  if (phase === 'back' || phase === 'unfold') return [index, 'explore']
  return [index, 'slide']
}

export function atTime(index, ms, phase = 'slide') {
  if (ms >= durations[phase]) return { phase: 'advance', next: nextPage(index, phase) }
  if (phase === 'slide')
    return {
      phase,
      index,
      progress: ms / SLIDE_MS,
      focus: Math.floor(ms / 3000),
      blend: ease(ms / 1150),
    }

  const area = areaOf(index)
  const outgoing = phase === 'exit' || phase === 'unfold'
  const atlas = phase === 'atlas' || phase === 'explore'
  const hood = phase === 'hood'
  const entering = phase === 'enter'
  const bridge = phase === 'bridge'
  const module = phase === 'module' || bridge
  // Depth is shared across both directions. Zero is the atlas, one the
  // neighborhood, two a single branch, and three its full-size model.
  let depth = 0
  if (hood) depth = ease(ms / FLIGHT)
  if (phase === 'back') depth = 1 - ease(ms / FLIGHT)
  if (outgoing) depth = 3 - 2 * ease(ms / 1350) - ease((ms - 1500) / FLIGHT)
  if (module) depth = 1 + ease(ms / 1000) + ease((ms - MODULE_MS + 1250) / 1250)
  if (entering) depth = 1 + 2 * ease(ms / 1300)
  // Between related modules, keep the large model in view. Bring in just
  // the new branch without pulling back to the neighborhood.
  if (bridge && ms < 1000) depth = 3 - ease(ms / 1000)

  const visit = hood ? Math.max(0, (ms - FLIGHT) / SLIDE_MS) * area.modules.length : 0
  const branch = hood ? Math.floor(visit) : branchOf(index)
  const beat = hood ? visit - branch : module ? ms / MODULE_MS : 0
  const focus = hood ? branch : outgoing ? 2 : 0
  const model = hood ? area.modules[branch].indices[0] : index
  const progress = outgoing ? 1 : (focus + beat) / 3
  const blend = hood ? ease(beat / 0.22) : module ? ease(ms / 900) : 1
  let heading = null,
    copy = 0
  if (atlas) {
    heading = 'atlas'
    copy = 1
  } else if (hood) {
    heading = 'hood'
    copy = ease((depth - 0.5) * 2) * ease((durations.hood - ms) / 350)
  } else if (module) {
    heading = 'module'
    copy = ease(ms / 650) * ease((MODULE_MS - ms - 550) / 550)
  } else if (outgoing || phase === 'back') {
    heading = 'recap'
    copy = ease((depth - 0.48) * 2) * ease((2 - depth) * 1.6)
  }
  return {
    phase,
    index,
    model,
    depth,
    branch,
    focus,
    progress,
    heading,
    copy,
    blend,
    trace: hood || module ? beat : 1,
  }
}
