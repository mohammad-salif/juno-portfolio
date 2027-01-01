import { useEffect, useRef } from 'react'
import { gsap, reduced } from '../lib/motion'

export default function Cursor() {
  const dot = useRef(null)
  useEffect(() => {
    if (reduced || !window.matchMedia('(pointer: fine)').matches) return
    const el = dot.current
    const x = gsap.quickTo(el, 'x', { duration: 0.18 })
    const y = gsap.quickTo(el, 'y', { duration: 0.18 })
    const move = (e) => {
      el.style.opacity = 1
      x(e.clientX); y(e.clientY)
      const hot = e.target.closest?.('button, a, [data-hot]')
      gsap.to(el, { scale: hot ? 3.2 : 1, duration: 0.3, overwrite: 'auto' })
    }
    const leave = () => { el.style.opacity = 0 }
    window.addEventListener('pointermove', move)
    document.documentElement.addEventListener('pointerleave', leave)
    return () => { window.removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', leave) }
  }, [])
  return <div ref={dot} aria-hidden="true" className="pointer-events-none fixed -left-2 -top-2 z-50 h-4 w-4 rounded-full bg-white opacity-0 mix-blend-difference" />
}
