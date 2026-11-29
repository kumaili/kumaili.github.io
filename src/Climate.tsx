import { useEffect, useRef, useState } from 'react'
import { animateOnView } from './reveal'
import frost from './data/frost_daily.json'
import winters from './data/winters.json'

// ERA5-Land hourly 2 m temperature, grid cell 51.0 N 11.5 E (Jena).
// Each ring is one winter, 15 October to 20 March; value = hours below 0 °C that day.

const STUDY = [2019, 2020, 2021, 2022, 2023]
const MONTHS = [
  { label: 'Oct', day: 8 },
  { label: 'Nov', day: 17 },
  { label: 'Dec', day: 47 },
  { label: 'Jan', day: 78 },
  { label: 'Feb', day: 109 },
  { label: 'Mar', day: 137 },
]

// Frost glows on the dark: deep teal for an hour or two, near-white for a full day below 0 °C.
const ICE = [
  [29, 63, 70],
  [47, 111, 122],
  [79, 169, 181],
  [143, 214, 223],
  [223, 247, 250],
]
function frostColor(hours: number) {
  if (hours <= 0) return null
  const x = (Math.min(hours, 24) / 24) * (ICE.length - 1)
  const i = Math.min(Math.floor(x), ICE.length - 2)
  const k = x - i
  const rgb = ICE[i].map((v, j) => Math.round(v + (ICE[i + 1][j] - v) * k))
  return `rgb(${rgb.join(',')})`
}

