import { memo } from 'react'

export default memo(function Curriculum({ graph, index, go }) {
  const { nodes, headings, sections, width, height, tracks } = graph
  const current = nodes[index]
  const at = ({ x, y }) => ({ left: (x / width) * 100 + '%', top: (y / height) * 100 + '%' })
  return (
    <div className="map-world" aria-label="Curriculum map" role="group">
      <div className="map-grid" style={{ '--lanes': width / 360, '--units': height }}>
        <svg viewBox={'0 0 ' + width + ' ' + height} preserveAspectRatio="none" aria-hidden="true">
          {tracks.map(({ path, key, area }, i) => (
            <path
              key={i}
              d={path}
              className={key === current.key ? 'express' : area === current.area ? 'local' : ''}
            />
          ))}
        </svg>
        {headings.map((h) => (
          <div
            key={h.area}
            style={at(h)}
            className={'district' + (h.area === current.area ? ' current' : '')}
          >
            <i>{h.symbol}</i>
            {h.title}
          </div>
        ))}
        {sections.map((g) => (
          <div
            key={g.key}
            style={at(g)}
            className={
              'hub ' + (g.side < 0 ? 'west' : 'east') + (g.key === current.key ? ' current' : '')
            }
          >
            <span>{g.title}</span>
          </div>
        ))}
        {nodes.map((n) => (
          <button
            key={n.id}
            type="button"
            aria-current={index === n.index ? 'step' : undefined}
            aria-label={n.title}
            className={
              'station ' + (n.side < 0 ? 'west' : 'east') + (n.key === current.key ? ' current' : '')
            }
            style={{
              ...at(n),
              '--size': n.title.length > 23 ? '.83em' : n.title.length > 19 ? '.90em' : '1em',
            }}
            onClick={() => go(n.index)}
          >
            <span>{n.title}</span>
          </button>
        ))}
      </div>
    </div>
  )
})
