// After the build: write every page as its own HTML file, plus the not-found page and a sitemap.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { paths, render } from '../.ssr/render.js'

const template = readFileSync('dist/index.html', 'utf8')
for (const mark of ['<!--head-->', '<!--app-->', 'data-page=""']) if (!template.includes(mark)) throw new Error(`index.html has lost its ${mark} mark`)

const write = (path, file) => {
  const page = render(path)
  writeFileSync(file, template.replace('<!--head-->', () => page.head).replace('<!--app-->', () => page.body).replace('data-page=""', `data-page="${page.key}"`))
}
for (const path of paths) {
  mkdirSync(`dist${path}`, { recursive: true })
  write(path, `dist${path}index.html`)
}
write('/404', 'dist/404.html')
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `  <url><loc>https://kumaili.github.io${p}</loc></url>`).join('\n')}\n</urlset>\n`)
rmSync('.ssr', { recursive: true })
console.log(`Wrote ${paths.length} pages, 404.html and sitemap.xml`)
