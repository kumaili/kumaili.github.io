import { renderToStaticMarkup } from 'react-dom/server'
import { person } from './content'
import { Lost, PAGES } from './pages'

const SITE = 'https://kumaili.github.io'
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

export const paths = PAGES.map((p) => p.path)

// One page as HTML: what goes in <head>, and the page itself.
export function render(path: string) {
  const clean = path.endsWith('/') ? path : `${path}/`
  const page = PAGES.find((p) => p.path === clean) ?? { path: '/404.html', key: 'lost', title: 'Not found', description: 'There is nothing at this address.', view: Lost }
  const View = page.view
  const title = page.title ? `${page.title} | ${person.name}` : person.name
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: person.name,
    alternateName: person.urdu,
    url: `${SITE}/`,
    email: `mailto:${person.email}`,
    description: person.role,
    homeLocation: { '@type': 'Place', name: person.place },
    sameAs: [person.linkedin, person.github, person.vsco],
  }
  const head = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(page.description)}" />`,
    page.key === 'lost' ? '<meta name="robots" content="noindex" />' : `<link rel="canonical" href="${SITE}${page.path}" />`,
    '<meta property="og:type" content="website" />',
    `<meta property="og:site_name" content="${person.name}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(page.description)}" />`,
    `<meta property="og:url" content="${SITE}${page.path}" />`,
    `<meta property="og:image" content="${SITE}/og.jpg" />`,
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    `<meta property="og:image:alt" content="${person.name}, in English and Urdu, beside a photograph of bare branches before sunrise." />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    page.key === 'home' ? '<link rel="preload" href="/fonts/noto-nastaliq-urdu-bold-name.woff2" as="font" type="font/woff2" crossorigin />' : '',
    page.key === 'home' ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>` : '',
  ].filter(Boolean).join('\n    ')
  return { key: page.key, head, body: renderToStaticMarkup(<View />) }
}
