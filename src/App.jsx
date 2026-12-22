import Deck from './slides/Deck'
import { useEffect, useState, Suspense, lazy } from 'react'
import {
  Presentation,
  Search,
  Bookmark,
  Moon,
  Sun,
  BookOpen,
  Download,
  ChevronDown,
  ArrowUpRight,
  ChevronRight,
} from 'lucide-react'
import Figure from './Figure'
import { volumes, href, locationPage, pageLabel } from './library'
import Panel from './Panel'

const Reader = lazy(() => import('./Reader'))

function stored(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem('atg-' + key)) ?? fallback
  } catch {
    return fallback
  }
}

function Volume({ book }) {
  return (
    <article>
      <div className="volume-head">
        <span className="eyebrow">Volume {book.roman}</span>
        <span>
          {book.chapters.length} chapters <b>·</b> {book.count} pages
        </span>
      </div>
      <h2>
        <a href={href(book.index, 1)}>{book.title}</a>
      </h2>
      <div className="chapters">
        {book.chapters.map(({ title, page }, i) => (
          <a className="chapter" href={href(book.index, page)} key={title}>
            <span className="number">{String(i + 1).padStart(2, '0')}</span>
            <span>{title.replace(/^Chapter \d+\. /, '')}</span>
            <small>p. {pageLabel(book.index, page)}</small>
            <ChevronRight size={16} />
          </a>
        ))}
      </div>
      <a className="full" href={href(book.index, 3)}>
        Full contents <ArrowUpRight size={16} />
      </a>
    </article>
  )
}

function Home({ dark, open }) {
  const saved = stored('last', null)
  const last = saved?.volume === 0 && saved.page === 6 ? null : saved
  return (
    <main className="wrap">
      <section className="hero">
        <div className="intro">
          <div className="eyebrow edition">
            Revised edition <b>·</b> December 2026
          </div>
          <h1>
            Arithmetic
            <br />
            Tensor Geometry
          </h1>
          <div className="byline">
            GPT-6.3 Astra <b>·</b> 2 volumes <b>·</b> {volumes.reduce((acc, b) => acc + b.count, 0)}{' '}
            pages
          </div>
          <div className="actions">
            <a className="btn primary" href={last ? href(last.volume, last.page) : href(0, 6)}>
              <BookOpen size={18} />
              {last ? 'Resume reading' : 'Start reading'}
            </a>
            <button className="btn" onClick={() => open('Downloads')}>
              <Download size={17} />
              Download
              <ChevronDown size={15} />
            </button>
          </div>
        </div>
        <Figure dark={dark} />
      </section>
      <section className="volumes" aria-label="Volumes">
        {volumes.map((book) => (
          <Volume key={book.roman} book={book} />
        ))}
      </section>
    </main>
  )
}

function LibraryApp() {
  const [dark, setDark] = useState(() => stored('dark', false))
  const [route, setRoute] = useState(locationPage)
  const [panel, open] = useState(null)
  const [marks, save] = useState(() => stored('bookmarks', []))
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('atg-dark', JSON.stringify(dark))
  }, [dark])
  useEffect(() => {
    function change() {
      setRoute(locationPage())
      open(null)
      window.scrollTo(0, 0)
    }
    function key(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        open('Search')
      }
    }
    window.addEventListener('hashchange', change)
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('hashchange', change)
      window.removeEventListener('keydown', key)
    }
  }, [])
  useEffect(() => {
    if (route) localStorage.setItem('atg-last', JSON.stringify(route))
  }, [route])
  const marked = ({ volume, page }) => marks.some((m) => m.volume === volume && m.page === page)
  function toggle(pos) {
    const next = marked(pos)
      ? marks.filter((m) => m.volume !== pos.volume || m.page !== pos.page)
      : [pos, ...marks]
    save(next)
    localStorage.setItem('atg-bookmarks', JSON.stringify(next))
  }
  return (
    <>
      <header>
        <nav className="wrap">
          <a className="brand" href="#/library" aria-label="Book library">
            <img src={import.meta.env.BASE_URL + 'mark.svg'} alt="" />
            ATG
          </a>
          <a
            className="back-slides"
            href={'#/slides/' + (sessionStorage.getItem('atg-slide') || '')}
            aria-label="Return to slides"
          >
            <Presentation size={18} />
            <span>Slides</span>
          </a>
          <button onClick={() => open('Search')} aria-label="Search">
            <Search />
            <span>Search</span>
            <kbd>⌘ K</kbd>
          </button>
          <button onClick={() => open('Bookmarks')} aria-label="Bookmarks">
            <Bookmark />
            <span>Bookmarks</span>
          </button>
          <i />
          <button
            className="icon"
            aria-label={dark ? 'Light mode' : 'Dark mode'}
            onClick={() => setDark(!dark)}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
        </nav>
      </header>
      {route ? (
        <Suspense fallback={<div className="loading">Opening book…</div>}>
          <Reader {...route} open={open} marked={marked(route)} toggle={() => toggle(route)} />
        </Suspense>
      ) : (
        <Home dark={dark} open={open} />
      )}
      {panel && (
        <Panel type={panel} route={route} marks={marks} toggle={toggle} close={() => open(null)} />
      )}
    </>
  )
}

export default function App() {
  const [hash, setHash] = useState(location.hash)
  useEffect(() => {
    const onHash = () => setHash(location.hash)
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  return hash.startsWith('#/library') || hash.startsWith('#/volume/') ? <LibraryApp /> : <Deck />
}
