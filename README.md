# kumaili.github.io

My portfolio: <https://kumaili.github.io>

Built with React and Vite into plain HTML pages. A push to `main` publishes it.

```bash
npm install
npm run dev     # local preview
npm run build   # writes dist/
npm run cv      # after a build: prints the CV to PDF and remakes the sharing picture (needs Google Chrome)
```

## Editing

| To change | Edit |
|---|---|
| Home page stories and side notes | `src/leaves.ts` |
| Places, pairs, timeline, origins | `src/Between.tsx`, `src/TwoThings.tsx`, `src/Meanwhile.tsx`, `src/Origin.tsx` |
| Text, links, projects, papers | `src/content.ts` |
| CV | `src/Cv.tsx`, then build and `npm run cv` |
| Career timeline | `src/Path.tsx` |
| Thesis figures | `src/Thesis.tsx`; their moving versions `src/lab.ts` |
| Layout and photographs | `src/pages.tsx`, `public/photos/` |
| Colours and type | `src/site.css`; home page `src/look.css` |

A new project needs an entry in `projects`, a `.piece-<slug>` line in `src/site.css` for its place on the wall, and either two screenshots in `public/previews/` (`<name>-800.webp` and `<name>-1600.webp`, 16:10) or a drawing in `src/Art.tsx`.

## Credits

Photographs and text © Syed Ali Komail Raza. Nine cutouts (the pinwheel, side-view fox, hourglass and eye in `public/clips`, and the moon, raven, stegosaurus, railcar and river map in `public/relics`) were redrawn at a larger size with Google’s image model. The cutouts in `public/desk` and `public/relics` are AI-generated illustrations, except these in `public/relics`: the hawkmoth (cut from the author’s own photo), the Earth (NASA, Apollo 17, public domain), the Golden Record (NASA/JPL, public domain), `public/photos/dot.webp` (NASA/JPL-Caltech, processed by Kevin M. Gill, cropped), the Whirlpool Galaxy (NASA and ESA, public domain), the fruit fly (*Contributions to the genetics of Drosophila melanogaster*, 1919, Biodiversity Heritage Library, public domain), the thermometer (The Met, CC0), the Multan shrine ([Tahsin Shah](https://commons.wikimedia.org/wiki/File:Shah_Rukn-e-Alam_Shrine.jpg), CC BY-SA 4.0, changed) and the JenTower ([Catatine](https://commons.wikimedia.org/wiki/File:JenTower,_Jena_2023-1.jpg), CC0). `multan.webp` and `twocities.webp` are therefore shared under CC BY-SA 4.0. The empty boat is cut from a photo by [Fulvio Spada](https://commons.wikimedia.org/wiki/File:Empty_shikara_on_Dal_Lake,_Srinagar,_India_2013-08-23_(flickr_9967093983).jpg), CC BY-SA 2.0, changed; `shikara.webp` is shared under the same licence. One photograph is by someone else, cropped: [Ashura in Karachi](https://commons.wikimedia.org/wiki/File:Ashura_Karachi_Pakistan.jpg), Asif Babar, Voice of America, public domain. Climate data: ERA5-Land, Copernicus Climate Change Service. `public/data/people.json` is made from 1000 Genomes Project data, phase 3, without sample names. Map: Natural Earth, public domain. Fonts: Archivo, Anton, Space Mono and Noto Nastaliq Urdu, SIL Open Font License 1.1. The cutouts in `public/cast` are AI-generated illustrations, including every person, except the temple columns (Frank Mason Good, Library of Congress, public domain), the cliffs (Nearodney, Wikimedia Commons, public domain) and the smoke (a free Wikimedia Commons photo). `public/multan` is made from Landsat (USGS and NASA) and a NASA picture of the Nile; the outline in `src/multan.json` follows roads mapped by OpenStreetMap contributors, ODbL. Border maps (`src/data/borders.json`) are made from Natural Earth, public domain.
