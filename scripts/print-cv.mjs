// Prints the CV page to public/Syed-Ali-Komail-Raza-CV.pdf, and the opening to public/og.jpg for link previews.
// Run `npm run build` first. Needs Google Chrome; set CHROME if it lives somewhere unusual.
import { execFile } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { preview } from 'vite'

const chrome = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const server = await preview({ preview: { port: 5198, strictPort: true } })
// its own empty profile, so it never touches the Chrome you use
const profile = mkdtempSync(join(tmpdir(), 'cv-'))
const run = (...args) => promisify(execFile)(chrome, [`--user-data-dir=${profile}`, '--no-first-run', '--headless=new', '--disable-gpu', '--hide-scrollbars', '--virtual-time-budget=6000', ...args], { timeout: 60000 })
try {
  await run('--no-pdf-header-footer', '--print-to-pdf=public/Syed-Ali-Komail-Raza-CV.pdf', 'http://localhost:5198/cv/')
  // the whole opening at 1440 x 756, scaled to the 1200 x 630 that link previews expect
  const shot = join(profile, 'og.png')
  await run('--window-size=1440,756', `--screenshot=${shot}`, 'http://localhost:5198/')
  await promisify(execFile)('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '82', '-z', '630', '1200', shot, '--out', 'public/og.jpg'])
} finally {
  await server.close()
  rmSync(profile, { recursive: true, force: true })
}
process.exit(0)
