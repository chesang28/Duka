// Browser test: phone Back button steps back inside the app; search ignores fancy-font letters and plurals;
// décor names get pictures; pulling down does not reload the page.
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
  const back = async () => { await page.evaluate(() => history.back()); await page.waitForTimeout(250); };
  const tab = () => page.evaluate(() => S.tab);

  check('pull-down reload switched off', await page.evaluate(() => getComputedStyle(document.body).overscrollBehaviorY == 'none'));

  await page.click('nav button:has-text("Sell")'); await page.waitForTimeout(100);
  await page.click('nav button:has-text("Stock")'); await page.waitForTimeout(100);
  await page.click('button:has-text("Add one product")'); await page.waitForSelector('.modal');
  await back();
  check('Back closes the open sheet, stays on Stock', await page.locator('.modal').count() === 0 && await tab() == 'stock', await tab());
  await back();
  check('Back again goes to Sell', await tab() == 'sell', await tab());
  await page.click('nav button:has-text("More")'); await page.waitForTimeout(100);
  await page.evaluate(() => moreOpen(morePages().find((x) => x.b).k)); await page.waitForTimeout(100);
  await back();
  check('Back closes a More page first', await page.evaluate(() => !S.mp && S.tab == 'more'));
  await back();
  check('then back to Sell', await tab() == 'sell');
  const url0 = page.url(); await back();
  check('Back on Sell: stays in Duka and says press again', page.url() === url0 && await tab() == 'sell' && await page.locator('.toast', { hasText: 'Press Back again' }).count() === 1);
  await page.evaluate(() => { backAt = 0; }); // reset so the rest of the test is not leaving

  // Scrolling never adds products; tiles in the cart have a − button
  await page.evaluate(() => { S.cart = {}; go('sell'); }); await page.waitForTimeout(200);
  const pid = await page.evaluate(() => S.products[0].id);
  await page.evaluate((id) => { touch = { scrolling: true, moved: false }; tapAdd(id); }, pid);
  check('tap that stops a gliding list does not add', await page.evaluate((id) => !S.cart[id], pid));
  await page.evaluate((id) => { touch = { scrolling: false, moved: true }; tapAdd(id); }, pid);
  check('a moving finger does not add', await page.evaluate((id) => !S.cart[id], pid));
  await page.evaluate(() => { touch = null; }); await page.waitForTimeout(250);
  await page.locator('#pl .pt').first().click();
  check('a real tap adds', await page.evaluate((id) => S.cart[id] === 1, pid));
  await page.locator('#pl .pt .qm').first().click();
  check('− on the tile removes it without scrolling to the cart', await page.evaluate((id) => !S.cart[id], pid) && await page.locator('#pl .pt .qm').count() === 0);

  await page.evaluate(() => { S.shop.type = 'decor';
    S.products.push({ id: 'fx1', shop_id: S.shop.id, name: plainText('𝑃𝑖𝑙𝑙𝑜𝑤 covers'), unit: 'pc', buy_price: 100, sell_price: 300, stock_qty: 5, low_stock_at: 1, active: true },
      { id: 'fx2', shop_id: S.shop.id, name: '𝑅𝑜𝑠𝑒 vase', unit: 'pc', buy_price: 100, sell_price: 300, stock_qty: 5, low_stock_at: 1, active: true }); render(); });
  check('fancy letters shown as normal letters', await page.evaluate(() => S.products.find((p) => p.id == 'fx1').name == 'Pillow covers'));
  await page.fill('input[placeholder="Search product"]', 'pillow cover'); await page.waitForTimeout(100);
  check('search "pillow cover" finds "Pillow covers"', /Pillow covers/.test(await page.locator('#pl').innerText()));
  await page.fill('input[placeholder="Search product"]', 'rose vases'); await page.waitForTimeout(100);
  check('search still finds names typed in fancy letters', /𝑅𝑜𝑠𝑒 vase/.test(await page.locator('#pl').innerText()));
  check('décor items get pictures, not a box', await page.evaluate(() => ['Pillow covers', '𝑅𝑜𝑠𝑒 vase', 'Curtains', 'Bridal pins', 'Teddy bear basket'].every((n) => pEmo({ name: n }) != '📦')));
  check('no JavaScript errors', errs.length === 0, errs.join(' | '));
  console.log(R.join('\n')); await b.close(); if (R.some((l) => l.startsWith('FAIL'))) process.exitCode = 1;
})().catch((e) => { console.log(R.join('\n')); console.log('CRASH', e.message.split('\n')[0]); process.exit(1); });
