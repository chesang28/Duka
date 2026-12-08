// Browser test: a discount on the whole sale (amount or percent), saved as a "Discount" line, on the receipt, and staff permission.
// Run all tests with: npm test
const BASE = process.env.BASE_URL || 'http://127.0.0.1:8765/';
const { chromium } = require('playwright');
const R = []; const check = (n, ok, x = '') => R.push(`${ok ? 'PASS' : 'FAIL'}  ${n}${x ? '  (' + x + ')' : ''}`);
(async () => {
  const b = await chromium.launch(); const page = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = [], answers = [], alerts = [];
  page.on('pageerror', (e) => errs.push(e.message));
  page.on('dialog', (d) => { alerts.push(d.message()); d.accept(d.type() === 'prompt' ? (answers.shift() ?? '') : undefined); });
  await page.route('**/*supabase.co/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
  await page.goto(BASE); await page.waitForSelector('#em');
  await page.click('button:has-text("Try a demo shop")'); await page.waitForSelector('nav');
  await page.click('nav button:has-text("Sell")');
  const sugar = page.locator('#pl .row', { hasText: 'Sugar' }).first();
  await sugar.click(); await sugar.click(); // 2 kg × 180 = 360
  check('discount button in the cart', await page.locator('button:has-text("Give a discount")').count() === 1);

  // Amount
  answers.push('60'); await page.click('button:has-text("Give a discount")');
  let cart = await page.locator('#cart').innerText();
  check('amount discount shown and total lowered', /Discount/.test(cart) && /−KES 60/.test(cart) && /Sell · KES 300/.test(cart), cart.replace(/\s+/g, ' ').slice(0, 200));
  // Percent
  answers.push('10%'); await page.click('#cart .row.disc button:has-text("Edit")');
  cart = await page.locator('#cart').innerText();
  check('percent discount', /Discount 10%/.test(cart) && /−KES 36/.test(cart) && /Sell · KES 324/.test(cart));
  // Too big, then bad text
  alerts.length = 0; answers.push('5000'); await page.click('#cart .row.disc button:has-text("Edit")');
  check('discount bigger than total refused', alerts.some((a) => /more than the total/.test(a)) && /Sell · KES 324/.test(await page.locator('#cart').innerText()));
  // Remove and put back
  await page.click('#cart .row.disc button:has-text("✕")');
  check('discount removed', /Sell · KES 360/.test(await page.locator('#cart').innerText()));
  answers.push('10%'); await page.click('button:has-text("Give a discount")');

  // Sell: saved as a Discount line, receipt shows it, profit counts it
  await page.click('.sellbtn'); await page.waitForTimeout(500);
  const rc = await page.locator('#rcpt').innerText();
  check('receipt shows the discount and the new total', /Discount 10%\s*−KES 36/.test(rc) && /KES 324/.test(rc), rc.replace(/\s+/g, ' ').slice(0, 220));
  const s = await page.evaluate(() => { const x = S.sales[0]; return { total: x.total, items: x.sale_items.map((i) => [i.name, i.qty, i.unit_price, i.product_id]) }; });
  check('sale total and Discount line saved', s.total == 324 && s.items.some((i) => i[0] == 'Discount 10%' && i[1] == 1 && i[2] == -36 && i[3] == null), JSON.stringify(s));
  await page.evaluate(() => closeEdit());
  check('cart empty and discount cleared after sale', await page.evaluate(() => !Object.keys(S.cart).length && !S.disc));
  check('discount not a best seller', await page.evaluate(() => !/Discount/.test(JSON.stringify(topSellers()))));

  // Staff without the permission: no discount button
  await page.evaluate(() => { S.role = 'staff'; S.perms = { credit: true, void: true, expenses: true, discount: false }; });
  await sugar.click();
  check('staff without permission cannot give a discount', await page.locator('button:has-text("Give a discount")').count() === 0);
  check('no JavaScript errors', errs.length === 0, errs.join(' | '));
  console.log(R.join('\n')); await b.close(); if (R.some((l) => l.startsWith('FAIL'))) process.exitCode = 1;
})().catch((e) => { console.log(R.join('\n')); console.log('CRASH', e.message.split('\n')[0]); process.exit(1); });
