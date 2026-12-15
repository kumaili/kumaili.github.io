# kumaili.github.io

My portfolio: <https://kumaili.github.io>

Built with React and Vite into plain HTML pages. A push to `main` publishes it.

```bash
npm install
npm run dev     # local preview
npm run build   # writes dist/
npm run cv      # after a build: prints the CV to PDF (needs Google Chrome)
```

## Editing

| To change | Edit |
|---|---|
| Text, links, projects, papers | `src/content.ts` |
| CV | `src/Cv.tsx`, then build and `npm run cv` |
| Timeline | `src/Path.tsx` |
| Thesis figures | `src/Thesis.tsx` |
| Layout and photographs | `src/pages.tsx`, `public/photos/` |
| Colours and type | `src/site.css` |

A new project needs an entry in `projects`, a `.piece-<slug>` line in `src/site.css` for its place on the wall, and either two screenshots in `public/previews/` (`<name>-800.webp` and `<name>-1600.webp`, 16:10) or a drawing in `src/Art.tsx`.

## Credits

Photographs and text © Syed Ali Komail Raza. Climate data: ERA5-Land, Copernicus Climate Change Service. Fonts: Archivo and Noto Nastaliq Urdu, SIL Open Font License 1.1.
