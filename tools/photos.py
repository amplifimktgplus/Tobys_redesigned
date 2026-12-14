"""tools/photos.py: every lifestyle photo on the site, cropped clear of baked-in labels and watermarks, then given ONE
shared grade so shots from a dozen different shoots read as one set: shadows pulled to the brand's navy, highlights to
warm gym light, a gentle S-curve, slightly eased colour. Also cuts the 3D pieces (paddles, shoes, balls) out of their
white studio backgrounds. All sources are Toby's own (tobys.com). Writes src/assets/img/*.webp + src/data/images.json.
Run: python3 -I tools/photos.py [name ...]"""
import io, json, glob, os, ssl, sys, urllib.request
import certifi, cv2
import numpy as np
from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "src/assets/img"); SRC = os.path.join(ROOT, "refs/full")
os.makedirs(OUT, exist_ok=True); os.makedirs(SRC, exist_ok=True)
CTX = ssl.create_default_context(cafile=certifi.where())
EV = {e["n"]: e["u"] for e in json.load(open(os.path.join(ROOT, "audit/event-images.json")))}
L = lambda n: os.path.join(ROOT, "refs/live", n)
F = (0, 0, 1, 1)

# name: (source, crop box as fractions, grade strength)
PHOTOS = {
    "sport-basketball": (L("10_86603fad-d460-4962-be71-ee9d29f11afe.png"), (.21, 0, 1, .79), .8),
    "sport-pickleball": (L("11_aa128d15-5924-477e-8dd2-c03c0051704c.png"), (0, 0, .79, .79), .8),
    "sport-running": (L("12_a3001a6f-c9de-4534-9e97-90ee161b56f4.png"), (.1, 0, .89, .79), .8),
    "sport-fitness": (L("13_25de1927-8e82-45ee-9e94-4add093449a4.png"), (.1, 0, .89, .79), .8),
    "sport-badminton": (L("14_a74b2428-9de5-404a-8acc-19fdacc04c2c.png"), (.04, 0, .83, .79), .8),
    "sport-volleyball": (L("15_db3ea9b4-97e8-435d-bd5b-3623d0b01254.png"), (.08, 0, .87, .79), .8),
    "sport-tennis": (L("Mobile_1200_x_1200_px_1.png"), (.1, 0, .89, .79), .8),
    "sport-boxing": (L("Mobile_1200_x_1200_px.png"), (.15, 0, .94, .79), .8),
    "men": (L("3355ab75-d283-4940-b0ea-7552419ac794.png"), F, .8),
    "women": (L("7b905213-cda6-46d9-a278-5710cdf762cd.png"), F, .8),
    "crowd-dunk": (L("854934642_2037459710305499_1858813741155077535_n.jpg"), F, .6),
    "run-club": (L("Media_1_7ddad02a-adff-4f03-a585-59574dffc987.jpg"), F, .6),
    "rpm-jade": (L("Jade_Widebody_Pro_Photo_1_84fe169b-3a48-44da-a615-cf71a4e9f44e.webp"), F, .7),
    "joola-court": (L("Mobile_15.jpg"), F, .6),
    "tobys-pro-paddles": (L("tobys_pro_paddle.png"), F, .3),
    "friday-metallics": (L("metallics-group-1.jpg"), F, .4),
    "pickle-balls": (L("7548-03-22-franklin-x-40-optic-outdoor-pickleball-100-pack-35621_001_l.webp"), F, .3),
    "pickle-gear": (L("pickleball_paddle_accessories.png"), F, .5),
    "tour-bag": (L("tour-bag-isaac.jpg"), F, .5),
    "gym-treadmills": (L("treadmills.png"), F, .6),
    "home-treadmill": (L("3_1382fadc-b5fd-46b1-95be-5987958cb0ea.png"), F, .6),
    "home-bike": (L("2_b6e7d5fb-27bc-43f1-95b9-f8319de0a9be.png"), F, .6),
    "home-gym": (L("1_722a4590-42bc-4596-a215-f809329e70b6.png"), F, .6),
    "fit-yoga": (L("4_2688363a-4cd4-45c5-a5bb-b52c112a8a9c.png"), F, .5),
    "fit-dumbbell": (L("5_20c941e6-5686-44e5-8ff5-15e415ffd2c3.png"), F, .5),
    "fit-gloves": (L("6_e41872d4-861b-4453-846f-6f68e2fe0ca0.png"), F, .5),
    "fit-bands": (L("woman-strong-band-exercise.jpg"), (0, .28, 1, .95), .8),
    "fit-pump": (L("unitree_pump_banner.png"), F, .5),
    "store-flagship": (L("Tobys_D_Block-4968.jpg"), F, .6),
    "store-kiosk": (L("Tobys_D_Block-2-17.jpg"), F, .6),
    "store-facade": (L("store_locator.jpg"), F, .5),
    "team-gear": (L("team_sales.jpg"), (0, .1, .68, .95), .6),
    "nike-hybrid": (L("RG11JA_HO26_Hybrid_LAR_Footwear_COMP_Sara_16x9_d1105384-cca2-4f2a-815f-1226907"), (0, .22, 1, .78), .5),
    "ae3": (L("global-anthony-edwards-3-blue-basketball-fw26-launch-catlp-banner-hero-d.png"), F, .3),
    "wow12": (L("5_73974560-1e80-42d8-8597-1d7483fe52fa.webp"), F, .3),
    "ev-court": ("leg1-17", (0, 0, 1, .95), .7), "ev-portrait": ("leg1-07", (0, 0, .88, 1), .8),
    "ev-jump": ("leg1-10", (0, 0, 1, .82), .8), "ev-crowd": ("leg1-11", (.02, 0, .87, .8), .8),
    "ev-highfive": ("leg2-13", (0, 0, 1, .78), .8), "ev-shout": ("leg2-10", (0, 0, 1, .82), .8),
    "ev-huddle": ("finals-11", (0, .1, .88, 1), .8), "ev-laugh": ("finals-06", (0, 0, .88, .88), .8),
    "ev-forehand": ("finals-07", (0, 0, .88, 1), .8), "ev-acacia": ("leg2-08", (0, 0, .88, .86), .8),
    "ev-ballcourt": ("events-11", (0, 0, .88, .88), .7), "ev-bags": ("leg1-25", (0, .1, .88, 1), .7),
    "ev-badminton": ("events-08", F, .8), "ev-hoops": ("events-07", F, .7), "ev-ballman": ("events-12", F, .8),
    "ev-runcrew": ("events-16", F, .6), "ev-openplay": ("events-17", F, .7), "ev-lift": ("events-13", F, .8),
    "ev-track": ("events-10", F, .8), "store-run": ("fran-00", F, .6), "store-wall": ("fran-01", F, .6),
    "kids-team": ("found-00", F, .7), "kids-clinic": ("found-01", F, .7), "kids-gloves": ("found-02", F, .7),
    "team-personal": ("corp-01", F, .6), "team-fitness": ("corp-02", F, .6), "team-sprint": ("corp-03", F, .6),
}
# product handle: name of the cut-out
CUTS = {
    "joola-perseus-heat-vision-pickleball-paddle": "cut-pad-joola", "friday-aura-pro-eruption-pickleball-paddle-16mm": "cut-pad-friday",
    "rpm-q2-14mm-widebody-pickleball-paddle": "cut-pad-rpm", "selkirk-omni-elongated-pickleball-paddle-1": "cut-pad-selkirk",
    "tobys-pro-tcr-advanced-pickleball-paddle": "cut-pad-tobys", "slk-era-power-elongated-pickleball-paddle-copy": "cut-pad-slk",
    "selkirk-omni-elongated-pickleball-paddle-cosmic": "cut-pad-cosmic",
    "nike-mens-giannis-immortality-5-ep-basketball-shoes-im5131-601": "cut-shoe-giannis", "nike-mens-luka-77-pf-basketball-shoes-if1611-700": "cut-shoe-luka",
    
    "adidas-mens-supernova-glide-running-shoes-kj1877": "cut-shoe-supernova", 
    "equipe-ev120-size-5-blue-yellow-white": "cut-ball-equipe", "adidas-unisex-dame-x-basketball-shoes-ki1624": "cut-shoe-dame", "adidas-unisex-crazy-quick-td-basketball-shoes-kk1438": "cut-shoe-quick", "adidas-womens-adizero-evo-sl-exo-running-shoes-kj0435": "cut-shoe-evo", "jordan-womens-heir-series-2-pf-queen-phee-basketball-shoes-ir0956-400": "cut-shoe-heir", "molten-b7g4000": "cut-ball-molten", "mikasa-mik-v300w": "cut-ball-mikasa", "everlast-prospect-2-youth-boxing-gloves-blue-red": "cut-gloves",
    "muscle-power-kettlebell-15-lbs": "cut-kettle", "yonex-arcsaber-73-light-badminton-racket": "cut-racket",
}

