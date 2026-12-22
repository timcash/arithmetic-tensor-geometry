import { useState, useEffect, useLayoutEffect, useRef, useMemo, useCallback } from 'react'
import { Check, Split } from 'lucide-react'
import { slides, neighborhoods, modules } from './groups'
import { layout, cameraStyles } from './curriculum'
import { atTime, wrap, areaOf, nextPage } from './tour'
import Scene from './Scene'
import Explanation from './Explanation'
import Curriculum from './Map'
import { useVotes } from './votes'
import './deck.css'

function readHash() {
  const [, type, id] = location.hash.split('/')
  const slide = slides.findIndex((s) => s.id === id)
  if (type === 'slides' && slide >= 0) return [slide, 'slide']
  const area = neighborhoods.find((a) => a.key === id)
  if (type === 'areas' && area) return [area.start, 'hood']
  const mod = modules.find((m) => m.key === id)
  if (type === 'modules' && mod) return [mod.indices[0], 'module']
  return [area?.start ?? 0, 'atlas']
}
function link(index, phase) {
  const s = slides[index]
  if (phase === 'hood') return 'areas/' + s.area
  if (phase === 'atlas') return 'map/' + s.area
  if (phase === 'module' || phase === 'bridge') return 'modules/' + s.moduleKey
  return 'slides/' + s.id
}

const screenSize = () => [innerWidth * 0.92, innerHeight * 0.82]
const startPage = (i, phase = 'slide') => ({ index: wrap(i), phase, start: performance.now() })
export default function Deck() {
  const [position, setPosition] = useState(() => startPage(...readHash()))
  const [view, show] = useState(() => atTime(position.index, 0, position.phase))
  const [size, resizeMap] = useState(screenSize)
  const graph = useMemo(() => layout(...size), [size])
  const root = useRef(null)
  const time = useRef({ progress: 0, blend: 1, labels: 1 })
  const resume = useRef(null)
  const slide = slides[view.index]
  const model = slides[view.model ?? view.index]
  const map = view.phase !== 'slide'
  const inspect = ['explore', 'back', 'unfold'].includes(view.phase)
  const canVote = !map || view.heading === 'module'
  const { voted, split, notice, busy, available } = useVotes(slide)
  const go = useCallback((i, phase = 'slide') => {
    const page = startPage(i, phase)
    if (!['explore', 'back', 'enter', 'exit', 'unfold'].includes(phase)) {
      history.replaceState(null, '', '#/' + link(page.index, phase))
    }
    setPosition(page)
  }, [])
  useEffect(() => {
    const resize = () => resizeMap(screenSize())
    const change = () => go(...readHash())
    window.addEventListener('hashchange', change)
    window.addEventListener('resize', resize)
    return () => {
      window.removeEventListener('hashchange', change)
      window.removeEventListener('resize', resize)
    }
  }, [go])
  useEffect(() => {
    sessionStorage.setItem('atg-slide', slide.id)
    const name =
      view.heading === 'atlas'
        ? 'Curriculum map'
        : view.heading === 'hood'
          ? areaOf(view.index).title
          : view.heading === 'module'
            ? slide.module
            : slide.title
    document.title = name + ' · Arithmetic Tensor Geometry'
  }, [slide, view.heading, view.index])
  useLayoutEffect(() => {
    const el = root.current,
      fill = el.querySelector('.elapsed')
    const { index, phase } = position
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
      const state = atTime(index, Math.max(0, (hidden ?? now) - start), phase)
      if (state.phase === 'advance') {
        go(...state.next)
        return
      }
      time.current.progress = state.progress
      time.current.blend = state.blend
      const progress = index + (phase === 'slide' ? state.progress : phase === 'exit' ? 1 : 0)
      fill.style.transform = 'scaleX(' + progress / slides.length + ')'
      if (phase !== 'slide') {
        const styles = cameraStyles(graph, state)
        for (const [property, value] of Object.entries(styles)) el.style.setProperty(property, value)
        time.current.labels = styles['--labels']
      } else time.current.labels = 1
      const key = [state.focus, state.branch].join('/')
      if (last !== key) {
        show(state)
        last = key
      }
      if (phase !== 'explore') raf = requestAnimationFrame(tick)
    }
    document.addEventListener('visibilitychange', visibility)
    tick(performance.now())
    return () => {
      cancelAnimationFrame(raf)
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [position, graph, go])

  function explore() {
    resume.current = position
    go(view.index, !map ? 'unfold' : view.heading === 'hood' ? 'back' : 'explore')
  }
  function toggleMap() {
    if (inspect) {
      const page = resume.current
      go(page?.index ?? view.index, page?.phase ?? 'slide')
    } else explore()
  }
  useEffect(() => {
    function onKey(e) {
      if (e.altKey || e.metaKey || e.ctrlKey || e.target.matches('textarea,[contenteditable]')) return
      const key = e.key.toLowerCase()
      if (!['arrowright', 'arrowleft', ' ', '/', 'm', 'escape'].includes(key)) return
      e.preventDefault()
      if (e.repeat) return
      if (key === 'm' || (key === 'escape' && map)) toggleMap()
      else if (key === '/') {
        if (canVote && available) split()
      } else if (key === 'arrowleft' || e.shiftKey) {
        if (view.heading === 'hood') explore()
        else if (view.phase === 'module') go(areaOf(view.index).start, 'hood')
        else if (view.phase === 'atlas') go(view.index - 1)
        else go(view.index - (view.phase === 'exit' || inspect ? 0 : 1))
      } else if (inspect) go(view.index)
      else go(...nextPage(view.index, view.phase))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
  return (
    <main className={'deck' + (map ? ' overview-mode' : '')} ref={root}>
      {map && <Curriculum view={view} explore={explore} graph={graph} go={go} />}
      <div className="stage" aria-hidden={map} inert={map}>
        <Scene slide={model} focus={view.focus} time={time} playing={view.heading !== 'atlas'} />
        <div className="lesson-overlay">
          <Explanation key={model.id} slide={model} focus={view.focus} />
        </div>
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
        {canVote && (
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
