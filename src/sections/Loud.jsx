import { useRef } from 'react'
import { reduced, useVisibleTicker } from '../lib/motion'
import { projects } from '../content'

/** Each letter swells with its closeness to the pointer; idle, a voice wave rolls through. */
export default function Loud() {
  const root = useRef(null), stage = useRef(null)
  const mouse = useRef({ x: -1e4, y: -1e4, at: -10, now: 0 })
  const p = projects.loud
  const lines = ['LOUD', 'MOUTH']

  useVisibleTicker(root, (time) => {
    const m = mouse.current
    m.now = time
    if (reduced) return
    const idle = time - m.at > 2.5
    stage.current.querySelectorAll('[data-line]').forEach((line, li) => {
      const chars = [...line.children]
      const box = line.getBoundingClientRect()
      const weights = chars.map((c, i) => {
        if (idle) return 0.35 + 0.65 * Math.max(0, Math.sin(time * 2.6 - i * 0.8 - li * 1.7)) ** 2
        const x = box.left + ((i + 0.5) / chars.length) * box.width
        const y = box.top + box.height / 2
        return 0.12 + Math.exp(-(((m.x - x) / (box.width * 0.2)) ** 2) - ((m.y - y) / (box.height * 1.1)) ** 2) * 1.6
      })
      // Letters share a fixed line width, so one swelling squeezes the others.
      const total = weights.reduce((a, b) => a + b, 0)
      chars.forEach((c, i) => {
        const share = weights[i] / total
        const prev = +c.dataset.share || 1 / chars.length
        const next = prev + (share - prev) * 0.14
        c.dataset.share = next
        c.style.width = `${next * 100}%`
      })
    })
  })

  const point = (e) => Object.assign(mouse.current, { x: e.clientX, y: e.clientY, at: mouse.current.now })

  return (
    <section ref={root} className="relative overflow-hidden bg-white pb-20 text-black">
      <div ref={stage} data-hot onPointerMove={point} onPointerDown={point} className="touch-pan-y select-none px-2 pt-6 md:px-4" aria-label={p.name} role="img">
        {lines.map((word) => (
          <div key={word} data-line aria-hidden="true" className="flex h-[34vw] max-h-[44vh] min-h-[150px] w-full">
            {[...word].map((ch, i) => (
              <span key={i} className="block h-full" style={{ width: `${100 / word.length}%` }}>
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full overflow-visible">
                  <text x="50" y="96" textAnchor="middle" textLength="94" lengthAdjust="spacingAndGlyphs" fontSize="128" fontWeight="900">{ch}</text>
                </svg>
              </span>
            ))}
          </div>
        ))}
      </div>
      <div className="mt-10 grid gap-6 px-5 md:grid-cols-12 md:px-[9vw]">
        <p className="hand text-2xl leading-tight md:col-span-3 md:-rotate-3">Run your pointer along the word. It talks back.</p>
        <div className="md:col-span-6 md:col-start-6">
          <h2 className="text-4xl font-black md:text-6xl">{p.name}</h2>
          <p className="mt-3 text-xl font-bold">{p.kind}</p>
          <p className="mt-3 max-w-[48ch] text-lg leading-relaxed">{p.story}</p>
        </div>
      </div>
    </section>
  )
}
