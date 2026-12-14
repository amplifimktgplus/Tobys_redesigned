// src/lib.mjs: the page shell and every shared part: links, pictures, the nine-dot mark, buttons, product cards,
// header, menus, drawers, sticky bar, dividers and footer.
import { SITE, FACTS, SOCIAL, MEN, WOMEN, SPORTNAV, GYM, SALE, BRANDS, HELP, SERVICES, COMPANY, LEGAL, PRODUCTS, BY, COLS, FWD, ALIASES, IMG, LOGO, TONE, sportOf } from './content.mjs';
import { cardHtml, peso, pct } from './card.mjs';
export { peso, pct };
export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ---------------------------------------------------------------- links: always relative, so the site works from any folder; every one is recorded and checked by the build
let CUR = '/', V = 'dev'; export const LINKS = [];
export const at = (p) => { CUR = p; }; export const setV = (v) => { V = v; };
export const root = () => '../'.repeat(CUR.split('/').filter(Boolean).length) || './';
export function u(p) {
  if (!p || /^(https?:|mailto:|tel:|#)/.test(p)) return p || '#';
  const [path, rest = ''] = p.split(/(?=[?#])/); LINKS.push([CUR, path]);
  return (root() + path.replace(/^\//, '')) + rest || './';
}
export const asset = (f) => `${root()}assets/${f}`;
export const ext = (href) => (/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : '');
// links inside captured copy: each is taken to the page that holds it now. An empty shelf goes to its stocked one; an address that no longer exists loses the link and keeps the words
let EXISTS = new Set(), MOVED = new Map(); export const setPages = (all, stubs) => { EXISTS = all; MOVED = stubs; };
export function fix(p) {
  const [path, rest = ''] = p.replace(/^https?:\/\/(www\.)?tobys\.com/, '').split(/(?=[?#])/); let t = `${path.replace(/\/+$/, '')}/`; const m = t.match(/^\/collections\/([^/]+)\/(?:products\/([^/]+)\/)?/); if (m && m[2]) t = `/products/${m[2]}/`; else if (m) t = `/collections/${COLS[m[1]]?.m.length ? m[1] : FWD[m[1]] || m[1]}/`;
  t = MOVED.get(t) || t; return EXISTS.has(t) && !MOVED.has(t) ? t + (rest[0] === '#' ? rest : '') : null;
}
export const rebase = (html) => html.replace(/<a\b([^>]*?)href="((?:https?:\/\/(?:www\.)?tobys\.com)?\/[^"]*|https?:\/\/(?:www\.)?tobys\.com)"([^>]*)>([\s\S]*?)<\/a>/g, (_, a, h, b, t) => { const to = fix(h); return to ? `<a href="${u(to)}">${t}</a>` : t; }).replace(/<p><strong>([^<]{3,90})<\/strong><\/p>/g, '<h3>$1</h3>');

// ---------------------------------------------------------------- pictures
export function img(name, { alt = '', sizes = '100vw', cls = '', eager = false, px = 0 } = {}) {
  const m = IMG[name]; if (!m) throw new Error(`no picture ${name}`);
  const big = m.s[m.s.length - 1];
  return `<img${cls ? ` class="${cls}"` : ''} src="${asset(`img/${name}-${m.s[Math.min(1, m.s.length - 1)]}.webp`)}" srcset="${m.s.map((s) => `${asset(`img/${name}-${s}.webp`)} ${s}w`).join(', ')}" sizes="${sizes}" width="${big}" height="${Math.round((m.h * big) / m.w)}" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"${px ? ` data-px="${px}"` : ''}${m.cut ? '' : ` style="background-color:${m.c}"`}>`;
}

// ---------------------------------------------------------------- icons: one stroke weight; the arrow and the plus are the two that live inside a dot
const I = {
  arrow: '<path d="M5 12h13M12.5 5.5 19 12l-6.5 6.5"/>', back: '<path d="M19 12H6M11.500 5.500 5 12l6.500 6.500"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', close: '<path d="m6 6 12 12M18 6 6 18"/>', search: '<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/>',
  bag: '<path d="M5.500 8.500h13l1 11.500h-15z"/><path d="M8.800 8.500V7.200a3.200 3.200 0 0 1 6.400 0v1.300"/>', heart: '<path d="M12 19.500S4.500 15.200 4.500 9.600A4 4 0 0 1 12 7.600a4 4 0 0 1 7.500 2c0 5.600-7.500 9.900-7.500 9.900z"/>', pin: '<path d="M12 20.500s-6.500-6-6.500-10.800a6.500 6.500 0 0 1 13 0c0 4.800-6.500 10.800-6.500 10.800z"/><circle cx="12" cy="9.800" r="2.300"/>',
  chev: '<path d="m6.500 9.500 5.500 5.500 5.500-5.500"/>', filter: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>', phone: '<path d="M7.500 4.500 10 8.500 8 10.500a12 12 0 0 0 5.500 5.500l2-2 4 2.500-1 3.500c-7 .5-14.500-7-14-14z"/>', mail: '<rect x="3.500" y="5.500" width="17" height="13" rx="2"/><path d="m4.500 7 7.500 6 7.500-6"/>', clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.500V12l3 2"/>', truck: '<path d="M3 6.500h11v9.500H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="17.500" r="1.800"/><circle cx="17" cy="17.500" r="1.800"/>', check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>', cash: '<rect x="3" y="6.500" width="18" height="11" rx="2"/><circle cx="12" cy="12" r="2.600"/>', ret: '<path d="M4.500 9.500h10a5 5 0 0 1 0 10H8"/><path d="m8.500 5.500-4 4 4 4"/>', ext: '<path d="M9 5.500H5.500v13h13V15M13 5.500h5.500V11M18 6l-8 8"/>', spin: '<path d="M19.500 12a7.500 7.500 0 1 1-2.300-5.400M19.500 4v4h-4"/>',
};
export const ic = (n, c = '') => `<svg class="ic${c ? ` ${c}` : ''}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${I[n]}</svg>`;

// ---------------------------------------------------------------- the mark: nine dots (five lit make the T), the slab and the letters
export const nine = (cls = '') => `<svg class="nine${cls ? ` ${cls}` : ''}" viewBox="0 0 60.700 52.300" aria-hidden="true">${LOGO.dots.map((d, i) => `<circle class="${d.on ? 'on' : 'off'}" style="--i:${i}" cx="${d.cx}" cy="${d.cy}" r="${d.r}"/>`).join('')}</svg>`;
const J2 = (x) => (Array.isArray(x) ? x.map((p) => p.d || p).join('') : x?.d || x || '');
export const logoSvg = (cls = 'lg') => `<svg class="${cls}" viewBox="0 0 ${LOGO.w} ${LOGO.h}" role="img" aria-label="Toby's Sports">${LOGO.dots.map((d, i) => `<circle class="${d.on ? 'on' : 'off'}" style="--i:${i}" cx="${d.cx}" cy="${d.cy}" r="${d.r}"/>`).join('')}<path class="off lg__slab" d="${J2(LOGO.slab)}"/><g class="on lg__let">${(Array.isArray(LOGO.letters) ? LOGO.letters : [LOGO.letters]).map((l) => `<path d="${J2(l)}"/>`).join('')}</g><g class="on lg__sp">${(Array.isArray(LOGO.sports) ? LOGO.sports : [LOGO.sports]).map((l) => `<path d="${J2(l)}"/>`).join('')}</g><g class="on lg__reg">${(Array.isArray(LOGO.reg) ? LOGO.reg : [LOGO.reg]).map((l) => `<path d="${J2(l)}"/>`).join('')}</g></svg>`;

// ---------------------------------------------------------------- type and buttons
// el(): a headline line on the width axis. It opens from narrow to its own width as it comes into view (site.js splits it)
export const el = (t, w = 125, cls = '') => `<span class="el${cls ? ` ${cls}` : ''}" data-el style="--w:${w}%">${esc(t)}</span>`;
export const btn = (t, href, cls = 'btn--cobalt', attr = '') => `<a class="btn ${cls}" href="${u(href)}"${ext(href)}${attr}><span>${esc(t)}</span><i class="btn__d" aria-hidden="true">${ic(/^https?:/.test(href) ? 'ext' : 'arrow')}</i></a>`;
export const ctas = (...b) => `<div class="ctas">${b.filter(Boolean).join('')}</div>`;
export const arrow = (t, href) => `<a class="lnk" href="${u(href)}"${ext(href)}><span>${esc(t)}</span><i aria-hidden="true">${ic('arrow')}</i></a>`;
// a divider only where the ground changes colour: dots of the next section grow until they close up (the brand's own halftone)
export const seam = (from, to) => `<div class="seam" style="--a:${from};--b:${to}" aria-hidden="true"></div>`;
// 5x7 dot-matrix numerals for the scoreboard
const DM = { 0: '01110100011001110101110011000101110', 1: '00100011000010000100001000010001110', 2: '01110100010000100010001000100011111', 3: '11111000100010000010000011000101110', 4: '00010001100101010010111110001000010', 5: '11111100001111000001000011000101110', 6: '00110010001000011110100011000101110', 7: '11111000010001000100010000100001000', 8: '01110100011000101110100011000101110', 9: '01110100011000101111000010001001100', '.': '00000000000000000000000000110001100', '%': '11000110010001000100010001001100011', ':': '00000011000110000000011000110000000', ' ': '0'.repeat(35) };
export const DMF = DM;
export const dm = (s, cls = '') => `<span class="dm${cls ? ` ${cls}` : ''}" aria-hidden="true">${[...String(s)].map((ch) => `<svg class="dm__c${ch === '.' || ch === ':' ? ' dm__n' : ''}" viewBox="${ch === '.' || ch === ':' ? '0 0 20 70' : '0 0 50 70'}" data-ch="${ch}">${[...(DM[ch] || DM[' '])].map((b, i) => ((ch === '.' || ch === ':') && (i % 5 < 1 || i % 5 > 2) ? '' : `<circle${b === '1' ? ' class="l"' : ''} cx="${(ch === '.' || ch === ':' ? (i % 5) - 1 : i % 5) * 10 + 5}" cy="${Math.floor(i / 5) * 10 + 5}" r="4.200"/>`)).join('')}</svg>`).join('')}</span>`;

// ---------------------------------------------------------------- products
export const card = (p, o = {}) => { const href = u(`/products/${p.h}/`); return cardHtml({ h: p.h, i: p.i, id: p.id, t: p.t, v: p.v, p: p.p, c: p.c, a: p.a, n: p.vs.length, f: p.f }, { href, img: asset(`img/p/${p.id}-c.webp`), tone: o.tone, eager: o.eager }); };
export const pick = (h, n, f = () => true) => (COLS[h]?.m || []).map((i) => PRODUCTS[i]).filter((p) => p.a && f(p)).slice(0, n);
export const rail = (list, o = {}) => `<div class="rail" data-rail><div class="rail__t" tabindex="0" role="group" aria-label="${esc(o.label || 'Products')}">${list.map((p) => card(p, o)).join('')}${o.more ? `<a class="rail__more" href="${u(o.more)}"><span>${esc(o.moreText || 'View all')}</span><i aria-hidden="true">${ic('arrow')}</i></a>` : ''}</div><div class="rail__n"><button type="button" data-prev aria-label="Previous products">${ic('back')}</button><button type="button" data-next aria-label="More products">${ic('arrow')}</button></div></div>`;
export const grid = (list, o = {}) => `<div class="pgrid${o.cls ? ` ${o.cls}` : ''}">${list.map((p, i) => card(p, { ...o, eager: o.eagerN ? i < o.eagerN : false })).join('')}</div>`;
export const crumbs = (list) => `<nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="${u('/')}">Home</a></li>${list.map(([t, h], i) => `<li>${h && i < list.length - 1 ? `<a href="${u(h)}">${esc(t)}</a>` : `<span aria-current="page">${esc(t)}</span>`}</li>`).join('')}</ol></nav>`;
export const ldCrumbs = (list) => ({ '@type': 'BreadcrumbList', itemListElement: [['Home', '/'], ...list].map(([t, h], i) => ({ '@type': 'ListItem', position: i + 1, name: t, ...(h ? { item: SITE.url.replace(/\/$/, '') + h } : {}) })) });

// ---------------------------------------------------------------- header
const li = (l) => l.map(([t, h]) => `<li><a href="${u(h)}">${esc(t)}</a></li>`).join('');
const col = ([t, h, l]) => `<div class="mg__c"><a class="mg__h" href="${u(`/collections/${h}/`)}">${esc(t)}</a><ul>${li(l)}</ul></div>`;
const promo = (name, t, href) => `<a class="mg__p" href="${u(href)}">${img(name, { sizes: '300px' })}<span class="mg__pt">${esc(t)}<i aria-hidden="true">${ic('arrow')}</i></span></a>`;
const nav = () => [
  ['Men', '/collections/mens-collection-sale/', `<div class="mg__g mg__g--4">${MEN.map(col).join('')}</div>${promo('men', 'Shop all men', '/collections/mens-collection-sale/')}`],
  ['Women', '/collections/womens-collection-sale/', `<div class="mg__g mg__g--3">${WOMEN.map(col).join('')}</div>${promo('women', 'Shop all women', '/collections/womens-collection-sale/')}`],
  ['Sports', '/collections/back-to-sports/', `<div class="mg__g mg__g--6">${SPORTNAV.map(([t, h, l]) => `<div class="mg__c" style="--tone:${TONE[sportOf(h)] || 'var(--cobalt)'}"><a class="mg__h mg__h--s" href="${u(`/collections/${h}/`)}">${esc(t)}</a><ul>${li(l)}</ul></div>`).join('')}</div>`],
  ['Brands', '/pages/brand-list/', `<div class="mg__b"><ul>${BRANDS.map((b) => `<li><a href="${u(`/collections/${b.h}/`)}">${esc(b.n)}</a></li>`).join('')}</ul></div>`],
  ['Gym Equipment', '/collections/home-gym/', `<div class="mg__g mg__g--2"><div class="mg__c"><a class="mg__h" href="${u('/collections/home-gym/')}">Gym equipment</a><ul>${li(GYM)}</ul></div><div class="mg__c"><a class="mg__h" href="${u('/pages/service-center/')}">After you buy</a><ul>${li([['Service Center and warranty', '/pages/service-center/'], ['Pick up at the warehouse', '/pages/pick-up/'], ['Delivery and fees', '/pages/order-tracking-and-delivery/']])}</ul></div></div>${promo('gym-treadmills', 'Build a home gym', '/collections/home-gym/')}`],
  ['Sale', '/collections/sale/', `<div class="mg__g mg__g--2"><div class="mg__c"><a class="mg__h" href="${u('/collections/sale/')}">Sale</a><ul>${li(SALE)}</ul></div></div>${promo('friday-metallics', 'Shop the 12.12 Sale', '/collections/12-12-sale/')}`],
  ['Events', '/pages/tobys-events/', null],
];
const MENU = ['Men', 'Women', 'Sports', 'Brands', 'Gym Equipment', 'Sale'];
export function header(active = '') {
  const N = nav();
  return `<a class="skip" href="#main">Skip to content</a>
<div class="note"><div class="wrap note__in"><p class="note__m" data-note><span>Free shipping on orders ₱4,000 and up</span><span>100% authentic, from 160+ brands</span><span>Cash on delivery nationwide</span></p><ul class="note__l">${li([['Track an order', '/pages/order-tracking-and-delivery/'], ['Find a store', '/pages/find-store/'], ['Help', '/pages/help-center/']])}</ul></div></div>
<header class="hdr" data-hdr><div class="wrap hdr__in">
  <a class="hdr__logo" href="${u('/')}" aria-label="Toby's Sports, home">${logoSvg()}</a>
  <nav class="nav" aria-label="Main"><ul>${N.map(([t, h, p], i) => `<li${p ? ' data-mega' : ''}><a class="nav__a${t === 'Sale' ? ' nav__a--sale' : ''}" href="${u(h)}"${active === t ? ' aria-current="true"' : ''}>${esc(t)}</a>${p ? `<button class="nav__b" type="button" aria-expanded="false" aria-controls="mg${i}" aria-label="Open the ${esc(t)} menu">${ic('chev')}</button><div class="mg" id="mg${i}"><div class="wrap mg__in">${p}</div></div>` : ''}</li>`).join('')}</ul></nav>
  <div class="hdr__r">
    <button class="hb" type="button" data-open="search" aria-label="Search">${ic('search')}</button>
    <a class="hb hb--pin" href="${u('/pages/find-store/')}" aria-label="Find a store">${ic('pin')}</a>
    <a class="hb hb--sv" href="${u('/pages/wishlist/')}" aria-label="Saved items">${ic('heart')}<b class="hb__n" data-sv-n hidden>0</b></a>
    <a class="hb hb--bag" href="${u('/cart/')}" data-open="bag" data-bag-target aria-label="Bag">${ic('bag')}<b class="hb__n" data-bag-n hidden>0</b></a>
    <button class="hb hb--menu" type="button" data-open="menu" aria-expanded="false" aria-controls="menu" aria-label="Open menu"><span class="grid9" aria-hidden="true">${'<i></i>'.repeat(9)}</span></button>
  </div></div></header>`;
}
// phone menu, search and bag: the same sheets on every page
export function sheets() {
  return `<div class="sheet sheet--menu" id="menu" data-sheet="menu" role="dialog" aria-modal="true" aria-label="Menu" hidden><div class="sheet__p"><div class="sheet__b">
  <div data-menu></div>
  <a class="dm2__l" href="${u('/pages/tobys-events/')}">Events</a><a class="dm2__l" href="${u('/blogs/news/')}">Stories and guides</a><a class="dm2__l" href="${u('/pages/about-us/')}">About Toby's</a>
  <ul class="dm2__s"><li><a href="${u('/pages/find-store/')}">${ic('pin')}Find a store</a></li><li><a href="${u('/pages/order-tracking-and-delivery/')}">${ic('truck')}Track an order</a></li><li><a href="${u('/pages/wishlist/')}">${ic('heart')}Saved items</a></li><li><a href="${u('/pages/help-center/')}">${ic('mail')}Help center</a></li></ul>
</div></div></div>
<div class="sheet sheet--search" data-sheet="search" role="dialog" aria-modal="true" aria-label="Search" hidden><div class="sheet__p"><div class="wrap"><form class="sq" action="${u('/search/')}" role="search"><label class="sr" for="sq">Search products, brands and stories</label>${ic('search')}<input id="sq" name="q" type="search" placeholder="Search shoes, paddles, brands" autocomplete="off" enterkeyhint="search"><button class="hb" type="button" data-close aria-label="Close search">${ic('close')}</button></form><div class="sq__r" data-sq-r aria-live="polite"></div>
  <div class="sq__s" data-sq-s><p class="lbl">Popular categories</p><ul class="chips">${[['Running shoes', 'running-shoes'], ['Pickleball paddles', 'pickleball-paddle'], ['Basketball shoes', 'basketball-shoes'], ['Treadmills', 'treadmills'], ['Badminton rackets', 'badminton-rackets'], ['Caps', 'all-caps'], ['12.12 Sale', '12-12-sale']].map(([t, h]) => `<li><a class="chip" href="${u(`/collections/${h}/`)}">${t}</a></li>`).join('')}</ul></div></div></div></div>
<div class="sheet sheet--bag" data-sheet="bag" role="dialog" aria-modal="true" aria-label="Your bag" hidden><div class="sheet__p"><div class="sheet__h"><p class="sheet__t">Your bag <span data-bag-c></span></p><button class="hb" type="button" data-close aria-label="Close bag">${ic('close')}</button></div><div class="bag__ship" data-ship></div><div class="sheet__b" data-bag-l></div><div class="sheet__f" data-bag-f></div></div></div>
<div class="sheet sheet--quick" data-sheet="quick" role="dialog" aria-modal="true" aria-label="Choose an option" hidden><div class="sheet__p"><div class="sheet__h"><p class="sheet__t">Choose an option</p><button class="hb" type="button" data-close aria-label="Close">${ic('close')}</button></div><div class="sheet__b" data-quick></div></div></div>
<p class="sr" aria-live="polite" data-say></p>`;
}

// ---------------------------------------------------------------- the sticky bar: past the hero, gone at the footer, while typing or with a sheet open; x hides it for the visit
export function stick(kind = 'site', p = null) {
  const bag = `<a class="stick__bag" href="${u('/cart/')}" data-open="bag" aria-label="Bag">${ic('bag')}<b data-bag-n hidden>0</b></a>`;
  const x = `<button class="stick__x" type="button" data-stick-x aria-label="Hide this bar">${ic('close')}</button>`;
  if (kind === 'product') return `<aside class="stick stick--buy" data-stick aria-label="Add to bag" hidden><div class="stick__in"><span class="stick__th"><img src="${asset(`img/p/${p.id}-c.webp`)}" width="48" height="48" alt="" loading="lazy"></span><p class="stick__t"><b>${esc(p.t)}</b><small data-stick-price>${peso(p.p)}${p.c ? ` <s>${peso(p.c)}</s>` : ''}</small></p>${p.a ? `<button class="btn btn--white btn--sm" type="button" data-stick-add><span>Add to bag</span><i class="btn__d" aria-hidden="true">${ic('plus')}</i></button>` : ''}${bag}${x}</div></aside>`;
  if (kind === 'shelf') return `<aside class="stick stick--shelf" data-stick aria-label="Filter products" hidden><div class="stick__in"><p class="stick__t"><b data-stick-n></b><small class="on-d" data-ship-s>Free shipping from ₱4,000</small></p><button class="btn btn--white btn--sm" type="button" data-open-filters><span>Filter and sort</span><i class="btn__d" aria-hidden="true">${ic('filter')}</i></button>${bag}${x}</div></aside>`;
  return `<aside class="stick" data-stick aria-label="Quick links" hidden><div class="stick__in">${nine('stick__nine')}<p class="stick__t"><b><span data-until="${FACTS.saleEnd}"><span class="on-d">12.12 Sale: extra 12% off</span><span class="on-p">Extra 12% off</span></span><span data-from="${FACTS.saleEnd}" hidden><span class="on-d">Sale: markdowns across sports</span><span class="on-p">On sale now</span></span></b><small class="on-d" data-ship-s>Free shipping from ₱4,000</small><small class="on-p"><span data-until="${FACTS.saleEnd}">12 to 16 Dec</span><span data-from="${FACTS.saleEnd}" hidden>Across sports</span></small></p><a class="stick__ic" href="${u('/pages/find-store/')}" aria-label="Find a store">${ic('pin')}<span>Stores</span></a><a class="btn btn--optic btn--sm" href="${u('/collections/12-12-sale/')}" data-until="${FACTS.saleEnd}"><span>Shop the sale</span><i class="btn__d" aria-hidden="true">${ic('arrow')}</i></a><a class="btn btn--optic btn--sm" href="${u('/collections/sale/')}" data-from="${FACTS.saleEnd}" hidden><span>Shop the sale</span><i class="btn__d" aria-hidden="true">${ic('arrow')}</i></a>${bag}${x}</div></aside>`;
}

export function footer(from = 'var(--paper)') {
  const list = (t, l) => `<div><p class="ft__h">${t}</p><ul>${li(l)}</ul></div>`;
  return `${seam(from, 'var(--ink)')}
<footer class="ft" data-ftr><canvas class="field" data-field="ink" aria-hidden="true"></canvas><div class="wrap ft__in">
  <div class="ft__news"><div><h2 class="h2 h2--m">${el('₱300 off', 125)}</h2><p>Sign up for emails and get a single-use ₱300 voucher.</p></div>
    <form class="nl" data-demo-form novalidate><label class="sr" for="nl">Email address</label><input id="nl" name="email" type="email" placeholder="Email address" autocomplete="email" required><button class="btn btn--white" type="submit"><span>Sign up</span><i class="btn__d" aria-hidden="true">${ic('arrow')}</i></button><p class="nl__m" data-form-msg role="status"></p></form></div>
  <div class="ft__g">${list('Help', HELP)}${list('Services', SERVICES)}${list("Toby's", COMPANY)}
    <div><p class="ft__h">Talk to us</p><ul><li><a href="tel:${FACTS.tel}">${FACTS.phone}</a></li><li><a href="mailto:${FACTS.email}">${FACTS.email}</a></li><li class="ft__s">${FACTS.hours}</li></ul><p class="ft__h ft__h--2">Follow</p><ul class="ft__soc">${SOCIAL.map(([t, h]) => `<li><a href="${h}" target="_blank" rel="noopener">${t}</a></li>`).join('')}</ul></div></div>
  <div class="ft__sis"><p>Sister stores</p><a href="https://runnr.com.ph/" target="_blank" rel="noopener"><img src="${asset('img/b/runnr.webp')}" width="405" height="104" alt="runnr" loading="lazy"></a><a href="https://www.urbanathletics.com.ph/" target="_blank" rel="noopener"><img src="${asset('img/b/urbanathletics.webp')}" width="481" height="78" alt="urbanAthletics" loading="lazy"></a></div>
  <div class="ft__logo" aria-hidden="true">${logoSvg('lg lg--big')}</div>
  <div class="ft__b"><p>© ${new Date().getFullYear()} Toby's Sports. Since 1978.</p><ul>${li(LEGAL)}</ul></div>
  <p class="ft__note">Design concept prepared for Toby's Sports. Prices and stock were captured from tobys.com on 14 December 2026; checkout opens on tobys.com.</p>
</div></footer>`;
}

// ---------------------------------------------------------------- shell
export function page({ path, title, desc = '', body, cls = '', active = '', kind = 'site', product = null, ld = [], from = 'var(--paper)', preload = '', scripts = [], bare = false, data = '' }) {
  const url = SITE.url + path.replace(/^\//, ''); const g = [{ '@type': 'Organization', '@id': `${SITE.url}#org`, name: SITE.name, url: SITE.live, foundingDate: '1978', sameAs: SOCIAL.map((s) => s[1]) }, ...ld];
  return `<!doctype html>
<html lang="en-PH" data-root="${root()}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#0c3fbc">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Toby's Sports"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITE.url}assets/og.jpg">
<link rel="icon" href="${asset('favicon.svg')}" type="image/svg+xml">
<link rel="preload" href="${asset('fonts/archivo-display.woff2')}" as="font" type="font/woff2" crossorigin><link rel="preload" href="${asset('fonts/archivo-text.woff2')}" as="font" type="font/woff2" crossorigin>${preload}
<link rel="stylesheet" href="${asset('site.css')}?v=${V}">
<script>(function(d){var c=d.documentElement.classList,r=matchMedia('(prefers-reduced-motion: reduce)').matches;c.add('js');if(r)c.add('rm');try{if(!r&&${path === '/' ? 1 : 0}&&!sessionStorage.getItem('t.in')&&!location.hash)c.add('intro')}catch(e){}})(document)</script>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': g }).replace(/</g, '\\u003c')}</script>
</head>
<body class="${cls}"${data}>
${header(active)}
<main id="main">${body}</main>
${bare ? '' : footer(from)}
${stick(kind, product)}
${sheets()}
<script src="${asset('site.js')}?v=${V}" defer></script>${scripts.map((s) => `\n<script src="${asset(`${s}.js`)}?v=${V}" defer></script>`).join('')}
</body></html>`;
}
export const tcol = (h) => COLS[h]?.t || h; export const has = (h) => !!COLS[h]; export const fwd = (h) => FWD[h]; export const byH = (h) => BY.get(h);
