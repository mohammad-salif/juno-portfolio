import { useEffect, useRef } from 'react'
import { fitCanvas, reduced, useVisibleTicker } from '../lib/motion'
import { Blot } from '../components/Doodles'
import { projects } from '../content'

const clock = (f) => {
  const m = Math.round((f * 1439) / 5) * 5
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}
// A toy tide: two high waters a day.
const level = (f) => 0.5 + 0.5 * Math.cos((f - 0.21) * Math.PI * 4)

export default function Tide() {
  const root = useRef(null), canvas = useRef(null), boat = useRef(null), readout = useRef(null)
  const s = useRef({ day: 0.29, now: 0.29, mx: -999, my: -999 }).current
  const p = projects.tide

  useEffect(() => { s.view = fitCanvas(canvas.current); return () => s.view.stop() }, [s])

  useVisibleTicker(root, (time) => {
    const { ctx, w, h } = s.view
    if (!w) return
    s.now += (s.day - s.now) * 0.08
    const t = reduced ? 0 : time
    const tide = level(s.now)
    const base = h * (0.72 - tide * 0.42)
    const wave = (x, k) => {
      const near = Math.exp(-(((x - s.mx) / 110) ** 2))
      const pull = near * Math.max(-70, Math.min(70, s.my - (base + k * 20))) * Math.exp(-k / 7)
      return base + k * (14 + k * 0.9) + Math.sin(x * 0.008 + t * 1.3 + k * 0.45) * (10 + tide * 14) + Math.sin(x * 0.021 - t + k) * 4 + pull
    }
    ctx.clearRect(0, 0, w, h)
    ctx.strokeStyle = '#eeede8'
    for (let k = 0; k < 24; k++) {
      ctx.lineWidth = k ? Math.max(0.6, 2.4 - k * 0.09) : 5
      ctx.beginPath()
      for (let x = -8; x <= w + 8; x += 8) ctx[x < 0 ? 'moveTo' : 'lineTo'](x, wave(x, k))
      ctx.stroke()
    }
    const bx = w * (0.08 + s.now * 0.8)
    const slope = Math.atan2(wave(bx + 20, 0) - wave(bx - 20, 0), 40)
    boat.current.style.transform = `translate(${bx - 40}px, ${wave(bx, 0) - 68}px) rotate(${slope}rad)`
  })

  const point = (e) => {
    const r = canvas.current.getBoundingClientRect()
    s.mx = e.clientX - r.left; s.my = e.clientY - r.top
  }

  return (
    <section ref={root} id="work" className="relative bg-black text-paper">
      <div className="px-5 pt-10 md:px-[9vw]">
        <h2 className="text-[13.5vw] font-black leading-[0.85] tracking-[-0.035em] [font-stretch:80%]">{p.name}</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-12">
          <p className="text-xl font-bold leading-snug md:col-span-3">{p.kind}</p>
          <p className="max-w-[46ch] text-lg leading-relaxed md:col-span-5 md:col-start-6">{p.story}</p>
        </div>
      </div>
      <div className="relative mt-6 h-[78vh] min-h-[440px]">
        <canvas ref={canvas} className="absolute inset-0 h-full w-full touch-pan-y"
          onPointerMove={point} onPointerDown={point} onPointerLeave={() => { s.mx = -999 }} />
        <div ref={boat} className="pointer-events-none absolute left-0 top-0 w-20 origin-bottom"><Blot className="w-full" body="#eeede8" line="#000" /></div>
      </div>
      <label className="mx-5 block pb-16 md:mx-[9vw]">
        <span className="hand mb-2 block text-xl">Drag through the day: <output ref={readout}>07:00</output></span>
        <input type="range" min="0" max="1" step="0.002" defaultValue="0.29" className="scrub w-full"
          onChange={(e) => { s.day = +e.target.value; readout.current.textContent = clock(s.day) }} />
      </label>
    </section>
  )
}
