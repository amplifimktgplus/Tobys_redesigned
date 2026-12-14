# tools/light.py: finds products whose own surface is mostly white or pale. The product page puts a coloured dot behind the photo
# and multiplies the two, which would tint a white shoe, so these get a pale dot instead. Writes src/data/light.json (a list of product ids).
import json, os, numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); P = json.load(open(f'{R}/src/data/products.json')); full = set(json.load(open(f'{R}/src/data/full.json')))
def one(p):
    i = p['id'] if isinstance(p, dict) else p
    if i in full: return None
    f = f'{R}/src/assets/img/p/{i}-c.webp'
    if not os.path.exists(f): return None
    a = np.asarray(Image.open(f).convert('RGB').resize((200, 200), Image.BILINEAR)).astype(int); lo, hi = a.min(2), a.max(2); solid = (lo < 236) | (hi - lo > 12)
    L, Rr = np.maximum.accumulate(solid, 1), np.maximum.accumulate(solid[:, ::-1], 1)[:, ::-1]; U, D = np.maximum.accumulate(solid, 0), np.maximum.accumulate(solid[::-1], 0)[::-1]; body = L & Rr & U & D
    y, x = np.ogrid[:200, :200]; dot = (x - 100) ** 2 + (y - 100) ** 2 < 76 ** 2; b = body & dot; n = b.sum()
    if n < 200: return (i, 1.0)
    pale = b & (lo > 188) & (hi - lo < 34); return (i, float(pale.sum() / n))
if __name__ == '__main__':
    with ThreadPoolExecutor(8) as ex: r = [x for x in ex.map(one, P) if x]
    out = sorted(i for i, s in r if s > .2); json.dump(out, open(f'{R}/src/data/light.json', 'w')); json.dump({str(i): round(s, 3) for i, s in r}, open(f'{R}/audit/light.json', 'w')); print(len(r), 'measured,', len(out), 'pale')
