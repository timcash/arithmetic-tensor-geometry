import books from './books.json'

export const volumes = books.map((book, index) => ({
  ...book,
  base: import.meta.env.BASE_URL + book.base.slice(1),
  index,
  chapters: book.toc.filter((e) => e.level === 1 && e.title.startsWith('Chapter ')),
  count: book.labels.length,
}))
export function chapterAt(volume, page) {
  return volumes[volume].toc.findLast((e) => e.level === 1 && e.page <= page).title
}
export function pageLabel(volume, page) {
  return volumes[volume].labels[page - 1]
}
export function href(volume, page) {
  return '#/volume/' + volumes[volume].roman + '/' + pageLabel(volume, page)
}
export function locationPage() {
  const [, , roman, label] = location.hash.split('/')
  const volume = volumes.findIndex((b) => b.roman === roman)
  const page = volumes[volume]?.labels.indexOf(label) + 1
  return page ? { volume, page } : null
}
