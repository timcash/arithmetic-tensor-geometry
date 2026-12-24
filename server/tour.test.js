import test from 'node:test'
import assert from 'node:assert/strict'
import katex from 'katex'
import { slides as catalog } from '../src/slides/catalog.js'
import {
  atTime,
  boundary,
  wrap,
  STEP_MS,
  SLIDE_MS,
  moduleStep,
  nextPage,
  branchOf,
} from '../src/slides/tour.js'
import { taxi } from '../src/slides/motion.js'
import { introductions } from '../src/slides/introductions.js'
import { layout, cameraStyles, hub } from '../src/slides/curriculum.js'
import { groupKey, neighborhoods, slides, modules } from '../src/slides/groups.js'
import { geometry, compose } from '../src/slides/compose.js'
import { examples, substitution } from '../src/slides/examples.js'
import { entry, drawContents } from '../src/slides/contents.js'
import { cue } from '../src/slides/cues.js'
import { colors } from '../src/slides/colors.js'
import { frame } from '../src/slides/paint.js'
import { model } from '../src/slides/geometry.js'

test('three seven-second steps per lesson and exactly one graph visit after each neighborhood', () => {
  const sections = new Set()
  assert.equal(STEP_MS, 7000)
  assert.equal(SLIDE_MS, 21000)
  for (const [i, s] of slides.entries()) {
    assert.equal(atTime(i, 0).progress, 0)
    assert.equal(atTime(i, 2 * STEP_MS).result, false)
    assert.equal(atTime(i, 2.6 * STEP_MS).result, true)
    assert.equal(atTime(i, SLIDE_MS - 1).phase, 'slide')
    const key = groupKey(s)
    if (boundary(i)) {
      assert.ok(!sections.has(key))
      sections.add(key)
      assert.deepEqual(nextPage(i, 'slide'), [i, 'exit'])
      assert.deepEqual(nextPage(i, 'exit'), [wrap(i + 1), 'atlas'])
    } else assert.equal(nextPage(i, 'slide')[0], wrap(i + 1))
    assert.deepEqual(atTime(i, SLIDE_MS), { phase: 'advance', next: nextPage(i, 'slide') })
  }
  assert.equal(sections.size, new Set(slides.map(groupKey)).size)
  assert.equal(wrap(slides.length), 0)
  assert.equal(sections.size, 15)
  assert.equal(new Set(modules.map((m) => m.key)).size, 41)
  assert.deepEqual(slides.map((s) => s.id).sort(), catalog.map((s) => s.id).sort())
  for (const area of neighborhoods) {
    assert.deepEqual(area.modules.flatMap((m) => m.indices).filter(boundary), [area.end])
    for (const m of area.modules) {
      assert.ok(m.indices.length >= 2 && m.indices.length <= 4)
      assert.ok(m.indices.every((i) => slides[i].moduleKey === m.key))
    }
  }
})

test('each area teaches its branches, each module introduces its own lessons, then the tour loops', () => {
  const stops = []
  let i = 0,
    phase = 'atlas'
  for (let guard = 0; guard < 250; guard++) {
    if (phase === 'slide') stops.push(slides[i].id)
    if (phase === 'atlas') stops.push('map')
    if (phase === 'hood') stops.push(slides[i].area)
    if (phase === 'module' || phase === 'bridge') stops.push(slides[i].moduleKey)
    const end = atTime(i, 30000, phase)
    assert.equal(end.phase, 'advance')
    ;[i, phase] = end.next
    if (i === 0 && phase === 'atlas') break
  }
  const expected = neighborhoods.flatMap((a) => [
    'map',
    a.key,
    ...a.modules.flatMap((m) => [m.key, ...m.indices.map((j) => slides[j].id)]),
  ])
  assert.deepEqual(stops, expected)
  for (const area of neighborhoods) {
    const [connection, ...beats] = introductions[area.key]
    assert.ok(connection.length > 25)
    assert.equal(beats.length, area.modules.length)
    for (const [j, m] of area.modules.entries()) {
      assert.ok(beats[j].length === 2 && beats[j].every((t) => t.length > 25 && t.length < 140))
      const state = atTime(area.start, 1500 + STEP_MS * (j + 0.5), 'hood')
      assert.equal(state.model, m.indices[0])
      assert.equal(state.heading, 'hood')
      assert.equal(state.branch, j)
      assert.equal(state.focus, j)
      const module = atTime(state.model, 2200, 'module')
      assert.equal(module.heading, 'module')
      assert.equal(branchOf(state.model), module.branch)
      assert.equal(module.depth, 2)
      assert.equal(module.copy, 1)
    }
  }
})

