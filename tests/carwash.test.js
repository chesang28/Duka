// Browser test: car washes. Washes are services with no stock, each wash records the number plate and who did it,
// and the workers page adds up each washer's commission.
// Run all tests with: npm test
const BASE = process.env.BASE_URL || 'http://127.0.0.1:8765/';
const { chromium } = require('playwright');
const R = []; const check = (n, ok, x = '') => R.push(`${ok ? 'PASS' : 'FAIL'}  ${n}${x ? '  (' + x + ')' : ''}`);
(async () => {
  const b = await chromium.launch(); const page = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = [];
  page.on('pageerror', (e) => errs.push(e.message)); page.on('dialog', (d) => d.accept(d.type() == 'prompt' ? '' : undefined));
  await page.route('**/*supabase.co/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
  await page.goto(BASE + 'index.html?demo=carwash'); await page.waitForSelector('nav button[onclick^="go("]');
  const d = await page.evaluate(() => ({ name: S.shop.name, type: S.shop.type, svc: S.products.filter((p) => p.is_service).length, workers: (S.workers || []).length }));
  check('car wash demo: washes and 3 washers', d.name == 'Sparkle Car Wash' && d.type == 'carwash' && d.svc >= 10 && d.workers == 3, JSON.stringify(d));
  await page.evaluate(() => go('sell')); await page.waitForTimeout(200);
  const tile = await page.locator('#pl .pt', { hasText: 'Car wash' }).first().innerText();
  check('service tile says "service", no stock count', /service/.test(tile) && !/left/.test(tile), tile.replace(/\n/g, ' '));
  check('services never show as running low', await page.evaluate(() => !S.products.some((p) => p.is_service && isLow(p))));
  // Wash 2 saloons, done by Otieno
  const r = await page.evaluate(() => { const p = S.products.find((x) => x.name == 'Car wash' && x.variant == 'Saloon'), w = S.workers.find((x) => x.name == 'Otieno'); S.cart = { [p.id]: 2 }; S.method = 'cash'; cartChanged(); return { pid: p.id, wid: w.id }; });
  check('cart offers "Done by" with the washers and a plate box', (await page.locator('#wpick option').count()) == 4 && (await page.locator('#plate').count()) == 1);
  await page.selectOption('#wpick', r.wid); await page.fill('#plate', 'kda 123a');
  check('no "not enough stock" for services', !(await page.locator('#cart').innerText()).includes('in stock'));
  await page.click('.sellbtn'); await page.waitForTimeout(600);
  const saved = await page.evaluate((r) => { const s = S.sales[0], it = (s.sale_items || []).find((i) => i.product_id == r.pid), p = S.products.find((x) => x.id == r.pid); return { worker: it && it.worker_id == r.wid, stock: p.stock_qty, plate: s.vehicle }; }, r);
  check('wash records the washer and plate; no stock change', saved.worker && saved.stock == 0 && saved.plate == 'KDA 123A', JSON.stringify(saved));
  check('receipt shows the number plate', /Vehicle[\s\S]*KDA 123A/.test(await page.locator('.rc').innerText()));
  await page.evaluate(() => closeEdit());
  // Workers page: Brian's commission includes today's 2 × 200 at 40%
  await page.evaluate(() => { go('more'); }); await page.waitForTimeout(200);
  await page.click('.tile:has-text("Workers and pay")'); await page.waitForTimeout(400);
  const wp = await page.locator('main').innerText();
  const brian = await page.evaluate(() => { const w = S.workers.find((x) => x.name == 'Otieno'); return (S.wEarn.find((e) => e.worker_id == w.id) || {}).commission; });
  check('workers page lists pay per worker for today', /To pay for today/.test(wp) && /Otieno/.test(wp) && +brian >= 240, 'Otieno ' + brian);
  await page.click('.chips button:has-text("This month")'); await page.waitForTimeout(300);
  check('switch to this month', await page.evaluate(() => S.wPer == 'month' && S.wEarn.length == 3));
  // Add a worker
  await page.click('button:has-text("+ Add worker")'); await page.fill('#wn', 'Wanjiru'); await page.fill('#wc', '50');
  await page.click('.sheet button:has-text("Save")'); await page.waitForTimeout(400);
  check('owner adds a worker with commission', await page.evaluate(() => S.workers.some((w) => w.name == 'Wanjiru' && +w.commission_pct == 50)));
  // New products in a services shop are services by default; the tick can be changed
  await page.evaluate(() => { closeEdit(); go('stock'); productForm(); }); await page.waitForTimeout(150);
  check('add product: "This is a service" ticked in a car wash', await page.isChecked('#psv'));
  await page.fill('#pn', 'Headlight polish'); await page.fill('#ps', '1000'); await page.click('.sheet button:has-text("Save product")'); await page.waitForTimeout(400);
  check('new service saved without stock', await page.evaluate(() => { const p = S.products.find((x) => x.name == 'Headlight polish'); return p && p.is_service && +p.stock_qty == 0; }));
  // Products sold in a salon keep their stock
  const oil = await page.evaluate(() => { const p = S.products.find((x) => x.name == 'Air freshener'); return { s: +p.stock_qty, svc: !!p.is_service }; });
  check('products at a car wash still have stock', !oil.svc && oil.s > 0, JSON.stringify(oil));
  // A general shop: tick is off by default
  check('general shops add products, not services, by default', await page.evaluate(() => { S.shop.type = 'general'; closeEdit(); productForm(); const c = document.getElementById('psv').checked; closeEdit(); S.shop.type = 'carwash'; return !c; }));
  check('no JavaScript errors', errs.length === 0, errs.join(' | '));
  console.log(R.join('\n')); await b.close(); process.exit(R.some((r) => r.startsWith('FAIL')) ? 1 : 0);
})();
