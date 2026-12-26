import katex from 'katex'
import { memo, useState } from 'react'
import { related } from './curriculum'
import { notation } from './notation'
import { areas, byId } from './groups'
import { ArrowRight, ArrowLeft } from 'lucide-react'
import { Equation } from './Explanation'

function Network({ graph, view, open, zoomArea, startGuide }) {
  const [hover, setHover] = useState(null)
  const {
    level,
    pose: { x, y, scale },
    index,
    smooth,
  } = view
  const wide = level === 1
  const focus = graph.nodes[level > 3 || view.auto ? index : (hover ?? index)]
  const neighbors = new Set([...focus.inputs, ...focus.outputs])
  const current = wide ? focus.area : focus.id
  const prominent = new Set([focus.id, ...neighbors])
  const clustered = !!graph.sectors
  const links =
    wide && !clustered ? [...graph.bundles, ...graph.edges.filter((e) => e.local)] : graph.edges
  const active = (e) =>
    wide
      ? (e.source.key ?? e.source.area) === current || (e.target.key ?? e.target.area) === current
      : e.source === focus || e.target === focus
  const area = areas.get(focus.area)
  // Reserve screen space for labels in priority order. Dots never disappear.
  const shown = new Set()
  const boxes = []
  const mobile = graph.width < 650
  const visible = (n) =>
    n.x * scale + x > -120 &&
    n.x * scale + x < graph.width + 120 &&
    n.y * scale + y > 0 &&
    n.y * scale + y < graph.height
  if (!wide) {
    const weight = (s) =>
      s === focus
        ? 1000
        : neighbors.has(s.id)
          ? 100
          : s.area === focus.area
            ? 60
            : s.outputs.length * 3 + s.inputs.length
    for (const n of graph.nodes.filter(visible).sort((a, b) => weight(b) - weight(a))) {
      const cx = n.x * scale + x,
        cy = n.y * scale + y
      const w = Math.min(n.title.length * (mobile ? 6 : 7.4) + 18, 145)
      const h = w >= 135 ? 43 : 29
      if (boxes.some((b) => Math.abs(b.x - cx) < (w + b.w) / 2 && Math.abs(b.y - cy) < Math.max(b.h, h)))
        continue
      if (level === 2 && shown.size >= 18) break
      boxes.push({ x: cx, y: cy, w, h })
      shown.add(n.id)
    }
  }
  const near = level > 3
  return (
    <div
      className={
        'network level-' +
        level +
        (clustered ? ' clustered' : '') +
        (graph.globe ? ' globe' : '') +
        (smooth ? ' fly' : '') +
        (near ? ' behind' : '')
      }
      inert={near}
      role="group"
      aria-label="Curriculum map"
      onMouseLeave={() => setHover(null)}
    >
      <div
        className="world"
        style={{ '--pan-x': x + 'px', '--pan-y': y + 'px', '--magnification': scale }}
      >
        <svg aria-hidden="true" width={graph.width} height={graph.height}>
          {graph.globe && (
            <g transform={`translate(${graph.cx},${graph.cy})`}>
              <defs>
                <radialGradient id="globe-shade" cx=".37" cy=".33" r=".7">
                  <stop stopColor="#fff" />
                  <stop offset=".78" stopColor="#eef2f6" />
                  <stop offset="1" stopColor="#dce2eb" />
                </radialGradient>
              </defs>
              <circle r={graph.radius} fill="url(#globe-shade)" stroke="#bec7d3" />
              {Array.from({ length: 11 }, (_, j) => {
                const r = graph.radius,
                  t = ((j - 5) * Math.PI) / 12
                return (
                  <g key={j} stroke="#c0c9d4" opacity=".58" strokeWidth=".7" fill="none">
                    <line
                      x1={-r * Math.cos(t)}
                      x2={r * Math.cos(t)}
                      y1={r * Math.sin(t)}
                      y2={r * Math.sin(t)}
                    />
                    {j < 5 && <ellipse rx={r * Math.cos(t)} ry={r} />}
                    {j === 5 && <line y1={-r} y2={r} />}
                  </g>
                )
              })}
            </g>
          )}
          {clustered &&
            !graph.globe &&
            wide &&
            [0.506, 0.848].map((r) => (
              <ellipse
                key={r}
                cx={graph.cx}
                cy={graph.cy}
                rx={graph.rx * r}
                ry={graph.ry * r}
                fill="none"
                stroke="#bec4cc"
                strokeDasharray="2 6"
              />
            ))}
          {[false, true].map((on) => (
            <g key={String(on)} className={on ? 'lit' : ''}>
              {links
                .filter((e) => active(e) === on)
                .map((e) => (
                  <path
                    key={(e.source.id ?? e.source.key) + '/' + (e.target.id ?? e.target.key)}
                    d={level === 3 && e.detail ? e.detail : e.path}
                    className={
                      (e.local ? 'local ' : '') +
                      (on && !wide ? (e.target === focus ? 'incoming' : 'outgoing') : '')
                    }
                  />
                ))}
            </g>
          ))}
        </svg>
        {graph.nodes.map((n) => {
          const here = n === focus
          const highlight = wide ? n.area === focus.area : prominent.has(n.id)
          return (
            <button
              key={n.id}
              className={
                'dot' +
                (here ? ' here' : '') +
                (highlight ? ' linked' : '') +
                (!wide && focus.outputs.includes(n.id) ? ' outgoing' : '')
              }
              style={{ left: n.x, top: n.y }}
              aria-label={wide ? n.title + ' concept' : n.title}
              title={n.title}
              tabIndex={wide || !visible(n) ? -1 : 0}
              aria-current={here ? 'step' : undefined}
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse' && !e.buttons) setHover(n.index)
              }}
              onPointerLeave={() => setHover(null)}
              onFocus={() => setHover(n.index)}
              onBlur={() => setHover(null)}
              onClick={() => {
                setHover(null)
                open(n.index)
              }}
            >
              {shown.has(n.id) && <span>{n.title}</span>}
            </button>
          )
        })}
        {wide &&
          clustered &&
          graph.sectors.map((f) => (
            <button
              key={f.name}
              className={'sector' + (graph.regions.get(focus.area).family === f ? ' chosen' : '')}
              style={{ left: f.label.x, top: f.label.y }}
              onClick={() =>
                zoomArea(
                  graph.areas.find((a) => a.family === f),
                  2,
                )
              }
            >
              {f.name}
            </button>
          ))}
        {level <= 2 &&
          graph.areas
            .filter((a) =>
              a.central
                ? wide || focus.area !== a.key
                : !clustered ||
                  !wide ||
                  (!graph.globe && graph.width >= 970 && graph.height >= 685) ||
                  a.key === focus.area,
            )
            .map((a) => (
              <button
                key={a.key}
                className={
                  'region' + (a.central ? ' center-title' : '') + (focus.area === a.key ? ' chosen' : '')
                }
                style={{ left: a.x, top: a.label }}
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse' && !e.buttons) setHover(a.start)
                }}
                onPointerLeave={() => setHover(null)}
                onClick={() => {
                  setHover(null)
                  zoomArea(a, wide ? 2 : 3)
                }}
              >
                {a.title}
              </button>
            ))}
      </div>
      {level === 2 && (
        <header className="map-heading" key={area.key}>
          <h1>{area.title}</h1>
          <p>{area.description}</p>
          {area.key === 'categories' && (
            <button className="start-category" onClick={() => startGuide('categories')}>
              Play category theory <ArrowRight size={15} />
            </button>
          )}
        </header>
      )}
    </div>
  )
}

