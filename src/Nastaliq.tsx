import { useEffect, useRef, type ReactNode } from 'react'
import data from './data/nastaliq.json'

// The name in Urdu, written behind the Latin name as if by a pen, in ember light,
// then let go. The letters are Gulzar (a Nastaliq face), shaped ahead of time by
// tools/nastaliq_name.py together with the centreline a pen would follow, so the
// site loads no Urdu font. Pointing at or tapping the name writes it again.

type Seg = { x0: number; y0: number; x1: number; y1: number; w: number; len: number; at: number }

const WRITE = 2.7 // seconds of pen movement
const LIFT = 0.035 // pen lifted between strokes
const WORD_LIFT = 0.22 // and between words
const HOLD = 1.1 // the finished name rests
const FADE = 1.6 // then fades (CSS transition, keep in step with index.css)

const [VX, VY, VW, VH] = data.viewBox

// Lay every stroke on one timeline, measured in seconds.
const segs: Seg[] = []
let total = 0
for (const word of data.words) for (const s of word) for (let i = 3; i < s.length; i += 3) total += Math.hypot(s[i] - s[i - 3], s[i + 1] - s[i - 2])
const speed = total / WRITE
let clock = 0
data.words.forEach((word, wi) => {
  if (wi > 0) clock += WORD_LIFT
  word.forEach((s, si) => {
    if (si > 0) clock += LIFT
    if (s.length === 6 && s[0] === s[3] && s[1] === s[4]) {
      segs.push({ x0: s[0], y0: s[1], x1: s[0], y1: s[1], w: s[2] * 2, len: 0, at: clock })
      return
    }
    for (let i = 3; i < s.length; i += 3) {
      const len = Math.hypot(s[i] - s[i - 3], s[i + 1] - s[i - 2])
      segs.push({ x0: s[i - 3], y0: s[i - 2], x1: s[i], y1: s[i + 1], w: s[i - 1] + s[i + 2], len, at: clock })
      clock += len / speed
    }
  })
})
const DONE = clock

const shape = typeof Path2D === 'undefined' ? null : new Path2D(data.glyphs.join(' '))

export default function InkName({ children }: { children: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const play = useRef<() => void>(() => {})

  useEffect(() => {
    const cv = canvas.current
    if (!cv || !shape) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = cv.getContext('2d')!
    const mask = document.createElement('canvas')
    const mctx = mask.getContext('2d')!
    let raf = 0
    let timer = 0
    let running = false

    const start = () => {
      if (running) return
      running = true
      cancelAnimationFrame(raf)
      clearTimeout(timer)
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const r = cv.getBoundingClientRect()
      cv.width = mask.width = Math.round(r.width * dpr)
      cv.height = mask.height = Math.round(r.height * dpr)
      const k = cv.width / VW
      for (const c of [ctx, mctx]) c.setTransform(k, 0, 0, k, -VX * k, -VY * k)
      mctx.clearRect(VX, VY, VW, VH)
      mctx.lineCap = 'round'
      mctx.strokeStyle = '#fff'
      cv.classList.remove('is-gone')
      cv.classList.add('is-on')

      let next = 0 // first segment not yet fully on the mask
      const t0 = performance.now()
      const frame = (now: number) => {
        const t = (now - t0) / 1000
        // ink every segment the pen has passed
        let pen: Seg | null = null
        let part = 1
        while (next < segs.length && segs[next].at <= t) {
          const s = segs[next]
          part = s.len ? Math.min(1, ((t - s.at) * speed) / s.len) : 1
          mctx.lineWidth = s.w
          mctx.beginPath()
          mctx.moveTo(s.x0, s.y0)
          mctx.lineTo(s.x0 + (s.x1 - s.x0) * part, s.y0 + (s.y1 - s.y0) * part)
          mctx.stroke()
          pen = s
          if (part < 1) break
          next++
        }
        const finished = t >= DONE

        ctx.save()
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        ctx.clearRect(0, 0, cv.width, cv.height)
        ctx.restore()
        ctx.globalCompositeOperation = 'source-over'
        ctx.fillStyle = '#ff6b3d'
        ctx.fill(shape)
        if (!finished) {
          ctx.globalCompositeOperation = 'destination-in'
          ctx.save()
          ctx.setTransform(1, 0, 0, 1, 0, 0)
          ctx.drawImage(mask, 0, 0)
          ctx.restore()
        }
        // the pen tip: a hot point of light
        if (pen && !finished) {
          const x = pen.x0 + (pen.x1 - pen.x0) * part
          const y = pen.y0 + (pen.y1 - pen.y0) * part
          const R = Math.max(pen.w * 1.6, 70)
          ctx.globalCompositeOperation = 'lighter'
          const g = ctx.createRadialGradient(x, y, 0, x, y, R)
          g.addColorStop(0, 'rgba(255,236,220,0.95)')
          g.addColorStop(0.25, 'rgba(255,150,100,0.55)')
          g.addColorStop(1, 'rgba(255,107,61,0)')
          ctx.fillStyle = g
          ctx.fillRect(x - R, y - R, R * 2, R * 2)
        }
        ctx.globalCompositeOperation = 'source-over'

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
      <h1>{children}</h1>
    </div>
  )
}
