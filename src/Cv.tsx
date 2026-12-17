import { person, research } from './content'

// `npm run cv` prints this page to public/Syed-Ali-Komail-Raza-CV.pdf
export const PDF = '/Syed-Ali-Komail-Raza-CV.pdf'

const WORK = [
  { when: '2026–', what: 'Freelance project, Simamm, Multan', text: 'Built a quoting tool: one rate book from separate Excel sheets, and a price and quote from a box size. Within 0.5% on 10,193 of 10,202 old costings.' },
  { when: '2021–2026', what: 'Doctoral research, Friedrich Schiller University Jena', text: 'Sequenced more than 1,000 plants and combined them with three published studies. Built the pipeline from raw reads to mixed, Bayesian and meta-analysis models. Taught microbiome analysis to M.Sc. students for two years.' },
  { when: '2021', what: 'Technical assistant, Max Planck Institute for Chemical Ecology', text: 'Natural product biosynthesis.' },
  { when: '2018–2020', what: 'Research assistant, Max Planck Institute for Chemical Ecology', text: 'Behavioural ecology; co-author of a Current Biology paper.' },
  { when: '2017–2018', what: 'Student assistant, Max Planck Institute for the Science of Human History', text: 'Assisted with micro-CT scanning of animal skulls and bones; built 3D models from the scans.' },
  { when: '2016–2017', what: 'Lecturer, University College Lahore', text: 'Taught Introduction to Communication: academic writing and public speaking. Organised inter-collegiate debate competitions.' },
]
const STUDY = [
  { when: '2021–', what: 'PhD, Microbial Ecology, Friedrich Schiller University Jena', text: 'Thesis submitted 2026, defence expected February–April 2027.' },
  { when: '2020', what: 'M.Sc. Evolution, Ecology & Systematics, Friedrich Schiller University Jena' },
  { when: '2016', what: 'B.Sc. Biology, LUMS' },
]
const SKILLS = [
  ['Data', 'Python, R, SQL (SQLite, DuckDB), Bash; mixed, Bayesian and meta-analysis models'],
  ['Tools', 'FastAPI, Swift and SwiftUI, JavaScript, Git, automated testing'],
  ['Genomics', 'samtools, bcftools, PLINK2, DADA2, HPC clusters'],
  ['Languages', 'English (fluent), German (B1+)'],
]

const Rows = ({ rows }: { rows: { when: string; what: string; text?: string }[] }) => (
  <ul className="cv-rows">
    {rows.map((r) => <li key={r.what}><span>{r.when}</span><div><b>{r.what}</b>{r.text && <p>{r.text}</p>}</div></li>)}
  </ul>
)

export default function Cv() {
  return (
    <div className="cv">
      <p className="acts cv-get"><a className="btn" href={PDF} download>Download as PDF</a></p>
      <article className="sheet">
        <header>
          <h1>{person.name}</h1>
          <p>Scientist. {person.opening}</p>
          <p className="cv-links">{person.place} <a href={`mailto:${person.email}`}>{person.email}</a> <a href="https://kumaili.github.io/">kumaili.github.io</a> <a href={person.linkedin}>linkedin.com/in/kumaili</a></p>
        </header>
        <section><h2>Work</h2><Rows rows={WORK} /></section>
        <section><h2>Education</h2><Rows rows={STUDY} /></section>
        <section><h2>Skills</h2><ul className="cv-rows">{SKILLS.map(([k, v]) => <li key={k}><span>{k}</span><div>{v}</div></li>)}</ul></section>
        <section><h2>Papers</h2><ul className="cv-rows">{research.papers.map((p) => <li key={p.doi}><span>{p.venue.split(', ')[1]}</span><div><a href={`https://doi.org/${p.doi}`}>{p.title}</a>. <i>{p.venue.split(',')[0]}</i>.</div></li>)}</ul></section>
      </article>
    </div>
  )
}
