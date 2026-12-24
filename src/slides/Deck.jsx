import { useState, useEffect, useLayoutEffect, useRef, useMemo, useCallback } from 'react'
import {
  Check,
  Split,
  Map as MapIcon,
  Minus,
  Plus,
  Maximize,
  Repeat2,
  X,
  ArrowLeft,
  Play,
} from 'lucide-react'
import { slides, neighborhoods, modules } from './groups'
import { layout, cameraStyles } from './curriculum'
import { atTime, wrap, areaOf, nextPage, moduleOf, moduleStep } from './tour'
import { attachMap } from './mapNavigation'
import Scene from './Scene'
import Explanation from './Explanation'
import Curriculum from './Map'
import { useVotes } from './votes'
import './deck.css'

function readHash() {
  const [, type, id, lesson] = location.hash.split('/')
  const slide = slides.findIndex((s) => s.id === id)
  if (type === 'slides' && slide >= 0) return [slide, 'slide']
  const area = neighborhoods.find((a) => a.key === id)
  if (type === 'explore') return [area?.start ?? 0, 'explore']
  if (type === 'areas' && area) return [area.start, 'hood']
  const mod = modules.find((m) => m.key === id)
  if (type === 'modules' && mod) {
    const i = mod.indices.find((n) => slides[n].id === lesson)
    return [i ?? mod.indices[0], i == null ? 'module' : 'slide', true]
  }
  return [area?.start ?? 0, 'atlas']
}
function link(index, phase, loop) {
  const s = slides[index]
  if (loop) return 'modules/' + s.moduleKey + (phase === 'slide' ? '/' + s.id : '')
  if (phase === 'hood' || phase === 'browse') return 'areas/' + s.area
  if (phase === 'atlas') return 'map/' + s.area
  return 'slides/' + s.id
}
const rates = [1, 1.5, 2, 0.5]
const screenSize = () => [innerWidth * 0.92, innerHeight * 0.82]
const startPage = (i, phase = 'slide', loop = false) => ({ index: wrap(i), phase, loop, elapsed: 0 })
export default function Deck() {
  const [position, setPosition] = useState(() => startPage(...readHash()))
  const [view, show] = useState(() => atTime(position.index, 0, position.phase))
  const [speed, setSpeed] = useState(1)
  const [size, resizeMap] = useState(screenSize)
  const graph = useMemo(() => layout(...size), [size])
  const root = useRef(null)
  const time = useRef({ progress: 0, blend: 1, labels: 1, elapsed: 0 })
  const resume = useRef(null)
  const navigation = useRef(null)
  const slide = slides[view.index]
  const model = slides[view.model ?? view.index]
  const map = view.phase !== 'slide'
  const inspect = ['explore', 'back', 'unfold'].includes(view.phase)
  const level = ['atlas', 'hood', 'module'].includes(view.heading) ? view.heading : null
  const canVote = !map || level === 'module'
  const { voted, split, notice, busy, available } = useVotes(slide)
  const loop = position.loop
  const range = loop ? moduleOf(view.index).indices : null
  const first = range?.[0] ?? 0
  const count = range?.length ?? slides.length
  const go = useCallback((i, phase = 'slide', repeat = false, elapsed = 0) => {
    const page = startPage(i, phase, repeat)
    if (['slide', 'module', 'hood', 'atlas', 'enter', 'bridge'].includes(phase)) resume.current = null
    if (!['explore', 'back', 'enter', 'exit', 'unfold'].includes(phase)) {
      history.replaceState(null, '', '#/' + link(page.index, phase, repeat))
    }
    setPosition({ ...page, elapsed })
  }, [])
  useEffect(() => {
    const resize = () => resizeMap(screenSize())
    const change = () => {
      setSpeed(1)
      go(...readHash())
    }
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
      level === 'atlas'
        ? 'Curriculum map'
        : level === 'hood'
          ? areaOf(view.index).title
          : level === 'module'
            ? slide.module
            : slide.title
    document.title = name + ' · Arithmetic Tensor Geometry'
  }, [slide, level, view.index])

  // A page owns its elapsed time. Speed and resize changes preserve that
  // time, and document visibility changes discard time spent in other tabs.
  useLayoutEffect(() => {
    const el = root.current,
      fill = el.querySelector('.elapsed')
    const { index, phase } = position
    const clock = time.current
    if (clock.page !== position) {
      clock.page = position
      clock.elapsed = position.elapsed
    }
    const indices = loop ? moduleOf(index).indices : null
    let raf,
      last,
      previous = performance.now()
    function visibility() {
      previous = performance.now()
    }
    function tick(now) {
      if (!document.hidden) clock.elapsed += Math.max(0, now - previous) * speed
      previous = now
      const state = atTime(index, clock.elapsed, phase, loop)
      if (state.phase === 'advance') {
        go(...state.next, loop)
        return
      }
      clock.progress = state.progress
      clock.blend = state.blend
      const progress =
        index - (indices?.[0] ?? 0) + (phase === 'slide' ? state.progress : phase === 'exit' ? 1 : 0)
      fill.style.transform = 'scaleX(' + progress / (indices?.length ?? slides.length) + ')'
      if (phase !== 'slide') {
        const styles = cameraStyles(graph, state)
        for (const [property, value] of Object.entries(styles)) el.style.setProperty(property, value)
        clock.labels = styles['--labels']
      } else clock.labels = 1
      const key = [state.focus, state.branch, state.result].join('/')
      if (last !== key) {
        show(state)
        last = key
      }
      if (phase !== 'explore') raf = requestAnimationFrame(tick)
    }
    document.addEventListener('visibilitychange', visibility)
    tick(previous)
    return () => {
      cancelAnimationFrame(raf)
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [position, graph, go, speed, loop])

  // A drag or pinch takes ownership of the map, including an automatic
  // overview. Keep the gesture alive while changing to the browsing clock.
  useLayoutEffect(() => {
    if (level !== 'atlas' && level !== 'hood') return
    const controller = attachMap(root.current.querySelector('.map-world'), level, () => {
      const { page, elapsed } = time.current
      const phase = { atlas: 'explore', hood: 'browse' }[page.phase]
      if (phase) setPosition({ ...page, phase, elapsed })
    })
    navigation.current = controller
    return () => {
      controller.dispose()
      navigation.current = null
    }
  }, [level, graph])

  function pick(index, phase) {
    if (phase === 'browse') {
      go(index, phase)
    } else {
      setSpeed(1)
      go(index, phase, true)
    }
  }
  function toggleMap() {
    if (inspect) {
      const page = resume.current
      if (page) go(page.index, page.phase, page.loop, page.elapsed)
      else go(areaOf(view.index).start, 'hood')
    } else if (level === 'hood') {
      go(view.index, 'back')
    } else {
      resume.current = { ...position, elapsed: time.current.elapsed }
      go(view.index, map ? 'explore' : 'unfold')
    }
  }
  function advance() {
    if (inspect) go(areaOf(view.index).start, 'hood')
    else if (view.phase === 'browse') pick(view.model, 'module')
    else go(...nextPage(view.index, view.phase, loop), loop)
  }
  useEffect(() => {
    function onKey(e) {
      if (e.altKey || e.metaKey || e.ctrlKey || e.target.matches('textarea,[contenteditable]')) return
      const key = e.key.toLowerCase()
      if (navigation.current && ['+', '=', '-', '0', 'home'].includes(key)) {
        e.preventDefault()
        navigation.current.zoom(key === 'home' || key === '0' ? 0 : key === '-' ? 1 / 1.4 : 1.4)
        return
      }
      if (!['arrowright', 'arrowleft', ' ', '/', 'm', 'escape'].includes(key)) return
      e.preventDefault()
      if (e.repeat) return
      if (key === 'escape' && loop) go(areaOf(view.index).start, 'browse')
      else if (key === 'm' || (key === 'escape' && map)) toggleMap()
      else if (key === '/') {
        if (canVote && available) split()
      } else if (key === 'arrowleft' || e.shiftKey) {
        if (loop) go(moduleStep(view.index, -1), 'slide', true)
        else if (level === 'hood' || inspect) toggleMap()
        else if (view.phase === 'module') go(areaOf(view.index).start, 'hood')
        else go(view.index - (view.phase === 'exit' ? 0 : 1))
      } else if (key !== 'escape') advance()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
  const mapTitle = inspect
    ? 'Resume tour'
    : level === 'hood'
      ? 'Back to curriculum map'
      : 'Explore curriculum map'
  const Toggle = inspect ? Play : level === 'hood' ? ArrowLeft : MapIcon
  return (
    <main className={'deck' + (map ? ' overview-mode' : '')} ref={root}>
      {map && <Curriculum view={view} pick={pick} graph={graph} />}
      <div className="stage" aria-hidden={map} inert={map}>
        <Scene slide={model} focus={view.focus} time={time} playing={level !== 'atlas'} />
        <div className="lesson-overlay">
          <Explanation key={model.id} slide={model} focus={view.focus} result={view.result} />
        </div>
      </div>
      <div className="deck-bottom">
        {loop && (
          <button
            className="loop-status"
            aria-label={'Exit loop for ' + slide.module}
            title="Continue the full tour"
            onClick={() =>
              go(view.index, 'slide', false, view.phase === 'slide' ? time.current.elapsed : 0)
            }
          >
            <Repeat2 size={16} />
            <span>{slide.module}</span>
            <X size={14} />
          </button>
        )}
        <div className="timeline">
          <button
            className="map-toggle"
            aria-label={mapTitle}
            title={mapTitle + ' (M)'}
            onClick={toggleMap}
          >
            <Toggle size={16} />
            {String(view.index - first + 1).padStart(2, '0')}
          </button>
          <div className="track">
            <div className="elapsed" />
            {!loop &&
              slides.map(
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
              max={count}
              value={view.index - first + 1}
              onChange={(e) => go(first + Number(e.target.value) - 1, 'slide', loop)}
            />
          </div>
          <span>{count}</span>
        </div>
        {level && level !== 'module' && (
          <div className="map-controls" role="group" aria-label="Map controls">
            <button
              title="Zoom out (−)"
              aria-label="Zoom out"
              onClick={() => navigation.current?.zoom(1 / 1.4)}
            >
              <Minus size={17} />
            </button>
            <button title="Fit map (0)" aria-label="Fit map" onClick={() => navigation.current?.zoom(0)}>
              <Maximize size={16} />
            </button>
            <button
              title="Zoom in (+)"
              aria-label="Zoom in"
              onClick={() => navigation.current?.zoom(1.4)}
            >
              <Plus size={17} />
            </button>
          </div>
        )}
        {canVote && (
          <button
            className="speed"
            aria-label={'Playback speed ' + speed + '×'}
            title="Change playback speed"
            onClick={() => setSpeed(rates[(rates.indexOf(speed) + 1) % rates.length])}
          >
            {speed}×
          </button>
        )}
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
