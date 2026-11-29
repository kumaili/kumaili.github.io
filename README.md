# kumaili.github.io

Personal site of Syed Ali Komail Raza, live at <https://kumaili.github.io>. It's built with React and Vite and deploys itself to GitHub Pages on every push to `main`.

## Updating the site

Almost every change is an edit to one file, `src/content.ts`. You don't need to touch the design.

### Add a project

Add an entry to `projects`. The order of the list is the order on the site, so put the newest or strongest first. Home shows the first six; the Work page shows them all.

```ts
{
  title: 'Soil carbon dashboard',
  summary: 'One line for the card on Home.',
  what: 'A short paragraph for the Work page: what it is, what you did, what it shows.',
  stack: 'Python, DuckDB',
  href: 'https://github.com/kumaili/soil-carbon', // optional: link to code or a demo
  linkText: 'Code',                               // optional: the link's label
  note: 'The data belong to the client.',         // optional: a short caveat
},
```

Then update the one-line description of the Work page, used by search engines and link previews: `DESCRIPTIONS.work` in `src/App.tsx`.

### Add a paper

Add an entry to `research.papers`. The site links each paper through its DOI.

```ts
{
  title: 'Paper title',
  venue: 'Journal, 2027',
  authors: 'Raza SAK, …',
  doi: '10.xxxx/xxxxx',
},
```

### Change other text

- Your role line, email and profile links: `person`.
- The PhD summary and certification: `research`.
- About: the intro is `person.intro`, the "Next" list is `now`, and the "Path" timeline is in `src/Path.tsx`.
- A page's name or its one-line caption in the page index: `src/pages.ts`.

### Check it, then publish

```bash
npm install
npm run dev
```

Open the address it prints and look over the pages. Then run the build, which also checks the code:

```bash
npm run build
```

Commit and push to `main`. The GitHub Action in `.github/workflows/deploy.yml` builds the site and publishes it, usually within a minute. Its progress shows under the repository's Actions tab.

## Where things are

- `src/content.ts`: all page text.
- `src/pages.ts`: the pages, their captions and their KAIROS palettes.
- `src/App.tsx`: routing, the pages and the home sections.
- `src/Hero.tsx`: the landing scene (seed-pod spires, the atom as a hydrogen 3d(z²) orbital, haze).
- `src/NeonSign.tsx`: the neon Nastaliq name.
- `src/kairos.css`: the design layer. `src/index.css`: older base styles and the climate figure.
- `public/kairos/`: atmospheres and motifs from the KAIROS design system.
- `DESIGN.md`: the design plan.
