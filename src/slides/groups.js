import { slides as catalog } from './catalog.js'
import { bridges } from './bridges.js'
import { categories } from './categories.js'
import { mappings } from './conformal.js'
import { basics } from './foundations.js'
import { paths } from './paths.js'
import { introductions } from './introductions.js'

// Left-to-right neighborhood coordinates. Within each neighborhood, depth
// follows actual edges. An author cannot silently create a backwards link.
const regions = [
  ['count', 'Counting', 0, 1.8],
  ['ops', 'Arithmetic', 1, 0.85],
  ['sets', 'Sets & logic', 1, 2.65],
  ['algebra', 'Algebra', 2, 1.65],
  ['powers', 'Powers & roots', 3, 0.5],
  ['discrete', 'Discrete math', 3.45, 3.25],
  ['shape', 'Geometry', 4, 1.65],
  ['modular', 'Number theory', 4.25, 0],
  ['vectors', 'Vectors', 5, 0.95],
  ['tables', 'Arrays', 6, 1.75],
  ['geometry', 'Distances', 6, 0.05],
  ['matrices', 'Matrices', 7, 0.9],
  ['numbers', 'Number systems', 7, 0],
  ['tools', 'Analysis', 7, 2.65],
  ['bits', 'Bits & wires', 8, 3.55],
  ['tensors', 'Tensors', 8, 1.7],
  ['rank', 'Modular rank', 9, 0],
  ['graphs', 'Graph tensors', 9, 2.55],
  ['costs', 'Geometric costs', 9, 1.05],
  ['circuits', 'Circuits', 9.3, 3.55],
  ['plans', 'Computation', 10.4, 3.1],
  ['errors', 'Approximation', 10.4, 0.6],
  ['compression', 'Compression', 11.4, 2.05],
  ['routing', 'Routing', 12.4, 3.2],
  ['reduction', 'Reduction', 12.4, 0.95],
  ['plane', 'Modular plane', 13.6, 2.05],
  ['mappings', 'Conformal geometry', 12.35, 0],
  ['categories', 'Category theory', 13.6, 0.6],
  ['bridges', 'Transformations', 13.6, 3.38],
]
const book = new Map(catalog.map((s) => [s.id, s]))
const lessons = [...basics, ...mappings, ...categories, ...bridges]
let region
for (const row of paths.trim().split('\n')) {
  if (row.startsWith('@')) {
    region = row.slice(1)
    continue
  }
  const [id, ...inputs] = row.split(' ')
  if (!book.has(id)) throw Error('Unknown or repeated concept ' + id)
  lessons.push({ ...book.get(id), area: region, inputs })
  book.delete(id)
}
if (book.size) throw Error('Missing prerequisites for ' + [...book.keys()].join(', '))
export const slides = []
export const byId = new Map()
export const neighborhoods = regions.map(([key, title, x, y]) => {
  const start = slides.length
  for (const lesson of lessons.filter((s) => s.area === key)) {
    const { id, inputs } = lesson
    if (byId.has(id) || new Set(inputs).size !== inputs.length || (!inputs.length && id !== 'counting'))
      throw Error('Invalid concept ' + id)
    const s = { ...lesson, index: slides.length, outputs: [], depth: 0 }
    for (const input of inputs) {
      const from = byId.get(input)
      if (!from) throw Error(id + ' needs earlier concept ' + input)
      if (from.area === key) s.depth = Math.max(s.depth, from.depth + 1)
      from.outputs.push(id)
    }
    byId.set(id, s)
    slides.push(s)
  }
  if (slides.length === start || !introductions[key]) throw Error('Incomplete neighborhood ' + key)
  return {
    key,
    title,
    x,
    y,
    start,
    end: slides.length - 1,
    description: introductions[key],
    members: slides.slice(start),
  }
})
if (lessons.length !== slides.length) throw Error('Concept without a neighborhood')
export const groupKey = (slide) => slide.area
export const areas = new Map(neighborhoods.map((a) => [a.key, a]))
