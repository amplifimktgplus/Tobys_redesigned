// src/home.mjs: the home page. Same running order as the live one (sports, sale, footwear, men and women, events,
// pickleball, sports gear, home fitness, brands, stores, stories, services), each part rebuilt around the nine dots.
import { FACTS, SPORTS, TONE, COLS, PRODUCTS, BY, LOGOS, BRANDS, STORES, REG, MAP, ARTICLES, JUMP, BLOGS } from './content.mjs';
import { u, img, el, btn, ctas, arrow, seam, dm, ic, card, pick, rail, page, esc, peso, pct, asset, nine, logoSvg } from './lib.mjs';

const C = { cobalt: 'var(--cobalt)', ink: 'var(--ink)', paper: 'var(--paper)', navy: 'var(--navy)' };
const word = { basketball: 'HOOPS', running: 'MILES', pickleball: 'DINKS', badminton: 'SMASH', volleyball: 'SPIKES', tennis: 'ACES', fitness: 'GAINS', boxing: 'JABS' };
const isShoe = (p) => /Footwear|Shoes/i.test(p.ty);
const spread = (list, n, per = 2) => { const seen = {}; return list.filter((p) => (seen[p.v] = (seen[p.v] || 0) + 1) <= per).slice(0, n); };

// ---------------------------------------------------------------- 1. hero: the mark at full size. The five lit dots spell the T; the ball is the middle one
function hero() {
  const dot = (s, i) => {
    const r = Math.floor(i / 3), c = i % 3, st = `--r:${r};--c:${c};--i:${i}`;
    if (!s) return `<div class="dot dot--ball" style="${st}" data-dot><canvas data-ball="basketball" data-hit aria-hidden="true"></canvas><button class="dot__skin" type="button" data-skin aria-label="Change the ball">${ic('spin')}</button></div>`;
    return `<a class="dot${s.on ? ' dot--on' : ''}" href="${u(`/collections/${s.c || s.k}/`)}" style="${st};--tone:${s.tone}" data-dot data-word="${word[s.k]}"><span class="dot__p">${img(`sport-${s.k}`, { sizes: '(max-width: 760px) 30vw, 200px', eager: true })}</span><span class="dot__t">${s.n}</span></a>`;
  };
  return `<section class="hero" data-hero data-light aria-labelledby="h1">
  <canvas class="field" data-field="hero" aria-hidden="true"></canvas>
  <div class="wrap hero__in">
    <div class="hero__copy">
      <h1 class="hero__h" id="h1"><span class="sr">We got this: the Philippines' largest store for sports and fitness</span><span class="hero__big" aria-hidden="true"><span class="hero__l" data-fit>WE GOT</span><span class="hero__l hero__l--s" data-fit data-slot>THIS</span></span><span class="hero__sub" aria-hidden="true">The Philippines' largest store for sports and fitness</span></h1>
      <p class="hero__lede">Shoes, paddles, balls and home gyms from ${FACTS.brands} brands. Order online, or walk into one of ${FACTS.stores} stores.</p>
      ${ctas(btn('Shop 12.12 deals', '/collections/12-12-sale/', 'btn--optic', ` data-until="${FACTS.saleEnd}"`), btn('Shop the sale', '/collections/sale/', 'btn--optic', ` data-from="${FACTS.saleEnd}" hidden`), btn('Find your store', '/pages/find-store/', 'btn--line'))}
    </div>
    <nav class="hero__nine" data-nine aria-label="Shop by sport">${SPORTS.map(dot).join('')}</nav>
  </div>
</section>`;
}
const intro = () => `<div class="intro" data-intro aria-hidden="true"><div class="intro__bg"></div><div class="intro__logo" data-intro-logo>${logoSvg('lg intro__lg')}</div>${Array.from({ length: 9 }, (_, i) => `<i class="intro__d${[0, 1, 2, 4, 7].includes(i) ? ' on' : ''}"></i>`).join('')}<button class="intro__x" type="button" data-intro-x tabindex="-1"><span>Skip intro</span></button></div>`;

