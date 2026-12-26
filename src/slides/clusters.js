import { forceSimulation, forceX, forceY, forceLink, forceCollide, forceManyBody } from 'd3-force'
import { line, curveBundle } from 'd3-shape'
import { lift } from './projections.js'
import { neighborhoods, slides, byId, areas as syllabus } from './groups.js'

const families = [
  ['Foundations', 'count ops sets discrete'],
  ['Algebra', 'algebra powers modular numbers rank'],
  ['Geometry', 'shape vectors geometry mappings tools'],
  ['Multilinear algebra', 'tables matrices tensors bridges graphs'],
  ['Computation', 'bits circuits plans routing plane'],
  ['Optimization', 'costs errors compression reduction'],
]
const bundle = line()
  .x((n) => n.x)
  .y((n) => n.y)
  .curve(curveBundle.beta(0.91))
const TAU = 2 * Math.PI

// Solve in a fixed coordinate system. Stable anchors and d3's seeded layout
// keep the same mental map after a resize, with no ongoing force jitter.
function solve() {
  const points = slides.map((s) => {
    const area = neighborhoods.find((a) => a.key === s.area)
    const j = s.index - area.start
    return {
      index: s.index,
      id: s.id,
      area: s.area,
      x: Math.cos(j * 2.4) * Math.sqrt(j) * 13,
      y: Math.sin(j * 2.4) * Math.sqrt(j) * 13,
    }
  })
  const links = points.flatMap((p) =>
    byId
      .get(p.id)
      .inputs.filter((id) => byId.get(id).area === p.area)
      .map((id) => ({ source: byId.get(id).index, target: p.index })),
  )
  const sim = forceSimulation(points)
    .stop()
    .force('x', forceX().strength(0.13))
    .force('y', forceY().strength(0.13))
    .force('repel', forceManyBody().strength(-49).distanceMax(120))
    .force('edges', forceLink(links).strength(0.35).distance(18))
  // Separate neighborhoods in simulation space so only siblings repel.
  const shifts = new Map(neighborhoods.map((a, i) => [a.key, i * 500]))
  const shift = (p) => shifts.get(p.area)
  for (const p of points) p.x += shift(p)
  sim.force('x').x(shift)
  sim.force('collision', forceCollide(8.2).iterations(2))
  sim.tick(130)
  return points.map((p) => [p.x - shift(p), p.y])
}
const offsets = solve()
export function clusterLayout(width, height, globe = false) {
  const narrow = width < 700
  const cy = height * 0.485,
    cx = width * 0.5
  const rx = width * (narrow ? 0.415 : 0.424),
    ry = height * 0.34
  const radius = Math.min(height * 0.345, width * 0.402)
  // Send each planar node through the exact inverse stereographic map taught
  // in the lesson. View the southern cap from the south, keeping all nodes visible.
  const project = (x, y) => {
    if (!globe) return { x: cx + rx * x, y: cy + ry * y }
    const [u, v, z] = lift([x * 0.69, y * 0.69])
    return { x: cx + radius * u, y: cy + radius * v, z }
  }
  const ellipse = (angle, r) => project(r * Math.cos(angle), r * Math.sin(angle))
  const sectors = [],
    regions = new Map()
  for (const [i, [name, keys]] of families.entries()) {
    const theta = (TAU * (i + 0.5)) / 6 - Math.PI
    const edge = globe ? radius + 18 : Math.min(ry * 1.105, height * 0.381)
    const label = {
      x:
        cx +
        (globe ? radius + Math.min(width * 0.13, 96) : rx * (narrow ? 1.001 : 1.065)) * Math.cos(theta),
      y: cy + edge * Math.sin(theta),
    }
    if (narrow) {
      label.x = Math.max(width * 0.143, Math.min(width * 0.857, label.x))
      const middle = i === 1 || i === 4
      if (globe) {
        const space = Math.min(cy - 90, height - cy - 82) - radius
        const gap = middle ? Math.max(16, Math.min(57, space)) : 9
        label.y = cy + Math.sign(Math.sin(theta)) * (radius + gap)
      } else if (!middle) {
        label.y = cy + Math.sign(Math.sin(theta)) * ry * 0.69
      }
    }
    const family = { name, ...ellipse(theta, 0.24), label }
    sectors.push(family)
    const ids = keys.split(' ')
    for (const [j, key] of ids.entries()) {
      const outer = j < 3
      const t = theta + (outer ? (j - 1) * 0.332 : (j - 3 - (ids.length - 4) / 2) * 0.45)
      const center = ellipse(t, outer ? 0.848 : 0.506)
      regions.set(key, {
        ...neighborhoods.find((a) => a.key === key),
        ...center,
        family,
        angle: t,
        r: outer ? 0.848 : 0.506,
      })
    }
  }
  // The definition occupies the pole, with its prerequisites and examples
  // in a small orbit. The center represents shared structure, not a root.
  const core = syllabus.get('categories')
  const hub = { ...core, ...project(0, 0), central: true }
  // Place examples next to the subjects that supply their arrows.
  const anchors = [
    'morphisms',
    'arrow-composition',
    'identity-arrow',
    'associativity',
    'isomorphisms',
    'matrix-category',
    'commuting-square',
    'naturality',
    'pair-functor',
    'order-category',
    'path-category',
  ]
  const orbit = core.members
    .filter((s) => s.id !== 'category')
    .sort((a, b) => anchors.indexOf(a.id) - anchors.indexOf(b.id))
  regions.set(core.key, hub)
  const spacing = Math.min(width / 1250, height / 810)
  const nodes = slides.map((s) => {
    const area = regions.get(s.area)
    if (area.central) {
      const j = orbit.indexOf(s)
      const a = (j / orbit.length) * TAU - Math.PI * 0.77
      const r = j < 0 ? 0 : 1
      return {
        ...s,
        ...project(r * Math.cos(a) * (globe ? 0.16 : 0.188), r * Math.sin(a) * (globe ? 0.16 : 0.216)),
      }
    }
    const [dx, dy] = offsets[s.index]
    return {
      ...s,
      ...project(
        area.r * Math.cos(area.angle) + (dx * spacing) / (globe ? radius : rx),
        area.r * Math.sin(area.angle) + (dy * spacing) / (globe ? radius : ry),
      ),
    }
  })
  const areas = Array.from(regions.values())
  for (const a of areas) a.label = Math.min(...a.members.map((n) => nodes[n.index].y)) - 12
  hub.label -= narrow ? 0 : 5

  function trunk(a, b) {
    if (a.central || b.central) return [(a.central ? b : a).family]
    if (a.family === b.family) return [a.family]
    // Cross-family bundles skirt the inner orbit, including diametrically
    // opposite endpoints. They never use an unrelated concept as a waypoint.
    const i = sectors.indexOf(a.family),
      j = sectors.indexOf(b.family)
    const steps = (j - i + 6) % 6
    const delta = steps > 3 ? steps - 6 : steps
    const points = []
    for (let k = 0; k <= Math.abs(delta); k++)
      points.push(ellipse((TAU * (i + 0.5 + k * Math.sign(delta))) / 6 - Math.PI, 0.365))
    return points
  }
  // Follow the hierarchy only up to the endpoints' common ancestor. At
  // closer range unbundle the last mile to expose individual prerequisites.
  const edges = nodes.flatMap((target) =>
    target.inputs.map((id) => {
      const source = nodes[byId.get(id).index]
      const a = regions.get(source.area),
        b = regions.get(target.area)
      const local = a === b
      const hubs = local ? [] : trunk(a, b)
      const via = local
        ? [source, target]
        : [source, ...(!a.central ? [a] : []), ...hubs, ...(!b.central ? [b] : []), target]
      return {
        source,
        target,
        local,
        path: bundle(via),
        detail: bundle(local ? via : [source, a, b, target]),
      }
    }),
  )
  return { width, height, nodes, edges, areas, regions, sectors, cx, cy, rx, ry, globe, radius }
}
