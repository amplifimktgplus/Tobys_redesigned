// src/card.mjs: the product card, one template for both sides: the build renders the first cards with it and the browser
// (src/build.mjs strips the exports and bundles this file) renders the rest after a filter, a search or a "load more".
export const peso = (n) => '₱' + Number(n).toLocaleString('en-PH');
export const pct = (p) => (p.c > p.p ? Math.round((1 - p.p / p.c) * 100) : 0);
const E = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export function cardHtml(p, o) {
  const off = pct(p), t = E(p.t);
  return `<article class="pc${p.a ? '' : ' pc--out'}" data-i="${p.i}"${o.tone ? ` style="--tone:${o.tone}"` : ''}><a class="pc__a" href="${o.href}"><span class="pc__im${p.f ? ' pc__im--f' : ''}"><i class="pc__dot"></i><img src="${o.img}" width="480" height="480" alt="${t}"${o.eager ? '' : ' loading="lazy"'} decoding="async"></span><span class="pc__v">${E(p.v)}</span><span class="pc__t">${t}</span><span class="pc__p"><b>${peso(p.p)}</b>${p.c ? `<s>${peso(p.c)}</s>` : ''}</span></a>${off >= 5 && p.a ? `<span class="pc__off">-${off}%</span>` : p.a ? '' : '<span class="pc__off pc__off--out">Sold out</span>'}<button class="pc__sv" type="button" data-sv="${p.i}" aria-pressed="false" aria-label="Save ${t}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19.500S4.500 15.200 4.500 9.600A4 4 0 0 1 12 7.600a4 4 0 0 1 7.500 2c0 5.600-7.500 9.900-7.500 9.900z"/></svg></button>${p.a ? `<button class="pc__q" type="button" data-quick="${p.i}" aria-label="Quick add ${t}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>` : ''}</article>`;
}