// ---------------------------------------------------------------- 2. the LED ribbon and the sale scoreboard
const ledItems = [`Free shipping ₱4,000 and up`, '100% authentic', 'Cash on delivery nationwide', `${FACTS.stores} stores`, `${FACTS.brands} brands`, 'Since 1978'];
const ribbon = () => { const run = `<span class="led__r">${ledItems.map((t) => `<span>${esc(t)}</span><i></i>`).join('')}</span>`; return `<div class="led" role="img" aria-label="${esc(ledItems.join('. '))}"><div class="led__t" data-led aria-hidden="true">${run}${run}${run}</div></div>`; };
function score() {
  const s12 = COLS['12-12-sale'], deals = spread(pick('12-12-sale', 1200, (p) => p.c && p.p >= 600).sort((a, b) => pct(b) - pct(a)), 12, 2);
  const cd = (n, k) => `<div class="cd__u"><span class="cd__n" data-cd="${k}">${dm('00')}</span><span class="cd__l">${n}</span></div>`;
  const styles = PRODUCTS.filter((p) => p.c && p.a).length, max = Math.max(...PRODUCTS.filter((p) => p.c && p.a).map(pct));
  return `<section class="score" data-light aria-labelledby="sale-h">
  <div class="wrap score__in">
    <div class="sb" data-rv data-until="${FACTS.saleEnd}">
      <div class="sb__top"><h2 class="sb__h" id="sale-h"><span class="sr">12.12 Sale</span>${dm('12.12', 'dm--xl')}</h2><p class="sb__x"><b>Extra 12% off</b>when you spend ₱6,000 or more on the 12.12 collection. Taken off at checkout.</p></div>
      <div class="sb__cd" data-countdown="${FACTS.saleEnd}" role="timer" aria-label="Time left in the 12.12 Sale">${cd('Days', 'd')}${cd('Hours', 'h')}${cd('Mins', 'm')}${cd('Secs', 's')}</div>
      <div class="sb__b"><p>12 to 16 December</p>${btn(`Shop ${s12.m.length.toLocaleString('en-PH')} deals`, '/collections/12-12-sale/', 'btn--optic')}</div>
    </div>
    <div class="sb" data-rv data-from="${FACTS.saleEnd}" hidden>
      <div class="sb__top"><p class="sb__h" role="heading" aria-level="2"><span class="sr">Sale</span>${dm(`-${max}%`.replace('-', ''), 'dm--xl')}</p><p class="sb__x"><b>Up to ${max}% off</b>${styles} styles marked down, from shoes to home gyms.</p></div>
      <div class="sb__b"><p>While stocks last</p>${btn('Shop the sale', '/collections/sale/', 'btn--optic')}</div>
    </div>
    <div class="score__r" data-rv style="--i:1">${rail(deals, { label: 'Biggest markdowns', more: '/collections/sale/', moreText: 'All markdowns', tone: 'var(--optic)' })}</div>
  </div>
  <div class="wrap"><a class="sock" href="${u('/collections/socks/')}" data-until="${FACTS.sockEnd}" data-rv><span><b>₱99 socks</b> Toby's Pro socks for ₱99 with any pair of shoes, 10 to 31 December. Online only.</span><i aria-hidden="true">${ic('arrow')}</i></a></div>
</section>`;
}

