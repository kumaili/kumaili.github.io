import { useEffect, useRef, useState } from 'react'
import NeonSign from './NeonSign'
import { person } from './content'
import { PAGES, href } from './pages'

const asset = (f: string) => `${import.meta.env.BASE_URL}kairos/${f}`

// The towers, grown rather than built: the KAIROS seed-pod (its own outline, ribs
// and midrib), stretched tall, its lower half sunk into the ground haze.
const POD = 'M256 62C380 151 404 355 256 451C108 355 132 151 256 62Z'
const RIBS = [
  'M256 62C80 230 105 360 256 451', 'M256 62C125 230 145 360 256 451', 'M256 62C170 230 185 360 256 451',
  'M256 62C215 230 225 360 256 451', 'M256 62C305 230 305 360 256 451', 'M256 62C350 230 345 360 256 451',
  'M256 62C395 230 385 360 256 451',
]
// the pod split along its midrib: each half opens away from the other, hinged at the base
const LEFT = 'M256 451C108 355 132 151 256 62Z'
const RIGHT = 'M256 62C380 151 404 355 256 451Z'
const podAt = (x: number, ground: number, sx: number, sy: number) => `translate(${x - 256 * sx} ${ground - 330 * sy}) scale(${sx} ${sy})`
// three spires grouped at the right, their tips kept below the sign and clear of the atom
const MID = [[1640, 905, 0.36, 1.65], [1760, 910, 0.44, 1.95], [1868, 905, 0.33, 1.5]]
// the sun, with the atom round it, sits lower and further in than the sign
const SUN = [1350, 560]
// The atom, drawn as physics has it: not orbits but an orbital. These points are
// sampled from the probability density |psi|^2 of the hydrogen 3d(z^2) orbital,
// psi ~ r^2 e^(-r/3) (3cos^2(theta) - 1) in Bohr radii, by rejection sampling, then
// projected as seen from a little above: two lobes along the axis, a ring round the waist.
const ORBITAL = (() => {
  let seed = 23
  const r = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
  const L = 24, max = 100, k = 11 // box half-width, density bound, pixels per Bohr radius
  const pts: { x: number; y: number; g: number; a: number }[] = []
  const tilt = 0.32, ct = Math.cos(tilt), st = Math.sin(tilt) // seen from a little above, so the ring reads as a ring
  while (pts.length < 1800) {
    const x = (r() * 2 - 1) * L, y = (r() * 2 - 1) * L, z = (r() * 2 - 1) * L
    const rr = Math.hypot(x, y, z)
    if (rr === 0) continue
    const c = z / rr
    const density = rr ** 4 * Math.exp((-2 * rr) / 3) * (3 * c * c - 1) ** 2
    if (r() * max < density) pts.push({ x: SUN[0] + x * k, y: SUN[1] - (z * ct - y * st) * k, g: pts.length % 3, a: 0.35 + r() * 0.5 })
  }
  return pts
})()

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
  const pores = MID.flatMap(([x, g, sx, sy]) =>
    Array.from({ length: 10 }, () => {
      const ly = 110 + r() * 215
      const lx = 256 + (r() * 2 - 1) * half(ly) * 0.8
      return { cx: x + (lx - 256) * sx, cy: g + (ly - 330) * sy, rad: 1.6 + r() * 2.4, teal: r() < 0.6, d: 3 + r() * 6, t: -r() * 9 }
    }),
  )
  const spores = Array.from({ length: 16 }, () => ({ cx: 1500 + r() * 420, cy: 700 + r() * 380, rad: 1 + r() * 2.2, teal: r() < 0.5, d: 16 + r() * 22, t: -r() * 38, drift: (r() - 0.5) * 120 }))
  // more spores leaving each pod's tip as it opens
  MID.forEach(([x, g, , sy]) => {
    const tipY = g - (330 - 62) * sy
    for (let k = 0; k < 5; k++) spores.push({ cx: x + (r() - 0.5) * 40, cy: tipY + 20 + r() * 60, rad: 1 + r() * 1.8, teal: r() < 0.6, d: 9 + r() * 9, t: -r() * 18, drift: (r() - 0.5) * 220 })
  })
  return { pores, spores }
})()

