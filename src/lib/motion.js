import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Draggable } from 'gsap/Draggable'
import { useEffect, useRef } from 'react'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger, Draggable)

export const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
let lenis

export function startSmoothScroll() {
  if (reduced) return () => {}
  lenis = new Lenis({ lerp: 0.09 })
  lenis.on('scroll', ScrollTrigger.update)
  const tick = (t) => lenis.raf(t * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  return () => { gsap.ticker.remove(tick); lenis.destroy(); lenis = null }
}

export function scrollToId(id) {
  const el = document.getElementById(id)
  if (!el) return
  const target = el.parentElement.classList.contains('pin-spacer') ? el.parentElement : el
  if (lenis) lenis.scrollTo(target, { duration: 1.6 })
  else target.scrollIntoView()
}

/** Runs `frame` on GSAP's ticker only while `ref` is on screen. */
export function useVisibleTicker(ref, frame) {
  const fn = useRef(frame)
  fn.current = frame
  useEffect(() => {
    let on = false
    const tick = (t) => fn.current(t)
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting === on) return
      on = e.isIntersecting
      on ? gsap.ticker.add(tick) : gsap.ticker.remove(tick)
    })
    io.observe(ref.current)
    return () => { io.disconnect(); gsap.ticker.remove(tick) }
  }, [ref])
}

/** Sizes a canvas to its box (capped at 2x) and returns a live {w,h,ctx}. */
export function fitCanvas(canvas, onResize) {
  const state = { w: 0, h: 0, ctx: canvas.getContext('2d') }
  const ro = new ResizeObserver(() => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    state.w = canvas.clientWidth
    state.h = canvas.clientHeight
    canvas.width = state.w * dpr
    canvas.height = state.h * dpr
    state.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    onResize?.(state)
  })
  ro.observe(canvas)
  state.stop = () => ro.disconnect()
  return state
}

export { gsap, ScrollTrigger, Draggable }