def fetch(u, name):
    f = os.path.join(SRC, name)
    if not os.path.exists(f):
        with urllib.request.urlopen(u, timeout=60, context=CTX) as r: open(f, "wb").write(r.read())
    return Image.open(f)

def grade(im, k):
    a = np.asarray(im, np.float32) / 255
    l = (a @ np.array([.2126, .7152, .0722], np.float32))[..., None]
    c = l + (a - l) * .92                                   # ease colour
    c = c + (c * c * (3 - 2 * c) - c) * .55                 # S-curve
    sh, hi = np.clip(1 - l * 2.1, 0, 1) ** 1.2, np.clip(l * 1.7 - .7, 0, 1)
    c = c * (1 - sh * .42) + sh * .42 * (np.array([.035, .075, .22], np.float32) + c * .55)
    c = c * (1 - hi * .16) + hi * .16 * np.array([1.0, .955, .86], np.float32)
    c = np.clip(c * np.array([1.015, 1.0, .985], np.float32), 0, 1)
    return Image.fromarray((np.clip(a * (1 - k) + c * k, 0, 1) * 255 + .5).astype(np.uint8))

def cutout(im, shoe=False, holes=False):
    im = im.convert("RGBA"); a = np.asarray(im)
    if (a[..., 3] < 20).mean() > .12: rgba = a.copy()
    else:
        rgb = a[..., :3].copy(); h, w = rgb.shape[:2]
        near = (rgb.min(2) >= 246).astype(np.uint8)
        near = cv2.copyMakeBorder(near, 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=1)
        m = np.zeros((h + 4, w + 4), np.uint8); cv2.floodFill(near, m, (0, 0), 2)
        bg = (near[1:-1, 1:-1] == 2).astype(np.uint8)
        shadow = None
        if shoe:   # a studio shadow is grey laid over white: walk up each column until the shadow stops getting darker (the sole), and keep that part as see-through black
            g = cv2.GaussianBlur(cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY), (0, 0), 1.0).astype(np.float32); sat = rgb.max(2).astype(int) - rgb.min(2); stop = np.full(w, -1)
            for x in range(w):
                ys = np.nonzero(bg[:, x] == 0)[0]
                if not len(ys): continue
                y = y0 = ys.max(); lo = 255.0
                while y > 0 and y0 - y < h * .07 and sat[y, x] < 24 and g[y, x] <= lo + 5: lo = min(lo, g[y, x]); y -= 1
                stop[x] = y
            ok = stop >= 0; xs = np.arange(w); st = np.interp(xs, xs[ok], stop[ok]) if ok.any() else stop
            st = cv2.medianBlur(st.astype(np.float32).reshape(1, -1), 5).ravel(); shadow = (np.arange(h)[:, None] > st[None, :]) & (bg == 0)
        flat = (rgb.min(2) >= 251).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(flat)   # white seen through a handle or heel loop
        if holes:
            for i in range(1, n):
                if st[i, 4] > h * w * .0006 and not bg[lab == i].any(): bg[lab == i] = 1
        bg = cv2.dilate(bg, np.ones((3, 3), np.uint8), iterations=1)      # take the white fringe with it
        alpha = cv2.GaussianBlur((1 - bg).astype(np.float32), (0, 0), 1.0)
        A = np.clip((alpha - .3) / .55, 0, 1)
        if shadow is not None:
            k = cv2.GaussianBlur(shadow.astype(np.float32), (0, 0), .8); see = np.clip((250 - g) / 250, 0, 1) * .92
            A = np.where(bg == 1, 0, A) * (1 - k) + see * k; rgb = (rgb * (1 - k[..., None]) + np.array([7, 11, 24]) * k[..., None]).astype(np.uint8)
        rgba = np.dstack([rgb, (A * 255).astype(np.uint8)])
    ys, xs = np.nonzero(rgba[..., 3] > 8)
    return Image.fromarray(rgba).crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))

