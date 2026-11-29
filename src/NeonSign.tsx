import { useEffect, useId, useRef } from 'react'
import ink from './data/nastaliq.json'

// The Urdu name revealed along its pen strokes: words right to left, dots after.
const PEN = (() => {
  const out: { pts: string; w: number; len: number; delay: number; dur: number }[] = []
  // pen speed chosen so the whole name takes about 1.5 seconds
  let total = 0
  for (const word of ink.words) for (const s of word) for (let i = 3; i < s.length; i += 3) total += Math.hypot(s[i] - s[i - 3], s[i + 1] - s[i - 2])
  const speed = total / 1.5
  let clock = 0.35
  ink.words.forEach((strokes, wi) => {
    if (wi > 0) clock += 0.12
    strokes.forEach((s, si) => {
      if (si > 0) clock += 0.03
      const pts: string[] = []
      let len = 0, rsum = 0
      for (let i = 0; i < s.length; i += 3) {
        pts.push(`${s[i]},${s[i + 1]}`)
        rsum += s[i + 2]
        if (i) len += Math.hypot(s[i] - s[i - 3], s[i + 1] - s[i - 2])
      }
      const n = s.length / 3
      const dur = Math.max(0.04, len / speed)
      out.push({ pts: n === 2 && len === 0 ? `${pts[0]} ${s[0] + 1},${s[1]}` : pts.join(' '), w: (rsum / n) * 2.6, len, delay: clock, dur })
      clock += dur
    })
  })
  return out
})()

// A proper neon sign of the Urdu name: glass tubes bent along each pen stroke,
// dark when unlit, with coloured gas, a white-hot core and a halo, hung with no
// frame. The gas fills the tubes in writing order, then the
// whole sign flickers like an ageing sign: a faint hum, double blinks, a brown-out.

const TUBES = PEN
const NV = ink.viewBox
const PAD = 160
const NEON_BOX = [NV[0] - PAD, NV[1] - PAD, NV[2] + PAD * 2, NV[3] + PAD * 2]

export default function NeonSign({ hot = '#ff6b3d', className, kickRef }: { hot?: string; className?: string; kickRef?: React.MutableRefObject<() => void> }) {
  const ref = useRef<HTMLDivElement>(null)
  const id = `ns${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) { el.style.setProperty('--lit', '1'); return }
    // the site-wide motion switch holds the sign steady while it is off
    const off = () => document.documentElement.dataset.motion === 'off'
    let alive = true
    const timers: number[] = []
    const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(() => alive && fn(), ms))
    const set = (v: number, ms = 0) => { el.style.setProperty('--lit-t', `${ms}ms`); el.style.setProperty('--lit', String(off() ? 1 : v)) }
    // a small library of faults; one is picked at random every few seconds
    const faults = [
      () => { set(0.55); at(60, () => set(1)); at(130, () => set(0.6)); at(200, () => set(1)) }, // double blink
      () => { set(0.7, 80); at(280, () => set(0.55)); at(360, () => set(0.85)); at(460, () => set(0.6)); at(560, () => set(1, 260)) }, // brown-out
      () => { set(0.85); at(50, () => set(1)); at(100, () => set(0.9)); at(150, () => set(1)) }, // hum
      () => { set(0.5, 40); at(120, () => set(1, 120)) }, // dip
    ]
    const loop = () => { faults[Math.random() < 0.45 ? 2 : Math.floor(Math.random() * 4)](); at(4000 + Math.random() * 7000, loop) }
    // ignition: tubes fill (CSS), then two catches before it holds
    const lastPen = PEN[PEN.length - 1]
    const lit = (lastPen.delay + lastPen.dur) * 1000
    at(lit + 120, () => { set(0.55); at(80, () => set(1)); at(170, () => set(0.6)); at(250, () => set(1)); at(2600, loop) })
    if (kickRef) kickRef.current = () => { set(0.5); at(90, () => set(1, 300)) }
    return () => { alive = false; timers.forEach(clearTimeout) }
  }, [kickRef])
  const lines = (cls: string, w: number) => TUBES.map((s, i) => (
    <polyline key={i} className={cls} points={s.pts} pathLength={1} fill="none" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" style={{ animationDelay: `${s.delay}s`, animationDuration: `${Math.max(0.06, s.dur * 1.1)}s` }} />
  ))
  return (
    <div className={`neon-sign ${className ?? ''}`} ref={ref} style={{ '--hot': hot } as React.CSSProperties}>
      <svg viewBox={NEON_BOX.join(' ')} role="img" aria-label="سید علی کمیل رضا" lang="ur">
        <defs>
          <filter id={id} x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="55" /></filter>
        </defs>
        {/* the glass, visible even when the gas is dark */}
        <g className="glass" stroke="#3b1a12">{lines('', 74)}</g>
        <g className="lit">
          <g filter={`url(#${id})`} opacity="0.75" stroke="var(--hot)">{lines('tube', 230)}</g>
          <g stroke="var(--hot)">{lines('tube', 66)}</g>
          <g stroke="#fff2e4">{lines('tube', 22)}</g>
        </g>
      </svg>
    </div>
  )
}

