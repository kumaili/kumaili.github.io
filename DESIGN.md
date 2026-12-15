# Design plan: kumaili.github.io

> This is a history of the design, oldest first; earlier revisions describe things that have since been replaced, such as the network hero and the handwritten name in Gulzar (`src/data/nastaliq.json` no longer exists). Figure numbers here are the old ones: the site now counts from Fig. 1, so old Fig. 2 is Fig. 1. The last revision describes the site as it is.

**Subject:** Syed Ali Komail Raza works with messy data from complicated systems. Their PhD followed leaf bacteria through winter, and they now build data pipelines and software.
**Audience:** hiring managers, PIs and collaborators arriving from a CV or LinkedIn.
**Job:** in 30 seconds, show who they are, what they can build, and what they care about, with links to the evidence.

## The one memorable thing
The hero is a **living co-occurrence network of leaf bacteria**. It is the kind of network the thesis built, and drawn around a yellow *Sphingomonas* hub, echoing the real finding that a group of bacteria around *Sphingomonas* recurred across datasets.
- It drifts slowly.
- Bacteria lean away from the cursor or finger.
- Tapping a microbe lights up its partners and names it.
- It is labelled as illustrative: the genera are real leaf bacteria, but the links are drawn for illustration.
- Everything else on the page stays quiet.

## Colour (winter leaf, not cream or black)
| Name | Hex | Use |
|---|---|---|
| Lichen | #EDF1EA | Page background (pale grey-green) |
| Leaf ink | #1C2A21 | Text (green-black, the shade under a leaf) |
| Chlorophyll | #3D6A34 | Links and network edges |
| Sphingomonas yellow | #D9A22A | The hub only; *Sphingomonas* colonies are yellow-pigmented |
| Frost | #9DB6C1 | Quiet secondary nodes and rules |

## Type
- **Spectral** (serif, scholarly, made for screens): name, headings and prose. Body line-height 1.6, measure about 64ch.
- **IBM Plex Sans Condensed**: the narrow technical voice for stacks, dates and the network labels. Sentence case, no tracked caps.
- Both are self-hosted (fontsource), so no Google Fonts call. This matters for GDPR in Germany.

## Layout
```
┌──────────────────────────────────────────────┐
│ (network canvas, ~88vh, full bleed)          │
│                                  nav: Work Research Contact
│                                              │
│  Syed Ali Komail Raza                        │
│  I make messy biological data usable …       │
│  caption: what you're looking at, how to use │
└──────────────────────────────────────────────┘
  left-aligned single column, 64ch, generous left margin on desktop
  Work      : list rows (title · one line · stack · link), not cards
  Research  : thesis in 3 sentences, the Sphingomonas finding, papers
  Now       : alternative feed, carbon capture, resilient systems
  Contact   : LinkedIn, GitHub, email (when provided)
```
- Everything is left-aligned; there are no centred sections.
- Section headings sit in a narrow left column on wide screens, and stack above the content on phones.

## Review against the defaults
- **No cards, no gradients:** projects are plain rows with a rule under each.
- **No eyebrow labels:** none in caps, no numbered markers.
- **One motion moment:** the network. Sections don't animate in. With reduced motion, the network is drawn once, still.
- **The palette comes from the subject** (a leaf in winter plus a pigmented bacterium), not a stock combination.

## Revision 2 (after an outside design critique)
- **Hero is now "Fig. 1":** a labelled figure with a legend, faint module outlines and two link strengths. The two competing instructions became one caption, and a halo keeps nodes off the *Sphingomonas* label.
- **Six-dataset strip in Research:** four filled cells, one half-filled and one empty, showing "four or five of six".
- **Three columns from 1100 px:** a pinned heading, a 62ch text column, and a margin column holding the photographs.
- **Project metadata as specimen labels:** fixed fields (Built with / Link / Note) in a hairline box, set in IBM Plex Mono.
- **IBM Plex Mono replaces Plex Sans Condensed** for all technical text.
- **Night palette from the photo band to the end,** sampled from *Preglow*: #14181a, teal #7fb9bf, ember #e8885a. All text contrast is 5.5:1 or higher.
- **Plainer copy:** "Now" became "Next", with plain topic names; footer place line removed.
- **Watermarks cropped** off *Preglow* and *Weed*.

## Revision 3: thesis, climate, path; new type and palette
- **Type, three variable faces:**
  - Archivo (display, width axis);
  - Literata (text and genus italics);
  - Martian Mono (data).
- **Signature move:** width is temperature. The name "freezes" from 100% to 62% width; cold labels are condensed, warm ones wide.
- **Palette:** rime #e6ecee, Saale night #0e2126, granite #353e43, frost #a9bfc8, Saale #17616b, dawn #e2b1a1, ember #ee7a4e, Sphingomonas #e0a526, brick #8a3320. Cold–warm ramp #1e4d6b to #8a3320.
- **Tones:** day (Work, Thesis, Climate, Path) → dusk (Next) → night (photo and Contact), with gradient horizons only between tones.
- **Evidence tags** by border: solid = measured, double = study design, dashed = illustrative.
- **Thesis figures,** design facts only:
  - a matrix of the four studies;
  - a schematic site map;
  - the translocation timeline;
  - the chamber programme;
  - the pipeline.
