// Browser test: the public shop page (dukaapp.co.ke/s/<name>) and the owner's settings for it.
// The shop's data comes from a stubbed public.shop_page answer, so no real data is used.
// Run all tests with: npm test
const BASE = process.env.BASE_URL || 'http://127.0.0.1:8765/';
const { chromium } = require('playwright');
const R = []; const check = (n, ok, x = '') => R.push(`${ok ? 'PASS' : 'FAIL'}  ${n}${x ? '  (' + x + ')' : ''}`);
const SHOP = { name: 'Glow Beauty Shop', type: 'cosmetics', whatsapp: '254712000111', pay: { type: 'till', number: '123456' }, products: [
  { name: 'Lipstick', variant: 'Nude', category: 'Make-up', unit: 'pc', price: 500, photo: null, service: false, available: true },
  { name: 'Body lotion', variant: '400ml', category: 'Skin care', unit: 'bottle', price: 450, photo: null, service: false, available: true },
  { name: 'Perfume', variant: '100ml', category: 'Fragrance', unit: 'bottle', price: 1800, photo: null, service: false, available: false }] };
(async () => {
  const b = await chromium.launch(); const errs = [];
  const open = async (slug, body) => { const p = await b.newPage({ viewport: { width: 390, height: 844 } }); p.on('pageerror', (e) => errs.push(e.message));
    let asked = null; await p.route('**/rest/v1/rpc/shop_page', (r) => { asked = JSON.parse(r.request().postData() || '{}').p_slug; r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) }); });
    await p.goto(BASE + 'shop.html?s=' + slug); await p.waitForTimeout(500); return { p, asked: () => asked }; };
  const { p, asked } = await open('glow', SHOP);
  check('page asks for the shop in the link', asked() == 'glow');
  const t = await p.locator('body').innerText();
  check('shows shop name, products, prices and M-Pesa till', /Glow Beauty Shop/.test(t) && /Lipstick/.test(t) && /KES 500/.test(t) && /Till 123456/.test(t), t.slice(0, 120).replace(/\n/g, ' '));
  check('never shows buying prices or stock numbers', !/buy|stock/i.test(JSON.stringify(SHOP)) && !/in stock|left/i.test(t));
  check('sold-out item cannot be added', (await p.locator('.p.out .add').count()) == 0 && /Sold out/.test(t));
  await p.click('.p:has-text("Lipstick") .add'); await p.click('.p:has-text("Lipstick") .qty button:has-text("+")'); await p.click('.p:has-text("Body lotion") .add');
  const href = await p.locator('#bar a').getAttribute('href'); const msg = decodeURIComponent(href.split('?text=')[1] || '');
  check('order goes to the shop WhatsApp with items and total', href.startsWith('https://wa.me/254712000111?text=') && /2 × Lipstick \(Nude\)/.test(msg) && /1 × Body lotion/.test(msg) && /Total: KES 1,450/.test(msg), msg.replace(/\n/g, ' | ').slice(0, 160));
  check('bar shows item count and total', /3 · KES 1,450/.test(await p.locator('#bar').innerText()));
  await p.fill('input[type=search]', 'lotion'); await p.waitForTimeout(100);
  check('search filters products', (await p.locator('.p').count()) == 1);
  await p.fill('input[type=search]', ''); await p.click('.chips button:has-text("Make-up")');
  check('category chips filter products', (await p.locator('.p').count()) == 1);
  await p.click('.lang'); await p.waitForTimeout(100);
  check('Kiswahili switch', /Agiza kwa WhatsApp|Zote|bidhaa/.test(await p.locator('body').innerText()));
  check('page fits a phone', (await p.evaluate(() => document.documentElement.scrollWidth)) <= 391);
  const off = await open('nobody', null);
  check('a closed or unknown page says so', /not open|haujafunguliwa/.test(await off.p.locator('body').innerText()));
  // Owner settings in the app (demo)
  const a = await b.newPage({ viewport: { width: 390, height: 844 } }); a.on('pageerror', (e) => errs.push(e.message)); a.on('dialog', (d) => d.accept());
  await a.route('**/*supabase.co/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
  await a.goto(BASE + 'index.html?demo=cosmetics'); await a.waitForSelector('nav button[onclick^="go("]');
  await a.evaluate(() => go('more')); await a.click('.tile:has-text("Online shop page")'); await a.waitForSelector('#pgs');
  check('owner sees a suggested link from the shop name', (await a.inputValue('#pgs')) == 'glow-beauty-shop');
  await a.fill('#pgs', 'Bad Name!'); check('link box keeps only letters, numbers and dashes', (await a.inputValue('#pgs')) == 'badname');
  await a.fill('#pgs', 'glow'); await a.check('#pgo'); await a.click('.sheet button:has-text("Save")'); await a.waitForTimeout(300);
  check('owner turns the page on with a link', await a.evaluate(() => S.shop.page_on && S.shop.page_slug == 'glow') && (await a.locator('.sheet button:has-text("Copy link")').count()) == 1);
  check('no JavaScript errors', errs.length === 0, errs.join(' | '));
  console.log(R.join('\n')); await b.close(); process.exit(R.some((r) => r.startsWith('FAIL')) ? 1 : 0);
})();