// ---------------------------------------------------------------- 3. footwear: one shoe at a time on a dot, next to the brand shelves
const STAGE = [['nike-mens-giannis-immortality-5-ep-basketball-shoes-im5131-601', 'cut-shoe-giannis', '#ffd23f', 'Giannis Immortality 5'], ['adidas-mens-supernova-glide-running-shoes-kj1877', 'cut-shoe-supernova', '#ff5a1f', 'Supernova Glide'], ['nike-mens-luka-77-pf-basketball-shoes-if1611-700', 'cut-shoe-luka', '#ff7ab0', 'Luka 77'], ['adidas-womens-adizero-evo-sl-exo-running-shoes-kj0435', 'cut-shoe-evo', '#1fc7b0', 'Adizero EVO SL EXO'], ['adidas-unisex-crazy-quick-td-basketball-shoes-kk1438', 'cut-shoe-quick', '#a893ff', 'Crazy Quick TD']];
const tabs = (id, list, label) => `<div class="tabs" role="tablist" aria-label="${esc(label)}">${list.map(([t, , tone], i) => `<button class="tab" role="tab" type="button" id="${id}-t${i}" aria-controls="${id}-p${i}" aria-selected="${i ? 'false' : 'true'}"${i ? ' tabindex="-1"' : ''}${tone ? ` style="--tone:${tone}"` : ''}>${esc(t)}</button>`).join('')}</div>`;
const panes = (id, list, render) => list.map((x, i) => `<div class="pane" role="tabpanel" id="${id}-p${i}" aria-labelledby="${id}-t${i}"${i ? ' hidden' : ''}>${render(x, i)}</div>`).join('');
function footwear() {
  const st = STAGE.filter(([h]) => BY.get(h)?.a);
  const br = [['Nike', 'nike'], ['adidas', 'adidas'], ['LI-NING', 'li-ning'], ['ASICS', 'asics'], ['Saucony', 'saucony'], ['On', 'on-running']].map(([t, h]) => [t, h, '', pick(h, 4, isShoe)]).filter((x) => x[3].length);
  return `<section class="sec fw" aria-labelledby="fw-h"><div class="wrap">
  <header class="head"><h2 class="h2" id="fw-h">${el('Fresh', 66)} ${el('pairs', 125)}</h2><div class="head__r"><p>Footwear and apparel for the court, the road and everything after.</p>${arrow('All footwear', '/collections/trending-footwear/')}</div></header>
  <div class="fw__g">
    <div class="stage" data-stage data-rv style="--tone:${st[0][2]}"><div class="stage__flood" aria-hidden="true"></div><span class="stage__o" aria-hidden="true"></span>
      <div class="stage__v" data-stage-v>${st.map(([h, im], i) => `<a class="stage__s${i ? '' : ' is-on'}" href="${u(`/products/${h}/`)}" data-s="${i}"${i ? ' tabindex="-1" aria-hidden="true"' : ''} aria-label="${esc(BY.get(h).t)}">${img(im, { sizes: '(max-width: 760px) 84vw, 560px' })}</a>`).join('')}</div>
      <div class="stage__b">${st.map(([h, , tone, n], i) => { const p = BY.get(h); return `<div class="stage__i${i ? '' : ' is-on'}" data-tone="${tone}"><p class="stage__n">${esc(n)}</p><p class="stage__m"><span>${esc(p.v)}</span> <b>${peso(p.p)}</b>${p.c ? ` <s>${peso(p.c)}</s>` : ''}</p></div>`; }).join('')}
        <div class="stage__c"><button type="button" data-sprev aria-label="Previous shoe">${ic('back')}</button><button type="button" data-snext aria-label="Next shoe">${ic('arrow')}</button></div></div>
    </div>
    <div class="fw__t" data-tabs data-rv style="--i:1">${tabs('fw', br, 'Footwear brands')}${panes('fw', br, ([t, h, , l]) => `<div class="pgrid pgrid--2">${l.map((p) => card(p)).join('')}</div>${arrow(`All ${t}`, `/collections/${h}/`)}`)}</div>
  </div>
  <ul class="jump" aria-label="Jump to">${JUMP.map(([t, h]) => `<li><a class="chip" href="${u(`/collections/${h}/`)}">${esc(t)}</a></li>`).join('')}</ul>
  <div class="tri">${[['wow12', 'Way of Wade 12', 'LI-NING', '/collections/way-of-wade/'], ['ae3', 'Anthony Edwards 3', 'adidas Basketball', '/collections/anthony-edwards/'], ['nike-hybrid', 'Hybrid trainers, explained', 'Guide', '/blogs/news/why-hybrid-shoes-are-an-essential-now/']].map(([im, t, k, h], i) => `<a class="ph" href="${u(h)}" data-rv style="--i:${i}"><span class="ph__m">${img(im, { sizes: '(max-width: 760px) 92vw, 440px', px: .06 })}</span><span class="ph__b"><small>${k}</small><b>${t}</b><i aria-hidden="true">${ic('arrow')}</i></span></a>`).join('')}</div>
</div></section>`;
}

