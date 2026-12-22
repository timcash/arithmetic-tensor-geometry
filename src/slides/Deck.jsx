import { useState, useEffect, useRef } from 'react'
import {
  BookOpen,
  Maximize,
  Minimize,
  ArrowLeft,
  ArrowRight,
  Split,
  Pause,
  Play,
  Check,
  ChevronDown,
  X,
  Search,
  Library,
  Flag,
} from 'lucide-react'
import { href } from '../library'
import { slides } from './catalog'
import Scene from './Scene'
import './deck.css'

function Index({ current, go, flags, close }) {
  const [query, search] = useState('')
  const [only, filter] = useState(false)
  const ref = useRef()
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    dialog.querySelector('[aria-current=true]')?.scrollIntoView({ block: 'center' })
    return () => dialog.close()
  }, [])
  const rows = slides.filter(
    (s) =>
      (!only || flags.has(s.id)) &&
      [s.title, s.chapter, s.section, s.caption].join(' ').toLowerCase().includes(query.toLowerCase()),
  )
  return (
    <dialog
      className="concept-index"
      aria-label="Concepts"
      ref={ref}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
      onCancel={close}
    >
      <section>
        <div className="panel-title">
          <h3>Concepts</h3>
          <button className="icon" onClick={close} aria-label="Close">
            <X size={21} />
          </button>
        </div>
        <div className="filter">
          <label className="field">
            <Search size={17} />
            <input
              type="search"
              placeholder="Find a concept"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          </label>
          <button className="flag-filter" aria-pressed={only} onClick={() => filter(!only)}>
            <Flag size={15} />
            Flagged ({flags.size})
          </button>
        </div>
        <div className="choices">
          {rows.map((s, i) => (
            <div key={s.id}>
              {rows[i - 1]?.chapter !== s.chapter && (
                <h4>
                  Vol. {s.roman} · {s.chapter}
                </h4>
              )}
              <button
                aria-current={current === s}
                onClick={() => {
                  go(slides.indexOf(s))
                  close()
                }}
              >
                <small>§{s.section}</small>
                {s.title}
                {flags.has(s.id) && <Flag size={14} />}
              </button>
            </div>
          ))}
          {!rows.length && (
            <p>
              {only && !flags.size
                ? 'Press / on a slide to flag it for splitting.'
                : 'No matching concepts.'}
            </p>
          )}
        </div>
        <a href="#/library" className="library-link">
          <Library size={17} />
          Open book library
        </a>
      </section>
    </dialog>
  )
}
function readHash() {
  const id = location.hash.split('/')[2]
  return Math.max(
    0,
    slides.findIndex((s) => s.id === id),
  )
}
export default function Deck() {
  const [currentId, show] = useState(() => slides[readHash()].id)
  const index = Math.max(
    0,
    slides.findIndex((s) => s.id === currentId),
  )
  const [playing, play] = useState(true)
  const [full, setFull] = useState(!!document.fullscreenElement)
  const [menu, setMenu] = useState(false)
  const [flags, update] = useState(new Set())
  const [message, notify] = useState('')
  const [busy, setBusy] = useState(false)
  const pending = useRef(false)
  const slide = slides[index] || slides[0]
  const flagged = flags.has(slide.id)
  useEffect(() => {
    sessionStorage.setItem('atg-slide', slide.id)
    document.title = slide.title + ' · Arithmetic Tensor Geometry'
    return () => {
      document.title = 'Arithmetic Tensor Geometry'
    }
  }, [slide.id, slide.title])
  function go(i) {
    const n = (i + slides.length) % slides.length
    history.replaceState(null, '', '#/slides/' + slides[n].id)
    show(slides[n].id)
  }
  useEffect(() => {
    const sync = () => setFull(!!document.fullscreenElement)
    const change = () => show(slides[readHash()].id)
    const load = () =>
      fetch('/api/splits')
        .then((r) => r.json())
        .then((rows) => {
          if (!pending.current) update(new Set(rows.map((r) => r.concept_id)))
        })
        .catch(() => notify('Split history unavailable. Check the local server.'))
    load()
    window.addEventListener('focus', load)
    document.addEventListener('fullscreenchange', sync)
    window.addEventListener('hashchange', change)
    return () => {
      document.removeEventListener('fullscreenchange', sync)
      window.removeEventListener('hashchange', change)
      window.removeEventListener('focus', load)
    }
  }, [])
  useEffect(() => {
    if (!message) return
    const timer = setTimeout(() => notify(''), 3000)
    return () => clearTimeout(timer)
  }, [message])
  async function split(remove = false) {
    if (pending.current) return
    if (flagged && !remove) {
      notify('Already flagged for splitting')
      return
    }
    pending.current = true
    setBusy(true)
    try {
      const r = await fetch('/api/splits/' + slide.id, { method: remove ? 'DELETE' : 'PUT' })
      if (!r.ok || (await r.json()).flagged !== !remove) throw Error()
      update((current) => {
        const next = new Set(current)
        if (remove) next.delete(slide.id)
        else next.add(slide.id)
        return next
      })
      notify(remove ? 'Split flag removed' : 'Flagged for splitting · ' + slide.title)
    } catch {
      notify('Could not save. Check the local server and try again.')
    } finally {
      pending.current = false
      setBusy(false)
    }
  }
  useEffect(() => {
    function onKey(e) {
      if (
        menu ||
        e.altKey ||
        e.metaKey ||
        e.ctrlKey ||
        e.target.matches('input,textarea,[contenteditable]')
      )
        return
      if (
        e.code === 'Space' ||
        e.key === ' ' ||
        e.key === 'ArrowRight' ||
        e.key === 'ArrowLeft' ||
        e.key === '/'
      ) {
        e.preventDefault()
        if (e.repeat) return
        if (e.key === '/') split()
        else go(index + (e.key === 'ArrowLeft' || e.shiftKey ? -1 : 1))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
  async function fullscreen() {
    try {
      if (full) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      notify('Full screen is unavailable in this browser.')
    }
  }
  return (
    <main className="deck">
      <Scene slide={slide} playing={playing && !menu} />
      <div className="hud">
        <a href="#/library" title="Book library" aria-label="Book library" className="atg">
          <img src="/mark.svg" alt="" />
          ATG
        </a>
        <button className="picker" onClick={() => setMenu(true)} aria-label="Browse concepts">
          <span>Volume {slide.roman}</span>
          <span className="slash">/</span>
          <span className="chapter-name">{slide.chapter}</span>
          <ChevronDown size={15} />
        </button>
        <div className="tools">
          <a
            href={href(slide.volume, slide.page)}
            className="round"
            aria-label="Read source section"
            title={'Open Volume ' + slide.roman + ' §' + slide.section}
          >
            <BookOpen />
          </a>
          <button
            className="round"
            title={playing ? 'Pause animation' : 'Play animation'}
            aria-label={playing ? 'Pause animation' : 'Play animation'}
            onClick={() => play(!playing)}
          >
            {playing ? <Pause /> : <Play />}
          </button>
          <button
            className="round"
            title={full ? 'Exit full screen' : 'Enter full screen'}
            aria-label={full ? 'Exit full screen' : 'Enter full screen'}
            onClick={fullscreen}
          >
            {full ? <Minimize /> : <Maximize />}
          </button>
        </div>
      </div>
      <div
        className={'lesson ' + (slide.title.length > 20 ? 'long' : '')}
        aria-live="polite"
        key={slide.id}
      >
        <h1>{slide.title}</h1>
        <p>{slide.caption}</p>
      </div>
      <div className="deck-bottom">
        <div className="advance">
          <button
            className="round"
            aria-label="Previous concept"
            title="Previous (←)"
            onClick={() => go(index - 1)}
          >
            <ArrowLeft />
          </button>
          <button
            className="round next"
            aria-label="Next concept"
            title="Next (Space)"
            onClick={() => go(index + 1)}
          >
            <ArrowRight />
          </button>
          <span className="shortcut">
            <kbd>Space</kbd> to advance
          </span>
        </div>
        <button className="position" onClick={() => setMenu(true)} aria-label="Concept index">
          <strong>{String(index + 1).padStart(2, '0')}</strong>
          <span className="track">
            <i style={{ width: ((index + 1) / slides.length) * 100 + '%' }} />
          </span>
          {slides.length}
        </button>
        <button
          disabled={busy}
          className={'split ' + (flagged ? 'saved' : '')}
          aria-pressed={flagged}
          title={flagged ? 'Remove split flag' : 'Flag this concept for smaller steps (/)'}
          onClick={() => split(flagged)}
        >
          {flagged ? <Check size={18} /> : <Split size={18} />}
          {flagged ? (
            'Flagged'
          ) : (
            <>
              Split<span> concept</span>
            </>
          )}
          <kbd>{flagged ? 'Undo' : '/'}</kbd>
        </button>
      </div>
      {message && (
        <div className="notice" role="status">
          {message}
        </div>
      )}
      {menu && <Index current={slide} flags={flags} go={go} close={() => setMenu(false)} />}
    </main>
  )
}
