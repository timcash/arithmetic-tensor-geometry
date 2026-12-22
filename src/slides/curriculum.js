import { slides } from './catalog.js'
import { sectionKey } from './tour.js'

// Parallel cards are alternative learning branches that rejoin on the next row.
// The row counts describe this tour, not additional prerequisites asserted by the books.
const stages = {
  'I.1': [1, 2, 1, 2, 1, 1, 2, 2, 1, 1, 1],
  'I.2': [1, 1, 1, 1],
  'I.3': [1, 1, 2],
  'I.4': [1, 2, 2],
  'I.5': [2, 2, 1],
  'I.6': [1, 2, 1],
  'I.7': [1, 2, 2, 1, 1],
  'I.8': [1, 2, 1, 1],
  'I.9': [2, 1],
  'I.10': [2, 1],
  'I.11': [1, 2, 2, 2],
  'II.1': [2, 2, 2],
  'II.2': [2, 2],
  'II.3': [1, 2, 2, 2, 2, 1, 2, 2, 1],
  'II.4': [2, 2, 2, 2, 2, 2, 2],
  'II.5': [1, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1],
  'II.6': [1, 2, 2, 2, 2, 2, 1, 1],
}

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
const chapterId = (s) => s.roman + '.' + s.section.split('.')[0]
const chapters = []
slides.forEach((slide, index) => {
  const id = chapterId(slide)
  if (chapters.at(-1)?.id !== id) chapters.push({ id, title: slide.chapter, indices: [] })
  chapters.at(-1).indices.push(index)
})

for (const chapter of chapters) {
  const ids = chapter.indices
  const pattern = stages[chapter.id] || []
  // Keep newly split lessons reachable even before their chapter layout is tuned.
  const counts = pattern.reduce((a, b) => a + b, 0) === ids.length ? pattern : ids.map(() => 1)
  let start = 0
  chapter.rows = counts.map((count) => {
    const row = ids.slice(start, start + count)
    start += count
    return row
  })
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
  const header = 53
  const heights = lanes.map((groups) =>
    groups.reduce((total, c) => total + header + rowStep * c.rows.length, 0),
  )
  const height = Math.max(...heights) + 16
  lanes.forEach((groups, lane) => {
    const numRows = groups.reduce((n, c) => n + c.rows.length, 0)
    const step = rowStep + (height - 16 - heights[lane]) / numRows
    const center = column * (lane + 0.5)
    let y = 8
    for (const group of groups) {
      headings.push({ x: center, y: y + 12, id: group.id, title: group.title })
      y += header
      const sectionRows = new Map()
      group.rows.forEach((row, r) => {
        const next = row.map((index, j) => {
          const s = slides[index]
          const key = sectionKey(s)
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
          if (!sectionRows.has(key)) sectionRows.set(key, [])
          sectionRows.get(key).push(node)
          return node
        })
        for (const [j, target] of next.entries()) {
          const sources = prev.length === 2 && next.length === 2 ? [prev[j]] : prev
          for (const source of sources) edges.push({ source, target, chapter: r === 0 })
        }
        prev = next
        y += step
      })
      for (const [key, items] of sectionRows) {
        if (items.length > 1)
          sections.push({
            key,
            x: center - 218,
            y: items[0].y - 27,
            w: 436,
            h: items.at(-1).y - items[0].y + 54,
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
