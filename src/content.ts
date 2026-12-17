export const person = {
  name: 'Syed Ali Komail Raza',
  urdu: 'سید علی کمیل رضا',
  intro:
    'I take messy data from complicated systems and turn it into something people can use. My doctoral research followed the bacteria on wild Arabidopsis through five winters in Jena. The rest of the time I build things for fun, and fix the ones I broke myself.',
  linkedin: 'https://www.linkedin.com/in/kumaili',
  github: 'https://github.com/kumaili',
  vsco: 'https://vsco.co/kumaili/gallery',
  email: 'kumaili@icloud.com',
  opening: 'I take messy data from complicated systems and turn it into something people can use.',
  role: 'Scientist. PhD thesis submitted in 2026, defence expected February–April 2027. Open to data roles in Germany or the EU.',
  place: 'Jena, Germany',
}

export type Project = {
  slug: string // /work/<slug>/
  short: string // title on the wall
  title: string
  summary: string
  what: string
  stack: string
  href?: string
  linkText?: string
  highlights: string[] // Home shows the first two
  note?: string
  image?: { src: string; alt: string } // src: file name in public/previews, without the size
}

export const projects: Project[] = [
  {
    slug: 'quoting',
    short: 'Box in, price out',
    title: 'Simamm Quote',
    summary: 'An app for Simamm, a packaging factory in Multan. Type in a box size and it draws the box, lays it out and prices it.',
    what: 'Paid freelance work for Simamm, built by directing AI coding agents and checking what they did. The costing rates lived in separate Excel sheets, so I pulled them into one rate book with a source and a date for every number. Now you enter a box size and get back a price, a quote and a production plan. The person who does the factory’s costing is testing it now.',
    stack: 'Python, FastAPI, SQLite',
    highlights: ['A source and a date for every number in the rate book', 'A box size in; a price, a quote and a production plan out', '10,193 of 10,202 old costings matched to within half a percent'],
    note: 'Shown with Simamm’s permission. The code and the rates belong to them.',
  },
  {
    slug: 'genome',
    short: 'One whole genome',
    title: 'Human whole-genome analysis',
    summary: 'One human genome, from a 94 GB alignment file to population structure and annotated variants.',
    what: 'A side project. I started with a 94 GB alignment file for one human genome and worked through to population structure. I merged it with the 1000 Genomes reference panel, ran PCA and ADMIXTURE across the genome, and annotated the variants against gnomAD, ClinVar and dbNSFP. The tools had to be built from source on an ARM machine.',
    stack: 'bcftools, samtools, PLINK2, ADMIXTURE, Python',
    highlights: ['Merged with the 1000 Genomes panel; PCA and ADMIXTURE', 'Variants annotated against gnomAD, ClinVar and dbNSFP', 'Tools built from source on an ARM machine'],
    note: 'The data stay private, and so does anything about health.',
  },
  {
    slug: 'murmur',
    short: 'Murmur',
    title: 'Murmur',
    summary: 'Transcription for macOS that keeps your audio, summaries and chat on your own computer.',
    what: 'A transcription app for macOS that keeps your audio on your own computer. The summaries and the chat run on a local language model too.',
    stack: 'Swift, SwiftUI, whisper.cpp, Ollama',
    highlights: ['Transcribes on the Mac itself, with whisper.cpp', 'Summaries and chat from a local model, through Ollama'],
    href: 'https://github.com/kumaili/murmur',
    image: { src: 'murmur', alt: 'Screenshot of Murmur recording: a glowing ring on a dark green ground, a timer at 0:13, buttons to mark it as a meeting, a lecture or a note, and stop, pause and delete controls.' },
    linkText: 'Source code',
  },
  {
    slug: 'macroscope',
    short: 'Macroscope',
    title: 'Macroscope',
    summary: 'Explore how people move around a city: where flows go, which areas hang together, and what is unusual.',
    what: 'For exploring how people move around a city, using aggregated data on a synthetic one. It shows where the flows go, which areas hang together, and when something unusual happens and what probably caused it.',
    stack: 'Python, DuckDB, FastAPI, React, deck.gl',
    highlights: ['Built on aggregated data for a synthetic city', 'Says when something unusual happened and what probably caused it'],
    href: 'https://github.com/kumaili/macroscope',
    image: { src: 'macroscope', alt: 'Screenshot of Macroscope: a hexagon map of the synthetic city, each hexagon coloured by how many people are in it, with transit lines running out to a satellite town and the airport.' },
    linkText: 'Source code',
  },
]

export const research = {
  summary: [
    'I did my doctoral research at Friedrich Schiller University Jena and the Max Planck Institute for Chemical Ecology. It was about the bacteria and fungi that live on Arabidopsis leaves in winter, and what decides who ends up there. Is it where the plant grows, the soil, the weather, or the plant’s own genes? I submitted the thesis in 2026 and expect to defend it between February and April 2027.',
    'I sequenced more than 1,000 plants across two Illumina runs and combined my data with three published studies. Much of the work was making those datasets comparable and catching what was wrong in them before it became a finding.',
  ],
  papers: [
    {
      title: 'Glucosinolate structural diversity shapes recruitment of a metabolic network of leaf-associated bacteria',
      venue: 'Nature Communications, 2024',
      authors: 'Unger K, Raza SAK, Mayer T, … Agler MT',
      doi: '10.1038/s41467-024-52679-7',
    },
    {
      title: 'Competing beetles attract egg-laying in a hawkmoth',
      venue: 'Current Biology, 2022',
      authors: 'Zhang J, Komail Raza SA, … Hansson BS',
      doi: '10.1016/j.cub.2021.12.021',
      plain: 'Tobacco hawkmoths prefer to lay their eggs on plants that beetles are already eating. The caterpillars grow more slowly there, but the beetles change how the plant smells, and parasitic wasps avoid it. I worked on this as a research assistant at the Max Planck Institute for Chemical Ecology, 2018–2020.',
    },
  ],
  certification: 'Neo4j Certified Professional, 2026',
}

export const next = 'Somewhere that living things, data and people meet. Climate, food, health, cities.'
