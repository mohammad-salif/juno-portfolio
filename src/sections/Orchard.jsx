import { useLayoutEffect, useRef, useState } from 'react'
import { gsap, reduced } from '../lib/motion'
import { Seed } from '../components/Doodles'
import Drip from '../components/Drip'
import { projects } from '../content'

const BRANCHES = [
  'M300 640C292 540 318 470 296 380C284 320 300 260 312 210',
  'M336 640C330 540 340 470 330 400C350 330 420 300 500 282',
  'M298 430C250 380 180 380 100 318',
  'M298 330C262 270 230 220 150 176',
  'M312 250C330 180 390 140 430 80',
  'M312 210C300 150 270 110 272 52',
  'M394 308C420 250 470 220 540 200',
  'M180 372C150 410 110 420 56 420M222 232C220 180 190 140 180 98M392 141C440 150 480 130 520 108',
  'M180 640C240 634 260 610 300 600M336 604C370 626 420 636 470 640M120 642H520',
]
const FRUIT = [[100, 318], [150, 176], [430, 80], [272, 52], [540, 200], [500, 282], [56, 420], [180, 98], [520, 108], [232, 376], [392, 308]]

export default function Orchard() {
  const root = useRef(null)
  const [fallen, setFallen] = useState(0)
  const p = projects.orchard

  useLayoutEffect(() => {
    if (reduced) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: '.tree', start: 'top 80%', end: 'center 45%', scrub: true } })
      tl.fromTo('.branch', { strokeDashoffset: 1 }, { strokeDashoffset: 0, stagger: 0.08, ease: 'none' })
      tl.from('.fruit', { scale: 0, transformOrigin: '50% 0%', stagger: 0.04, ease: 'back.out(3)' })
    }, root)
    return () => ctx.revert()
  }, [])

  const pick = (el, y) => {
    if (el.dataset.down) return
    el.dataset.down = 1
    setFallen((n) => n + 1)
    gsap.to(el, { y: 618 - y, rotate: gsap.utils.random(-70, 70), transformOrigin: '50% 50%', duration: reduced ? 0 : 1.1, ease: 'bounce.out' })
  }
  const replant = () => {
    root.current.querySelectorAll('.fruit').forEach((el) => delete el.dataset.down)
    gsap.to(root.current.querySelectorAll('.fruit'), { y: 0, rotate: 0, duration: 0.8, stagger: 0.04, ease: 'back.inOut' })
    setFallen(0)
  }

  return (
    <section ref={root} className="relative overflow-hidden bg-black pb-24 pt-[clamp(120px,20vw,260px)] text-paper">
      <Drip color="#eeede8" />
      <div className="grid items-end gap-8 px-5 md:grid-cols-12 md:px-[5vw]">
        <div className="md:col-span-4 md:pl-[4vw]">
          <h2 className="text-[clamp(3.4rem,6vw,6.2rem)] font-black leading-[0.85] [font-stretch:75%]">Pocket Orchard</h2>
          <p className="mt-5 text-xl font-bold">{p.kind}</p>
          <p className="mt-3 max-w-[40ch] text-lg leading-relaxed">{p.story}</p>
          <p className="hand mt-8 text-2xl" aria-live="polite">
            {fallen === 0 ? 'Pick the fruit.' : fallen < FRUIT.length ? `${fallen} picked, ${FRUIT.length - fallen} to go.` : 'All picked. Very greedy.'}
          </p>
          {fallen > 0 && <button onClick={replant} className="hand mt-2 text-xl underline decoration-wavy underline-offset-4">Hang them back up</button>}
        </div>
        <svg viewBox="0 0 600 660" className="tree w-full overflow-visible md:col-span-8" fill="none" stroke="currentColor" strokeLinecap="round">
          {BRANCHES.map((d, i) => (
            <path key={i} d={d} pathLength="1" strokeDasharray="1 1" className="branch" strokeWidth={i < 2 ? 7 : 4} />
          ))}
          {FRUIT.map(([x, y], i) => (
            <g key={i} className="fruit cursor-pointer focus-visible:opacity-60" tabIndex="0" role="button" aria-label={`Pick fruit ${i + 1}`}
              onPointerEnter={(e) => e.pointerType === 'mouse' && pick(e.currentTarget, y)}
              onClick={(e) => pick(e.currentTarget, y)}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), pick(e.currentTarget, y))}>
              <path d={`M${x} ${y}v10`} strokeWidth="3" />
              <circle cx={x} cy={y + 32} r="23" fill={i % 3 ? '#000' : '#eeede8'} strokeWidth="4" />
              <g stroke={i % 3 ? '#eeede8' : '#000'} strokeWidth="3"><path d={`M${x - 7} ${y + 28}v2M${x + 7} ${y + 28}v2M${x - 7} ${y + 39}q7 7 14 0`} /></g>
            </g>
          ))}
        </svg>
      </div>
      <Seed className="absolute right-[6vw] top-[22%] w-16 rotate-12" />
    </section>
  )
}
