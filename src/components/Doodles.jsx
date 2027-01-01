import { useEffect, useRef } from 'react'
import { gsap } from '../lib/motion'

/** Three slightly different displacement filters, cycled to make lines "boil". */
export function BoilFilters() {
  return (
    <svg width="0" height="0" aria-hidden="true" className="absolute">
      {[1, 2, 3].map((n) => (
        <filter key={n} id={`boil${n}`} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed={n * 7} />
          <feDisplacementMap in="SourceGraphic" scale="4" />
        </filter>
      ))}
    </svg>
  )
}

const Ink = ({ children, className = '', box = '0 0 120 120', ...rest }) => (
  <svg viewBox={box} className={`boil overflow-visible ${className}`} fill="none" stroke="currentColor"
    strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}>
    {children}
  </svg>
)

/** Moves every `.pupil` inside the element toward the pointer. */
export function useEyes(reach = 5) {
  const ref = useRef(null)
  useEffect(() => {
    const move = (e) => {
      const el = ref.current
      if (!el) return
      const r = el.getBoundingClientRect()
      if (r.bottom < 0 || r.top > window.innerHeight) return
      const a = Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2))
      gsap.to(el.querySelectorAll('.pupil'), { x: Math.cos(a) * reach, y: Math.sin(a) * reach, duration: 0.3, overwrite: true })
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [reach])
  return ref
}

/** Blot, the ink creature. */
export function Blot({ className = '', body = '#000', line = '#eeede8' }) {
  const ref = useEyes(4)
  return (
    <span ref={ref} className={`inline-block ${className}`}>
      <svg viewBox="0 0 120 110" className="boil w-full overflow-visible" aria-hidden="true">
        <path fill={body} stroke={line} strokeWidth="2" d="M14 92C2 92 4 80 18 78C16 40 34 10 62 10C94 10 106 42 101 76C118 82 120 94 102 93C92 93 90 104 80 100C70 94 64 108 52 101C42 95 26 104 14 92Z" />
        <ellipse cx="47" cy="50" rx="13" ry="15" fill={line} />
        <ellipse cx="77" cy="48" rx="11" ry="13" fill={line} />
        <circle className="pupil" cx="47" cy="51" r="6" fill={body} />
        <circle className="pupil" cx="77" cy="49" r="5" fill={body} />
        <path d="M54 73q9 9 19-1" fill="none" stroke={line} strokeWidth="3" strokeLinecap="round" />
      </svg>
    </span>
  )
}

export function Portrait({ className = '' }) {
  const ref = useEyes(6)
  return (
    <div ref={ref} className={className}>
      <Ink box="0 0 240 300" className="w-full">
        <path d="M62 120C58 70 92 42 128 46C170 50 188 86 180 138C176 188 150 214 118 212C84 210 64 178 62 120Z" />
        <path fill="currentColor" d="M58 128C30 70 70 18 122 22C150 8 204 34 192 80C214 100 200 140 182 146C186 108 174 92 160 76C132 100 96 96 78 78C68 92 64 108 58 128Z" />
        <circle cx="96" cy="132" r="19" /><circle cx="148" cy="134" r="19" /><path d="M115 130q7-6 14 0M77 128l-15-6M167 130l13-6" />
        <circle className="pupil" cx="96" cy="132" r="5" fill="currentColor" /><circle className="pupil" cx="148" cy="134" r="5" fill="currentColor" />
        <path d="M122 140q-6 20-12 26q7 5 16 1M102 184q20 13 40-4" />
        <path d="M96 210l-4 28C50 248 30 268 22 300M146 208l5 30c40 8 58 30 66 62M92 238q28 24 59 0M60 272l-4 28M184 270l4 30" />
        <path d="M181 150q14-8 16 6t-18 20" />
      </Ink>
    </div>
  )
}

const OBJECTS = {
  mug: <><path d="M24 42h58l-5 56q-24 12-48 0ZM81 52q28-2 20 20q-6 14-23 12" /><ellipse cx="53" cy="42" rx="29" ry="8" /><path d="M40 28q-10-10 2-20M58 30q-10-12 3-24" /><path d="M42 68v1M62 68v1M44 80q9 7 17 0" /></>,
  scissors: <><circle cx="30" cy="92" r="16" /><circle cx="88" cy="92" r="16" /><path d="M41 80L86 10q6 14-4 30L64 66M77 80L32 10q-6 14 4 30l18 26" /><circle cx="59" cy="54" r="3" /></>,
  plant: <><path d="M32 72h56l-8 40H40ZM28 72h64" /><path d="M60 72C58 50 60 36 62 22M60 56C40 56 22 42 20 24c22 0 38 10 40 32M61 46c2-22 18-34 40-34c0 22-16 36-40 34M62 22q-10-12 0-20q10 9 0 20" /><path d="M50 90v1M70 90v1M52 100q8-6 16 0" /></>,
  phones: <><path d="M18 74C14 30 36 12 60 12s48 18 42 62" /><rect x="8" y="66" width="24" height="38" rx="11" /><rect x="88" y="66" width="24" height="38" rx="11" /><path d="M100 104q2 18-24 12t-30 2" /></>,
  plane: <><path d="M6 56L114 14L82 100L56 76ZM56 76L114 14L36 66ZM56 76l-4 28l14-18" /><path d="M8 96q14-2 22-10M4 82q8 0 12-4" strokeDasharray="4 7" /></>,
  pencil: <><path d="M14 90L84 20l18 18l-70 70l-24 8ZM74 30l18 18M14 90l18 18M84 20q8-12 17-3t1 21M8 116l8-3l-5-5Z" /></>,
}
export const DeskObject = ({ id, className }) => <Ink className={className}>{OBJECTS[id]}</Ink>

export const Arrow = ({ className }) => (
  <Ink box="0 0 120 80" className={className}><path d="M6 14C40 0 90 8 96 60M80 48l16 16l12-20" /></Ink>
)
export const Eye = ({ className }) => (
  <Ink box="0 0 120 70" className={className}><path d="M6 36Q60-14 114 36Q60 84 6 36Z" /><circle cx="60" cy="35" r="17" /><circle cx="60" cy="35" r="7" fill="currentColor" /><path d="M24 14l-8-10M60 9V0M96 14l8-10" /></Ink>
)
export const Hand = ({ className }) => (
  <Ink className={className}><path d="M38 112L26 72q-14-20-4-24t20 18L34 18q2-12 11-8l10 46l1-48q9-10 14 0l2 48l12-40q11-5 12 6L86 62l12-16q14-2 8 10L88 94l-6 20" /></Ink>
)
export const Seed = ({ className }) => (
  <Ink className={className}><path d="M60 16C96 34 98 98 60 108C22 98 24 34 60 16ZM60 16q-2-12 12-14M60 40v50" /></Ink>
)
export const Bus = ({ className }) => (
  <Ink box="0 0 200 130" className={className}>
    <path fill="var(--color-paper)" d="M14 104V26q2-16 20-16h136q18 2 18 20l4 56v18Z" />
    <path d="M26 24h34v28H26zM70 24h34v28H70zM114 24h34v28h-34zM158 24h20l3 40h-23zM26 66h34v22H26zM70 66h34v22H70zM114 66h34v36M14 58h134" />
    <circle cx="48" cy="108" r="15" fill="var(--color-paper)" /><circle cx="156" cy="108" r="15" fill="var(--color-paper)" />
    <path d="M38 38v1M48 38v1M39 44q4 4 9 0M190 92h8" />
  </Ink>
)
