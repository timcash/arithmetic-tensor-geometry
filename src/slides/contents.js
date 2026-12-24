import { ease } from './motion.js'
import { colors, tint } from './colors.js'
import { examples, reusesProduct, RESULT_BEAT } from './examples.js'

// Consecutive items in a tensor have consecutive addresses even when the
// geometry is rearranged. A 5x5 slice starts at 1, 26, 51, 76 or 101.
export const entry = (i, j, k) => i + 5 * (j - 1) + 25 * (k - 1)

function cell(slide, n, existing) {
  if (existing != null) return existing
  const row = Math.floor(n / 5),
    col = n % 5
  switch (slide.scene) {
    case 'unit':
      return n % 31 === 0 ? 1 : 0
    case 'slice':
    case 'entry':
    case 'fiber':
    case 'flatten':
      return entry(col + 1, (row % 5) + 1, Math.floor(row / 5) + 1)
    case 'matrix':
      return n + 1
    case 'crop':
      if (slide.id === 'i-matrix-restriction') return n + 1
      if (slide.id === 'ii-compaction' || slide.id === 'ii-active-calls')
        return row >= 2 && col >= 2 ? 1 : 0
      return null
    case 'block': {
      const i = Math.floor(n / 6),
        j = n % 6
      const block = Number(i >= 3) * 2 + Number(j >= 3)
      if (slide.id === 'i-tensor-products') {
        const b = [1, 2, 0, 0, 1, 2, 2, 0, 1][(i % 3) * 3 + (j % 3)]
        return [1, 1, 2, 3][block] * b
      }
      if (slide.id === 'ii-volume-bounds') return (i % 3) * 3 + (j % 3) + 1
      if (slide.id === 'i-tensor-powers') return (i % 3) + 1 + ',' + ((j % 3) + 1)
      return ['a', 'b', 'c', 'd'][block]
    }
    case 'table':
      return slide.id === 'ii-colour-strings' ? ['A', 'A', 'B', 'C', 'C'][col] : [2, 1, 3, 1, 2][col]
    case 'round':
      return slide.id === 'ii-digit-expansion' ? [1, 0, 1, 1, 0][col] : null
    default:
      return null
  }
}

// The lift and transparency envelope returns to zero between explanations.
// Mutate this frame's own positions so leaders follow the moving contents.
export function openCells(layer, t) {
  const { slide, parts, anchors } = layer
  const beat = Math.min(2, Math.floor(t * 3)),
    u = t * 3 - beat
  const grid = parts.cube.length >= 9 && !['rails', 'flow', 'swap', 'paths'].includes(slide.scene)
  if (!grid || slide.scene === 'digits' || slide.scene === 'times' || slide.scene === 'share') return
  const tensor = parts.cube.length === 125
  const reveal = ease(u / 0.24) * ease((1 - u) / 0.18)
  parts.cube.forEach((cube, n) => {
    const [pos, , , opacity = 1, glyph, group] = cube
    const selected = group ? group.includes(beat) : pos === anchors[beat]
    const value = cell(slide, n, glyph)
    cube[4] = value
    cube[6] = selected ? 1 : tensor ? 0.18 : 0.53
    if (!selected) {
      cube[3] = opacity * (tensor ? 0.27 : 0.88)
    } else if (slide.scene !== 'flatten' && slide.scene !== 'sort') {
      // Pull out the highlighted row, column or slab on exactly one axis.
      if (slide.scene === 'slice' && beat === 0) pos[0] += 1.12 * reveal
      else if (slide.scene === 'fiber') pos[2] += (beat === 1 ? 0.24 : 1.05) * reveal
      else if (slide.scene === 'entry' && beat === 0) pos[0] += 0.7 * reveal
      else if (!(
        (slide.scene === 'block' && beat === 0) ||
        (slide.scene === 'slice' && beat === 1) ||
        (slide.scene === 'crop' && beat === 1)
      )) {
        pos[1] += (tensor ? 0.16 : 0.25) * reveal
      }
    }
  })
}

