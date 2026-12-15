// Flat drawings for the two projects that have nothing public to screenshot.

// A carton laid flat: solid lines are cut, dashed lines are folded.
function Carton() {
  const y0 = 190, y1 = 450
  const xs = [60, 290, 420, 650, 780] // front, side, back, side, glue flap
  const dust = (a: number, b: number, y: number, s: 1 | -1) => `M${a} ${y} L${a + 12} ${y + 82 * s} L${b - 26} ${y + 82 * s} L${b} ${y + 26 * s} V${y}`
  return (
    <svg viewBox="0 0 900 640" role="img" aria-label="A folding carton laid flat, with its cut and fold lines.">
      <g fill="var(--paper)" stroke="var(--ink)" strokeWidth="7" strokeLinejoin="round">
        <path d={`M${xs[0]} ${y0} V60 Q${xs[0]} 22 ${xs[0] + 38} 22 H${xs[1] - 38} Q${xs[1]} 22 ${xs[1]} 60 V${y0}`} fill="var(--blush)" />
        <path d={dust(xs[1], xs[2], y0, -1)} />
        <path d={dust(xs[3], xs[4], y0, -1)} />
        <path d={dust(xs[1], xs[2], y1, 1)} />
        <path d={dust(xs[3], xs[4], y1, 1)} />
        <path d={`M${xs[2]} ${y1} V580 Q${xs[2]} 618 ${xs[2] + 38} 618 H${xs[3] - 38} Q${xs[3]} 618 ${xs[3]} 580 V${y1}`} fill="var(--blush)" />
        <path d={`M${xs[4]} ${y0} L840 ${y0 + 34} V${y1 - 34} L${xs[4]} ${y1}`} />
        <rect x={xs[0]} y={y0} width={xs[4] - xs[0]} height={y1 - y0} />
        <rect x={xs[1]} y={y0} width={130} height={y1 - y0} fill="var(--teal)" />
        <rect x={xs[3]} y={y0} width={130} height={y1 - y0} fill="var(--teal)" />
      </g>
      <g stroke="var(--ink)" strokeWidth="5" strokeDasharray="16 12" fill="none">
        <path d={`M${xs[0]} 62 H${xs[1]} M${xs[2]} 578 H${xs[3]}`} />
      </g>
    </svg>
  )
}

// Short reads stacked along a genome, with one position picked out. Illustrative.
function reads() {
  let seed = 7
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  return Array.from({ length: 13 }, (_, r) => {
    const bars: [number, number][] = []
    for (let x = -rnd() * 120; x < 900; ) {
      const w = 90 + rnd() * 130
      bars.push([Math.round(x), Math.round(w)])
      x += w + 14 + rnd() * 70
    }
    return { y: 24 + r * 46, bars }
  })
}
const READS = reads()

function Reads() {
  const AT = 548
  return (
    <svg viewBox="0 0 900 640" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Rows of short sequencing reads stacked over one another, one position marked.">
      <rect width="900" height="640" fill="var(--ink)" />
      {READS.map(({ y, bars }) =>
        bars.map(([x, w]) => <rect key={`${x}-${y}`} x={x} y={y} width={w} height="28" fill={x < AT && x + w > AT ? 'var(--ember)' : 'var(--sky)'} />),
      )}
      <rect x={AT - 4} width="8" height="640" fill="var(--paper)" />
    </svg>
  )
}

export const ART: Record<string, () => React.JSX.Element> = { quoting: Carton, genome: Reads }
