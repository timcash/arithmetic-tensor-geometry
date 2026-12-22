import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

export function flagService(loadSlides, file = resolve('.data/concepts.sqlite')) {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true })
  const db = new DatabaseSync(file)
  db.exec(`CREATE TABLE IF NOT EXISTS split_flags (
    concept_id TEXT PRIMARY KEY, title TEXT NOT NULL, volume TEXT NOT NULL,
    section TEXT NOT NULL, flagged_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`)
  const add = db.prepare(
    'INSERT OR IGNORE INTO split_flags(concept_id,title,volume,section) VALUES(?,?,?,?)',
  )
  const remove = db.prepare('DELETE FROM split_flags WHERE concept_id=?')
  const list = db.prepare('SELECT * FROM split_flags ORDER BY flagged_at, concept_id')
  async function handle(req, res, next) {
    const url = req.url.split('?')[0]
    if (!url.startsWith('/api/splits')) return next()
    const send = (status, body) => {
      res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
      res.end(JSON.stringify(body))
    }
    try {
      if (url === '/api/splits' && req.method === 'GET') return send(200, list.all())
      if (req.headers.origin && new URL(req.headers.origin).host !== req.headers.host)
        return send(403, { error: 'Origin not allowed' })
      const slide = (await loadSlides()).find((s) => url === '/api/splits/' + s.id)
      if (!slide) return send(404, { error: 'Unknown concept' })
      if (req.method === 'PUT') add.run(slide.id, slide.title, slide.roman, slide.section)
      else if (req.method === 'DELETE') remove.run(slide.id)
      else return send(405, { error: 'Method not allowed' })
      send(200, { id: slide.id, flagged: req.method === 'PUT' })
    } catch (error) {
      console.error(error)
      send(500, { error: 'Could not access split flags' })
    }
  }
  return { handle, close: () => db.close() }
}
