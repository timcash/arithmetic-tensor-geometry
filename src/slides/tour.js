import { slides, neighborhoods } from './groups.js'
import { RESULT_BEAT } from './examples.js'
import { ease } from './motion.js'

export const STEP_MS = 7000
export const SLIDE_MS = 3 * STEP_MS
const FLIGHT = 1500
const MODULE_MS = 1000 + STEP_MS + 1250
const durations = {
  slide: SLIDE_MS,
  exit: 3000,
  unfold: 3000,
  atlas: STEP_MS,
  browse: Infinity,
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
export const moduleOf = (i) => areaOf(i).modules[branchOf(i)]
export function moduleStep(index, delta) {
  const { indices } = moduleOf(index)
  return indices[(indices.indexOf(index) + delta + indices.length) % indices.length]
}

export function nextPage(index, phase, loop = false) {
  if (loop && phase === 'slide') return [moduleStep(index, 1), 'slide']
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

export function atTime(index, ms, phase = 'slide', loop = false) {
  const hood = phase === 'hood' || phase === 'browse'
  const fadeOut = 350
  const duration =
    phase === 'hood' ? FLIGHT + STEP_MS * areaOf(index).modules.length + fadeOut : durations[phase]
  if (ms >= duration) return { phase: 'advance', next: nextPage(index, phase, loop) }
  if (phase === 'slide')
    return {
      phase,
      index,
      progress: ms / SLIDE_MS,
      focus: Math.floor(ms / STEP_MS),
      result: ms >= STEP_MS * RESULT_BEAT,
      blend: ease(ms / 1150),
    }

  const area = areaOf(index)
  const outgoing = phase === 'exit' || phase === 'unfold'
  const atlas = phase === 'atlas' || phase === 'explore'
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

  const visit = hood
    ? Math.max(0, (Math.min(ms, duration - fadeOut - 0.001) - FLIGHT) / STEP_MS) % area.modules.length
    : 0
  const branch = hood ? Math.floor(visit) : branchOf(index)
  const beat = hood
    ? visit - branch
    : module
      ? Math.max(0, Math.min(0.999999, (ms - 1000) / STEP_MS))
      : 0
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
    copy = ease((depth - 0.5) * 2) * ease((duration - ms) / fadeOut)
  } else if (module) {
    heading = 'module'
    copy = ease(ms / 850) * ease((MODULE_MS - ms - 500) / 750)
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
