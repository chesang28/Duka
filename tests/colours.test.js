// Browser test: products in several colours or sizes (quick add brackets, Add one product with commas, Sell tiles).
// Run all tests with: npm test
const BASE = process.env.BASE_URL || 'http://127.0.0.1:8765/';
const { chromium } = require('playwright');
const R = []; const check = (n, ok, x = '') => R.push(`${ok ? 'PASS' : 'FAIL'}  ${n}${x ? '  (' + x + ')' : ''}`);
(async () => {
  const b = await chromium.launch(); const page = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = [];
  page.on('pageerror', (e) => errs.push(e.message)); page.on('dialog', (d) => d.accept());
  await page.route('**/*supabase.co/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
  await page.goto(BASE); await page.waitForSelector('#em');
  await page.click('button:has-text("Try a demo shop")'); await page.waitForSelector('nav');
  const count = () => page.evaluate(() => S.products.length), n0 = await count();

  // Quick add: one row with colours in brackets, plus a pasted line with sizes
  await page.click('nav button:has-text("Stock")'); await page.click('button:has-text("⚡ Quick add")'); await page.click('button:has-text("Type a list")');
  check('colour hint shown', /Colours or sizes\?/.test(await page.locator('#qa').innerText()));
  const r0 = page.locator('#qarows .qr').nth(0).locator('input');
  await r0.nth(0).fill('Suit (Black, Grey, Navy)'); await r0.nth(1).fill('2500'); await r0.nth(2).fill('3500'); await r0.nth(3).fill('5');
  await page.click('#qapaste summary'); await page.fill('#qat', 'Shoes (40, 41, 42) 900 1500 4pair');
  await page.click('button:has-text("Check my list")');
  const pv = await page.locator('#qap').innerText();
  check('preview lists each colour and size', /Save 6 product/.test(pv) && /Suit · Black/.test(pv) && /Suit · Navy/.test(pv) && /Shoes · 42/.test(pv), pv.slice(0, 120));
  await page.click('#qap button.p'); await page.waitForFunction(() => S.products.some((p) => p.name == 'Shoes'), null, { timeout: 5000 }).catch(() => {});
  const suits = await page.evaluate(() => S.products.filter((p) => p.name == 'Suit').map((p) => [p.variant, p.stock_qty, p.sell_price]));
  check('one product per colour, each with its own stock', (await count()) === n0 + 6 && suits.length === 3 && suits.every((s) => s[1] == 5 && s[2] == 3500), JSON.stringify(suits));
  const sh = await page.evaluate(() => S.products.filter((p) => p.name == 'Shoes').map((p) => p.variant + ':' + p.unit).sort());
  check('pasted sizes kept with unit', JSON.stringify(sh) == '["40:pair","41:pair","42:pair"]', JSON.stringify(sh));

  // Add one product with commas
  await page.evaluate(() => productForm());
  check('colour box on a general shop', await page.locator('#pv').count() === 1);
  await page.fill('#pn', 'Dress'); await page.fill('#pv', 'Red, Blue, red'); await page.fill('#ps', '1500'); await page.fill('#pq', '3');
  await page.click('button:has-text("Save product")'); await page.waitForFunction(() => S.products.some((p) => p.name == 'Dress'), null, { timeout: 5000 }).catch(() => {});
  const dr = await page.evaluate(() => S.products.filter((p) => p.name == 'Dress').map((p) => p.variant).sort());
  check('commas make one product per colour, no repeats', JSON.stringify(dr) == '["Blue","Red"]', JSON.stringify(dr));

  // Sell tiles: colour on its own line with a dot, and a dress picture
  await page.click('nav button:has-text("Sell")');
  const t = page.locator('#pl .row', { hasText: 'Dress' }).filter({ hasText: 'Red' });
  check('tile shows colour with a dot', await t.locator('.pvr .cdot').count() === 1);
  check('dress picture', (await t.locator('.pe').innerText()) === '👗');
  check('suit picture', (await page.locator('#pl .row', { hasText: 'Suit' }).first().locator('.pe').innerText()) === '🤵');
  check('no JavaScript errors', errs.length === 0, errs.join(' | '));
  console.log(R.join('\n')); await b.close(); if (R.some((l) => l.startsWith('FAIL'))) process.exitCode = 1;
})().catch((e) => { console.log(R.join('\n')); console.log('CRASH', e.message.split('\n')[0]); process.exit(1); });
