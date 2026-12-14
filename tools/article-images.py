"""tools/article-images.py: one local cover per blog article (card 560 and header 1200), from Toby's own image host.
Run: python3 -I tools/article-images.py"""
import glob, io, json, os, queue, ssl, threading, time, urllib.request
import certifi
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "src/assets/img/a"); os.makedirs(OUT, exist_ok=True)
CTX = ssl.create_default_context(cafile=certifi.where())
q = queue.Queue(); fails = []; dims = {}
DIM = os.path.join(ROOT, "src/data/article-dims.json")
if os.path.exists(DIM): dims = json.load(open(DIM))
for f in sorted(glob.glob(os.path.join(ROOT, "audit/raw/json/articles/*.json"))):
    a = json.load(open(f)); n = f"{a['blog']}__{a['handle']}"
    if a["image"] and n not in dims: q.put((n, a["image"].split("?")[0]))
print("covers to fetch", q.qsize(), flush=True)

def work():
    while True:
        try: n, u = q.get_nowait()
        except queue.Empty: return
        for k in range(3):
            try:
                with urllib.request.urlopen(u + "?width=1200", timeout=40, context=CTX) as r: raw = r.read()
                im = Image.open(io.BytesIO(raw)).convert("RGBA"); bg = Image.new("RGBA", im.size, (255, 255, 255, 255)); bg.alpha_composite(im); im = bg.convert("RGB")
                im.thumbnail((1200, 1200), Image.LANCZOS); im.save(os.path.join(OUT, n + ".webp"), "WEBP", quality=70, method=4); dims[n] = list(im.size)
                im.thumbnail((560, 560), Image.LANCZOS); im.save(os.path.join(OUT, n + "-c.webp"), "WEBP", quality=68, method=4); break
            except Exception as e:
                if k == 2: fails.append((n, str(e)))
                time.sleep(2 * (k + 1))
        time.sleep(.15)

ts = [threading.Thread(target=work) for _ in range(2)]
[t.start() for t in ts]; [t.join() for t in ts]
json.dump(dims, open(DIM, "w"))
print("covers", len(dims), "fails", len(fails), fails[:8], "MB", round(sum(os.path.getsize(f) for f in glob.glob(OUT + "/*.webp")) / 1e6, 1))
