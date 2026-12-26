import { useLayoutEffect, useRef } from 'react'
import katex from 'katex'
import { cue } from './cues'
import { examples, substitution } from './examples.js'
import { colors } from './colors'

export function Equation({ slide, focus, multi = false, calculation }) {
  const equation = useRef(null)
  const math = calculation || cue(slide, focus, multi ? colors : colors[focus]).math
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

export default function Explanation({ slide, focus, result }) {
  const calculation =
    focus === 2 && (result || !examples.get(slide.id)?.operation) && substitution(slide.id, colors[2])
  const { caption } = cue(slide, focus, colors[focus])
  return (
    <div className={'lesson ' + (slide.title.length > 24 ? 'long' : '')}>
      <h1>{slide.title}</h1>
      <p key={focus}>{caption}</p>
      <Equation calculation={calculation} slide={slide} focus={focus} multi={slide.scene === 'bridge'} />
    </div>
  )
}
