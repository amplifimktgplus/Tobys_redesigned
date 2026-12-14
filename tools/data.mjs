#!/usr/bin/env node
// tools/data.mjs: turns the raw capture (audit/raw) into the site's own clean data (src/data): catalogue, collections
// (with stocked fallbacks for the ones that come back empty), stores with a dot map, articles, pages and FAQs.
// Every word comes from tobys.com; this only strips platform markup and repoints links. Re-runnable.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const RAW = path.join(ROOT, 'audit/raw'), J = path.join(RAW, 'json'), OUT = path.join(ROOT, 'src/data');
const rd = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const save = (n, o) => { const s = JSON.stringify(o); fs.writeFileSync(path.join(OUT, n), s); console.log(`  ${n} ${(s.length / 1024).toFixed(0)} KB`); };
const ls = (d) => (fs.existsSync(d) ? fs.readdirSync(d).filter((f) => f.endsWith('.json')) : []);

// ---------------------------------------------------------------- text
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '\u2019', lsquo: '\u2018', rdquo: '\u201d', ldquo: '\u201c', ndash: '\u2013', mdash: '\u2014', bull: '\u2022', hellip: '\u2026', trade: '\u2122', reg: '\u00ae', copy: '\u00a9', deg: '\u00b0', times: '\u00d7', eacute: '\u00e9', ntilde: '\u00f1', frac12: '\u00bd', zwnj: '', ensp: ' ', emsp: ' ', thinsp: ' ' };
export const dec = (s) => String(s || '').replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&([a-z0-9]+);/gi, (m, n) => ENT[n] ?? ENT[n.toLowerCase()] ?? m);
const dash = (s) => s.replace(/(\d)\s*\u2014\s*(\d)/g, '$1\u2013$2').replace(/\s*\u2014\s*/g, ' - ');
const plain = (h) => dash(dec(String(h || '').replace(/<(style|script|template)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' '))).replace(/[\u200b\ufeff]/g, '').replace(/\s+/g, ' ').trim();
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ---------------------------------------------------------------- raw
const P = ls(path.join(J, 'products')).sort((a, b) => parseInt(a) - parseInt(b)).flatMap((f) => rd(path.join(J, 'products', f)));
const C = ls(path.join(J, 'collections')).flatMap((f) => rd(path.join(J, 'collections', f)));
const A = ls(path.join(J, 'articles')).map((f) => rd(path.join(J, 'articles', f)));
const PG = Object.fromEntries(ls(path.join(J, 'pages')).map((f) => { const p = rd(path.join(J, 'pages', f)); return [p.handle, p]; }));
const DIMS = fs.existsSync(path.join(OUT, 'article-dims.json')) ? rd(path.join(OUT, 'article-dims.json')) : {};