function drawValue(ctx, x, y, r, value, color, amount, alpha = 1) {
  if (!value || alpha < 0.01) return
  ctx.save()
  ctx.translate(x, y)
  ctx.globalAlpha = alpha
  ctx.beginPath()
  ctx.arc(0, 0, r, 0, Math.PI * 2)
  const shell = ctx.createRadialGradient(-r * 0.35, -r * 0.46, r * 0.08, 0, 0, r)
  shell.addColorStop(0, 'white')
  shell.addColorStop(0.64, color + '80')
  shell.addColorStop(1, color)
  ctx.fillStyle = shell
  ctx.shadowColor = '#0002'
  ctx.shadowBlur = r * 0.32
  ctx.shadowOffsetY = 3
  ctx.fill()
  ctx.shadowColor = 'transparent'
  ctx.lineWidth = Math.max(0.9, r * 0.038)
  ctx.strokeStyle = color
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(0, 0, r * (0.78 + 0.045 * amount), 0, Math.PI * 2)
  ctx.fillStyle = '#ffffffef'
  ctx.fill()
  ctx.font = '590 ' + r * 0.95 + 'px Inter,sans-serif'
  ctx.fillStyle = amount > 0 ? color : '#535353'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(value, 0, 0.045 * r, r * 1.42)
  ctx.restore()
}

const routes = ['swap', 'rails', 'flow', 'paths']
export function drawContents(ctx, f, layer, anchors, t, focus, blend, previous) {
  const { slide, parts } = layer,
    example = examples.get(slide.id)
  if (!example) return
  const route = routes.includes(slide.scene)
  const grid = parts.cube.length >= 9 && !route
  const phase = t * 3
  const old = previous && examples.get(previous.id)
  const carry = reusesProduct(previous, slide)
  if (example.operation) {
    // Each input travels in its own step. The result then
    // leaves the junction for the output pin.
    for (let i = 0; i < 3; i++) {
      const u = phase - i
      if (u <= 0 || u >= 1) continue
      const q = ease((u - 0.17) / 0.67)
      const k = i === 2 ? q : 1 - q
      const p = f.project(anchors[i].map((v) => v * k))
      const alpha = ease(u / 0.27) * ease((1 - u) / 0.24)
      drawValue(ctx, p.x, p.y, 0.33 * f.s, example.values[i], colors[i], 1, alpha * blend)
    }
    const center = f.project([0, 0, 0])
    drawValue(ctx, center.x, center.y, 0.5 * f.s, example.operation, '#656565', 0, blend)
  }
  anchors.forEach((a, i) => {
    const u = phase - i
    const reveal = ease(u / 0.22) * ease((1 - u) / 0.17)
    const p = f.project(a)
    const active = focus === i
    const color = active ? tint('#949494', colors[i], reveal) : '#949494'
    const r = Math.max(13, f.s * (route ? 0.34 : 0.39))
    if (grid) {
      // Magnify only a single value. A row or layer is not represented by
      // the value of the cell where its leader happens to land.
      if (!active || parts.cube.filter((c) => c[5]?.includes(i)).length > 1) return
      const cube = parts.cube.find((c) => c[0] === layer.anchors[i])
      if (cube && reveal > 0) {
        const value = cube[4] ?? example.values[i]
        drawValue(ctx, p.x, p.y, r * (0.76 + 0.44 * reveal), String(value), color, 1, reveal * blend)
      }
      return
    }
    const output = example.operation && i === 2
    const arrival = output ? ease((phase - RESULT_BEAT) / 0.25) : 1
    const radius = r * (1 + 0.22 * reveal)
    const prior = old?.values[carry ? 2 - i : i]
    const preserve = prior === example.values[i]
    const fadeIn = preserve ? 1 : ease((blend - 0.4) / 0.6)
    if (prior && !preserve) drawValue(ctx, p.x, p.y, r, prior, '#949494', 0, 1 - ease(blend / 0.4))
    if (arrival < 1) drawValue(ctx, p.x, p.y, radius, '·', color, reveal, (1 - arrival) * fadeIn)
    drawValue(ctx, p.x, p.y, radius, example.values[i], color, reveal, fadeIn * arrival)
  })
}
