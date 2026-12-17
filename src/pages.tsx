import Simamm from './Simamm'
import Home from './Look'
import { ART } from './Art'
import Bar from './Bar'
import Cv from './Cv'
import Path from './Path'
import { ChamberProgramme, Pipeline, SiteMap, StudyMatrix, Translocation } from './Thesis'
import { next, person, projects, research, type Project } from './content'
import { notes } from './leaves'
import Print from './Print'
import winters from './data/winters.json'

type Page = { path: string; key: string; title: string; description: string; view: () => React.JSX.Element }

const PHOTOS = {
  weed: { w: [800, 1000], size: [1000, 462], alt: 'A small plant flowering in the moss between granite cobblestones.' },
  jentower: { w: [800, 1600], size: [1600, 2844], alt: 'The JenTower in Jena rising behind old houses under a pink dawn sky, bare branches in front.' },
} as const

function Photo({ name, sizes, className, eager }: { name: keyof typeof PHOTOS; sizes: string; className?: string; eager?: boolean }) {
  const p = PHOTOS[name]
  const f = (w: number) => `/photos/${name}-${w}.webp`
  return (
    <img
      className={className} src={f(800)} srcSet={p.w.map((w) => `${f(w)} ${w}w`).join(', ')} sizes={sizes}
      width={p.size[0]} height={p.size[1]} alt={p.alt} loading={eager ? undefined : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding={eager ? 'sync' : 'async'}
    />
  )
}

function Picture({ p, sizes, eager }: { p: Project; sizes: string; eager?: boolean }) {
  if (!p.image) return ART[p.slug]?.() ?? null
  const f = (w: number) => `/previews/${p.image!.src}-${w}.webp`
  return <img src={f(800)} srcSet={`${f(800)} 800w, ${f(1600)} 1600w`} sizes={sizes} width={1600} height={1000} alt={p.image.alt} loading={eager ? undefined : 'lazy'} decoding="async" />
}

function Shell({ at, children }: { at?: string; children: React.ReactNode }) {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Bar at={at} />
      <main id="main" tabIndex={-1}>{children}</main>
      <footer className="foot">
        <p>
          <a href={`mailto:${person.email}`}>{person.email}</a> <a href={person.linkedin}>LinkedIn</a> <a href={person.github}>GitHub</a> <a href={person.vsco}>VSCO</a>
        </p>
        <p className="fine">
          Photographs, text and figures © {person.name}. Climate figures contain modified Copernicus Climate Change Service information (ERA5-Land).
        </p>
      </footer>
    </>
  )
}

// A way back to the note that linked here. client.ts shows it when ?from= names that note.
function Back({ path }: { path: string }) {
  const from = [...notes, { id: 'origin', title: 'Where are you from?', url: '/work/genome/' }]
  return from.filter((n) => n.url === path).map((n) => (
    <a key={n.id} className="back" data-from={n.id} href={`/#${n.id}`} hidden><span aria-hidden="true">←</span> Back to “{n.title}”</a>
  ))
}

// The story about a project, for people who came in through the work pages
function Stories({ path }: { path: string }) {
  return notes.filter((n) => n.url === path).map((n) => <p key={n.id}><a href={`/#${n.id}`}>The story behind it: “{n.title}”</a></p>)
}

// The band at the top of a page, with one cutout from the story wall.
function Head({ children, art }: { children: string; art: string }) {
  return <div className="head"><h1 className="title">{children}</h1><div className="stamp"><Print art={art} /></div></div>
}

const CUTOUT: Record<string, string> = { quoting: 'desk/box', genome: 'desk/film', murmur: 'desk/tape', macroscope: 'clips/shoes' }

// The highlight that says most about each project, shown on the Work page
const PROOF: Record<string, number> = { quoting: 2, genome: 0, murmur: 0, macroscope: 1 }

function Wall({ heading: H }: { heading: 'h2' | 'h3' }) {
  return (
    <ul className="wall">
      {projects.map((p, i) => (
        <li key={p.slug} className={`piece piece-${p.slug}`}>
          <div className="words">
            <H><a href={`/work/${p.slug}/`}>{p.short}</a></H>
            <p>{p.summary}</p>
            <p className="proof-tag">{p.highlights[PROOF[p.slug]]}</p>
            <p className="stack">{p.stack}</p>
          </div>
          <div className="pic"><Picture p={p} sizes="(min-width: 56rem) 50vw, 100vw" eager={H === 'h2' && i === 0} /></div>
        </li>
      ))}
    </ul>
  )
}

function Work() {
  return (
    <Shell at="/work/">
      <Head art="desk/box">Work</Head>
      <Wall heading="h2" />
    </Shell>
  )
}

