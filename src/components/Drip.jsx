import { useLayoutEffect, useRef } from 'react'
import { gsap, reduced } from '../lib/motion'

// The previous section's colour running down into this one.
const DRIPS = 'M0 0H1200V22C1170 22 1165 30 1158 70C1154 96 1132 96 1130 70C1126 30 1100 20 1040 24C990 28 985 40 980 130C977 162 950 162 948 130C944 50 930 26 860 22C790 18 770 34 764 60C760 80 742 80 738 60C730 24 690 18 610 26C560 32 552 60 548 170C546 204 516 204 514 170C510 56 494 30 420 24C360 20 342 34 336 88C333 112 312 112 310 88C304 34 270 20 200 26C150 30 132 40 126 112C123 140 100 140 98 112C92 36 60 22 0 26Z'

export default function Drip({ color }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    if (reduced) return
    const ctx = gsap.context(() => {
      gsap.fromTo(ref.current, { scaleY: 0.15 }, {
        scaleY: 1, ease: 'none',
        scrollTrigger: { trigger: ref.current, start: 'top 90%', end: 'top 5%', scrub: true },
      })
    })
    return () => ctx.revert()
  }, [])
  return (
    <svg ref={ref} viewBox="0 0 1200 200" preserveAspectRatio="none" aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 -top-px z-10 h-[clamp(70px,16vw,210px)] w-full origin-top">
      <path fill={color} d={DRIPS} />
    </svg>
  )
}
