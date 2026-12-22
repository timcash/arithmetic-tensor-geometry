import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { modules } from '../src/slides/groups.js'

// Exercise the actual script against in-memory adapters, without a Google account.
test('public voting consumes a ticket, validates the module and publishes totals only', () => {
  const code = readFileSync(new URL('Code.gs', import.meta.url), 'utf8')
  const cache = new Map(),
    votes = new Map(),
    cells = new Map()
  const sheet = {
    getRange(range, col) {
      if (range === 'B6:C46') return { getValues: () => modules.map((m) => [m.area, m.title]) }
      assert.equal(col, 5)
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
  function send(module, voted = true, token = voter) {
    doGet({ parameter: { id } })
    const payload = { id, module, voted, voter: token }
    const result = vote(ticket, payload)
    assert.equal(vote(ticket, payload), null)
    return result
  }
  assert.equal(send('made-up'), null)
  assert.equal(send(modules[0].key, 1), null)
  assert.equal(send(modules[0].key, true, 'bad'), null)
  assert.equal(cells.size, 0)
  for (const [i, m] of modules.entries()) {
    assert.equal(send(m.key).voted, true)
    send(m.key)
    assert.equal(cells.get(i + 6), 1)
    send(m.key, true, crypto.randomUUID())
    assert.equal(cells.get(i + 6), 2)
    assert.equal(send(m.key, false).voted, false)
    send(m.key, false)
    assert.equal(cells.get(i + 6), 1)
  }
})
