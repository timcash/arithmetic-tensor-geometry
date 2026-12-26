import test from 'node:test'
import assert from 'node:assert/strict'
import katex from 'katex'
import { slides as catalog } from '../src/slides/catalog.js'
import { atTime, STEP_MS, SLIDE_MS, wrap, boundary } from '../src/slides/tour.js'
import { taxi } from '../src/slides/motion.js'
import { layout, center, nearest, related, stops, stageFor } from '../src/slides/curriculum.js'
import { neighborhoods, slides, byId } from '../src/slides/groups.js'
import { notation } from '../src/slides/notation.js'
import { bookmarks } from '../src/slides/legacy.js'
import { geometry, compose } from '../src/slides/compose.js'
import { examples, substitution } from '../src/slides/examples.js'
import { entry, drawContents } from '../src/slides/contents.js'
import { cue } from '../src/slides/cues.js'
import { colors } from '../src/slides/colors.js'
import { frame } from '../src/slides/paint.js'
import { model } from '../src/slides/geometry.js'

test('the syllabus is one DAG starting at counting with every book lesson and every symbol accounted for', () => {
  assert.equal(slides[0].id, 'counting')
  assert.ok(slides.length >= 215)
  assert.equal(slides.length, byId.size)
  for (const s of catalog) assert.ok(byId.has(s.id))
  for (const id of Object.values(bookmarks)) assert.ok(byId.has(id))
  const learned = new Map()
  for (const s of slides) {
    const known = new Set([s.id])
    for (const id of s.inputs) {
      assert.ok(learned.has(id), s.id + ' needs ' + id)
      for (const prev of learned.get(id)) known.add(prev)
    }
    assert.ok(known.has('counting'), s.id)
    for (const mark of notation(s))
      assert.ok(known.has(mark.id), s.id + ' needs ' + mark.id + ' for ' + mark.text)
    learned.set(s.id, known)
    const [left, right] = related(s.id)
    assert.deepEqual(
      left.map((n) => n.id),
      s.inputs,
    )
    assert.deepEqual(
      right.map((n) => n.id),
      slides.filter((n) => n.inputs.includes(s.id)).map((n) => n.id),
    )
  }
})
test('all links have distinct stations, all five zoom stops agree and each close-up centers on its concept', () => {
  for (const dims of [
    [390, 844],
    [1280, 720],
    [1920, 1080],
  ]) {
    const g = layout(...dims)
    assert.equal(g.nodes.length, slides.length)
    assert.equal(new Set(g.nodes.map((n) => n.x + ',' + n.y)).size, slides.length)
    assert.equal(g.areas.length, neighborhoods.length)
    assert.equal(
      g.edges.length,
      slides.reduce((n, s) => n + s.inputs.length, 0),
    )
    for (const { source, target, path } of g.edges) {
      assert.ok(source.index < target.index)
      if (dims[0] > dims[1]) assert.ok(source.x < target.x, source.id + ' -> ' + target.id)
      assert.doesNotMatch(path, /NaN|undefined/)
    }
    for (const node of g.nodes)
      for (const [i, k] of stops.entries()) {
        assert.equal(stageFor(k), i + 1)
        assert.equal(nearest(g, center(g, node, i + 1), { x: g.width / 2, y: g.height / 2 }), node)
      }
  }
})
test('each three-step concept repeats in place at 1× while a full tour visits every lesson', () => {
  assert.equal(STEP_MS, 7000)
  assert.equal(SLIDE_MS, 21000)
  for (const s of slides) {
    for (const cycle of [0, 1, 2]) {
      const t = cycle * SLIDE_MS
      assert.equal(atTime(s.index, t).index, s.index)
      assert.equal(atTime(s.index, t).focus, 0)
      assert.equal(atTime(s.index, t + SLIDE_MS - 1).focus, 2)
      assert.equal(atTime(s.index, t + 2 * STEP_MS).result, false)
      assert.equal(atTime(s.index, t + 2.6 * STEP_MS).result, true)
    }
    assert.equal(atTime(s.index, SLIDE_MS, false).index, wrap(s.index + 1))
  }
})

test('only focused cells move, one axis at a time, then hold for reading', () => {
  for (const s of slides.filter((s) =>
    ['matrix', 'identity', 'slice', 'fiber', 'entry'].includes(s.scene),
  )) {
    const grid = (t) => geometry(s, t).parts.cube
    for (let beat = 0; beat < 3; beat++) {
      const a = grid(beat / 3),
        b = grid((beat + 0.35) / 3),
        c = grid((beat + 0.7) / 3)
      for (const [i, [p]] of a.entries()) {
        assert.deepEqual(b[i][0], c[i][0])
        assert.ok(p.filter((v, j) => v !== b[i][0][j]).length <= (b[i][6] === 1 ? 1 : 0), s.id)
      }
    }
  }
  const f = (t) => taxi([0, 0, 0], [2, 3, 4], t / 30)
  for (let i = 0; i < 30; i++) assert.equal(f(i).filter((v, j) => v !== f(i + 1)[j]).length, 1)
  for (const s of slides.filter((s) => ['tree', 'network', 'lattice'].includes(s.scene))) {
    assert.deepEqual(geometry(s, 0).anchors, geometry(s, 0.52).anchors)
  }
})

test('each caption, equation and material highlight follows the same seven-second clock', () => {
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
    assert.equal((example?.values ?? slide.tags).length, 3, slide.id)
    if (example?.calculation)
      katex.renderToString(substitution(slide.id, colors[2]), { throwOnError: true, strict: 'error' })
    const captions = new Set()
    for (const [focus, color] of colors.entries()) {
      const start = STEP_MS * focus
      const state = atTime(i, start)
      assert.equal(state.focus, focus)
      assert.equal(atTime(i, start + STEP_MS - 1).focus, focus)
      const { math, caption } = cue(slide, focus, color)
      assert.ok(caption && caption.length <= (slide.captions ? 110 : 90), slide.id)
      captions.add(caption)
      katex.renderToString(math, { throwOnError: true, strict: 'error' })
      assert.deepEqual(
        colors.filter((c) => math.includes(c)),
        [color],
        slide.id,
      )
      if (['lens', 'diagram', 'bridge'].includes(slide.scene)) continue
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
    if (['lens', 'diagram', 'bridge'].includes(s.scene)) continue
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
      if (!examples.has(s.id)) continue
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
