import { useEffect, useLayoutEffect, useRef } from 'react'
import { gsap, reduced, fitCanvas, useVisibleTicker } from '../lib/motion'
import { Blot, Arrow } from '../components/Doodles'
import { person } from '../content'
import font from '../data/glyphs.json'

const PAPER = '#eeede8'
const rand = (a, b) => a + Math.random() * (b - a)

/** Lay the letters out in one row (wide) or two (tall screens). */
function layout(w, h) {
  const n = font.glyphs.length
  const rows = w / h < 0.8 ? [font.glyphs.slice(0, Math.ceil(n / 2)), font.glyphs.slice(Math.ceil(n / 2))] : [font.glyphs]
  const gap = 24, lead = rows.length > 1 ? 330 : 0
  const widths = rows.map((r) => r.reduce((s, g) => s + g.width + gap, -gap))
  const scale = Math.min((w * 0.93) / Math.max(...widths), (h * 0.62) / (rows.length * (font.cap + lead)))
  const top = (h - (rows.length * font.cap + (rows.length - 1) * lead) * scale) / 2
  const contours = []
  let perch = null
  rows.forEach((row, ri) => {
    let x = (w - widths[ri] * scale) / 2
    row.forEach((g) => {
      const y = top + ri * (font.cap + lead) * scale
      const own = g.contours.map((pts) => {
        const n = pts.length / 2
        const c = { n, hx: new Float32Array(n), hy: new Float32Array(n), dx: new Float32Array(n), dy: new Float32Array(n), vx: new Float32Array(n), vy: new Float32Array(n), grab: new Float32Array(n) }
        for (let i = 0; i < n; i++) { c.hx[i] = x + pts[i * 2] * scale; c.hy[i] = y + pts[i * 2 + 1] * scale }
        contours.push(c)
        return c
      })
      // Blot sits on top of the last letter.
      const c = own.reduce((a, b) => (b.n > a.n ? b : a))
      let best = 0
      const cx = x + (g.width * scale) / 2
      for (let i = 0; i < c.n; i++) {
        if (Math.abs(c.hx[i] - cx) < 14 * scale && c.hy[i] < y + font.cap * scale * 0.2) best = i
      }
      perch = { c, i: best }
      x += (g.width + gap) * scale
    })
  })
  return { contours, perch, size: font.cap * scale }
}

