import { useState, useRef, useMemo, useEffect, useLayoutEffect } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Check,
  Map as MapIcon,
  Minus,
  Plus,
  Repeat2,
  Play,
  MessageSquarePlus,
} from 'lucide-react'
import { slides, byId, areas } from './groups'
import { bookmarks } from './legacy'
import { atTime, wrap, boundary, STEP_MS, SLIDE_MS } from './tour'
import { layout, home, stageFor, center, nearest } from './curriculum'
import { attachMap } from './mapNavigation'
import Scene from './Scene'
import Explanation from './Explanation'
import { NetworkMap, Connections } from './Map'
import { useVotes } from './votes'
import Diagram from './Diagram.jsx'
import Lens from './Lens.jsx'
import { path } from './conformal'
import { clusterLayout } from './clusters'
import './deck.css'
import './atlas.css'
const guides = new Map([
  [
    'mappings',
    { slug: 'conformal', label: 'Conformal maps', route: path.map((id) => byId.get(id).index) },
  ],
  [
    'categories',
    {
      slug: 'category-theory',
      label: 'Category theory',
      route: areas.get('categories').members.map((s) => s.index),
    },
  ],
])
function guided(graph, key, i = 0, smooth = true) {
  const { route } = guides.get(key)
  return { ...locate(graph, route[(i + route.length) % route.length], 5, true, smooth), guide: true }
}

