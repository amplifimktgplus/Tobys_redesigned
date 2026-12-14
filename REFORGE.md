# What was kept, changed and added

## Kept

- Every product, category and article address that has content today.
- All help, policy, size chart, store, franchise, careers, event and legal pages, in Toby's own words.
- The main navigation: Men, Women, Sports, Brands, Gym Equipment, Sale, Events.
- Current offers: 12.12, the P99 socks offer, free shipping from P4,000. Dated offers turn themselves off when they end.

## Changed

- **Categories always have products.** 118 live categories hold no products today. They now forward to the closest category that does, as do 13 internal or duplicate ones. Categories with fewer than six products continue into the next larger one.
- **Sizes and quick add** from any card, without leaving the page.
- **Help** is one hub with search, instead of separate pages.
- **Size charts** read downwards, so the whole chart fits a phone.
- **Gift guide** is sorted by sport and by price.
- **Events** are one page by sport. The live running and basketball event pages are blank, so those addresses lead there.
- **Store list** has search, regions, hours, phone and directions for each store, and one page per store.
- "For the last 45 years" reads "For over four decades", since other pages say 48.

## Added (wording to be approved by Toby's)

| Page | Why |
|---|---|
| `/pages/help-center/` | one place for delivery, returns, payment and store help |
| `/pages/shoe-finder/` | sport, size and budget, showing only pairs in stock |
| `/pages/size-guides/` | all brand charts in one place |
| `/pages/sustainability/` | the live page is blank; this covers repair, restringing, refurbished gear and the foundation |
| `/pages/site-map/` | every section on one page |

## Left out

Live test and system pages: demo, frontpage, postal, postal-code, sample-api-call, test-1, test-2, test-registration, the4-compare, under-construction and two invoice notices.

## For launch

- Forms (sign-up, contact, franchise, team quote) show a message and send nothing. They need Toby's inbox or CRM.
- Stock and prices are a snapshot. A live build would read them from the store.
- Store map points are placed by city.
- Remove `noindex` and the `robots.txt` block.
