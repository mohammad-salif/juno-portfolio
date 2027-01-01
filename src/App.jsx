import { useEffect, useRef } from 'react'
import { startSmoothScroll, scrollToId, ScrollTrigger } from './lib/motion'
import { BoilFilters } from './components/Doodles'
import Cursor from './components/Cursor'
import Hero from './sections/Hero'
import Intro from './sections/Intro'
import Tide from './sections/Tide'
import Loud from './sections/Loud'
import Bus from './sections/Bus'
import Orchard from './sections/Orchard'
import Desk from './sections/Desk'
import Contact from './sections/Contact'

export default function App() {
  const nav = useRef(null)
  useEffect(() => {
    const stop = startSmoothScroll()
    document.fonts.ready.then(() => ScrollTrigger.refresh())
    const hide = ScrollTrigger.create({
      onUpdate: (self) => nav.current.toggleAttribute('data-away', self.direction > 0 && self.scroll() > 80),
    })
    return () => { hide.kill(); stop() }
  }, [])
  return (
    <>
      <BoilFilters />
      <Cursor />
      <nav ref={nav} className="transition-transform duration-300 focus-within:!translate-y-0 data-away:-translate-y-24 fixed right-5 top-5 z-40 flex gap-4 text-base font-bold text-white mix-blend-difference md:right-9 md:top-8 md:gap-7 md:text-lg">
        {[['work', 'Work'], ['about', 'Desk'], ['contact', 'Say hi']].map(([id, label]) => (
          <button key={id} onClick={() => scrollToId(id)} className="decoration-2 underline-offset-4 hover:underline">{label}</button>
        ))}
      </nav>
      <main>
        <Hero />
        <Intro />
        <Tide />
        <Loud />
        <Bus />
        <Orchard />
        <Desk />
      </main>
      <Contact />
    </>
  )
}
