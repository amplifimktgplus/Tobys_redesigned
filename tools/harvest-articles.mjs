#!/usr/bin/env node
// harvest-articles.mjs: every blog article, newest first, as HTML (Shopify has no .json view for articles). Keeps the
// article's own region, its feature image, author and date in audit/raw/json/articles. One connection, resumable.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'audit/raw/json/articles'); fs.mkdirSync(OUT, { recursive: true });
const HOST = 'https://www.tobys.com';
const urls = [...fs.readFileSync(path.join(ROOT, 'audit/raw/sitemaps/sitemap_articles_1.xml'), 'utf8').matchAll(/<url>\s*<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).reverse();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let gap = 900, n = 0; const fails = [];
for (const u of urls) {
  const [, , blog, h] = u.replace(HOST, '').split('/');
  const f = path.join(OUT, `${blog}__${h}.json`);
  if (fs.existsSync(f)) continue;
  for (let k = 0; k < 4; k++) {
    const r = await fetch(u).catch(() => null);
    if (r?.status === 200) {
      const t = await r.text();
      const a = t.search(/id="shopify-section-template--/), b = t.search(/id="shopify-section-sections--\d+__footer/);
      const region = t.slice(a, b > a ? b : undefined).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, '');
      const meta = (p) => (t.match(new RegExp(`<meta[^>]+(?:property|name)="${p}"[^>]+content="([^"]*)"`)) || [])[1] || '';
      const ld = [...t.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => { try { return JSON.parse(m[1]); } catch { return null; } }).filter(Boolean);
      const art = ld.flatMap((x) => x['@graph'] || [x]).find((x) => /Article|BlogPosting/.test(x['@type'])) || {};
      fs.writeFileSync(f, JSON.stringify({ url: u, blog, handle: h, title: meta('og:title') || art.headline, desc: meta('description'), image: meta('og:image:secure_url') || meta('og:image'), published: art.datePublished || '', author: art.author?.name || '', region }));
      n++; if (n % 40 === 0) console.log(n); break;
    }
    if (r && [401, 403, 404].includes(r.status)) { fails.push([r.status, u]); break; }
    gap = Math.min(3000, gap + 300); await sleep((Number(r?.headers.get('retry-after')) || 10 * (k + 1)) * 1000);
    if (k === 3) fails.push([r?.status, u]);
  }
  await sleep(gap);
}
console.log('done', n, 'fails', fails.length, JSON.stringify(fails.slice(0, 10)));
