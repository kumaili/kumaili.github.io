"""Shape an Urdu string with HarfBuzz and write glyph outlines as SVG paths.

Usage: python tools/nastaliq_name.py FONT.woff2 src/data/nastaliq.json
Font used: Gulzar (SIL Open Font License), from the @fontsource/gulzar npm package.
Needs: pip install uharfbuzz fonttools brotli
JSON: {viewBox, words:[[path,...], ...]} with words in reading order (right to left).
"""
import io, json, sys
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

TEXT = "سید علی کمیل رضا"
src, out_json = sys.argv[1:3]

tt = TTFont(src)
tt.flavor = None
buf = io.BytesIO(); tt.save(buf); data = buf.getvalue()
tt = TTFont(io.BytesIO(data))
gs = tt.getGlyphSet(); order = tt.getGlyphOrder()

face = hb.Face(data); font = hb.Font(face)
b = hb.Buffer(); b.add_str(TEXT); b.guess_segment_properties()
hb.shape(font, b, {})

# word index per cluster (cluster = UTF-8/UTF-32 offset into TEXT; uharfbuzz uses codepoint index)
def word_of(cluster):
    return TEXT[:cluster].count(" ")

x = 0
glyphs = []
for info, pos in zip(b.glyph_infos, b.glyph_positions):
    name = order[info.codepoint]
    gx, gy = x + pos.x_offset, pos.y_offset
    x += pos.x_advance
    pen = SVGPathPen(gs)
    gs[name].draw(TransformPen(pen, (1, 0, 0, -1, gx, -gy)))
    d = pen.getCommands()
    if not d:
        continue
    bp = BoundsPen(gs); gs[name].draw(TransformPen(bp, (1, 0, 0, -1, gx, -gy)))
    glyphs.append({"d": d, "w": word_of(info.cluster), "b": bp.bounds})

xs0 = min(g["b"][0] for g in glyphs); ys0 = min(g["b"][1] for g in glyphs)
xs1 = max(g["b"][2] for g in glyphs); ys1 = max(g["b"][3] for g in glyphs)
pad = 40
vb = [round(xs0 - pad), round(ys0 - pad), round(xs1 - xs0 + 2 * pad), round(ys1 - ys0 + 2 * pad)]
nwords = TEXT.count(" ") + 1
words = [[g["d"] for g in glyphs if g["w"] == i][::-1] for i in range(nwords)]
json.dump({"viewBox": vb, "words": words}, open(out_json, "w"))
print(src.split("/")[-1], "glyphs", len(glyphs), "viewBox", vb, "per word", [len(w) for w in words])
