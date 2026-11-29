import { useEffect, useRef, type CSSProperties } from 'react'
import data from './data/nastaliq.json'

// The name in Urdu, written above the Latin name in ember light, then let go.
// The letters are Gulzar (a Nastaliq face), shaped ahead of time by
// tools/nastaliq_name.py together with each letter's centreline and ink width,
// so the site loads no Urdu font. Ink runs along those centrelines behind a
// front that slants down to the left, the way Nastaliq falls, one word at a
// time; dots go on after each word. Pointing at or tapping the name writes it again.

type Seg = { x0: number; y0: number; x1: number; y1: number; w: number; at: number }

const BODY = 2.3 // seconds the pen spends on letter bodies, all words together
const SLANT = 0.45 // how far the front leans: lower ink comes a little later
const DOT = 0.09 // seconds per dot or mark
const WORD_LIFT = 0.2 // pause between words
const HOLD = 1.1 // the finished name rests
const FADE = 1.6 // then fades (CSS transition, keep in step with index.css)

const [VX, VY, VW] = data.viewBox

// Distance of a point from the start of its word, along the slanted front.
const words = data.words.map((strokes, wi) => {
  const body = strokes.slice(0, data.marks[wi])
  let xr = -Infinity
  let yt = Infinity
  for (const s of body)
    for (let i = 0; i < s.length; i += 3) {
      xr = Math.max(xr, s[i])
      yt = Math.min(yt, s[i + 1])
    }
  const key = (x: number, y: number) => xr - x + SLANT * (y - yt)
  let reach = 0
  for (const s of body) for (let i = 0; i < s.length; i += 3) reach = Math.max(reach, key(s[i], s[i + 1]))
  return { body, marks: strokes.slice(data.marks[wi]), key, reach }
})
const speed = words.reduce((n, w) => n + w.reach, 0) / BODY

// Lay every piece of ink on one timeline, in seconds.
const segs: Seg[] = []
let clock = 0
words.forEach((w, wi) => {
  if (wi > 0) clock += WORD_LIFT
  for (const s of w.body)
    for (let i = 3; i < s.length; i += 3) {
      const k = Math.max(w.key(s[i - 3], s[i - 2]), w.key(s[i], s[i + 1]))
      segs.push({ x0: s[i - 3], y0: s[i - 2], x1: s[i], y1: s[i + 1], w: s[i - 1] + s[i + 2], at: clock + k / speed })
    }
  clock += w.reach / speed + 0.06
  for (const s of w.marks) {
    const n = Math.max(1, s.length / 3 - 1)
    for (let i = 3; i < s.length; i += 3)
      segs.push({ x0: s[i - 3], y0: s[i - 2], x1: s[i], y1: s[i + 1], w: s[i - 1] + s[i + 2], at: clock + (DOT * (i / 3)) / n })
    clock += DOT + 0.03
  }
})
segs.sort((p, q) => p.at - q.at)
const DONE = clock

const shape = typeof Path2D === 'undefined' ? null : new Path2D(data.glyphs.join(' '))

export default function InkName({ children }: { children: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const play = useRef<() => void>(() => {})

  useEffect(() => {
    const cv = canvas.current
    if (!cv || !shape) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = cv.getContext('2d')!
    // ink: everything written so far; heat: only the last moments, fading
    const ink = document.createElement('canvas')
    const heat = document.createElement('canvas')
    const tmp = document.createElement('canvas')
    const ictx = ink.getContext('2d')!
    const hctx = heat.getContext('2d')!
    const tctx = tmp.getContext('2d')!
    let raf = 0
    let timer = 0
    let running = false

    const raw = (c: CanvasRenderingContext2D, f: () => void) => {
      c.save()
      c.setTransform(1, 0, 0, 1, 0, 0)
      f()
      c.restore()
    }

    const start = () => {
      if (running) return
      running = true
      cancelAnimationFrame(raf)
      clearTimeout(timer)
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const r = cv.getBoundingClientRect()
      const w = Math.round(r.width * dpr)
      const h = Math.round(r.height * dpr)
      const k = w / VW
      for (const c of [cv, ink, heat, tmp]) {
        c.width = w
        c.height = h
      }
      for (const c of [ctx, ictx, hctx, tctx]) c.setTransform(k, 0, 0, k, -VX * k, -VY * k)
      for (const c of [ictx, hctx]) {
        c.lineCap = 'round'
        c.strokeStyle = '#fff'
      }
      cv.classList.remove('is-gone')
      cv.classList.add('is-on')

      let next = 0 // first segment not yet fully inked
      let last = 0
      const t0 = performance.now()
      const frame = (now: number) => {
        const t = (now - t0) / 1000
        const dt = Math.min(0.1, t - last)
        last = t
        // the heat cools
        raw(hctx, () => {
          hctx.globalCompositeOperation = 'destination-out'
          hctx.fillStyle = `rgba(0,0,0,${Math.min(1, dt * 3.2)})`
          hctx.fillRect(0, 0, w, h)
          hctx.globalCompositeOperation = 'source-over'
        })
        // lay ink wherever the front has passed
        while (next < segs.length && segs[next].at <= t) {
          const s = segs[next++]
          for (const c of [ictx, hctx]) {
            c.lineWidth = s.w
            c.beginPath()
            c.moveTo(s.x0, s.y0)
            c.lineTo(s.x1, s.y1)
            c.stroke()
          }
        }
        const finished = t >= DONE + 0.5

        raw(ctx, () => ctx.clearRect(0, 0, w, h))
        // cooled ink: ember letters, revealed along the pen's path
        ctx.fillStyle = '#ff6b3d'
        ctx.fill(shape)
        if (t < DONE) {
          ctx.globalCompositeOperation = 'destination-in'
          raw(ctx, () => ctx.drawImage(ink, 0, 0))
        }
        // fresh ink: the same letters, hot, only where the pen has just been
        raw(tctx, () => tctx.clearRect(0, 0, w, h))
        tctx.globalCompositeOperation = 'source-over'
        tctx.fillStyle = '#ffe2c8'
        tctx.fill(shape)
        tctx.globalCompositeOperation = 'destination-in'
        raw(tctx, () => tctx.drawImage(heat, 0, 0))
        tctx.globalCompositeOperation = 'source-over'
        ctx.globalCompositeOperation = 'source-over'
        raw(ctx, () => ctx.drawImage(tmp, 0, 0))
        if (!finished) {
          raf = requestAnimationFrame(frame)
          return
        }
        running = false // from here a tap may write it again
        timer = window.setTimeout(() => {
          cv.classList.add('is-gone')
          timer = window.setTimeout(() => cv.classList.remove('is-on'), FADE * 1000)
        }, HOLD * 1000)
      }
      raf = requestAnimationFrame(frame)
    }

    play.current = start
    timer = window.setTimeout(start, 350)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(timer)
    }
  }, [])

  return (
    <div className="ink-name" onPointerEnter={() => play.current()} onClick={() => play.current()}>
      <canvas ref={canvas} className="ink" aria-hidden="true" />
      {/* The Latin name comes in from the left, letter by letter, as the Urdu is written from the right. */}
      <h1 aria-label={children}>
        {[...children].map((ch, i) => (
          <span key={i} className="ch" aria-hidden="true" style={{ '--i': i } as CSSProperties}>
            {ch === ' ' ? '\u00a0' : ch}
          </span>
        ))}
      </h1>
    </div>
  )
}