// ---------------------------------------------------------------- 4. the two doors
const doors = () => `<section class="doors" aria-label="Shop men and women"><div class="wrap doors__in">${[['men', 'Men', '/collections/mens-collection-sale/', [['Footwear', 'mens-footwear'], ['Apparel', 'mens-apparel'], ['Accessories', 'mens-accessories']]], ['women', 'Women', '/collections/womens-collection-sale/', [['Footwear', 'womens-footwear'], ['Apparel', 'womens-apparel'], ['Accessories', 'womens-accessories']]]].map(([im, t, h, l], i) => `<div class="door" data-door data-rv style="--i:${i}"><a class="door__a" href="${u(h)}" aria-label="Shop all ${t.toLowerCase()}"><span class="door__m">${img(im, { sizes: '(max-width: 760px) 92vw, 60vw', px: .07 })}</span></a><div class="door__b"><h2 class="door__t">${el(t, 125)}</h2><ul>${l.map(([x, y]) => `<li><a class="chip chip--w" href="${u(`/collections/${y}/`)}">${x}</a></li>`).join('')}</ul></div></div>`).join('')}</div></section>`;

// ---------------------------------------------------------------- 5. pickleball: five paddles standing on a court that keeps its perspective
function pickle() {
  const pads = [['tobys-pro-tcr-advanced-pickleball-paddle', 'cut-pad-tobys'], ['joola-perseus-heat-vision-pickleball-paddle', 'cut-pad-joola'], ['selkirk-omni-elongated-pickleball-paddle-cosmic', 'cut-pad-cosmic'], ['friday-aura-pro-eruption-pickleball-paddle-16mm', 'cut-pad-friday'], ['rpm-q2-14mm-widebody-pickleball-paddle', 'cut-pad-rpm']].filter(([h]) => BY.get(h)?.a);
  const br = [["Toby's Pro", 'tobys-pro'], ['JOOLA', 'joola'], ['Friday', 'friday'], ['RPM', 'rpm'], ['Selkirk', 'selkirk'], ['Franklin', 'franklin']].map(([t, h]) => [t, h, '#dbff00', pick(h, 8, (p) => /pickle/i.test(p.ty + p.t))]).filter((x) => x[3].length);
  const shelf = [['pickle-balls', 'Balls', 'pickleball-ball', 'b1'], ['friday-metallics', 'Paddles', 'pickleball-paddle', 'b2'], ['tour-bag', 'Bags', 'pickleball-bags', 'b3'], ['joola-court', 'Shoes', 'pickleball-shoes', 'b4'], ['pickle-gear', 'Accessories', 'pickleball-accessories-2', 'b5']];
  return `<section class="pk" data-pk data-light aria-labelledby="pk-h"><div class="pk__floor" aria-hidden="true"><div class="pk__court"><i class="k1"></i><i class="k2"></i><i class="net"></i></div></div>
  <div class="wrap pk__in"><header class="head head--c"><h2 class="h2" id="pk-h">${el('Pickleball', 92)}</h2><p>Paddles, balls, shoes and nets, from first open play to tournament day.</p></header>
    <div class="pads" data-pads>${pads.map(([h, im], i) => { const p = BY.get(h); return `<a class="pad" href="${u(`/products/${h}/`)}" style="--i:${i};--o:${i - (pads.length - 1) / 2}"><span class="pad__im">${img(im, { sizes: '(max-width: 760px) 40vw, 240px', alt: p.t })}</span><span class="pad__t"><b>${esc(p.v)}</b><span>${peso(p.p)}</span></span></a>`; }).join('')}</div>
    ${ctas(btn('Shop all pickleball', '/collections/pickleball/', 'btn--optic'), btn('Find your paddle', '/collections/pickleball-paddle/', 'btn--line'))}
    <div class="pk__t" data-tabs data-rv>${tabs('pk', br, 'Pickleball brands')}${panes('pk', br, ([t, h, , l]) => rail(l, { label: `${t} pickleball`, more: `/collections/${h}/`, moreText: `All ${t}`, tone: '#dbff00' }))}</div>
    <div class="bento">${shelf.map(([im, t, h, c], i) => `<a class="bx bx--${c}" href="${u(`/collections/${h}/`)}" data-rv style="--i:${i}"><span class="bx__m">${img(im, { sizes: '(max-width: 760px) 92vw, 620px', px: .05 })}</span><span class="bx__t">${t}<i aria-hidden="true">${ic('arrow')}</i></span></a>`).join('')}</div>
  </div></section>`;
}

