"""Shape the Urdu name with HarfBuzz and work out how a pen would write it.

Usage:
  python tools/nastaliq_name.py FONT.woff2 src/data/nastaliq.json [preview.svg]

Font used: Gulzar (SIL Open Font License), from the @fontsource/gulzar npm package.
Needs: pip install uharfbuzz fonttools brotli freetype-py scikit-image scipy

Output JSON (SVG user units, y down):
  viewBox: [x, y, w, h]
  glyphs:  SVG path strings for every glyph (the letter shapes)
  words:   for each word, in reading order (right to left), a list of pen strokes.
           A stroke is a flat list [x, y, r, x, y, r, ...]: the centreline of the
           letter and the half-width of the ink there. Bodies come first, right to
           left; dots and marks follow, as a writer adds them after the word.
  marks:   for each word, the index of its first dot or mark stroke.
"""
import io, json, sys
import numpy as np
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.freetypePen import FreeTypePen
from scipy import ndimage
from skimage.morphology import skeletonize

TEXT = "سید علی کمیل رضا"
SCALE = 0.3  # raster pixels per font unit
src, out_json = sys.argv[1:3]
out_svg = sys.argv[3] if len(sys.argv) > 3 else None

tt = TTFont(src)
tt.flavor = None
buf = io.BytesIO(); tt.save(buf); data = buf.getvalue()
tt = TTFont(io.BytesIO(data))
gs = tt.getGlyphSet(); order = tt.getGlyphOrder()

face = hb.Face(data); font = hb.Font(face)
b = hb.Buffer(); b.add_str(TEXT); b.guess_segment_properties()
hb.shape(font, b, {})

glyphs = []  # (name, x, y_up, word)
x = 0
for info, pos in zip(b.glyph_infos, b.glyph_positions):
    glyphs.append((order[info.codepoint], x + pos.x_offset, pos.y_offset, TEXT[: info.cluster].count(" ")))
    x += pos.x_advance

paths, boxes = [], []
for name, gx, gy, _ in glyphs:
    pen = SVGPathPen(gs)
    gs[name].draw(TransformPen(pen, (1, 0, 0, -1, gx, -gy)))
    d = pen.getCommands()
    if not d:
        continue
    bp = BoundsPen(gs); gs[name].draw(TransformPen(bp, (1, 0, 0, -1, gx, -gy)))
    paths.append(d); boxes.append(bp.bounds)

pad = 60
x0 = min(bb[0] for bb in boxes) - pad; y0 = min(bb[1] for bb in boxes) - pad
x1 = max(bb[2] for bb in boxes) + pad; y1 = max(bb[3] for bb in boxes) + pad
vb = [round(x0), round(y0), round(x1 - x0), round(y1 - y0)]

W = int(vb[2] * SCALE) + 2; H = int(vb[3] * SCALE) + 2
N8 = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]


def raster(word):
    """Boolean image of one word. Row 0 is the top (SVG y = vb[1])."""
    pen = FreeTypePen(gs)
    for name, gx, gy, w in glyphs:
        if w == word:
            gs[name].draw(TransformPen(pen, (1, 0, 0, 1, gx, gy)))
    img = pen.array(width=W, height=H, transform=(SCALE, 0, 0, SCALE, -vb[0] * SCALE, (vb[1] + vb[3]) * SCALE))
    return img > 0.5


def to_svg(px):
    r, c = px
    return c / SCALE + vb[0], r / SCALE + vb[1]


def strokes_for(mask):
    skel = skeletonize(mask)
    dist = ndimage.distance_transform_edt(mask)
    pts = set(zip(*np.nonzero(skel)))
    nb = {p: [(p[0] + dr, p[1] + dc) for dr, dc in N8 if (p[0] + dr, p[1] + dc) in pts] for p in pts}
    lab, n = ndimage.label(skel, structure=np.ones((3, 3)))
    comps = []
    for k in range(1, n + 1):
        cp = set(zip(*np.nonzero(lab == k)))
        cols = [p[1] for p in cp]; rows = [p[0] for p in cp]
        rmax = max(dist[p] for p in cp)
        # extent of the ink in font units: dots and small marks are compact
        size = (max(max(cols) - min(cols), max(rows) - min(rows)) + 2 * rmax) / SCALE
        comps.append((cp, max(cols), size))
    bodies = sorted([c for c in comps if c[2] > 400], key=lambda c: -c[1])
    marks = sorted([c for c in comps if c[2] <= 400], key=lambda c: -c[1])

    out = []
    nbody = None
    for ci, (cp, _, _) in enumerate(bodies + marks):
        if ci == len(bodies):
            nbody = len(out)
        # start where the pen would: the rightmost end point (top-most on ties)
        ends = [p for p in cp if len(nb[p]) == 1] or list(cp)
        start = max(ends, key=lambda p: (p[1], -p[0]))
        # depth-first walk; each run until a dead end becomes one stroke
        seen = {start}; stack = [start]; cur = [start]
        while stack:
            p = stack[-1]
            nxt = [q for q in nb[p] if q not in seen]
            if nxt:
                q = min(nxt, key=lambda q: q[1])  # lean leftwards, as the line runs
                seen.add(q); stack.append(q); cur.append(q)
            else:
                stack.pop()
                if len(cur) > 1:
                    out.append(cur)
                cur = [stack[-1]] if stack else []
        if len(cp) == 1:
            out.append(list(cp) * 2)
    strokes = []
    for s in out:
        s = s[::2] + ([s[-1]] if len(s) % 2 == 0 else [])
        flat = []
        for p in s:
            x, y = to_svg(p)
            flat += [round(x), round(y), round((dist[p] + 1.5) / SCALE)]
        strokes.append(flat)
    return strokes, (len(out) if nbody is None else nbody)


nwords = TEXT.count(" ") + 1
res = [strokes_for(raster(w)) for w in range(nwords)]
words = [r[0] for r in res]
marks = [r[1] for r in res]
json.dump({"viewBox": vb, "glyphs": paths, "words": words, "marks": marks}, open(out_json, "w"), separators=(",", ":"))
print("viewBox", vb, "strokes per word", [len(w) for w in words], "points", sum(len(s) // 3 for w in words for s in w))

if out_svg:
    cols = ["#ff6b3d", "#4fd1e0", "#e0a526", "#cff6fa", "#e0263a"]
    with open(out_svg, "w") as f:
        f.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{" ".join(map(str, vb))}" style="background:#0b1416">')
        for d in paths:
            f.write(f'<path d="{d}" fill="#2a3a3c"/>')
        k = 0
        for w in words:
            for s in w:
                pts = " ".join(f"{s[i]},{s[i+1]}" for i in range(0, len(s), 3))
                f.write(f'<polyline points="{pts}" fill="none" stroke="{cols[k % 5]}" stroke-width="10"/>')
                f.write(f'<circle cx="{s[0]}" cy="{s[1]}" r="18" fill="{cols[k % 5]}"/>')
                f.write(f'<text x="{s[0]+20}" y="{s[1]-20}" font-size="60" fill="#fff">{k}</text>')
                k += 1
        f.write("</svg>")
