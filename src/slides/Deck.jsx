import { useState, useEffect, useLayoutEffect, useRef, useMemo, useCallback } from 'react'
import { Check, Split } from 'lucide-react'
import { slides } from './catalog'
import { layout } from './curriculum'
import { atTime, SLIDE_MS, wrap, boundary } from './tour'
import Scene from './Scene'
import Explanation from './Explanation'
import Curriculum from './Map'
import './deck.css'

function readHash() {
  return Math.max(
    0,
    slides.findIndex((s) => s.id === location.hash.split('/')[2]),
  )
}

const browserFlags = import.meta.env.MODE === 'pages'
const storageKey = 'atg-split-flags'

function storedFlags() {
  return new Set(JSON.parse(localStorage.getItem(storageKey) || '[]'))
}

function useFlags() {
  const [flags, update] = useState(new Set())
  const [error, notify] = useState('')
  const [busy, setBusy] = useState(false)
  const pending = useRef(false)
  useEffect(() => {
    if (browserFlags) {
      const refresh = () => {
        try {
          update(storedFlags())
        } catch {
          notify('Browser storage unavailable')
        }
      }
      refresh()
      window.addEventListener('storage', refresh)
      return () => window.removeEventListener('storage', refresh)
    }
    const load = () =>
      fetch('/api/splits')
        .then((r) => r.json())
        .then((rows) => {
          if (!pending.current) update(new Set(rows.map((r) => r.concept_id)))
        })
        .catch(() => notify('Split history unavailable'))
    load()
    window.addEventListener('focus', load)
    return () => window.removeEventListener('focus', load)
  }, [])
  useEffect(() => {
    if (!error) return
    const timer = setTimeout(() => notify(''), 3000)
    return () => clearTimeout(timer)
  }, [error])
  async function split(id, remove = false) {
    if (pending.current || (!remove && flags.has(id))) return
    pending.current = true
    setBusy(true)
    try {
      const next = browserFlags ? storedFlags() : new Set(flags)
      if (remove) next.delete(id)
      else next.add(id)
      if (browserFlags) {
        localStorage.setItem(storageKey, JSON.stringify([...next]))
      } else {
        const r = await fetch('/api/splits/' + id, { method: remove ? 'DELETE' : 'PUT' })
        if (!r.ok || (await r.json()).flagged !== !remove) throw Error()
      }
      update(next)
    } catch {
      notify('Could not save the split flag. Please try again.')
    } finally {
      pending.current = false
      setBusy(false)
    }
  }
  return { flags, split, error, busy }
}

function columns() {
  const ratio = innerWidth / innerHeight
  return ratio > 1.3 ? 4 : ratio > 0.76 ? 3 : 2
}
export default function Deck() {
  const [position, setPosition] = useState(() => ({ index: readHash(), start: performance.now() }))
  const [view, show] = useState({ index: position.index, map: false, focus: 0 })
  const [count, setCount] = useState(columns)
  const graph = useMemo(() => layout(count), [count])
  const root = useRef(null)
  const time = useRef(0)
  const { flags, split, error, busy } = useFlags()
  const slide = slides[view.index]
  const flagged = flags.has(slide.id)
  const go = useCallback((i) => {
    const n = wrap(i)
    history.replaceState(null, '', '#/slides/' + slides[n].id)
    setPosition({ index: n, start: performance.now() })
    time.current = 0
    show({ index: n, map: false, focus: 0 })
  }, [])
  useEffect(() => {
    const resize = () => setCount(columns())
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
      const key = [state.phase, state.index, focus].join('-')
      if (last !== key) {
        show({ index: state.index, map, focus })
        last = key
      }
      time.current = map ? (state.entering ? 0 : 1) : state.progress
      const progress = map ? index + 1 : index + state.progress
      fill.style.transform = 'scaleX(' + progress / slides.length + ')'
      if (map) {
        // Move the camera from the full scene into the station's position on the map.
        const node = graph.nodes[state.index]
        const dx = (node.x / graph.width - 0.5) * 94
        const dy = (node.y / graph.height) * 84 - 47
        const d = state.distance
        const zoom = Math.pow(7, 1 - d)
        stage.style.transform =
          'translate(' + dx * d + '%,' + dy * d + '%) scale(' + Math.pow(0.064, d) + ')'
        stage.style.opacity = Math.max(0, 1 - d * 1.65)
        el.style.setProperty(
          '--camera',
          'translate(' + dx * (d - zoom) + '%,' + dy * (d - zoom) + '%) scale(' + zoom + ')',
        )
        el.style.setProperty('--map-opacity', Math.min(1, d * 2.5))
      } else if (stage.style.transform) {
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
  }, [position, graph, go])
  useEffect(() => {
    function onKey(e) {
      if (e.altKey || e.metaKey || e.ctrlKey || e.target.matches('textarea,[contenteditable]')) return
      if (!['ArrowRight', 'ArrowLeft', ' ', '/'].includes(e.key) && e.code !== 'Space') return
      e.preventDefault()
      if (e.repeat) return
      if (e.key === '/') split(slide.id)
      else if (e.key === 'ArrowLeft' || e.shiftKey) go(position.index - (view.map ? 0 : 1))
      else if (view.map || !boundary(position.index)) go(position.index + 1)
      else setPosition({ index: position.index, start: performance.now() - SLIDE_MS })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
  return (
    <main className="deck" ref={root}>
      {view.map && <Curriculum graph={graph} index={view.index} go={go} />}
      <div className="stage" aria-hidden={view.map} inert={view.map}>
        <Scene slide={slide} focus={view.focus} time={time} playing={!view.map} />
        <Explanation key={slide.id} slide={slide} focus={view.focus} />
      </div>
      <div className="deck-bottom">
        <div className="timeline">
          <strong>{String(view.index + 1).padStart(2, '0')}</strong>
          <div className="track">
            <div className="elapsed" />
            {slides.map(
              (s, i) =>
                i > 0 &&
                s.chapter !== slides[i - 1].chapter && (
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
        <button
          disabled={busy}
          className={'split ' + (flagged ? 'saved' : '')}
          aria-pressed={flagged}
          title={
            flagged
              ? 'Undo split flag'
              : browserFlags
                ? 'Flag this concept for splitting in this browser (/)'
                : 'Flag this concept for splitting (/)'
          }
          onClick={() => split(slide.id, flagged)}
        >
          {flagged ? <Check size={17} /> : <Split size={17} />}
          {flagged ? 'Flagged' : 'Split concept'}
        </button>
      </div>
      {error && (
        <div className="notice" role="status">
          {error}
        </div>
      )}
    </main>
  )
}
