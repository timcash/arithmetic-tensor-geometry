import test from 'node:test'
import assert from 'node:assert/strict'
import { mappings, path } from '../src/slides/conformal.js'
import { square, stretch, differential, lift, paintLens } from '../src/slides/projections.js'
import { clusterLayout } from '../src/slides/clusters.js'
import { byId, slides, neighborhoods } from '../src/slides/groups.js'
import { colors } from '../src/slides/colors.js'

const close = (a, b, eps = 1e-8) => assert.ok(Math.abs(a - b) < eps, a + ' differs from ' + b)
const dot = (a, b) => a.reduce((sum, q, j) => sum + q * b[j], 0)
const angle = (v, w) => (Math.acos(dot(v, w) / (Math.hypot(...v) * Math.hypot(...w))) * 180) / Math.PI

test('the local map preserves arbitrary angles and the displayed scale except at the critical point', () => {
  for (const z of [
    [0.5, 0.2],
    [-1, 2],
    [0, 1],
    [1, 0],
  ])
    for (const v of [
      [1, 1],
      [1, -2],
      [0.3, 0.1],
    ]) {
      const w = [1, 0],
        D = (h) => differential(z, h)
      close(angle(D(v), D(w)), angle(v, w))
      close(Math.hypot(...D(v)), 2 * Math.hypot(...z) * Math.hypot(...v))
      const actual = square(z.map((x, j) => x + v[j]))
      const remainder = actual.map((x, j) => x - square(z)[j] - D(v)[j])
      close(Math.hypot(...remainder), Math.hypot(...v) ** 2)
    }
  close(Math.hypot(...differential([0, 0], [3, 4])), 0)
  close(angle(square([1, 1]), square([1, 0])), 90)
  close(angle(stretch([1, 1]), stretch([1, 0])), 26.565051177)
})

test('inverse stereographic projection lands on the unit sphere and has equal scale in both directions', () => {
  for (const p of [
    [0, 0],
    [1, 0],
    [1.2, -0.8],
    [0.3, 0.5],
  ]) {
    const q = lift(p),
      eps = 1e-5
    close(Math.hypot(...q), 1)
    const [dx, dy] = [0, 1].map((j) => {
      const at = (h) => lift(p.map((x, i) => (i === j ? x + h : x)))
      const minus = at(-eps)
      return at(eps).map((x, i) => (x - minus[i]) / (2 * eps))
    })
    close(dot(dx, dy), 0)
    for (const d of [dx, dy]) close(Math.hypot(...d), 2 / (1 + dot(p, p)))
  }
})

test('every guided scene has finite geometry, a visible highlight and a repeatable animation', () => {
  assert.deepEqual([...path].sort(), mappings.map((s) => s.id).sort())
  for (const id of path) {
    assert.equal(byId.get(id).scene, 'lens')
    for (const size of [
      [390, 310],
      [1280, 350],
    ]) {
      const frames = []
      for (const progress of [0, 0.12, 0.49, 0.85, 1]) {
        const labels = [],
          points = [],
          paints = new Set()
        const ctx = new Proxy(
          {},
          {
            set: (o, k, v) => {
              if (colors.includes(v)) paints.add(v)
              o[k] = v
              return true
            },
            get: (o, k) =>
              o[k] ??
              ((...args) => {
                if (k === 'fillText') labels.push(args[0])
                for (const n of args)
                  if (typeof n === 'number') {
                    assert.ok(Number.isFinite(n), id)
                    points.push(Math.round(n * 1e5))
                  }
              }),
          },
        )
        paintLens(ctx, ...size, id, progress)
        assert.ok(labels.length >= 4, id)
        assert.ok(paints.has(colors[Math.floor(progress * 3) % 3]), id)
        assert.doesNotMatch(labels.join(' '), /NaN|undefined/)
        if (id === 'conformal') assert.equal(labels.filter((l) => l === '45°').length, 2)
        if (id === 'stretch-test') assert.ok(labels.includes('26.6°'))
        if (id === 'critical-zero') assert.ok(labels.includes('90°'))
        frames.push(JSON.stringify(points))
      }
      assert.equal(frames[0], frames.at(-1), id)
      assert.notEqual(frames[0], frames[1], id)
    }
  }
})

test('bundled projections retain the entire DAG and resolve to the same individual concepts', () => {
  for (const size of [
    [390, 844],
    [1280, 720],
    [1920, 1080],
  ])
    for (const sphere of [false, true]) {
      const g = clusterLayout(...size, sphere)
      assert.equal(g.regions.size, neighborhoods.length)
      assert.equal(g.nodes.length, slides.length)
      assert.equal(new Set(g.nodes.map((n) => n.x + ',' + n.y)).size, slides.length)
      for (const n of g.nodes) {
        assert.equal(slides[n.index].id, n.id)
        assert.ok(n.x > 0 && n.x < g.width && n.y > 0 && n.y < g.height, n.id)
        if (sphere) close(Math.hypot((n.x - g.cx) / g.radius, (n.y - g.cy) / g.radius, n.z), 1)
      }
      assert.deepEqual(
        g.edges.map((e) => [e.source.id, e.target.id]),
        slides.flatMap((n) => n.inputs.map((i) => [i, n.id])),
      )
      for (const e of g.edges) {
        assert.doesNotMatch(e.path + e.detail, /NaN|undefined/)
        if (!e.local) {
          assert.match(e.path, /C/)
          assert.notEqual(e.detail, e.path)
        }
      }
    }
})
