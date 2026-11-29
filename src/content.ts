// All page text lives here. Facts match the CV; nothing here is invented.

export const person = {
  name: 'Syed Ali Komail Raza',
  intro:
    'I take messy data from complicated systems and turn it into something people can use. My PhD followed the bacteria on wild Arabidopsis through five winters in Jena. Along the way I built software for a packaging manufacturer and worked through a whole human genome. Next I’d like to work on animal feed and soil carbon.',
  linkedin: 'https://www.linkedin.com/in/kumaili',
  github: 'https://github.com/kumaili',
  vsco: 'https://vsco.co/kumaili/gallery',
  email: 'kumaili@icloud.com',
  role: 'PhD. Data pipelines and software. Open to data roles in food, feed and climate, in Germany or the EU.',
  place: 'Jena, Germany',
}

export type Project = {
  title: string
  summary: string
  what: string
  stack: string
  href?: string
  linkText?: string
  note?: string
}

export const projects: Project[] = [
  {
    title: 'Quoting system for a packaging manufacturer',
    summary: 'A rate book and quoting engine for a packaging manufacturer, checked against their spreadsheets by about 1,500 tests.',
    what: 'Paid freelance work. The costing rates lived in separate Excel sheets, so I pulled them into one rate book with a source and a date for every number. Now you enter a box size and get back a price, a quote and a production plan. About 1,500 automated tests check the results against the client’s own spreadsheets.',
    stack: 'Python, FastAPI, SQLite',
    note: 'The code belongs to the client.',
  },
  {
    title: 'Human whole-genome analysis',
    summary: 'One human genome, from a 94 GB alignment file to population structure and annotated variants.',
    what: 'A side project. I started with a 94 GB alignment file for one human genome and worked through to population structure. I merged it with the 1000 Genomes reference panel, ran PCA and ADMIXTURE across the genome, and annotated the variants against gnomAD, ClinVar and dbNSFP. The tools had to be built from source on an ARM machine.',
    stack: 'bcftools, samtools, PLINK2, ADMIXTURE, Python',
    note: 'Methods only; the data stay private.',
  },
  {
    title: 'Murmur',
    summary: 'Transcription for macOS that keeps your audio, summaries and chat on your own computer.',
    what: 'A transcription app for macOS that keeps your audio on your own computer. The summaries and the chat run on a local language model too.',
    stack: 'Swift, SwiftUI, whisper.cpp, Ollama',
    href: 'https://github.com/kumaili/murmur',
    linkText: 'Code',
  },
  {
    title: 'Macroscope',
    summary: 'Explore how people move around a city: where flows go, which areas hang together, and what is unusual.',
    what: 'For exploring how people move around a city, using aggregated data on a synthetic one. It shows where the flows go, which areas hang together, and when something unusual happens and what probably caused it.',
    stack: 'Python, DuckDB, FastAPI, React, deck.gl',
    href: 'https://github.com/kumaili/macroscope',
    linkText: 'Code',
  },
  {
    title: 'When Networks Die',
    summary: 'A map of 5,000 years of trade networks linking up, falling apart and finding each other again.',
    what: 'A map of 5,000 years of trade networks. You can watch civilisations link up, fall apart and find each other again.',
    stack: 'JavaScript',
    href: 'https://plantmicrobiosis.github.io/networks-die/',
    linkText: 'Open the map',
  },
]

export const research = {
  summary: [
    'I did my PhD at Friedrich Schiller University Jena and the Max Planck Institute for Chemical Ecology. It was about the bacteria and fungi that live on Arabidopsis leaves in winter, and what decides who ends up there. Is it where the plant grows, the soil, the weather, or the plant’s own genes? I submitted the thesis in 2026.',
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
