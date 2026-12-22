import { openCells } from './contents.js'
import { reusesProduct } from './examples.js'
import { model } from './geometry.js'

// Keep the outgoing model in world coordinates. Shared grids keep their cell
// identities. For different networks, reuse the three annotated positions.
export function geometry(slide, t) {
  const phase = 2 * Math.PI * t
  const parts = { cube: [], ball: [], rod: [], sheet: [] }
  const f = { phase, wave: 0.5 - 0.5 * Math.cos(phase) }
  for (const key of Object.keys(parts))
    f[key] = (...args) => {
      parts[key].push(args)
      return args[0]
    }
  const anchors = model(f, slide.scene, slide.id)
  const layer = { slide, parts, anchors }
  openCells(layer, t)
  return layer
}

const lerp = (a, b, t) => a + (b - a) * t
export function compose(f, from, to, t) {
  function render(layer, opacity, positions) {
    const place = (p) => positions?.get(p) ?? p
    const { parts, anchors } = layer
    for (const [points] of parts.sheet) f.sheet(points.map(place), opacity)
    for (const [a, b, ...rest] of parts.rod) f.rod(place(a), place(b), ...rest)
    for (const [p, ...rest] of parts.cube) f.cube(place(p), ...rest)
    for (const [p, ...rest] of parts.ball) f.ball(place(p), ...rest)
    const pins = anchors.map(place)
    f.flush(pins, opacity)
    return pins
  }
  if (!from || t >= 1) return render(to, 1)
  const incoming = new Map(),
    outgoing = new Map()
  function join(a, b, arc = 0) {
    const pos = a.map((v, i) => lerp(v, b[i], t))
    pos[1] += arc * Math.sin(Math.PI * t)
    incoming.set(b, pos)
    outgoing.set(a, pos)
  }
  const cells = to.parts.cube,
    old = from.parts.cube
  if (
    cells.length >= 9 &&
    cells.length === old.length &&
    !to.parts.rod.length &&
    !from.parts.rod.length
  ) {
    cells.forEach((cell, i) => {
      const prev = old[i]
      join(prev[0], cell[0])
      cell[2] = lerp(prev[2], cell[2], t)
      cell[3] = lerp(prev[3] ?? 1, cell[3] ?? 1, t)
      if (cell[4] !== prev[4]) {
        if (t < 0.5) cell[4] = prev[4]
        cell[6] *= Math.abs(2 * t - 1)
      }
    })
    return render(to, 1, incoming)
  }
  if (reusesProduct(from.slide, to.slide)) {
    join(from.anchors[2], to.anchors[0], -1.55)
    join(from.anchors[1], to.anchors[1])
    join(from.anchors[0], to.anchors[2], 1.55)
  } else to.anchors.forEach((pos, i) => join(from.anchors[i], pos))
  render(from, 1 - t, outgoing)
  return render(to, t, incoming)
}
