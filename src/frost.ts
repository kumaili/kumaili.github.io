// Sixty-five winters in Jena, one row each, one column per day from 15 October to 20 March.
// ERA5-Land hourly 2 m temperature, grid cell 51.0 N 11.5 E; value = hours below 0 °C that day.
import frost from './data/frost_daily.json'

const STUDY = [2019, 2020, 2021, 2022, 2023]
const MONTHS: [string, number][] = [['Nov', 17], ['Dec', 47], ['Jan', 78], ['Feb', 109], ['Mar', 137]]
const YEARS = [1961, 1980, 2000, 2020]
// from dusk to frost: teal for an hour or two, near-white for a whole day below zero
const RAMP = [[44, 104, 108], [70, 138, 141], [121, 178, 179], [185, 213, 211], [245, 250, 249]]
const GOLD = '#f07a3c'

export function colour(hours: number) {
  const x = (Math.min(hours, 24) / 24) * (RAMP.length - 1)
  const i = Math.min(Math.floor(x), RAMP.length - 2)
  return `rgb(${RAMP[i].map((v, j) => Math.round(v + (RAMP[i + 1][j] - v) * (x - i))).join()})`
}

// A winter is named by the year of its spring, so October to December belong to the year before.
function dayName(winter: number, day: number) {
  const d = new Date(Date.UTC(2001, 9, 15 + day))
  return `${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' })} ${day < frost.jan1 ? winter - 1 : winter}`
}

export function chart(box: HTMLElement) {
  const canvas = box.querySelector('canvas')
  const ctx = canvas?.getContext('2d')
  if (!canvas || !ctx) return
  const read = box.querySelector('[data-read]')
  const { days, winters } = frost
  const n = winters.length
  const label = (cls: string, text: string, side: 'left' | 'top', at: number) => {
    const el = document.createElement('span')
    el.textContent = text
    el.style[side] = `${at * 100}%`
    box.querySelector(cls)?.append(el)
  }
  MONTHS.forEach(([m, d]) => label('.months', m, 'left', d / days))
  YEARS.forEach((y) => label('.years', String(y), 'top', (y - winters[0].w + 0.5) / n))

  let hit: { x: number; y: number } | null = null
  const draw = () => {
    const { width, height } = canvas.getBoundingClientRect()
    if (!width) return
    const dpr = Math.min(devicePixelRatio || 1, 2)
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const w = width / days
    const h = height / n
    winters.forEach((winter, y) => {
      winter.d.forEach((hours, x) => {
        if (!hours) return
        ctx.fillStyle = colour(hours)
        ctx.fillRect(x * w, y * h, w + 0.4, h * 0.84)
      })
      if (STUDY.includes(winter.w)) {
        ctx.fillStyle = GOLD
        ctx.fillRect(0, y * h, 10, h * 0.84)
        ctx.fillRect(width - 10, y * h, 10, h * 0.84)
      }
    })
    if (!hit) return
    ctx.strokeStyle = GOLD
    ctx.lineWidth = 3
    ctx.strokeRect(hit.x * w - 4, hit.y * h - 4, w + 8, h + 8)
  }
  const show = () => {
    draw()
    if (!read || !hit) return
    const winter = winters[hit.y]
    const hours = winter.d[hit.x]
    read.textContent = `${dayName(winter.w, hit.x)}: ${hours} ${hours === 1 ? 'hour' : 'hours'} below 0 °C`
  }
  if (read) {
    const clamp = (v: number, max: number) => Math.max(0, Math.min(max - 1, v))
    const at = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      hit = { x: clamp(Math.floor(((e.clientX - r.left) / r.width) * days), days), y: clamp(Math.floor(((e.clientY - r.top) / r.height) * n), n) }
      show()
    }
    canvas.addEventListener('pointermove', at)
    canvas.addEventListener('pointerdown', at)
    // the same reading from the keyboard
    canvas.tabIndex = 0
    canvas.addEventListener('keydown', (e) => {
      const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
      if (!step) return
      e.preventDefault()
      const from = hit ?? { x: 118, y: 2021 - winters[0].w }
      hit = { x: clamp(from.x + step[0], days), y: clamp(from.y + step[1], n) }
      show()
    })
  }
  new ResizeObserver(draw).observe(canvas)
}
