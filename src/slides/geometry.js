import { counters } from './counts.js'
import { ease, taxi, along } from './motion.js'
const { sin, cos, PI } = Math
const range = (n) => Array.from({ length: n }, (_, i) => i)
const mix = (a, b, t) => a.map((v, i) => v * (1 - t) + b[i] * t)
const five = range(5)
const roles = (conditions) => [0, 1, 2].filter((i) => conditions[i])
export function model(f, scene, id) {
  const { phase: p, cube, rod, ball, sheet } = f
  const t = (p / (2 * PI)) % 1
  const a = []
  const group = counters(f, scene, id, t)
  if (group) return group
  if (['slice', 'fiber', 'entry', 'unit', 'flatten'].includes(scene)) {
    const gap = 0.7
    for (const k of five)
      for (const j of five)
        for (const i of five) {
          const slice = k === 2,
            fiber = slice && j === 4
          const pos = [i - 2, k - 2 + Math.sign(k - 2) * gap, j - 2]
          let color = 'pale',
            alpha = 1
          if (scene === 'slice') {
            if (slice) {
              pos[0] += 0.38
              color = 'blue'
            }
            if (slice && i === 4 && j === 2) {
              color = 'amber'
              a[2] = pos
            }
            if (slice && !i && j === 4) a[0] = pos
            if (k === 4 && i === 4 && !j) a[1] = pos
          } else if (scene === 'fiber') {
            if (fiber) {
              color = 'blue'
              pos[2] += 0.7
            }
            if (j === 4 && !fiber) color = 'ink'
            if (fiber && !i) a[0] = pos
            if (k === 4 && i === 4 && j === 4) a[1] = pos
            if (fiber && i === 4) {
              a[2] = pos
              color = 'amber'
            }
          } else if (scene === 'entry') {
            if (slice && j === 2) {
              color = 'blue'
            } else if (i === 4 || slice) color = 'sky'
            if (!(slice && j === 2)) alpha = 0.28
            if (slice && j === 2 && !i) a[0] = pos
            if (slice && i === 4 && !j) a[1] = pos
            if (slice && i === 4 && j === 2) {
              a[2] = pos
              color = 'amber'
            }
          } else if (scene === 'unit') {
            pos[1] = k - 2
            if (i === j && j === k) {
              color = i === 4 ? 'amber' : 'blue'
            } else alpha = 0.11
            if (!i && !j && !k) a[0] = pos
            if (i === j && j === k && k === 3) a[1] = pos
            if (i === 4 && j === 4 && k === 4) a[2] = pos
          } else {
            const q = Math.min(t / 0.38, (1 - t) / 0.22, 1)
            const flat = [(i + 5 * j - 12) * 0.32, (k - 2) * 0.5, 0]
            const v = taxi(pos, flat, q, [0, 2, 1])
            cube(
              v,
              slice && j === 4 && i === 4 ? 'amber' : slice ? 'blue' : 'pale',
              0.85 - 0.56 * ease(q * 3),
              1,
              null,
              roles([!i && !j, k === 4, slice && i === 4 && j === 4]),
            )
            if (!i && slice && !j) a[0] = v
            if (i === 4 && j === 4 && k === 4) a[1] = v
            if (i === 4 && j === 4 && slice) a[2] = v
            continue
          }
          // A cell can belong to several successive highlights, e.g. a layer and a fiber.
          const diagonal = i === j && j === k
          const groups = {
            slice: [slice, true, slice && i === 4 && j === 2],
            fiber: [fiber, j === 4, fiber],
            entry: [slice && j === 2, slice, slice && j === 2 && i === 4],
            unit: [diagonal, diagonal, diagonal && i === 4],
          }
          cube(pos, color, 0.905, alpha, null, roles(groups[scene]))
        }
    return a
  }
  if (scene === 'diagonal' || scene === 'powers') {
    const entries = scene === 'diagonal' ? [6, 10, 15] : [1, 'p', 'p', 'p²']
    const n = entries.length
    for (const i of range(n))
      for (const j of range(n)) {
        const step = 5.7 / n
        const pos = [(j - (n - 1) / 2) * step, i === j ? 0.25 : 0, (i - (n - 1) / 2) * step]
        cube(
          pos,
          i !== j ? 'pale' : i === n - 1 ? 'amber' : 'blue',
          step * 0.92,
          1,
          i === j ? entries[i] : 0,
        )
        if (i === j) {
          if (!i) a[0] = pos
          if (i === 1) a[1] = pos
          if (i === n - 1) a[2] = pos
        }
      }
    return a
  }
  if (
    ['matrix', 'identity', 'outer', 'block', 'crop', 'table', 'sparse', 'round', 'sort'].includes(scene)
  ) {
    const n = scene === 'block' ? 6 : 5
    for (const i of range(n))
      for (const j of range(n)) {
        const r = i - (n - 1) / 2,
          c = j - (n - 1) / 2
        let v = [c * 1.19, 0, r * 1.19],
          color = 'pale'
        let glyph = null
        let left = i === 2 && !j,
          right = !i && j === 3,
          end = i === 2 && j === 3
        if (scene === 'matrix') {
          if (i === 2 || j === 3) {
            color = i === 2 ? 'blue' : 'ink'
          }
        } else if (scene === 'identity') {
          glyph = i === j ? 1 : 0
          if (i === j) {
            color = 'ink'
            v[1] += 0.33
          }
          left = id === 'diagonal' ? !i && !j : i === 3 && !j
          right = i === 1 && j === 1
          end = i === 4 && j === 4
        } else if (scene === 'outer') {
          glyph = !i && !j ? '×' : i * j || i || j
          if (!j || !i) color = !j ? 'blue' : 'ink'
          if (i && j) {
            v[1] = i * j * 0.052
            color = 'blue'
          }
          left = i === 4 && !j
          right = !i && j === 4
          end = i === 4 && j === 4
        } else if (scene === 'crop' || scene === 'block') {
          const b = scene === 'block'
          if (b) {
            v[0] += 0.25 * Math.sign(c)
            v[2] += 0.25 * Math.sign(r)
          }
          if (i >= n - 3 && j >= n - 3) {
            v[1] = 0.34
            color = 'blue'
          } else if (b && i < 3 && j >= 3) color = 'sky'
          left = i === n - 1 && j === n - 3
          right = !i && j === n - 1
          end = i === n - 1 && j === n - 1
        } else {
          if (scene === 'sparse') {
            const active = (j + 2 * i) % 5 === 0 || i === j
            if (active) {
              color = 'blue'
              v[1] = 0.23
            }
            glyph = active ? (id === 'ii-sparse-transitions' && i !== 0 ? '½' : 1) : 0
            left = i === 3 && j === 3
            right = i === 0 && j === 4
            end = i === 4 && j === 2
          } else if ((j + 2 * i) % 5 === 0 || i === j) {
            color = 'blue'
            v[1] = 0.23
          }
          if (scene === 'sort') {
            const bit = [1, 0, 0, 1, 0][j]
            const target = [3, 0, 1, 4, 2][j]
            glyph = bit
            // Lift the ones, slide zeroes into their bucket, then lower the ones.
            const q = Math.min(t / 0.78, (1 - t) / 0.18, 1)
            const travel = bit ? ease((q - 0.56) / 0.24) : ease((q - 0.27) / 0.25)
            v[0] += (target - j) * 1.19 * travel
            v[1] = bit * 1.4 * ease((q - 0.09) / 0.16) * ease((1 - q) / 0.18)
            color = bit ? 'amber' : 'blue'
            left = i === 4 && j === 1
            right = !i && j === 4
            end = i === 3 && j === 3
          }
          if (scene === 'round') v[1] = 0.13 * i
        }
        if (left) a[0] = v
        if (right) a[1] = v
        if (end) {
          a[2] = v
          color = 'amber'
        }
        const block = i >= n - 3 && j >= n - 3
        const highlights = {
          matrix: [i === 2, j === 3, end],
          identity: [id === 'diagonal' ? left : i !== j, i === j, end],
          outer: [!j && i > 0, !i && j > 0, end],
          block: [true, i < 3 && j >= 3, block],
          crop: [block, true, block],
          sort: [j === 1, glyph === 0, glyph === 1],
          sparse: [left, right, id === 'ii-sparse-transitions' ? i === 4 : end],
        }[scene]
        cube(v, color, n === 6 ? 1.02 : 1.07, 1, glyph, highlights && roles(highlights))
      }
    return a
  }
  if (id === 'i-convexity') {
    // A fixed chord of H(t)=t². The gap from its midpoint to the graph
    // demonstrates the midpoint inequality at each instant of the loop.
    const value = (t) => [t, 0.44 * t * t - 1.85, 0]
    const r = 2.4
    const x = value(-r),
      y = value(r),
      m = value(0)
    for (let i = 0; i < 64; i++) {
      const t = -3 + (i * 6) / 64
      rod(value(t), value(t + 6 / 64), 'ink', 0.055)
      if (i % 4 === 0) rod([t, -1.85, -1.35], [t, -1.85, 1.35], 'sky', 0.009)
    }
    const average = mix(x, y, 0.5)
    rod(x, average, 'blue', 0.048)
    rod(average, y, 'amber', 0.048)
    rod(m, average, 'ink', 0.031, true)
    ball(average, 'pale', 0.13)
    return [ball(x, 'blue', 0.26), ball(m, 'ink', 0.26), ball(y, 'amber', 0.26)]
  }
  if (scene === 'directions') {
    const o = [0, 0, 0],
      l = [-2.7, 1.1, -1.6],
      r = [2.7, 0.9, 0.9]
    const q = mix(o, l, 0.62)
    rod(
      l,
      l.map((v) => -v),
      'blue',
      0.045,
    )
    rod(
      r,
      r.map((v) => -v),
      'amber',
      0.045,
    )
    ball(o, 'ink', 0.15)
    return [ball(l, 'blue', 0.22), ball(q, 'ink', 0.22), ball(r, 'amber', 0.22)]
  }
  if (scene === 'rank' || scene === 'project') {
    const project = scene === 'project'
    // In the projection scene the vertical axis is the constant-vector direction.
    const o = project ? [1, -1, 0] : [0, -2.15, 1]
    const b = project ? [-3.55, -1, -2.5] : [-3, 0.8, -0.95]
    const c = project ? [3.55, -1, 2.5] : [3, 0.35, -0.8]
    const grid = project
      ? [[-3.55, -1, 2.5], b, [3.55, -1, -2.5], c]
      : [o, b, b.map((v, i) => v + c[i] - o[i]), c]
    const [g0, g1, g2, g3] = grid
    const q = project ? [-2, -1, 0.5] : mix(o, b, 0.82)
    const r = project ? [1, 2.15, 0] : mix(o, c, 0.78)
    const z = q.map((v, i) => v + r[i] - o[i])
    sheet(grid)
    for (const i of range(9)) {
      rod(mix(g0, g1, i / 8), mix(g3, g2, i / 8), 'sky', 0.009)
      rod(mix(g0, g3, i / 8), mix(g1, g2, i / 8), 'sky', 0.009)
    }
    for (const [i, t] of [q, z, r].entries()) {
      const color = ['blue', 'ink', 'amber'][i]
      rod(o, t, color, 0.075)
      ball(t, color, 0.2)
    }
    rod(q, z, 'ink', 0.023, true)
    rod(r, z, 'ink', 0.023, true)
    ball(o, 'sky', 0.18)
    if (id === 'projection') return [z, q, r]
    if (id === 'vector-add' || id === 'span') return [q, r, z]
    return [q, z, r]
  }
  return graph(f, scene, id)
}

