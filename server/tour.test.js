import test from 'node:test'
import assert from 'node:assert/strict'
import katex from 'katex'
import { slides } from '../src/slides/catalog.js'
import { atTime, boundary, wrap, SLIDE_MS, MAP_MS } from '../src/slides/tour.js'
import { layout } from '../src/slides/curriculum.js'
import { groupKey, chapters } from '../src/slides/groups.js'
import { geometry, compose } from '../src/slides/compose.js'
import { cue } from '../src/slides/cues.js'
import { colors } from '../src/slides/colors.js'
import { frame } from '../src/slides/paint.js'
import { model } from '../src/slides/geometry.js'

test('nine seconds per concept, one zoom per topic, then playback wraps', () => {
  const sections = new Set()
  assert.equal(SLIDE_MS, 9000)
  for (const [i, s] of slides.entries()) {
    assert.equal(atTime(i, 0).progress, 0)
    assert.equal(atTime(i, 8999).phase, 'slide')
    const key = groupKey(s)
    if (boundary(i)) {
      assert.ok(!sections.has(key))
      sections.add(key)
      assert.equal(atTime(i, SLIDE_MS).phase, 'map')
      assert.equal(atTime(i, SLIDE_MS + MAP_MS / 2).distance, 1)
      assert.equal(atTime(i, SLIDE_MS + MAP_MS / 2).index, wrap(i + 1))
    } else assert.equal(atTime(i, 9000).phase, 'advance')
    assert.deepEqual(atTime(i, SLIDE_MS + MAP_MS), { index: wrap(i + 1), phase: 'advance' })
  }
  assert.equal(sections.size, new Set(slides.map(groupKey)).size)
  assert.equal(wrap(slides.length), 0)
  assert.equal(sections.size, 36)
  for (const chapter of chapters)
    for (const group of chapter.groups) {
      const ids = group.rows.flat()
      assert.ok(group.title && ids.length >= 3 && ids.length <= 5)
      assert.deepEqual(ids.filter(boundary), [ids.at(-1)])
    }
})

test('all map layouts are connected DAGs with one title and symbol per slide', () => {
  for (const count of [2, 3, 4]) {
    const { nodes, edges, sections, width, height, cardWidth, cardHeight } = layout(count)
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
      const group = sections.find((s) => s.key === n.key)
      assert.ok(n.y - cardHeight / 2 >= group.y && n.y + cardHeight / 2 <= group.y + group.h)
      assert.ok(n.x - cardWidth / 2 >= group.x && n.x + cardWidth / 2 <= group.x + group.w)
      assert.ok(n.x - cardWidth / 2 >= 0 && n.x + cardWidth / 2 <= width)
      assert.ok(n.y - cardHeight / 2 >= 0 && n.y + cardHeight / 2 <= height)
      for (const other of nodes.slice(n.index + 1)) {
        assert.ok(Math.abs(n.x - other.x) >= cardWidth || Math.abs(n.y - other.y) >= cardHeight)
      }
    }
  }
})

test('each caption, equation and material highlight follows the same three-second clock', () => {
  const seen = new Set()
  const gradient = {
    addColorStop(_, color) {
      if (colors.includes(color)) seen.add(color)
    },
  }
  const ctx = new Proxy(
    { createRadialGradient: () => gradient, createLinearGradient: () => gradient },
    { get: (o, k) => o[k] ?? (() => {}) },
  )
  for (const [i, slide] of slides.entries()) {
    const captions = new Set()
    for (const [focus, color] of colors.entries()) {
      const start = 3000 * focus
      const state = atTime(i, start)
      assert.equal(state.focus, focus)
      assert.equal(atTime(i, start + 2999).focus, focus)
      const { math, caption } = cue(slide, focus, color)
      assert.ok(caption && caption.length <= 90, slide.id)
      captions.add(caption)
      katex.renderToString(math, { throwOnError: true, strict: 'error' })
      assert.deepEqual(
        colors.filter((c) => math.includes(c)),
        [color],
        slide.id,
      )
      seen.clear()
      const f = frame(ctx, 1280, 720, state.progress, [0, 0], slide.scene, focus)
      const current = geometry(slide, state.progress)
      const previous = i > 0 && !boundary(i - 1) ? geometry(slides[i - 1], 1) : null
      const pins = compose(f, previous, current, previous && focus === 0 ? 0.5 : 1)
      assert.ok(pins.flat().every(Number.isFinite), slide.id)
      assert.deepEqual([...seen], [color], slide.id + ' ' + focus)
    }
    assert.equal(captions.size, 3, slide.id)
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
