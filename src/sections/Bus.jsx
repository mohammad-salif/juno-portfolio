import { useLayoutEffect, useRef } from 'react'
import { gsap, reduced } from '../lib/motion'
import { Bus as BusDoodle } from '../components/Doodles'
import { projects, busStops } from '../content'

export default function Bus() {
  const root = useRef(null), track = useRef(null), bus = useRef(null)
  const p = projects.bus
  useLayoutEffect(() => {
    if (reduced) return
    const ctx = gsap.context(() => {
      const distance = () => track.current.scrollWidth - root.current.clientWidth
      const tl = gsap.timeline({
        scrollTrigger: { trigger: root.current, start: 'top top', end: () => `+=${distance()}`, pin: true, scrub: 0.5, invalidateOnRefresh: true },
      })
      tl.to(track.current, { x: () => -distance(), ease: 'none' }, 0)
      tl.fromTo(bus.current, { x: 0 }, { x: () => root.current.clientWidth * 0.5, ease: 'none' }, 0)
      gsap.to('.bob', { y: -5, rotate: 0.8, duration: 0.22, yoyo: true, repeat: -1, ease: 'sine.inOut' })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={root} className={`relative h-svh min-h-[560px] bg-paper text-black ${reduced ? 'overflow-x-auto' : 'overflow-hidden'}`}>
      <div ref={track} className="flex h-full w-max">
        <div className="flex h-full w-[100vw] flex-col justify-start px-5 pt-20 md:w-[62vw] md:px-[9vw]">
          <h2 className="text-[clamp(4rem,12vw,12rem)] font-black leading-[0.82] tracking-[-0.03em] [font-stretch:70%]">Night<br />Bus 40</h2>
          <p className="mt-5 max-w-[28ch] text-xl font-bold leading-snug">{p.kind}</p>
          <p className="hand mt-3 text-xl">Keep scrolling to ride it.</p>
        </div>
        {busStops.map((stop, i) => (
          <div key={stop.name} className="relative h-full w-[82vw] md:w-[36vw]">
            <div className="absolute bottom-[25%] left-0 h-[14px] w-full bg-black" />
            <div className="absolute bottom-[calc(25%-13px)] left-8 h-10 w-10 rounded-full border-[9px] border-black bg-paper" />
            <div className={`absolute left-8 pr-8 ${i % 2 ? 'top-[30%]' : 'top-[12%]'}`}>
              <h3 className="text-[clamp(2.4rem,4.6vw,4.8rem)] font-black leading-[0.9] [font-stretch:65%]">{stop.name}</h3>
              <p className="mt-3 max-w-[30ch] text-lg leading-relaxed">{stop.text}</p>
            </div>
          </div>
        ))}
        <div className="relative h-full w-[20vw]"><div className="absolute bottom-[25%] left-0 h-[14px] w-full rounded-r-full bg-black" /></div>
      </div>
      <div ref={bus} className="pointer-events-none absolute bottom-[calc(25%-2px)] left-[4vw] w-[clamp(130px,19vw,270px)]">
        <div className="bob"><BusDoodle className="w-full" /></div>
      </div>
    </section>
  )
}
