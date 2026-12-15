# kumaili.github.io

Personal site of Syed Ali Komail Raza, live at <https://kumaili.github.io>. Every page is written as plain HTML at build time with React and Vite, and the site deploys itself to GitHub Pages on every push to `main`.

## Updating the site

Almost every change is an edit to one file, `src/content.ts`.

### Add a project

Add an entry to `projects`. The order of the list is the order on the site. Each project gets its own page at `/work/<slug>/`.

```ts
{
  slug: 'soil-carbon',              // the page address
  short: 'Soil carbon',             // the big title; keep it to a few words
  title: 'Soil carbon dashboard',   // the full name, on the project's page
  summary: 'One line for the wall.',
  what: 'A short paragraph: what it is, what you did, what it shows.',
  stack: 'Python, DuckDB',
  highlights: ['Two or three short facts', 'each a line'],
  href: 'https://github.com/kumaili/soil-carbon', // optional
  linkText: 'Source code',                        // optional
  note: 'The data belong to the client.',         // optional
  image: { src: 'soil-carbon', alt: 'What the picture shows, in one sentence.' },
},
```

For the picture, put two 16:10 WebP files in `public/previews/`: `soil-carbon-800.webp` (800 × 500) and `soil-carbon-1600.webp` (1600 × 1000). A project with nothing to screenshot can have a drawing in `src/Art.tsx` instead.

Each piece on the wall has its own size and place. Give a new one a line in `src/site.css`, next to `.piece-macroscope`, for example `.piece-soil-carbon { grid-column: 4 / -1; }`.

### Change other text

- Opening line, email and links: `person`. Papers: `research.papers`. The "Next" list: `now`.
- The "Path" timeline: `src/Path.tsx`.
- The CV: `src/Cv.tsx`. Then run `npm run build && npm run cv` to print the PDF again (needs Google Chrome).

### Change a photograph

They are in `public/photos/`, listed with their descriptions at the top of `src/pages.tsx`. To take one out, remove its `<Photo …/>` line.

### Check it, then publish

```bash
npm install
npm run dev
npm run build
```

Commit and push to `main`. The GitHub Action in `.github/workflows/deploy.yml` builds the site and publishes it.

## Where things are

- `src/content.ts`: the text. `src/pages.tsx`: the pages. `src/Cv.tsx`: the CV.
- `src/site.css`: the one stylesheet. Its colours come from one photograph, *Preglow*.
- `src/Thesis.tsx`: the study-design figures. `src/frost.ts`: the chart of 65 winters, the only script besides the styles.
- `src/render.tsx` and `scripts/prerender.mjs`: turn the pages into HTML files. Links to the old site (`/#/work`) are forwarded in `index.html`.
- `public/fonts/`: Noto Nastaliq Urdu Bold (SIL Open Font License 1.1), cut down to the letters of the Urdu name.
- `DESIGN.md`: the history of the design.
