"""tools/logo.py: traces the official Toby's Sports logo (refs/brand/logo-white.png, from tobys.com) into vectors,
split into the parts the build animates: the nine dots (as circles: which are white, which are grey), the letters
TOBYS, the apostrophe slab, SPORTS and the registered mark. Nothing is redrawn. Writes src/data/logo.json.
Run: python3 -I tools/logo.py"""
import json, os
import numpy as np, cv2
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "refs/brand/logo-white.png")
OUT = os.path.join(ROOT, "src/data/logo.json")
im = Image.open(SRC).convert("RGBA")
a = np.array(im)
mask = (a[..., 3] >= 128).astype(np.uint8) * 255
S = 10.0  # source pixels per logo unit
cs, hier = cv2.findContours(mask, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
hier = hier[0]

def path(c):
    p = cv2.approxPolyDP(c, 1.1, True).reshape(-1, 2) / S
    return "M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in p) + "Z"

dots, letters, sports, reg, slab = [], [], [], [], None
for i, c in enumerate(cs):
    if hier[i][3] != -1:
        continue
    x, y, w, h = cv2.boundingRect(c)
    area = cv2.contourArea(c)
    if area < 60:
        continue
    d = path(c); j = hier[i][2]
    while j != -1:
        if cv2.contourArea(cs[j]) > 40: d += path(cs[j])
        j = hier[j][0]
    m = np.zeros(mask.shape, np.uint8); cv2.drawContours(m, [c], -1, 255, -1)
    tone = a[..., 0][(m > 0) & (mask > 0)].mean()
    fill = area / (np.pi * (w / 2) * (h / 2))
    if abs(w - h) < 8 and fill > .96 and x < 640 and w > 100:
        dots.append({"cx": round((x + w / 2) / S, 2), "cy": round((y + h / 2) / S, 2), "r": round(w / 2 / S, 2), "on": bool(tone > 220)})
    elif tone < 200: slab = d
    elif y > 560: sports.append((x, d))
    elif w < 90 and x > 2600: reg.append((x, d))
    else: letters.append((x, d))
dots.sort(key=lambda d: (round(d["cy"] / 6), d["cx"]))
j = lambda L: "".join(d for _, d in sorted(L))
data = {"source": "refs/brand/logo-white.png", "w": a.shape[1] / S, "h": a.shape[0] / S, "dots": dots,
        "letters": j(letters), "slab": slab, "sports": j(sports), "reg": j(reg)}
os.makedirs(os.path.dirname(OUT), exist_ok=True)
json.dump(data, open(OUT, "w"))
print("dots", len(dots), [("W" if d["on"] else "g") for d in dots], "letters", len(letters), "slab", bool(slab), "sports", len(sports), "reg", len(reg), "bytes", len(json.dumps(data)))
for d in dots: print(d)
