import { useLayoutEffect, useRef } from 'react'
import katex from 'katex'
import { cue } from './cues'
import { colors } from './colors'

export default function Explanation({ slide, focus }) {
  const equation = useRef(null)
  const { caption, math } = cue(slide, focus, colors[focus])
  useLayoutEffect(() => {
    const box = equation.current
    const fit = () => {
      const width = box.firstElementChild.offsetWidth
      const scale = Math.min(1, box.clientWidth / Math.max(1, width))
      box.style.setProperty('--fit', scale)
    }
    const observer = new ResizeObserver(fit)
    observer.observe(box)
    observer.observe(box.firstElementChild)
    fit()
    return () => observer.disconnect()
  }, [math])
  return (
    <div className={'lesson ' + (slide.title.length > 20 ? 'long' : '')}>
      <h1>{slide.title}</h1>
      <div className="equation" ref={equation}>
        <span
          dangerouslySetInnerHTML={{ __html: katex.renderToString(math, { throwOnError: false }) }}
        />
      </div>
      <p key={focus}>{caption}</p>
    </div>
  )
}
