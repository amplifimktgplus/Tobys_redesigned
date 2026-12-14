#!/usr/bin/env python3
"""Two measured facts about the captured pictures:
   1. which product shots have their own background (a room, a colour) rather than a white studio one, so the card can let them fill the tile;
   2. which article covers carry the blue title banner along the bottom edge, so the banner can be cropped off (the title sits beside the cover as real text)."""
import sys, json, glob, os
import numpy as np
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); P = R + '/src/assets/img/p/'; A = R + '/src/assets/img/a/'
full = []
for f in sorted(glob.glob(P + '*-c.webp')):
    im = np.asarray(Image.open(f).convert('RGB')).astype(int); h, w = im.shape[:2]; m = 4
    edges = [im[m, :], im[h - 1 - m, :], im[:, m], im[:, w - 1 - m]]; light = [float((e.min(axis=1) > 232).mean()) for e in edges]
    if sum(l < .55 for l in light) >= 2: full.append(int(os.path.basename(f)[:-7]))
json.dump(full, open(R + '/src/data/full.json', 'w')); print('own background:', len(full))
band = {}
for f in sorted(glob.glob(A + '*.webp')):
    if f.endswith('-c.webp'): continue
    im = np.asarray(Image.open(f).convert('RGB')).astype(int); h, w = im.shape[:2]; r, g, b = im[..., 0], im[..., 1], im[..., 2]
    # the banner is a blue strip, solid or see-through, with one straight top edge across the whole width
    lo = int(h * .70); hi = int(h * .95); d = np.abs(np.diff(im.mean(axis=2), axis=0)); edge = np.median(d, axis=1); col = np.abs(np.diff(im, axis=0)).sum(axis=2); wide = (col > 18).mean(axis=1)
    best = None
    for y in range(lo, hi):
        if wide[y - 1] < .62: continue
        below = im[y + 2:h - 2]; nb = below.min(axis=2) < 170; bl = ((below[..., 2] - below[..., 0] > 34) & (below[..., 2] >= below[..., 1]))[nb]
        if bl.size and bl.mean() > .86 and (best is None or wide[y - 1] > best[1]): best = (y, float(wide[y - 1]))
    if best: band[os.path.basename(f)] = [h - best[0], h]
old = R + '/audit/cover-bands.json'; done = json.load(open(old)) if os.path.exists(old) and '--fresh' not in sys.argv else {}
dims = {}
for f in sorted(glob.glob(A + '*.webp')):
    if f.endswith('-c.webp'): continue
    n = os.path.basename(f); im = Image.open(f).convert('RGB')
    if n in band and n not in done:
        im = im.crop((0, 0, im.width, im.height - band[n][0] - 2)); im.save(f, quality=82, method=6); s = im.copy(); s.thumbnail((560, 560), Image.LANCZOS); s.save(f[:-5] + '-c.webp', quality=78, method=6); done[n] = band[n]
    a = np.asarray(im); e = np.concatenate([a[2], a[-3], a[:, 2], a[:, -3]]).reshape(-1, 3); c = np.median(e, axis=0).astype(int)
    dims[n[:-5]] = [im.width, im.height, 0 if n in done else 1, '#%02x%02x%02x' % tuple(c)]
json.dump(done, open(old, 'w'), indent=0); json.dump(dims, open(R + '/src/data/article-dims.json', 'w')); print('covers cleaned of their banner:', len(done), 'of', len(dims))
