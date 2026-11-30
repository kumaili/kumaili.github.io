import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { FrostRings, StudyWinters } from './Climate'
import Hero from './Hero'
import Path from './Path'
import { useReveal } from './reveal'
import { ChamberProgramme, Pipeline, SiteMap, StudyMatrix, Translocation } from './Thesis'
import { now, person, projects, research, type Project } from './content'
import { PAGES, href, type PageKey } from './pages'

type Theme = 'vermilion-noir' | 'solar' | 'urban-abyss' | 'living-cosmos'

const kairos = (f: string) => `${import.meta.env.BASE_URL}kairos/${f}`

type Route = 'home' | 'lost' | PageKey
// old one-page anchors still land somewhere sensible
const ALIAS: Record<string, Route> = { '': 'home', thesis: 'research', path: 'about', next: 'about', top: 'home', main: 'home' }

function readRoute(): Route {
  const h = location.hash.replace(/^#\/?/, '').split('/')[0]
  if (PAGES.some((p) => p.key === h)) return h as Route
  return ALIAS[h] ?? 'lost'
}

// Pages cross-fade through a view transition where the browser has one and
// motion is on; otherwise they simply arrive.
const canTransition = typeof document !== 'undefined' && 'startViewTransition' in document
if (canTransition) document.documentElement.classList.add('vt')

function useRoute(): Route {
  const [route, setRoute] = useState<Route>(readRoute)
  useEffect(() => {
    const on = () => {
      const next = readRoute()
      if (canTransition && document.documentElement.dataset.motion !== 'off') {
        document.startViewTransition(() => flushSync(() => setRoute(next)))
      } else setRoute(next)
    }
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  return route
}

// One switch for all motion on the site, remembered between visits.
// Reduced motion in the operating system starts it switched off.
function useMotion(route: Route): [boolean, () => void] {
  const [on, setOn] = useState(() => {
    const saved = localStorage.getItem('motion')
    if (saved) return saved === 'on'
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })
  useEffect(() => {
    document.documentElement.dataset.motion = on ? 'on' : 'off'
    document.querySelectorAll<SVGSVGElement>('svg').forEach((s) => (on ? s.unpauseAnimations?.() : s.pauseAnimations?.()))
  }, [on, route])
  // the pointer, as -1..1 across the window, for the backdrops to lean towards
  useEffect(() => {
    if (!on) {
      document.documentElement.style.setProperty('--gx', '0')
      document.documentElement.style.setProperty('--gy', '0')
      return
    }
    let raf = 0, gx = 0, gy = 0
    const apply = () => {
      raf = 0
      document.documentElement.style.setProperty('--gx', gx.toFixed(3))
      document.documentElement.style.setProperty('--gy', gy.toFixed(3))
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      gx = (e.clientX / innerWidth) * 2 - 1
      gy = (e.clientY / innerHeight) * 2 - 1
      if (!raf) raf = requestAnimationFrame(apply)
    }
    addEventListener('pointermove', onMove, { passive: true })
    return () => { removeEventListener('pointermove', onMove); cancelAnimationFrame(raf) }
  }, [on])
  return [on, () => setOn((v) => { localStorage.setItem('motion', v ? 'off' : 'on'); return !v })]
}

// The navigation: a bar on every page, solid once you scroll; on phones a
// full-screen panel behind a Menu button that holds focus until it closes.
function Topbar({ route, motion, toggleMotion }: { route: Route; motion: boolean; toggleMotion: () => void }) {
  // the panel belongs to the page it was opened on, so changing page closes it
  const [openOn, setOpenOn] = useState<Route | null>(null)
  const open = openOn === route
  const setOpen = (v: boolean) => setOpenOn(v ? route : null)
  const [scrolled, setScrolled] = useState(false)
  const btn = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const on = () => setScrolled(scrollY > 8)
    on()
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])
  useEffect(() => {
    if (!open) return
    const outside = [document.getElementById('main'), document.querySelector('.footer')] as (HTMLElement | null)[]
    outside.forEach((el) => el?.setAttribute('inert', ''))
    panel.current?.querySelector<HTMLElement>('a')?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenOn(null)
        btn.current?.focus()
      }
    }
    addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      outside.forEach((el) => el?.removeAttribute('inert'))
      removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open])
  return (
    <header className={`topbar${scrolled || open ? ' is-solid' : ''}`} data-theme="vermilion-noir">
      <div className="topbar-in wrap">
        <a className="brand" href={href('home')} aria-current={route === 'home' ? 'page' : undefined}>
          {person.name}
        </a>
        <nav className="topnav" aria-label="Main">
          {PAGES.map((p) => (
            <a key={p.key} href={href(p.key)} className={p.key === 'contact' ? 'nav-contact' : undefined} aria-current={route === p.key ? 'page' : undefined}>
              {p.label}
            </a>
          ))}
        </nav>
        <button className="motion-btn" aria-pressed={!motion} onClick={toggleMotion}>
          {motion ? 'Pause motion' : 'Play motion'}
        </button>
        <button ref={btn} className="menu-btn" aria-expanded={open} aria-controls="menu-panel" onClick={() => setOpen(!open)}>
          {open ? 'Close' : 'Menu'}
        </button>
      </div>
      <div id="menu-panel" ref={panel} className={`menu-panel${open ? ' is-open' : ''}`} hidden={!open}>
        <nav aria-label="Menu" onClick={(e) => { if ((e.target as HTMLElement).closest('a')) setOpen(false) }}>
          <a href={href('home')} aria-current={route === 'home' ? 'page' : undefined}>
            <span className="mp-label">Home</span>
          </a>
          {PAGES.map((p) => (
            <a key={p.key} href={href(p.key)} aria-current={route === p.key ? 'page' : undefined}>
              <span className="mp-label">{p.label}</span>
              <span className="mp-line">{p.line}</span>
            </a>
          ))}
        </nav>
      </div>
    </header>
  )
}

