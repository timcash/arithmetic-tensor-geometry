import { entry } from './contents.js'
export const density = (x) => 2 * x
export const cumulative = (x) => x * x
export const shear = ([x, y, z], k) => [x + k * y, y, z]
export function sample(id, t, manual) {
  const fraction = manual ?? 0.5 - 0.5 * Math.cos(2 * Math.PI * 3 * t)
  if (id === 'circle-equation') {
    const theta = manual == null ? 2 * Math.PI * t + Math.atan2(4, 3) : manual * 2 * Math.PI
    return { x: 5 * Math.cos(theta), y: 5 * Math.sin(theta) }
  }
  if (id === 'shear') return { k: 0.15 + 0.85 * fraction }
  if (id === 'tensor-section') {
    const k = manual == null ? Math.min(3, 1 + Math.floor(t * 3)) : Math.round(fraction * 2) + 1
    const cells = Array.from({ length: 25 }, (_, n) => entry((n % 5) + 1, Math.floor(n / 5) + 1, k))
    return { k, cells, selected: 14 }
  }
  const x = Math.round(8 + 84 * fraction) / 100
  return { x, height: density(x), area: cumulative(x) }
}
