// All page text lives here. Facts match the CV; nothing here is invented.

export const person = {
  name: 'Syed Ali Komail Raza',
  urdu: 'سید علی کمیل رضا',
  intro:
    'I take messy data from complicated systems and turn it into something people can use. My doctoral research followed the bacteria on wild Arabidopsis through five winters in Jena. Along the way I built software for a packaging manufacturer and worked through a whole human genome. Next I’d like to work on animal feed and soil carbon.',
  linkedin: 'https://www.linkedin.com/in/kumaili',
  github: 'https://github.com/kumaili',
  vsco: 'https://vsco.co/kumaili/gallery',
  email: 'kumaili@icloud.com',
  opening: 'I take messy data from complicated systems and turn it into something people can use.',
  role: 'Scientist and software developer. PhD thesis submitted in 2026, defence expected February–April 2027. Open to data roles in Germany or the EU.',
  place: 'Jena, Germany',
}

export type Project = {
  slug: string // the page address: /work/<slug>/
  short: string // the big title on the wall
  title: string
  summary: string
  what: string
  stack: string
  href?: string
  linkText?: string
  // one to three short facts from `what` that the summary doesn't already give; Home shows the first two
  highlights: string[]
  note?: string
  // a screenshot: `src` is the file name in public/previews without its size, so 'murmur' means
  // murmur-800.webp and murmur-1600.webp (both 16:10). Without one, add a drawing in src/Art.tsx.
  image?: { src: string; alt: string }
}

export const projects: Project[] = [
  {
    slug: 'quoting',
    short: 'Box in, price out',
    title: 'Quoting system for a packaging manufacturer',
    summary: 'A rate book and quoting engine for a packaging manufacturer, checked against their spreadsheets by about 1,500 tests.',
    what: 'Paid freelance work. The costing rates lived in separate Excel sheets, so I pulled them into one rate book with a source and a date for every number. Now you enter a box size and get back a price, a quote and a production plan. About 1,500 automated tests check the results against the client’s own spreadsheets.',
    stack: 'Python, FastAPI, SQLite',
    highlights: ['A source and a date for every number in the rate book', 'A box size in; a price, a quote and a production plan out', 'About 1,500 automated tests against the client’s own spreadsheets'],
    note: 'The code belongs to the client.',
  },
  {
    slug: 'genome',
    short: 'One whole genome',
    title: 'Human whole-genome analysis',
    summary: 'One human genome, from a 94 GB alignment file to population structure and annotated variants.',
    what: 'A side project. I started with a 94 GB alignment file for one human genome and worked through to population structure. I merged it with the 1000 Genomes reference panel, ran PCA and ADMIXTURE across the genome, and annotated the variants against gnomAD, ClinVar and dbNSFP. The tools had to be built from source on an ARM machine.',
    stack: 'bcftools, samtools, PLINK2, ADMIXTURE, Python',
    highlights: ['Merged with the 1000 Genomes panel; PCA and ADMIXTURE', 'Variants annotated against gnomAD, ClinVar and dbNSFP', 'Tools built from source on an ARM machine'],
    note: 'Methods only; the data stay private.',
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
  {
    slug: 'networks-die',
    short: 'When Networks Die',
    title: 'When Networks Die',
    summary: 'A map of 5,000 years of trade networks linking up, falling apart and finding each other again.',
    what: 'A map of 5,000 years of trade networks. You can watch civilisations link up, fall apart and find each other again.',
    stack: 'JavaScript',
    highlights: ['An interactive map that runs in the browser'],
    href: 'https://plantmicrobiosis.github.io/networks-die/',
    image: { src: 'networks-die', alt: 'Screenshot of When Networks Die: Bronze Age trade routes linking Egypt, the Hittites, Cyprus, the Levant and Babylon on a relief map.' },
    linkText: 'Live demo',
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
    },
  ],
  certification: 'Neo4j Certified Professional, 2026',
}

export const now = [
  {
    topic: 'Animal feed from algae and microbes',
    text: 'Algae, seaweed and microbial protein as animal feed, and what they do to the microbes in an animal’s gut. Some seaweeds cut methane from cattle by suppressing the microbes that make it.',
  },
  {
    topic: 'Soil carbon',
    text: 'Whether soil holds on to carbon or breathes it back out depends a lot on its microbes. I’d like to help measure that.',
  },
  {
    topic: 'Pakistan and Germany under stress',
    text: 'I’m from Pakistan and have lived in Germany for eight years. I keep coming back to how differently the two handled shocks like COVID: blanket lockdowns in one, Pakistan’s targeted “smart lockdown” in the other.',
  },
]