// ---------------------------------------------------------------- catalogue
const uniq = new Map(); for (const p of P) if (!uniq.has(p.handle) && p.images.length) uniq.set(p.handle, p);
const zero = []; const products = []; const at = new Map();
const TYPE = (t) => t.replace(/\bGoogles\b/i, 'Goggles').replace(/\bFooteear\b/i, 'Footwear').replace(/^(Men's|Women's|Unisex|Kids')(.*?) Shoes?$/i, '$1$2 Footwear').replace(/^Bags$/, 'Bag').replace(/^DARTS$/, 'Darts').replace(/^Slides$/, 'Unisex Slides').trim();
const money = (v) => Math.round(Number(v) || 0);
const members = {}; for (const f of ls(path.join(J, 'members'))) members[f.replace('.json', '')] = rd(path.join(J, 'members', f));
const inCol = (h) => new Set(members[h] || []);
const HEAVY = new Set(['treadmills', 'exercise-bikes', 'spin-bikes', 'benches', 'weightlifting-sets', 'ellipticals', 'all-in-one-gyms'].flatMap((h) => members[h] || []));
const S12 = inCol('12-12-sale');
for (const p of uniq.values()) {
  const vs = p.variants.map((v) => ({ id: v.id, o: [v.option1, v.option2, v.option3].slice(0, p.options.length).map((x) => dec(x ?? '')), p: money(v.price), c: money(v.compare_at_price), a: v.available ? 1 : 0 }));
  const live = vs.filter((v) => v.a), pool = live.length ? live : vs;
  const lo = pool.reduce((a, b) => (b.p < a.p ? b : a)); const hi = Math.max(...pool.map((v) => v.p));
  if (!lo.p) { zero.push(p.handle); continue; }
  const opts = p.options.map((o) => o.name).filter((n) => n !== 'Title');
  const si = p.options.findIndex((o) => /size|length|weight|gauge/i.test(o.name));
  const tags = p.tags || [];
  const g = tags.includes('gender:men') ? 'm' : tags.includes('gender:women') ? 'w' : tags.includes('gender:unisex') ? 'u' : /^men's/i.test(p.product_type) ? 'm' : /^women's/i.test(p.product_type) ? 'w' : '';
  at.set(p.handle, products.length);
  products.push({
    h: p.handle, id: p.id, t: dash(dec(p.title)).replace(/\s+/g, ' ').trim(), v: p.vendor === 'Adidas Hardware' ? 'adidas Hardware' : p.vendor, ty: TYPE(dec(p.product_type || '')), g,
    p: lo.p, c: lo.c > lo.p ? lo.c : 0, hi: hi > lo.p ? hi : 0, a: live.length ? 1 : 0, o: opts, vs: opts.length ? vs : vs.map((v) => ({ ...v, o: [] })),
    z: si >= 0 && /size/i.test(p.options[si].name) ? [...new Set(live.map((v) => dec(v[`option${si + 1}`] ?? p.variants.find((x) => x.id === v.id)[`option${si + 1}`])))] : [],
    im: p.images.slice(0, 8).map((i) => [i.src.replace(/^https:\/\/cdn\.shopify\.com\/s\/files\/1\/1182\/3402\//, '~').replace(/\?v=\d+$/, ''), i.width, i.height]),
    d: p.body_html || '', n: p.created_at.slice(0, 10), hv: HEAVY.has(p.handle) ? 1 : 0, s: S12.has(p.handle) ? 1 : 0,
  });
}

// ---------------------------------------------------------------- collections
// the 21 the live site links to that come back with nothing in them, each pointed at the nearest shelf with stock
export const REPOINT = { '30-off-and-up': '20-off-and-up', anta: 'basketball-shoes', brooks: 'running-shoes', 'cycling-bike': 'cycling', keysto: 'cycling', lonsdale: 'boxing', 'mens-compression-wear': 'mens-apparel', 'mens-jacket': 'mens-apparel', 'mid-year-sale': 'sale', nassau: 'badminton', one80: 'other-sports', phantom: 'cycling', 'pre-holiday-sale-fitness': 'fitness-essentials', 'soccer-season': 'other-sports', spalding: 'basketball-ball', trinx: 'cycling', 'volleyball-shoes-1': 'volleyball', wilson: 'tennis', xtep: 'running-shoes', 'yonex-apparel': 'yonex', zamst: 'supports' };
const TITLES = { 'mens-collection-sale': 'Men', 'womens-collection-sale': 'Women', 'back-to-sports': 'Sports', 'running-shoes': 'Running Shoes', 'trail-footwear': 'Trail Shoes', apparel: 'Basketball Apparel', 'fitness-essentials': 'Fitness', watersports: 'Swimming', 'performance-googles': 'Performance Goggles', 'on-running': 'On', supports: 'Supports', 'all-caps': 'Caps and Headgear', 'mens-shirts': "Men's Tops", 'mens-shorts': "Men's Shorts", 'mens-bags': "Men's Bags", 'mens-caps': "Men's Caps, Hats and Visors", 'womens-caps': "Women's Caps, Hats and Visors", 'womens-socks': "Women's Socks", 'mens-slides': "Men's Slides, Slippers and Sandals", 'mens-basketball-shoes-1': "Men's Basketball Shoes", 'mens-running-footwear': "Men's Running Shoes", 'mens-racquet-sport-shoes': "Men's Racquet Sport Shoes", 'mens-training-footwear': "Men's Training Shoes", 'mens-trail-footwear': "Men's Outdoor and Trail Shoes", 'womens-basketball-footwear': "Women's Basketball Shoes", 'womens-running-footwear': "Women's Running Shoes", 'womens-casual-shoes': "Women's Casual Shoes", 'womens-court-shoes': "Women's Court Shoes", 'womens-shirts': "Women's Tops", sale: 'Sale and Offers', '10-off-and-up': '10% Off and Up', '20-off-and-up': '20% Off and Up', '40-off-and-up': '40% Off and Up', '12-12-sale': '12.12 Sale', 'table-tennis-bat': 'Table Tennis Bats', fexpro: 'Fanatics', harbringer: 'Harbinger', tecnifibre: 'Tecnifibre', 'padel-rackets': 'Padel Rackets', 'cycling-helmets': 'Cycling Helmets', 'all-in-one-gyms': 'Home Gyms and Benches', 'home-gym': 'All Exercise Equipment', benches: 'Weightlifting Benches', 'jordan-collection': 'Jordan', 'tobys-pro': "Toby's Pro", 'li-ning': 'LI-NING', 'basketball-ball': 'Basketballs', 'volleyball-balls': 'Volleyballs', 'pickleball-accessories-2': 'Pickleball Accessories', 'badminton-strings': 'Badminton Strings', 'badminton-grips-and-accessories': 'Badminton Overgrips and Accessories', 'tennis-accessories': 'Tennis Overgrips and Accessories', 'performance-goggles': 'Performance Goggles', 'on-sale': 'On Sale', 'boxing-gloves-pads': 'Boxing Gloves' };
const bad = /\b(test|flow|affiliate|markdown|markup|regular|copy)\b/i;
const home = fs.readFileSync(path.join(RAW, 'html/home.html'), 'utf8');
const hd = home.slice(home.search(/id="shopify-section-sections--\d+__header/), home.search(/id="shopify-section-template--/));
const NAVT = {}; for (const m of hd.matchAll(/<a[^>]+href="\/collections\/([a-z0-9-]+)"[^>]*>([\s\S]*?)<\/a>/g)) { const t = plain(m[2]); if (t && !NAVT[m[1]]) NAVT[m[1]] = t; }
const collections = {}; const forwards = {}; let empties = 0;
const vendorCols = {}; // the fallback for a brand sub-shelf that is empty today: that brand's own page
for (const [h, l] of Object.entries(members)) {
  const idx = l.filter((x) => at.has(x)).map((x) => at.get(x));
  const c = C.find((x) => x.handle === h);
  if (idx.length) {
    idx.sort((a, b) => products[b].a - products[a].a); // sold-out items go last; the store's own order is kept otherwise
    const t = TITLES[h] || NAVT[h] || plain(c?.title || h);
    const d = plain(c?.description || ''); collections[h] = { t: t.replace(/\s*\(copy\)\s*/i, ''), d: d.length > 40 && !/affiliate|vendor/i.test(d) ? d : '', m: idx };
  } else empties++;
}
for (const c of C) if (!collections[c.handle]) {
  let to = REPOINT[c.handle];
  if (!to || !collections[to]) {
    const parts = c.handle.split('-'); to = null;
    for (let k = parts.length - 1; k > 0 && !to; k--) if (collections[parts.slice(0, k).join('-')]) to = parts.slice(0, k).join('-');
    if (!to) for (const k of ['basketball', 'pickleball', 'running', 'badminton', 'tennis', 'padel', 'boxing', 'volleyball', 'cycling', 'swim', 'yoga', 'socks', 'sale', 'caps', 'fitness', 'treadmill', 'womens', 'mens']) if (c.handle.includes(k)) { to = { swim: 'watersports', yoga: 'fitness-essentials', fitness: 'fitness-essentials', treadmill: 'treadmills', womens: 'womens-collection-sale', mens: 'mens-collection-sale', caps: 'all-caps' }[k] || k; if (!collections[to]) to = null; else break; }
  }
  forwards[c.handle] = to && collections[to] ? to : 'back-to-sports';
}
const stocked = (h) => (collections[h] ? h : forwards[h]);

// ---------------------------------------------------------------- links and clean HTML
const PAGE_ALIAS = { faqs: 'frequently-asked-questions', refunds: 'refunds-1', 'store-locator': 'find-store', 'returns-1': 'returns-and-exchanges', 'service-center-1': 'service-center', 'payment-methods': 'payment-method', 'ship-info': 'order-tracking-and-delivery', 'order-status': 'order-tracking-and-delivery', 'track-order': 'order-tracking-and-delivery', 'job-board': 'careers', 'career-opportunities': 'careers', 'web-content-specialist': 'careers', 'how-to-franchise': 'franchise', 'wish-list': 'wishlist', 'the4-wishlist': 'wishlist', 'gift-suggestions': 'gift-guide', 'holiday-gifts': 'gift-guide', 'holiday-gift-ideas': 'gift-guide', clickandcollect: 'click-and-collect-faq', chatandcollect: 'chat-and-collect-faq', 'adidas-size-chart': 'adidas-size-guide', 'ciele-size-chart': 'ciele-size-chart-1', accessories: null, 'running-events': 'tobys-events', 'basketball-events': 'tobys-events' };
const articleSet = new Set(A.map((a) => `${a.blog}/${a.handle}`));
let pageSet = new Set(Object.keys(PG));
export function mapLink(href) {
  let u = dec(href || '').trim(); if (!u || /^(javascript|data):/i.test(u)) return null;
  if (/^(mailto:|tel:|#)/i.test(u)) return u;
  u = u.replace(/^https?:\/\/(www\.)?tobys\.com/i, '').replace(/^https?:\/\/tobys-?sports\.myshopify\.com/i, '').replace(/^https?:\/\/[a-z0-9]+\.shopifypreview\.com/i, '');
  if (u === '' || u === '/') return '/';
  if (/^\/\//.test(u)) u = 'https:' + u;
  if (/^https?:/i.test(u)) return u;
  if (!u.startsWith('/')) u = '/' + u;
  const [p] = u.split(/[?#]/); const s = p.split('/').filter(Boolean);
  const pi = s.indexOf('products');
  if (pi >= 0 && s[pi + 1]) return at.has(s[pi + 1]) ? `/products/${s[pi + 1]}/` : (s[0] === 'collections' && stocked(s[1]) ? `/collections/${stocked(s[1])}/` : null);
  if (s[0] === 'collections') return s[1] ? (stocked(s[1]) ? `/collections/${stocked(s[1])}/` : null) : '/collections/';
  if (s[0] === 'pages' && s[1]) { const h = s[1] in PAGE_ALIAS ? PAGE_ALIAS[s[1]] : s[1]; return h && pageSet.has(h) ? `/pages/${h}/` : null; }
  if (s[0] === 'blogs' && s[1]) return s[2] ? (articleSet.has(`${s[1]}/${s[2]}`) ? `/blogs/${s[1]}/${s[2]}/` : null) : `/blogs/${s[1]}/`;
  if (s[0] === 'search') return '/search/';
  return `https://www.tobys.com${u}`;
}
const KEEP = new Set(['p', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'strong', 'em', 'a', 'br', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'img', 'iframe', 'blockquote', 'sup', 'sub', 'hr']);
const SAME = { b: 'strong', i: 'em', h1: 'h2', h5: 'h4', h6: 'h4' };
export function clean(html, { title = '', img = true, hBase = 2 } = {}) {
  let s = String(html || '').replace(/<!--[\s\S]*?-->/g, '').replace(/<(style|script|template|svg|noscript|button|select|form|object|head|title)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<(meta|link|input|source)\b[^>]*>/gi, '');
  s = s.replace(/<\/?([a-z][a-z0-9-]*)\b([^>]*)>/gi, (m, tag, attr) => {
    let t = tag.toLowerCase(); t = SAME[t] || t; const close = m[1] === '/';
    if (t === 'div' || t === 'section' || t === 'article' || t === 'figure' || t === 'figcaption' || t === 'center') return close ? '</p>' : '<p>';
    if (!KEEP.has(t)) return '';
    if (close) return ['br', 'img', 'hr'].includes(t) ? '' : `</${t}>`;
    const get = (k) => (attr.match(new RegExp(`(?:^|\\s)${k}\\s*=\\s*"([^"]*)"`, 'i')) || attr.match(new RegExp(`(?:^|\\s)${k}\\s*=\\s*'([^']*)'`, 'i')) || [])[1];
    if (t === 'a') { const l = mapLink(get('href')); return l ? `<a href="${esc(l)}"${/^https?:/.test(l) ? ' target="_blank" rel="noopener"' : ''}>` : '<a>'; }
    if (t === 'img') { if (!img) return ''; let src = get('src') || get('data-src'); if (!src) return ''; src = dec(src).replace(/^\/\//, 'https://'); if (!/^https:/.test(src)) return ''; src = src.replace(/([?&])(width|height|crop)=[^&]*/g, '$1').replace(/[?&]+$/, '').replace(/\?&+/, '?').replace(/_\d+x\d*(?=\.(png|jpe?g|webp))/i, ''); if (/cdn\.shopify|tobys\.com\/cdn/.test(src)) src += (src.includes('?') ? '&' : '?') + 'width=1000'; return `<img src="${esc(src)}" alt="${esc(plain(get('alt') || title))}" loading="lazy" decoding="async">`; }
    if (t === 'iframe') { const src = (get('src') || '').replace(/^\/\//, 'https://'); return /youtube(-nocookie)?\.com\/embed/.test(src) ? `<iframe src="${esc(src)}" title="${esc(title || 'Video')}" loading="lazy" allowfullscreen></iframe>` : ''; }
    if (t === 'td' || t === 'th') { const c = get('colspan'), r = get('rowspan'); return `<${t}${c && c !== '1' ? ` colspan="${parseInt(c)}"` : ''}${r && r !== '1' ? ` rowspan="${parseInt(r)}"` : ''}>`; }
    return `<${t}>`;
  });
  s = dash(s.replace(/&mdash;|&#8212;/g, '\u2014')).replace(/&nbsp;|\u00a0/g, ' ').replace(/[\u200b\ufeff]/g, '');
  // unlinked anchors lose their tag, not their words; then rebuild paragraphs that never nest
  const out = []; const stack = []; let depth = 0;
  for (const tok of s.split(/(<[^>]+>)/)) {
    if (!tok) continue;
    const m = tok.match(/^<(\/?)([a-z0-9]+)([^>]*)>$/i);
    if (!m) { out.push(tok.replace(/<|>/g, (c) => (c === '<' ? '&lt;' : '&gt;'))); continue; }
    const [, sl, t, at2] = m;
    if (t === 'a') { if (!sl) { const ok = /href/.test(at2); stack.push(ok ? 'a' : 'x'); if (ok) out.push(tok); } else { const k = stack.lastIndexOf('a') > stack.lastIndexOf('x') ? 'a' : 'x'; const i = stack.lastIndexOf(k); if (i >= 0) { stack.splice(i, 1); if (k === 'a') out.push('</a>'); } } continue; }
    out.push(tok);
  }
  s = out.join('');
  // split on block boundaries and wrap loose text
  const BL = /<(\/?)(p|h2|h3|h4|ul|ol|li|table|thead|tbody|tr|th|td|blockquote|iframe|hr)\b[^>]*>/gi;
  let res = '', last = 0, open = [], buf = ''; const inl = () => { const b = buf.replace(/^(\s|<br>)+|(\s|<br>)+$/g, '').replace(/(\s*<br>\s*){3,}/g, '<br><br>'); buf = ''; if (!b.replace(/<(?!img)[^>]+>/g, '').trim() && !/<img|<iframe/.test(b)) return ''; return b; };
  const bal = (b) => { for (const t of ['strong', 'em', 'a', 'sup', 'sub']) { const o = (b.match(new RegExp(`<${t}\\b`, 'g')) || []).length, c = (b.match(new RegExp(`</${t}>`, 'g')) || []).length; if (o > c) b += `</${t}>`.repeat(o - c); else if (c > o) { let x = c - o; b = b.replace(new RegExp(`</${t}>`, 'g'), (m) => (x-- > 0 ? '' : m)); } } return b.replace(/<(strong|em|a)\b[^>]*>\s*<\/\1>/g, ''); };
  const flush = () => { let b = inl(); if (!b) return; b = bal(b); const top = open[open.length - 1]; res += /^(li|td|th|h2|h3|h4)$/.test(top || '') ? b : `<p>${b}</p>`; };
  let m; BL.lastIndex = 0;
  while ((m = BL.exec(s))) {
    buf += s.slice(last, m.index); last = BL.lastIndex; const cl = m[1] === '/', t = m[2].toLowerCase();
    if (t === 'p' || t === 'blockquote') { const top = open[open.length - 1]; if (/^(li|td|th)$/.test(top || '')) { if (buf.trim()) buf += '<br>'; } else flush(); continue; }
    if (t === 'iframe') { if (!cl) { flush(); res += `<div class="vid">${m[0]}</iframe></div>`; } continue; }
    if (t === 'hr') { flush(); continue; }
    flush();
    if (!cl) { res += m[0].toLowerCase().startsWith('<t') ? m[0] : `<${t}>`; open.push(t); } else { const i = open.lastIndexOf(t); if (i >= 0) { while (open.length > i) res += `</${open.pop()}>`; } }
  }
  buf += s.slice(last); flush(); while (open.length) res += `</${open.pop()}>`;
  res = res.replace(/<(p|li|h2|h3|h4|ul|ol|strong|em)>\s*<\/\1>/g, '').replace(/<(ul|ol)>\s*<\/\1>/g, '').replace(/<br><\/(li|p|h\d)>/g, '</$1>').replace(/<table>/g, '<div class="tbl"><table>').replace(/<\/table>/g, '</table></div>').replace(/\s{2,}/g, ' ').replace(/ ([,.;:])/g, '$1');
  res = res.replace(/<(h[234])>\s*<strong>([\s\S]*?)<\/strong>\s*<\/\1>/g, '<$1>$2</$1>');
  if (title) res = res.replace(/^<(h2|h3|h4|p)>(?:<strong>)?([^<]*)(?:<\/strong>)?<\/\1>/, (m, t, x) => (plain(x).toLowerCase().replace(/[^a-z0-9]/g, '') === title.toLowerCase().replace(/[^a-z0-9]/g, '') ? '' : m));
  if (hBase === 3) res = res.replace(/<(\/?)h2>/g, '<$1h3>');
  return res.trim();
}
for (const p of products) { p.d = clean(p.d, { title: p.t, img: false, hBase: 3 }); p.x = plain(p.d).slice(0, 158).replace(/\s+\S*$/, ''); }

// ---------------------------------------------------------------- stores: the live list, de-duplicated, with regions by where the city is and city-level map points
const GEO = [ // [match, slug, name, region, city, lat, lon]
  ['Outlet Store', 'outlet-pasig', "Toby's Sports Outlet Store", 'mm', 'Pasig', 14.5876, 121.0846], ['Flagship BGC', 'flagship-bgc', "Toby's Sports Flagship BGC", 'mm', 'Taguig', 14.5508, 121.051], ['SM The Block', 'sm-the-block', "Toby's Arena SM The Block", 'mm', 'Quezon City', 14.657, 121.03], ['North Edsa', 'sm-north-edsa', "Toby's Sports SM City North EDSA", 'mm', 'Quezon City', 14.6565, 121.0285], ['San Lazaro', 'sm-san-lazaro', "Toby's Sports SM San Lazaro", 'mm', 'Manila', 14.6157, 120.9829], ['SM Fairview', 'sm-fairview', "Toby's Sports SM Fairview", 'mm', 'Quezon City', 14.7337, 121.0566], ['Greenhills', 'greenhills', "Toby's Sports Greenhills", 'mm', 'San Juan', 14.601, 121.049], ['Robinsons Ermita', 'robinsons-ermita', "Toby's Sports Robinsons Ermita", 'mm', 'Manila', 14.5766, 120.9838], ['Shangri-La', 'shangri-la-plaza', "Toby's Arena Shangri-La Plaza", 'mm', 'Mandaluyong', 14.5813, 121.0546], ['Metro East', 'robinsons-metro-east', "Toby's Sports Robinsons Metro East", 'mm', 'Pasig', 14.6203, 121.0998], ['Sta. Mesa', 'sm-sta-mesa', "Toby's Sports SM City Sta. Mesa", 'mm', 'Manila', 14.6041, 121.0185], ['SM Manila', 'sm-manila', "Toby's Sports SM Manila", 'mm', 'Manila', 14.5899, 120.9833], ['Megamall', 'sm-megamall', "Toby's Sports SM Megamall", 'mm', 'Mandaluyong', 14.585, 121.0567], ['Glorietta', 'glorietta-2', "Toby's Arena Glorietta 2", 'mm', 'Makati', 14.5512, 121.0245], ['Mall of Asia', 'sm-mall-of-asia', "Toby's Arena SM Mall of Asia", 'mm', 'Pasay', 14.5352, 120.9822], ['SM Aura', 'sm-aura', "Toby's Sports SM Aura", 'mm', 'Taguig', 14.5465, 121.0546], ['Southmall', 'sm-southmall', "Toby's Sports SM Southmall", 'mm', 'Las Piñas', 14.4333, 121.0106], ['Gateway', 'gateway-mall', "Toby's Sports Gateway Mall", 'mm', 'Quezon City', 14.621, 121.053], ['Ayala Feliz', 'ayala-malls-feliz', "Toby's Sports Ayala Malls Feliz", 'mm', 'Pasig', 14.619, 121.095], ['Festival', 'festival-mall', "Toby's Sports Festival Mall", 'mm', 'Muntinlupa', 14.4171, 121.0398], ['Alabang Town', 'alabang-town-center', "Toby's Sports Alabang Town Center", 'mm', 'Muntinlupa', 14.4238, 121.0312], ['Grand Central', 'sm-grand-central', "Toby's Sports SM City Grand Central", 'mm', 'Caloocan', 14.655, 120.984], ['SM Caloocan', 'sm-caloocan', "Toby's Sports SM Caloocan", 'mm', 'Caloocan', 14.747, 121.025],
  ['La Union', 'sm-la-union', "Toby's Sports SM City La Union", 'nl', 'San Fernando, La Union', 16.6159, 120.3209], ['Baguio', 'sm-baguio', "Toby's Sports SM Baguio", 'nl', 'Baguio', 16.4088, 120.599], ['Pampanga', 'sm-pampanga', "Toby's Sports SM Pampanga", 'nl', 'San Fernando, Pampanga', 15.0527, 120.699], ['Tarlac', 'sm-tarlac', "Toby's Sports SM Tarlac", 'nl', 'Tarlac City', 15.4785, 120.596], ['Dagupan', 'sm-dagupan', "Toby's Sports SM Dagupan", 'nl', 'Dagupan', 16.043, 120.339], ['Cabanatuan', 'sm-cabanatuan', "Toby's Sports SM City Cabanatuan", 'nl', 'Cabanatuan', 15.481, 120.975], ['Tuguegarao', 'sm-tuguegarao', "Toby's Sports SM Tuguegarao", 'nl', 'Tuguegarao', 17.613, 121.727], ['Marilao', 'sm-marilao', "Toby's Sports SM Marilao", 'nl', 'Marilao, Bulacan', 14.756, 120.953], ['Baliuag', 'sm-baliuag', "Toby's Sports SM Baliuag", 'nl', 'Baliwag, Bulacan', 14.962, 120.89],
  ['Taytay', 'sm-taytay', "Toby's Sports SM Taytay", 'sl', 'Taytay, Rizal', 14.556, 121.135], ['Angono', 'sm-angono', "Toby's Sports SM Center Angono", 'sl', 'Angono, Rizal', 14.533, 121.153], ['Bacoor', 'sm-bacoor', "Toby's Sports SM Bacoor", 'sl', 'Bacoor, Cavite', 14.445, 120.95], ['Occidental Mindoro', 'san-jose-mindoro', "Toby's Sports San Jose, Occidental Mindoro", 'sl', 'San Jose, Occidental Mindoro', 12.353, 121.067], ['Dasmari', 'sm-dasmarinas', "Toby's Sports SM Dasmariñas", 'sl', 'Dasmariñas, Cavite', 14.301, 120.956], ['San Pablo', 'sm-san-pablo', "Toby's Sports SM City San Pablo", 'sl', 'San Pablo, Laguna', 14.077, 121.323], ['Calamba', 'sm-calamba', "Toby's Sports SM City Calamba", 'sl', 'Calamba, Laguna', 14.203, 121.155], ['Legazpi', 'sm-legazpi', "Toby's Sports SM City Legazpi", 'sl', 'Legazpi, Albay', 13.144, 123.744], ['SM Lipa', 'sm-lipa', "Toby's Sports SM City Lipa", 'sl', 'Lipa, Batangas', 13.957, 121.164], ['Tanza', 'sm-tanza', "Toby's Sports SM City Tanza", 'sl', 'Tanza, Cavite', 14.396, 120.85], ['Calapan', 'xentromall-calapan', "Toby's Sports XentroMall Calapan", 'sl', 'Calapan, Oriental Mindoro', 13.411, 121.18],
  ['Iloilo', 'sm-iloilo', "Toby's Sports SM City Iloilo", 'vi', 'Iloilo City', 10.714, 122.552], ['Cebu-Main', 'sm-cebu', "Toby's Sports SM City Cebu", 'vi', 'Cebu City', 10.3117, 123.918], ['Seaside', 'sm-seaside-cebu', "Toby's Sports SM Seaside Cebu", 'vi', 'Cebu City', 10.2817, 123.881], ['Bacolod', 'sm-bacolod', "Toby's Sports SM City Bacolod", 'vi', 'Bacolod', 10.671, 122.943], ['North Tacloban', 'robinsons-north-tacloban', "Toby's Sports Robinsons North Tacloban", 'vi', 'Tacloban', 11.28, 124.97], ['Dumaguete', 'robinsons-dumaguete', "Toby's Sports Robinsons Dumaguete", 'vi', 'Dumaguete', 9.296, 123.299], ['Ormoc', 'robinsons-ormoc', "Toby's Sports Robinsons Ormoc", 'vi', 'Ormoc', 11.024, 124.607], ['South Tacloban', 'robinsons-tacloban', "Toby's Sports Robinsons Tacloban", 'vi', 'Tacloban', 11.213, 125.0],
  ['Abreeza', 'abreeza-davao', "Toby's Arena Abreeza Davao", 'mi', 'Davao City', 7.091, 125.611], ['Pagadian', 'robinsons-pagadian', "Toby's Sports Robinsons Pagadian", 'mi', 'Pagadian', 7.83, 123.438], ['Limketkai', 'limketkai-cdo', "Toby's Sports Limketkai", 'mi', 'Cagayan de Oro', 8.485, 124.649], ['Veranza', 'kcc-veranza-gensan', "Toby's Sports KCC Veranza Mall", 'mi', 'General Santos', 6.116, 125.174], ['Iligan', 'robinsons-iligan', "Toby's Sports Robinsons Place Iligan", 'mi', 'Iligan', 8.227, 124.242], ['Butuan', 'sm-butuan', "Toby's Sports SM City Butuan", 'mi', 'Butuan', 8.947, 125.543], ['UP Town', 'sm-cdo-uptown', "Toby's Sports SM City CDO Uptown", 'mi', 'Cagayan de Oro', 8.456, 124.622],
];
const REG = { mm: 'Metro Manila', nl: 'North Luzon', sl: 'South Luzon', vi: 'Visayas', mi: 'Mindanao' };
const rawStores = rd(path.join(ROOT, 'audit/stores-raw.json')); const stores = []; const taken = new Set();
const tidy = (s) => s.replace(/\s+/g, ' ').replace(/\s+([,.])/g, '$1').replace(/,(?=\S)/g, ', ').trim();
for (const s of rawStores) {
  if (/One Ayala/.test(s.addr)) { stores.push({ s: 'one-ayala', n: "Toby's Sports One Ayala Ave.", r: 'mm', c: 'Makati', la: 14.5497, lo: 121.028, p: s.phone, a: tidy(s.addr), h: [] }); continue; } // the live page lists this one under another store's name
  const g = GEO.find((x) => s.name.includes(x[0])); if (!g) { console.log('  no point for', s.name); continue; }
  if (taken.has(g[1])) continue; taken.add(g[1]);
  const hrs = s.hours.map((h) => h.replace(/Thurs?\b/gi, 'Thu').replace(/^(Fri-Sat)-/i, '$1 ').replace(/(\d)\s*(AM|PM)/gi, (_, n, x) => `${n} ${x.toUpperCase()}`).replace(/(\d):00(?= [AP]M)/g, '$1').replace(/\s*[-\u2013]\s*/g, ' - ').replace(/Mon - Thur?s?|Mon- Thurs/gi, 'Mon - Thu').replace(/(Mon - Thu|Fri - Sun|Sun - Thu|Sun - Thurs|Fri - Sat|Sat - Sun)\s*[:-]?\s*/i, '$1: ').replace(/Sun - Thurs/, 'Sun - Thu').replace(/\s+/g, ' ').trim());
  stores.push({ s: g[1], n: g[2], r: g[3], c: g[4], la: g[5], lo: g[6], p: /^N\/A$/i.test(s.phone) ? '' : s.phone.replace(/[,\s]+$/, '').replace(/\s+/g, ' '), a: tidy(s.addr.replace(/Philippines\.?$/, '')).replace(/[,.\s]+$/, ''), h: hrs });
}

// the country as dots: Natural Earth land (public domain) sampled on an offset grid, one path of round-capped points per region
const geo = rd(path.join(ROOT, 'refs/geo/phl.geojson')); const polys = []; const walk = (g) => { if (g.type === 'FeatureCollection') g.features.forEach((f) => walk(f.geometry)); else if (g.type === 'Feature') walk(g.geometry); else if (g.type === 'MultiPolygon') g.coordinates.forEach((c) => polys.push(c[0])); else if (g.type === 'Polygon') polys.push(g.coordinates[0]); }; walk(geo);
const inside = (x, y, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
const bb = polys.map((r) => [Math.min(...r.map((p) => p[0])), Math.min(...r.map((p) => p[1])), Math.max(...r.map((p) => p[0])), Math.max(...r.map((p) => p[1]))]);
const land = (x, y) => polys.some((r, i) => x >= bb[i][0] && x <= bb[i][2] && y >= bb[i][1] && y <= bb[i][3] && inside(x, y, r));
const regionOf = (x, y) => (y < 9.95 && x > 121.5 && !(y > 8.95 && x < 124.2) ? 'mi' : y < 8.95 ? (x < 119.5 ? 'sl' : 'mi') : y < 12.7 && x > 121.7 && !(x > 122.6 && y > 12.35 && x < 123.9) ? 'vi' : y > 14.72 ? 'nl' : 'sl');
const ST = 0.17, W0 = 116.7, N0 = 20.9, K = 60; const px = (lo) => +((lo - W0) * K * 0.975).toFixed(1), py = (la) => +((N0 - la) * K).toFixed(1);
const dots = { mm: [], nl: [], sl: [], vi: [], mi: [] }; let nd = 0;
for (let r = 0, y = N0; y > 4.6; y -= ST, r++) for (let x = W0 + (r % 2 ? ST / 2 : 0); x < 126.8; x += ST) if (land(x, y)) { dots[regionOf(x, y)].push(`M${px(x)} ${py(y)}h0`); nd++; }
const map = { w: Math.ceil(px(126.8)), h: Math.ceil(py(4.5)), st: +(ST * K * 0.975).toFixed(2), d: Object.fromEntries(Object.entries(dots).map(([k, v]) => [k, v.join('')])), n: nd };
for (const s of stores) { s.x = px(s.lo); s.y = py(s.la); }
// Metro Manila close up, same idea at street scale
const mW = 120.9, mE = 121.16, mN = 14.79, mS = 14.39, mK = 1500, mST = 0.0135; const mx = (lo) => +((lo - mW) * mK * 0.968).toFixed(1), my = (la) => +((mN - la) * mK).toFixed(1); const md = [];
for (let r = 0, y = mN - mST / 2; y > mS; y -= mST, r++) for (let x = mW + (r % 2 ? mST / 2 : 0) + mST / 2; x < mE; x += mST) if (land(x, y)) md.push(`M${mx(x)} ${my(y)}h0`);
map.mm = { w: Math.ceil(mx(mE)), h: Math.ceil(my(mS)), d: md.join('') }; for (const s of stores) if (s.r === 'mm') { s.mx = mx(s.lo); s.my = my(s.la); }

// ---------------------------------------------------------------- articles
const BLOGS = { news: 'News', feature: 'Features', reviews: 'Reviews', 'tobys-events-blogs': 'Events', 'friday-aura-pro-eruption-paddle': 'Paddle Guides', 'fitweek-highlight-titans': 'Fit Week' };
const articles = A.map((a) => {
  let r = a.region; const i = r.search(/<div class="article__content/); if (i >= 0) r = r.slice(i); const j = r.search(/<div class="(social-share|article__pagination)/); if (j > 0) r = r.slice(0, j);
  const h1 = (a.region.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1]; const title = dash(h1 ? plain(h1) : dec(a.title)).replace(/\s+/g, ' ').replace(/\s*[|\u2013-]\s*Toby.?s Sports.*$/i, '').trim(); const body = clean(r, { title });
  const n = `${a.blog}__${a.handle}`; const words = plain(body).split(' ').length;
  return { b: a.blog, h: a.handle, t: title, x: plain(a.desc || body).slice(0, 200).replace(/\s+\S*$/, ''), dt: a.published.slice(0, 10), by: plain(a.author).replace(/\s*\([^)]*\)\s*$/, ''), w: words, dim: DIMS[n] || null, body };
}).sort((a, b) => (a.dt < b.dt ? 1 : -1));

// ---------------------------------------------------------------- pages: clean bodies, FAQ split, tables from the section-built size charts
const htmlBody = (h) => { const f = path.join(RAW, 'html', `pages__${h}.html.gz`); if (!fs.existsSync(f)) return ''; const t = zlib.gunzipSync(fs.readFileSync(f)).toString(); const a = t.search(/id="shopify-section-template--/), b = t.search(/id="shopify-section-sections--\d+__footer/); return t.slice(a, b > a ? b : undefined).replace(/^[^>]*>/, ''); };
const pages = {};
for (const h of ['about-us', 'returns-and-exchanges', 'service-center', 'terms-and-condition', 'privacy-policy', 'chat-and-collect-faq', 'chat-and-collect-stores', 'order-tracking-and-delivery', 'pick-up', 'payment-method', 'refunds-1', 'gift-certificate', 'how-to-order', 'how-to-pay', 'how-to-receive-order', 'tobys-sports-foundation', 'nike-size-chart', 'tobys-sports-events-terms-conditions', 'service-faq-content', 'serviceable-products', 'service-fees', 'send-a-return-request', 'tobys-sports-subscription', 'pickleball-makes-a-powerful-debut-at-sm-megamall-as-toby-s-sports-launches-first-superseries-tournament', 'sm-supermalls-and-toby-s-sports-team-up-for-sm-pickleball-superseries-tournament-across-top-malls', 'sm-pickleball-super-series-megamall-leg-1', 'sm-pickleball-superseries-mall-of-asia-leg-2']) if (PG[h]) pages[h] = { t: plain(PG[h].title), html: clean(PG[h].body_html, { title: plain(PG[h].title) }) };
for (const h of ['on-size-chart', 'puma-size-guide', 'adidas-size-guide', 'yonex-footwear-size-chart', 'yonex-apparel-size-chart', 'yonex-racquet-size-chart', 'superfeet-size-guide', 'fanatics-size-guide', 'ciele-size-chart-1', 'sm-pickleball-superseries-rankings', 'pcl-tournament-guidelines', 'about-pcl-philippines', 'bir-registration', 'tobys-refurbished-sale', 'sustainability', 'connect-with-us']) { const b = clean(htmlBody(h), { title: plain(PG[h]?.title || h) }); if (plain(b).length > 60 || /<img/.test(b)) pages[h] = { t: plain(PG[h]?.title || h), html: b }; }
const faq = []; { let g = null, q = null; // questions are the bold lines that end in a question mark; capitals on their own are the group
  const b = clean(PG['frequently-asked-questions'].body_html); for (const m of b.matchAll(/<(p|ul|ol|h\d|div class="tbl")>([\s\S]*?)<\/(?:p|ul|ol|h\d|div)>/g)) {
    const t = plain(m[2]); if (!t) continue;
    if (/^[A-Z &/,'-]{5,40}$/.test(t)) { g = { t: t[0] + t.slice(1).toLowerCase(), q: [] }; faq.push(g); q = null; continue; }
    const parts = m[2].split(/(<strong>[\s\S]*?<\/strong>)/); let rest = '';
    for (const x of parts) { const xt = plain(x); if (/^<strong>/.test(x) && /\?$/.test(xt) && xt.length > 12) { if (q && rest.replace(/<[^>]+>/g, '').trim()) q.a += `<p>${rest.trim()}</p>`; rest = ''; q = { q: xt, a: '' }; (g || (g = { t: 'Shopping with us', q: [] }, faq.push(g), g)).q.push(q); } else rest += x; }
    rest = rest.replace(/^(\s|<br>)+|(\s|<br>)+$/g, ''); if (rest.replace(/<[^>]+>/g, '').trim() && q) q.a += m[1] === 'ul' || m[1] === 'ol' ? `<${m[1]}>${rest}</${m[1]}>` : `<p>${rest}</p>`;
  } }
for (const g of faq) g.q = g.q.filter((x) => plain(x.a).length > 8);
const ccfaq = []; { let q = null; const b = clean(PG['click-and-collect-faq'].body_html); for (const m of b.matchAll(/<(p|ul|ol|h\d)>([\s\S]*?)<\/\1>/g)) { const t = plain(m[2]); if (/^Q:/.test(t)) { q = { q: t.replace(/^Q:\s*/, ''), a: '' }; ccfaq.push(q); } else if (q && t) q.a += /^(ul|ol)$/.test(m[1]) ? m[0] : `<p>${m[2].replace(/^(<strong>)?\s*A\d?:\s*/, '$1')}</p>`; } }

// ---------------------------------------------------------------- ELITE and careers, line by line from the section-built pages
const linesOf = (h) => htmlBody(h).replace(/<(script|style|svg|template|noscript)[\s\S]*?<\/\1>/gi, '').replace(/<(\/p|\/h\d|br|\/li|\/tr|\/div|\/summary)[^>]*>/gi, '\n').split('\n').map(plain).filter(Boolean);
const el = linesOf('elite'); const ei = (re) => el.findIndex((x) => re.test(x)); const bul = (x) => x.replace(/^\*\s*/, '');
const perksAt = ei(/entitled to the following perks/), tcEnd = ei(/^FAQ$/), estores = el.slice(ei(/^List of participating/) + 1, ei(/^Terms & Conditions$/));
const elite = { stores: [], rules: el.slice(ei(/^TERMS & CONDITIONS$/) + 1, perksAt), perks: [], end: [], qa: [] };
for (const x of estores) { if (/^[A-Z\u2019' ]+$/.test(x)) elite.stores.push({ t: x === 'RUNNR' ? 'runnr' : x === 'URBAN ATHLETICS' ? 'urbanAthletics' : "Toby's Sports", l: [] }); else elite.stores[elite.stores.length - 1].l.push(x.replace(/\u2019/g, "'").replace(/^Toby's Sports /, '')); }
for (const x of el.slice(perksAt + 1, tcEnd)) { if (x.startsWith('*')) elite.perks[elite.perks.length - 1].l.push(bul(x)); else if (x.length < 90 && !/reserves|considered/.test(x)) elite.perks.push({ t: x, l: [] }); else elite.end.push(x); }
{ let q = null; for (const x of el.slice(tcEnd + 1)) { if (/\?$/.test(x)) { q = { q: x, a: [] }; elite.qa.push(q); } else if (q && !/^[A-Z ]{6,}$/.test(x) && !/^<div/.test(x)) q.a.push(x); } }
const cr = linesOf('careers'); const JOBS = ['Branch Supervisor', 'Assistant Branch Supervisor', 'Inventory Assistant', 'Cashier', 'Sales Clerk']; const jobs = []; { let j = null, mode = 'd';
  for (const x of cr.slice(cr.findIndex((y) => /^Store Operations Vacancies/.test(y)) + 1, cr.findIndex((y) => /^Office Vacancies/.test(y)))) { if (JOBS.includes(x)) { j = { t: x, d: [], q: [], l: [] }; jobs.push(j); mode = 'd'; } else if (/^QUALIFICATIONS/.test(x)) mode = 'q'; else if (/Locations?:$/.test(x)) mode = 'l'; else if (/^(PRIMARY FUNCTION|Send your updated)/.test(x)) continue; else if (j) j[mode].push(x); } }
save('people.json', { elite, jobs });

// ---------------------------------------------------------------- save
fs.mkdirSync(OUT, { recursive: true });
console.log(`products ${products.length} (left out at zero price: ${zero.length}) · collections ${Object.keys(collections).length} with stock, ${empties} captured empty, ${Object.keys(forwards).length} forwarded · stores ${stores.length} · map dots ${nd} · articles ${articles.length} · pages ${Object.keys(pages).length} · faq ${faq.map((g) => `${g.t}:${g.q.length}`).join(', ')} · c&c ${ccfaq.length}`);
save('products.json', products); save('collections.json', collections); save('forwards.json', forwards); save('stores.json', { REG, stores }); save('map.json', map);
save('articles.json', { BLOGS, articles }); save('pages.json', pages); save('faq.json', { faq, ccfaq }); save('allpages.json', Object.keys(PG)); save('aliases.json', PAGE_ALIAS);
