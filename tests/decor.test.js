// Browser test: "Home décor / flowers / bedding" shop type: offered at sign-up, own units, starter list of common items.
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
  check('decor is a shop type', await page.evaluate(() => TYPES.some(([v, l]) => v == 'decor' && /décor/.test(l))));
  await page.evaluate(() => { S.shop.type = 'decor'; });
  const c = await page.evaluate(() => cfg());
  check('decor shows categories and size/colour', c.cat === 1 && c.var === 1 && c.exp === 0 && /Colour/.test(c.varph));
  check('decor units include set and pair', ['pc', 'set', 'pair', 'm'].every((u) => c.units.includes(u)), c.units.join(','));
  await page.evaluate(() => quickAdd('pick')); await page.waitForSelector('#qa');
  const txt = await page.locator('#qa').innerText();
  check('quick add lists décor items', ['Flowers in vase', 'Potted artificial plant', 'Cushion', 'Duvet', 'Blanket'].every((n) => txt.includes(n)), txt.slice(0, 80));
  check('no JavaScript errors', errs.length === 0, errs.join(' | '));
  console.log(R.join('\n')); await b.close(); if (R.some((l) => l.startsWith('FAIL'))) process.exitCode = 1;
})().catch((e) => { console.log(R.join('\n')); console.log('CRASH', e.message.split('\n')[0]); process.exit(1); });
