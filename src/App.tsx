import { FrostRings, StudyWinters } from './Climate'
import Nastaliq from './Nastaliq'
import Network from './Network'
import Path from './Path'
import { useReveal } from './reveal'
import { ChamberProgramme, Pipeline, SiteMap, StudyMatrix, Translocation } from './Thesis'
import { now, person, projects, research } from './content'

const photo = (slug: string, size: number) => `${import.meta.env.BASE_URL}photos/${slug}-${size}.webp`

// One of my own photographs, used as part of the page rather than in a gallery.
function Photo({
  slug,
  sizes,
  w,
  h,
  alt,
  title,
  caption,
}: {
  slug: string
  sizes: number[]
  w: number
  h: number
  alt: string
  title?: string
  caption?: React.ReactNode
}) {
  return (
    <figure className="photo" data-reveal>
      <img
        src={photo(slug, sizes[0])}
        srcSet={sizes.map((s) => `${photo(slug, s)} ${s}w`).join(', ')}
        sizes="(max-width: 720px) 100vw, 30vw"
        width={w}
        height={h}
        alt={alt}
        loading="lazy"
        decoding="async"
      />
      {(title || caption) && (
        <figcaption>
          {title && <i>{title}</i>}
          {title && caption && '. '}
          {caption}
        </figcaption>
      )}
    </figure>
  )
}

function Section({
  id,
  title,
  aside,
  children,
}: {
  id: string
  title: string
  aside?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <section id={id} className="section" aria-labelledby={`${id}-h`}>
      <h2 id={`${id}-h`} data-reveal>
        {title}
      </h2>
      <div className="section-body">{children}</div>
      {aside && <aside className="section-aside">{aside}</aside>}
    </section>
  )
}

// Six squares, one per field dataset: where the Sphingomonas group recurred.
function DatasetStrip() {
  const cells = ['full', 'full', 'full', 'full', 'half', 'empty']
  return (
    <span className="strip" role="img" aria-label="Recurred in four or five of the six datasets">
      {cells.map((c, i) => (
        <span key={i} className={`cell cell-${c}`} />
      ))}
    </span>
  )
}

