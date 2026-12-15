// A dated path through the CV. Every line matches the CV.

const PATH: { when: string; what: React.ReactNode; where: string }[] = [
  { when: '2012–2016', what: 'B.Sc. Biology, minor in political science', where: 'LUMS, Lahore' },
  { when: '2014–2015', what: 'Director of external relations: student exchanges with partners in five countries', where: 'AIESEC Lahore' },
  {
    when: '2016–2017',
    what: 'Lecturer; editor of science textbooks for Pakistan’s national curriculum, grades 1–3',
    where: 'University College Lahore; Pixel Publications',
  },
  {
    when: '2018–2020',
    what: 'M.Sc. Evolution, Ecology & Systematics; thesis on population responses to short-term climate variability',
    where: 'FSU Jena, with the MPI for Biogeochemistry and Helmholtz UFZ',
  },
  {
    when: '2018–2020',
    what: (
      <>
        Research assistant in behavioural ecology; co-author of a <i>Current Biology</i> paper (2022)
      </>
    ),
    where: 'MPI for Chemical Ecology, Jena',
  },
  { when: '2021', what: 'Technical assistant in natural product biosynthesis', where: 'MPI for Chemical Ecology' },
  {
    when: '2021–2026',
    what: 'PhD research on the leaf microbiome through winter (thesis submitted 2026, defence expected February–April 2027); taught Microbiome Analysis to M.Sc. students for two years; co-supervised two theses',
    where: 'FSU Jena, IMPRS for Chemical Ecology',
  },
  { when: '2023', what: 'Organised a plant-microbiome symposium for about 150 people; poster with a travel award at IS-MPMI', where: 'Jena; Rhode Island' },
  { when: '2024', what: 'Talk on climate-driven ecological change', where: 'ASM Microbe, Atlanta' },
  { when: '2024–', what: 'Artist manager: scheduling and logistics', where: 'SonneMondSterne festival' },
  { when: '2026', what: 'Thesis submitted; freelance software for a manufacturer; Neo4j certification', where: 'Jena' },
]

export default function Path() {
  return (
    <ol className="path">
      {PATH.map((p, i) => (
        <li key={i}>
          <b>{p.when}</b>
          <span>{p.what}</span>
          <span className="soft">{p.where}</span>
        </li>
      ))}
    </ol>
  )
}