only = set(sys.argv[1:]); MAN = os.path.join(ROOT, "src/data/images.json")
man = json.load(open(MAN)) if only and os.path.exists(MAN) else {}
for name, (src, box, k) in PHOTOS.items():
    if only and name not in only: continue
    try:
        if src in EV: im = fetch(EV[src] + "?width=2000", name + ".src")
        else:
            if not os.path.exists(src):
                g = glob.glob(os.path.join(ROOT, "refs/live", os.path.basename(src)[:40] + "*")); src = g[0]
            im = Image.open(src)
        im = ImageOps.exif_transpose(im).convert("RGB"); w, h = im.size
        im = im.crop((round(box[0] * w), round(box[1] * h), round(box[2] * w), round(box[3] * h)))
        im.thumbnail((2000, 2000), Image.LANCZOS); im = grade(im, k); w, h = im.size
        sizes = sorted({min(s, w) for s in (480, 800, 1200, 1800)})
        for s in sizes: (im if s == w else im.resize((s, round(h * s / w)), Image.LANCZOS)).save(os.path.join(OUT, f"{name}-{s}.webp"), "WEBP", quality=72, method=5)
        avg = im.resize((1, 1), Image.BOX).getpixel((0, 0)); man[name] = {"w": w, "h": h, "s": sizes, "c": "#%02x%02x%02x" % avg}
    except Exception as e: print("FAIL", name, repr(e)[:160])
P = {p["handle"]: p for f in glob.glob(os.path.join(ROOT, "audit/raw/json/products/*.json")) for p in json.load(open(f))}
for handle, name in CUTS.items():
    if only and name not in only: continue
    try:
        u = P[handle]["images"][0]["src"]; im = cutout(fetch(u + ("&" if "?" in u else "?") + "width=1400", name + ".src"), "shoe" in name or "kettle" in name, "kettle" in name or name in ("cut-shoe-giannis", "cut-shoe-tatum", "cut-shoe-wow"))
        im.thumbnail((1000, 1000), Image.LANCZOS); w, h = im.size; sizes = sorted({min(s, w) for s in (320, 640, w)})
        for s in sizes: (im if s == w else im.resize((s, round(h * s / w)), Image.LANCZOS)).save(os.path.join(OUT, f"{name}-{s}.webp"), "WEBP", quality=80, method=5)
        man[name] = {"w": w, "h": h, "s": sizes, "cut": 1, "p": handle}
    except Exception as e: print("FAIL", name, repr(e)[:160])
json.dump(man, open(MAN, "w"))
print(len(man), "images", round(sum(os.path.getsize(f) for f in glob.glob(OUT + "/*.webp")) / 1e6, 1), "MB")
