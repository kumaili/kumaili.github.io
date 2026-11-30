import { useEffect, useRef, useState } from 'react'
import { person } from './content'
import { PAGES, href } from './pages'
import { startOrbital, type OrbitalInput } from './orbital'

const asset = (f: string) => `${import.meta.env.BASE_URL}kairos/${f}`

// The towers, grown rather than built: the KAIROS seed-pod (its own outline, ribs
// and midrib), stretched tall, its lower half sunk into the ground haze.
const POD = 'M256 62C380 151 404 355 256 451C108 355 132 151 256 62Z'
const RIBS = [
  'M256 62C80 230 105 360 256 451', 'M256 62C125 230 145 360 256 451', 'M256 62C170 230 185 360 256 451',
  'M256 62C215 230 225 360 256 451', 'M256 62C305 230 305 360 256 451', 'M256 62C350 230 345 360 256 451',
  'M256 62C395 230 385 360 256 451',
]
// the pod split along its midrib into two valves
const LEFT = 'M256 451C108 355 132 151 256 62Z'
const RIGHT = 'M256 62C380 151 404 355 256 451Z'
// Paths are redrawn at each pod's own scale with the base at 0,0, so a valve can
// swing about its base by a true angle (rotating inside a squashed scale flattened it).
const at = (d: string, sx: number, sy: number) => {
  let i = 0
  return d.replace(/-?\d+(\.\d+)?/g, (n) => (i++ % 2 === 0 ? (+n - 256) * sx : (+n - 451) * sy).toFixed(1))
}
// The pods, spread from the open middle to the right edge, bases sunk in the ground
// haze. Each blooms on its own slow cycle: the valves part (left and right by their
// own angles), the light inside and the seeds on the central column show, and they
// close again. Phases put most of them open at first paint and when motion is off.
const BASE = 1010
const PODS = [
  { x: 1075, tip: 560, w: 0.52, open: [15, 7], dur: 26, phase: 0.5 },
  { x: 1235, tip: 720, w: 0.42, open: [7, 13], dur: 21, phase: 0.42 },
  { x: 1650, tip: 470, w: 0.54, open: [13, 7], dur: 31, phase: 0.58 },
  { x: 1840, tip: 610, w: 0.44, open: [6, 12], dur: 24, phase: 0.45 },
].map((p) => {
  const sy = (BASE - p.tip) / 389
  return { ...p, sy, h: BASE - p.tip }
})
// the sun, with the atom round it (drawn in orbital.ts), sits lower and further in than the sign
const SUN = [1350, 560]

// Bioluminescence, placed once from a fixed seed: pores glowing on the spires, and
// spores drifting up through the haze.
function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
}
const GLOW = (() => {
  const r = seeded(11)
  // the pod's half-width at a height of its own outline (62 at the tip, 451 at the base)
  const half = (y: number) => 128 * Math.pow(Math.sin((Math.PI * (y - 62)) / 389), 0.85)
  const pores = PODS.map((p) =>
    Array.from({ length: 9 }, () => {
      const ly = 110 + r() * 215
      const lx = 256 + (r() * 2 - 1) * half(ly) * 0.8
      return { cx: (lx - 256) * p.w, cy: (ly - 451) * p.sy, side: lx < 256 ? 0 : 1, rad: 1.6 + r() * 2.2, teal: r() < 0.6, d: 3 + r() * 6, t: -r() * 9 }
    }),
  )
  // seeds along the central column, shown when the valves part
  const seeds = PODS.map((p) => Array.from({ length: 7 }, (_, k) => ({ cy: -p.h * (0.22 + k * 0.1), rad: 2.2 + r() * 1.4 })))
  const spores = Array.from({ length: 16 }, () => ({ cx: 1000 + r() * 920, cy: 720 + r() * 360, rad: 1 + r() * 2.2, teal: r() < 0.5, d: 16 + r() * 22, t: -r() * 38, drift: (r() - 0.5) * 120 }))
  // more spores leaving each pod's mouth as it opens
  PODS.forEach((p) => {
    for (let k = 0; k < 5; k++) spores.push({ cx: p.x + (r() - 0.5) * 40, cy: p.tip + 20 + r() * 60, rad: 1 + r() * 1.8, teal: r() < 0.6, d: 9 + r() * 9, t: -r() * 18, drift: (r() - 0.5) * 220 })
  })
  return { pores, seeds, spores }
})()