- **Climate figures** from ERA5-Land hourly 2 m temperature at 51.0 N 11.5 E, computed 2026-11-29:
  - frost rings, 65 winters, 15 Oct to 20 Mar;
  - frost hours before and after 1 January for 2019–2023;
  - December–February means: −0.2 °C (1961–90), 1.3 °C (1996–2025).
- **Left out at the owner's request:** the urban-design studies and the microbial dark-matter review.

## Revision 4: fixes from an outside visual audit
- **Fig. 4:** date labels no longer collide; on phones the figure scrolls sideways instead of shrinking to 5 px text.
- **Fig. 1:** nodes and edges are stronger (node #6f93a1, edges at 45%), and four genera are named at rest. The hint reads "Point at or tap".
- **Phones:** the name and intro come before the figure.
- **Fig. 7:** smaller radius (no clipping), October label, year labels 1961/1980/2000/2025, thin gold rims on the sampled winters, a five-step colour key, and tap support. Wide on desktop.
- **Width means temperature only:** headings and table heads are back to 100%; no width classes on Literata text; one explanation in the figure key.
- **Mono text has a 12 px floor;** plate captions are aligned; project labels are lighter; headings are clearer.
- **Fig. 3:** CG moved off the river, north arrow added, chemotype key spelled out.
- **Fig. 8 caption** notes that all five sampled winters had fewer frost hours than the 1961–1990 average.
- **Night horizon** without the brown smear; a smaller *Preglow* in Next.

## Revision 5: After dark (owner's choice)
- **Identity:** no label. "I make messy data from living systems usable: leaves, soils, genomes and climate."
- **AI framing removed:** no Work lede about AI agents; the Claude Code plugin is dropped from Work.
- **Palette** from the night photos: ink #0b1416, paper #ede6da, soft #9fb0ae, ember #ff6b3d (links), vermilion #e0263a (decoration only), cyan #4fd1e0, ice #cff6fa, Sphingomonas #e0a526. Contrast on ink: paper 15.0, soft 8.3, ember 6.6, cyan 10.2.
- **Type:** Bricolage Grotesque (display and small labels, width 75–100) + Newsreader (text, optical sizes, italics for genera).
- **Motion** (all off under prefers-reduced-motion):
  - **Hero:** glowing nodes, light pulses travelling along strong links, a fading ember cursor trail, and two ambient light blooms drifting slowly.
  - **Name:** the Urdu name is written in ember above the Latin one, then fades.
  - **Reveal:** headings, figures and photos come into focus once from a blur.
  - **Figures:** the river draws itself; the translocation moves trace; matrix rows and pipeline steps light up in turn; winter bars grow; the frost rings grow outward from 1961 to 2025.

## Revision 6: the name in Nastaliq

- The Latin name sits on one line in dark yellow (the Sphingomonas gold). Its letters arrive from the left, one after another, while the Urdu is written from the right; the size is capped so it never wraps.
- In the space above it, سید علی کمیل رضا is written in Nastaliq in ember light, one word at a time, right to left. The ink runs along each letter behind a front that leans down to the left, the way Nastaliq falls; fresh ink burns pale and cools to ember; dots go on after each word's letters, as a writer adds them. The finished name rests for a moment, then blurs away. Pointing at or tapping the name writes it again.
- An earlier try that walked a pen point along each letter's skeleton was dropped: branch order made hairlines and ascenders appear on their own, as stray streaks.
- The face is Gulzar (SIL Open Font License). `tools/nastaliq_name.py` shapes it once with HarfBuzz, rasterises each word, takes the skeleton of the letters (the centreline) and the ink width along it, and separates dots from letter bodies by size. The result is `src/data/nastaliq.json` (about 29 kB), so visitors never download an Urdu font.
- Reduced motion leaves the Urdu name out.

## Revision 8: the hang (December 2026)

The owner asked for neo-brutalism that is professional, a broader opening, and a site made the way a visual artist would make it.

- **The idea:** the site is a wall of large, uneven pieces, not a grid of equal cards. The opening hangs four over one another: the name, a photograph, the Urdu name and one sentence.
- **Photographs:** the owner's own, back from an earlier version: *Preglow* (opening), *Weed* (research), a wet street (contact), the JenTower (About). No generated pictures.
- **Colour:** all six colours come from *Preglow*: ink #120805, ember #f07a3c, blush #f2b9a4, sky #b7cbca, teal #17565b, paper #f7faf9. Each page stands on one of them. Lowest text contrast: 7.1 to 1.
- **Type:** Archivo only, at its two extremes. Wide and black for the first line of the name, narrow and black for titles, plain for reading.
- **Lines:** one weight, 4 px. A hard shadow only on buttons, and it closes when pressed.
- **Motion:** none of its own. Buttons press, and the frost chart answers the pointer and the arrow keys.
- **Structure:** real addresses, a page for each project, Climate inside Research, Contact inside About, a CV page that also prints the PDF.

