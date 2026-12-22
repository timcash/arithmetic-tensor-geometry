import { lessons } from './lessons.js'
import books from '../books.json' with { type: 'json' }

let volume
export const slides = []
for (const line of lessons.split('\n')) {
  if (!line.trim()) continue
  if (line === 'I' || line === 'II') {
    volume = line === 'I' ? 0 : 1
    continue
  }
  const [id, section, scene, title, caption, ...tags] = line.split('|')
  const book = books[volume]
  const entry = book.toc.find((t) => t.title.startsWith(section + '. '))
  const chapter = book.toc.find((t) => t.title.startsWith('Chapter ' + section.split('.')[0] + '. '))
  if (!/^[a-z0-9-]+$/.test(id) || !entry || tags.length !== 3 || slides.some((s) => s.id === id))
    throw Error('Invalid slide ' + line)
  slides.push({
    id,
    volume,
    roman: book.roman,
    section,
    scene,
    title,
    caption,
    page: entry.page,
    chapter: chapter.title.split('. ').slice(1).join('. '),
    tags: tags.map((t) => t.split('~')),
  })
}

// Preserve authored order within each numbered section.
slides.sort((a, b) => a.volume - b.volume || a.section.localeCompare(b.section, 'en', { numeric: true }))
