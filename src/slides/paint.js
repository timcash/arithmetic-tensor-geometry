import { paints, roleNames, tint } from './colors.js'
import { Vector3, Euler, Matrix4 } from 'three'

// Orthographic camera. Keep the same projection for the model and its HTML annotations.
const palette = {
  pale: ['#ffffff', '#eeeeee', '#dcdcdc', '#bcbcbc', '#ffffff', '#aaaaaa'],
  blue: ['#739aff', '#2d65ff', paints.blue, '#1030c1', '#cddfff', '#163bd2'],
  sky: ['#ebebeb', '#c8c8c8', '#b0b0b0', '#828282', '#ffffff', '#888888'],
  amber: ['#ffda86', '#ff9849', paints.amber, '#e34a0b', '#fff2be', '#ef792a'],
  ink: ['#91f2df', '#28b8a8', paints.ink, '#005550', '#bcfff6', '#17665c'],
}
const { min, max, cos, PI } = Math
const tau = PI * 2
function polygon(ctx, points, radius, fill, stroke, width = 1) {
  const a = points[0],
    b = points.at(-1)
  ctx.beginPath()
  ctx.moveTo((a.x + b.x) / 2, (a.y + b.y) / 2)
  points.forEach((pt, i) => {
    const next = points[(i + 1) % points.length]
    ctx.arcTo(pt.x, pt.y, next.x, next.y, radius)
  })
  ctx.closePath()
  if (fill) {
    ctx.fillStyle = fill
    ctx.fill()
  }
  if (stroke) {
    ctx.strokeStyle = stroke
    ctx.lineWidth = width
    ctx.stroke()
  }
}
const V = (p) => new Vector3(...p)
function pose(scene) {
  const planar = [
    'matrix',
    'identity',
    'crop',
    'outer',
    'block',
    'table',
    'sparse',
    'diagonal',
    'sort',
    'powers',
    'round',
  ].includes(scene)
  const network = [
    'project',
    'rank',
    'directions',
    'triangle',
    'fork',
    'mix',
    'line',
    'cycle',
    'cut',
    'network',
    'tree',
    'paths',
    'square',
    'parallel',
    'lattice',
    'sphere',
    'hex',
    'mid',
    'probe',
    'swap',
    'rails',
    'split',
    'flow',
    'chain',
    'steps',
    'curve',
    'plane',
  ].includes(scene)
  return [
    planar ? 0.39 : network ? 0.26 : 0.66,
    planar ? 0.87 : 0.48,
    planar ? -1.7 : network ? -2.65 : -3.45,
  ]
}
export function frame(ctx, w, h, t, angle, scene, focus = 0, previous = scene, blend = 1, emphasis = 1) {
  const narrow = w < 640,
    compact = w < 940
  const x0 = w * (compact ? 0.5 : 0.535)
  const y0 = h * (narrow ? 0.54 : compact ? 0.545 : 0.52)
  const s = min(
    w * (narrow ? 0.094 : compact ? 0.065 : 0.06),
    h * (narrow ? 0.055 : compact ? 0.068 : 0.078),
  )
  const phase = t * tau
  const wave = 0.5 - 0.5 * cos(phase)
  const start = pose(previous)
  const [yaw, pitch, floor] = pose(scene).map(
    (v, i) => start[i] + (v - start[i]) * blend + (angle[i] ?? 0),
  )
  const active = roleNames[focus]
  const highlight = palette[active].map((hex, i) => tint(palette.sky[i], hex, emphasis))
  let alpha = 1
  const linked = ['rank', 'project', 'directions', 'mix', 'fork', 'split', 'probe', 'parallel'].includes(
    scene,
  )
  function material(pos, c, group) {
    const hit =
      group !== undefined
        ? group.includes(focus)
        : roles.has(pos)
          ? roles.get(pos) === active
          : linked && c === active
    return hit ? highlight : c === 'pale' ? palette.pale : palette.sky
  }
  const rot = new Matrix4().makeRotationFromEuler(new Euler(pitch, -yaw, 0, 'XYZ'))
  function project(p) {
    const v = V(p).applyMatrix4(rot)
    v.x = x0 + s * v.x
    v.y = y0 - s * v.y
    return v
  }
  const queue = []
  const roles = new Map()
  function stroke(a, b, color, width, dash = []) {
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.setLineDash(dash)
    ctx.beginPath()
    ctx.moveTo(a.x, a.y)
    ctx.lineTo(b.x, b.y)
    ctx.stroke()
    ctx.setLineDash([])
  }
  function ellipse(x, y, rx, ry, color) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(rx, ry)
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
    g.addColorStop(0, color)
    g.addColorStop(1, 'transparent')
    ctx.fillStyle = g
    ctx.fillRect(-1, -1, 2, 2)
    ctx.restore()
  }
  function ground() {
    const pos = project([0, floor, 0])
    ctx.save()
    const grid = ctx.createRadialGradient(x0, pos.y, 0, x0, pos.y, Math.max(w * 0.61, s * 7))
    grid.addColorStop(0, '#88888842')
    grid.addColorStop(0.55, '#99999929')
    grid.addColorStop(1, '#99999900')
    const n = Math.min(110, Math.ceil(w / s) + 15)
    for (let i = -n; i <= n; i++) {
      stroke(project([i, floor, -n]), project([i, floor, n]), grid, 0.75)
      stroke(project([-n, floor, i]), project([n, floor, i]), grid, 0.75)
    }
    ctx.restore()
    ellipse(x0, pos.y, 5.1 * s, 1.75 * s, '#22222225')
    ellipse(x0, pos.y, 3.6 * s, s, '#22222222')
  }
  ground()
  // Draw visible faces in depth order. Highlight the bevel nearest the light.
  const offsets = Array.from({ length: 8 }, (_, i) =>
    V([i & 1 ? 0.5 : -0.5, i & 2 ? 0.5 : -0.5, i & 4 ? 0.5 : -0.5]).applyMatrix4(rot),
  )
  const faces = [
    [0, 2, 6, 4],
    [1, 3, 7, 5],
    [0, 1, 5, 4],
    [2, 3, 7, 6],
    [0, 1, 3, 2],
    [4, 5, 7, 6],
  ]
  const front = faces
    .map((indices, i) => {
      const normal = new Vector3().setComponent(i >> 1, i % 2 ? 1 : -1).applyMatrix4(rot)
      return { indices, normal }
    })
    .filter((f) => f.normal.z > 0.001)
    .sort((a, b) => a.normal.y - b.normal.y)
  function cube(pos, c = 'pale', size = 0.9, opacity = 1, glyph = null, group, textAlpha = 1) {
    const center = project(pos),
      d = s * size
    queue.push([
      center.z,
      () => {
        const colors = material(pos, c, group)
        const corners = offsets.map((v) => ({ x: center.x + d * v.x, y: center.y - d * v.y }))
        ctx.globalAlpha = (colors === highlight ? 1 : opacity) * alpha
        for (const { normal, indices } of front) {
          const a = indices.map((i) => corners[i])
          const top = normal.y > 0.48
          const g = ctx.createLinearGradient(
            center.x - d * 0.32,
            center.y - d * 0.63,
            center.x + d * 0.14,
            center.y + d * 0.62,
          )
          g.addColorStop(0, colors[top ? 0 : normal.x > 0 ? 2 : 1])
          g.addColorStop(1, colors[top ? 1 : normal.x > 0 ? 3 : 2])
          polygon(ctx, a, d * 0.067, g, colors[5], min(0.7, d * 0.016))
          polygon(
            ctx,
            a.map((v) => ({ x: v.x - normal.x * 0.022 * d, y: v.y + normal.y * 0.022 * d })),
            d * 0.055,
            null,
            colors[4] + 'a8',
            max(0.55, d * 0.023),
          )
        }
        if (glyph !== null && d > 20) {
          // Project type onto the top face using its two tangent vectors.
          const up = V([0, 0.5, 0]).applyMatrix4(rot)
          const xAxis = V([1, 0, 0]).applyMatrix4(rot)
          const zAxis = V([0, 0, 1]).applyMatrix4(rot)
          if (up.z > 0.1) {
            ctx.save()
            ctx.transform(xAxis.x, -xAxis.y, zAxis.x, -zAxis.y, center.x + d * up.x, center.y - d * up.y)
            ctx.textAlign = 'center'
            ctx.textBaseline = 'middle'
            ctx.fillStyle = colors === highlight ? '#fff' : '#484848'
            ctx.globalAlpha *= textAlpha
            ctx.font = '600 ' + d * (String(glyph).length > 2 ? 0.41 : 0.48) + 'px Inter, sans-serif'
            ctx.fillText(glyph, 0, 0, d * 0.82)
            ctx.restore()
          }
        }
        ctx.globalAlpha = alpha
      },
    ])
    return pos
  }
  function ball(pos, c = 'blue', r = 0.24, group) {
    if (r < 0.00001) return pos
    const { x, y, z } = project(pos),
      d = r * s
    queue.push([
      z + 0.1,
      () => {
        const colors = material(pos, c, group)
        const g = ctx.createRadialGradient(x - d * 0.32, y - d * 0.42, d * 0.03, x, y, d)
        g.addColorStop(0, '#ffffff')
        g.addColorStop(0.2, colors[0])
        g.addColorStop(0.64, colors[2])
        g.addColorStop(1, colors[3])
        ctx.beginPath()
        ctx.arc(x, y, d, 0, tau)
        ctx.fillStyle = g
        ctx.fill()
        ctx.strokeStyle = colors[5]
        ctx.lineWidth = 0.7
        ctx.stroke()
      },
    ])
    return pos
  }
  function rod(p, q, c = 'blue', r = 0.064, dotted = false, group) {
    const a = project(p),
      b = project(q),
      d = r * s
    const colors = material(null, c, group)
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1
    const nx = (a.y - b.y) / len,
      ny = (b.x - a.x) / len
    const g = ctx.createLinearGradient(a.x - d * nx, a.y - d * ny, a.x + d * nx, a.y + d * ny)
    g.addColorStop(0, colors[3])
    g.addColorStop(0.68, colors[0])
    g.addColorStop(1, colors[2])
    queue.push([(a.z + b.z) / 2 - 0.15, () => stroke(a, b, g, d * 2, dotted ? [4, 5] : [])])
  }
  function sheet(points, opacity = 1) {
    ctx.globalAlpha = opacity
    polygon(ctx, points.map(project), 2, '#55555518', '#73737382', 1.2)
    ctx.globalAlpha = 1
  }
  return {
    phase,
    wave,
    project,
    cube,
    ball,
    rod,
    sheet,
    s,
    x0,
    y0,
    flush(anchors = [], opacity = 1) {
      ctx.globalAlpha = alpha = opacity
      roles.clear()
      anchors.forEach((pos, i) => roles.set(pos, roleNames[i]))
      queue.sort((a, b) => a[0] - b[0])
      for (const [, draw] of queue) draw()
      queue.length = 0
      ctx.globalAlpha = alpha = 1
    },
  }
}