// The landing, from KAIROS elements: the two names across the top, Latin at the
// left and the neon Nastaliq at the right; between and below them the sun with an
// atom drawn as an orbital (a hydrogen 3d(z^2) probability cloud); seed pods from
// the middle to the right edge, blooming open in turn, spores rising; haze and fog
// over it all. It reacts: layers follow the pointer at
// different depths, scrolling pulls them apart and lifts the text away, hovering
// the sign makes it stutter. The site's motion switch stops all of it.
export default function Hero() {
  const ref = useRef<HTMLDivElement>(null)
  // which page in the index is under the pointer or focus: the sky previews it
  const [preview, setPreview] = useState<string | null>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => el.classList.toggle('is-off', !e.isIntersecting))
    io.observe(el)
    const off = () => document.documentElement.dataset.motion === 'off'
    // Pointer and scroll feed a few variables that CSS turns into depth. They are
    // eased every frame towards where the pointer is, so the scene glides after it
    // rather than jumping or restarting a transition on each move.
    const state: OrbitalInput & { aim: number } = { mx: 0, my: 0, sy: 0, px: null, py: null, aim: 0 }
    let tx = 0, ty = 0, ta = 0, raf = 0, last = 0
    const scrolled = () => {
      const r = el.getBoundingClientRect()
      return Math.min(1, Math.max(0, -r.top / Math.max(1, r.height)))
    }
    const tick = (now: number) => {
      raf = 0
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60
      last = now
      const still = off()
      const ease = still ? 1 : 1 - Math.exp(-dt * 4.5)
      const goals = still ? [0, 0, 0] : [tx, ty, ta]
      state.mx += (goals[0] - state.mx) * ease
      state.my += (goals[1] - state.my) * ease
      state.aim += (goals[2] - state.aim) * ease
      const s = scrolled()
      state.sy += (s - state.sy) * (still ? 1 : 1 - Math.exp(-dt * 12))
      el.style.setProperty('--mx', state.mx.toFixed(4))
      el.style.setProperty('--my', state.my.toFixed(4))
      el.style.setProperty('--sy', state.sy.toFixed(4))
      el.style.setProperty('--aim', state.aim.toFixed(4))
      const moving = Math.abs(goals[0] - state.mx) + Math.abs(goals[1] - state.my) + Math.abs(goals[2] - state.aim) + Math.abs(s - state.sy) > 0.002
      if (moving) raf = requestAnimationFrame(tick)
      else last = 0
    }
    const queue = () => { if (!raf) raf = requestAnimationFrame(tick) }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      tx = (e.clientX / innerWidth) * 2 - 1
      ty = (e.clientY / innerHeight) * 2 - 1
      ta = 1
      state.px = e.clientX
      state.py = e.clientY
      queue()
    }
    const onLeave = () => { ta = 0; state.px = state.py = null; queue() }
    addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    addEventListener('scroll', queue, { passive: true })
    queue()
    const stopOrbital = canvasRef.current && svgRef.current ? startOrbital(canvasRef.current, svgRef.current, el, () => state) : () => {}
    return () => {
      io.disconnect()
      removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      removeEventListener('scroll', queue)
      cancelAnimationFrame(raf)
      stopOrbital()
    }
  }, [])
  return (
    <header className="masthead" data-theme="vermilion-noir">
      <div className="hero" id="top" ref={ref} data-preview={preview ?? undefined}>
        <div className="scene" aria-hidden="true">
          <svg ref={svgRef} className="scene-svg" viewBox="0 0 1920 1080" preserveAspectRatio="xMaxYMid slice">
            <defs>
              <linearGradient id="haze" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#D85A3D" stopOpacity="0" />
                <stop offset=".55" stopColor="#D85A3D" stopOpacity=".28" />
                <stop offset="1" stopColor="#7E2425" stopOpacity=".6" />
              </linearGradient>
              {/* the pods darken upwards and warm towards their feet in the ground haze */}
              <linearGradient id="podfill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#1e0c0b" />
                <stop offset=".55" stopColor="#331412" />
                <stop offset=".8" stopColor="#6a2620" />
              </linearGradient>
              <linearGradient id="nightfall" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#120818" stopOpacity=".72" />
                <stop offset=".45" stopColor="#1a0a16" stopOpacity=".35" />
                <stop offset=".8" stopColor="#100b0d" stopOpacity="0" />
              </linearGradient>
              <radialGradient id="podlight" cx="50%" cy="42%" r="55%">
                <stop offset="0" stopColor="#bff3f6" />
                <stop offset=".35" stopColor="#5fd0dc" stopOpacity=".85" />
                <stop offset=".7" stopColor="#f7c663" stopOpacity=".35" />
                <stop offset="1" stopColor="#f7c663" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#100b0d" stopOpacity="0" />
                <stop offset=".45" stopColor="#100b0d" stopOpacity=".85" />
                <stop offset="1" stopColor="#100b0d" />
              </linearGradient>
              <filter id="soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.6" /></filter>
              {/* a slow liquid shimmer, like air over heat */}
              <filter id="flow" x="-5%" y="-5%" width="110%" height="110%">
                <feTurbulence type="fractalNoise" baseFrequency="0.0022 0.006" numOctaves="2" seed="4">
                  <animate attributeName="baseFrequency" dur="40s" values="0.0022 0.006;0.003 0.0085;0.0022 0.006" repeatCount="indefinite" />
                </feTurbulence>
                <feDisplacementMap in="SourceGraphic" scale="34" />
              </filter>
            </defs>
            {/* the sky: the Vermilion Noir atmosphere, its sun at 1390, 430 */}
            <g className="p p-sky">
              <g className="sky flowing">
                <image href={asset('atmosphere--vermilion-noir--1920.webp')} x="-387" y="0" width="2400" height="1400" preserveAspectRatio="none" />
              </g>
            </g>
            {/* night falling over the sky, violet at the top */}
            <rect width="1920" height="1080" fill="url(#nightfall)" />
            {/* the atom is drawn on the canvas below; the index previews each page's motif in the sun's place */}
            <g className="p p-orbits">
              {PAGES.map((p) => (
                <g key={p.key} className={`orb pv${preview === p.key ? ' is-on' : ''}`}>
                  <image href={asset(p.motif)} x={SUN[0] - 220} y={SUN[1] - 220} width="440" height="440" />
                </g>
              ))}
            </g>
            <rect width="1920" height="1080" fill="url(#haze)" />
            {/* the pods: a column of light and seeds inside two valves that part and close */}
            <g className="p p-mid">
              <g className="mid">
                {PODS.map((p, i) => {
                  const spline = '.45 0 .55 1;0 0 1 1;.45 0 .55 1'
                  const timing = { keyTimes: '0;.32;.7;1', dur: `${p.dur}s`, begin: `${-p.phase * p.dur}s`, repeatCount: 'indefinite', calcMode: 'spline', keySplines: spline }
                  return (
                    <g key={i} className={`pod p${i}`} transform={`translate(${p.x} ${BASE})`} style={{ '--at': ((p.x / 1920) * 2 - 1).toFixed(2), transformOrigin: `${p.x}px ${BASE}px` } as React.CSSProperties}>
                      <path d={at(POD, p.w * 0.55, p.sy * 0.97)} className="inner" fill="url(#podlight)" opacity=".1">
                        <animate attributeName="opacity" values=".1;.95;.95;.1" {...timing} />
                      </path>
                      <line x1="0" y1={-p.h * 0.12} x2="0" y2={-p.h * 0.9} className="column" />
                      {GLOW.seeds[i].map((sd, k) => <circle key={k} cx="0" cy={sd.cy.toFixed(1)} r={sd.rad.toFixed(1)} className="seed" />)}
                      {[{ d: LEFT, ribs: RIBS.slice(0, 4), turn: -p.open[0] }, { d: RIGHT, ribs: RIBS.slice(4), turn: p.open[1] }].map((v, side) => (
                        <g key={side} className="valve">
                          <animateTransform attributeName="transform" type="rotate" values={`0;${v.turn};${v.turn};0`} {...timing} />
                          <path d={at(v.d, p.w, p.sy)} fill="url(#podfill)" className="shell" />
                          {v.ribs.map((d, k) => <path key={k} d={at(d, p.w, p.sy)} className="rib" />)}
                          {/* light rising through the ribs, like sap */}
                          {v.ribs.map((d, k) => (
                            <path key={`g${k}`} d={at(d, p.w, p.sy)} pathLength={1} className={`rise ${(k + i + side) % 3 === 0 ? 'amber' : 'teal'}`} style={{ animationDuration: `${5 + ((k * 7 + i * 3 + side * 2) % 6)}s`, animationDelay: `${-((k * 1.9 + i * 1.3 + side) % 7)}s` }} />
                          ))}
                          <g className="pores">
                            {GLOW.pores[i].filter((o) => o.side === side).map((o, k) => (
                              <circle key={k} cx={o.cx.toFixed(1)} cy={o.cy.toFixed(1)} r={o.rad.toFixed(1)} className={o.teal ? 'teal' : 'amber'} style={{ animationDuration: `${o.d}s`, animationDelay: `${o.t}s` }} />
                            ))}
                          </g>
                        </g>
                      ))}
                    </g>
                  )
                })}
              </g>
            </g>
            <rect y="720" width="1920" height="360" fill="url(#haze)" opacity=".75" />
            <rect y="840" width="1920" height="240" fill="url(#ground)" />
            {/* spores drifting up through the haze */}
            <g className="p p-spores">
              {GLOW.spores.map((p, i) => (
                <circle key={i} cx={p.cx} cy={p.cy} r={p.rad} className={`spore ${p.teal ? 'teal' : 'amber'}`} style={{ animationDuration: `${p.d}s`, animationDelay: `${p.t}s`, ['--drift' as string]: `${p.drift}px` }} />
              ))}
            </g>
          </svg>
          <canvas ref={canvasRef} className="orbital" />
          {/* light and dark: a slow shadow passing over, and back */}
          <span className="night" />
          <span className="fog f1" />
          <span className="fog f2" />
          <span className="fog f3" />
          <span className="sun-glow" />
          <span className="tint" />
          <span className="scene-shade" />
        </div>


        {/* The two names as ticker tape: the Latin on cream tape running leftwards, the
            Urdu in neon Nastaliq on dark glass running rightwards, so each enters from
            the side its script is read from. The h1 below carries the name for readers. */}
        <div className="tapes" aria-hidden="true">
          <div className="ticker en">
            <div className="ticker-track">
              {Array.from({ length: 6 }, (_, i) => (
                <span key={i}>Syed Ali Komail Raza<i /></span>
              ))}
            </div>
          </div>
          <div className="ticker ur">
            <div className="ticker-track">
              {Array.from({ length: 8 }, (_, i) => (
                <span key={i} lang="ur" dir="rtl" style={{ animationDelay: `${i * 2.2}s` }}>سید علی کمیل رضا</span>
              ))}
            </div>
          </div>
        </div>
        <div className="hero-in wrap">
          <div className="hero-id">
            <h1 className="hero-name" tabIndex={-1}>
              <span>Syed Ali</span> <span>Komail Raza</span>
            </h1>
            <p className="hero-role">{person.role}</p>
          </div>
          <div className="hero-body">
            {/* the owner's own line, from their notes */}
            <div className="hero-quote">
              <p>If we are only one flicker in the dark, let it be kind.</p>
            </div>
            <div className="actions">
              <a className="button" href="#/work">
                See the work
              </a>
              <a className="button secondary" href="#/contact">
                Get in touch
              </a>
            </div>
          </div>
        </div>
        {/* the index: every page, one line each */}
        <nav className="hero-index wrap" aria-label="Page index" onPointerLeave={() => setPreview(null)} onBlur={() => setPreview(null)}>
          {PAGES.map((p, i) => (
            <a key={p.key} href={href(p.key)} onPointerEnter={() => setPreview(p.key)} onFocus={() => setPreview(p.key)}>
              <span className="hi-num">{String(i + 1).padStart(2, '0')}</span>
              <span className="hi-label">{p.label}</span>
              <span className="hi-line">{p.line}</span>
            </a>
          ))}
        </nav>
      </div>
    </header>
  )
}
