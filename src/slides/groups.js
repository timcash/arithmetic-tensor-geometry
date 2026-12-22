import { slides } from './catalog.js'

// Each digit is the number of parallel cards at one step within a topic.
// These branches suggest an order for this tour, not prerequisites from the books.
const topics = {
  'I.1': [
    ['Matrix entries', '12'],
    ['Linear maps', '121'],
    ['Tensor coordinates', '12'],
    ['Tensor operations', '221'],
  ],
  'I.2': [['Graph tensors and cuts', '121']],
  'I.3': [['Measuring wire costs', '112']],
  'I.4': [['Approximation and order', '122']],
  'I.5': [['Support and degree', '221']],
  'I.6': [['Paths and medians', '121']],
  'I.7': [
    ['Binary wires and rank', '12'],
    ['Local checks and control', '211'],
  ],
  'I.8': [['Extending a network', '122']],
  'I.9': [['Finite tests', '21']],
  'I.10': [['Arithmetic and precision', '21']],
  'I.11': [
    ['Divisibility and rank', '121'],
    ['Grouping and reduction', '12'],
  ],
  'II.1': [
    ['Sites and hyperedges', '12'],
    ['Comparison and distance', '21'],
  ],
  'II.2': [['Geodesics and distances', '22']],
  'II.3': [
    ['Pins and widths', '121'],
    ['Sites and transitions', '22'],
    ['Packing and loads', '22'],
    ['Errors and replication', '21'],
  ],
  'II.4': [
    ['Addresses and operations', '22'],
    ['Running a plan', '12'],
    ['Components and tables', '12'],
    ['Records and shared plans', '22'],
  ],
  'II.5': [
    ['Routing distances', '22'],
    ['Strings, chains and cuts', '12'],
    ['Template expansion', '12'],
    ['Probes and switching', '22'],
    ['Sorting and circuits', '122'],
  ],
  'II.6': [
    ['Reducing addresses', '12'],
    ['Volume and routing', '12'],
    ['Descent and assignment', '12'],
    ['Plans and verification', '121'],
  ],
}

export const chapters = []
const lookup = new Map()
slides.forEach((slide, index) => {
  const id = slide.roman + '.' + slide.section.split('.')[0]
  if (chapters.at(-1)?.id !== id) chapters.push({ id, title: slide.chapter, indices: [] })
  chapters.at(-1).indices.push(index)
})

for (const chapter of chapters) {
  let plan = topics[chapter.id] ?? []
  const count = plan.flatMap(([, rows]) => [...rows]).reduce((n, d) => n + Number(d), 0)
  if (count !== chapter.indices.length) {
    // New lessons remain playable until the author lays out the revised chapter.
    const size = Math.ceil(chapter.indices.length / 5)
    plan = Array.from({ length: size }, (_, i) => {
      const n =
        Math.floor(((i + 1) * chapter.indices.length) / size) -
        Math.floor((i * chapter.indices.length) / size)
      return [
        slides[chapter.indices[Math.floor((i * chapter.indices.length) / size)]].title,
        '1'.repeat(n),
      ]
    })
  }
  let start = 0
  chapter.groups = plan.map(([title, pattern], i) => {
    const key = chapter.id + '.' + i
    const rows = [...pattern].map((digit) => {
      const row = chapter.indices.slice(start, start + Number(digit))
      start += row.length
      for (const index of row) lookup.set(slides[index].id, key)
      return row
    })
    return { title, key, rows }
  })
}

export const groupKey = (slide) => lookup.get(slide.id)
