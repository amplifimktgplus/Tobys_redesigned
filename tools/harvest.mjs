#!/usr/bin/env node
// harvest.mjs: capture Toby's public catalogue and words as JSON (Shopify's own public .json views), one request at
// a time. Polite by construction: one connection, a fixed gap, Retry-After honoured, 401/403 never retried, resumable.
//   node tools/harvest.mjs [--only products,collections,members,pages,articles] [--gap 900]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const RAW = path.join(ROOT, 'audit/raw');
const OUT = path.join(RAW, 'json');
const HOST = 'https://www.tobys.com';
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const ONLY = new Set(arg('only', 'products,collections,members,pages,articles').split(','));
let gap = Number(arg('gap', 900));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const failures = [];
let last = 0, calls = 0;

async function getJSON(url) {
  for (let attempt = 0; attempt < 6; attempt++) {
    const wait = last + gap - Date.now();
    if (wait > 0) await sleep(wait);
    last = Date.now(); calls++;
    let res;
    try { res = await fetch(url, { redirect: 'follow' }); } catch (e) { await sleep(3000 * (attempt + 1)); continue; }
    if (res.status === 200) { try { return await res.json(); } catch { failures.push({ url, why: 'not json' }); return null; } }
    if (res.status === 429 || res.status === 503 || res.status === 430) {
      const ra = Number(res.headers.get('retry-after')) || 8 * (attempt + 1);
      gap = Math.min(3000, gap + 250);
      console.log(`  ${res.status} on ${url.replace(HOST, '')}: waiting ${ra}s, gap now ${gap}ms`);
      await sleep(ra * 1000); continue;
    }
    failures.push({ url, why: res.status }); return null;
  }
  failures.push({ url, why: 'gave up after retries' }); return null;
}
const save = (rel, data) => { const f = path.join(OUT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(data)); };
const has = (rel) => fs.existsSync(path.join(OUT, rel));
const locs = (f) => [...fs.readFileSync(path.join(RAW, 'sitemaps', f), 'utf8').matchAll(/<url>\s*<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(HOST, ''));

// 1. the whole catalogue, 250 to a page
if (ONLY.has('products')) {
  for (let p = 1; p <= 60; p++) {
    if (has(`products/${p}.json`)) continue;
    const d = await getJSON(`${HOST}/products.json?limit=250&page=${p}`);
    if (!d) break;
    if (!d.products?.length) { console.log(`products: ended at page ${p}`); break; }
    save(`products/${p}.json`, d.products);
    console.log(`products page ${p}: ${d.products.length}`);
  }
}
// 2. every collection's title, words and count
if (ONLY.has('collections')) {
  for (let p = 1; p <= 10; p++) {
    if (has(`collections/${p}.json`)) continue;
    const d = await getJSON(`${HOST}/collections.json?limit=250&page=${p}`);
    if (!d?.collections?.length) break;
    save(`collections/${p}.json`, d.collections);
    console.log(`collections page ${p}: ${d.collections.length}`);
  }
}
// 3. which products sit in each collection the live menu, home page and footer link to (order kept)
if (ONLY.has('members')) {
  const home = fs.readFileSync(path.join(RAW, 'html/home.html'), 'utf8');
  let handles = [...new Set([...home.matchAll(/\/collections\/([a-z0-9-]+)(?=["?#])/g)].map((m) => m[1]))];
  // --rest: every other public collection, so no existing collection address is lost (internal price lists left out)
  if (process.argv.includes('--rest')) handles = [1, 2, 3].flatMap((i) => JSON.parse(fs.readFileSync(path.join(OUT, `collections/${i}.json`), 'utf8'))).filter((c) => c.products_count > 0 && !/^(except-|premium-excluded|price-checker|winmau-(mark|oct)|.*-copy$|affiliate-|.*affiliate.*|.*-flow$|frontpage)/.test(c.handle)).map((c) => c.handle);
  console.log(`members: ${handles.length} collections linked from the live home page and menu`);
  for (const h of handles) {
    if (has(`members/${h}.json`)) continue;
    const ids = [];
    for (let p = 1; p <= 8; p++) {
      const d = await getJSON(`${HOST}/collections/${h}/products.json?limit=250&page=${p}`);
      if (!d) break;
      ids.push(...(d.products || []).map((x) => x.handle));
      if ((d.products || []).length < 250) { save(`members/${h}.json`, ids); break; }
      if (p === 8) save(`members/${h}.json`, ids);
    }
  }
}
// 4. pages
if (ONLY.has('pages')) {
  for (const u of locs('sitemap_pages_1.xml')) {
    const h = u.split('/').pop();
    if (has(`pages/${h}.json`)) continue;
    const d = await getJSON(`${HOST}${u}.json`);
    if (d?.page) save(`pages/${h}.json`, d.page);
  }
}
// 5. articles
if (ONLY.has('articles')) {
  for (const u of locs('sitemap_articles_1.xml')) {
    const [, , blog, h] = u.split('/');
    if (has(`articles/${blog}/${h}.json`)) continue;
    const d = await getJSON(`${HOST}${u}.json`);
    if (d?.article) save(`articles/${blog}/${h}.json`, d.article);
  }
}
fs.writeFileSync(path.join(ROOT, 'audit/harvest-report.json'), JSON.stringify({ at: new Date().toISOString(), calls, failures }, null, 2));
console.log(`done: ${calls} calls, ${failures.length} failures`);
if (failures.length) console.log(failures.slice(0, 30).map((f) => `  ${f.why} ${f.url}`).join('\n'));
