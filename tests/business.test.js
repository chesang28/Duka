// Browser test: plan-ending card, low-stock card, demo per shop type, admin activity and demo picker, loyalty points.
// Run all tests with: npm test
const BASE = process.env.BASE_URL || 'http://127.0.0.1:8765/';
const { chromium } = require('playwright');
const R = []; const check = (n, ok, x = '') => R.push(`${ok ? 'PASS' : 'FAIL'}  ${n}${x ? '  (' + x + ')' : ''}`);
(async () => {
  const b = await chromium.launch(); const errs = [];
  const open = async (q = '') => { const page = await b.newPage({ viewport: { width: 390, height: 844 } }); page.on('pageerror', (e) => errs.push(e.message)); page.on('dialog', (d) => d.accept(d.type() == 'prompt' ? '' : undefined));
    await page.route('**/*supabase.co/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
    await page.goto(BASE + 'index.html' + q); await page.waitForSelector('nav button[onclick^="go("]'); await page.waitForTimeout(200); return page; };

  // Demo per shop type
  for (const [t, name] of [['boutique', 'Classic Fashion Boutique'], ['pharmacy', 'Afya Bora Chemist'], ['cosmetics', 'Glow Beauty Shop']]) {
    const p = await open('?demo=' + t);
    const r = await p.evaluate(() => ({ name: S.shop.name, type: S.shop.type, n: S.products.length, cats: S.products.filter((x) => x.category).length, sales: (S.rep || {}).sales_count }));
    check(`demo ${t}: own name, products with categories, sales`, r.name == name && r.type == t && r.n >= 15 && r.cats == r.n && r.sales > 0, JSON.stringify(r));
    await p.close();
  }
  const page = await open('?demo=general');
  check('demo switcher lists every shop type', (await page.locator('#dtyp option').count()) == 8);

  // Plan-ending card: owner, 5 days left
  await page.evaluate(() => { S.shop.plan = 'trial'; S.shop.paid_until = new Date(Date.now() + 5 * 864e5).toISOString().slice(0, 10); go('today'); });
  await page.waitForTimeout(300);
  const pe = await page.locator('.planend').innerText().catch(() => '');
  check('plan-ending card shows days left, what Duka keeps and Choose a plan', /free trial ends in 5 days/.test(pe) && /products/.test(pe) && /Choose a plan/.test(pe), pe.replace(/\n/g, ' ').slice(0, 120));
  await page.evaluate(() => { S.shop.paid_until = new Date(Date.now() + 20 * 864e5).toISOString().slice(0, 10); render(); });
  check('no plan-ending card with 20 days left', (await page.locator('.planend').count()) == 0);
  await page.evaluate(() => { S.role = 'staff'; S.shop.paid_until = new Date(Date.now() + 2 * 864e5).toISOString().slice(0, 10); render(); });
  check('staff never see the plan-ending card', (await page.locator('.planend').count()) == 0);
  await page.evaluate(() => { S.role = 'owner'; S.shop.paid_until = '2099-12-31'; render(); });

  // Low-stock card
  const low = await page.locator('.lowc').innerText().catch(() => '');
  check('home shows running-low card with the items', /running low/.test(low) && /Salt|Toothpaste/.test(low), low.replace(/\n/g, ' '));
  await page.click('.lowc button:has-text("Make an order list")'); await page.waitForSelector('#olt');
  check('order list opens from the home card', /please bring/.test(await page.inputValue('#olt')));
  await page.evaluate(() => closeEdit());

  // Admin: weekly activity line and demo picker render
  const adm = await page.evaluate(() => { S.act = { x1: { shop_id: 'x1', sales_7d: 13, amount_7d: 6680, days_active_7d: 4, staff_sales_7d: 13, staff_last_sale: new Date().toISOString(), customers: 2, owed: 500, voided_week: 4, voided_week_amount: 1300, week_days: 6, week_start: '2026-12-28' } };
    return { line: actLine({ id: 'x1' }), picker: demoPicker() }; });
  check('admin card shows this week: sales, days, staff, owed', /13 sale\(s\)/.test(adm.line) && /4 of 6 day\(s\)/.test(adm.line) && /13 by staff/.test(adm.line) && /class="aact7 good"/.test(adm.line) && /4 cancelled sale\(s\) worth KES 1,300/.test(adm.line) && /from 28 Dec/.test(adm.line), adm.line.replace(/<[^>]+>/g, ''));
  check('admin demo picker links every type', ['general', 'boutique', 'pharmacy', 'agrovet', 'hardware', 'decor', 'cosmetics'].every((t) => adm.picker.includes('?demo=' + t)));

  // Loyalty points: turn on, sell to a customer, points earned, use them
  await page.evaluate(() => loyaltyForm()); await page.check('#lyo'); await page.fill('#lyp', '100'); await page.fill('#lyw', '1');
  await page.click('.sheet button:has-text("Save")'); await page.waitForTimeout(300);
  check('owner turns loyalty points on', await page.evaluate(() => loyaltyOn() && S.shop.loyalty.per == 100));
  await page.evaluate(() => go('sell')); await page.waitForTimeout(200);
  const cid = await page.evaluate(() => { const c = activeCustomers()[0]; return c.customer_id; });
  const p0 = await page.evaluate((c) => ptsOf(c), cid);
  await page.evaluate(() => { const p = S.products.find((x) => +x.sell_price >= 100) || S.products[0]; S.cart = { [p.id]: Math.ceil(600 / +p.sell_price) }; S.method = 'cash'; cartChanged(); });
  check('cash sale offers a customer for points', (await page.locator('select:has(option:text("⭐ Customer for points (optional)"))').count()) == 1);
  await page.evaluate((c) => { S.cust = c; cartChanged(); }, cid);
  const tot = await page.evaluate(() => total());
  await page.click('.sellbtn'); await page.waitForTimeout(600);
  const p1 = await page.evaluate((c) => ptsOf(c), cid);
  const rc = await page.locator('.rc').innerText().catch(() => '');
  check('customer earns points on a cash sale; receipt shows the balance', [Math.floor(tot / 100), Math.floor(tot / 100) + 1].includes(p1 - p0) && /Points balance/.test(rc), `${p0} → ${p1}, sale ${tot}`);
  await page.evaluate(() => closeEdit());
  await page.evaluate((c) => { const p = S.products.find((x) => +x.sell_price >= 50) || S.products[0]; S.cart = { [p.id]: 2 }; S.method = 'cash'; S.cust = c; cartChanged(); }, cid);
  await page.click('button:has-text("Use points")'); await page.waitForTimeout(150);
  const used = await page.evaluate(() => ({ n: S.ptsUse, a: ptsAmt(), t: total(), sub: subtotal() }));
  check('Use points takes money off the total', used.n > 0 && used.a > 0 && Math.abs(used.t - (used.sub - used.a)) < 0.01, JSON.stringify(used));
  await page.click('.sellbtn'); await page.waitForTimeout(600);
  const items = await page.evaluate(() => (S.sales[0].sale_items || []).map((i) => i.name).join(','));
  const p2 = await page.evaluate((c) => ptsOf(c), cid);
  check('points line saved on the sale and balance goes down', /Points \(\d+\)/.test(items) && p2 < p1, `${items} · ${p1} → ${p2}`);

  check('no JavaScript errors', errs.length === 0, errs.join(' | '));
  console.log(R.join('\n')); await b.close(); process.exit(R.some((r) => r.startsWith('FAIL')) ? 1 : 0);
})();
