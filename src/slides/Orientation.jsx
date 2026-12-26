import { useMemo, memo } from 'react'
import { areas } from './groups'
import { flows } from './flows'

export const Locator = memo(function Locator({ graph, slide, origin, back }) {
  const { width: w, height: h } = graph
  const unit = Math.max(w / 168, h / 94)
  const target = graph.nodes[slide.index]
  const overview = useMemo(
    () => ({
      tracks: graph.edges.map((e) => e.path).join(' '),
      dots: graph.nodes.map((n) => 'M' + n.x + ',' + n.y + 'h.01').join(' '),
    }),
    [graph],
  )
  const visible = origin?.scale > 1
  const route = graph.edges
    .filter((e) => e.target === target || e.source === target)
    .map((e) => e.path)
    .join(' ')
  const area = areas.get(slide.area).title
  return (
    <button
      className="locator"
      aria-label={'Back to map · ' + area}
      title={'Return to map · ' + area + ' (M)'}
      onClick={back}
    >
      <svg viewBox={`0 0 ${w} ${h}`} aria-hidden="true" fill="none" strokeLinecap="round">
        {graph.globe && (
          <circle cx={graph.cx} cy={graph.cy} r={graph.radius} stroke="#b6c0cd" strokeWidth={unit} />
        )}
        <path d={overview.tracks} stroke="#7b8da0" opacity=".43" strokeWidth={0.52 * unit} />
        <path d={overview.dots} stroke="#778396" strokeWidth={2 * unit} />
        {visible && (
          <rect
            x={(-origin.x * w) / origin.scale}
            y={(-origin.y * h) / origin.scale}
            width={w / origin.scale}
            height={h / origin.scale}
            fill="#2453e713"
            stroke="#2453e7"
            strokeWidth={unit}
          />
        )}
        <path d={route} stroke="#2453e7" strokeWidth={1.25 * unit} />
        <circle cx={target.x} cy={target.y} r={9 * unit} fill="#2453e729" />
        <circle
          cx={target.x}
          cy={target.y}
          r={4.6 * unit}
          fill="#2453e7"
          stroke="white"
          strokeWidth={1.6 * unit}
        />
      </svg>
      <span>{area}</span>
    </button>
  )
})

export function Mapping({ slide, speed }) {
  const { from, rule, to } = flows.get(slide.id)
  return (
    <div
      className={'mapping' + (slide.scene === 'bridge' ? ' paired' : '')}
      key={slide.id}
      aria-label={from + ' → ' + rule + ' → ' + to}
    >
      <span>{from}</span>
      <div>
        <span>{rule}</span>
        <i>
          <b style={{ animationDuration: 3.5 / speed + 's' }} />
        </i>
      </div>
      <span>{to}</span>
    </div>
  )
}
