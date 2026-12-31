// Browser test: adding a product cannot save it twice (double tap), and adding a name that already exists asks first.
// Run all tests with: npm test
const BASE = process.env.BASE_URL || 'http://127.0.0.1:8765/';
const { chromium } = require('playwright');
const R = []; const check = (n, ok, x = '') => R.push(`${ok ? 'PASS' : 'FAIL'}  ${n}${x ? '  (' + x + ')' : ''}`);
(async () => {
  const b = await chromium.launch(); const page = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = []; let answer = true; const asked = [];
  page.on('pageerror', (e) => errs.push(e.message)); page.on('dialog', (d) => { asked.push(d.message()); d.type() == 'confirm' ? (answer ? d.accept() : d.dismiss()) : d.accept(); });
  await page.route('**/*supabase.co/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
  await page.goto(BASE + 'index.html?demo=boutique'); await page.waitForSelector('nav button[onclick^="go("]');
  await page.evaluate(() => go('stock'));
  const count = (n) => page.evaluate((n) => S.products.filter((p) => p.name == n).length, n);
  // Double tap on Save: one product
  await page.evaluate(() => productForm()); await page.fill('#pn', 'Kids shoes'); await page.fill('#ps', '2000'); await page.fill('#pq', '72');
  await page.evaluate(() => { const b = document.querySelector('.sheet button.p'); b.click(); b.click(); b.click(); }); await page.waitForTimeout(700);
  check('double tap on Save adds the product once', (await count('Kids shoes')) == 1, String(await count('Kids shoes')));
  // Same name again: asked first; Cancel keeps one
  asked.length = 0; answer = false;
  await page.evaluate(() => productForm()); await page.fill('#pn', 'kids shoes '); await page.click('.sheet button:has-text("Save product")'); await page.waitForTimeout(400);
  check('adding an existing name asks first and points to + Stock', asked.some((m) => /already in your stock/.test(m) && /\+ Stock/.test(m)), asked.join(' | ').slice(0, 120));
  check('Cancel keeps a single product', (await count('Kids shoes')) == 1);
  // Different size is fine without asking
  asked.length = 0; await page.evaluate(() => { closeEdit(); productForm(); }); await page.fill('#pn', 'Kids shoes'); await page.fill('#pv', 'Size 30');
  await page.click('.sheet button:has-text("Save product")'); await page.waitForTimeout(400);
  check('same name with a different size is added without a question', !asked.some((m) => /already in your stock/.test(m)) && (await count('Kids shoes')) == 2);
  check('no JavaScript errors', errs.length === 0, errs.join(' | '));
  console.log(R.join('\n')); await b.close(); process.exit(R.some((r) => r.startsWith('FAIL')) ? 1 : 0);
})();
