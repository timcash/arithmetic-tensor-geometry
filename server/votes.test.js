import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { slides } from '../src/slides/groups.js'

// Exercise the actual script against in-memory adapters, without a Google account.
test('public voting consumes a ticket, validates the concept and publishes totals only', () => {
  const code = readFileSync(new URL('Code.gs', import.meta.url), 'utf8')
  const cache = new Map(),
    votes = new Map(),
    cells = new Map()
  const sheet = {
    getLastRow: () => slides.length + 1,
    getRange(range, col) {
      if (range === 'D2:D' + (slides.length + 1)) return { getValues: () => slides.map((m) => [m.id]) }
      assert.equal(col, 3)
      return {
        setValue: (value) => {
          assert.equal(typeof value, 'number')
          cells.set(range, value)
        },
      }
    },
  }
  let ticket
  const { doGet, vote } = runInNewContext(code + '\n;({doGet,vote})', {
    SpreadsheetApp: { openById: () => ({ getSheetByName: () => sheet }), flush() {} },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    CacheService: {
      getScriptCache: () => ({
        get: (k) => cache.get(k),
        put: (k, v) => cache.set(k, v),
        remove: (k) => cache.delete(k),
      }),
    },
    PropertiesService: {
      getScriptProperties: () => ({
        setProperty: (k, v) => votes.set(k, v),
        deleteProperty: (k) => votes.delete(k),
        getKeys: () => [...votes.keys()],
      }),
    },
    Utilities: { getUuid: () => (ticket = crypto.randomUUID()) },
    HtmlService: {
      XFrameOptionsMode: { ALLOWALL: 1 },
      createHtmlOutput: (html) => ({ setXFrameOptionsMode: () => html }),
    },
  })
  const id = crypto.randomUUID(),
    voter = crypto.randomUUID()
  function send(concept, voted = true, token = voter) {
    doGet({ parameter: { id } })
    const payload = { id, concept, voted, voter: token }
    const result = vote(ticket, payload)
    assert.equal(vote(ticket, payload), null)
    return result
  }
  assert.equal(send('made-up'), null)
  assert.equal(send(slides[0].id, 1), null)
  assert.equal(send(slides[0].id, true, 'bad'), null)
  assert.equal(cells.size, 0)
  for (const [i, m] of slides.entries()) {
    assert.equal(send(m.id).voted, true)
    send(m.id)
    assert.equal(cells.get(i + 2), 1)
    send(m.id, true, crypto.randomUUID())
    assert.equal(cells.get(i + 2), 2)
    assert.equal(send(m.id, false).voted, false)
    send(m.id, false)
    assert.equal(cells.get(i + 2), 1)
  }
})
