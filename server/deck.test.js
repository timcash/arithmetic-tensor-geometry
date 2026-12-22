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
import { flagService } from './flags.js'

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

test('split flags survive reopening, avoid duplicates, reject unknown IDs and support undo', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'atg-test-'))
  const file = join(dir, 'test.sqlite')
  let db = flagService(() => slides, file)
  const server = createServer((req, res) => db.handle(req, res, () => res.end()))
  t.after(() => {
    server.close()
    db.close()
    rmSync(dir, { recursive: true, force: true })
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const api = 'http://127.0.0.1:' + server.address().port + '/api/splits'
  const url = api + '/' + slides[0].id
  for (let i = 0; i < 2; i++) assert.equal((await fetch(url, { method: 'PUT' })).status, 200)
  db.close()
  db = flagService(() => slides, file)
  const flags = await (await fetch(api)).json()
  assert.equal(flags.length, 1)
  assert.equal(flags[0].concept_id, slides[0].id)
  assert.equal((await fetch(api + '/bogus', { method: 'PUT' })).status, 404)
  assert.equal(
    (await fetch(url, { method: 'DELETE', headers: { Origin: 'https://example.org' } })).status,
    403,
  )
  assert.equal((await fetch(url, { method: 'DELETE' })).status, 200)
  assert.deepEqual(await (await fetch(api)).json(), [])
})
