import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

export function voteService(loadConcepts, file = resolve('.data/concepts.sqlite')) {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true })
  const db = new DatabaseSync(file)
  // Leave the old lesson-level split_flags table intact.
  db.exec(`CREATE TABLE IF NOT EXISTS example_requests (
    concept_id TEXT NOT NULL, voter TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY(concept_id,voter)
  )`)
  const add = db.prepare('INSERT OR IGNORE INTO example_requests(concept_id,voter) VALUES(?,?)')
  const remove = db.prepare('DELETE FROM example_requests WHERE concept_id=? AND voter=?')
  const list = db.prepare(
    'SELECT concept_id, count(*) AS votes FROM example_requests GROUP BY concept_id ORDER BY votes DESC',
  )
  async function handle(req, res, next) {
    const url = req.url.split('?')[0]
    if (!url.startsWith('/api/example-requests')) return next()
    const send = (status, body) => {
      res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
      res.end(JSON.stringify(body))
    }
    try {
      if (url === '/api/example-requests' && req.method === 'GET') return send(200, list.all())
      if (!req.headers.origin || new URL(req.headers.origin).host !== req.headers.host)
        return send(403, { error: 'Origin not allowed' })
      const mod = (await loadConcepts()).find((m) => url === '/api/example-requests/' + m.id)
      if (!mod) return send(404, { error: 'Unknown concept' })
      const voter = req.headers['x-vote-id']
      if (!/^[a-f0-9-]{36}$/.test(voter)) return send(400, { error: 'Invalid vote ID' })
      if (req.method === 'PUT') add.run(mod.id, voter)
      else if (req.method === 'DELETE') remove.run(mod.id, voter)
      else return send(405, { error: 'Method not allowed' })
      send(200, { id: mod.id, voted: req.method === 'PUT' })
    } catch (error) {
      console.error(error)
      send(500, { error: 'Could not access example requests' })
    }
  }
  return { handle, close: () => db.close() }
}