// ---------------------------------------------------------------- 6. sports gear: pick a ball and the whole room changes colour with it
function lab() {
  const L = [['Basketball', 'basketball', TONE.basketball, 'basketball', ['basketball-ball', 'basketball-nets', 'basketball-accessories']], ['Volleyball', 'volleyball', TONE.volleyball, 'volleyball', ['volleyball-balls', 'volleyball']], ['Badminton', 'badminton', TONE.badminton, 'dots', ['badminton-rackets', 'badminton-shuttlecocks']], ['Tennis', 'tennis', TONE.tennis, 'tennis', ['tennis-rackets', 'tennis-balls']], ['Padel', 'padel', TONE.padel, 'padel', ['padel-rackets', 'padel-bags-accessories']]];
  const gather = (hs) => { const s = new Set(), o = []; for (const h of hs) for (const p of pick(h, 5)) if (!s.has(p.h)) { s.add(p.h); o.push(p); } return o.slice(0, 8); };
  return `<section class="lab" data-lab data-light style="--tone:${L[0][2]}" aria-labelledby="lab-h"><div class="lab__flood" aria-hidden="true"></div>
  <div class="wrap lab__in"><header class="lab__h"><h2 class="h2" id="lab-h">${el('Pick', 62)} ${el('a ball', 118)}</h2></header>
    <div class="lab__b"><canvas data-ball="basketball" data-labball aria-hidden="true"></canvas><i class="lab__sh" aria-hidden="true"></i></div>
    <div class="lab__t" data-tabs data-labtabs>${tabs('lab', L.map(([t, k, tone]) => [t, k, tone]), 'Sports gear')}${panes('lab', L, ([t, k, tone, , hs]) => `<div data-tone="${tone}" data-skin="${L.find((x) => x[1] === k)[3]}">${rail(gather(hs), { label: `${t} gear`, more: `/collections/${k}/`, moreText: `All ${t.toLowerCase()}`, tone })}</div>`)}</div>
  </div></section>`;
}

// ---------------------------------------------------------------- 7. home fitness
function gym() {
  const L = [['Treadmills', 'treadmills', 'home-treadmill'], ['Exercise bikes', 'exercise-bikes', 'home-bike'], ['Weights', 'weightlifting-sets', 'fit-gloves'], ['Ellipticals', 'ellipticals', 'home-gym'], ['Accessories', 'fitness-accessories', 'fit-dumbbell']].filter(([, h]) => COLS[h]);
  return `<section class="gym" aria-labelledby="gym-h"><div class="gym__bg" aria-hidden="true">${img('gym-treadmills', { sizes: '100vw', px: .1 })}</div><div class="wrap gym__in">
  <header class="head"><h2 class="h2" id="gym-h">${el('Train', 66)} ${el('at home', 120)}</h2><div class="head__r"><p>Cardio machines, weights and benches, with a service center for after.</p>${arrow('Warranty and service', '/pages/service-center/')}</div></header>
  <div data-tabs class="gym__t" data-rv>${tabs('gym', L.map((x) => [x[0], x[1], TONE.fitness]), 'Home fitness')}${panes('gym', L, ([t, h, im]) => `<div class="gym__g"><a class="gym__p" href="${u(`/collections/${h}/`)}">${img(im, { sizes: '(max-width: 760px) 92vw, 420px' })}<span class="bx__t">All ${t.toLowerCase()}<i aria-hidden="true">${ic('arrow')}</i></span></a><div class="pgrid pgrid--3">${pick(h, 3).map((p) => card(p, { tone: TONE.fitness })).join('')}</div></div>`)}</div>
</div></section>`;
}

// ---------------------------------------------------------------- 8. brands, each on its own dot
const brands = () => `<section class="sec brands" aria-labelledby="br-h"><div class="wrap"><header class="head"><h2 class="h2" id="br-h">${el('160+', 125)} ${el('brands', 70)}</h2><div class="head__r"><p>Big names, and the ones you find once you start playing.</p>${arrow('All brands, A to Z', '/pages/brand-list/')}</div></header>
  <ul class="bw" data-bw>${LOGOS.map((h, i) => `<li data-rv style="--i:${i % 8}"><a href="${u(`/collections/${h}/`)}" aria-label="${esc(COLS[h].t)}"><span class="bw__l" data-b="${h}"></span></a></li>`).join('')}</ul></div></section>`;

