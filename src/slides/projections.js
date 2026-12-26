import { colors } from './colors.js'
const [blue, teal, orange] = colors
const { sin, cos, PI, hypot, atan2 } = Math
const polar = (a, r = 1) => [r * cos(a), r * sin(a)]
const add = ([x, y], [u, v], s = 1) => [x + s * u, y + s * v]
const direction = ([x, y]) => atan2(y, x)
const angle = PI / 4
const zero = [0, 0]
const identity = (p) => p
const fmt = (n) => Number(n.toFixed(1)) + '°'
export function square([x, y]) {
  return [x * x - y * y, 2 * x * y]
}
export function differential([x, y], [a, b]) {
  return [2 * (x * a - y * b), 2 * (x * b + y * a)]
}
export function lift([x, y]) {
  const k = 2 / (1 + x * x + y * y)
  return [k * x, k * y, 1 - k]
}
export function stretch([x, y]) {
  return [2 * x, y]
}
const ease = (t) => (1 - cos(PI * Math.min(1, Math.max(0, t)))) / 2

// Use the same units per pixel in both planes. Tangents come from the
// differential, never from sampled pixels or chords of the warped grid.
export function experiment(id, progress, manual) {
  const t = progress * 3,
    beat = Math.floor(t) % 3,
    u = t % 1,
    cycle = sin(2 * PI * progress)
  const simple = ['turns', 'similarity', 'stretch-test', 'critical-zero'].includes(id)
  const P = simple
    ? zero
    : (manual ??
      (['tangents', 'local-derivative'].includes(id)
        ? [0.86, -0.19]
        : [0.97 + 0.22 * cycle, 0.22 * cos(2 * PI * progress)]))
  let map = square,
    linear = (h) => differential(P, h)
  if (id === 'similarity') {
    const size = 1 + 0.45 * ease(t - 1) * ease(3 - t),
      a = 0.65 * ease((t - 2) * 2) * ease((3 - t) * 3)
    map = linear = ([x, y]) => [size * (x * cos(a) - y * sin(a)), size * (x * sin(a) + y * cos(a))]
  }
  if (id === 'turns') map = linear = identity
  if (id === 'stretch-test') map = linear = stretch
  if (id === 'critical-zero') linear = () => zero
  return { P, map, linear, beat, u, simple }
}

