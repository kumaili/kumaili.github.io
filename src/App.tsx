import Network from './Network'
import { now, person, projects, research } from './content'

function Hero() {
  return (
    <header className="hero">
      <Network />
      <nav className="nav" aria-label="Sections">
        <a href="#work">Work</a>
        <a href="#research">Research</a>
        <a href="#now">Now</a>
        <a href="#contact">Contact</a>
      </nav>
      <div className="hero-text">
        <h1>{person.name}</h1>
        <p className="intro">{person.intro}</p>
        <p className="caption">
          Above: bacteria that rise and fall together on a leaf, drawn as a network like the ones in my thesis. The
          genera are real leaf bacteria; the links are illustrative. Move to stir it.
        </p>
      </div>
    </header>
  )
}

const photo = (slug: string, size: number) => `${import.meta.env.BASE_URL}photos/${slug}-${size}.webp`

// One of my own photographs, used as part of the page rather than in a gallery.
function Photo({ slug, sizes, w, h, alt, title, className }: {
  slug: string
  sizes: number[]
  w: number
  h: number
  alt: string
  title?: string
  className?: string
}) {
  return (
    <figure className={`photo ${className ?? ''}`}>
      <img
        src={photo(slug, sizes[0])}
        srcSet={sizes.map((s) => `${photo(slug, s)} ${s}w`).join(', ')}
        sizes="(max-width: 720px) 100vw, 40vw"
        width={w}
        height={h}
        alt={alt}
        loading="lazy"
        decoding="async"
      />
      {title && (
        <figcaption>
          <i>{title}</i>
        </figcaption>
      )}
    </figure>
  )
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="section" aria-labelledby={`${id}-h`}>
      <h2 id={`${id}-h`}>{title}</h2>
      <div className="section-body">{children}</div>
    </section>
  )
}

export default function App() {
  return (
    <>
      <a className="skip" href="#work">
        Skip to content
      </a>
      <Hero />
      <main>
        <Section id="work" title="Work">
          <p className="lede">
            I build most of my software by directing AI coding agents, then reviewing and testing what they write.
          </p>
          <ul className="projects">
            {projects.map((p) => (
              <li key={p.title} className="project">
                <h3>{p.title}</h3>
                <p>{p.what}</p>
                <p className="meta">
                  <span className="stack">{p.stack}</span>
                  {p.href ? <a href={p.href}>{p.linkText}</a> : p.note && <span className="note">{p.note}</span>}
                </p>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="research" title="Research">
          <p>{research.summary[0]}</p>
          <p>{research.summary[1]}</p>
          <p>
            One result: a group of bacteria around <i>Sphingomonas</i>, the yellow node at the top of this page, kept
            turning up together in four or five of six datasets.
          </p>
          <Photo
            slug="weed"
            sizes={[800, 1000]}
            w={1000}
            h={498}
            title="Weed"
            alt="A small plant flowering in the moss between granite cobblestones."
          />
          <h3 className="sub">Papers</h3>
          <ul className="papers">
            {research.papers.map((p) => (
              <li key={p.title}>
                <span className="paper-title">{p.title}</span>
                <span className="meta">
                  {p.authors}. {p.venue}.
                </span>
              </li>
            ))}
          </ul>
          <p className="meta">{research.certification}</p>
        </Section>

        <Section id="now" title="Now">
          <div className="now-wrap">
            <dl className="now">
              {now.map((n) => (
                <div key={n.topic}>
                  <dt>{n.topic}</dt>
                  <dd>{n.text}</dd>
                </div>
              ))}
            </dl>
            <Photo
              slug="preglow"
              sizes={[800, 1600]}
              w={5616}
              h={9984}
              title="Preglow"
              alt="Bare branches and the edge of a glass balcony in silhouette against an orange and teal sky before sunrise."
              className="photo-tall"
            />
          </div>
        </Section>

        <div className="band">
          <Photo
            slug="small-flowers"
            sizes={[800, 1600]}
            w={4992}
            h={2808}
            alt="Thin stems with tiny white flowers against a dark background."
          />
          <p className="band-note">
            I also take photographs. More on <a href={person.vsco}>VSCO</a>.
          </p>
        </div>

        <Section id="contact" title="Contact">
          <p>
            I’m looking for work in data, microbial ecology, or food and climate systems, in Germany or elsewhere in the
            EU.
          </p>
          <ul className="contact">
            {person.email && (
              <li>
                <a href={`mailto:${person.email}`}>{person.email}</a>
              </li>
            )}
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
        </Section>
      </main>
      <footer className="footer">
        <p>{person.place}</p>
        <p>Photographs © Syed Ali Komail Raza. Please ask before reusing them.</p>
      </footer>
    </>
  )
}
