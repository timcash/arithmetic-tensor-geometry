import { memo } from 'react'
const at = ({ x, y }) => ({ left: x + '%', top: y + '%' })

function Track({ edge, highlight }) {
  return (
    <g className={'route ' + highlight}>
      <path className="bridge" d={edge.path} />
      <path className="rail" d={edge.path} />
      <path className="direction" transform={edge.arrow} d="M-2.4 -2.4 L.6 0 -2.4 2.4" />
    </g>
  )
}
export default memo(function Curriculum({ graph, index, go, inspect, level }) {
  const { areas, nodes, edges, width, height } = graph
  const area = areas.get(nodes[index].area)
  const related = (edge) => (edge.target === area ? 'inbound' : edge.source === area ? 'outbound' : '')
  const lines = [...edges].sort((a, b) => Number(!!related(a)) - Number(!!related(b)))
  const local = level === 'local'
  return (
    <div className="map-world" aria-label="Curriculum map" role="group">
      <div className="map-grid">
        <div className="atlas" inert={local}>
          <svg viewBox={'0 0 ' + width + ' ' + height} preserveAspectRatio="none" aria-hidden="true">
            {lines.map((e) => (
              <Track key={e.source.key + e.target.key} edge={e} highlight={related(e)} />
            ))}
          </svg>
          {[...areas.values()].map((a) => (
            <button
              key={a.key}
              type="button"
              style={at(a)}
              aria-label={a.title}
              aria-current={area === a ? 'step' : undefined}
              title={
                a.needs.length
                  ? 'Builds on ' + a.needs.map((k) => areas.get(k).title).join(', ')
                  : 'Foundation'
              }
              className={'district ' + (area.needs.includes(a.key) ? 'feeder' : '')}
              onClick={() => inspect(a.start)}
            >
              <i aria-hidden="true">{a.symbol}</i>
              <span>{a.title}</span>
            </button>
          ))}
        </div>
        <div className="local-map" inert={!local} onClick={() => inspect(null)}>
          <h2>
            <i>{area.symbol}</i>
            {area.title}
          </h2>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {area.modules.map((m) => {
              const y = nodes[m.indices[0]].y
              return (
                <path
                  key={m.title}
                  className={m.indices.includes(index) ? 'active' : ''}
                  d={'M 2 55 H 4 L 12 ' + y + ' H 91'}
                />
              )
            })}
          </svg>
          {area.modules.map((m) => (
            <div key={m.title} className={m.indices.includes(index) ? 'active branch' : 'branch'}>
              <button
                className="interchange"
                style={at({ x: 14, y: nodes[m.indices[0]].y })}
                onClick={(e) => {
                  e.stopPropagation()
                  go(m.indices[0])
                }}
              >
                <span>{m.title}</span>
              </button>
              {m.indices.map((i, j) => (
                <button
                  key={i}
                  type="button"
                  className={'station ' + (j % 2 ? 'above' : 'below')}
                  aria-current={index === i ? 'step' : undefined}
                  style={at(nodes[i])}
                  onClick={(e) => {
                    e.stopPropagation()
                    go(i)
                  }}
                >
                  <span>{nodes[i].title}</span>
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
})
