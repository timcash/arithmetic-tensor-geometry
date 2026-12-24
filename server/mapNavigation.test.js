import test from 'node:test'
import assert from 'node:assert/strict'
import { gesture, home, moveMap } from '../src/slides/mapNavigation.js'

const bounds = { width: 1000, height: 800, top: 176, bottom: 704 }
const pointer = { x: 350, y: 410 }

test('wheel zoom keeps the point under the cursor fixed even after panning', () => {
  const drag = moveMap(home, pointer, { x: 500, y: 390 }, 1, bounds)
  assert.deepEqual(drag, { scale: 1, x: 150, y: -20 })
  const zoom = moveMap(drag, pointer, pointer, 2, bounds)
  assert.deepEqual(zoom, { scale: 2, x: -50, y: -450 })
  assert.deepEqual(moveMap(zoom, pointer, pointer, 0.5, bounds), drag)
})

test('a two-finger gesture translates the center and scales the distance together', () => {
  const from = gesture([
    { x: 100, y: 400 },
    { x: 300, y: 400 },
  ])
  const to = gesture([
    { x: 150, y: 480 },
    { x: 550, y: 480 },
  ])
  assert.deepEqual(moveMap(home, from, to, to.distance / from.distance, bounds), {
    scale: 2,
    x: -50,
    y: -320,
  })
  assert.deepEqual(gesture([pointer]), { ...pointer, distance: 0 })
})

test('zoom limits and edge clamps keep map content within reach', () => {
  for (const factor of [0.01, 1, 100]) {
    for (const edge of [-1e6, 1e6]) {
      const { x, y, scale } = moveMap(home, pointer, { x: edge, y: edge }, factor, bounds)
      assert.equal(scale, factor < 1 ? 0.65 : factor > 1 ? 6 : 1)
      assert.ok(x < bounds.width && x + scale * bounds.width > 0)
      assert.ok(y + bounds.top * scale < bounds.bottom && y + bounds.bottom * scale > bounds.top)
    }
  }
})