export function paintLens(ctx, w, h, id, progress, manual) {
  const { P, map, linear, beat, u, simple } = experiment(id, progress, manual)
  const small = w < 620
  const tick = Math.min(1, u * 2.4)
  const pulse = ease(tick)
  const unit = Math.min(w / 9.4, h / 3.9)
  const size = Math.min(17, Math.max(11, w * 0.012))
  const text = (p, str, color = '#30343a', font = size, bg = true) => {
    ctx.font = '550 ' + font + 'px Inter, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    if (bg) {
      ctx.lineJoin = 'round'
      ctx.lineWidth = 6
      ctx.strokeStyle = '#fbfbfa'
      ctx.strokeText(str, ...p)
    }
    ctx.fillStyle = color
    ctx.fillText(str, ...p)
  }
  const line = (points, color, width = 1, dash = [], fill = null) => {
    ctx.beginPath()
    for (const [i, p] of points.entries()) i ? ctx.lineTo(...p) : ctx.moveTo(...p)
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.lineCap = 'round'
    ctx.setLineDash(dash)
    if (fill) {
      ctx.fillStyle = fill
      ctx.fill()
    }
    ctx.stroke()
    ctx.setLineDash([])
  }
  const dot = (p, r, c) => {
    ctx.beginPath()
    ctx.arc(...p, r, 0, 2 * PI)
    ctx.fillStyle = c
    ctx.fill()
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 1.8
    ctx.stroke()
  }
  const samples = (fn, a, b, n = 64) =>
    Array.from({ length: n + 1 }, (_, i) => fn(a + ((b - a) * i) / n))
  const arrow = (p, q, c, thick = 2) => {
    const a = atan2(q[1] - p[1], q[0] - p[0])
    line([p, q], c, thick)
    line([add(q, polar(a - 0.46), -6), q, add(q, polar(a + 0.46), -6)], c, thick)
  }
  const y = h * 0.5
  const centers = [
    [w * 0.255, y],
    [w * 0.745, y],
  ]
  const origin = simple ? zero : [1, 0]
  const position = (side, [x, y]) => add(centers[side], [x - origin[0], -y], unit)
  const arc = (p, a, b, r, label) => {
    line([p, ...samples((t) => add(p, polar(-t, r)), a, b, 30), p], orange, 1.5, [], orange + '22')
    text(add(p, polar(-(a + b) / 2, r + size * 1.45)), label, orange, size * 1.15)
  }
  const sphere = id === 'sphere-lift'
  const critical = id === 'critical-zero'
  const tangent = id === 'tangents'
  const error = id === 'local-derivative'
  const turning = id === 'turns'
  const stretchCase = id === 'stretch-test'
  const wheel = stretchCase || id === 'similarity'
  const labelColor = colors[beat]
  const titles = turning
    ? ['Short arrows', 'Long arrows']
    : critical
      ? ['Rays at zero', 'Squared rays']
      : tangent
        ? ['Straight lines', 'Curves']
        : ['Original plane', 'Mapped plane']
  const notes = ['', '']
  if (sphere) {
    const a = 0.39,
      k = Math.min(h * 0.385, w * 0.179)
    const project = ([x, y, z]) => add([w * 0.55, h * 0.5], [x, -z * cos(a) + y * sin(a)], k)
    const r = manual?.[0] ?? 1 - 0.95 * cos(2 * PI * progress)
    const p = [r, 0],
      U = lift(p),
      N = [0, 0, 1]
    const curve = (fn, c) =>
      line(
        samples((t) => project(fn(t)), 0, PI * 2, 100),
        c,
        1,
      )
    for (let i = -8; i <= 8; i++) {
      const b = (i * PI) / 18
      curve((t) => [cos(b) * cos(t), cos(b) * sin(t), sin(b)], '#c8cfd4')
      curve((t) => [cos(b) * cos(t), sin(b) * cos(t), sin(t)], '#c8cfd4')
    }
    for (let i = -6; i <= 9; i++) {
      const x = i / 4
      line([project([x, -1, 0]), project([x, 1, 0])], '#b1babf')
      if (Math.abs(i) <= 4) line([project([-1.5, x, 0]), project([2.25, x, 0])], '#b1babf')
    }
    line(
      samples((t) => add([w * 0.55, y], polar(t, k)), 0, 2 * PI, 100),
      '#657179',
      1.5,
    )
    const toPlane = project([r, 0, 0]),
      toSphere = project(U)
    line([project(N), project(r < 1 ? U : [r, 0, 0])], teal, 2, [5, 4])
    line([project([0, 0, 0]), toPlane], blue, 3)
    line(
      samples((t) => project(lift([t, 0])), 0, r),
      orange,
      3,
    )
    for (const [pt, c, name, dy] of [
      [project(N), '#30343a', 'North pole', -17],
      [toSphere, orange, 'On sphere', r > 1 ? -18 : 18],
      [toPlane, blue, 'On plane', r > 1 ? 18 : -18],
    ]) {
      dot(pt, 5, c)
      text(add(pt, [0, dy]), name, c)
    }
    dot(add(project(N), [toSphere[0] - project(N)[0], toSphere[1] - project(N)[1]], pulse), 4, teal)
    text([w * 0.18, y - 15], 'r = ' + r.toFixed(2), blue, size * 1.2)
    text([w * 0.18, y + 15], 'λ = ' + (1 - U[2]).toFixed(2), orange, size * 1.2)
    return { sphere: true, unit: k, left: w * 0.55 }
  }
  for (let s = 0; s < 2; s++) {
    const fn = s ? map : identity,
      df = s ? linear : identity
    const pos = (p) => position(s, p),
      image = (p) => pos(fn(p)),
      p = image(P)
    const color = s ? teal : blue
    const radius = 0.4
    const a = 0,
      b = angle
    const ray = (d, l) => add(P, polar(d, l))
    const tangentAt = (d) => (critical && s ? 2 * d : direction(df(polar(d))))
    const A = tangentAt(a),
      B = tangentAt(b)
    const measure = fmt(((B - A) * 180) / PI)
    ctx.save()
    ctx.beginPath()
    ctx.rect(w * (s * 0.49 + 0.027), h * 0.105, w * 0.456, h * 0.79)
    ctx.clip()
    // Only use the right half-plane for the ordinary squaring example.
    // At the branch point show one quadrant to avoid overlapping sheets.
    for (let i = -20; i <= 20; i++) {
      const v = i / 5
      for (let axis = 0; axis < 2; axis++) {
        if ((!simple || critical) && (axis === 0 || critical) && v < 0) continue
        const from = critical || (!simple && axis === 1) ? 0 : -3.2
        const pts = samples(
          (t) => image(axis ? [t, v] : [v, t]),
          from,
          4,
          (s && !simple) || critical ? 60 : 1,
        )
        line(pts, i === 0 ? '#939da8' : i % 5 === 0 ? '#bbc3cd' : '#d8dee5', i === 0 ? 1.3 : 1)
      }
    }
    if (wheel || (!simple && !tangent && !error)) {
      const R = wheel ? 0.71 : radius * 0.68
      line(
        samples((t) => pos(add(fn(P), df(polar(t, R)))), 0, 2 * PI),
        color + 'ac',
        1.6,
        [4, 4],
        color + '0b',
      )
      if (wheel)
        for (let i = 0; i < 8; i++) {
          const end = image(ray((i * PI) / 4, R))
          line([p, end], color + '65', 1.5)
          dot(end, 3.5, color)
        }
    }
    if (id === 'square-map') {
      const [x0, y0] = fn(P)
      line([pos(zero), pos([x0, 0]), p], color, 2, [3, 4])
      dot(pos(zero), 3, '#333')
      text(add(pos(zero), [-10, -13]), '0')
      notes[s] =
        (s ? 'z²' : 'z') +
        ' = ' +
        x0.toFixed(2) +
        (y0 < 0 ? ' − ' : ' + ') +
        Math.abs(y0).toFixed(2) +
        'i'
    }
    for (const d of [a, b]) {
      const lo = critical ? 0 : simple ? -3.2 : Math.max(-1.9, -P[0] / cos(d))
      const end = 3.5
      const point = (t) => image(ray(d, t))
      if (!turning) {
        line(samples(point, lo, end, 90), color, 2.5)
        line(samples(point, 0, 0.54 * pulse, 24), color, 4)
      }
      const alpha = tangentAt(d)
      if (!critical && !turning && !wheel)
        line(
          [add(p, polar(-alpha, -unit * 0.65)), add(p, polar(-alpha, unit * 0.91))],
          '#394451',
          1.4,
          [4, 3],
        )
      const L = turning
        ? unit * (s ? 1.4 : 0.96) * (beat === 2 ? 1 - 0.3 * sin(PI * u) : 1)
        : unit * 0.87
      if (!tangent && !error) {
        arrow(p, add(p, polar(-alpha, L)), color, 2.5)
        if (beat === s && tick < 1) dot(add(p, polar(-alpha, L * pulse)), 4, color)
      }
      if (!small && !tangent && !error && !critical) {
        text(
          add(add(p, polar(-alpha, L + 10)), polar(-alpha + 1.57, d ? -14 : 14)),
          (d ? 'v' : 'u') + (s ? '′' : ''),
          color,
          size * 1.2,
        )
      }
      if ((tangent || error) && d === b) {
        const l = (tangent ? 0.68 : 0.52) * (1 - 0.91 * ease(u * 1.4))
        const q = point(l),
          linearEnd = pos(add(fn(P), df(polar(d, l))))
        if (tangent) {
          const theta = atan2(q[1] - p[1], q[0] - p[0])
          line([add(p, polar(theta, -unit)), add(p, polar(theta, 1.31 * unit))], orange, 2.2)
          text(add(q, [14, -9]), 'Q', orange)
        } else {
          arrow(p, linearEnd, teal, 3)
          if (s) line([linearEnd, q], orange, 4)
        }
        dot(q, 5, orange)
        if (error) notes[s] = s ? 'Error  ' + (l * l).toFixed(3) : 'Step  ' + l.toFixed(3)
      }
    }
    if (turning) {
      // A quarter-turn reference makes the half-angle visible.
      line([p, add(p, [0, -unit * 1.25])], '#7d8894', 1.7, [4, 4])
      text(add(p, [-size, -unit]), '90°', '#566474')
    }
    if (!error)
      arc(
        p,
        A,
        B,
        Math.max(13, Math.min(unit * 0.38, 52)) * (beat === 2 ? 1 + 0.14 * sin(2 * PI * u) : 1),
        measure,
      )
    dot(p, 7, '#202932')
    if (!simple && (!s || tangent)) text(add(p, [-12, 17]), 'P', '#141c25')
    ctx.restore()
    if (!notes[s]) {
      if (critical) notes[s] = s ? '90°  ·  Double the angle' : '45°  ·  Two rays'
      else if (stretchCase) notes[s] = s ? '2× across  ·  1× up' : '1× in both directions'
      else if (turning) notes[s] = s ? 'Same angle' : 'Half a right angle'
      else if (tangent) notes[s] = s ? 'Secant → tangent' : 'Q approaches P'
      else
        notes[s] = s
          ? 'Local scale   ' + hypot(...linear([1, 0])).toFixed(2) + '×'
          : simple
            ? 'Original scale   1×'
            : 'Drag P to explore'
    }
    text([centers[s][0], h * 0.055], titles[s], color, size * 1.02, false)
    text(
      [centers[s][0], h * 0.953],
      notes[s],
      beat === 2 && s ? labelColor : '#4c5662',
      size * 0.95,
      false,
    )
  }
  arrow([w * 0.49, y], [w * 0.51, y], '#727984', 1.6)
  return simple ? null : { unit, left: centers[0][0], y }
}
