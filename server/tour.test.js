import test from 'node:test'
import assert from 'node:assert/strict'
import katex from 'katex'
import { slides } from '../src/slides/catalog.js'
import { atTime, boundary, wrap, SLIDE_MS, MAP_MS, sectionKey } from '../src/slides/tour.js'
import { layout } from '../src/slides/curriculum.js'
import { formula, colors } from '../src/slides/colors.js'
import { frame } from '../src/slides/paint.js'
import { model } from '../src/slides/geometry.js'

test('nine seconds per concept, one zoom per section, then playback wraps', () => {
  const sections = new Set()
  assert.equal(SLIDE_MS, 9000)
  for (const [i, s] of slides.entries()) {
    assert.equal(atTime(i, 0).progress, 0)
    assert.equal(atTime(i, 8999).phase, 'slide')
    const key = sectionKey(s)
    if (boundary(i)) {
      assert.ok(!sections.has(key))
      sections.add(key)
      assert.equal(atTime(i, SLIDE_MS).phase, 'map')
      assert.equal(atTime(i, SLIDE_MS + MAP_MS / 2).distance, 1)
      assert.equal(atTime(i, SLIDE_MS + MAP_MS / 2).index, wrap(i + 1))
    } else assert.equal(atTime(i, 9000).phase, 'advance')
    assert.deepEqual(atTime(i, SLIDE_MS + MAP_MS), { index: wrap(i + 1), phase: 'advance' })
  }
  assert.equal(sections.size, new Set(slides.map(sectionKey)).size)
  assert.equal(wrap(slides.length), 0)
})

test('all map layouts are connected DAGs with one title and symbol per slide', () => {
  for (const count of [2, 3, 4]) {
    const { nodes, edges, width, height, cardWidth, cardHeight } = layout(count)
    assert.deepEqual(
      nodes.map((n) => n.id),
      slides.map((s) => s.id),
    )
    const reached = new Set([0])
    for (const { source, target } of edges) {
      assert.ok(source.index < target.index)
      assert.ok(reached.has(source.index))
      reached.add(target.index)
    }
    assert.equal(reached.size, slides.length)
    assert.ok(edges.length > slides.length)
    for (const n of nodes) {
      assert.ok(n.title && n.symbol, n.id)
      assert.ok(n.x - cardWidth / 2 >= 0 && n.x + cardWidth / 2 <= width)
      assert.ok(n.y - cardHeight / 2 >= 0 && n.y + cardHeight / 2 <= height)
      for (const other of nodes.slice(n.index + 1)) {
        assert.ok(Math.abs(n.x - other.x) >= cardWidth || Math.abs(n.y - other.y) >= cardHeight)
      }
    }
  }
})

test('TeX colors preserve every expression and reuse the material palette', () => {
  for (const s of slides)
    for (let i = 0; i < 3; i++) {
      const code = formula(s, i)
      katex.renderToString(code, { throwOnError: true })
      const plain = code.replace(
        /\\textcolor\{(#[a-f0-9]+)\}\{((?:[^{}]|\{[^{}]*\})*)\}/g,
        (_, color, body) => {
          assert.ok(colors.includes(color))
          return body
        },
      )
      const clean = (text) => text.replace(/\s/g, '').replace('_{s}', '_s')
      assert.equal(clean(plain), clean(s.tags[i][0]), s.id)
    }
})

test('projected camera stays fixed while each scene animates in a loop', () => {
  const gradient = { addColorStop() {} }
  const ctx = new Proxy(
    { createRadialGradient: () => gradient, createLinearGradient: () => gradient },
    { get: (o, k) => o[k] ?? (() => {}) },
  )
  for (const s of slides) {
    let camera
    const frames = []
    for (const t of [0, 0.37, 1]) {
      const f = frame(ctx, 1280, 800, t, [0, 0], s.scene)
      const p = f.project([1, 2, 3])
      camera ??= p
      assert.deepEqual(p, camera, s.id)
      const calls = []
      for (const key of ['ball', 'cube', 'rod', 'sheet']) {
        const original = f[key]
        f[key] = (...args) => {
          calls.push([key, ...args])
          return original(...args)
        }
      }
      const anchors = model(f, s.scene, s.id)
      f.flush(anchors)
      frames.push(JSON.stringify(calls, (_, v) => (typeof v === 'number' ? Math.round(v * 1e6) : v)))
    }
    assert.ok(frames[0] !== frames[1], s.id)
    assert.ok(frames[0] === frames[2], s.id)
  }
})
