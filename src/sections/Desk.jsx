import { useLayoutEffect, useRef, useState } from 'react'
import { gsap, Draggable } from '../lib/motion'
import { DeskObject, Portrait } from '../components/Doodles'
import Drip from '../components/Drip'
import { desk } from '../content'

export default function Desk() {
  const root = useRef(null), area = useRef(null)
  const [open, setOpen] = useState(null)
  const item = desk.find((d) => d.id === open)

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.thing').forEach((el) => {
        gsap.set(el, { rotation: +el.dataset.r })
        Draggable.create(el, {
          bounds: area.current,
          onPress: () => setOpen(el.dataset.id),
          onDragStart: () => gsap.to(el, { scale: 1.12, duration: 0.2 }),
          onDragEnd() { gsap.to(el, { scale: 1, rotation: +el.dataset.r + gsap.utils.random(-14, 14), duration: 0.6, ease: 'elastic.out(1,.4)' }) },
        })
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={root} id="about" className="relative overflow-hidden bg-paper pb-16 pt-[clamp(120px,20vw,250px)] text-black">
      <Drip color="#000" />
      <div className="px-5 md:px-[9vw]">
        <h2 className="max-w-[11ch] text-[clamp(3.2rem,9vw,9rem)] font-black leading-[0.86] tracking-[-0.025em]">Instead of a bio, my desk.</h2>
        <p className="hand mt-4 max-w-[34ch] text-xl">Rummage. Drag things about, and tap one to hear why it is there.</p>
      </div>
      <div ref={area} className="relative mx-auto mt-6 h-[680px] max-w-[1200px] md:h-[720px]">
        <Portrait className="pointer-events-none absolute left-1/2 top-[13%] w-[clamp(190px,27vw,320px)] -translate-x-1/2" />
        {desk.map((d) => (
          <button key={d.id} data-id={d.id} data-r={d.r} onClick={(e) => e.detail === 0 && setOpen(d.id)}
            className="thing absolute w-[clamp(84px,13vw,150px)]" style={{ left: `${d.x}%`, top: `${d.y}%` }} aria-label={d.label}>
            <DeskObject id={d.id} className="w-full" />
          </button>
        ))}
      </div>
      <div className="mx-auto min-h-32 max-w-[40ch] px-5 text-center" aria-live="polite">
        {item ? (
          <p className="text-2xl font-semibold leading-snug"><span className="hand mb-1 block text-xl">{item.label}</span>{item.note}</p>
        ) : (
          <p className="text-2xl font-semibold leading-snug">I'm Juno. I draw first, argue with the grid second, and ship when it still looks hand-made.</p>
        )}
      </div>
    </section>
  )
}