function graph(f, scene, id) {
  const { phase: p, ball, rod, sheet, cube } = f
  const beat = ((p / (2 * PI)) * 3) % 3,
    focus = Math.floor(beat)
  const progress = ease((beat - focus - 0.15) / 0.66)
  const L = [-3, -0.85, 1],
    H = [0.55, 2.5, -1],
    R = [3, -1.1, 0.5],
    O = [0, 0, 0]
  const wires = []
  function wire(a, b, c = 'blue', group) {
    rod(a, b, c, 0.065, false, group)
    wires.push({ a, b, group })
  }
  function pins(a, b, c) {
    const pin = [a, b, c][focus]
    const path =
      wires.find((w) => w.group?.includes(focus) && (w.a === pin || w.b === pin)) ??
      wires.find((w) => !w.group && (w.a === pin || w.b === pin))
    // The arithmetic junctions already carry their own numerical value.
    if (path && id !== 'i-bilinear-products' && progress > 0 && progress < 1) {
      ball(mix(path.a, path.b, progress), 'sky', 0.115, [focus])
    }
    return [ball(a, 'blue', 0.34), ball(b, 'ink', 0.34), ball(c, 'amber', 0.34)]
  }
  if (['triangle', 'mid', 'plane', 'cut', 'cycle', 'hex', 'square', 'sphere'].includes(scene)) {
    const n = { cycle: 5, hex: 6, square: 4, sphere: 8 }[scene] || 3
    const nodes =
      n === 3
        ? [L, H, R]
        : range(n).map((i) => {
            const t = (2 * PI * i) / n + (n === 4 ? PI / 4 : 0)
            return [3.15 * cos(t), 3.15 * sin(t) * 0.81, -3.15 * sin(t) * 0.586]
          })
    if (scene === 'cut' || scene === 'plane')
      sheet([
        [-3.9, -1.55, -3],
        [3.9, -1.55, -3],
        [3.9, -1.55, 3],
        [-3.9, -1.55, 3],
      ])
    if (scene === 'cut') {
      const x = 1.35
      sheet([
        [x, -2, -2],
        [x, 3, -2],
        [x, 3, 2],
        [x, -2, 2],
      ])
    } else if (n === 3 || scene === 'square') sheet(nodes)
    nodes.forEach((v, i) => {
      const b = nodes[(i + 1) % n]
      let group
      if (id === 'i-mean-width' || id === 'i-cyclic-differences') group = [i]
      if (scene === 'cut') group = i === 0 ? [0] : [1]
      if (scene === 'cycle') group = roles([true, i === 1, id === 'i-wire-cost'])
      if (id === 'i-the-modular-plane' && i === 0) group = [2]
      wire(v, b, ['blue', 'sky', 'amber'][i % 3], group)
      ball(v, 'sky', 0.255)
      if (scene === 'sphere' || scene === 'hex') rod(v, nodes[(i + Math.floor(n / 2)) % n], 'sky', 0.035)
    })
    if (id === 'midpoint') {
      wire(L, R)
      return pins(L, mix(L, R, 0.5), R)
    }
    if (scene === 'mid') {
      const m = mix(L, R, 0.5)
      wire(H, m, 'ink', [1, 2])
      return pins(L, H, m)
    }
    if (scene === 'square') {
      rod(nodes[0], nodes[2], 'sky', 0.035, true)
      rod(nodes[1], nodes[3], 'sky', 0.035, true)
      return pins(nodes[2], nodes[1], nodes[0])
    }
    if (n === 3) return pins(L, H, R)
    return pins(nodes[Math.floor(n / 2)], nodes[Math.floor(n / 4)], nodes[n - 1])
  }
  if (['line', 'parallel', 'chain', 'steps', 'curve', 'probe'].includes(scene)) {
    const row = range(7).map((i) => [
      i - 3,
      scene === 'steps' ? Math.floor(i / 2) - 1.5 : scene === 'curve' ? 1.65 * sin((i * PI) / 6) : 0,
      1.5 - i * 0.5,
    ])

    if (
      id === 'points' ||
      id === 'order' ||
      id === 'negative' ||
      id === 'bounds' ||
      id === 'midpoint' ||
      id === 'extremes'
    ) {
      wire(row[0], row[3])
      wire(row[3], row[6])
      return pins(row[0], row[3], row[6])
    }
    if (id === 'i-an-interior-site') row[3] = mix(row[0], row[6], 0.42)
    row.forEach((v, i) => {
      ball(v, 'sky', 0.17)
      if (i) wire(row[i - 1], v, 'blue')
    })
    if (id === 'indices') return pins(row[0], row[1], row[6])
    if (scene === 'parallel' || scene === 'probe') {
      const row2 = row.map(([x, y, z]) => [x, y + 1.9, z - 1])
      row2.forEach((v, i) => {
        ball(v, 'sky', 0.17)
        if (i) wire(row2[i - 1], v, 'ink')
      })
      if (scene === 'probe') {
        wire(row[0], row2[3], 'ink')
        wire(row2[3], row[6], 'amber')
      } else wire(row[3], row2[3], 'amber')
      return pins(row[0], row2[3], row[6])
    }
    return pins(row[0], row[3], row[6])
  }
  if (['fork', 'mix', 'split', 'tree', 'network', 'lattice'].includes(scene)) {
    if (scene === 'tree' || scene === 'network' || scene === 'lattice') {
      const rows = scene === 'tree' ? [4, 2, 1] : [4, 4, 4]
      const nodes = rows.map((n, j) =>
        range(n).map((i) => [
          ((i - (n - 1) / 2) * 6) / n,
          2 * j - 2,
          scene === 'lattice' ? 1 - j : ((i % 2) - 0.5) * 1.7,
        ]),
      )
      nodes.forEach((row, j) =>
        row.forEach((v, i) => {
          ball(v, 'sky', 0.25)
          if (j) {
            const prev = nodes[j - 1],
              tree = scene === 'tree'
            wire(prev[tree ? 2 * i : i], v, 'blue')
            if (tree || (scene === 'network' && i < 3 && id !== 'ii-independent-components'))
              wire(prev[tree ? 2 * i + 1 : i + 1], v, 'sky')
          }
          if (scene === 'lattice' && i) wire(row[i - 1], v, 'sky')
        }),
      )
      return pins(nodes[0][0], nodes[2].at(-1), nodes[0].at(-1))
    }
    if (scene === 'mix') {
      const l = [-2.6, -1.5, 0.5],
        h = [-1.65, 2.4, -1],
        r = [3, 0, 0]
      rod(l, O, 'blue')
      rod(h, O, 'ink')
      rod(O, r, 'amber')
      return pins(l, h, r)
    }
    if (scene === 'split') {
      wire(R, O, 'amber')
      wire(O, H, 'ink')
      wire(O, L, 'blue')
    } else {
      wire(L, O, 'blue')
      wire(H, O, 'ink')
      wire(O, R, 'amber')
    }
    cube(O, 'sky', 1)
    return pins(L, H, R)
  }
  if (['swap', 'rails', 'paths', 'flow'].includes(scene)) {
    const pair = ['ii-compare-and-swap', 'ii-switch-settings'].includes(id)
    const rows = pair
      ? [
          [
            [-3, 1.25, 0],
            [3, -1.25, 0],
          ],
          [
            [-3, -1.25, 0],
            [3, 1.25, 0],
          ],
        ]
      : range(5).map((i) => [
          [-3, 2 - i, 0],
          [3, scene === 'swap' ? i - 2 : 2 - i, 0],
        ])
    const selected = scene === 'swap' ? 0 : 4
    let midpoint
    for (const [i, [l, r]] of rows.entries()) {
      const c = (pair ? i === 0 : scene === 'swap' ? i === 0 : i === 4)
        ? 'amber'
        : i === 1
          ? 'ink'
          : 'blue'
      const z = scene === 'paths' ? (i - 2) * 0.78 : 0
      const bend = (i - 1.5) * 0.48
      const path = [l, [l[0], l[1], z], [bend, l[1], z], [bend, r[1], z], [r[0], r[1], z], r]
      if (i === selected) midpoint = along(path, 0.5)
      const group = pair
        ? [i === 1 ? 1 : 2]
        : roles([i === selected, scene === 'paths' ? i === selected : true, i === selected])
      path.slice(1).forEach((point, j) => {
        if (point.some((v, k) => v !== path[j][k])) rod(path[j], point, c, 0.044, false, group)
      })
      cube(l, c, 0.45)
      cube(r, c, 0.45)
      const active = pair ? (focus === 2 ? 0 : 1) : selected
      if (i === active && progress > 0 && progress < 1) ball(along(path, progress), c, 0.16, [focus])
    }
    if (pair) return [rows[1][0], rows[1][1], rows[0][1]]
    return [
      rows[selected][0],
      scene === 'paths' ? midpoint : rows[scene === 'swap' ? 4 : 0][1],
      rows[selected][1],
    ]
  }
  throw Error('Unknown geometry ' + scene)
}
