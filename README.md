# Toby's Sports: design concept

A redesign concept for [tobys.com](https://www.tobys.com/), prepared for Toby's Sports.

**Preview:** https://amplifimktgplus.github.io/Tobys_redesigned/

This is a presentation build. Every page is marked `noindex`. Prices and stock were captured from tobys.com on 14 December 2026. Checkout opens on tobys.com.

## What is in it

| | |
|---|---|
| Products | 1,706, with sizes, prices, photos and stock |
| Categories | 567, every one with products on it |
| Stories and guides | 340 articles in 5 blogs, at their current addresses |
| Information pages | 141: delivery, returns, payment, size charts, stores, ELITE, franchise, careers, events, legal |
| Stores | 59, searchable, on a map |

The bag, saved items, search, filters, quick add, shoe finder and store finder all work in the browser. The bag hands over to the tobys.com checkout with the chosen sizes and quantities.

## Build

Node 18 or later. No packages to install.

```
node src/build.mjs        # writes dist/ and checks every internal link
```

The build stops if a link points to a page that does not exist, or to a category without products.

## Layout

```
src/content.mjs     facts, navigation, and the data exports
src/lib.mjs         page shell, header, footer, bottom bar, cards, buttons
src/home.mjs        home page
src/shop.mjs        categories, products, bag, search, shoe finder, brands
src/info.mjs        help, stores, ELITE, about, events, stories
src/pages.mjs       the full address list and the forwards
src/styles/         base, chrome, home, shop, info
src/scripts/        site, home, ball (WebGL), shop, info
src/data/           catalogue, articles, pages, stores captured from tobys.com
src/assets/         photos, product images, brand marks, fonts
tools/              the capture and image grading scripts
```

`main` holds the source. `gh-pages` holds the built site.

See [docs/DESIGN.md](docs/DESIGN.md) for the design system and [REFORGE.md](REFORGE.md) for what was kept, changed and added.

Toby's Sports names, logos, photos and product content belong to Toby's Sports and the brands it carries.
