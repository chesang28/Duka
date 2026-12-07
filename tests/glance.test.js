// Browser test: the "at a glance" features in the demo shop and the simpler sign-in page.
// Run all tests with: npm test
const BASE = process.env.BASE_URL || 'http://127.0.0.1:8765/';
const { chromium } = require('playwright');
const R = []; const check = (n, ok, x = '') => R.push(`${ok ? 'PASS' : 'FAIL'}  ${n}${x ? '  (' + x + ')' : ''}`);
(async () => {
  const b = await chromium.launch(); const page = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = [];
  page.on('pageerror', (e) => errs.push(e.message)); const answers = []; page.on('dialog', (d) => d.accept(d.type() === 'prompt' ? (answers.shift() ?? '') : undefined));
  await page.route('**/*supabase.co/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
  await page.goto(BASE); await page.waitForSelector('#em');

  // Sign-in page: preview, one form, the rest folded
  check('sign-in shows the live preview', await page.locator('.pv .ring').count() === 1);
  check('features and prices are folded', await page.locator('details.more-info').evaluate((d) => !d.open));
  const before = await page.locator('#pvs').innerText(); await page.waitForTimeout(2000);
  check('preview numbers move', (await page.locator('#pvs').innerText()) !== before);

  // Demo Today
  await page.click('button:has-text("Try a demo shop")'); await page.waitForSelector('nav');
  await page.click('nav button:has-text("Today")'); await page.waitForTimeout(1200);
  const m = await page.locator('main').innerText();
  check('big number with comparison', /Sales today\s*KES [1-9][\d,]*\s*[▲▼=] \d+% vs last/.test(m), (m.match(/Sales today[^\n]*\n[^\n]*\n[^\n]*/) || [])[0]);
  check('best seller shown', /Best seller today/.test(m));
  check('this month card with missing stock', /This month Duka kept track of\s*KES [1-9]/.test(m) && /missing stock found/.test(m) && /KES 630/.test(m));
  check('Sales today appears once', await page.locator('text=Sales today').count() === 1);

  // Daily goal below today's sales → reached, confetti once
  answers.push('1000'); await page.click('.mhr'); await page.waitForTimeout(400);
  check('goal reached message', /Goal of KES 1,000 reached/.test(await page.locator('main').innerText()));
  check('confetti shown', await page.locator('.confetti').count() === 1);
  await page.waitForTimeout(3000); await page.evaluate(() => render()); await page.waitForTimeout(400);
  check('confetti only once a day', await page.locator('.confetti').count() === 0);
  answers.push('999999'); await page.click('.mhr'); await page.waitForTimeout(300);
  check('goal not yet reached shows what is left', /more to reach KES 999,999/.test(await page.locator('main').innerText()));

  // Product pictures
  await page.click('nav button:has-text("Sell")');
  check('products have pictures', (await page.locator('#pl .row', { hasText: 'Bread' }).locator('.pe').innerText()) === '🍞');
  check('no JavaScript errors', errs.length === 0, errs.join(' | '));
  console.log(R.join('\n')); await b.close(); if (R.some((l) => l.startsWith('FAIL'))) process.exitCode = 1;
})().catch((e) => { console.log(R.join('\n')); console.log('CRASH', e.message.split('\n')[0]); process.exit(1); });
