// src/content.mjs: the site's facts and structure. Everything here traces to tobys.com (see audit/) or the client's brief.
import { readFileSync } from 'node:fs';
const J = (n) => JSON.parse(readFileSync(new URL(`./data/${n}.json`, import.meta.url), 'utf8'));
export const PRODUCTS = J('products'), COLS = J('collections'), FWD = J('forwards'), { stores: STORES, REG } = J('stores'), MAP = J('map'), LOGO = J('logo'), IMG = J('images'), { articles: ARTICLES, BLOGS } = J('articles'), PAGES = J('pages'), { faq: FAQ, ccfaq: CCFAQ } = J('faq'), ALLPAGES = J('allpages'), ALIASES = J('aliases'), { elite: ELITE, jobs: JOBS } = J('people'); export const PALE = new Set(J('light'));
// three slips in live category names, corrected for display only (the addresses stay as they are)
for (const c of Object.values(COLS)) c.t = c.t.replace(/Atlethics/g, 'Athletics').replace(/Equipments/g, 'Equipment').replace(/ {2,}/g, ' ').trim();
const FULL = new Set(J('full')); // shots with a room or a colour behind them fill their tile
export const BY = new Map(PRODUCTS.map((p, i) => [p.h, Object.assign(p, { i, f: FULL.has(p.id) ? 1 : 0 })]));

export const SITE = { name: "Toby's Sports", url: 'https://amplifimktgplus.github.io/Tobys_redesigned/', live: 'https://www.tobys.com', cdn: 'https://cdn.shopify.com/s/files/1/1182/3402/' };
export const FACTS = { since: 1978, stores: 63, brands: '160+', items: '100,000', ship: 4000, codMin: 1500, codMax: 9999, saleMin: 6000, phone: '(02) 8651-7700', tel: '+63286517700', email: 'support@tobys.com', hours: 'Monday to Sunday, 9 AM to 5 PM, except holidays', saleEnd: '2026-12-17T00:00:00+08:00', sockEnd: '2027-01-01T00:00:00+08:00' };
export const SOCIAL = [['Facebook', 'https://www.facebook.com/tobyssports'], ['Instagram', 'https://www.instagram.com/tobyssports/'], ['TikTok', 'https://www.tiktok.com/@tobyssports'], ['X', 'https://x.com/tobyssports'], ['Viber community', 'https://bit.ly/TobysSports']];

// the eight sports on the live home page, in the order of the nine dots; the ball sits in the middle of the T
export const SPORTS = [
  { k: 'basketball', n: 'Basketball', w: 'HOOPS', tone: '#ff5a1f', ink: 1, on: 1 }, { k: 'running', n: 'Running', w: 'RUNNING', tone: '#ff7ab0', ink: 1, on: 1 }, { k: 'pickleball', n: 'Pickleball', w: 'PICKLEBALL', tone: '#dbff00', ink: 1, on: 1 },
  { k: 'badminton', n: 'Badminton', w: 'BADMINTON', tone: '#1fc7b0', ink: 1, on: 0 }, null, { k: 'volleyball', n: 'Volleyball', w: 'VOLLEYBALL', tone: '#ffc629', ink: 1, on: 0 },
  { k: 'tennis', n: 'Tennis', w: 'TENNIS', tone: '#7ed957', ink: 1, on: 0 }, { k: 'fitness', c: 'fitness-essentials', n: 'Fitness', w: 'FITNESS', tone: '#a893ff', ink: 1, on: 1 }, { k: 'boxing', n: 'Boxing', w: 'BOXING', tone: '#ff4d4d', ink: 1, on: 0 },
];
export const TONE = { basketball: '#ff5a1f', running: '#ff7ab0', pickleball: '#dbff00', badminton: '#1fc7b0', volleyball: '#ffc629', tennis: '#7ed957', fitness: '#a893ff', boxing: '#ff4d4d', padel: '#8fa8ff', water: '#35c4f0', cycling: '#ffa64d', table: '#ff8a70' };

