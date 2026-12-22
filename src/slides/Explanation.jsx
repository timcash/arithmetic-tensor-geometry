import { useLayoutEffect, useRef } from 'react'
import katex from 'katex'
import { cue } from './cues'
import { examples, substitution } from './examples.js'
import { colors } from './colors'

export function Equation({ slide, focus }) {
  const equation = useRef(null)
  const { math } = cue(slide, focus, colors[focus])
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
    <div className="equation" ref={equation}>
      <span dangerouslySetInnerHTML={{ __html: katex.renderToString(math, { throwOnError: false }) }} />
    </div>
  )
}

export default function Explanation({ slide, focus }) {
  const calculation = substitution(slide.id, colors[2])
  const { caption } = cue(slide, focus, colors[focus])
  return (
    <div className={'lesson ' + (slide.title.length > 20 ? 'long' : '')}>
      <h1>{slide.title}</h1>
      <Equation slide={slide} focus={focus} />
      <p key={focus}>{caption}</p>
      {focus === 2 && calculation && (
        <div
          className="substitution"
          style={{ animationDelay: examples.get(slide.id)?.operation ? '1.76s' : '0s' }}
        >
          <span>e.g.</span>
          <span
            dangerouslySetInnerHTML={{
              __html: katex.renderToString(calculation, { throwOnError: false }),
            }}
          />
        </div>
      )}
    </div>
  )
}
