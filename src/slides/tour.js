import { slides } from './groups.js'
import { RESULT_BEAT } from './examples.js'
import { ease } from './motion.js'

export const STEP_MS = 7000,
  SLIDE_MS = 3 * STEP_MS
export const wrap = (i) => (i + slides.length) % slides.length
export const boundary = (i) => slides[i].area !== slides[wrap(i + 1)].area
export function atTime(index, elapsed, loop = true) {
  const ms = elapsed % SLIDE_MS
  return {
    index: loop ? index : wrap(index + Math.floor(elapsed / SLIDE_MS)),
    progress: ms / SLIDE_MS,
    focus: Math.floor(ms / STEP_MS),
    result: ms >= STEP_MS * RESULT_BEAT,
    blend: loop && elapsed >= SLIDE_MS ? 1 : ease(ms / 1150),
  }
}
