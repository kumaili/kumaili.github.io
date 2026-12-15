// Prints the CV to PDF and the opening to public/og.jpg. Run after a build.
// Needs Google Chrome; set CHROME to its path if it isn't found.
import { execFile } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { preview } from 'vite'

const chrome = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const server = await preview({ preview: { port: 5198, strictPort: true } })
// throwaway profile
const profile = mkdtempSync(join(tmpdir(), 'cv-'))
const run = (...args) => promisify(execFile)(chrome, [`--user-data-dir=${profile}`, '--no-first-run', '--headless=new', '--disable-gpu', '--hide-scrollbars', '--virtual-time-budget=6000', ...args], { timeout: 60000 })
try {
  await run('--no-pdf-header-footer', '--print-to-pdf=public/Syed-Ali-Komail-Raza-CV.pdf', 'http://localhost:5198/cv/')
  // 1440 x 756, scaled down to 1200 x 630
  const shot = join(profile, 'og.png')
  await run('--window-size=1440,756', `--screenshot=${shot}`, 'http://localhost:5198/')
  await promisify(execFile)('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '82', '-z', '630', '1200', shot, '--out', 'public/og.jpg'])
} finally {
  await server.close()
  rmSync(profile, { recursive: true, force: true })
}
process.exit(0)