const rates = [1, 1.5, 2, 0.5]
const names = ['All neighborhoods', 'Neighborhood', 'Concepts', 'All connections', 'Lesson']
const size = () => [innerWidth, innerHeight]
function locate(graph, index, level, auto = false, smooth = true) {
  const node = graph.nodes[index]
  const point = level === 2 ? graph.regions.get(node.area) : node
  return { index, level, auto, smooth, pose: level === 1 ? home : center(graph, point, level) }
}
function readHash(graph) {
  const [, type, id, lesson] = location.hash.split('/')
  if (type === 'globe' || type === 'explore')
    return locate(graph, byId.get('category').index, 1, false, false)
  for (const [key, { slug, route }] of guides) {
    if ((type || 'conformal') === slug)
      return guided(graph, key, Math.max(0, route.indexOf(byId.get(id)?.index)), false)
  }
  const area = areas.get(id)
  const s =
    ['modules', 'links', 'concepts', 'slides'].includes(type) &&
    byId.get(type === 'modules' ? lesson || bookmarks[id] : id)
  if (s) return locate(graph, s.index, type === 'links' ? 4 : type === 'concepts' ? 3 : 5, false, false)
  return locate(graph, area?.start ?? 0, type === 'areas' && area ? 2 : 1, type === 'tour', false)
}
function url({ level, index, auto, guide }) {
  if (guide) {
    const { slug, route } = guides.get(slides[index].area)
    return index === route[0] ? slug : slug + '/' + slides[index].id
  }
  const s = slides[index]
  if (auto) return level === 5 ? 'slides/' + s.id : 'map/' + s.area
  return ['', 'explore', 'areas/' + s.area, 'concepts/' + s.id, 'links/' + s.id, 'slides/' + s.id][level]
}
export default function Deck() {
  const [dimensions, resize] = useState(size)
  const [mode, setMode] = useState(() =>
    location.hash === '#/globe' ? 'globe' : location.hash === '#/subway' ? 'transit' : 'rings',
  )
  const graph = useMemo(
    () => (mode === 'transit' ? layout(...dimensions) : clusterLayout(...dimensions, mode === 'globe')),
    [dimensions, mode],
  )
  const [view, setView] = useState(() => readHash(graph))
  const [speed, rate] = useState(1)
  const [beat, setBeat] = useState({ focus: 0, result: false })
  const root = useRef(),
    time = useRef({ progress: 0, blend: 1, labels: 1 }),
    clock = useRef(0)
  const current = useRef(view),
    actions = useRef({})
  const { level, index, auto, guide } = view
  const slide = slides[index]
  const lessonGuide = guides.get(slide.area)
  const route = lessonGuide?.route
  const chapter = route?.indexOf(index)
  const { voted, requestExamples, notice, busy, available } = useVotes(slide)
  function update(next) {
    current.current = next
    setView(next)
  }
  function open(i, l = 5, play = false) {
    if (!play && l === 5) rate(1)
    clock.current = 0
    update(locate(graph, wrap(i), l, play))
  }
  function teach(i = 0) {
    clock.current = 0
    update(guided(graph, slide.area, i))
  }
  function startGuide(key) {
    rate(1)
    clock.current = 0
    update(guided(graph, key))
  }
  function zoom(l) {
    if (l >= 1 && l <= 5) open(index, l)
  }
  function change(pose, p, smooth) {
    const before = current.current,
      l = stageFor(pose.scale)
    const anchor = before.level >= 4 ? graph.nodes[before.index] : nearest(graph, pose, p)
    if (pose.scale === 1 && before.pose.scale > 1) pose = home
    if (l !== before.level) {
      clock.current = 0
      if (l === 5) rate(1)
    }
    if (l >= 4 || before.level >= 4) {
      pose = {
        scale: pose.scale,
        x: graph.width / 2 - anchor.x * pose.scale,
        y: graph.height / 2 - anchor.y * pose.scale,
      }
      smooth = true
    }
    update({ index: anchor.index, level: l, pose, auto: false, smooth })
  }
  function skip(step) {
    if (guide) teach(chapter + step)
    else if (level < 5 && step > 0) open(index, 5, auto)
    else open(index + step, 5, auto)
  }
  const toggle = () => {
    if (level === 5 && !auto) clock.current %= SLIDE_MS
    update({ ...current.current, guide: false, auto: !current.current.auto })
  }
  actions.current = {
    change,
    open,
    skip,
    toggle,
    zoom,
    vote: () => {
      if (level === 5 && available) requestExamples(voted)
    },
  }
  useLayoutEffect(() => {
    const onResize = () => resize(size())
    const onHash = () => {
      if (location.hash === '#/globe') setMode('globe')
      if (location.hash === '#/subway') setMode('transit')
      if (location.hash === '#/explore') setMode('rings')
      rate(1)
      clock.current = 0
      update(readHash(graph))
    }
    const onKey = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.target.matches('textarea,[contenteditable]')) return
      const a = actions.current,
        v = current.current
      const handlers = {
        m: () => a.zoom(v.level === 1 ? 5 : 1),
        escape: () => a.zoom(v.level === 1 ? 5 : v.level - 1),
        '+': () => a.zoom(v.level + 1),
        '=': () => a.zoom(v.level + 1),
        '-': () => a.zoom(v.level - 1),
        0: () => a.zoom(1),
        home: () => a.zoom(1),
        arrowright: () => a.skip(1),
        arrowleft: () => a.skip(-1),
        ' ': () => a.skip(e.shiftKey ? -1 : 1),
        '/': a.vote,
      }
      const key = e.key.toLowerCase()
      if (!Object.hasOwn(handlers, key)) return
      e.preventDefault()
      if (!e.repeat) handlers[key]()
    }
    const dispose = attachMap(
      root.current,
      () => current.current,
      (...args) => actions.current.change(...args),
    )
    window.addEventListener('resize', onResize)
    window.addEventListener('hashchange', onHash)
    window.addEventListener('keydown', onKey)
    const v = current.current
    update({ ...locate(graph, v.index, v.level, v.auto, false), guide: v.guide })
    return () => {
      dispose()
      window.removeEventListener('resize', onResize)
      window.removeEventListener('hashchange', onHash)
      window.removeEventListener('keydown', onKey)
    }
  }, [graph])
  useEffect(() => {
    const hash =
      '#/' +
      (level === 1 && !auto && mode !== 'rings' ? (mode === 'globe' ? 'globe' : 'subway') : url(view))
    if (location.hash !== hash) history.replaceState(null, '', hash)
    sessionStorage.setItem('atg-slide', slide.id)
    document.title =
      (level === 1 ? 'Curriculum map' : level === 2 ? areas.get(slide.area).title : slide.title) +
      ' · Arithmetic Tensor Geometry'
  }, [index, level, auto, guide, mode])
  useLayoutEffect(() => {
    const fill = root.current.querySelector('.elapsed')
    let raf,
      last,
      prev = performance.now()
    function visibility() {
      prev = performance.now()
    }
    function tick(now) {
      if (!document.hidden) clock.current += Math.max(0, now - prev) * speed
      prev = now
      const t = clock.current
      if (auto) {
        if (level < 5 && t >= (level <= 2 ? STEP_MS : 1100)) {
          actions.current.open(index, level + 1, true)
          return
        }
        if (level === 5 && t >= SLIDE_MS) {
          if (guide) actions.current.skip(1)
          else actions.current.open(index + 1, boundary(index) ? 1 : 5, true)
          return
        }
      }
      const state = atTime(index, t)
      if (level === 5) {
        const key = state.focus + ':' + state.result
        time.current.progress = state.progress
        time.current.blend = state.blend
        if (last !== key) {
          last = key
          setBeat(state)
        }
      }
      const f = guide
        ? (chapter + state.progress) / route.length
        : level === 5 && !auto
          ? state.progress
          : (index + (level === 5 ? state.progress : 0)) / slides.length
      fill.style.transform = 'scaleX(' + f + ')'
      if (level === 5 || auto) raf = requestAnimationFrame(tick)
    }
    tick(prev)
    document.addEventListener('visibilitychange', visibility)
    return () => {
      cancelAnimationFrame(raf)
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [index, level, auto, speed, guide])
  const full = level === 5,
    looping = full && !auto
  const showMap = () => (level === 1 ? open(index, 1) : zoom(1))
  return (
    <main ref={root} className={'deck zoom-' + level}>
      <NetworkMap
        startGuide={startGuide}
        graph={graph}
        view={view}
        open={open}
        zoomArea={(a, l) => open(a.start, l)}
      />
      {level === 1 && (
        <div className="atlas-actions">
          <div>
            {['rings', 'globe', 'transit'].map((m) => (
              <button
                key={m}
                aria-pressed={mode === m}
                onClick={() => {
                  setMode(m)
                }}
              >
                {m === 'rings' ? 'Clusters' : m === 'globe' ? 'Sphere' : 'Subway'}
              </button>
            ))}
          </div>
          <section className="learn-links" aria-label="Guides">
            {[...guides].map(([key, g]) => (
              <button
                key={key}
                className={'learn' + (key === 'categories' ? ' primary' : '')}
                onClick={() => startGuide(key)}
              >
                <Play size={12} fill="currentColor" />
                {g.label}
              </button>
            ))}
          </section>
        </div>
      )}
      {full && (
        <div className={'stage' + (lessonGuide ? ' lab' : '')}>
          {lessonGuide ? (
            <>
              <div role="navigation" className="guide" aria-label={areas.get(slide.area).title}>
                <button aria-label="Previous concept" onClick={() => teach(chapter - 1)}>
                  <ChevronLeft size={17} />
                </button>
                <button
                  title={guide ? 'Explore this neighborhood' : 'Start guided path'}
                  onClick={() => (guide ? open(index, 2) : teach(chapter))}
                >
                  {guide ? areas.get(slide.area).title : 'Play ' + lessonGuide.label}{' '}
                  <span>
                    {chapter + 1} / {route.length}
                  </span>
                </button>
                <button aria-label="Next concept" onClick={() => teach(chapter + 1)}>
                  <ChevronRight size={17} />
                </button>
              </div>
              {slide.id === 'sphere-lift' && (
                <button
                  className="to-globe"
                  onClick={() => {
                    setMode('globe')
                    open(index, 1)
                  }}
                >
                  See the map on a sphere <ChevronRight size={14} />
                </button>
              )}
              {slide.scene === 'diagram' ? (
                <Diagram slide={slide} focus={beat.focus} time={time} />
              ) : (
                <Lens slide={slide} focus={beat.focus} time={time} />
              )}
            </>
          ) : (
            <Scene slide={slide} focus={beat.focus} time={time} playing />
          )}
          <Explanation key={slide.id} slide={slide} focus={beat.focus} result={beat.result} />
        </div>
      )}
      {level >= 4 && <Connections slide={slide} full={full} open={open} zoomOut={() => zoom(4)} />}
      <div className="deck-bottom">
        <button
          className="map-toggle"
          title="Curriculum map (M)"
          aria-label="Curriculum map"
          onClick={showMap}
        >
          <MapIcon size={18} />
        </button>
        <div className="map-controls" role="group" aria-label="Zoom level">
          <button aria-label="Zoom out" disabled={level === 1} onClick={() => zoom(level - 1)}>
            <Minus size={15} />
          </button>
          {names.map((name, i) => (
            <button
              className="zoom-stop"
              key={name}
              aria-label={name}
              title={name}
              aria-pressed={level === i + 1}
              onClick={() => zoom(i + 1)}
            >
              <i />
            </button>
          ))}
          <button aria-label="Zoom in" disabled={full} onClick={() => zoom(level + 1)}>
            <Plus size={15} />
          </button>
        </div>
        <button
          className="play"
          onClick={toggle}
          title={auto ? 'Stay here' : 'Play full tour'}
          aria-label={auto ? 'Stop tour' : 'Play full tour'}
        >
          {auto ? <Repeat2 size={17} /> : <Play size={16} />}
        </button>
        <div className="timeline">
          <div className="track">
            <div className="elapsed" />
            {(guide
              ? route.slice(1).map((_, i) => (i + 1) / route.length)
              : looping
                ? [1 / 3, 2 / 3]
                : [...areas.values()].slice(1).map((a) => a.start / slides.length)
            ).map((p) => (
              <i key={p} style={{ left: p * 100 + '%' }} />
            ))}
            <input
              type="range"
              aria-label={
                guide ? lessonGuide.label + ' path' : looping ? 'Lesson step' : 'Tour timeline'
              }
              min="1"
              max={guide ? route.length : looping ? 3 : slides.length}
              value={guide ? chapter + 1 : looping ? beat.focus + 1 : index + 1}
              onChange={(e) => {
                if (guide) teach(Number(e.target.value) - 1)
                else if (looping) clock.current = (Number(e.target.value) - 1) * STEP_MS
                else open(Number(e.target.value) - 1, 5, auto)
              }}
            />
          </div>
          <span>{guide || looping ? beat.focus + 1 + ' / 3' : index + 1 + ' / ' + slides.length}</span>
        </div>
        {full && (
          <>
            <button
              className="speed"
              onClick={() => rate(rates[(rates.indexOf(speed) + 1) % rates.length])}
              aria-label={'Playback speed ' + speed + '×'}
            >
              {speed}×
            </button>
            <button
              className="request"
              disabled={busy || !available}
              aria-pressed={voted}
              title={voted ? 'Undo example request' : 'Request more examples of ' + slide.title + ' (/)'}
              onClick={() => requestExamples(voted)}
            >
              {voted ? <Check size={16} /> : <MessageSquarePlus size={16} />}{' '}
              {busy ? 'Saving…' : voted ? 'Requested' : 'More examples'}
            </button>
          </>
        )}
      </div>
      {notice && (
        <div className="notice" role="status">
          {notice}
        </div>
      )}
    </main>
  )
}
