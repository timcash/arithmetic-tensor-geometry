import test from 'node:test'
import assert from 'node:assert/strict'
import katex from 'katex'
import { slides } from '../src/slides/catalog.js'
import { atTime, boundary, wrap, SLIDE_MS, MAP_MS } from '../src/slides/tour.js'
import { layout } from '../src/slides/curriculum.js'
import { groupKey, chapters } from '../src/slides/groups.js'
import { geometry, compose } from '../src/slides/compose.js'
import { examples, substitution } from '../src/slides/examples.js'
import { entry, drawContents } from '../src/slides/contents.js'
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

test('all subway layouts have separated stops, connected routes and the same DAG', () => {
  for (const count of [2, 3, 4]) {
    const { nodes, edges, sections, width, height, headings, tracks } = layout(count)
    assert.equal(headings.length, 8)
    assert.equal(sections.length, 36)
    assert.ok(tracks.every((t) => t.path && !/NaN|undefined/.test(t.path)))
    for (const stop of [...sections, ...nodes]) {
      assert.ok(
        tracks.some((t) => t.path.startsWith('M ' + stop.x + ' ' + stop.y + ' ')) ||
          stop.index === slides.length - 1,
      )
    }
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
      assert.equal(group.area, n.area)
      assert.equal(group.lane, n.lane)
      assert.ok(n.x >= 0 && n.x <= width && n.y >= 0 && n.y <= height)
      for (const other of [...nodes.slice(n.index + 1), ...sections]) {
        assert.ok(Math.hypot(n.x - other.x, n.y - other.y) > 12, n.id)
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
    const example = examples.get(slide.id)
    assert.equal(example.values.length, 3, slide.id)
    if (example.calculation)
      katex.renderToString(substitution(slide.id, colors[2]), { throwOnError: true, strict: 'error' })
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
      drawContents(ctx, f, current, pins, (focus + 0.5) / 3, focus, 1)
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

test('tensor values stay at their original addresses through slicing and flattening', () => {
  assert.equal(entry(5, 3, 3), 65)
  assert.equal(entry(5, 5, 3), 75)
  for (const s of slides.filter((s) => ['slice', 'fiber', 'entry', 'flatten'].includes(s.scene))) {
    for (const t of [0, 0.11, 0.41, 0.75, 1]) {
      const { parts, anchors } = geometry(s, t)
      assert.deepEqual(
        parts.cube.map((c) => c[4]),
        Array.from({ length: 125 }, (_, i) => i + 1),
      )
      const cell = parts.cube.find((c) => c[0] === anchors[2])
      assert.equal(cell[4], Number(examples.get(s.id).values[2]))
    }
  }
})

test('the product follows a continuous path to the next sum', () => {
  const from = geometry(
    slides.find((s) => s.id === 'i-bilinear-products'),
    1,
  )
  const next = slides.find((s) => s.id === 'i-the-middle-coefficient')
  const frame = { cube() {}, ball() {}, rod() {}, sheet() {}, flush() {} }
  assert.equal(examples.get(from.slide.id).values[2], examples.get(next.id).values[0])
  for (const t of [0, 0.25, 0.5, 0.75, 1]) {
    const to = geometry(next, t * 0.1)
    const pins = compose(frame, from, to, t)
    if (t === 0) assert.deepEqual(pins[0], from.anchors[2])
    if (t === 1) assert.deepEqual(pins[0], to.anchors[0])
    assert.ok(Math.hypot(...pins[0].map((v, i) => v - pins[2][i])) > 1)
  }
})
