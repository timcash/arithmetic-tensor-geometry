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
  return { slide, parts, anchors }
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
  function join(a, b) {
    const pos = a.map((v, i) => lerp(v, b[i], t))
    incoming.set(b, pos)
    outgoing.set(a, pos)
  }
  const cells = to.parts.cube,
    old = from.parts.cube
  if (cells.length >= 9 && cells.length === old.length) {
    cells.forEach(([pos], i) => join(old[i][0], pos))
    return render(to, 1, incoming)
  }
  to.anchors.forEach((pos, i) => join(from.anchors[i], pos))
  render(from, 1 - t, outgoing)
  return render(to, t, incoming)
}
