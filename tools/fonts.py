"""tools/fonts.py: Archivo (OFL, Omnibus-Type) cut down to what the build uses. The italic keeps its width and weight
axes because the headlines stretch (62 to 125); the roman is the reading face. Writes src/assets/fonts/*.woff2.
Run: python3 -I tools/fonts.py"""
import os
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "src/assets/fonts"); os.makedirs(OUT, exist_ok=True)
CHARS = set(range(0x20, 0x7F)) | set(range(0xA0, 0x100)) | {0x20B1, 0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D, 0x2022,
         0x2026, 0x2122, 0x2192, 0x2190, 0x2191, 0x2193, 0x2212, 0x2032, 0x2033, 0x152, 0x153, 0x2009, 0x200B}
JOBS = [("Archivo-Italic.ttf", "archivo-display", {"wdth": (62, 100, 125), "wght": (700, 900, 900)}),
        ("Archivo.ttf", "archivo-text", {"wdth": (75, 100, 100), "wght": (400, 400, 800)})]
for src, name, lim in JOBS:
    f = TTFont(os.path.join(ROOT, "refs/fonts", src))
    f = instancer.instantiateVariableFont(f, lim)
    o = subset.Options(); o.flavor = "woff2"; o.layout_features = ["kern", "liga", "ccmp", "locl", "mark", "tnum", "lnum", "case", "ss01"]; o.hinting = False; o.desubroutinize = True; o.notdef_outline = True
    s = subset.Subsetter(o); s.populate(unicodes=CHARS); s.subset(f)
    p = os.path.join(OUT, name + ".woff2"); f.flavor = "woff2"; f.save(p)
    h = TTFont(p); print(name, round(os.path.getsize(p) / 1024), "KB", [(a.axisTag, a.minValue, a.defaultValue, a.maxValue) for a in h["fvar"].axes],
          "asc", h["hhea"].ascent, "desc", h["hhea"].descent, "upm", h["head"].unitsPerEm, "cap", h["OS/2"].sCapHeight)