export default function App() {
  useReveal()
  return (
    <>
      <a className="skip" href="#work">
        Skip to content
      </a>

      <div data-tone="day">
        <header className="hero">
          <Network />
          <nav className="nav" aria-label="Sections">
            <a href="#work">Work</a>
            <a href="#thesis">Thesis</a>
            <a href="#climate">Climate</a>
            <a href="#path">Path</a>
            <a href="#next">Next</a>
            <a href="#contact">Contact</a>
          </nav>
          <div className="hero-text">
            <Nastaliq>{person.name}</Nastaliq>
            <p className="intro">{person.intro}</p>
          </div>
        </header>

        <main>
          <Section id="work" title="Work">
            <ul className="projects">
              {projects.map((p) => (
                <li key={p.title} className="project">
                  <h3>{p.title}</h3>
                  <p>{p.what}</p>
                  <dl className="label">
                    <dt>Built with</dt>
                    <dd>{p.stack}</dd>
                    {p.href ? (
                      <>
                        <dt>Link</dt>
                        <dd>
                          <a href={p.href}>{p.linkText}</a>
                        </dd>
                      </>
                    ) : (
                      p.note && (
                        <>
                          <dt>Note</dt>
                          <dd>{p.note}</dd>
                        </>
                      )
                    )}
                  </dl>
                </li>
              ))}
            </ul>
          </Section>

          <Section
            id="thesis"
            title="Thesis"
            aside={
              <Photo
                slug="weed"
                sizes={[800, 1000]}
                w={1000}
                h={463}
                title="Weed"
                caption="The wild populations I sampled grow in sandy soil between cobblestones like these."
                alt="A small plant flowering in the moss between granite cobblestones."
              />
            }
          >
            <p className="lede">{research.summary[0]}</p>
            <p className="key">
              Figures here are tagged by what they show: <span className="tag tag-measured">measured</span>{' '}
              <span className="tag tag-design">study design</span>{' '}
              <span className="tag tag-illustrative">illustrative</span>. No unpublished results. In figure labels,
              narrow type means cold.
            </p>
            <StudyMatrix />
            <SiteMap />
            <Translocation />
            <ChamberProgramme />
            <p>{research.summary[1]}</p>
            <Pipeline />
            <p>
              One result: a group of bacteria around <i>Sphingomonas</i>, the yellow node in Fig. 1, kept turning up
              together in four or five of six datasets.
            </p>
            <p className="strip-row">
              <DatasetStrip />
              <span className="strip-key">Six field datasets; filled where the group recurred.</span>
            </p>
            <h3 className="sub">Papers</h3>
            <ul className="papers">
              {research.papers.map((p) => (
                <li key={p.title}>
                  <span className="paper-title">{p.title}</span>
                  <span className="mono">
                    {p.authors}. {p.venue}.
                  </span>
                </li>
              ))}
            </ul>
          </Section>

          <Section id="climate" title="Climate">
            <p className="lede">
              For my thesis I needed more than how cold each winter was. I needed to know when the cold came. So I
              pulled 65 winters of hourly temperature for Jena from a climate reanalysis.
            </p>
            <FrostRings />
            <dl className="stats">
              <div>
                <dt>Mean December–February temperature</dt>
                <dd>
                  −0.2 °C in 1961–1990, 1.3 °C in 1996–2025
                </dd>
              </div>
              <div>
                <dt>Frost hours per winter, October to March</dt>
                <dd>about 1,330 then, about 1,040 now</dd>
              </div>
            </dl>
            <StudyWinters />
            <p>
              Climate keeps coming back in my work. My M.Sc. thesis, with the Max Planck Institute for Biogeochemistry,
              looked at how populations respond to short swings in climate. In 2024 I gave a talk at ASM Microbe on
              climate-driven ecological change, and I hold a certificate in global energy and climate policy from the
              University of London.
            </p>
          </Section>

          <Section id="path" title="Path">
            <Path />
          </Section>
        </main>
      </div>

      <div className="horizon horizon-dusk" aria-hidden="true" />

      <div data-tone="dusk">
        <Section
          id="next"
          title="Next"
          aside={
            <Photo
              slug="preglow"
              sizes={[800, 1600]}
              w={5616}
              h={9135}
              title="Preglow"
              caption="Bare branches before sunrise."
              alt="Bare branches and the edge of a glass balcony in silhouette against an orange and teal sky before sunrise."
            />
          }
        >
          <dl className="now">
            {now.map((n) => (
              <div key={n.topic}>
                <dt>{n.topic}</dt>
                <dd>{n.text}</dd>
              </div>
            ))}
          </dl>
        </Section>
      </div>

      <div className="horizon horizon-night" aria-hidden="true" />

      <div data-tone="night">
        <div className="band">
          <Photo
            slug="small-flowers"
            sizes={[800, 1600]}
            w={4992}
            h={2808}
            alt="Thin stems with tiny white flowers against a dark background."
          />
          <p className="band-note">
            I photograph small plants and the night on a Fujifilm X-Pro3. More on <a href={person.vsco}>VSCO</a>.
          </p>
        </div>

        <section id="contact" className="section contact-section" aria-labelledby="contact-h">
          <h2 id="contact-h">Contact</h2>
          <div className="section-body">
            <p>
              I’m looking for work with data, ideally on food, feed or climate, in Germany or elsewhere in the EU. I live
              in Jena.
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
          </div>
        </section>

        <footer className="footer">
          <p>Text, figures and photographs © Syed Ali Komail Raza. Climate figures contain modified Copernicus Climate Change Service information (ERA5-Land).</p>
        </footer>
      </div>
    </>
  )
}