export const NetworkMap = memo(Network)
export function Connections({ slide, full, open, zoomOut }) {
  const lists = related(slide.id)
  return (
    <>
      {!full && (
        <section className="focus-card" key={slide.id}>
          <button className="open-slide" onClick={() => open(slide.index)} title="Open animated lesson">
            <small>{areas.get(slide.area).title}</small>
            <h1>{slide.title}</h1>
            <Equation slide={slide} focus={0} />
            <p>{slide.captions?.[0] ?? slide.caption}</p>
          </button>
          <div className="symbols all-neighbors">
            {slide.tags.map(([tex, meaning], i) => (
              <div className="reading" key={i}>
                <span dangerouslySetInnerHTML={{ __html: katex.renderToString(tex) }} />
                {meaning}
              </div>
            ))}
            {notation(slide)
              .sort((a, b) => byId.get(b.id).index - byId.get(a.id).index)
              .map(({ id, text }) => (
                <button key={text} onClick={() => open(byId.get(id).index)} title={byId.get(id).title}>
                  {text}
                </button>
              ))}
          </div>
        </section>
      )}
      {lists.map((list, side) => {
        const count = full
          ? innerWidth < 700 || innerHeight < 611
            ? 1
            : ['lens', 'diagram'].includes(slide.scene)
              ? 2
              : 3
          : list.length
        const Arrow = side ? ArrowRight : ArrowLeft
        return (
          <div
            role="navigation"
            key={side + slide.id}
            aria-label={side ? 'Outputs' : 'Inputs'}
            className={
              'neighbors ' + (side ? 'outputs' : 'inputs') + (full ? ' brief' : ' all-neighbors')
            }
          >
            <h2>
              <Arrow size={14} />
              {side ? 'Leads to' : 'Builds on'}
              {!full && ' · ' + list.length}
            </h2>
            {!list.length && <small>{side ? 'End of this path' : 'Starting point'}</small>}
            {list.slice(0, count).map((s) => (
              <button
                key={s.id}
                className="stop-link"
                onClick={() => open(s.index, full ? 5 : 4)}
                title={s.captions?.[0] ?? s.caption}
              >
                <i />
                {s.title}
              </button>
            ))}
            {list.length > count && (
              <button className="more" onClick={zoomOut}>
                +{list.length - count} more
              </button>
            )}
          </div>
        )
      })}
    </>
  )
}