// The landing, from KAIROS elements, each part in its own space: the long neon
// name alone at the top right; below and inside it, the sun with an atom drawn as
// an orbital (a hydrogen 3d(z^2) probability cloud, shimmering); three spires grown from the
// seed-pod form grouped at the right edge, slowly opening with light inside, a few
// spores rising; haze and fog over it all. It reacts: layers follow the pointer at
// different depths, scrolling pulls them apart and lifts the text away, hovering
// the sign makes it stutter. The site's motion switch stops all of it.
export default function Hero() {
  const ref = useRef<HTMLDivElement>(null)
  const kickRef = useRef<() => void>(() => {})
  // which page in the index is under the pointer or focus: the sky previews it
  const [preview, setPreview] = useState<string | null>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => el.classList.toggle('is-off', !e.isIntersecting))
    io.observe(el)
    const off = () => document.documentElement.dataset.motion === 'off'
    // pointer and scroll feed three variables; CSS turns them into depth
    let raf = 0, mx = 0, my = 0
    const apply = () => {
      raf = 0
      if (off()) { mx = 0; my = 0 }
      const r = el.getBoundingClientRect()
      const sy = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height)))
      el.style.setProperty('--mx', mx.toFixed(3))
      el.style.setProperty('--my', my.toFixed(3))
      el.style.setProperty('--sy', sy.toFixed(3))
    }
    const queue = () => { if (!raf) raf = requestAnimationFrame(apply) }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      mx = (e.clientX / innerWidth) * 2 - 1
      my = (e.clientY / innerHeight) * 2 - 1
      queue()
    }
    addEventListener('pointermove', onMove, { passive: true })
    addEventListener('scroll', queue, { passive: true })
    apply()
    return () => { io.disconnect(); removeEventListener('pointermove', onMove); removeEventListener('scroll', queue); cancelAnimationFrame(raf) }
  }, [])
  return (
    <header className="masthead" data-theme="vermilion-noir">
      <div className="hero" id="top" ref={ref} data-preview={preview ?? undefined}>
        <div className="scene" aria-hidden="true">
          <svg className="scene-svg" viewBox="0 0 1920 1080" preserveAspectRatio="xMaxYMid slice">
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
            {/* the atom: a hydrogen 3d(z\u00b2) orbital, a cloud of probability round the nucleus */}
            <g className="p p-orbits">
              <g className="orb o1">
                {[0, 1, 2].map((g) => (
                  <g key={g} className={`cloud c${g}`}>
                    {ORBITAL.filter((p) => p.g === g).map((p, i) => (
                      <circle key={i} cx={p.x.toFixed(1)} cy={p.y.toFixed(1)} r="1.4" opacity={p.a.toFixed(2)} />
                    ))}
                  </g>
                ))}
                {/* the nucleus: far too large to be to scale, but kept small */}
                <circle cx={SUN[0]} cy={SUN[1]} r="2.5" className="nucleus-pt" />
              </g>
              {/* the index previews each page's motif in the sun's place */}
              {PAGES.map((p) => (
                <g key={p.key} className={`orb pv${preview === p.key ? ' is-on' : ''}`}>
                  <image href={asset(p.motif)} x={SUN[0] - 220} y={SUN[1] - 220} width="440" height="440" />
                </g>
              ))}
            </g>
            <rect width="1920" height="1080" fill="url(#haze)" />
            {/* three grown towers: pod bodies with their ribs, roots at their feet, the figure among them */}
            <g className="p p-mid">
              <g className="mid">
                {MID.map(([x, g, sx, sy], i) => (
                  <g key={i} className="pod" transform={podAt(x, g, sx, sy)}>
                    {/* the light inside, showing as the pod opens */}
                    <path d={POD} className="inner" fill="url(#podlight)" opacity=".08">
                      <animate attributeName="opacity" values=".08;.9;.08" keyTimes="0;.5;1" dur={`${17 + i * 4}s`} begin={`${-i * 6}s`} repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" />
                    </path>
                    {[{ d: LEFT, ribs: RIBS.slice(0, 4), turn: -9 }, { d: RIGHT, ribs: RIBS.slice(4), turn: 9 }].map((h, side) => (
                      <g key={side} className="half">
                        <animateTransform attributeName="transform" type="rotate" values={`0 256 451;${h.turn} 256 451;0 256 451`} keyTimes="0;.5;1" dur={`${17 + i * 4}s`} begin={`${-i * 6}s`} repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" />
                        <path d={h.d} fill="url(#podfill)" className="shell" />
                        {h.ribs.map((d, k) => <path key={k} d={d} className="rib" />)}
                        {/* light rising through the ribs, like sap or signal */}
                        {h.ribs.map((d, k) => (
                          <path key={`g${k}`} d={d} pathLength={1} className={`rise ${(k + i + side) % 3 === 0 ? 'amber' : 'teal'}`} style={{ animationDuration: `${5 + ((k * 7 + i * 3 + side * 2) % 6)}s`, animationDelay: `${-((k * 1.9 + i * 1.3 + side) % 7)}s` }} />
                        ))}
                      </g>
                    ))}
                  </g>
                ))}
              </g>
              {/* the spires' living windows */}
              <g className="pores">
                {GLOW.pores.map((p, i) => (
                  <circle key={i} cx={p.cx} cy={p.cy} r={p.rad} className={p.teal ? 'teal' : 'amber'} style={{ animationDuration: `${p.d}s`, animationDelay: `${p.t}s` }} />
                ))}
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
          {/* light and dark: a slow shadow passing over, and back */}
          <span className="night" />
          <span className="fog f1" />
          <span className="fog f2" />
          <span className="fog f3" />
          <span className="sun-glow" />
          <span className="tint" />
          <span className="scene-shade" />
        </div>


        <div className="hero-in wrap">
          {/* the Urdu name: a long neon sign hung in the haze, no frame */}
          <div className="hero-neon" onPointerEnter={() => kickRef.current()}>
            <NeonSign className="big-neon" kickRef={kickRef} />
          </div>
          <div className="hero-text">
            <h1 className="hero-name" tabIndex={-1}>
              <span>Syed Ali</span> <span>Komail Raza</span>
            </h1>
            <p className="hero-role">{person.role}</p>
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