function ProjectPage({ p }: { p: Project }) {
  const next = projects[(projects.indexOf(p) + 1) % projects.length]
  return (
    <Shell at="/work/">
      <Head art={CUTOUT[p.slug]}>{p.short}</Head>
      <Back path={`/work/${p.slug}/`} />
      <article className={`project project-${p.slug}`}>
        {p.slug === 'quoting' ? <Simamm /> : <div className="pic"><Picture p={p} sizes="100vw" eager /></div>}
        <div className="p-text">
          <h2>{p.title}</h2>
          <p>{p.what}</p>
          <Stories path={`/work/${p.slug}/`} />
          {p.href && <p className="acts"><a className="btn" href={p.href}>{p.linkText ?? 'Open'}</a></p>}
        </div>
        <div className="p-side">
          <ul>{p.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
          <p><b>Built with</b> {p.stack}</p>
          {p.note && <p>{p.note}</p>}
        </div>
      </article>
      <a className="next" href={`/work/${next.slug}/`}><span>Next</span> {next.short}</a>
    </Shell>
  )
}

const SAMPLED = winters.filter((w) => w.w >= 2019 && w.w <= 2023)
const MOST = Math.max(...SAMPLED.map((w) => w.frost))

function Research() {
  return (
    <Shell at="/research/">
      <Head art="desk/leaf">Research</Head>
      <Back path="/research/" />
      <div className="onto"><div className="opener" data-collage="opener"><Photo name="weed" sizes="100vw" eager /></div></div>
      <div className="prose"><p className="lede">{research.summary[0]}</p><p>{research.summary[1]}</p></div>

      <h2 id="winters" className="big">65 winters</h2>
      <div className="prose">
        <p>For my thesis I needed more than how cold each winter was. I needed to know when the cold came. So I pulled 65 winters of hourly temperature for Jena from a climate reanalysis.</p>
      </div>
      <figure className="frost" data-frost>
        <div className="years" aria-hidden="true" />
        <canvas role="img" aria-label="Frost over Jena: one row for each winter from 1961 to 2025, one column for each day from 15 October to 20 March. Brighter means more hours below zero. Frost hours have become fewer. Arrow keys read single days." />
        <div className="months" aria-hidden="true" />
        <p className="read" data-read aria-live="polite">Point at any day to read it.</p>
        <figcaption>
          <span className="tag">measured</span> <b>Fig. 1</b> Each row is one winter, 15 October to 20 March, from 1961 at the top to 2025. Brighter means more hours below 0 °C that day. Orange marks the five winters in my study. I collected the plants of 2022 and 2023, and sequenced all of them. Data: ERA5-Land hourly 2 m temperature, grid cell 51.0° N 11.5° E.
        </figcaption>
      </figure>
      <dl className="facts">
        <div><dt>Mean December–February temperature</dt><dd>−0.2 °C in 1961–1990</dd><dd>1.3 °C in 1996–2025</dd></div>
        <div><dt>Frost hours per winter, October to March</dt><dd>about 1,330 then</dd><dd>about 1,040 now</dd></div>
      </dl>
      <figure className="figure">
        <ul className="bars">
          {SAMPLED.map((w) => {
            const after = Math.round(w.frost * w.after)
            return (
              <li key={w.w}>
                <b>{w.w}</b>
                <span className="bar-in" aria-hidden="true"><i style={{ width: `${((w.frost - after) / MOST) * 100}%` }} /><i style={{ width: `${(after / MOST) * 100}%` }} /></span>
                <span>{w.frost} h, {Math.round(w.after * 100)}% after 1 January</span>
              </li>
            )
          })}
        </ul>
        <figcaption>
          <span className="tag">measured</span> <b>Fig. 2</b> Frost hours, October to March, in the five winters of the study. Blue: before 1 January; orange: after. A winter is named by the year of its spring. All five had fewer frost hours than the 1961–1990 average.
        </figcaption>
      </figure>

      <h2 className="big">Four studies</h2>
      <StudyMatrix />
      <div className="sites"><SiteMap /><div><Translocation /><ChamberProgramme /></div></div>
      <Pipeline />

      <h2 className="big">Papers</h2>
      <ul className="papers">
        {research.papers.map((p) => <li key={p.doi}><a href={`https://doi.org/${p.doi}`}>{p.title}</a><span>{p.authors}. {p.venue}.</span>{p.plain && <span> {p.plain}</span>}</li>)}
      </ul>
      <div className="prose">
        <p>Climate keeps coming back in my work. My M.Sc. thesis, with the Max Planck Institute for Biogeochemistry, looked at how populations respond to short swings in climate. I also hold a certificate in global energy and climate policy from the University of London.</p>
      </div>
    </Shell>
  )
}

function About() {
  return (
    <Shell at="/about/">
      <Head art="desk/bird">About</Head>
      <div className="about">
        <Photo name="jentower" sizes="(min-width: 56rem) 42vw, 100vw" eager />
        <div className="about-say">
          <p className="lede">{person.intro}</p>
          <div id="contact">
            <p>I’m looking for work with data, in Germany or elsewhere in the EU. I live in Jena.</p>
            <p className="acts"><a className="btn" href={`mailto:${person.email}`}>{person.email}</a> <a className="btn quiet" href="/cv/">Read the CV</a></p>
          </div>
        </div>
      </div>
      <h2 className="big">Path</h2>
      <Path />
      <h2 className="big">Next</h2>
      <div className="prose"><p className="lede">{next}</p></div>
    </Shell>
  )
}

function CvPage() {
  return <Shell at="/cv/"><Cv /></Shell>
}

export function Lost() {
  return (
    <Shell>
      <h1 className="title">Not here</h1>
      <div className="prose"><p className="lede">There is nothing at this address. Try the <a href="/">home page</a> or the <a href="/work/">work</a>.</p></div>
    </Shell>
  )
}

export const PAGES: Page[] = [
  { path: '/', key: 'home', title: '', description: person.role, view: Home },
  { path: '/work/', key: 'work', title: 'Work', description: `Things I’ve built: ${projects.map((p) => p.short).join(', ')}.`, view: Work },
  ...projects.map((p) => ({ path: `/work/${p.slug}/`, key: p.slug, title: p.title, description: p.summary, view: () => <ProjectPage p={p} /> })),
  { path: '/research/', key: 'research', title: 'Research', description: 'Doctoral research on the bacteria and fungi that live on wild Arabidopsis leaves, and 65 winters of hourly temperature for Jena.', view: Research },
  { path: '/about/', key: 'about', title: 'About', description: 'The path so far, from Lahore to Jena, what comes next, and how to get in touch.', view: About },
  { path: '/cv/', key: 'cv', title: 'CV', description: `One-page CV of ${person.name}.`, view: CvPage },
]