export function FrostRings() {
  const ref = useRef<HTMLCanvasElement>(null)
  const [hover, setHover] = useState<{ w: number; day: number; h: number } | null>(null)
  const geo = useRef({ cx: 0, cy: 0, r0: 0, dr: 0, size: 0 })

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    let progress = 0
    const draw = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const size = rect.width
      canvas.width = Math.round(size * dpr)
      canvas.height = Math.round(size * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, size, size)
      const cx = size / 2
      const cy = size / 2
      const n = frost.winters.length
      const r0 = size * 0.1
      const rMax = size * 0.42
      const dr = (rMax - r0) / n
      geo.current = { cx, cy, r0, dr, size }
      // The season runs clockwise from the top; a small gap marks summer.
      const gap = 0.35
      const span = Math.PI * 2 - gap
      const a0 = -Math.PI / 2 + gap / 2
      const per = span / frost.days
      const shown = Math.ceil(progress * frost.winters.length)
      frost.winters.forEach((wt, i) => {
        if (i >= shown) return
        const r = r0 + i * dr
        wt.d.forEach((h, k) => {
          const col = frostColor(h)
          if (!col) return
          ctx.strokeStyle = col
          ctx.lineWidth = dr * 0.92
          ctx.beginPath()
          ctx.arc(cx, cy, r + dr / 2, a0 + k * per, a0 + (k + 1) * per + 0.002)
          ctx.stroke()
        })
        // The five sampled winters are marked in the summer gap, not over the data.
        if (STUDY.includes(wt.w)) {
          ctx.strokeStyle = '#e0a526'
          ctx.lineWidth = dr * 0.92
          ctx.beginPath()
          ctx.arc(cx, cy, r + dr / 2, a0 - gap + 0.04, a0 - 0.04)
          ctx.stroke()
        }
      })
      // 1 January spoke.
      const aj = a0 + frost.jan1 * per
      ctx.strokeStyle = 'rgba(237,230,218,0.45)'
      ctx.lineWidth = 1
      ctx.setLineDash([3, 3])
      ctx.beginPath()
      ctx.moveTo(cx + Math.cos(aj) * (r0 - 6), cy + Math.sin(aj) * (r0 - 6))
      ctx.lineTo(cx + Math.cos(aj) * (rMax + 8), cy + Math.sin(aj) * (rMax + 8))
      ctx.stroke()
      ctx.setLineDash([])
      // Month ticks.
      ctx.fillStyle = '#9fb0ae'
      ctx.font = `${size < 420 ? 9 : 11}px "Bricolage Grotesque Variable", sans-serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      MONTHS.forEach((m) => {
        const a = a0 + m.day * per
        ctx.fillText(m.label, cx + Math.cos(a) * (rMax + 14), cy + Math.sin(a) * (rMax + 14))
      })
      // Year labels down the summer gap.
      ctx.font = `${size < 420 ? 8 : 10}px "Bricolage Grotesque Variable", sans-serif`
      ;[1961, 1980, 2000].forEach((yr) => {
        const i = frost.winters.findIndex((wt) => wt.w === yr)
        if (i >= 0) ctx.fillText(String(yr), cx, cy - (r0 + i * dr + dr / 2))
      })
      ctx.fillText('2025', cx, cy - (rMax + 9))
      // Thin gold rims on the sampled winters, so the gap marks connect to their rings.
      frost.winters.forEach((wt, i) => {
        if (!STUDY.includes(wt.w) || i >= shown) return
        ctx.strokeStyle = 'rgba(224,165,38,0.8)'
        ctx.lineWidth = 0.8
        ctx.beginPath()
        ctx.arc(cx, cy, r0 + (i + 1) * dr, a0, a0 + span)
        ctx.stroke()
      })
    }
    draw()
    const stop = animateOnView(canvas, 1800, (p) => {
      progress = p
      draw()
    })
    const ro = new ResizeObserver(draw)
    ro.observe(canvas)
    return () => {
      ro.disconnect()
      stop()
    }
  }, [])

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const { cx, cy, r0, dr } = geo.current
    const x = e.clientX - rect.left - cx
    const y = e.clientY - rect.top - cy
    const r = Math.hypot(x, y)
    const i = Math.floor((r - r0) / dr)
    if (i < 0 || i >= frost.winters.length) return setHover(null)
    const gap = 0.35
    let a = Math.atan2(y, x) + Math.PI / 2 - gap / 2
    if (a < 0) a += Math.PI * 2
    const k = Math.floor((a / (Math.PI * 2 - gap)) * frost.days)
    if (k < 0 || k >= frost.days) return setHover(null)
    const wt = frost.winters[i]
    setHover({ w: wt.w, day: k, h: wt.d[k] })
  }

  const dayLabel = (k: number) => {
    const d = new Date(2001, 9, 15 + k)
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
  }

  return (
    <figure className="figure wide" data-reveal>
      <canvas
        ref={ref}
        className="rings"
        role="img"
        aria-label="Sixty-five winters in Jena, 1961 to 2025, as rings. Frost hours have become fewer; the five sampled winters, 2019 to 2023, are marked in gold."
        onPointerMove={onMove}
        onPointerDown={onMove}
        onPointerLeave={() => setHover(null)}
      />
      <div className="ramp-key" aria-hidden="true">
        <span>Hours below 0 °C that day</span>
        {[1, 6, 12, 18, 24].map((h) => (
          <span key={h} className="ramp-step">
            <span className="ramp-sw" style={{ background: frostColor(h) ?? 'transparent' }} />
            {h}
          </span>
        ))}
      </div>
      <figcaption>
        <span className="tag tag-measured">measured</span> <b>Fig. 7</b> Sixty-five winters in Jena. Each ring is one
        winter, 15 October to 20 March, from 1961 at the centre to 2025 at the edge; brighter means more hours below 0 °C
        that day. Gold, in the gap at the top: the five winters I sampled. Dashed spoke: 1 January.
        <span className="readout" aria-live="polite">
          {hover ? (
            <>
              Winter {hover.w - 1}/{String(hover.w).slice(2)}, {dayLabel(hover.day)}: {hover.h} frost{' '}
              {hover.h === 1 ? 'hour' : 'hours'}
            </>
          ) : (
            <>Point at or tap a ring to read a day.</>
          )}
        </span>
        <span className="source">Data: ERA5-Land hourly 2 m temperature, grid cell 51.0° N 11.5° E.</span>
      </figcaption>
    </figure>
  )
}

// The five sampled winters, frost split at 1 January: the timing of the cold.
export function StudyWinters() {
  const rows = winters.filter((w) => STUDY.includes(w.w))
  const max = Math.max(...rows.map((r) => r.frost))
  return (
    <figure className="figure" data-reveal>
      <ul className="winters" aria-label="Frost hours in the five sampled winters, before and after 1 January">
        {rows.map((r) => {
          const before = Math.round(r.frost * (1 - r.after))
          const after = r.frost - before
          return (
            <li key={r.w}>
              <span className="w-year">{r.w}</span>
              <span className="w-bar" style={{ width: `${(r.frost / max) * 100}%` }}>
                <span className="w-before" style={{ flexGrow: before }} title={`${before} h before 1 January`} />
                <span className="w-after" style={{ flexGrow: after }} title={`${after} h after 1 January`} />
              </span>
              <span className="w-num">
                {r.frost} h, {Math.round(r.after * 100)}% after 1 Jan
              </span>
            </li>
          )
        })}
      </ul>
      <figcaption>
        <span className="tag tag-measured">measured</span> <b>Fig. 8</b> Frost hours, October to March, in the five
        winters I sampled. Teal: before 1 January; pale: after. A winter is named by the year of its spring. All five
        had fewer frost hours than the 1961–1990 average of about 1,330.
      </figcaption>
    </figure>
  )
}
