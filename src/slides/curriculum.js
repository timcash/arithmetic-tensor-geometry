import { slides } from './catalog.js'
import { chapters } from './groups.js'

const symbols = {
  slice: 'T',
  fiber: 'v',
  entry: 't',
  matrix: 'M',
  identity: 'I',
  outer: '⊗',
  rank: 'r',
  project: 'P',
  triangle: '△',
  crop: '⊆',
  block: '⊗',
  unit: 'δ',
  flatten: 'M',
  fork: '⋈',
  mix: '+',
  cut: '∣',
  cycle: 'C',
  plane: 'ℝ²',
  line: 'ℓ',
  sparse: 'C',
  steps: 'Σ',
  chain: 'Π',
  parallel: '∥',
  mid: 'm',
  rails: '≡',
  tree: '∏',
  swap: 'π',
  network: 'G',
  hex: '⬡',
  lattice: 'ℤ²',
  round: '½',
  diagonal: 'D',
  powers: 'pⁿ',
  directions: 'λ',
  square: '□',
  table: 'A',
  flow: '→',
  probe: 'd',
  paths: 'π',
  sort: 'σ',
  split: '∪',
}
const special = {
  'i-convexity': 'H',
  'i-cyclic-differences': 'Δ',
  'i-graph-tensors': 'G',
  'i-wire-cost': 'p',
  'i-the-outer-product': 'uvᵀ',
  'i-quadratic-trace': 'Tr',
  'i-a-determinant-term': 'det',
  'i-three-embeddings': 'ω',
  'ii-the-diagonal-argument': 'Z',
  'ii-a-hyperedge': 'e',
  'ii-modular-comparison': '≼',
  'ii-six-distances': '√2',
  'ii-active-calls': 'V',
}
// Major areas start at topic boundaries. The three layouts fold the same
// continuous line back on itself, with alternate lanes running upwards.
const areas = [
  [0, 'Matrices & tensors', 'M'],
  [4, 'Graphs & costs', 'G'],
  [9, 'Modular geometry', 'Δ'],
  [13, 'Arithmetic & sites', 'ℤ'],
  [18, 'Metrics & wires', 'd'],
  [23, 'Computation', 'ƒ'],
  [27, 'Routing', 'π'],
  [32, 'Reduction', 'Σ'],
]

function track(a, b) {
  const dx = b.x - a.x,
    dy = b.y - a.y
  const length = Math.min(Math.abs(dx), Math.abs(dy))
  const x = Math.sign(dx) * length,
    y = Math.sign(dy) * length
  const midX = a.x + (dx - x) / 2,
    midY = a.y + (dy - y) / 2
  return ['M', a.x, a.y, 'L', midX, midY, 'l', x, y, 'L', b.x, b.y].join(' ')
}
function turn(a, b, top, height) {
  const y = top ? 9 : height - 9
  const r = Math.min(24, Math.abs(y - a.y), Math.abs(y - b.y))
  return [
    'M',
    a.x,
    a.y,
    'V',
    y + (top ? r : -r),
    'l',
    r,
    top ? -r : r,
    'H',
    b.x - r,
    'l',
    r,
    top ? r : -r,
    'L',
    b.x,
    b.y,
  ].join(' ')
}

export function layout(columns) {
  const topics = chapters.flatMap((c) => c.groups)
  const cuts = { 2: [0, 18], 3: [0, 13, 23], 4: [0, 9, 18, 27] }[columns]
  const width = columns * 360,
    height = columns === 4 ? 780 : columns === 3 ? 1060 : 1470
  const nodes = [],
    edges = [],
    headings = [],
    sections = [],
    tracks = []
  let previous = [],
    area = -1
  cuts.forEach((start, lane) => {
    const end = cuts[lane + 1] ?? topics.length
    const count = topics.slice(start, end).reduce((n, g) => n + g.rows.length + 1.23, 0)
    const titles = areas.filter(([i]) => i >= start && i < end).length
    const step = (height - 66) / (count + titles * 1.8)
    const reverse = lane % 2 === 1
    const center = 360 * (lane + 0.5)
    let distance = 32
    const y = () => (reverse ? height - distance : distance)
    for (let t = start; t < end; t++) {
      const topic = topics[t]
      const { title, key, rows } = topic
      const side = (t + lane) % 2 === 0 ? 1 : -1
      const newArea = areas[area + 1]?.[0] === t
      if (newArea) {
        area++
        distance += step * 0.64
        headings.push({ x: center, y: y(), area, title: areas[area][1], symbol: areas[area][2] })
        distance += step * 1.5
      } else distance += step * 0.34
      const bend = [-25, 10, 26, -8, 20, -20][t % 6]
      const hub = { key, title, area, lane, x: center + bend, y: y(), side: bend > 0 ? -1 : 1 }
      sections.push(hub)
      for (const source of previous) {
        const path = source.lane === lane ? track(source, hub) : turn(source, hub, !reverse, height)
        tracks.push({ path, area, key })
      }
      distance += step * 1.13
      let last = [hub]
      rows.forEach((row, r) => {
        const next = row.map((index, j) => {
          const slide = slides[index]
          const offset = row.length === 2 ? (j === 0 ? -16 : 16) : 0
          const x = center + Math.round(bend * 0.48) + offset
          const node = {
            x,
            y: y(),
            lane,
            area,
            index,
            key,
            id: slide.id,
            title: slide.title,
            symbol: special[slide.id] || symbols[slide.scene],
            side: row.length === 2 ? (j === 0 ? -1 : 1) : side,
          }
          nodes.push(node)
          const branches = last.length === 2 && row.length === 2 ? [last[j]] : last
          for (const from of branches) tracks.push({ path: track(from, node), key, area })
          const sources = r === 0 ? previous : branches
          for (const source of sources) edges.push({ source, target: node })
          return node
        })
        last = next
        distance += step
      })
      previous = last
      distance -= step * 0.24
    }
  })
  return { nodes, edges, headings, sections, tracks, width, height }
}
