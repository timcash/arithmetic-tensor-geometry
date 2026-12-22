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
// On wide screens each volume gets two lanes. Taller displays stack chapters.
export function layout(columns) {
  const cuts = { 2: [0, 11, 17], 3: [0, 5, 13, 17], 4: [0, 4, 11, 15, 17] }[columns]
  const lanes = cuts.slice(1).map((end, i) => chapters.slice(cuts[i], end))
  const nodes = [],
    edges = [],
    headings = [],
    sections = []
  let prev = []
  const column = 464,
    rowStep = 62,
    cardWidth = 204,
    cardHeight = 44
  const header = 66,
    topic = 45
  const rows = (c) => c.groups.reduce((sum, g) => sum + g.rows.length, 0)
  const heights = lanes.map((groups) =>
    groups.reduce((total, c) => total + header + rowStep * rows(c) + topic * c.groups.length, 0),
  )
  const height = Math.max(...heights) + 16
  lanes.forEach((groups, lane) => {
    const numRows = groups.reduce((n, c) => n + rows(c), 0)
    const step = rowStep + (height - 16 - heights[lane]) / numRows
    const center = column * (lane + 0.5)
    let y = 8
    for (const group of groups) {
      headings.push({ x: center, y: y + 12, id: group.id, title: group.title })
      y += header
      for (const { key, title, rows } of group.groups) {
        const top = y - 18
        y += topic
        sections.push({
          key,
          title,
          x: center - 220,
          y: top - 4,
          w: 440,
          h: (rows.length - 1) * step + 97,
        })
        rows.forEach((row, r) => {
          const next = row.map((index, j) => {
            const s = slides[index]

            const x = center + (j - (row.length - 1) / 2) * 218
            const node = {
              x,
              y,
              lane,
              index,
              key,
              id: s.id,
              title: s.title,
              symbol: special[s.id] || symbols[s.scene],
            }
            nodes.push(node)
            return node
          })
          for (const [j, target] of next.entries()) {
            const sources = r > 0 && prev.length === 2 && next.length === 2 ? [prev[j]] : prev
            for (const source of sources) edges.push({ source, target, chapter: r === 0 })
          }
          prev = next
          y += step
        })
      }
    }
  })
  const width = column * columns
  for (const e of edges) {
    const { source: a, target: b } = e
    const y1 = a.y + cardHeight / 2,
      y2 = b.y - cardHeight / 2
    if (a.lane !== b.lane) {
      const gutter = (a.lane + 1) * column
      e.path = 'M' + a.x + ' ' + y1 + ' v9 H' + gutter + ' V5 H' + b.x + ' V' + y2
    } else {
      const m = (y1 + y2) / 2
      e.path = 'M' + a.x + ' ' + y1 + ' C' + a.x + ' ' + m + ' ' + b.x + ' ' + m + ' ' + b.x + ' ' + y2
    }
  }
  return { nodes, edges, headings, sections, width, height, cardWidth, cardHeight }
}
