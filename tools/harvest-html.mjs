#!/usr/bin/env node
// harvest-html.mjs: the pages whose words live in theme sections, not in the page body, fetched as HTML. Keeps the
// untouched file gzipped in audit/raw/html and the <main> region beside it. One connection, resumable.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'audit/raw/html');
const list = (process.argv[2] ? process.argv.slice(2) : `pages/find-store pages/elite pages/careers pages/tobys-corp pages/sustainability pages/tobys-events pages/running-events
pages/pickleball-events pages/basketball-events pages/contact-us pages/brand-list pages/gift-guide pages/clickandcollect pages/franchise pages/frequently-asked-questions pages/service-center
pages/connect-with-us pages/tobys-live pages/career-opportunities pages/job-board pages/about-us pages/about-pcl-philippines pages/pcl-tournament-guidelines pages/sm-pickleball-superseries-rankings
pages/adidas-size-guide pages/on-size-chart pages/puma-size-guide pages/yonex-footwear-size-chart pages/yonex-apparel-size-chart pages/yonex-racquet-size-chart pages/fanatics-size-guide
pages/superfeet-size-guide pages/ciele-size-chart-1 pages/rpm-open-play-with-ryan-fu-meet-greet pages/tobys-sports-events-terms-conditions pages/bir-registration pages/tobys-refurbished-sale
pages/sm-pickleball-superseries-leg-1-photos pages/sm-pickleball-superseries-leg-2-photos pages/finals-photos pages/store-locator collections/pickleball products/molten-b7g4050-basketball`.split(/\s+/)).filter(Boolean);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let gap = 1500;
for (const p of list) {
  const f = path.join(OUT, p.replace(/\//g, '__') + '.main.html');
  if (fs.existsSync(f)) continue;
  for (let k = 0; k < 4; k++) {
    const r = await fetch('https://www.tobys.com/' + p).catch(() => null);
    if (r && r.status === 200) {
      const t = await r.text();
      fs.writeFileSync(f.replace('.main.html', '.html.gz'), zlib.gzipSync(t));
      const a = t.search(/<main\b/i), b = t.lastIndexOf('</main>');
      fs.writeFileSync(f, a > 0 ? t.slice(a, b + 7) : t);
      console.log('ok', p, Math.round(t.length / 1024) + 'KB'); break;
    }
    if (r && (r.status === 401 || r.status === 403 || r.status === 404)) { console.log(r.status, p); break; }
    const ra = Number(r?.headers.get('retry-after')) || 10 * (k + 1); gap += 400; console.log('wait', ra, r?.status, p); await sleep(ra * 1000);
  }
  await sleep(gap);
}
console.log('done');
