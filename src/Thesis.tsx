// Schematics of the thesis designs. Design facts only: no unpublished results.

type Mark = 'v' | 'o' | '-'

const STUDIES = [
  { short: 'Wild plants', long: 'Wild plants, five winters' },
  { short: 'Soil × site', long: 'Soil and site separated' },
  { short: 'Chambers', long: 'Winter, genotype and soil in chambers' },
  { short: 'Synthesis', long: 'Synthesis with published series' },
]

const ROWS: { factor: string; cells: [Mark, string][] }[] = [
  {
    factor: 'Site',
    cells: [
      ['v', 'four urban populations'],
      ['v', 'two gardens'],
      ['-', 'chamber'],
      ['o', 'differs between series'],
    ],
  },
  {
    factor: 'Soil',
    cells: [
      ['o', 'carried by each site'],
      ['v', 'two field soils, crossed with site'],
      ['v', 'soil batches; UV-depleted soil'],
      ['-', 'not compared'],
    ],
  },
  {
    factor: 'Winter',
    cells: [
      ['v', 'five winters; timing of the cold'],
      ['-', 'one winter'],
      ['v', 'chamber winter at two severities'],
      ['o', 'winters nested in each series'],
    ],
  },
  {
    factor: 'Season',
    cells: [
      ['v', 'February and March; a weekly series'],
      ['v', 'winter and spring samplings'],
      ['v', 'autumn, winter, spring stages'],
      ['v', 'early to late in each series'],
    ],
  },
  {
    factor: 'Host',
    cells: [
      ['o', 'nested in site'],
      ['v', 'two accessions'],
      ['v', 'accessions, hormone mutants, co-cultivation'],
      ['-', 'not compared'],
    ],
  },
]

const MARK_LABEL: Record<Mark, string> = {
  v: 'varied by design',
  o: 'present but confounded or nested',
  '-': 'held fixed or not compared',
}

