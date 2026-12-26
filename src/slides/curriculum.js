import { neighborhoods, byId } from './groups.js'

// Local columns follow prerequisite depth. Separate unrelated stops in each
// column and stagger long chains so the same drawing reads at several scales.
export function layout(width, height) {
  const portrait = width < height * 0.92
  const narrow = width < 960
  const w = width * 0.91,
    h = height * 0.75
  const top = height * 0.135
  const cells = portrait ? 4 : 14.6
  const dx = w / cells,
    dy = h / (portrait ? 8 : 4.55)
  const nodes = [],
    areas = [],
    edges = []
  const mobile = [
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
    [2, 0],
    [1, 2],
    [2, 1],
    [3, 0],
    [2, 2],
    [2, 3],
    [3, 2],
    [2, 4],
    [3, 1],
    [1, 3],
    [1, 4],
    [3, 3],
    [3, 4],
    [2, 5],
    [3, 5],
    [0, 4],
    [1, 5],
    [3, 6],
    [1, 6],
    [1, 7],
    [2, 6],
    [3, 7],
    [0, 3],
    [0, 6],
    [0, 5],
  ]
  for (const [i, area] of neighborhoods.entries()) {
    const [a, b] = portrait ? mobile[i] : [area.x, area.y]
    const x = width * 0.045 + (a + 0.5) * dx,
      y = top + (b + 0.55) * dy
    const max = Math.max(...area.members.map((s) => s.depth))
    const spread = portrait ? 0.8 : narrow ? 0.76 : 0.84
    const rowHeight = dy * (portrait ? 0.49 : 0.47)
    areas.push({
      ...area,
      x,
      y,
      label: y - rowHeight * 0.5 - (portrait ? 15 : Math.max(18, width * 0.015)),
    })
    for (const s of area.members) {
      const column = area.members.filter((m) => m.depth === s.depth)
      const col = column.indexOf(s)
      const cy =
        column.length === 1
          ? s.depth % 3 === 1
            ? -0.22
            : s.depth % 3 === 2
              ? 0.22
              : 0
          : col / (column.length - 1) - 0.5
      const cx = max ? s.depth / max - 0.5 : col % 2 ? 0.28 : -0.28
      nodes.push({ ...s, x: x + cx * dx * spread, y: y + cy * rowHeight })
    }
  }
  const bundles = new Map()
  const regions = new Map(areas.map((a) => [a.key, a]))
  for (const target of nodes)
    for (const id of target.inputs) {
      const source = nodes[byId.get(id).index]
      const local = source.area === target.area
      const edge = { source, target, local, path: rail(source, target) }
      edges.push(edge)
      if (!local) {
        const a = regions.get(source.area),
          b = regions.get(target.area)
        // Shared trunk, with short feeders to the actual endpoints, including
        // concepts with no local parents or children.
        const key = a.key + '-' + b.key
        if (!bundles.has(key)) bundles.set(key, { source: a, target: b, path: rail(a, b) })
        const bundle = bundles.get(key)
        bundle.path += ' ' + rail(source, a) + ' ' + rail(b, target)
      }
    }
  return { width, height, nodes, edges, areas, bundles: [...bundles.values()], regions }
}

export function rail(a, b) {
  const dx = b.x - a.x,
    dy = b.y - a.y
  const r = Math.min(Math.abs(dx) * 0.29, Math.abs(dy) * 0.39)
  const x = a.x + 0.5 * dx,
    rx = r * Math.sign(dx),
    ry = r * Math.sign(dy)
  return (
    'M' +
    a.x +
    ' ' +
    a.y +
    ' H' +
    (x - rx) +
    ' Q' +
    x +
    ' ' +
    a.y +
    ' ' +
    x +
    ' ' +
    (a.y + ry) +
    ' V' +
    (b.y - ry) +
    ' Q' +
    x +
    ' ' +
    b.y +
    ' ' +
    (x + rx) +
    ' ' +
    b.y +
    ' H' +
    b.x
  )
}
export function related(id) {
  const s = byId.get(id)
  return [s.inputs.map((x) => byId.get(x)), s.outputs.map((x) => byId.get(x))]
}
export const stops = [1, 2.8, 9, 18, 36]
export const stageFor = (k) => (k < 1.65 ? 1 : k < 5 ? 2 : k < 14 ? 3 : k < 29 ? 4 : 5)
export const home = { x: 0, y: 0, scale: 1 }
export function center(graph, point, stage) {
  const scale = stops[stage - 1]
  return { scale, x: graph.width / 2 - point.x * scale, y: graph.height * 0.5 - point.y * scale }
}
export function nearest(graph, pose, p) {
  const score = (n) => (n.x * pose.scale + pose.x - p.x) ** 2 + (n.y * pose.scale + pose.y - p.y) ** 2
  return graph.nodes.reduce((a, b) => (score(a) <= score(b) ? a : b))
}

// Preserve the last viewport, including a manual pan between zoom stops.
// Coordinates are normalized so going back after a resize stays on the same area.
export function rememberMap(graph, view) {
  const { x, y, scale } = view.pose
  return { index: view.index, level: view.level, scale, x: x / graph.width, y: y / graph.height }
}
export function recallMap(graph, origin) {
  const { index, level, scale, x, y } = origin
  return {
    index,
    level,
    pose: { x: x * graph.width, y: y * graph.height, scale },
    auto: false,
    smooth: true,
  }
}
