import { memo } from 'react'
import { slides } from './groups'
import { introductions } from './introductions'
import { colors } from './colors'
import { Equation } from './Explanation'
import { hub } from './curriculum'
const at = ({ x, y }) => ({ left: x + '%', top: y + '%' })

function Track({ edge, highlight }) {
  return (
    <g className={'route ' + highlight}>
      <path className="bridge" d={edge.path} />
      <path className="rail" d={edge.path} />
      {highlight && <path className="connection" pathLength="1" d={edge.path} />}
      <path className="direction" transform={edge.arrow} d="M-2.4 -2.4 L.6 0 -2.4 2.4" />
    </g>
  )
}

function MapHeading({ area, heading, branch, model, focus }) {
  if (!heading) return null
  const [connection, ...beats] = introductions[area.key]
  const wide = heading === 'atlas',
    close = heading === 'module'
  const title = wide ? 'Arithmetic Tensor Geometry' : close ? area.modules[branch].title : area.title
  const caption = wide ? connection : beats[branch][close ? 1 : 0]
  if (heading === 'recap')
    return (
      <header className="overview">
        <h1>{area.title}</h1>
      </header>
    )
  return (
    <header className={'overview overview-' + heading} key={title}>
      <h1>{title}</h1>
      <div key={caption} className="overview-beat">
        {!wide && <Equation slide={slides[model]} focus={focus} />}
        <p>{caption}</p>
      </div>
    </header>
  )
}

export default memo(function Curriculum({ graph, view, pick }) {
  const { index, model, focus, branch, heading, phase } = view
  const { areas, nodes, edges, width, height } = graph
  const area = areas.get(nodes[index].area)
  const related = (edge) => (edge.target === area ? 'inbound' : edge.source === area ? 'outbound' : '')
  const lines = [...edges].sort((a, b) => Number(!!related(a)) - Number(!!related(b)))
  const wide = heading === 'atlas'
  const close = heading === 'module'
  return (
    <div
      className={'map-world level-' + heading}
      aria-label="Curriculum map"
      role="group"
      style={{ '--branch': colors[focus] }}
    >
      <div className="map-window">
        <div className="map-plane">
          <div className="map-grid">
            <div className="atlas" inert={!wide}>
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
                  onClick={() => pick(a.start, 'browse')}
                >
                  <i aria-hidden="true">{a.symbol}</i>
                  <span>{a.title}</span>
                </button>
              ))}
            </div>
            <div className="local-map" inert={wide || !heading || heading === 'recap'}>
              {area.modules.map((m, row) => {
                const y = nodes[m.indices[0]].y
                const active = branch === row
                const turn = Math.sign(y - hub.y) * 3
                const path = `M ${hub.x} ${hub.y} H 7 Q 8 ${hub.y} 9 ${hub.y + turn} L 14 ${y - turn} Q 15 ${y} 16 ${y} H 92`
                return (
                  <div
                    key={m.key}
                    className={active ? 'active branch' : 'branch'}
                    inert={close && !active}
                  >
                    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                      <path d={path} />
                      {active && <path className="trace" d={path} />}
                    </svg>
                    <button
                      className={'interchange' + (row === 0 ? ' first-branch' : '')}
                      style={at({ x: 18, y })}
                      title={'Loop ' + m.title + ' at 1×'}
                      onClick={(e) => {
                        e.stopPropagation()
                        pick(m.indices[0], close ? 'slide' : 'module')
                      }}
                    >
                      <span>{m.title}</span>
                    </button>
                    {m.indices.map((i, j) => (
                      <button
                        key={i}
                        type="button"
                        className={'station ' + (j % 2 ? 'above' : 'below')}
                        aria-current={
                          (
                            phase === 'exit' || phase === 'unfold' || phase === 'enter'
                              ? index === i
                              : active && j === 0
                          )
                            ? 'step'
                            : undefined
                        }
                        style={at(nodes[i])}
                        onClick={(e) => {
                          e.stopPropagation()
                          pick(i, close ? 'slide' : 'enter')
                        }}
                      >
                        <span>{nodes[i].title}</span>
                      </button>
                    ))}
                  </div>
                )
              })}
            </div>
            <div className="district hub" aria-hidden="true">
              <i>{area.symbol}</i>
            </div>
          </div>
        </div>
      </div>
      <MapHeading area={area} heading={heading} branch={branch} model={model} focus={focus} />
    </div>
  )
})
