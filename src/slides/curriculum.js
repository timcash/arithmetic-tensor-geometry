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
  const areas = new Map(neighborhoods.map((a) => [a.key, a]))
  const edges = [],
    nodes = []
  for (const target of neighborhoods) {
    for (const key of target.needs) {
      const source = areas.get(key)
      const via = bends[key + '-' + target.key]?.map(([x, y]) => ({ x, y }))
      edges.push({ source, target, ...line(source, target, width, height, via) })
    }
    target.modules.forEach(({ indices }, row) => {
      const y = target.modules.length === 2 ? 40 + row * 36 : 29 + row * 27
      for (const [i, index] of indices.entries()) {
        nodes.push({
          index,
          area: target.key,
          title: slides[index].title,
          x: 36 + i * (55 / (indices.length - 1)),
          y,
        })
      }
    })
  }
  return { width, height, areas, nodes, edges }
}

export function cameraStyles(graph, index, local, wide) {
  const node = graph.nodes[index],
    area = graph.areas.get(node.area)
  const zoom = 5 ** (1 - wide)
  const dx = (50 - area.x) * (1 - wide) * zoom
  const dy = (50 - area.y) * (1 - wide) * zoom
  const close = 4 ** (1 - local)
  const panX = (50 - node.x) * (1 - local) * close,
    panY = (50 - node.y) * (1 - local) * close
  const fade = Math.max(0, Math.min(1, (wide - 0.2) / 0.46))
  return {
    '--camera': 'translate(' + dx + '%,' + dy + '%) scale(' + zoom + ')',
    '--network': fade,
    '--detail': (1 - fade) * Math.min(1, local * 2),
    '--detail-camera': 'translate(' + panX + '%,' + panY + '%) scale(' + (close * zoom) / 5 + ')',
    '--map-opacity': Math.min(1, local * 2.2),
  }
}
