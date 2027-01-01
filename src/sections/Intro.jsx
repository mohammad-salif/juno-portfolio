import { Fragment, useLayoutEffect, useRef } from 'react'
import { gsap, reduced } from '../lib/motion'
import { Eye, Hand, Seed } from '../components/Doodles'
import { intro } from '../content'

export default function Intro() {
  const root = useRef(null)
  const words = intro.split(' ')
  const doodles = { 4: Eye, 15: Seed, 29: Hand }
  useLayoutEffect(() => {
    if (reduced) return
    const ctx = gsap.context(() => {
      // Each word soaks into focus, like ink finding the grain of the paper.
      gsap.fromTo('.w', { opacity: 0.08, filter: 'blur(12px)' }, {
        opacity: 1, filter: 'blur(0px)', stagger: 0.12, ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top 70%', end: 'bottom 75%', scrub: true },
      })
    }, root)
    return () => ctx.revert()
  }, [])
  return (
    <section ref={root} className="bg-black px-5 py-[22vh] text-paper md:px-[9vw]">
      <p className="max-w-[17ch] text-[clamp(2.3rem,6.4vw,6.5rem)] font-semibold leading-[1.04] tracking-[-0.02em]">
        {words.map((word, i) => {
          const Doodle = doodles[i]
          return (
            <Fragment key={i}>
              <span className="w inline-block">{word}</span>{' '}
              {Doodle && <><Doodle className="w inline-block h-[.8em] w-[1.1em] align-middle" />{' '}</>}
            </Fragment>
          )
        })}
      </p>
    </section>
  )
}
