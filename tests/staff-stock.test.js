// Browser test: the "Add and edit stock" staff permission, and the owner's "no buying price" notice.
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
  const tabs = () => page.locator('nav button').allInnerTexts().then((t) => t.join('|'));

  check('stock permission listed, off by default', await page.evaluate(() => PERMS.some(([k]) => k == 'stock') && !PERM_ON.includes('stock')));
  await page.evaluate(() => { S.role = 'staff'; S.perms = null; render(); });
  check('staff without permission: no Stock tab', !/Stock/.test(await tabs()), await tabs());
  await page.evaluate(() => { S.perms = { stock: true }; render(); });
  check('staff with permission: Stock tab', /Stock/.test(await tabs()), await tabs());
  await page.click('nav button:has-text("Stock")');
  check('staff can Quick add and Add one product', await page.locator('button:has-text("Quick add")').count() > 0 && await page.locator('button:has-text("Add one product")').count() === 1);
  check('staff: no Download', await page.locator('button:has-text("Download")').count() === 0);
  await page.click('button:has-text("Add one product")');
  check('staff told buying price can be empty', /empty if unknown/.test(await page.getAttribute('#pb', 'placeholder')));
  await page.evaluate(() => closeEdit());
  await page.evaluate(() => editProduct(S.products[0].id)); await page.waitForTimeout(100);
  check('staff cannot remove products', await page.locator('button:has-text("Remove product")').count() === 0);
  check('staff: stock number locked, told to use + Stock', await page.locator('#eq').isDisabled() && /\+ Stock/.test(await page.locator('.sheet').innerText()));
  check('staff without Change prices: sell price locked', await page.locator('#es').isDisabled());
  check('staff: a set buying price is locked', (+await page.inputValue('#eb') > 0) === await page.locator('#eb').isDisabled());
  await page.evaluate(() => closeEdit());
  check('staff do not see the no-buying-price notice', await page.locator('.nobuy').count() === 0);
  const imp = await page.evaluate(async () => { const p = S.products[0], q0 = +p.stock_qty, s0 = +p.sell_price;
    S.imp = [{ name: p.name, match: p, qty: q0 + 50, sell: s0 + 1, reorder: 7 }];
    const btn = document.createElement('button'); await runImport(btn); const n = S.products.find((x) => x.id == p.id);
    return { qty: +n.stock_qty == q0, sell: +n.sell_price == s0, reorder: +n.low_stock_at == 7 }; });
  check('staff Excel import keeps counts and prices, saves other fields', imp.qty && imp.sell && imp.reorder, JSON.stringify(imp));

  await page.evaluate(() => { S.role = 'owner'; S.perms = null; S.products[0].buy_price = 0; S.products[1].buy_price = 0; render(); });
  check('owner sees how many have no buying price', /2 products have no buying price/.test(await page.locator('.nobuy').innerText().catch(() => '')));
  await page.click('.nobuy button:has-text("Show them")'); await page.waitForTimeout(100);
  check('Show them puts them first', await page.evaluate(() => S.ss == 'nobuy'));
  await page.evaluate(() => { S.products[0].sell_price = 900; S.products[1].sell_price = 50; buyFill(); }); await page.waitForSelector('.bf');
  const ids = await page.locator('.bf').evaluateAll((l) => l.map((i) => i.dataset.id));
  check('fill screen lists items with no buying price, dearest first', ids.length === 2 && await page.evaluate((i) => S.products.find((p) => p.id == i[0]).sell_price == 900, ids));
  await page.locator('.bf').first().fill('600'); await page.click('.sheet button:has-text("Save")'); await page.waitForTimeout(400);
  check('typed buying price saved', await page.evaluate((i) => +S.products.find((p) => p.id == i[0]).buy_price == 600, ids));
  check('price sorts offered', await page.evaluate(() => { S.ss = 'phi'; const a = stockList(); S.ss = 'plo'; const b = stockList(); S.ss = 'name'; return a != b; }));
  check('no JavaScript errors', errs.length === 0, errs.join(' | '));
  console.log(R.join('\n')); await b.close(); if (R.some((l) => l.startsWith('FAIL'))) process.exitCode = 1;
})().catch((e) => { console.log(R.join('\n')); console.log('CRASH', e.message.split('\n')[0]); process.exit(1); });