export default function Hero() {
  const root = useRef(null)
  const canvasRef = useRef(null)
  const blot = useRef(null)
  const sim = useRef({ contours: [], drops: [], splats: [], waves: [], flood: 0, pointer: { x: -999, y: -999, px: -999, py: -999 }, down: null, nextDrip: 1 })

  useEffect(() => {
    const s = sim.current
    s.view = fitCanvas(canvasRef.current, ({ w, h }) => {
      Object.assign(s, layout(w, h))
      s.waves = Array.from({ length: Math.ceil(w / 14) + 2 }, () => ({ y: 0, v: 0 }))
      // Letters arrive stretched from above and settle like poured ink.
      if (!s.poured && !reduced) {
        s.contours.forEach((c) => { for (let i = 0; i < c.n; i++) c.dy[i] = -h * 0.3 - (h - c.hy[i]) * 0.5 })
        s.poured = true
      }
      s.dirty = true
    })
    return () => s.view.stop()
  }, [])

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to(sim.current, {
        flood: 1, ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: '+=110%', pin: true, scrub: reduced ? true : 0.6 },
      })
      gsap.to('.hero-note', { opacity: 0, scrollTrigger: { trigger: root.current, start: 'top top', end: '+=25%', scrub: true } })
    }, root)
    return () => ctx.revert()
  }, [])

  useVisibleTicker(root, (time) => {
    const s = sim.current
    const { ctx, w, h } = s.view
    const p = s.pointer
    const pvx = p.x - p.px, pvy = p.y - p.py
    p.px = p.x; p.py = p.y
    const R = Math.max(60, Math.min(w, h) * 0.14)

    ctx.globalCompositeOperation = 'source-over'
    ctx.fillStyle = PAPER
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#000'

    // splats
    s.splats.forEach((b) => {
      b.t = Math.min(1, b.t + 0.07)
      const k = 1 - Math.pow(1 - b.t, 4)
      ctx.beginPath()
      b.edge.forEach(([a, r], i) => ctx[i ? 'lineTo' : 'moveTo'](b.x + Math.cos(a) * r * k, b.y + Math.sin(a) * r * k))
      ctx.fill()
      b.dots.forEach(([a, d, r]) => { ctx.beginPath(); ctx.arc(b.x + Math.cos(a) * d * k, b.y + Math.sin(a) * d * k, r, 0, 7); ctx.fill() })
    })

    // drips fall from the letters into the pool
    const floorBase = h - 34 - s.flood * (h + 60)
    if (!reduced && time > s.nextDrip && s.flood < 0.3 && s.contours.length) {
      const c = s.contours[(Math.random() * s.contours.length) | 0]
      let low = (Math.random() * c.n) | 0
      for (let k = 0; k < 60; k++) { const i = (Math.random() * c.n) | 0; if (c.hy[i] > c.hy[low]) low = i }
      s.drops.push({ c, i: low, y: 0, v: 0, r: 0, max: rand(4, 9), free: false })
      s.nextDrip = time + rand(0.5, 1.4)
    }
    s.drops = s.drops.filter((d) => {
      const x = d.c.hx[d.i] + d.c.dx[d.i]
      const top = d.c.hy[d.i] + d.c.dy[d.i]
      if (!d.free) { d.r += 0.09; d.y += 0.22 * (d.r / d.max) + 0.05; if (d.r >= d.max) { d.free = true; d.y += top; } }
      else { d.v += 0.45; d.y += d.v }
      const y = d.free ? d.y : top + d.y
      ctx.beginPath()
      if (!d.free) { ctx.moveTo(x - d.r * 1.3, top - 3); ctx.quadraticCurveTo(x - d.r * 0.2, y - d.r, x - d.r, y); ctx.arc(x, y, d.r, Math.PI, 0, true); ctx.quadraticCurveTo(x + d.r * 0.2, y - d.r, x + d.r * 1.3, top - 3) }
      else ctx.ellipse(x, y, d.r * 0.85, d.r * (1 + Math.min(d.v / 30, 0.7)), 0, 0, 7)
      ctx.fill()
      if (d.free && y > floorBase) { const n = s.waves[Math.round(x / 14)]; if (n) n.v += d.r * 1.3; return false }
      return true
    })

    // the pool: a row of coupled springs
    const W = s.waves
    for (let i = 0; i < W.length; i++) {
      const l = W[i - 1]?.y ?? W[i].y, r = W[i + 1]?.y ?? W[i].y
      W[i].v += (l + r - 2 * W[i].y) * 0.22 - W[i].y * 0.012
      W[i].v *= 0.965
      if (Math.hypot(i * 14 - p.x, floorBase - p.y) < 50) W[i].v += pvy * 0.06
    }
    ctx.beginPath()
    ctx.moveTo(0, h + 2)
    W.forEach((n, i) => {
      n.y += n.v
      const swell = reduced ? 0 : Math.sin(i * 0.19 + time * 1.4) * 5 + Math.sin(i * 0.07 - time) * 7
      ctx.lineTo(i * 14, floorBase + n.y + swell * (1 + s.flood * 4 * (1 - s.flood)))
    })
    ctx.lineTo(w + 20, h + 2)
    ctx.fill()

    // letters, drawn in "difference" so they invert wherever ink sits behind them
    ctx.globalCompositeOperation = 'difference'
    ctx.fillStyle = PAPER
    ctx.beginPath()
    s.contours.forEach((c) => {
      const { n, hx, hy, dx, dy, vx, vy, grab } = c
      for (let i = 0; i < n; i++) {
        const a = (i || n) - 1, b = (i + 1) % n
        let ax = -dx[i] * 0.045 + ((dx[a] + dx[b]) / 2 - dx[i]) * 0.34
        let ay = -dy[i] * 0.045 + ((dy[a] + dy[b]) / 2 - dy[i]) * 0.34
        const x = hx[i] + dx[i], y = hy[i] + dy[i]
        const ox = x - p.x, oy = y - p.y
        const d = Math.hypot(ox, oy)
        if (!s.down && d < R) {
          const f = (1 - d / R) ** 2
          ax += (ox / (d || 1)) * f * 4 + pvx * f * 0.22
          ay += (oy / (d || 1)) * f * 4 + pvy * f * 0.22
        }
        if (!reduced) ax += Math.sin(hy[i] * 0.03 + time * 1.7) * 0.05
        vx[i] = (vx[i] + ax) * 0.86
        vy[i] = (vy[i] + ay) * 0.86
      }
      // Move only after every force is read, or the outline pumps itself with energy.
      for (let i = 0; i < n; i++) {
        if (s.down && grab[i]) {
          dx[i] += ((p.x - s.down.x) * grab[i] - dx[i]) * 0.35
          dy[i] += ((p.y - s.down.y) * grab[i] - dy[i]) * 0.35
          vx[i] = vy[i] = 0
        } else { dx[i] += vx[i]; dy[i] += vy[i] }
      }
      const X = (i) => hx[i] + dx[i], Y = (i) => hy[i] + dy[i]
      ctx.moveTo((X(n - 1) + X(0)) / 2, (Y(n - 1) + Y(0)) / 2)
      for (let i = 0; i < n; i++) {
        const b = (i + 1) % n
        ctx.quadraticCurveTo(X(i), Y(i), (X(i) + X(b)) / 2, (Y(i) + Y(b)) / 2)
      }
      ctx.closePath()
    })
    ctx.fill('nonzero')

    if (s.perch && blot.current) {
      const { c, i } = s.perch
      const size = blot.current.offsetWidth
      blot.current.style.transform = `translate(${c.hx[i] + c.dx[i] - size / 2}px, ${c.hy[i] + c.dy[i] - size * 0.82}px)`
      blot.current.style.opacity = s.flood > 0.55 ? 0 : 1
    }
  })

  const at = (e) => {
    const r = canvasRef.current.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }
  const move = (e) => {
    const s = sim.current, q = at(e)
    if (s.pointer.x < -900) Object.assign(s.pointer, { px: q.x, py: q.y })
    Object.assign(s.pointer, q)
  }
  const down = (e) => {
    const s = sim.current, q = at(e)
    Object.assign(s.pointer, q, { px: q.x, py: q.y })
    let hit = false
    const R = s.size * 0.6
    s.contours.forEach((c) => {
      for (let i = 0; i < c.n; i++) {
        const d = Math.hypot(c.hx[i] + c.dx[i] - q.x, c.hy[i] + c.dy[i] - q.y)
        c.grab[i] = d < R ? (1 - (d / R) ** 2) ** 2 : 0
        if (d < R * 0.5) hit = true
      }
    })
    s.start = q
    if (hit) { s.down = q; canvasRef.current.setPointerCapture(e.pointerId) }
  }
  const up = (e) => {
    const s = sim.current, q = at(e)
    s.down = null
    if (e.type === 'pointerup' && s.start && Math.hypot(q.x - s.start.x, q.y - s.start.y) < 8) splat(q)
    if (e.pointerType !== 'mouse') Object.assign(s.pointer, { x: -999, y: -999, px: -999, py: -999 })
  }
  const splat = ({ x, y }) => {
    const s = sim.current
    const r = s.size * rand(0.16, 0.34)
    const edge = Array.from({ length: 90 }, (_, i) => [(i / 90) * Math.PI * 2, r * rand(0.82, 1.08) * (Math.random() < 0.09 ? rand(1.3, 1.9) : 1)])
    const dots = Array.from({ length: 16 }, () => [rand(0, 7), r * rand(1.3, 2.6), rand(1.5, r * 0.12)])
    s.splats = [...s.splats.slice(-7), { x, y, edge, dots, t: reduced ? 1 : 0 }]
    s.waves.forEach((n, i) => { if (Math.abs(i * 14 - x) < 60) n.v += 6 })
  }

  return (
    <header ref={root} id="top" className="relative h-svh overflow-hidden bg-paper">
      <h1 className="sr-only">{person.name}, {person.role}</h1>
      <canvas ref={canvasRef} data-hot className="absolute inset-0 h-full w-full touch-pan-y select-none"
        onPointerMove={move} onPointerDown={down} onPointerUp={up} onPointerCancel={up}
        onPointerLeave={() => Object.assign(sim.current.pointer, { x: -999, y: -999, px: -999, py: -999 })} />
      <div ref={blot} className="pointer-events-none absolute left-0 top-0 w-[clamp(44px,7vw,100px)] opacity-0"><Blot className="w-full" /></div>
      <p className="hero-note pointer-events-none absolute left-5 top-5 max-w-[15ch] text-lg font-bold leading-[1.05] md:left-9 md:top-8 md:text-2xl">
        {person.name}, {person.role}.
      </p>
      <div className="hero-note pointer-events-none absolute bottom-20 right-5 w-52 text-right md:right-12">
        <Arrow className="ml-auto mr-24 w-14 -scale-x-100 -rotate-[140deg]" />
        <p className="hand text-lg leading-tight">The ink is wet. Push it, pull it, click to spill some.</p>
      </div>
    </header>
  )
}