// ---------------------------------------------------------------- 9. stores: the country drawn in dots
export function storeMap(big = false) {
  const g = Object.entries(MAP.d).filter(([, d]) => d).map(([k, d]) => `<path class="mp__l" data-r="${k}" d="${d}"/>`).join('');
  const cities = {}; for (const s of STORES) { const k = s.r === 'mm' ? 'mm' : s.c; (cities[k] ??= { n: s.r === 'mm' ? 'Metro Manila' : s.c, r: s.r, x: 0, y: 0, l: [] }).l.push(s); }
  for (const c of Object.values(cities)) { c.x = c.l.reduce((a, s) => a + s.x, 0) / c.l.length; c.y = c.l.reduce((a, s) => a + s.y, 0) / c.l.length; }
  return `<svg class="mp" viewBox="-8 -8 ${MAP.w + 16} ${MAP.h + 16}" role="img" aria-label="Map of the Philippines with a dot for every city that has a Toby's Sports store" style="--sw:${(MAP.st * .62).toFixed(1)}">${g}${Object.values(cities).sort((a, b) => a.l.length - b.l.length).map((c) => `<g class="mp__s" data-r="${c.r}" data-city="${esc(c.n)}" data-c="${c.l.length}" transform="translate(${c.x.toFixed(1)} ${c.y.toFixed(1)})"><circle class="mp__p" r="${c.l.length > 1 ? 13 : 8}"/><circle class="mp__o" r="${c.l.length > 9 ? 15 : c.l.length > 1 ? 7.500 : 5.500}"/>${c.l.length > 9 ? `<text y="5.200">${c.l.length}</text>` : ''}</g>`).join('')}</svg>`;
}
function stores() {
  const reg = Object.entries(REG).map(([k, n]) => [k, n, STORES.filter((s) => s.r === k)]);
  return `<section class="st" data-light data-st aria-labelledby="st-h"><div class="wrap st__in"><div class="st__c"><h2 class="h2" id="st-h">${el('63', 125)} ${el('stores', 72)}</h2><p class="st__p">From Baguio to General Santos. Try it on, test the weight, then take it home.</p>
    <ul class="st__r">${reg.map(([k, n, l]) => `<li><a href="${u(`/pages/find-store/#${k}`)}" data-reg="${k}"><b>${n}</b><span>${[...new Set(l.map((s) => s.c.split(',')[0]))].reduce((a, c) => ((a ? `${a}, ${c}` : c).length <= 38 ? (a ? `${a}, ${c}` : c) : a), '')}</span><i>${l.length}</i></a></li>`).join('')}</ul>
    ${ctas(btn('Find your store', '/pages/find-store/', 'btn--white'), btn('Click and Collect', '/pages/click-and-collect-faq/', 'btn--line'))}</div>
    <div class="st__m" data-px="-.03">${storeMap()}<p class="st__tip" data-tip aria-hidden="true"></p></div></div></section>`;
}