// navigation, in the live site's own hierarchy. Shelves the live site links to but has nothing on are left out or
// pointed at the nearest shelf with stock (tools/data.mjs REPOINT); the build refuses a link to an empty one.
const c = (h, t) => [t || COLS[h]?.t || h, `/collections/${h}/`];
export const MEN = [
  ['Footwear', 'mens-footwear', [c('mens-basketball-shoes-1', 'Basketball Shoes'), c('mens-running-footwear', 'Running Shoes'), c('mens-racquet-sport-shoes', 'Racquet Sport Shoes'), c('mens-training-footwear', 'Training Shoes'), c('mens-trail-footwear', 'Outdoor and Trail Shoes'), c('mens-slides', 'Slides, Slippers and Sandals')]],
  ['Apparel', 'mens-apparel', [c('mens-shirts', 'Tops'), c('mens-shorts', 'Shorts')]],
  ['Accessories', 'mens-accessories', [c('mens-bags', 'Bags'), c('socks', 'Socks'), c('mens-caps', 'Caps, Hats and Visors')]],
  ['Support', 'supports', [['Shoulder Support', '/products/aq-classic-shoulder-support/'], c('elbow-support', 'Elbow Support'), c('ankle-support', 'Ankle Support')]],
];
export const WOMEN = [
  ['Footwear', 'womens-footwear', [c('womens-basketball-footwear', 'Basketball Shoes'), c('womens-running-footwear', 'Running Shoes'), c('womens-casual-shoes', 'Casual Shoes'), c('womens-court-shoes', 'Court Shoes')]],
  ['Apparel', 'womens-apparel', [c('womens-shirts', "Women's Tops")]],
  ['Accessories', 'womens-accessories', [c('womens-bags', 'Bags'), c('womens-socks', 'Socks'), c('womens-caps', 'Caps, Hats and Visors')]],
];
export const SPORTNAV = [
  ['Basketball', 'basketball', [c('basketball-ball', 'Basketballs'), c('basketball-shoes', 'Basketball Shoes'), c('apparel', 'Basketball Apparel'), c('basketball-nets', 'Basketball Nets'), c('basketball-accessories', 'Accessories')]],
  ['Pickleball', 'pickleball', [c('pickleball-paddle', 'Paddles'), c('pickleball-nets', 'Nets'), c('pickleball-ball', 'Balls'), c('pickleball-shoes', 'Shoes'), c('pickleball-bags', 'Bags'), c('pickleball-accessories-2', 'Accessories')]],
  ['Running', 'running', [c('running-shoes', 'Road Shoes'), c('trail-footwear', 'Trail Shoes'), c('all-caps', 'Caps and Headgear'), c('running-accessories', 'Accessories')]],
  ['Fitness', 'fitness-essentials', [c('treadmills', 'Treadmills'), c('spin-bikes', 'Spin Bikes'), c('all-in-one-gyms', 'Home Gyms and Benches'), c('dumbbells-kettlebells', 'Dumbbells and Kettlebells'), c('resistance-training', 'Resistance Training'), c('home-gym', 'All Exercise Equipment')]],
  ['Badminton', 'badminton', [c('badminton-rackets', 'Rackets'), c('badminton-shuttlecocks', 'Shuttlecocks'), c('badminton-strings', 'Strings'), c('badminton-shoes', 'Shoes'), c('badminton-grips-and-accessories', 'Overgrips and Accessories')]],
  ['Tennis', 'tennis', [c('tennis-rackets', 'Rackets'), c('tennis-balls', 'Balls'), c('tennis-shoes', 'Shoes'), c('tennis-accessories', 'Overgrips and Accessories')]],
  ['Volleyball', 'volleyball', [c('volleyball-balls', 'Volleyballs')]],
  ['Padel', 'padel', [c('padel-rackets', 'Rackets'), c('padel-bags-accessories', 'Bags and Accessories')]],
  ['Boxing', 'boxing', [c('boxing-gloves-pads', 'Boxing Gloves'), c('punching-bags', 'Punching Bags'), c('combat-sports', 'All Combat Sports')]],
  ['Swimming', 'watersports', [c('performance-googles', 'Performance Goggles'), c('swimming-apparel-and-gear', 'Apparel and Gear')]],
  ['Cycling', 'cycling', [c('cycling-helmets', 'Helmets')]],
  ['Table Tennis', 'table-tennis', [c('table-tennis-bat', 'Bats')]],
];
export const GYM = [c('treadmills', 'Treadmills'), c('exercise-bikes', 'Exercise Bikes'), c('benches', 'Weightlifting Benches'), c('weightlifting-sets', 'Weightlifting Sets'), c('ellipticals', 'Ellipticals'), c('all-in-one-gyms', 'Home Gyms and Benches'), c('dumbbells-kettlebells', 'Dumbbells and Kettlebells'), c('home-gym', 'All Exercise Equipment')];
export const SALE = [c('12-12-sale', '12.12 Sale'), c('sale', 'Sale and Offers'), c('10-off-and-up', '10% off and up'), c('20-off-and-up', '20% off and up'), c('40-off-and-up', '40% off and up'), c('sanuk', 'Sanuk'), c('ciele', 'Ciele Athletics'), c('fexpro', 'Fanatics')];
const BR = 'adidas adidas-hardware aq aquagear arvos asics bh-fitness black-dog butterfly camry ciele champion clyde core discraft elite equipe everlast fexpro flexfit fly-society franklin friday gamma gu harbringer head housefit jk-exer joola jordan-collection kinetiqq kix lifetime-1 li-ning mcdavid mikasa mizuno molten mueller naturehike new-era nike nittaku nox on-running oofos puma rpm rsl runnr sanuk saucony selkirk slaznger-tennis-balls skechers sneaker-king sole stride superfeet tecnifibre titans tko tobys-pro toroline tourna trnr tyr ufc unicorn ptp velostand vibe winmau yonex'.split(' ');
export const BRANDS = BR.filter((h) => COLS[h]).map((h) => ({ h, n: COLS[h].t.replace(/^(AQ) Supports$/, '$1').replace(/ (Pickleball|Badminton|Boxing|Basketball|Volleyball|Darts|Fitness|Insoles|Athletics|Sports)$/, (m, x) => (/Ciele|BH|Sole/.test(COLS[h].t) ? m : '')), m: COLS[h].m.length })).sort((a, b) => a.n.toLowerCase().localeCompare(b.n.toLowerCase()));
export const LOGOS = ['nike', 'adidas', 'puma', 'on-running', 'saucony', 'joola', 'selkirk', 'franklin', 'rpm', 'friday', 'head', 'tobys-pro', 'skechers', 'sanuk', 'oofos', 'stride'];
export const JUMP = [['Trending footwear', 'trending-footwear'], ['New arrivals', 'footwear-new-arrivals'], ['Basketball', 'basketball-shoes'], ['Running', 'running-shoes'], ['Casual', 'casual-shoes'], ['Racquet sports', 'racquet-sport-shoes'], ['Training', 'training-footwear'], ['Slides', 'slides'], ['Trail', 'trail-shoes'], ['Shoe care', 'shoe-care'], ['Apparel', 'apparel'], ['Accessories', 'accessories']].filter(([, h]) => COLS[h]);

