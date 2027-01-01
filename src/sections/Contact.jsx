import { useRef, useState } from 'react'
import { gsap, reduced, scrollToId, useVisibleTicker } from '../lib/motion'
import { Blot } from '../components/Doodles'
import { person } from '../content'

export default function Contact() {
  const root = useRef(null), path = useRef(null), box = useRef(null), rider = useRef(null), mail = useRef(null)
  const s = useRef({ x: 500, y: 0, held: false }).current
  const [status, setStatus] = useState('')

  useVisibleTicker(root, () => {
    path.current.setAttribute('d', `M0 100 Q${s.x} ${100 + s.y * 2} 1000 100`)
    const r = box.current.getBoundingClientRect()
    const t = Math.min(0.96, Math.max(0.04, s.x / 1000))
    rider.current.style.transform = `translate(${t * r.width - 36}px, ${((100 + 4 * t * (1 - t) * s.y) / 200) * r.height - 62}px)`
  })

  const pluck = () => {
    if (!s.held) return
    s.held = false
    gsap.to(s, { y: 0, duration: reduced ? 0 : 1.8, ease: 'elastic.out(1.2,0.12)' })
  }
  const pull = (e) => {
    const r = box.current.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width) * 1000
    const y = ((e.clientY - r.top) / r.height) * 200 - 100
    if (Math.abs(y) < 30 || (s.held && Math.abs(y) < 85)) { gsap.killTweensOf(s); Object.assign(s, { held: true, x, y }) }
    else pluck()
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(person.email)
      setStatus('Copied. Talk soon.')
    } catch {
      window.getSelection().selectAllChildren(mail.current)
      setStatus('Address selected. Copy it from here.')
    }
  }

  return (
    <footer ref={root} id="contact" className="relative flex min-h-svh flex-col justify-between overflow-hidden bg-black px-5 pb-6 pt-24 text-paper md:px-[5vw]">
      <h2 className="text-[clamp(4.5rem,19vw,19rem)] font-black leading-[0.8] tracking-[-0.035em] [font-stretch:72%]">
        Write<br /><span className="block text-right">to me.</span>
      </h2>
      <div ref={box} data-hot className="relative -mx-5 my-4 h-48 touch-pan-y md:-mx-[5vw]" onPointerMove={pull} onPointerDown={pull} onPointerLeave={pluck} onPointerUp={pluck} onPointerCancel={pluck}>
        <svg viewBox="0 0 1000 200" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
          <path ref={path} d="M0 100 Q500 100 1000 100" fill="none" stroke="currentColor" strokeWidth="4" vectorEffect="non-scaling-stroke" />
        </svg>
        <div ref={rider} className="pointer-events-none absolute left-0 top-0 w-[72px]"><Blot className="w-full" body="#eeede8" line="#000" /></div>
      </div>
      <div>
        <p ref={mail} className="break-all text-[clamp(1.7rem,5.4vw,5rem)] font-bold leading-none [font-stretch:75%]">{person.email}</p>
        <div className="mt-5 flex flex-wrap items-baseline gap-x-6 gap-y-2">
          <button onClick={copy} className="text-2xl font-black underline decoration-4 underline-offset-8">Copy address</button>
          <span className="hand text-xl" aria-live="polite">{status || 'Commissions, collaborations, odd ideas.'}</span>
        </div>
        <div className="mt-14 flex flex-wrap justify-between gap-3 text-sm">
          <p>Sample portfolio: the person, projects and address are made up.</p>
          <button onClick={() => scrollToId('top')} className="underline underline-offset-4">Back to the wet ink</button>
        </div>
      </div>
    </footer>
  )
}