// Behind each page: its KAIROS atmosphere, fog, and its motif turning as you scroll.
function Backdrop({ theme, motif }: { theme: Theme; motif?: string }) {
  return (
    <div className="chapter-bg" aria-hidden="true">
      <img
        className="chapter-sky"
        src={kairos(`atmosphere--${theme}--1920.webp`)}
        srcSet={`${kairos(`atmosphere--${theme}--960.webp`)} 960w, ${kairos(`atmosphere--${theme}--1920.webp`)} 1920w`}
        sizes="100vw"
        width="1920"
        height="1080"
        alt=""
      />
      <span className="chapter-fog" />
      <span className="chapter-fog two" />
      {motif && <img className="chapter-motif" src={kairos(motif)} width="512" height="512" alt="" />}
    </div>
  )
}

function Page({ id, title, theme, motif, children }: { id: string; title: string; theme: Theme; motif?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="chapter" data-theme={theme} aria-labelledby={`${id}-h`}>
      <Backdrop theme={theme} motif={motif} />
      <div className="section wrap">
        <h1 id={`${id}-h`} className="page-title" tabIndex={-1}>
          {title}
        </h1>
        <div className="section-body">{children}</div>
      </div>
    </section>
  )
}

// The package's arrow-up-right icon, for links that leave the site.
function Out() {
  return (
    <svg className="out" aria-hidden="true" focusable="false" width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M7 17L17 7 M8 7H17V16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

// The page's scroll position (0 to 1) moves its backdrop.
function usePageScroll(route: Route) {
  useEffect(() => {
    let raf = 0
    const apply = () => {
      raf = 0
      const max = Math.max(1, document.documentElement.scrollHeight - innerHeight)
      document.documentElement.style.setProperty('--cp', Math.min(1, scrollY / max).toFixed(3))
    }
    const queue = () => { if (!raf) raf = requestAnimationFrame(apply) }
    addEventListener('scroll', queue, { passive: true })
    addEventListener('resize', queue)
    apply()
    return () => { removeEventListener('scroll', queue); removeEventListener('resize', queue); cancelAnimationFrame(raf) }
  }, [route])
}

// a project's picture, at the size the layout needs
function Shot({ p, sizes }: { p: Project; sizes: string }) {
  if (!p.image) return null
  const f = (w: number) => `${import.meta.env.BASE_URL}previews/${p.image!.src}-${w}.webp`
  return (
    <img
      className="shot"
      src={f(800)}
      srcSet={`${f(800)} 800w, ${f(1600)} 1600w`}
      sizes={sizes}
      width={1600}
      height={1000}
      loading="lazy"
      decoding="async"
      alt={p.image.alt}
    />
  )
}

// where a project leads: its source code or live demo, or why there is no link
function Destination({ p }: { p: Project }) {
  return (
    <p className="dest">
      {p.href ? (
        <a href={p.href}>
          {p.linkText ?? 'Open'}
          <Out />
        </a>
      ) : (
        <span>{p.note}</span>
      )}
    </p>
  )
}

function Work() {
  return (
    <Page id="work" title="Work" theme="urban-abyss" motif="orbit--urban-abyss.svg">
      <ul className="projects">
        {projects.map((p) => (
          <li key={p.title} className="project" data-reveal>
            <Shot p={p} sizes="(min-width: 48rem) 46rem, 100vw" />
            <h2>{p.title}</h2>
            <p>{p.what}</p>
            <ul className="highlights">
              {p.highlights.map((h) => <li key={h}>{h}</li>)}
            </ul>
            <dl className="label">
              <dt>Built with</dt>
              <dd>{p.stack}</dd>
            </dl>
            <Destination p={p} />
          </li>
        ))}
      </ul>
    </Page>
  )
}

function Research() {
  return (
    <Page id="research" title="Research" theme="living-cosmos" motif="rhizome--living-cosmos.svg">
      <p className="lede">{research.summary[0]}</p>
      <p className="key">
        Figures here are tagged by what they show: <span className="tag tag-measured">measured</span>{' '}
        <span className="tag tag-design">study design</span> <span className="tag tag-illustrative">illustrative</span>. No
        unpublished results. In figure labels, narrow type means cold.
      </p>
      <StudyMatrix />
      <SiteMap />
      <Translocation />
      <ChamberProgramme />
      <p>{research.summary[1]}</p>
      <Pipeline />
      <h2 className="sub">Papers</h2>
      <ul className="papers">
        {research.papers.map((p) => (
          <li key={p.title}>
            <a className="paper-title" href={`https://doi.org/${p.doi}`}>
              {p.title}
              <Out />
            </a>
            <span className="mono">
              {p.authors}. {p.venue}.
            </span>
          </li>
        ))}
      </ul>
    </Page>
  )
}

function ClimatePage() {
  return (
    <Page id="climate" title="Climate" theme="solar" motif="eclipse--solar.svg">
      <p className="lede">
        For my thesis I needed more than how cold each winter was. I needed to know when the cold came. So I pulled 65
        winters of hourly temperature for Jena from a climate reanalysis.
      </p>
      <FrostRings />
      <dl className="stats">
        <div>
          <dt>Mean December–February temperature</dt>
          <dd>−0.2 °C in 1961–1990, 1.3 °C in 1996–2025</dd>
        </div>
        <div>
          <dt>Frost hours per winter, October to March</dt>
          <dd>about 1,330 then, about 1,040 now</dd>
        </div>
      </dl>
      <StudyWinters />
      <p>
        Climate keeps coming back in my work. My M.Sc. thesis, with the Max Planck Institute for Biogeochemistry, looked at
        how populations respond to short swings in climate. In 2024 I gave a talk at ASM Microbe on climate-driven
        ecological change, and I hold a certificate in global energy and climate policy from the University of London.
      </p>
    </Page>
  )
}

function About() {
  return (
    <Page id="about" title="About" theme="vermilion-noir" motif="horizon--vermilion-noir.svg">
      <p className="lede">{person.intro}</p>
      <h2 className="sub">Path</h2>
      <Path />
      <h2 className="sub">Next</h2>
      <dl className="now">
        {now.map((n) => (
          <div key={n.topic}>
            <dt>{n.topic}</dt>
            <dd>{n.text}</dd>
          </div>
        ))}
      </dl>
    </Page>
  )
}

function Contact() {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(person.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      setCopied(false)
    }
  }
  return (
    <Page id="contact" title="Contact" theme="vermilion-noir" motif="feather--engraved.svg">
      <p className="lede">
        I’m looking for work with data, ideally on food, feed or climate, in Germany or elsewhere in the EU. I live in Jena.
      </p>
      <div className="email-row">
        <a className="email" href={`mailto:${person.email}`}>
          {person.email}
        </a>
        <button className="copy-btn" onClick={copy}>
          Copy
        </button>
        <span className="copy-status" role="status" aria-live="polite">
          {copied ? 'Copied' : ''}
        </span>
      </div>
      <ul className="contact">
        <li>
          <a href={person.linkedin}>LinkedIn</a>
        </li>
        <li>
          <a href={person.github}>GitHub</a>
        </li>
        <li>
          <a href={person.vsco}>VSCO</a>
        </li>
      </ul>
    </Page>
  )
}

// Home, below the scene: the portfolio itself. The work first, then the research,
// then how to get in touch.
function HomeSections() {
  return (
    <div className="home" data-theme="vermilion-noir">
      <section className="home-block wrap" aria-labelledby="sel-h">
        <div className="home-head">
          <h2 id="sel-h" className="home-title">Selected work</h2>
          <a className="home-more" href={href('work')}>
            All the details
          </a>
        </div>
        <ul className="cards">
          {/* Home shows the first six; the Work page shows them all */}
          {projects.slice(0, 6).map((p) => (
            <li key={p.title} className="card" data-reveal>
              <Shot p={p} sizes="(min-width: 75rem) 30rem, (min-width: 40rem) 50vw, 100vw" />
              <h3>
                <a href={href('work')}>{p.title}</a>
              </h3>
              <p>{p.summary}</p>
              <ul className="highlights">
                {p.highlights.slice(0, 2).map((h) => <li key={h}>{h}</li>)}
              </ul>
              <p className="card-stack">{p.stack}</p>
              <Destination p={p} />
            </li>
          ))}
        </ul>
      </section>
      <section className="home-block wrap" aria-labelledby="res-h">
        <div className="home-head">
          <h2 id="res-h" className="home-title">Research</h2>
          <a className="home-more" href={href('research')}>
            The thesis
          </a>
        </div>
        <div className="home-split">
          <p className="lede">
            My PhD followed the bacteria and fungi on wild Arabidopsis leaves through five winters in Jena, and the 65
            winters of hourly climate behind them.{' '}
            <a href={href('climate')}>See the climate data</a>.
          </p>
          <ul className="papers">
            {research.papers.map((p) => (
              <li key={p.title}>
                <a className="paper-title" href={`https://doi.org/${p.doi}`}>
                  {p.title}
                  <Out />
                </a>
                <span className="mono">{p.venue}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="home-block home-contact wrap" aria-labelledby="hc-h">
        <h2 id="hc-h" className="home-title">Open to data roles</h2>
        <p className="lede">In food, feed and climate, in Germany or elsewhere in the EU. I live in Jena.</p>
        <div className="actions">
          <a className="button" href={`mailto:${person.email}`}>
            {person.email}
          </a>
          <a className="button secondary" href={href('contact')}>
            Contact
          </a>
        </div>
      </section>
    </div>
  )
}

// An address that leads nowhere: say so, and offer the pages.
function Lost() {
  return (
    <Page id="lost" title="Lost signal" theme="urban-abyss" motif="signal--urban-abyss.svg">
      <p className="lede">There is nothing at this address. These pages exist:</p>
      <ul className="lost-list">
        <li>
          <a href={href('home')}>Home</a>
        </li>
        {PAGES.map((p) => (
          <li key={p.key}>
            <a href={href(p.key)}>{p.label}</a> <span>{p.line}</span>
          </li>
        ))}
      </ul>
    </Page>
  )
}

// one plain description per page, for search results and link previews
const DESCRIPTIONS: Record<Route, string> = {
  home: person.role,
  work: 'Software and data projects: a quoting system, a whole-genome analysis, Murmur, Macroscope, When Networks Die.',
  research: 'PhD research on the bacteria and fungi that live on wild Arabidopsis leaves through five winters in Jena.',
  climate: '65 winters of hourly temperature for Jena, from a climate reanalysis.',
  about: 'The path so far, from Lahore to Jena, and what next: animal feed, soil carbon.',
  contact: 'Looking for data roles in food, feed or climate, in Germany or elsewhere in the EU.',
  lost: 'There is nothing at this address.',
}

const TITLES: Record<Route, string> = {
  home: `${person.name}`,
  work: `Work | ${person.name}`,
  research: `Research | ${person.name}`,
  climate: `Climate | ${person.name}`,
  about: `About | ${person.name}`,
  contact: `Contact | ${person.name}`,
  lost: `Not found | ${person.name}`,
}

export default function App() {
  const route = useRoute()
  const [motion, toggleMotion] = useMotion(route)
  const first = useRef(true)
  const travelled = useRef(false) // set when a link on the page started this change, not Back/Forward
  const scrolls = useRef<Record<string, number>>({})
  useReveal(route)
  usePageScroll(route)
  // remember where each page was scrolled to, so Back returns there
  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('a')
      if (a?.getAttribute('href')?.startsWith('#/')) travelled.current = true
    }
    const onScroll = () => { scrolls.current[location.hash || '#/'] = scrollY }
    addEventListener('click', onClick, true)
    addEventListener('scroll', onScroll, { passive: true })
    return () => { removeEventListener('click', onClick, true); removeEventListener('scroll', onScroll) }
  }, [])
  // a new page gets its title; a link starts it at the top with focus on its heading,
  // Back and Forward return to where you were
  useEffect(() => {
    document.title = TITLES[route]
    document.querySelector('meta[name="description"]')?.setAttribute('content', DESCRIPTIONS[route])
    if (first.current) {
      first.current = false
      return
    }
    if (travelled.current) {
      travelled.current = false
      scrollTo(0, 0)
      document.querySelector<HTMLElement>('.page-title, .hero-name')?.focus({ preventScroll: true })
    } else {
      const y = scrolls.current[location.hash || '#/'] ?? 0
      requestAnimationFrame(() => scrollTo(0, y))
    }
  }, [route])
  return (
    <>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus() }}>
        Skip to content
      </a>
      <Topbar route={route} motion={motion} toggleMotion={toggleMotion} />
      <main id="main" className="page" key={route} tabIndex={-1}>
        {route === 'home' && (
          <>
            <Hero />
            <HomeSections />
          </>
        )}
        {route === 'work' && <Work />}
        {route === 'research' && <Research />}
        {route === 'climate' && <ClimatePage />}
        {route === 'about' && <About />}
        {route === 'contact' && <Contact />}
        {route === 'lost' && <Lost />}
      </main>
      <footer className="footer" data-theme="vermilion-noir">
        <p className="wrap">
          Text and figures © Syed Ali Komail Raza. Motifs from the KAIROS design system. Climate figures contain modified
          Copernicus Climate Change Service information (ERA5-Land).
        </p>
      </footer>
    </>
  )
}
