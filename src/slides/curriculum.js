import { ease } from './motion.js'
import { neighborhoods, slides } from './groups.js'

// Keep all route segments horizontal, vertical or 45 degrees. A bridge
// (white under-stroke) distinguishes a crossing from an interchange.
function line(a, b, width, height, waypoints = []) {
  const at = (p) => [(p.x * width) / 100, (p.y * height) / 100]
  const points = [at(a)]
  const add = (x, y) => {
    const [px, py] = points.at(-1)
    if (Math.hypot(px - x, py - y) > 0.01) points.push([x, y])
  }
  for (const stop of [...waypoints, b]) {
    const [x, y] = points.at(-1)
    const [ex, ey] = at(stop)
    const dx = ex - x,
      dy = ey - y
    const d = Math.min(Math.abs(dx), Math.abs(dy))
    const sx = Math.sign(dx) * d,
      sy = Math.sign(dy) * d
    const mx = x + (dx - sx) * 0.5,
      my = y + (dy - sy) * 0.5
    add(mx, my)
    add(mx + sx, my + sy)
    add(ex, ey)
  }
  let path = 'M' + points[0].join(' ')
  const lengths = points.slice(1).map(([x, y], i) => Math.hypot(x - points[i][0], y - points[i][1]))
  for (let i = 1; i < points.length - 1; i++) {
    const p = points[i],
      r = Math.min(height * 0.024, lengths[i - 1] / 2, lengths[i] / 2)
    const near = (q, l) => p.map((v, j) => v + ((q[j] - v) * r) / l).join(' ')
    path +=
      ' L' +
      near(points[i - 1], lengths[i - 1]) +
      ' Q' +
      p.join(' ') +
      ' ' +
      near(points[i + 1], lengths[i])
  }
  path += ' L' + points.at(-1).join(' ')
  const i = lengths.indexOf(Math.max(...lengths))
  const [x, y] = points[i],
    [ex, ey] = points[i + 1]
  const angle = (Math.atan2(ey - y, ex - x) * 180) / Math.PI
  return { path, arrow: 'translate(' + (x + ex) / 2 + ' ' + (y + ey) / 2 + ') rotate(' + angle + ')' }
}

// Detours leave room for the intervening stops and separate converging tracks.
const bends = {
  'bits-graphs': [
    [14, 86],
    [18, 76],
    [18, 54],
    [32, 54],
  ],
  'tensors-costs': [
    [30, 34],
    [38, 60],
  ],
  'rank-errors': [[49, 9]],
  'costs-errors': [
    [50, 60],
    [54, 48],
    [54, 29],
  ],
  'errors-plane': [
    [84, 17],
    [93, 32],
  ],
  'plans-routing': [[62, 86]],
  'compression-reduction': [[70, 60]],
  'reduction-plane': [[86, 39]],
}
export function layout(width, height) {
  const offset = (y) => 23 + y * 0.75
  const areas = new Map(neighborhoods.map((a) => [a.key, { ...a, y: offset(a.y) }]))
  const edges = [],
    nodes = []
  for (const target of areas.values()) {
    for (const key of target.needs) {
      const source = areas.get(key)
      const via = bends[key + '-' + target.key]?.map(([x, y]) => ({ x, y: offset(y) }))
      edges.push({ source, target, ...line(source, target, width, height, via) })
    }
    target.modules.forEach(({ indices }, row) => {
      const y = target.modules.length === 2 ? 53 + row * 31 : 47 + row * 21
      for (const [i, index] of indices.entries()) {
        nodes.push({
          index,
          area: target.key,
          title: slides[index].title,
          x: 38 + i * (54 / (indices.length - 1)),
          y,
        })
      }
    })
  }
  return { width, height, areas, nodes, edges }
}

// Translate after scaling so the selected point always lands at the
// specified screen position. Both maps meet on the same moving symbol.
const mix = (a, b, t) => a + (b - a) * t
function transform(from, to, scale) {
  const x = to.x - 50 - (from.x - 50) * scale
  const y = to.y - 50 - (from.y - 50) * scale
  return 'translate(' + x + '%,' + y + '%) scale(' + scale + ')'
}

export const hub = { x: 5, y: 68 }
export function cameraStyles(graph, state) {
  const { depth, branch, index, copy, trace } = state
  const area = graph.areas.get(graph.nodes[index].area)
  const station = graph.nodes[area.modules[branch].indices[0]]
  const approach = Math.min(1, depth)
  const isolate = Math.min(1, Math.max(0, depth - 1))
  const enter = Math.max(0, depth - 2)
  const anchor = { x: mix(area.x, hub.x, approach), y: mix(area.y, hub.y, approach) }
  const zoom = 3.6 ** approach
  const scale = 0.18 ** (1 - approach)
  const branchY = mix(station.y, 85, isolate)
  const localScale = scale * (1 + 0.025 * isolate)
  const pin = { x: anchor.x, y: anchor.y + (branchY - station.y) }
  const shift = transform(hub, pin, localScale)
  const compact = graph.width <= 552
  const full = enter,
    district = 1 - isolate
  const x = mix(mix(compact ? 50 : 65, compact ? 78 : 74, district), 50, full)
  const y = mix(mix(compact ? 43 : 40, compact ? 22 : 20, district), 50, full)
  const size = mix(mix(compact ? 0.78 : 0.84, compact ? 0.36 : 0.48, district), 1, full)
  return {
    '--camera': transform(area, anchor, zoom),
    '--network': 1 - ease(approach / 0.72),
    '--detail': ease((approach - 0.25) / 0.65) * (1 - ease(enter / 0.75)),
    '--detail-camera': shift,
    '--hub-x': anchor.x + '%',
    '--hub-y': anchor.y + '%',
    '--hub-scale': 1 + 0.28 * approach,
    '--hub-opacity': 1 - ease(isolate / 0.75),
    '--others': 1 - ease(isolate / 0.55),
    '--caption-opacity': copy,
    '--trace': 95 - 90 * ease(trace / 0.86) + '%',
    '--trim': 17.9 * ease(isolate / 0.8) + '%',
    '--preview': 'translate(' + (x - 50) + '%,' + (y - 50) + '%) scale(' + size + ')',
    '--preview-opacity': ease((approach - 0.4) / 0.55),
    '--labels': state.phase === 'bridge' && state.progress < 0.1 ? 0 : ease((enter - 0.44) / 0.56),
    '--map-opacity': 1 - ease(enter),
  }
}
