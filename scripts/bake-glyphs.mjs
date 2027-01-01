// Turns the hero word into evenly spaced outline points, so the browser can
// deform real letterforms without parsing a font.  Usage: npm run glyphs -- JUNO
import { create } from 'fontkit'
import { readFileSync, writeFileSync } from 'node:fs'

const word = (process.argv[2] || 'JUNO').toUpperCase()
const file = 'node_modules/@fontsource-variable/anybody/files/anybody-latin-standard-normal.woff2'
const font = create(readFileSync(file)).getVariation({ wght: 900, wdth: 78 })
const STEP = 11

const lerp = (a, b, t) => a + (b - a) * t
const bez = (pts, t) => {
  let p = pts
  while (p.length > 1) p = p.slice(1).map((q, i) => [lerp(p[i][0], q[0], t), lerp(p[i][1], q[1], t)])
  return p[0]
}
const resample = (poly) => {
  const out = []
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length]
    const len = Math.hypot(b[0] - a[0], b[1] - a[1])
    if (len < 0.5) continue
    const n = Math.max(1, Math.round(len / STEP))
    for (let k = 0; k < n; k++) out.push(Math.round(lerp(a[0], b[0], k / n)), Math.round(lerp(a[1], b[1], k / n)))
  }
  return out
}

const cap = font.capHeight
const glyphs = [...word].map((ch) => {
  const g = font.glyphForCodePoint(ch.codePointAt(0))
  const contours = []
  let cur = [], last = [0, 0]
  const flip = (x, y) => [x, cap - y]
  const curve = (ctrl) => { for (let i = 1; i <= 14; i++) cur.push(bez([last, ...ctrl], i / 14)); last = ctrl.at(-1) }
  for (const { command, args } of g.path.commands) {
    if (command === 'moveTo') { last = flip(args[0], args[1]); cur = [last] }
    else if (command === 'lineTo') { last = flip(args[0], args[1]); cur.push(last) }
    else if (command === 'quadraticCurveTo') curve([flip(args[0], args[1]), flip(args[2], args[3])])
    else if (command === 'bezierCurveTo') curve([flip(args[0], args[1]), flip(args[2], args[3]), flip(args[4], args[5])])
    else if (command === 'closePath' && cur.length) { contours.push(resample(cur)); cur = [] }
  }
  return { ch, width: Math.round(g.advanceWidth), contours }
})
writeFileSync('src/data/glyphs.json', JSON.stringify({ cap: Math.round(cap), glyphs }))
console.log(word, glyphs.map((g) => g.contours.reduce((n, c) => n + c.length / 2, 0)))