// the help, services and company pages, as the live footer groups them
export const HELP = [['Order Tracking and Delivery', '/pages/order-tracking-and-delivery/'], ['Pick Up', '/pages/pick-up/'], ['Click and Collect', '/pages/click-and-collect-faq/'], ['Payment Method', '/pages/payment-method/'], ['Returns and Exchanges', '/pages/returns-and-exchanges/'], ['Refunds', '/pages/refunds-1/'], ['FAQ', '/pages/frequently-asked-questions/'], ['Contact Us', '/pages/contact-us/']];
export const SERVICES = [['Find a Store', '/pages/find-store/'], ['ELITE Membership', '/pages/elite/'], ['Gift Certificate', '/pages/gift-certificate/'], ['Service Center', '/pages/service-center/'], ['Corporate Sales', '/pages/tobys-corp/'], ['Size Guides', '/pages/size-guides/'], ['Shoe Finder', '/pages/shoe-finder/'], ['Gift Guide', '/pages/gift-guide/']];
export const COMPANY = [["About Toby's", '/pages/about-us/'], ['Stories and Guides', '/blogs/news/'], ['Events', '/pages/tobys-events/'], ['Careers', '/pages/careers/'], ['Franchise', '/pages/franchise/'], ['Youth Sports Foundation', '/pages/tobys-sports-foundation/'], ['Sustainability', '/pages/sustainability/'], ['BIR Registration', '/pages/bir-registration/']];
export const LEGAL = [['Terms and Conditions', '/pages/terms-and-condition/'], ['Privacy Policy', '/pages/privacy-policy/'], ['Site Map', '/pages/site-map/']];

// which sport a shelf belongs to: sets the page's tone and picture
export const sportOf = (h) => { const t = h + ' ' + (COLS[h]?.t || '').toLowerCase(); const m = [[/pickle|joola|selkirk|rpm|friday|franklin/, 'pickleball'], [/padel|nox/, 'padel'], [/volley|mikasa/, 'volleyball'], [/badminton|yonex|shuttle|rsl/, 'badminton'], [/table-tennis|butterfly|nittaku/, 'table'], [/tennis|head\b|tecnifibre|tourna|slaz/, 'tennis'], [/basketball|molten|jordan|wade|giannis|lebron/, 'basketball'], [/box|combat|punch|everlast|titans|ufc|mma/, 'boxing'], [/swim|water|goggle|googles|tyr|aquagear|fins/, 'water'], [/cycl|bike-coll|helmet|maru|mountain/, 'cycling'], [/run|trail|saucony|asics|ciele|on-running|hoka|superfeet/, 'running'], [/fit|gym|tread|dumb|kettle|bench|weight|ellip|resist|bike|exercise|yoga|core|trnr|strength|cardio/, 'fitness']]; for (const [re, s] of m) if (re.test(t)) return s; return ''; };
export const PHOTO = { basketball: ['sport-basketball', 'ev-hoops'], pickleball: ['ev-forehand', 'ev-court'], running: ['sport-running', 'run-club'], badminton: ['sport-badminton', 'ev-badminton'], volleyball: ['sport-volleyball', 'sport-volleyball'], tennis: ['sport-tennis', 'sport-tennis'], fitness: ['sport-fitness', 'gym-treadmills'], boxing: ['sport-boxing', 'sport-boxing'], padel: ['tour-bag', 'tour-bag'] };