export function StudyMatrix() {
  return (
    <figure className="figure" data-reveal>
      <div className="matrix-wrap" tabIndex={0} role="region" aria-label="Study design table (scrolls sideways on small screens)">
        <table className="matrix">
          <thead>
            <tr>
              <th scope="col">
                <span className="sr-only">Factor</span>
              </th>
              {STUDIES.map((s) => (
                <th scope="col" key={s.short}>
                  {s.long}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r.factor}>
                <th scope="row">{r.factor}</th>
                {r.cells.map(([m, text], i) => (
                  <td key={i}>
                    <span className={`mk mk-${m === '-' ? 'f' : m}`} aria-label={MARK_LABEL[m]} role="img" />
                    {text}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <figcaption>
        <span className="tag tag-design">study design</span> <b>Fig. 2</b> Four studies, five factors.{' '}
        <span className="mk mk-v" aria-hidden="true" /> varied by design, <span className="mk mk-o" aria-hidden="true" />{' '}
        present but confounded or nested, <span className="mk mk-f" aria-hidden="true" /> held fixed. Each study fills a
        gap the others leave.
      </figcaption>
    </figure>
  )
}

// Schematic of the field sites on the Saale in Jena. Positions approximate; distances from the thesis.
export function SiteMap() {
  return (
    <figure className="figure" data-reveal>
      <svg viewBox="0 0 320 300" className="sitemap" role="img" aria-labelledby="sitemap-t">
        <title id="sitemap-t">
          Schematic of the field sites along the river Saale in Jena: four wild populations, 0.6 to 3.1 km apart, and two
          translocation gardens 1.5 km apart.
        </title>
        <path
          className="river"
          d="M276 0 C252 40 236 76 222 108 C206 140 176 150 168 172 C160 194 176 214 198 230 C222 248 246 268 262 300"
        />
        <text className="river-label" x="214" y="208" transform="rotate(48 214 208)">
          Saale
        </text>
        <g className="site">
          <rect x="167" y="50" width="11" height="11" className="chem-a" />
          <text x="184" y="60">JT</text>
        </g>
        <g className="site">
          <path d="M136 172 l7 -7 l7 7 l-7 7 z" className="chem-a" />
          <text x="130" y="176" textAnchor="end">
            SW1
          </text>
        </g>
        <g className="site">
          <path d="M160 116 l12 0 l-6 10 z" className="chem-b" />
          <text x="124" y="126">NG2</text>
        </g>
        <g className="site">
          <circle cx="226" cy="276" r="6" className="chem-b" />
          <text x="214" y="280" textAnchor="end">
            Woe
          </text>
        </g>
        <g className="garden">
          <rect x="150" y="100" width="22" height="9" rx="2" />
          <line x1="161" y1="100" x2="161" y2="109" />
          <text x="176" y="108">CG</text>
        </g>
        <g className="garden">
          <rect x="34" y="104" width="22" height="9" rx="2" />
          <line x1="45" y1="104" x2="45" y2="113" />
          <text x="34" y="98">MG</text>
        </g>
        <line className="link" x1="58" y1="106" x2="148" y2="105" />
        <text className="dist" x="103" y="100" textAnchor="middle">
          1.5 km
        </text>
        <g className="north">
          <path d="M28 40 l6 -16 l6 16 l-6 -4 z" />
          <text x="34" y="54" textAnchor="middle">
            N
          </text>
        </g>
        <g className="scale">
          <line x1="24" y1="284" x2="94" y2="284" />
          <text x="24" y="276">about 1 km</text>
        </g>
      </svg>
      <figcaption>
        <span className="tag tag-design">study design</span> <b>Fig. 3</b> Where. Four wild populations grow in sandy
        soil between cobblestones along the Saale, 0.6 to 3.1 km apart. Filled markers (JT, SW1) and open markers (NG2, Woe) show their two glucosinolate chemotypes. Split rectangles: the two gardens of the soil
        experiment, each holding both soils. Schematic, not to scale.
      </figcaption>
    </figure>
  )
}

// The reciprocal translocation, as a timeline with the crossing of soils and sites.
export function Translocation() {
  return (
    <figure className="figure" data-reveal>
      <div className="scroll-x">
      <svg viewBox="0 0 600 180" className="transloc" role="img" aria-labelledby="tl-t">
        <title id="tl-t">
          Two accessions in two inoculated soils were moved on 28 November 2022 so that each garden held both soils, and
          were sampled 11 and 17 weeks later.
        </title>
        <text className="lab" x="0" y="34">
          CG soil
        </text>
        <text className="lab" x="0" y="124">
          MG soil
        </text>
        <rect className="soil-cg" x="64" y="20" width="26" height="20" rx="3" />
        <rect className="soil-mg" x="64" y="110" width="26" height="20" rx="3" />
        <path className="move" d="M92 30 C150 30 150 30 206 30" />
        <path className="move" d="M92 30 C150 30 150 120 206 120" />
        <path className="move" d="M92 120 C150 120 150 30 206 30" />
        <path className="move" d="M92 120 C150 120 150 120 206 120" />
        <g className="garden-box">
          <rect x="208" y="12" width="76" height="38" rx="4" />
          <text x="246" y="36" textAnchor="middle">
            CG garden
          </text>
          <rect x="208" y="102" width="76" height="38" rx="4" />
          <text x="246" y="126" textAnchor="middle">
            MG garden
          </text>
        </g>
        <line className="axis" x1="306" y1="75" x2="590" y2="75" />
        <g className="tick">
          <line x1="310" y1="68" x2="310" y2="82" />
          <text x="310" y="100" textAnchor="start">
            28 Nov 2022
          </text>
          <text x="310" y="60" textAnchor="start" className="cold">
            moved
          </text>
        </g>
        <g className="tick">
          <line x1="497" y1="68" x2="497" y2="82" />
          <text x="503" y="100" textAnchor="end">
            15 Feb
          </text>
          <text x="503" y="60" textAnchor="end" className="cold">
            11 weeks
          </text>
        </g>
        <g className="tick">
          <line x1="588" y1="68" x2="588" y2="82" />
          <text x="590" y="100" textAnchor="end">
            25 Mar
          </text>
          <text x="590" y="60" textAnchor="end" className="warm">
            17 weeks
          </text>
        </g>
        <text className="note" x="0" y="172">
          two accessions (Col-0, NG2) × two soils × two gardens; 8 plants per tray half
        </text>
      </svg>
      </div>
      <figcaption>
        <span className="tag tag-design">study design</span> <b>Fig. 4</b> Separating soil from site. Plants in two
        inoculated soils were moved so that each garden held both, then sampled in winter and in spring. The paper asks
        how the balance of soil and site shifts between the two dates.
      </figcaption>
    </figure>
  )
}

// The chamber programme: autumn, a short cold winter, spring, and a control without winter.
export function ChamberProgramme() {
  return (
    <figure className="figure" data-reveal>
      <div className="programme" role="img" aria-label="Chamber programme: autumn for two weeks, then a two-week winter, then spring; a static control stays in autumn conditions.">
        <div className="lane">
          <span className="stage autumn">
            <b>Autumn</b>
            <span>22 / 18.5 °C, 16 h light, 2 weeks</span>
          </span>
          <span className="stage winter">
            <b className="cold">Winter</b>
            <span>8 h light, 5.5 or 3.5 °C by day, 2 weeks</span>
          </span>
          <span className="stage spring">
            <b className="warm">Spring</b>
            <span>back to autumn conditions, to the same stage</span>
          </span>
        </div>
        <div className="lane">
          <span className="stage autumn ghost" />
          <span className="stage static">
            <b>Static</b>
            <span>no winter, same age as Winter</span>
          </span>
        </div>
      </div>
      <figcaption>
        <span className="tag tag-design">study design</span> <b>Fig. 5</b> The chamber programme behind five
        experiments: two winter severities, natural accessions, hormone mutants, co-cultivation and UV-treated soil.
      </figcaption>
    </figure>
  )
}

// From leaf to model: the sequencing pipeline, with the checks that mattered.
export function Pipeline() {
  const steps = [
    { t: 'Leaves', d: '2–3 rosette leaves, washed, −80 °C' },
    { t: 'DNA', d: 'four extraction batches' },
    { t: 'Libraries', d: '16S and ITS amplicons' },
    { t: 'Sequencing', d: 'MiSeq; NextSeq 500, 864 samples' },
    { t: 'Denoising', d: 'cutadapt, DADA2 on the HPC cluster' },
    { t: 'Checks', d: 'blanks, mock communities, cross-talk, plate position' },
    { t: 'Models', d: 'mixed, Bayesian and meta-analysis' },
  ]
  return (
    <figure className="figure" data-reveal>
      <ol className="pipeline">
        {steps.map((s) => (
          <li key={s.t}>
            <b>{s.t}</b>
            <span>{s.d}</span>
          </li>
        ))}
      </ol>
      <figcaption>
        <span className="tag tag-design">study design</span> <b>Fig. 6</b> From leaf to model. Most of the work sat in the
        sixth step: catching weak plate rows, cross-talk between samples and mislabelled tubes before they became
        findings.
      </figcaption>
    </figure>
  )
}
