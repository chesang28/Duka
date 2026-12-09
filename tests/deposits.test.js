// Browser test: deposits ("lipa pole pole") in the demo shop: keep aside, pay bit by bit, hand over, cancel with refund.
// Run all tests with: npm test
const BASE = process.env.BASE_URL || 'http://127.0.0.1:8765/';
const { chromium } = require('playwright');
const R = []; const check = (n, ok, x = '') => R.push(`${ok ? 'PASS' : 'FAIL'}  ${n}${x ? '  (' + x + ')' : ''}`);
(async () => {
  const b = await chromium.launch(); const page = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = [], alerts = [];
  page.on('pageerror', (e) => errs.push(e.message)); page.on('dialog', (d) => { alerts.push(d.message()); d.accept(); });
  await page.route('**/*supabase.co/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
  await page.goto(BASE); await page.waitForSelector('#em');
  await page.click('button:has-text("Try a demo shop")'); await page.waitForSelector('nav');
  const money = () => page.evaluate(async () => { const { data } = await sb.rpc('shop_report', { p_from: today(), p_to: today() }); return { cash: +data.cash_sales, mpesa: +data.mpesa_sales, sales: +data.sales_total, debt: +data.new_debt }; });
  const stock = () => page.evaluate(() => +S.products.find((p) => p.name == 'Cooking oil').stock_qty);
  const m0 = await money(), s0 = await stock();

  // Keep aside 2 bottles of cooking oil (2 × 320 = 640) with a 100 deposit
  await page.click('nav button:has-text("Sell")');
  const oil = page.locator('#pl .row', { hasText: 'Cooking oil' }).first(); await oil.click(); await oil.click();
  await page.click('#cart .m button:has-text("Deposit")');
  check('deposit asks for customer and amount', await page.locator('#cart select').count() >= 1 && await page.locator('#dep').count() === 1 && /Keep aside · KES 640/.test(await page.locator('.sellbtn').innerText()), (await page.locator('.sellbtn').innerText()) + ' sel=' + await page.locator('#cart select').count());
  alerts.length = 0; await page.click('.sellbtn'); check('customer needed', alerts.some((a) => /customer/i.test(a)));
  await page.selectOption('#cart select', { index: 2 }); await page.fill('#dep', '100');
  await page.click('.sellbtn'); await page.waitForSelector('.lslip');
  const slip = await page.locator('.lslip').innerText();
  check('slip shows items, paid and balance', /Cooking oil.*×2/.test(slip) && /Paid so far: KES 100/.test(slip) && /Balance: KES 540/.test(slip), slip.replace(/\n/g, ' | '));
  check('items taken out of stock', (await stock()) === s0 - 2);
  let m1 = await money(); check('deposit is money in today, not a sale yet', m1.cash - m0.cash === 100 && m1.sales === m0.sales && m1.debt === m0.debt, JSON.stringify([m0, m1]));
  await page.evaluate(() => closeEdit());

  // Debts → Kept aside: pay the rest by M-Pesa, then hand over
  await page.click('nav button:has-text("Debts")');
  let lay = page.locator('.card.lay').first();
  check('kept-aside card in Debts', /Paid\s*KES 100\s*of KES 640/.test(await lay.innerText()) && /Balance KES 540/.test(await lay.innerText()), (await lay.innerText()).replace(/\n/g,' / '));
  await lay.locator('button:has-text("+ Payment")').click(); await page.selectOption('#lpm', 'mpesa'); await page.click('button:has-text("Save payment")');
  await page.waitForSelector('.lslip'); check('fully paid slip', /Fully paid/.test(await page.locator('.lslip').innerText())); await page.evaluate(() => closeEdit());
  lay = page.locator('.card.lay').first();
  await lay.locator('button:has-text("Hand over")').click(); await page.waitForTimeout(400);
  check('handed over: list empty', await page.locator('.card.lay').count() === 0);
  const m2 = await money();
  check('sale counted at hand over, money not counted twice', m2.sales - m0.sales === 640 && m2.cash - m0.cash === 100 && m2.mpesa - m0.mpesa === 540 && m2.debt === m0.debt, JSON.stringify(m2));
  check('stock stays out after hand over', (await stock()) === s0 - 2);
  const sale = await page.evaluate(() => S.sales.find((s) => s.method == 'deposit'));
  check('collected sale saved', sale && +sale.total === 640 && +sale.paid === 640);

  // Another one, then cancel with a refund
  await page.click('nav button:has-text("Sell")'); await page.locator('#pl .row', { hasText: 'Cooking oil' }).first().click();
  await page.click('#cart .m button:has-text("Deposit")'); await page.selectOption('#cart select', { index: 2 }); await page.fill('#dep', '50');
  await page.click('.sellbtn'); await page.waitForSelector('.lslip'); await page.evaluate(() => closeEdit());
  await page.click('nav button:has-text("Debts")'); await page.locator('.card.lay button:has-text("Cancel")').click();
  await page.click('button:has-text("Give back KES 50")'); await page.waitForTimeout(400);
  const m3 = await money();
  check('cancel with refund: stock back, money back', (await stock()) === s0 - 2 && m3.cash === m2.cash && await page.locator('.card.lay').count() === 0, JSON.stringify(m3));

  // Staff without "void" cannot cancel
  await page.click('nav button:has-text("Sell")'); await page.locator('#pl .row', { hasText: 'Cooking oil' }).first().click();
  await page.click('#cart .m button:has-text("Deposit")'); await page.selectOption('#cart select', { index: 2 }); await page.fill('#dep', '20');
  await page.click('.sellbtn'); await page.waitForSelector('.lslip'); await page.evaluate(() => { closeEdit(); S.role = 'staff'; S.perms = { credit: true, void: false, expenses: true, discount: false }; });
  await page.click('nav button:has-text("Debts")');
  check('staff without void: no Cancel', await page.locator('.card.lay').count() === 1 && await page.locator('.card.lay button:has-text("Cancel")').count() === 0);
  check('no JavaScript errors', errs.length === 0, errs.join(' | '));
  console.log(R.join('\n')); await b.close(); if (R.some((l) => l.startsWith('FAIL'))) process.exitCode = 1;
})().catch((e) => { console.log(R.join('\n')); console.log('CRASH', e.message.split('\n')[0]); process.exit(1); });
