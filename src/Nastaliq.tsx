import { useState } from 'react'
import data from './data/nastaliq.json'

// The name in Urdu, set in Gulzar (a Nastaliq face) and pre-shaped into outlines
// by tools/nastaliq_name.py, so the site does not load an Urdu font.
// Each letter is traced from right to left, word by word, then filled with ink.
// Tapping or pointing at it writes it again.

const GLYPH = 0.55 // seconds to trace one glyph
const STEP = 0.1 // gap between glyphs inside a word
const WORD_GAP = 0.15 // pause between words
const START = 0.25

const timeline: { d: string; delay: number }[] = []
let t = START
for (const word of data.words) {
  word.forEach((d, i) => timeline.push({ d, delay: t + i * STEP }))
  t += (word.length - 1) * STEP + GLYPH * 0.7 + WORD_GAP
}
export const NASTALIQ_DURATION = t + GLYPH

export default function Nastaliq() {
  const [take, setTake] = useState(0)
  const [busy, setBusy] = useState(true)

  const rewrite = () => {
    if (busy) return
    setBusy(true)
    setTake((n) => n + 1)
  }

  return (
    <svg
      key={take}
      className="nastaliq"
      viewBox={data.viewBox.join(' ')}
      role="img"
      aria-label="سید علی کمیل رضا"
      lang="ur"
      onPointerEnter={rewrite}
      onClick={rewrite}
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget.lastElementChild) setBusy(false)
      }}
    >
      {timeline.map((g, i) => (
        <path key={i} d={g.d} pathLength={1} style={{ ['--d' as string]: `${(take ? g.delay - START : g.delay).toFixed(2)}s` }} />
      ))}
    </svg>
  )
}
