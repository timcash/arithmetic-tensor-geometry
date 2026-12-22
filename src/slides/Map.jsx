import { memo } from 'react'
import { groupKey } from './groups'
import { slides } from './catalog'

export default memo(function Curriculum({ graph, index, go }) {
  const { nodes, headings, sections, width, height, cardWidth, cardHeight, edges } = graph
  const at = (x, y) => ({ left: (x / width) * 100 + '%', top: (y / height) * 100 + '%' })
  const focus = groupKey(slides[index])
  return (
    <div className="map-world" aria-label="Curriculum map" role="group">
      <div
        className="map-grid"
        style={{
          '--card-w': (cardWidth / width) * 100 + '%',
          '--card-h': (cardHeight / height) * 100 + '%',
        }}
      >
        <svg viewBox={'0 0 ' + width + ' ' + height} preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <marker
              id="tip"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerUnits="userSpaceOnUse"
              markerWidth="9"
              markerHeight="9"
              orient="auto"
            >
              <path d="M0 0 10 5 0 10Z" fill="#929292" />
            </marker>
          </defs>
          {sections.map((g) => (
            <rect
              key={g.key}
              x={g.x}
              y={g.y}
              width={g.w}
              height={g.h}
              rx="12"
              fill={g.key === focus ? '#d5e2ff' : '#e3e3e3'}
            />
          ))}
          {edges.map((e) => (
            <path
              key={e.source.id + e.target.id}
              d={e.path}
              fill="none"
              markerEnd="url(#tip)"
              stroke={e.target.index === index ? '#2453e7' : '#ababab'}
              strokeWidth={e.target.index === index ? 3 : 1.8}
            />
          ))}
        </svg>
        {headings.map((g) => (
          <div className="chapter-title" key={g.id} style={at(g.x, g.y)}>
            <span>
              {g.id} · {g.title}
            </span>
          </div>
        ))}
        {sections.map((g) => (
          <div
            key={g.key}
            className={'topic-title' + (g.key === focus ? ' current' : '')}
            style={at(g.x + g.w / 2, g.y + 20)}
          >
            <span>{g.title}</span>
          </div>
        ))}
        {nodes.map((n) => (
          <button
            type="button"
            key={n.id}
            aria-current={n.index === index ? 'step' : undefined}
            aria-label={n.title}
            className={'map-node' + (n.key === focus ? ' in-section' : '')}
            style={{
              ...at(n.x, n.y),
              '--size': n.title.length > 21 ? '.82em' : n.title.length > 16 ? '.91em' : '1em',
            }}
            onClick={() => go(n.index)}
          >
            <span>{n.title}</span>
            <i aria-hidden="true">{n.symbol}</i>
          </button>
        ))}
      </div>
    </div>
  )
})
