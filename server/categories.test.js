import test from 'node:test'
import assert from 'node:assert/strict'
import { areas, byId } from '../src/slides/groups.js'
import { diagram } from '../src/slides/diagrams.js'
import { clusterLayout } from '../src/slides/clusters.js'
import { notation } from '../src/slides/notation.js'

const group = areas.get('categories')
test('category theory has a distinct center and eleven reachable examples on both maps', () => {
  for (const globe of [true, false])
    for (const size of [
      [390, 844],
      [1280, 720],
    ]) {
      const graph = clusterLayout(...size, globe)
      const center = graph.nodes[byId.get('category').index]
      assert.deepEqual([center.x, center.y], [graph.cx, graph.cy])
      assert.equal(graph.regions.get(group.key).central, true)
      assert.equal(group.members.length, 12)
      const visited = new Set(['category'])
      for (const id of visited) {
        const s = byId.get(id)
        for (const n of [...s.inputs, ...s.outputs]) if (byId.get(n).area === group.key) visited.add(n)
      }
      assert.equal(visited.size, group.members.length)
      const distances = graph.nodes
        .filter((n) => n !== center)
        .map((n) => [
          n.area,
          Math.hypot(
            (n.x - center.x) / (globe ? graph.radius : graph.rx),
            (n.y - center.y) / (globe ? graph.radius : graph.ry),
          ),
        ])
      assert.ok(
        Math.max(...distances.filter(([k]) => k === group.key).map((p) => p[1])) <
          Math.min(...distances.filter(([k]) => k !== group.key).map((p) => p[1])),
      )
    }
})
test('every step highlights visible arrows or objects on each selectable input', () => {
  for (const s of group.members)
    for (const x of [1, 2, 3])
      for (const beat of [0, 1, 2]) {
        const { edges, nodes, steps, objects, hidden = [], caption } = diagram(s.id, x, beat)
        assert.ok(caption && !caption.includes('undefined'))
        assert.ok(steps[beat].length || objects[beat].length)
        for (const i of steps[beat]) {
          assert.ok(!hidden.includes(i))
          const [a, b, rule] = edges[i]
          assert.ok(nodes[a] && nodes[b] && rule)
        }
        for (const i of objects?.[beat] ?? []) assert.ok(nodes[i])
      }
})
test('the displayed maps agree on the composite through both routes', () => {
  for (const x of [1, 2, 3]) {
    const [a, b, c, d] = diagram('commuting-square', x, 2).nodes.map((n) => n[1])
    assert.equal(a, x)
    assert.equal(b, a + 1)
    assert.equal(c, 2 * a)
    assert.equal(d, 2 * b)
    assert.equal(d, c + 2)
    assert.equal(diagram('arrow-composition', x, 2).nodes[2][1], d)
    assert.equal(diagram('matrix-category', x, 2).nodes[2][1], 3 * x)
    assert.equal(diagram('naturality', x, 2).nodes[3][1], '(' + (x + 1) + ', ' + (x + 1) + ')')
  }
})
test('the composition circle is distinguished from a degree sign', () => {
  const sources = (id) => notation(byId.get(id)).map((mark) => mark.id)
  assert.ok(sources('arrow-composition').includes('arrow-composition'))
  assert.ok(!sources('arrow-composition').includes('turns'))
  assert.ok(sources('conformal').includes('turns'))
})

test('the sphere leaves room for both guide controls on a compact panel', () => {
  const g = clusterLayout(673, 687, true)
  for (const family of g.sectors) {
    assert.ok(family.label.y > 56)
    assert.ok(family.label.y < g.height - 80)
  }
})
