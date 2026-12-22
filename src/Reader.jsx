import { useEffect, useRef, useState } from 'react'
import { Document, Page, pdfjs } from 'react-pdf'
import 'react-pdf/dist/Page/TextLayer.css'
import 'react-pdf/dist/Page/AnnotationLayer.css'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { ChevronRight, ChevronLeft, List, Bookmark, Minus, Plus, Download } from 'lucide-react'
import { chapterAt, href, pageLabel, volumes } from './library'

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl

export default function Reader({ volume, page, open, marked, toggle }) {
  const book = volumes[volume]
  const [zoom, setZoom] = useState(1)
  const [width, setWidth] = useState(600)
  const pane = useRef(null)
  const label = pageLabel(volume, page)
  useEffect(() => {
    const observer = new ResizeObserver(
      ([
        {
          contentRect: { width, height },
        },
      ]) => {
        setWidth(Math.floor(Math.min(width - 20, (height - 32) * 0.7)))
      },
    )
    observer.observe(pane.current)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    pane.current.scrollTop = 0
    function key(e) {
      if (
        e.target.tagName === 'INPUT' ||
        document.querySelector('dialog[open]') ||
        e.altKey ||
        e.metaKey ||
        e.ctrlKey
      )
        return
      if (e.key === 'ArrowLeft' && page > 1) location.hash = href(volume, page - 1)
      if (e.key === 'ArrowRight' && page < book.count) location.hash = href(volume, page + 1)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [page, volume, book])
  function jump(e) {
    e.preventDefault()
    const input = e.currentTarget.elements.page
    const target = book.labels.indexOf(input.value.trim().toLowerCase())
    if (target < 0) {
      input.setCustomValidity('Enter a printed page number, such as vi or 24.')
      input.reportValidity()
    } else {
      input.blur()
      location.hash = href(volume, target + 1)
    }
  }
  const file = book.base + '.pdf'
  const loading = <div className="loading">Opening page…</div>
  const error = (
    <div className="loading">
      Couldn’t render this page. <a href={file + '#page=' + page}>Open the PDF</a>
    </div>
  )
  return (
    <main className="reader">
      <div className="toolbar">
        <button className="toc" onClick={() => open('Contents')} aria-label="Contents">
          <List size={20} />
          <span>Volume {book.roman}</span>
        </button>
        <span className="where">{chapterAt(volume, page)}</span>
        <div className="pager">
          <button
            className="icon"
            aria-label="Previous page"
            disabled={page === 1}
            onClick={() => (location.hash = href(volume, page - 1))}
          >
            <ChevronLeft size={18} />
          </button>
          <form onSubmit={jump}>
            <input
              key={volume + '-' + page}
              name="page"
              aria-label="Page number"
              defaultValue={label}
              onFocus={(e) => e.target.select()}
              onInput={(e) => e.target.setCustomValidity('')}
              onBlur={(e) => {
                e.target.value = label
                e.target.setCustomValidity('')
              }}
            />
            <span> / {book.labels.at(-1)}</span>
          </form>
          <button
            className="icon"
            aria-label="Next page"
            disabled={page === book.count}
            onClick={() => (location.hash = href(volume, page + 1))}
          >
            <ChevronRight size={18} />
          </button>
        </div>
        <button
          className="icon"
          aria-label="Zoom out"
          disabled={zoom <= 1}
          onClick={() => setZoom(zoom - 0.25)}
        >
          <Minus size={17} />
        </button>
        <button className="icon factor" title="Fit page" onClick={() => setZoom(1)}>
          {Math.round(zoom * 100)}%
        </button>
        <button
          className="icon"
          aria-label="Zoom in"
          disabled={zoom >= 3}
          onClick={() => setZoom(zoom + 0.25)}
        >
          <Plus size={17} />
        </button>
        <button
          className="icon save"
          aria-label={marked ? 'Remove bookmark' : 'Bookmark page'}
          onClick={toggle}
        >
          <Bookmark size={18} fill={marked ? 'currentColor' : 'none'} />
        </button>
        <button className="icon download" aria-label="Download" onClick={() => open('Downloads')}>
          <Download size={18} />
        </button>
      </div>
      <div className="pane" ref={pane}>
        <Document
          key={file}
          file={file}
          loading={loading}
          error={error}
          onItemClick={({ pageNumber }) => {
            if (pageNumber) location.hash = href(volume, pageNumber)
          }}
        >
          <Page pageNumber={page} width={Math.max(240, width) * zoom} loading={loading} error={error} />
        </Document>
      </div>
    </main>
  )
}
