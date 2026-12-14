// src/build.mjs: renders every page into dist/, bundles styles and scripts, writes the catalogue files the browser uses,
// and refuses to finish if a link points at a page that does not exist or at a shelf with nothing on it.
// Usage: node src/build.mjs [--home] (home page only, for a fast look)
import { rmSync, mkdirSync, writeFileSync, readFileSync, readdirSync, cpSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { SITE, PRODUCTS, COLS, ARTICLES, LOGO, LOGOS } from './content.mjs';
import { at, setV, setPages, LINKS, DMF } from './lib.mjs';
import { home } from './home.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), OUT = join(ROOT, 'dist'), HOME = process.argv.includes('--home');
const rd = (f) => readFileSync(join(ROOT, 'src', f), 'utf8'); const opt = (f) => (existsSync(join(ROOT, 'src', f)) ? rd(f) : '');
if (!HOME && existsSync(OUT)) for (const f of readdirSync(OUT)) rmSync(join(OUT, f), { recursive: true, force: true }); mkdirSync(join(OUT, 'assets/data/v'), { recursive: true });

// styles and scripts
const css = ['base', 'chrome', 'home', 'shop', 'info'].map((f) => opt(`styles/${f}.css`)).join('\n').concat(LOGOS.map((b) => `\n[data-b="${b}"]{-webkit-mask-image:url(img/b/${b}.${b === 'joola' ? 'svg' : 'webp'});mask-image:url(img/b/${b}.${b === 'joola' ? 'svg' : 'webp'})}`).join('')).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '\n').replace(/(\.\d)00(?=[a-z%;, )])/g, '$1').trim();
const cardJs = `(function(W){${rd('card.mjs').replace(/export /g, '')};W.TCard={cardHtml:cardHtml,peso:peso,pct:pct,DM:${JSON.stringify(DMF)}};})(window);\n`;
const scripts = { 'site.js': cardJs + rd('scripts/site.js'), 'home.js': rd('scripts/home.js'), 'ball.js': rd('scripts/ball.js'), 'shop.js': opt('scripts/shop.js'), 'info.js': opt('scripts/info.js') };
const v = createHash('sha1').update(css + Object.values(scripts).join('') + PRODUCTS.length).digest('hex').slice(0, 8); setV(v);
writeFileSync(join(OUT, 'assets/site.css'), css); for (const [n, s] of Object.entries(scripts)) if (s) writeFileSync(join(OUT, 'assets', n), s);

// pages
const pages = new Map(); const add = (path, render) => { at(path); pages.set(path, render()); };
const more = await import('./pages.mjs'), all = [['/', home], ...more.pages()]; setPages(new Set(all.map((x) => x[0])), more.STUBS); for (const [p, r] of HOME ? all.slice(0, 1) : all) add(p, r);
for (const [p, html] of pages) { if (p === '/404/') { writeFileSync(join(OUT, '404.html'), html.replace('<head>', `<head>\n<base href="${new URL(SITE.url).pathname}404/">`)); continue; } const dir = join(OUT, p); mkdirSync(dir, { recursive: true }); writeFileSync(join(dir, 'index.html'), html); }

// what the browser needs to filter, search and add to bag
const V = [...new Set(PRODUCTS.map((p) => p.v))], Y = [...new Set(PRODUCTS.map((p) => p.ty))];
writeFileSync(join(OUT, 'assets/data/catalog.json'), JSON.stringify({ v: V, y: Y, p: PRODUCTS.map((p) => [p.h, p.id, p.t, V.indexOf(p.v), p.p, p.c, p.a, p.vs.length, Y.indexOf(p.ty), p.z.join('|'), p.g, p.s, p.hv, p.f]), cols: Object.entries(COLS).map(([h, c]) => [h, c.t, c.m.length]), arts: ARTICLES.map((a) => [`${a.b}/${a.h}`, a.t]) }));
const sh = Array.from({ length: 40 }, () => ({})); PRODUCTS.forEach((p, i) => { sh[i % 40][i] = { o: p.o, v: p.vs.map((x) => [x.id, x.o.join(' / '), x.p, x.c > x.p ? x.c : 0, x.a]) }; }); sh.forEach((s, i) => writeFileSync(join(OUT, `assets/data/v/${i}.json`), JSON.stringify(s)));

// assets
cpSync(join(ROOT, 'src/assets/img'), join(OUT, 'assets/img'), { recursive: true }); cpSync(join(ROOT, 'src/assets/fonts'), join(OUT, 'assets/fonts'), { recursive: true }); if (existsSync(join(ROOT, 'src/assets/og.jpg'))) cpSync(join(ROOT, 'src/assets/og.jpg'), join(OUT, 'assets/og.jpg'));
writeFileSync(join(OUT, 'assets/favicon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0c3fbc"/><g transform="translate(6.500 9.700) scale(.84)">${LOGO.dots.map((c) => `<circle cx="${c.cx}" cy="${c.cy}" r="${c.r}" fill="${c.on ? '#fff' : '#7f9be0'}"/>`).join('')}</g></svg>`);
writeFileSync(join(OUT, 'robots.txt'), '# Design concept preview: every page is noindex.\nUser-agent: *\nDisallow: /\n'); writeFileSync(join(OUT, '.nojekyll'), '');
if (!HOME) writeFileSync(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...pages.keys()].filter((p) => p !== '/404/' && !(more.STUBS?.has(p))).map((p) => `<url><loc>${SITE.url}${p.slice(1)}</loc></url>`).join('\n')}\n</urlset>\n`);

// the two rules: every link lands on a page, and every shelf link lands on products
if (!HOME) { const miss = new Map(); for (const [from, to] of LINKS) { const t = to.endsWith('/') ? to : `${to}/`; if (/^\/assets\//.test(to)) continue; if (!pages.has(t)) miss.set(t, from); else { const m = t.match(/^\/collections\/([^/]+)\/$/); if (m && (more.STUBS?.has(t) || !COLS[m[1]]?.m.length)) miss.set(`${t} (no products)`, from); } } if (miss.size) { console.error(`LINK CHECK FAILED: ${miss.size}`, [...miss].slice(0, 30)); process.exitCode = 1; } else console.log(`link check passed: ${LINKS.length} links, every one to a page that exists, every shelf with products on it`); }
console.log(`built ${pages.size} pages · css ${(css.length / 1024).toFixed(0)} KB · js ${(Object.values(scripts).join('').length / 1024).toFixed(0)} KB · v${v}`);