test('manual maps stay open while each neighborhood previews every branch for seven seconds', () => {
  for (const area of neighborhoods) {
    assert.equal(atTime(area.start, 1e7, 'explore').depth, 0)
    for (const [j] of area.modules.entries()) {
      for (const phase of ['browse', 'hood']) {
        for (const t of [0, STEP_MS - 1]) {
          const state = atTime(area.start, 1500 + j * STEP_MS + t, phase)
          assert.equal(state.branch, j)
          assert.equal(state.copy, 1)
        }
      }
    }
    assert.equal(atTime(area.start, 1500 + area.modules.length * STEP_MS, 'browse').branch, 0)
  }
})

test('each selected module zooms in once and wraps in both directions without leaving its lessons', () => {
  for (const { indices } of modules) {
    const first = indices[0]
    for (const t of [1000, 1000 + STEP_MS - 1]) {
      const intro = atTime(first, t, 'module', true)
      assert.equal(intro.depth, 2)
      assert.equal(intro.copy, 1)
    }
    let page = atTime(first, 1000 + STEP_MS + 1250, 'module', true).next
    assert.equal(moduleStep(first, -1), indices.at(-1))
    for (const i of [...indices, ...indices]) {
      assert.deepEqual(page, [i, 'slide'])
      const result = atTime(i, SLIDE_MS, 'slide', true)
      assert.equal(moduleStep(result.next[0], -1), i)
      page = result.next
    }
    assert.deepEqual(page, [first, 'slide'])
  }
})

test('the camera retraces the selected neighborhood and stays close between related modules', () => {
  for (const graph of [layout(360, 695), layout(1178, 590)]) {
    for (const area of neighborhoods) {
      const camera = (i, t, p) => cameraStyles(graph, atTime(i, t, p))
      const first = camera(area.start, 0, 'hood')
      assert.equal(first['--hub-x'], area.x + '%')
      assert.equal(first['--network'], 1)
      const open = camera(area.start, 1500, 'hood')
      assert.equal(open['--hub-x'], hub.x + '%')
      assert.equal(open['--hub-y'], hub.y + '%')
      assert.equal(open['--detail'], 1)
      for (let t = 0; t < 1500; t += 50) {
        const incoming = camera(area.start, 1500 - t, 'hood')
        const outgoing = camera(area.end, 1500 + t, 'exit')
        assert.ok(!/NaN|undefined/.test(JSON.stringify(incoming)))
        for (const key of ['--hub-x', '--hub-y', '--network', '--detail']) {
          assert.ok(Math.abs(parseFloat(incoming[key]) - parseFloat(outgoing[key])) < 1e-6)
        }
      }
      for (let t = 0; t < 1000 + STEP_MS + 1250; t += 100)
        assert.ok(atTime(area.modules[1].indices[0], t, 'bridge').depth >= 2)
    }
  }
})

test('four foundations branch and converge in a left-to-right DAG at each screen size', () => {
  for (const size of [
    [320, 640],
    [1280, 720],
    [1920, 1080],
  ]) {
    const { nodes, edges, areas } = layout(...size)
    const reached = new Set([...areas.values()].filter((a) => !a.needs.length))
    assert.equal(reached.size, 4)
    assert.equal(edges.length, 22)
    for (const { source, target, path, arrow } of edges) {
      assert.ok(reached.has(source))
      assert.ok(source.end < target.start && source.x < target.x)
      assert.ok(!/NaN|undefined/.test(path + arrow))
      reached.add(target)
    }
    assert.equal(reached.size, areas.size)
    assert.deepEqual(
      [...areas.values()].filter((a) => !edges.some((e) => e.source === a)).map((a) => a.key),
      ['plane'],
    )
    assert.equal(nodes.length, slides.length)
    for (const [i, n] of nodes.entries()) {
      assert.equal(n.title, slides[i].title)
      assert.equal(n.area, slides[i].area)
      assert.ok(n.x > 0 && n.x < 100 && n.y > 0 && n.y < 100)
    }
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
    assert.equal(example.values.length, 3, slide.id)
    if (example.calculation)
      katex.renderToString(substitution(slide.id, colors[2]), { throwOnError: true, strict: 'error' })
    const captions = new Set()
    for (const [focus, color] of colors.entries()) {
      const start = STEP_MS * focus
      const state = atTime(i, start)
      assert.equal(state.focus, focus)
      assert.equal(atTime(i, start + STEP_MS - 1).focus, focus)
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