// ---------------------------------------------------------------- 10. play, stories, services
const events = () => `<section class="ev" aria-labelledby="ev-h"><div class="ev__m">${img('ev-huddle', { sizes: '100vw', px: .12 })}</div><div class="wrap ev__in"><div class="ev__c" data-rv><h2 class="h2" id="ev-h">${el('Play', 62)} ${el('together', 112)}</h2><p>Open play, tournaments and run clubs with Toby's. The SM Pickleball SuperSeries ran at Megamall, Mall of Asia and The Block.</p>${ctas(btn("See Toby's events", '/pages/tobys-events/', 'btn--white'), btn('Read event stories', '/blogs/tobys-events-blogs/', 'btn--line'))}</div></div></section>`;
export const artImg = (a, o = {}) => (a.dim ? `<img${a.dim[2] ? ` class="is-whole" style="background:${a.dim[3]}"` : ''} src="${asset(`img/a/${a.b}__${a.h}-c.webp`)}"${o.big ? ` srcset="${asset(`img/a/${a.b}__${a.h}-c.webp`)} 560w, ${asset(`img/a/${a.b}__${a.h}.webp`)} ${a.dim[0]}w" sizes="${o.sizes || '100vw'}"` : ''} width="${a.dim[0]}" height="${a.dim[1]}" alt="" loading="lazy" decoding="async">` : `<span class="ac__no">${nine()}</span>`);
export const fdate = (d) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-PH', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
export const artCard = (a, o = {}) => `<a class="ac${o.cls ? ` ${o.cls}` : ''}" href="${u(`/blogs/${a.b}/${a.h}/`)}"${o.rv != null ? ` data-rv style="--i:${o.rv}"` : ''}><span class="ac__m">${artImg(a, o)}</span><span class="ac__b"><small>${BLOGS[a.b]} <span>${fdate(a.dt)}</span></small><b>${esc(a.t).replace(/LI-NING/gi, '<span class="nw">$&</span>')}</b>${o.x ? `<span class="ac__x">${esc(a.x.slice(0, 150).replace(/\s+\S*$/, ''))}…</span>` : ''}</span></a>`;
const stories = () => { const l = ARTICLES.filter((a) => a.dim && !a.dim[2]).slice(0, 5); return `<section class="sec so" aria-labelledby="so-h"><div class="wrap"><header class="head"><h2 class="h2" id="so-h">${el('Read', 125)} ${el('up', 66)}</h2><div class="head__r"><p>Buying guides, training tips and news from the courts.</p>${arrow('All stories and guides', '/blogs/news/')}</div></header><div class="so__g">${l.map((a, i) => artCard(a, { cls: i ? '' : 'ac--big', big: !i, sizes: '(max-width: 760px) 92vw, 660px', x: !i, rv: i })).join('')}</div></div></section>`; };
const team = () => `<section class="sec tm" aria-labelledby="tm-h"><div class="wrap"><header class="head"><h2 class="h2" id="tm-h">${el('On your', 70)} ${el('team', 125)}</h2></header><div class="tm__g">
  ${[['a', 'elite', 'ev-laugh', 'ELITE membership', '₱250 welcome voucher, 20% off in your birth month and one free racquet stringing a year.', 'Join ELITE', '/pages/elite/'], ['b', 'cc', 'store-kiosk', 'Click and Collect', 'Order ₱1,500 or more online and collect at Flagship BGC. Orders are held for up to 14 days.', 'How it works', '/pages/click-and-collect-faq/'], ['c', 'corp', 'ev-acacia', 'Teams, schools, companies', 'Team gear, personalized items and fitness equipment, ordered in bulk.', 'Corporate sales', '/pages/tobys-corp/'], ['d', 'kids', 'kids-gloves', 'Help kids play', "The Toby's Youth Sports Foundation has backed young Filipino athletes since 2000.", 'Meet the foundation', '/pages/tobys-sports-foundation/']].map(([c, k, im, t, x, l, h], i) => `<a class="tc tc--${c}" href="${u(h)}" data-rv style="--i:${i}"><span class="tc__m">${img(im, { sizes: '(max-width: 760px) 92vw, 620px', px: .05 })}</span><span class="tc__b"><b>${t}</b><span>${x}</span><em>${l}<i aria-hidden="true">${ic('arrow')}</i></em></span></a>`).join('')}
</div></div></section>`;

export function home() {
  const shelfData = {};
  return page({
    path: '/', title: "Toby's Sports: The Philippines' Largest Store for Sports and Fitness", active: '', cls: 'home', scripts: ['ball', 'home'],
    desc: "Shop basketball shoes, running shoes, pickleball paddles, rackets, balls and home gym equipment from Nike, adidas, Molten, JOOLA and more. 63 stores, nationwide delivery and cash on delivery.",
    body: `${intro()}${hero()}${ribbon()}${score()}${seam(C.ink, C.paper)}${footwear()}${doors()}${seam(C.paper, C.navy)}${pickle()}${seam(C.navy, TONE.basketball).replace('class="seam"', 'class="seam seam--lab" data-seam-lab')}${lab()}${gym()}${seam(C.ink, C.paper)}${brands()}${seam(C.paper, C.cobalt)}${stores()}${events()}${stories()}${team()}`,
  });
}
