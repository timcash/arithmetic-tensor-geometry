import { useEffect, useRef, useState } from 'react'
import { X, Search, Bookmark, Download } from 'lucide-react'
import { volumes, chapterAt, href, pageLabel } from './library'

let index
function Find({ close }) {
  const [query, setQuery] = useState('')
  const [pages, setPages] = useState(null)
  const [limit, more] = useState(30)
  useEffect(() => {
    index ??= fetch(import.meta.env.BASE_URL + 'search.json').then((r) => r.json())
    index.then(setPages).catch(() => {
      index = null
      setPages(false)
    })
  }, [])
  const term = query.trim().toLowerCase()
  const results = []
  if (term && pages)
    pages.forEach((book, volume) =>
      book.forEach((text, i) => {
        const pos = text.toLowerCase().indexOf(term)
        if (pos !== -1) results.push({ volume, page: i + 1, text, pos })
      }),
    )
  return (
    <>
      <label className="field">
        <Search size={18} />
        <input
          type="search"
          autoFocus
          aria-label="Search both volumes"
          placeholder="Search both volumes"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            more(30)
          }}
        />
      </label>
      {!term ? (
        <p className="tips">
          Try{' '}
          {['tensor rank', 'mean width', 'modular plane'].map((s) => (
            <button key={s} onClick={() => setQuery(s)}>
              {s}
            </button>
          ))}
        </p>
      ) : !pages ? (
        <p>{pages === false ? 'Couldn’t load the search index. Try reopening search.' : 'Searching…'}</p>
      ) : (
        <>
          <p className="count">
            {results.length} {results.length === 1 ? 'page' : 'pages'} found
          </p>
          {results.slice(0, limit).map(({ volume, page, text, pos }) => (
            <a className="result" key={href(volume, page)} href={href(volume, page)} onClick={close}>
              <small>
                Vol. {volumes[volume].roman} · p. {pageLabel(volume, page)} · {chapterAt(volume, page)}
              </small>
              <p>
                {pos > 48 ? '…' : ''}
                {text.slice(Math.max(0, pos - 48), pos)}
                <mark>{text.slice(pos, pos + term.length)}</mark>
                {text.slice(pos + term.length, pos + term.length + 76)}
                {text.length > pos + term.length + 76 ? '…' : ''}
              </p>
            </a>
          ))}
          {results.length > limit && (
            <button className="btn" onClick={() => more(limit + 30)}>
              Show more
            </button>
          )}
        </>
      )}
    </>
  )
}

function Contents({ route, close }) {
  const [volume, select] = useState(route.volume)
  const book = volumes[volume]
  return (
    <>
      <div className="switch">
        {volumes.map((b) => (
          <button key={b.index} aria-pressed={volume === b.index} onClick={() => select(b.index)}>
            Volume {b.roman}
          </button>
        ))}
      </div>
      {book.toc.map(({ title, page, level }, i) => (
        <a className={'section level' + level} key={i} onClick={close} href={href(volume, page)}>
          {title}
          <small>{pageLabel(volume, page)}</small>
        </a>
      ))}
    </>
  )
}

export default function Panel({ type, route, marks, toggle, close }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    dialog.querySelector('input')?.focus()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={type}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <section>
        <div className="panel-title">
          <h3>{type}</h3>
          <button className="icon" onClick={close} aria-label="Close">
            <X size={21} />
          </button>
        </div>
        <div className="panel-body">
          {type === 'Search' && <Find close={close} />}
          {type === 'Contents' && <Contents route={route} close={close} />}
          {type === 'Bookmarks' &&
            (marks.length ? (
              marks.map((pos) => (
                <div className="mark" key={href(pos.volume, pos.page)}>
                  <a onClick={close} href={href(pos.volume, pos.page)}>
                    <small>
                      Volume {volumes[pos.volume].roman} · p. {pageLabel(pos.volume, pos.page)}
                    </small>
                    {chapterAt(pos.volume, pos.page)}
                  </a>
                  <button className="icon" aria-label="Remove bookmark" onClick={() => toggle(pos)}>
                    <Bookmark fill="currentColor" size={17} />
                  </button>
                </div>
              ))
            ) : (
              <p>Use the bookmark icon in the reader to save pages on this device.</p>
            ))}
          {type === 'Downloads' &&
            volumes.map((book) => (
              <div className="files" key={book.index}>
                <small>Volume {book.roman}</small>
                {book.title}
                <div className="actions">
                  <a className="btn" href={book.base + '.pdf'} download>
                    <Download size={16} />
                    PDF
                  </a>
                  <a className="btn" href={book.base + '.tex'} download>
                    <Download size={16} />
                    LaTeX source
                  </a>
                </div>
              </div>
            ))}
        </div>
      </section>
    </dialog>
  )
}
