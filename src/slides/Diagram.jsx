import { useLayoutEffect, useRef, useState } from 'react'
import { colors } from './colors'
import { diagram } from './diagrams'
import './diagram.css'

// Place each arrowhead just outside its target, including on curved paths.
function arrow([from, to, label, bend], positions, r) {
  const [x, y] = positions[from],
    [u, v] = positions[to]
  const mid = (x + u) / 2
  if (bend === 'loop')
    return {
      d: `M ${x - r * 0.68} ${y - r * 0.78} c -56 -86  ${r * 1.36 + 56} -86 ${r * 1.36} 0`,
      lx: x,
      ly: y - r * 0.78 - 84,
    }
  if (bend) {
    const sign = bend === 'above' ? -1 : 1
    const top = y + sign * (r + 3),
      end = top + sign * 92
    return { d: `M${x} ${top} C ${x} ${end} ${u} ${end} ${u} ${top}`, lx: mid, ly: top + sign * 91 }
  }
  const vertical = x === u
  return {
    d: vertical ? `M${x} ${y + r + 5} L${u} ${v - r - 7}` : `M${x + r + 5} ${y} L${u - r - 7} ${y}`,
    lx: vertical ? x + (from ? 1 : -1) * 62 : mid,
    ly: vertical ? (v + y) / 2 : y - 24,
  }
}
export default function Diagram({ slide, focus, time }) {
  const [x, setX] = useState(1)
  const ref = useRef()
  const { nodes, edges, steps, objects, hidden, layout, caption, fixed } = diagram(slide.id, x, focus)
  const w = innerWidth < 700 ? 520 : 860
  const r = w === 520 ? 39 : 48
  const margin = layout === 'square' ? w * 0.28 : nodes.length === 2 ? w * 0.25 : w * 0.13
  const y =
    slide.id === 'category' || slide.id === 'isomorphisms'
      ? 165
      : edges.some((e) => e[3] === 'loop')
        ? 208
        : edges.some((e) => e[3])
          ? 115
          : 160
  const positions = nodes.map((_, i) =>
    layout === 'square'
      ? [i % 2 ? w - margin : margin, i < 2 ? 70 : 258]
      : [margin + ((w - 2 * margin) * i) / (nodes.length - 1), y],
  )
  const active = steps[focus]
  const color = colors[focus]
  // In a commuting square the two final paths run side by side in time.
  const together = layout === 'square' && focus === 2
  const parallel = slide.id === 'category' && focus === 2
  useLayoutEffect(() => {
    const tracks = Array.from(ref.current.querySelectorAll('[data-step]'), (g) => {
      const path = g.querySelector('path')
      return {
        dot: g.querySelector('circle'),
        path,
        len: path.getTotalLength(),
        step: Number(g.dataset.step),
      }
    })
    const halo = ref.current.querySelector('.halo')
    let raf
    function draw() {
      const t = (time.current.progress * 3) % 1
      const phase = ((t * 2) % 1) * 1.14
      if (halo) {
        const fraction = (2 * t) % 1
        halo.setAttribute('r', r + fraction * 15)
        halo.style.opacity = (1 - fraction) * 0.5
      }
      const count = parallel ? 1 : together ? 2 : tracks.length
      for (const { dot, path, len, step } of tracks) {
        const p = phase * count - (step % count)
        dot.style.opacity = p >= 0 && p <= 1 ? 1 : 0
        const pt = path.getPointAtLength(len * Math.min(1, Math.max(0, p)))
        dot.setAttribute('cx', pt.x)
        dot.setAttribute('cy', pt.y)
      }
      raf = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(raf)
  }, [focus, slide, w, time, parallel, together])
  return (
    <div className="category-diagram" style={{ '--focus': color }}>
      <svg
        ref={ref}
        viewBox={`0 0 ${w} 330`}
        role={fixed ? 'img' : 'group'}
        aria-label={slide.captions[focus] + ' ' + caption}
      >
        <defs>
          {['idle', 'lit'].map((key, i) => (
            <marker
              key={key}
              id={'tip-' + key}
              markerWidth="12"
              markerHeight="12"
              refX="11"
              refY="6"
              markerUnits="userSpaceOnUse"
              orient="auto"
            >
              <path d="M0 0 L12 6 L0 12 L3 6 Z" fill={i ? color : '#8c96a3'} />
            </marker>
          ))}
        </defs>
        {edges.map((edge, i) => {
          if (hidden?.includes(i)) return null
          const { d, lx, ly } = arrow(edge, positions, r)
          const lit = active.includes(i)
          return (
            <g key={i} data-step={lit ? active.indexOf(i) : undefined} className={lit ? 'active' : ''}>
              <path
                d={d}
                fill="none"
                stroke={lit ? color : '#9aa4b2'}
                strokeWidth={lit ? 3 : 1.7}
                markerEnd={'url(#tip-' + (lit ? 'lit' : 'idle') + ')'}
              />
              <text x={lx} y={ly} className="rule">
                {edge[2]}
              </text>
              {lit && <circle r="7.5" fill={color} stroke="white" strokeWidth="2" />}
            </g>
          )
        })}
        {nodes.map(([name, value], i) => {
          const lit = objects?.[focus].includes(i) ?? active.some((j) => edges[j][1] === i)
          const [cx, cy] = positions[i]
          return (
            <g
              key={i}
              {...(!fixed && i === 0
                ? {
                    role: 'button',
                    tabIndex: 0,
                    'aria-label': 'Change input, currently ' + x,
                    onClick: () => setX((x % 3) + 1),
                    onKeyDown: (e) => {
                      if (e.key === 'Enter') setX((x % 3) + 1)
                    },
                  }
                : {})}
              className={lit ? 'active' : ''}
              transform={`translate(${cx},${cy})`}
            >
              {!fixed && i === 0 && <title>Change input</title>}
              {lit && !active.length && (
                <circle className="halo" fill="none" stroke={color} strokeWidth="2" />
              )}
              <circle
                r={r}
                fill={lit ? color + '0b' : 'white'}
                stroke={lit ? color : '#aab2bc'}
                strokeWidth={lit ? 2.6 : 1.4}
              />
              <text y={value === undefined ? 1 : -14} className="object">
                {name}
              </text>
              {value !== undefined && (
                <text y="16" className="sample">
                  {value}
                </text>
              )}
            </g>
          )
        })}
      </svg>
      <div className="diagram-foot">
        <span>{caption}</span>
      </div>
    </div>
  )
}
