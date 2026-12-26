import assert from 'node:assert/strict'
import test from 'node:test'
import katex from 'katex'
import { slides, areas } from '../src/slides/groups.js'
import { flows } from '../src/slides/flows.js'
import { cue } from '../src/slides/cues.js'
import { colors } from '../src/slides/colors.js'
import { entry } from '../src/slides/contents.js'
import { sample, shear, density, cumulative } from '../src/slides/bridgeMath.js'
import { rememberMap, recallMap, center, layout } from '../src/slides/curriculum.js'
import { clusterLayout } from '../src/slides/clusters.js'
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, a + ' differs from ' + b)
const lessons = areas.get('bridges').members

test('every lesson has a source, an operation and an output', () => {
  assert.equal(flows.size, slides.length)
  for (const { id } of slides) {
    const { from, rule, to } = flows.get(id)
    for (const field of [from, rule, to]) assert.ok(field.trim(), id)
  }
})
test('each transformation has a synchronized three-color equation and three captions', () => {
  assert.equal(lessons.length, 6)
  for (const slide of lessons) {
    const captions = new Set()
    assert.equal(slide.scene, 'bridge')
    for (let focus = 0; focus < 3; focus++) {
      const { math, caption } = cue(slide, focus, colors)
      katex.renderToString(math, { strict: 'error' })
      for (const color of colors) assert.ok(math.includes(color), slide.id)
      captions.add(caption)
    }
    assert.equal(captions.size, 3)
  }
})
test('the circle keeps radius five and the shear fixes the base for the whole animation', () => {
  for (let i = 0; i < 101; i++) {
    const { x, y } = sample('circle-equation', i / 100)
    close(x * x + y * y, 25)
    const { k } = sample('shear', i / 100)
    assert.deepEqual(shear([0.7, 0, 0.6], k), [0.7, 0, 0.6])
    assert.deepEqual(shear([1, 1, 1], k), [1 + k, 1, 1])
  }
  close(sample('circle-equation', 0, 0.25).y, 5)
})
test('one tensor layer per seven-second step, with the same row and column on both sides', () => {
  for (let k = 1; k <= 3; k++) {
    const slice = sample('tensor-section', (k - 1) / 3)
    assert.equal(slice.k, k)
    assert.equal(slice.cells[slice.selected], entry(5, 3, k))
    for (let i = 1; i <= 5; i++)
      for (let j = 1; j <= 5; j++) assert.equal(slice.cells[(i - 1) * 5 + j - 1], entry(j, i, k))
    assert.deepEqual(sample('tensor-section', 0, (k - 1) / 2), slice)
  }
})
test('density integrates to one and is the slope of the plotted probability inside the interval', () => {
  assert.equal(cumulative(0), 0)
  assert.equal(cumulative(1), 1)
  for (let i = 1; i < 100; i++) {
    const data = sample('density', i / 100)
    const { x, area, height } = data
    assert.deepEqual(data, sample('density-slope', i / 100))
    assert.deepEqual(data, sample('accumulation', i / 100))
    close(area, (x * height) / 2)
    const h = 1e-5
    close((cumulative(x + h) - cumulative(x - h)) / (2 * h), density(x))
  }
})
test('a return through the minimap restores pan and scale after changing lessons', () => {
  for (const graph of [layout(990, 720), clusterLayout(990, 720), clusterLayout(990, 720, true)]) {
    const index = lessons[0].index
    const pose = center(graph, graph.nodes[index], 3)
    pose.x += 19
    pose.y -= 72
    const original = rememberMap(graph, { level: 3, index, pose })
    const back = recallMap(graph, original)
    assert.equal(back.auto, false)
    assert.equal(back.index, index)
    assert.equal(back.level, 3)
    for (const key in pose) close(pose[key], back.pose[key])
  }
})
