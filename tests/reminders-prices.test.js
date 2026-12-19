// Browser test: weekly debt reminders, the shareable price list, and the admin backup download.
// Run all tests with: npm test
const BASE = process.env.BASE_URL || 'http://127.0.0.1:8765/';
const { chromium } = require('playwright');
const R = []; const check = (n, ok, x = '') => R.push(`${ok ? 'PASS' : 'FAIL'}  ${n}${x ? '  (' + x + ')' : ''}`);
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true });
  const page = await ctx.newPage(); const errs = [];
  await page.clock.install({ time: new Date('2026-12-21T09:00:00+03:00') }); // a Monday
  page.on('pageerror', (e) => errs.push(e.message)); page.on('dialog', (d) => d.accept());
  await page.route('**/*supabase.co/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
  await page.goto(BASE); await page.waitForSelector('#em');
  await page.click('button:has-text("Try a demo shop")'); await page.waitForSelector('nav');
  await page.evaluate(() => { window.__open = []; window.open = (u) => { window.__open.push(u); return null; }; });
  const debtors = await page.evaluate(() => { S.customers.forEach((c, i) => { if (+c.balance > 0 && !c.phone) c.phone = '07120000' + (10 + i); }); return S.customers.filter((c) => +c.balance > 0).length; });

  // Monday: home screen nudges, Debts has the card
  await page.evaluate(() => go('today')); await page.waitForTimeout(200);
  check('Monday: home shows "remind who owes you"', debtors > 0 && await page.locator('.remc', { hasText: "It's Monday" }).count() === 1, `${debtors} debtors`);
  await page.evaluate(() => go('debts')); await page.waitForTimeout(200);
  check('Debts screen has the weekly reminders card', await page.locator('.remc button:has-text("Send reminders")').count() === 1);
  await page.click('.remc button:has-text("Send reminders")');
  check('reminder list shows every debtor', await page.locator('#reml .row').count() === debtors);
  await page.locator('#reml button:has-text("Send")').first().click();
  const u = await page.evaluate(() => window.__open.pop() || ''); const msg = decodeURIComponent(u.split('?text=')[1] || '');
  check('Send opens WhatsApp to that customer with the amount', /^https:\/\/wa\.me\/2547\d{8}\?text=/.test(u) && /balance at .* is KES/.test(msg), msg.slice(0, 80));
  check('the customer is ticked as sent', await page.locator('#reml button:has-text("✓ Sent")').count() === 1);
  await page.evaluate(() => { closeEdit(); render(); });
  check('ticks are kept for the week', /1 reminded this week/.test(await page.locator('.remc').innerText()));
  await page.evaluate(() => { const c = S.customers.find((x) => +x.balance > 0); c.phone = null; remindAll(); });
  check('customer without a phone gets "Add phone"', await page.locator('#reml button:has-text("Add phone")').count() >= 1);
  await page.evaluate(() => closeEdit());

  // Price list
  await page.evaluate(() => { S.products.forEach((p, i) => { p.category = i % 2 ? 'Food' : 'Home'; }); go('stock'); }); await page.waitForTimeout(200);
  await page.click('.tools button:has-text("Share prices")'); await page.waitForSelector('#plt');
  const pl = await page.inputValue('#plt');
  const leak = await page.evaluate((t) => S.products.filter((p) => +p.buy_price > 0 && +p.buy_price != +p.sell_price && t.includes(kes(p.buy_price) + '\n') && !S.products.some((q) => kes(q.sell_price) == kes(p.buy_price))).map((p) => p.name), pl);
  check('price list has shop name and sell prices', pl.startsWith('*Mama Wanjiku Shop*') && /: KES [\d,]+/.test(pl), pl.split('\n').slice(0, 3).join(' | '));
  check('price list never shows buying prices', leak.length === 0, leak.join(', '));
  const cat = await page.evaluate(() => S.products.find((p) => p.category).category);
  await page.selectOption('#plc', cat); const pc = await page.inputValue('#plt');
  const other = await page.evaluate(([c, t]) => S.products.filter((p) => p.category && p.category != c && t.includes(plainText(p.name) + ':')).length, [cat, pc]);
  check('category filter keeps only that category', pc.includes(' · ' + cat) && other === 0, `${cat}, ${other} others`);
  await page.evaluate(() => { S.products[0].stock_qty = 0; S.products[0].category = null; });
  await page.selectOption('#plc', ''); const inS = await page.inputValue('#plt');
  check('"only in stock" leaves out sold-out items', !inS.includes(await page.evaluate(() => plainText(S.products[0].name) + ":")));
  await page.click('.sheet button:has-text("Send on WhatsApp")');
  check('Send on WhatsApp opens with the list', decodeURIComponent((await page.evaluate(() => window.__open.pop() || '')).split('?text=')[1] || '').startsWith('*Mama Wanjiku Shop*'));
  check('letter count shown for Status', /letters:/.test(await page.locator('#plk').innerText()));
  await page.evaluate(() => closeEdit());

  // Admin backup download (server answer stubbed)
  await page.evaluate(() => { sb.rpc = async (f) => f == 'admin_backup' ? { data: { app: 'Duka', taken_at: '2026-12-20T21:17:00Z', tables: { 'public.shops': [{ id: 1 }] }, rows: { 'public.shops': 11, 'public.sales': 16 } }, error: null } : { data: null, error: null }; });
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 5000 }), page.evaluate(() => { const bt = document.createElement('button'); return adminBackup(bt); })]);
  check('admin backup downloads a dated file', dl.suggestedFilename() === 'duka-backup-2026-12-20.json', dl.suggestedFilename());

  check('no JavaScript errors', errs.length === 0, errs.join(' | '));
  console.log(R.join('\n')); await b.close(); process.exit(R.some((r) => r.startsWith('FAIL')) ? 1 : 0);
})();
