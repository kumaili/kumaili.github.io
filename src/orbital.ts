// The atom, drawn as physics has it: not orbits but an orbital. Each dot is one
// place the electron of a hydrogen atom in its 3d(z^2) state could be found,
// sampled from the probability density |psi|^2, with
// psi ~ r^2 e^(-r/3) (3cos^2(theta) - 1) in Bohr radii. A dot lives a few seconds
// and is replaced by a fresh sample, so the cloud is always being redrawn from the
// same distribution: two lobes along the axis and a ring round the waist. The
// view tumbles slowly, and the pointer, coming near, quickens it.

export type OrbitalInput = {
  // eased pointer (-1..1), scroll progress (0..1), and the pointer in client pixels
  mx: number
  my: number
  sy: number
  px: number | null
  py: number | null
}

const SUN = [1350, 560] // where the atom sits in the scene's viewBox
const K = 11 // viewBox units per Bohr radius
const COUNT = 2400

function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
}

// rejection sampling from |psi|^2 inside a box 24 Bohr radii each way
function sampler(rand: () => number) {
  const L = 24, max = 100
  return () => {
    for (;;) {
      const x = (rand() * 2 - 1) * L, y = (rand() * 2 - 1) * L, z = (rand() * 2 - 1) * L
      const r = Math.hypot(x, y, z)
      if (r === 0) continue
      const c = z / r
      if (rand() * max < r ** 4 * Math.exp((-2 * r) / 3) * (3 * c * c - 1) ** 2) return [x, y, z]
    }
  }
}

// soft round dots in the scene's colours, drawn once and stamped
function sprite(color: string) {
  const c = document.createElement('canvas')
  c.width = c.height = 32
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(16, 16, 0, 16, 16, 16)
  grad.addColorStop(0, color)
  grad.addColorStop(0.45, color)
  grad.addColorStop(0.6, color + '66')
  grad.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 32, 32)
  return c
}

export function startOrbital(canvas: HTMLCanvasElement, svg: SVGSVGElement, hero: HTMLElement, input: () => OrbitalInput) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return () => {}
  const rand = seeded(23)
  const sample = sampler(rand)
  // pale warm white and gold, with a few cold-blue sparks, so the cloud reads against the sun
  const sprites = ['#fff1dc', '#ffd59a', '#bfe9ff'].map(sprite)
  const dots = Array.from({ length: COUNT }, () => {
    const [x, y, z] = sample()
    const life = 2 + rand() * 4
    return { x, y, z, life, age: rand() * life, tint: rand() < 0.14 ? 2 : rand() < 0.5 ? 1 : 0, a: 0.45 + rand() * 0.55 }
  })

  let w = 0, h = 0, dpr = 1, scaleVar = 1
  const resize = () => {
    dpr = Math.min(2, window.devicePixelRatio || 1)
    const r = canvas.getBoundingClientRect()
    w = r.width
    h = r.height
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    scaleVar = parseFloat(getComputedStyle(canvas).getPropertyValue('--orb-scale')) || 1
  }
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  resize()

  const still = () => document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches
  let excite = 0, t = 0, last = 0, raf = 0

  const draw = (dt: number) => {
    const inp = input()
    const box = canvas.getBoundingClientRect()
    const m = svg.getScreenCTM()
    if (!m || w === 0) return
    // the atom moves with its layer in the scene: the same depth as the sky's sun
    const u = m.a
    const cx = m.e - box.left + (SUN[0] + inp.mx * -26) * u
    const cy = m.f - box.top + (SUN[1] + inp.my * -14 + inp.sy * 100) * u
    const k = K * u * scaleVar

    // the pointer near the atom excites the picture: faster, brighter, a little larger
    let target = 0
    if (inp.px !== null && inp.py !== null) {
      const d = Math.hypot(inp.px - box.left - cx, inp.py - box.top - cy)
      target = Math.max(0, Math.min(1, 1.6 - d / (k * 14)))
    }
    excite += (target - excite) * (1 - Math.exp(-dt * 3))
    t += dt * (1 + excite * 1.5)

    // the view: the axis nods towards and away from us and rolls a little, and the pointer leans it
    // kept within about 5 to 30 degrees, so the lobes and the ring always read
    const tilt = 0.3 + 0.22 * Math.sin(t * 0.09)
    const roll = 0.22 * Math.sin(t * 0.053 + 1.3) + inp.mx * 0.12
    const ct = Math.cos(tilt), st = Math.sin(tilt), cr = Math.cos(roll), sr = Math.sin(roll)
    const swell = k * (1 + excite * 0.06 + 0.015 * Math.sin(t * 0.8))

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)
    // a faint warmth at the heart, breathing
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, k * 9)
    glow.addColorStop(0, `rgba(247,198,99,${0.1 + excite * 0.12 + 0.03 * Math.sin(t * 0.7)})`)
    glow.addColorStop(1, 'rgba(247,198,99,0)')
    ctx.fillStyle = glow
    ctx.fillRect(cx - k * 9, cy - k * 9, k * 18, k * 18)

    const rate = 1 + excite * 2.5
    const fade = 0.8 + excite * 0.3
    for (const p of dots) {
      if (dt > 0) {
        p.age += dt * rate
        if (p.age >= p.life) {
          const [x, y, z] = sample()
          p.x = x; p.y = y; p.z = z
          p.age = 0
          p.life = 2 + rand() * 4
        }
      }
      const zs = p.z * ct - p.y * st
      const depth = p.z * st + p.y * ct // towards the viewer is positive
      const persp = 1 + depth * 0.01
      const X = (p.x * cr + zs * sr) * persp
      const Y = (p.x * sr - zs * cr) * persp
      const life = dt > 0 || !still() ? Math.sin((Math.PI * p.age) / p.life) : 0.8
      const alpha = p.a * life * fade * (0.75 + depth * 0.012)
      if (alpha <= 0.02) continue
      const size = (3.4 + depth * 0.07) * u * (1 + excite * 0.25)
      ctx.globalAlpha = Math.min(1, alpha)
      ctx.drawImage(sprites[p.tint], cx + X * swell - size / 2, cy + Y * swell - size / 2, size, size)
    }
    ctx.globalAlpha = 1
    // the nucleus: far too large to be to scale, but kept small
    const n = ctx.createRadialGradient(cx, cy, 0, cx, cy, 7 * u * 1.4)
    n.addColorStop(0, 'rgba(255,243,230,1)')
    n.addColorStop(0.25, 'rgba(247,198,99,0.8)')
    n.addColorStop(1, 'rgba(241,143,97,0)')
    ctx.fillStyle = n
    ctx.beginPath()
    ctx.arc(cx, cy, 7 * u * 1.4, 0, Math.PI * 2)
    ctx.fill()
  }

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame)
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
    last = now
    if (hero.classList.contains('is-off') || canvas.offsetParent === null) return
    draw(still() ? 0 : dt)
  }
  raf = requestAnimationFrame(frame)
  return () => {
    cancelAnimationFrame(raf)
    ro.disconnect()
  }
}
