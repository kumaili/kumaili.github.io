import { useEffect, useRef, useState } from 'react'

// Real genera found on leaves. The links between them are illustrative:
// they are drawn the way a co-occurrence network looks, not from data.
const MODULES: { genera: string[]; anchor: [number, number] }[] = [
  {
    // The hub module, echoing the thesis result around Sphingomonas.
    genera: ['Sphingomonas', 'Methylobacterium', 'Hymenobacter', 'Aureimonas', 'Pedobacter', 'Massilia', 'Spirosoma', 'Belnapia', 'Deinococcus'],
    anchor: [0.63, 0.38],
  },
  {
    genera: ['Pseudomonas', 'Pantoea', 'Erwinia', 'Xanthomonas', 'Flavobacterium', 'Chryseobacterium', 'Duganella', 'Janthinobacterium', 'Variovorax'],
    anchor: [0.86, 0.52],
  },
  {
    genera: ['Frigoribacterium', 'Curtobacterium', 'Rathayibacter', 'Plantibacter', 'Microbacterium', 'Clavibacter', 'Arthrobacter', 'Williamsia', 'Kineococcus', 'Nocardioides'],
    anchor: [0.42, 0.3],
  },
  {
    genera: ['Rhizobium', 'Brevundimonas', 'Caulobacter', 'Novosphingobium', 'Sphingobium', 'Acidovorax', 'Polaromonas', 'Rhodococcus', 'Bacillus', 'Paenibacillus'],
    anchor: [0.8, 0.28],
  },
]

const HUB = 'Sphingomonas'
// A few genera are named even before anyone points at the figure.
const AT_REST = new Set(['Pseudomonas', 'Methylobacterium', 'Rhizobium', 'Curtobacterium'])

const COLORS = {
  edge: 'rgba(79, 209, 224, 0.22)',
  edgeLit: 'rgba(79, 209, 224, 0.85)',
  hull: 'rgba(79, 209, 224, 0.035)',
  halo: 'rgba(11, 20, 22, 0.85)',
  node: '#5f9aa3',
  nodeLit: '#4fd1e0',
  hub: '#e0a526',
  label: '#ede6da',
  trail: '255, 107, 61',
  pulse: '207, 246, 250',
}

type Node = {
  name: string
  module: number
  x: number
  y: number
  vx: number
  vy: number
  r: number
  phase: number
  ox: number
  oy: number
}

// [from, to, weight]: weight 2 draws a stronger co-occurrence.
type Edge = [number, number, number]

// Small seeded random so the network is the same on every visit.
function rng(seed: number) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}

function buildGraph() {
  const rand = rng(20261129)
  const nodes: Node[] = []
  MODULES.forEach((m, mi) => {
    m.genera.forEach((name) => {
      const ox = (rand() - 0.5) * 0.12
      const oy = (rand() - 0.5) * 0.12
      nodes.push({
        name,
        module: mi,
        ox,
        oy,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        r: name === HUB ? 9 : 3.2 + rand() * 2.6,
        phase: rand() * Math.PI * 2,
      })
    })
  })
  const edges: Edge[] = []
  const hub = nodes.findIndex((n) => n.name === HUB)
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const same = nodes[i].module === nodes[j].module
      const p = same ? 0.34 : 0.025
      if (rand() < p) edges.push([i, j, same && rand() < 0.4 ? 2 : 1])
    }
  }
  // The hub links to most of its own module.
  nodes.forEach((n, i) => {
    if (i !== hub && n.module === nodes[hub].module && !edges.some(([a, b]) => (a === hub && b === i) || (a === i && b === hub))) {
      if (rand() < 0.85) edges.push([hub, i, 2])
    }
  })
  return { nodes, edges, hub }
}

