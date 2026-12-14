"""tools/product-images.py: one local photo per product, from Toby's own image host, sized for the two places it shows:
p/<id>-c.webp (card, 480) and p/<id>.webp (product page, 900). Transparent shots are laid on white so they sit the same
way as the studio ones. Two connections, resumable. Run: python3 -I tools/product-images.py"""
import io, json, glob, os, ssl, threading, time, queue, urllib.request
import certifi
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "src/assets/img/p"); os.makedirs(OUT, exist_ok=True)
prods = [p for f in sorted(glob.glob(os.path.join(ROOT, "audit/raw/json/products/*.json"))) for p in json.load(open(f))]
CTX = ssl.create_default_context(cafile=certifi.where())
q = queue.Queue(); fails = []; done = [0]
for p in prods:
    if p["images"] and not os.path.exists(os.path.join(OUT, f"{p['id']}.webp")): q.put(p)
print("to fetch", q.qsize(), "of", len(prods), flush=True)

def work():
    while True:
        try: p = q.get_nowait()
        except queue.Empty: return
        u = p["images"][0]["src"]; u += ("&" if "?" in u else "?") + "width=900"
        for k in range(3):
            try:
                with urllib.request.urlopen(u, timeout=40, context=CTX) as r: raw = r.read()
                im = Image.open(io.BytesIO(raw)).convert("RGBA")
                bg = Image.new("RGBA", im.size, (255, 255, 255, 255)); bg.alpha_composite(im); im = bg.convert("RGB")
                im.thumbnail((900, 900), Image.LANCZOS); im.save(os.path.join(OUT, f"{p['id']}.webp"), "WEBP", quality=74, method=4)
                im.thumbnail((480, 480), Image.LANCZOS); im.save(os.path.join(OUT, f"{p['id']}-c.webp"), "WEBP", quality=70, method=4)
                done[0] += 1
                if done[0] % 200 == 0: print(done[0], flush=True)
                break
            except Exception as e:
                if k == 2: fails.append((p["handle"], str(e)))
                time.sleep(2 * (k + 1))
        time.sleep(.12)

ts = [threading.Thread(target=work) for _ in range(2)]
[t.start() for t in ts]; [t.join() for t in ts]
size = sum(os.path.getsize(f) for f in glob.glob(OUT + "/*.webp"))
print("done", done[0], "fails", len(fails), "total MB", round(size / 1e6, 1)); print(fails[:20])
