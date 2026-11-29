// All page text lives here. Facts match the CV; nothing here is invented.

export const person = {
  name: 'Syed Ali Komail Raza',
  intro:
    "I'm a microbial ecologist who builds data pipelines and software. My PhD followed the bacteria on Arabidopsis leaves through winter. Next, I want to work on feed, carbon and food systems that hold up under stress.",
  linkedin: 'https://www.linkedin.com/in/kumaili',
  github: 'https://github.com/kumaili',
  vsco: 'https://vsco.co/kumaili/gallery',
  email: '', // add the personal email here when ready; the link appears automatically
  place: 'Jena, Germany',
}

export type Project = {
  title: string
  what: string
  stack: string
  href?: string
  linkText?: string
  note?: string
}

export const projects: Project[] = [
  {
    title: 'Quoting system for a packaging manufacturer',
    what: 'A paid freelance project. I moved every costing rate out of separate Excel sheets into one rate book with sources and dates, then automated the calculation from a box size to a price, a quote and a production plan. About 1,500 automated tests check it against the client’s own spreadsheets.',
    stack: 'Python, FastAPI, SQLite',
    note: 'The code belongs to the client.',
  },
  {
    title: 'Human whole-genome analysis',
    what: 'A personal project: a whole human genome, from a 94 GB alignment file to population structure. I merged it with the 1000 Genomes reference panel, ran genome-wide PCA and ADMIXTURE, and annotated variants against gnomAD, ClinVar and dbNSFP, building the tools from source on an ARM machine.',
    stack: 'bcftools, samtools, PLINK2, ADMIXTURE, Python',
    note: 'Methods only; the data stay private.',
  },
  {
    title: 'Murmur',
    what: 'Private transcription for macOS. Audio never leaves the machine; summaries and chat run on a local language model.',
    stack: 'Swift, SwiftUI, whisper.cpp, Ollama',
    href: 'https://github.com/kumaili/murmur',
    linkText: 'Source on GitHub',
  },
  {
    title: 'Macroscope',
    what: 'An instrument for exploring aggregated human-mobility data: flows, communities, anomalies and their likely causes, on a synthetic city.',
    stack: 'Python, DuckDB, FastAPI, React, deck.gl',
    href: 'https://github.com/kumaili/macroscope',
    linkText: 'Source on GitHub',
  },
  {
    title: 'When Networks Die',
    what: 'An interactive map of 5,000 years of trade networks: how connected civilisations grew, collapsed and reconnected.',
    stack: 'JavaScript',
    href: 'https://plantmicrobiosis.github.io/networks-die/',
    linkText: 'Open the map',
  },
  {
    title: 'Second Brain mod',
    what: 'A Claude Code plugin that captures thoughts into an Obsidian vault, searches it, and resurfaces notes I haven’t opened in a while.',
    stack: 'TypeScript',
    href: 'https://github.com/kumaili/second-brain-mod',
    linkText: 'Source on GitHub',
  },
]

export const research = {
  summary: [
    'My PhD, at Friedrich Schiller University Jena and the Max Planck Institute for Chemical Ecology, asked what shapes the bacteria and fungi on Arabidopsis leaves through winter: place, soil, climate or the plant’s own genes. The thesis was submitted in 2026.',
    'I sequenced more than 1,000 plants across two Illumina runs and combined my data with three published studies. Much of the work was making those datasets comparable and catching what was wrong in them before it became a finding.',
    'One result: a group of bacteria around Sphingomonas, the yellow node at the top of this page, kept turning up together in four or five of six datasets.',
  ],
  papers: [
    {
      title: 'Glucosinolate structural diversity shapes recruitment of a metabolic network of leaf-associated bacteria',
      venue: 'Nature Communications, 2024',
      authors: 'Unger K, Raza SAK, Mayer T, … Agler MT',
    },
    {
      title: 'Competing beetles attract egg-laying in a hawkmoth',
      venue: 'Current Biology, 2022',
      authors: 'Co-author',
    },
    {
      title: 'Site and winter structure the leaf bacteria and fungi of wild Arabidopsis thaliana across five winters',
      venue: 'In preparation',
      authors: 'First author',
    },
    {
      title: 'The balance of soil and site influence on the Arabidopsis leaf microbiome shifts between 11 and 17 weeks after reciprocal transfer to the field',
      venue: 'In preparation',
      authors: 'First author',
    },
  ],
  certification: 'Neo4j Certified Professional, 2026',
}

export const now = [
  {
    topic: 'Feed that doesn’t compete with people',
    text: 'Algae, seaweed and microbial protein as animal feed, and what they do to the microbes in an animal’s gut. Some seaweeds cut methane from cattle by suppressing the microbes that make it.',
  },
  {
    topic: 'Carbon that stays in the ground',
    text: 'Whether soil keeps carbon or breathes it out depends largely on its microbes. I want to work on measuring that properly.',
  },
  {
    topic: 'Why some systems bend and others break',
    text: 'I’m from Pakistan and have lived in Germany for eight years. How differently the two handled shocks like COVID, from blanket lockdowns to Pakistan’s targeted “smart lockdown”, is a question I keep coming back to.',
  },
]
