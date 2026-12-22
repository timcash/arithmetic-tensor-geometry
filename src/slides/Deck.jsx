import { useState, useEffect, useLayoutEffect, useRef, useMemo, useCallback } from 'react'
import { Check, Split } from 'lucide-react'
import { slides } from './groups'
import { layout, cameraStyles } from './curriculum'
import { atTime, SLIDE_MS, wrap, boundary } from './tour'
import Scene from './Scene'
import Explanation from './Explanation'
import Curriculum from './Map'
import { useVotes } from './votes'
import './deck.css'

function readHash() {
  return Math.max(
    0,
    slides.findIndex((s) => s.id === location.hash.split('/')[2]),
  )
}

const screenSize = () => [innerWidth * 0.92, innerHeight * 0.82]
export default function Deck() {
  const [position, setPosition] = useState(() => ({ index: readHash(), start: performance.now() }))
  const [view, show] = useState({ index: position.index, map: false, focus: 0 })
  const [size, resizeMap] = useState(screenSize)
  const [inspect, setInspect] = useState(null)
  const graph = useMemo(() => layout(...size), [size])
  const root = useRef(null)
  const time = useRef(0)
  const slide = slides[view.index]
  const { voted, split, notice, busy, available } = useVotes(slide)
  const go = useCallback((i) => {
    setInspect(null)
    const n = wrap(i)
    history.replaceState(null, '', '#/slides/' + slides[n].id)
    setPosition({ index: n, start: performance.now() })
    time.current = 0
    show({ index: n, map: false, focus: 0 })
  }, [])
  useEffect(() => {
    const resize = () => resizeMap(screenSize())
    const change = () => go(readHash())
    window.addEventListener('hashchange', change)
    window.addEventListener('resize', resize)
    return () => {
      window.removeEventListener('hashchange', change)
      window.removeEventListener('resize', resize)
    }
  }, [go])
  useEffect(() => {
    sessionStorage.setItem('atg-slide', slide.id)
    document.title = slide.title + ' · Arithmetic Tensor Geometry'
    return () => {
      document.title = 'Arithmetic Tensor Geometry'
    }
  }, [slide])
  useLayoutEffect(() => {
    const el = root.current
    const stage = el.querySelector('.stage')
    const fill = el.querySelector('.elapsed')
    const index = position.index
    const camera = (i, local, wide) => {
      const styles = cameraStyles(graph, i, local, wide)
      for (const [property, value] of Object.entries(styles)) el.style.setProperty(property, value)
    }
    if (inspect) {
      camera(inspect.index, 1, inspect.level === 'local' ? 0 : 1)
      stage.style.opacity = 0
      show({ index: inspect.index, level: inspect.level, map: true, focus: 0 })
      return
    }
    let raf,
      last,
      hidden = document.hidden ? performance.now() : null
    let start = position.start
    function visibility() {
      if (document.hidden) hidden = performance.now()
      else if (hidden !== null) {
        start += performance.now() - hidden
        hidden = null
      }
    }
    function tick(now) {
      const state = atTime(index, Math.max(0, (hidden ?? now) - start))
      if (state.phase === 'advance') {
        go(state.index)
        return
      }
      const map = state.phase === 'map'
      const focus = map ? (state.entering ? 0 : 2) : state.focus
      const level = map && state.wide < 0.45 ? 'local' : 'wide'
      const key = [state.phase, state.index, focus, level].join('-')
      if (last !== key) {
        show({ index: state.index, map, focus, level })
        last = key
      }
      time.current = map ? (state.entering ? 0 : 1) : state.progress
      const progress = map ? index + 1 : index + state.progress
      fill.style.transform = 'scaleX(' + progress / slides.length + ')'
      if (map) {
        const node = graph.nodes[state.index]
        const dx = (node.x - 50) * 0.92,
          dy = (node.y - 50) * 0.82 - 5
        const d = state.local
        stage.style.transform =
          'translate(' + dx * d + '%,' + dy * d + '%) scale(' + Math.pow(0.064, d) + ')'
        stage.style.opacity = Math.max(0, 1 - d * 1.55)
        camera(state.index, d, state.wide)
      } else if (stage.style.transform || stage.style.opacity) {
        stage.style.transform = ''
        stage.style.opacity = ''
      }
      raf = requestAnimationFrame(tick)
    }
    document.addEventListener('visibilitychange', visibility)
    tick(performance.now())
    return () => {
      cancelAnimationFrame(raf)
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [position, graph, go, inspect])
  function browse(index) {
    setInspect({ index: index ?? view.index, level: index == null ? 'wide' : 'local' })
  }
  function toggleMap() {
    if (inspect) go(position.index)
    else browse(null)
  }
  useEffect(() => {
    function onKey(e) {
      if (e.altKey || e.metaKey || e.ctrlKey || e.target.matches('textarea,[contenteditable]')) return
      if (e.key.toLowerCase() === 'm' || (view.map && e.key === 'Escape')) {
        e.preventDefault()
        if (e.repeat) return
        if (e.key === 'Escape' && !inspect) go(position.index)
        else toggleMap()
        return
      }
      if (!['ArrowRight', 'ArrowLeft', ' ', '/'].includes(e.key) && e.code !== 'Space') return
      e.preventDefault()
      if (e.repeat) return
      if (inspect && e.key !== '/') go(inspect.index)
      else if (e.key === '/') {
        if (!view.map && available) split()
      } else if (e.key === 'ArrowLeft' || e.shiftKey) go(position.index - (view.map ? 0 : 1))
      else if (view.map || !boundary(position.index)) go(position.index + 1)
      else setPosition({ index: position.index, start: performance.now() - SLIDE_MS })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
  return (
    <main className={'deck' + (inspect ? ' exploring' : '')} ref={root}>
      {view.map && (
        <Curriculum level={view.level} inspect={browse} graph={graph} index={view.index} go={go} />
      )}
      <div className="stage" aria-hidden={view.map} inert={view.map}>
        <Scene slide={slide} focus={view.focus} time={time} playing={!view.map} />
        <Explanation key={slide.id} slide={slide} focus={view.focus} />
      </div>
      <div className="deck-bottom">
        <div className="timeline">
          <button
            className="map-toggle"
            aria-label={inspect ? 'Return to tour' : 'Explore curriculum map'}
            title="Curriculum map (M)"
            onClick={toggleMap}
          >
            {String(view.index + 1).padStart(2, '0')}
          </button>
          <div className="track">
            <div className="elapsed" />
            {slides.map(
              (s, i) =>
                i > 0 &&
                s.area !== slides[i - 1].area && (
                  <i key={s.id} style={{ left: (i / slides.length) * 100 + '%' }} />
                ),
            )}
            <input
              type="range"
              aria-label="Tour timeline"
              aria-valuetext={slide.title}
              min="1"
              max={slides.length}
              value={view.index + 1}
              onChange={(e) => go(Number(e.target.value) - 1)}
            />
          </div>
          <span>{slides.length}</span>
        </div>
        {!view.map && (
          <button
            disabled={busy || !available}
            className={'split ' + (voted ? 'saved' : '')}
            aria-pressed={voted}
            title={
              available
                ? (voted ? 'Undo vote for ' : 'Vote to split ') + slide.module + (voted ? '' : ' (/)')
                : 'Voting is not connected yet'
            }
            onClick={() => split(voted)}
          >
            {voted ? <Check size={17} /> : <Split size={17} />}
            {busy ? 'Saving…' : voted ? 'Undo vote' : 'Split module'}
          </button>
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
