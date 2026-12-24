import { slides as concepts } from '../src/slides/groups.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import katex from 'katex'
import { slides } from '../src/slides/catalog.js'
import { model } from '../src/slides/geometry.js'
import books from '../src/books.json' with { type: 'json' }
import { voteService } from './flags.js'

test('all numbered sections have slides with valid math, source pages, and three animated anchors', () => {
  for (const book of books) {
    for (const section of book.toc.filter((t) => /^\d+\.\d+\./.test(t.title))) {
      assert.ok(
        slides.some(
          (s) =>
            s.roman === book.roman &&
            section.title.startsWith(s.section + '. ') &&
            s.page === section.page,
        ),
        section.title,
      )
    }
  }
  for (const slide of slides) {
    assert.equal(slide.tags.length, 3)
    for (const [math, caption] of slide.tags) {
      assert.ok(caption, slide.id)
      katex.renderToString(math, { throwOnError: true })
    }
    for (const phase of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
      const f = {
        phase,
        wave: 0.5 - 0.5 * Math.cos(phase),
        ball: (p) => p,
        rod() {},
        sheet() {},
        cube() {},
      }
      const anchors = model(f, slide.scene, slide.id)
      assert.equal(anchors.length, 3, slide.id)
      for (const point of anchors)
        assert.ok(point?.length === 3 && point.every(Number.isFinite), slide.id)
    }
  }
})

test('example requests survive reopening, avoid duplicates, reject unknown IDs and support undo', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'atg-test-'))
  const file = join(dir, 'test.sqlite')
  let db = voteService(() => concepts, file)
  const server = createServer((req, res) => db.handle(req, res, () => res.end()))
  t.after(() => {
    server.close()
    db.close()
    rmSync(dir, { recursive: true, force: true })
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const origin = 'http://127.0.0.1:' + server.address().port
  const api = origin + '/api/example-requests'
  const id = concepts[0].id
  const voter = crypto.randomUUID()
  const request = (method, key = id, token = voter, from = origin) =>
    fetch(api + '/' + key, { method, headers: { Origin: from, 'X-Vote-Id': token } })
  const totals = async () => await (await fetch(api)).json()
  for (let i = 0; i < 2; i++) assert.deepEqual(await (await request('PUT')).json(), { id, voted: true })
  db.close()
  db = voteService(() => concepts, file)
  assert.deepEqual(await totals(), [{ concept_id: id, votes: 1 }])
  assert.equal((await request('PUT', 'missing')).status, 404)
  assert.equal((await request('PUT', id, 'bogus')).status, 400)
  assert.equal((await request('DELETE', id, voter, 'https://example.org')).status, 403)
  const other = crypto.randomUUID()
  await request('PUT', id, other)
  assert.deepEqual(await totals(), [{ concept_id: id, votes: 2 }])
  for (let i = 0; i < 2; i++) await request('DELETE')
  assert.deepEqual(await totals(), [{ concept_id: id, votes: 1 }])
  await request('DELETE', id, other)
  assert.deepEqual(await totals(), [])
})