export default function Network() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [selected, setSelected] = useState<number | null>(null)
  const selectedRef = useRef<number | null>(null)
  const graphRef = useRef(buildGraph())
  const [, force] = useState(0)

  selectedRef.current = selected

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const { nodes, edges } = graphRef.current
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let w = 0
    let h = 0
    let narrow = false
    const pointer = { x: -9999, y: -9999, active: false }
    let hover: number | null = null
    // Recent pointer positions: drawn as a fading long-exposure trail.
    const trail: { x: number; y: number; t: number }[] = []
    let raf = 0
    let visible = true
    let t = 0

    // Anchors are in a 0..1 box; on phones the network moves up and spreads wider.
    const anchorOf = (n: Node): [number, number] => {
      const [ax, ay] = MODULES[n.module].anchor
      return narrow ? [0.06 + ax * 0.72, ay * 1.05] : [ax, ay]
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = rect.width
      h = rect.height
      narrow = w < 720
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const neighbours = (i: number) => {
      const s = new Set<number>()
      edges.forEach(([a, b]) => {
        if (a === i) s.add(b)
        if (b === i) s.add(a)
      })
      return s
    }

    const step = () => {
      t += 1
      // Positions are kept in pixels once sized.
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i]
        const [ax, ay] = anchorOf(n)
        // Pull toward the module's home, with a slow drift.
        const dx = ax * w + Math.cos(t * 0.004 + n.phase) * 14 - n.x
        const dy = ay * h + Math.sin(t * 0.005 + n.phase) * 10 - n.y
        n.vx += dx * 0.0009
        n.vy += dy * 0.0009
        // Keep nodes apart.
        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j]
          const ex = n.x - m.x
          const ey = n.y - m.y
          const d2 = ex * ex + ey * ey + 0.01
          if (d2 < (narrow ? 3600 : 8100)) {
            const f = 18 / d2
            n.vx += ex * f
            n.vy += ey * f
            m.vx -= ex * f
            m.vy -= ey * f
          }
        }
        // Lean away from the pointer.
        if (pointer.active) {
          const px = n.x - pointer.x
          const py = n.y - pointer.y
          const pd2 = px * px + py * py
          if (pd2 < 140 * 140) {
            const f = (1 - Math.sqrt(pd2) / 140) * 0.9
            const pd = Math.sqrt(pd2) + 0.01
            n.vx += (px / pd) * f
            n.vy += (py / pd) * f
          }
        }
      }
      // Keep other nodes out of the hub's label.
      const hubNode = nodes[graphRef.current.hub]
      nodes.forEach((n) => {
        if (n === hubNode) return
        const lx = hubNode.x + 10
        const inBox = n.x > lx - 8 && n.x < lx + 112 && n.y > hubNode.y - 16 && n.y < hubNode.y + 10
        if (inBox) n.vy += n.y < hubNode.y - 3 ? -0.6 : 0.6
      })
      // Springs along links.
      edges.forEach(([a, b]) => {
        const p = nodes[a]
        const q = nodes[b]
        const ex = q.x - p.x
        const ey = q.y - p.y
        const d = Math.sqrt(ex * ex + ey * ey) + 0.01
        const rest = narrow ? 38 : Math.max(70, w / 17)
        const f = ((d - rest) / d) * 0.0025
        p.vx += ex * f
        p.vy += ey * f
        q.vx -= ex * f
        q.vy -= ey * f
      })
      // Soft walls keep the network, and the hub's label, inside the frame.
      const padX = 24
      const padRight = 110
      const padY = narrow ? 24 : 110
      nodes.forEach((n) => {
        if (n.x < padX) n.vx += (padX - n.x) * 0.02
        if (n.x > w - padRight) n.vx -= (n.x - (w - padRight)) * 0.02
        if (n.y < padY) n.vy += (padY - n.y) * 0.02
        const floor = narrow ? h - 24 : h * 0.66
        if (n.y > floor) n.vy -= (n.y - floor) * 0.02
        n.vx *= 0.9
        n.vy *= 0.9
        n.x += n.vx
        n.y += n.vy
      })
    }

    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      const sel = selectedRef.current
      const focus = sel ?? hover
      const lit = focus !== null ? neighbours(focus) : null

      // Faint outlines around each module, like hulls in a network figure.
      MODULES.forEach((_, mi) => {
        const ms = nodes.filter((n) => n.module === mi)
        const cx = ms.reduce((s, n) => s + n.x, 0) / ms.length
        const cy = ms.reduce((s, n) => s + n.y, 0) / ms.length
        const ds = ms.map((n) => Math.hypot(n.x - cx, n.y - cy)).sort((a, b) => a - b)
        const r = ds[Math.floor(ds.length * 0.75)] + 14
        ctx.fillStyle = COLORS.hull
        ctx.beginPath()
        ctx.arc(cx, cy, r, 0, Math.PI * 2)
        ctx.fill()
      })

      edges.forEach(([a, b, wt]) => {
        const on = focus !== null && (a === focus || b === focus)
        ctx.strokeStyle = on ? COLORS.edgeLit : COLORS.edge
        ctx.lineWidth = (on ? 1.5 : 1) * (wt === 2 ? 1.8 : 1)
        ctx.beginPath()
        ctx.moveTo(nodes[a].x, nodes[a].y)
        ctx.lineTo(nodes[b].x, nodes[b].y)
        ctx.stroke()
      })

      // Light moving along the strong links, like traffic seen at long exposure.
      if (!reduce) {
        const now = performance.now()
        ctx.globalCompositeOperation = 'lighter'
        edges.forEach(([a, b, wt], k) => {
          if (wt !== 2) return
          const f = (now * 0.00018 + k * 0.137) % 1
          const x = nodes[a].x + (nodes[b].x - nodes[a].x) * f
          const y = nodes[a].y + (nodes[b].y - nodes[a].y) * f
          const g = ctx.createRadialGradient(x, y, 0, x, y, 6)
          g.addColorStop(0, `rgba(${COLORS.pulse}, 0.75)`)
          g.addColorStop(1, `rgba(${COLORS.pulse}, 0)`)
          ctx.fillStyle = g
          ctx.beginPath()
          ctx.arc(x, y, 6, 0, Math.PI * 2)
          ctx.fill()
        })
        ctx.globalCompositeOperation = 'source-over'
      }

      nodes.forEach((n, i) => {
        const isHub = n.name === HUB
        const on = i === focus || (lit?.has(i) ?? false)
        const dim = focus !== null && !on
        ctx.globalAlpha = dim ? 0.35 : 1
        const col = isHub ? COLORS.hub : on ? COLORS.nodeLit : COLORS.node
        // A soft glow around every node; stronger for the hub and lit nodes.
        const rr = n.r * (narrow ? 1 : 1.35)
        const glow = ctx.createRadialGradient(n.x, n.y, rr * 0.5, n.x, n.y, rr * (isHub || on ? 5 : 3))
        glow.addColorStop(0, isHub ? 'rgba(224,165,38,0.45)' : on ? 'rgba(79,209,224,0.4)' : 'rgba(95,154,163,0.18)')
        glow.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = glow
        ctx.beginPath()
        ctx.arc(n.x, n.y, rr * (isHub || on ? 5 : 3), 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = col
        ctx.beginPath()
        ctx.arc(n.x, n.y, n.r * (narrow ? 1 : 1.35) + (i === focus ? 2 : 0), 0, Math.PI * 2)
        ctx.fill()
        ctx.globalAlpha = 1
        if (isHub || i === focus || (focus !== null && lit?.has(i)) || (focus === null && AT_REST.has(n.name))) {
          ctx.font = `italic ${i === focus || isHub ? 16 : 14}px "Newsreader Variable", Georgia, serif`
          ctx.globalAlpha = i === focus || isHub ? 1 : 0.8
          ctx.lineJoin = 'round'
          ctx.lineWidth = 4
          ctx.strokeStyle = COLORS.halo
          ctx.strokeText(n.name, n.x + n.r + 6, n.y + 4)
          ctx.fillStyle = COLORS.label
          ctx.fillText(n.name, n.x + n.r + 6, n.y + 4)
          ctx.globalAlpha = 1
        }
      })

      // The cursor's trail, fading over a second.
      if (!reduce && trail.length > 1) {
        const now = performance.now()
        while (trail.length && now - trail[0].t > 1000) trail.shift()
        ctx.globalCompositeOperation = 'lighter'
        ctx.lineCap = 'round'
        for (let k = 1; k < trail.length; k++) {
          const age = (now - trail[k].t) / 1000
          const a = Math.max(0, 1 - age)
          ctx.strokeStyle = `rgba(${COLORS.trail}, ${0.55 * a})`
          ctx.lineWidth = 1 + 5 * a
          ctx.beginPath()
          ctx.moveTo(trail[k - 1].x, trail[k - 1].y)
          ctx.lineTo(trail[k].x, trail[k].y)
          ctx.stroke()
        }
        ctx.globalCompositeOperation = 'source-over'
      }
    }

    const loop = () => {
      if (visible) {
        step()
        draw()
      }
      raf = requestAnimationFrame(loop)
    }

    resize()
    // Place nodes at their homes in pixels.
    nodes.forEach((n) => {
      const [ax, ay] = anchorOf(n)
      n.x = (ax + n.ox) * w
      n.y = (ay + n.oy) * h
      n.vx = 0
      n.vy = 0
    })

    if (reduce) {
      for (let i = 0; i < 400; i++) step()
      draw()
    } else {
      raf = requestAnimationFrame(loop)
    }

    const nearest = (x: number, y: number, max = 22) => {
      let best: number | null = null
      let bd = max * max
      nodes.forEach((n, i) => {
        const d = (n.x - x) ** 2 + (n.y - y) ** 2
        if (d < bd) {
          bd = d
          best = i
        }
      })
      return best
    }

    const local = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      return [e.clientX - rect.left, e.clientY - rect.top] as const
    }

    const onMove = (e: PointerEvent) => {
      const [x, y] = local(e)
      pointer.x = x
      pointer.y = y
      pointer.active = true
      trail.push({ x, y, t: performance.now() })
      if (trail.length > 80) trail.shift()
      hover = nearest(x, y)
      canvas.style.cursor = hover !== null ? 'pointer' : 'default'
      if (reduce) draw()
    }
    const onLeave = () => {
      pointer.active = false
      hover = null
      if (reduce) draw()
    }
    const onDown = (e: PointerEvent) => {
      const [x, y] = local(e)
      const hit = nearest(x, y, 30)
      setSelected((cur) => (hit === null || hit === cur ? null : hit))
    }

    const ro = new ResizeObserver(() => {
      resize()
      if (reduce) {
        for (let i = 0; i < 200; i++) step()
        draw()
      }
    })
    ro.observe(canvas)
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && !document.hidden
    })
    io.observe(canvas)
    const onVis = () => {
      visible = !document.hidden
    }
    document.addEventListener('visibilitychange', onVis)
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerleave', onLeave)
    canvas.addEventListener('pointerdown', onDown)

    // Redraw when the selection changes under reduced motion.
    const redraw = () => reduce && draw()
    const unsub = window.setInterval(redraw, 250)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      window.clearInterval(unsub)
      document.removeEventListener('visibilitychange', onVis)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerleave', onLeave)
      canvas.removeEventListener('pointerdown', onDown)
    }
  }, [])

  const { nodes, edges } = graphRef.current
  const partners = selected === null ? 0 : edges.filter(([a, b]) => a === selected || b === selected).length

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault()
      setSelected((s) => (s === null ? 0 : (s + 1) % nodes.length))
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault()
      setSelected((s) => (s === null ? nodes.length - 1 : (s - 1 + nodes.length) % nodes.length))
    } else if (e.key === 'Escape') {
      setSelected(null)
    }
    force((x) => x + 1)
  }

  return (
    <figure className="fig">
      <canvas
        ref={canvasRef}
        className="network"
        tabIndex={0}
        role="img"
        aria-label="Figure 1: an illustrative network of bacteria found on leaves, centred on Sphingomonas. Use the arrow keys to step through the bacteria."
        onKeyDown={onKey}
      />
      <figcaption className="fig-caption">
        <span className="tag tag-illustrative">illustrative</span> <span className="fig-label">Fig. 1</span> Leaf bacteria that rise and fall together, drawn like the networks in
        my thesis. The genera are real; the links are illustrative.
        <span className="legend" aria-hidden="true">
          <span className="lg">
            <span className="key-hub" />
            <span>
              <i>Sphingomonas</i>, the hub
            </span>
          </span>
          <span className="lg">
            <span className="key-edge" />
            <span>found together</span>
          </span>
          <span className="lg">
            <span className="key-edge strong" />
            <span>found together often</span>
          </span>
        </span>
        <span className="fig-status" aria-live="polite">
          {selected === null ? (
            <>Point at or tap a microbe to see its partners.</>
          ) : (
            <>
              <i>{nodes[selected].name}</i>: {partners} {partners === 1 ? 'partner' : 'partners'}. Tap again to let go.
            </>
          )}
        </span>
      </figcaption>
    </figure>
  )
}
