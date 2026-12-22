import { groupKey } from './groups.js'
import { slides } from './catalog.js'

export const SLIDE_MS = 9000
export const MAP_MS = 5100
export const ZOOM_MS = 1050
export const wrap = (i) => (i + slides.length) % slides.length
export const boundary = (i) => groupKey(slides[i]) !== groupKey(slides[wrap(i + 1)])

// A single elapsed clock drives the scene, the timeline and the two zooms.
// The wrap to the beginning belongs to playback, never to the graph.
export function atTime(index, elapsed) {
  const next = wrap(index + 1)
  if (elapsed < SLIDE_MS) {
    const progress = elapsed / SLIDE_MS
    return { index, phase: 'slide', progress, focus: Math.floor(progress * 3) }
  }
  const ms = elapsed - SLIDE_MS
  if (!boundary(index) || ms >= MAP_MS) return { index: next, phase: 'advance' }
  const entering = ms >= MAP_MS / 2
  const a = Math.min(1, (entering ? MAP_MS - ms : ms) / ZOOM_MS)
  const distance = a * a * (3 - 2 * a)
  return { index: entering ? next : index, phase: 'map', distance, entering }
}
