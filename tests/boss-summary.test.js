// Browser test: staff send the closing summary straight to the boss's WhatsApp.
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
  await page.evaluate(() => { window.__open = []; window.open = (u) => { window.__open.push(u); return null; }; });

  // Owner sets the boss number in Shop details
  await page.evaluate(() => shopForm()); await page.fill('#sfb', '0722 111 222');
  await page.click('.sheet button:has-text("Save")'); await page.waitForTimeout(200);
  check('owner saves boss WhatsApp as 2547…', await page.evaluate(() => S.shop.boss_whatsapp) === '254722111222');
  await page.evaluate(() => shopForm()); await page.fill('#sfb', '12345');
  let alerted = ''; page.once('dialog', (d) => { alerted = d.message(); });
  await page.click('.sheet button:has-text("Save")'); await page.waitForTimeout(200);
  check('a wrong number is refused', /WhatsApp number/.test(alerted) && await page.evaluate(() => S.shop.boss_whatsapp) === '254722111222', alerted);
  await page.evaluate(() => closeEdit());

  // Owner's button still lets them pick who gets it
  await page.evaluate(() => { go('today'); }); await page.waitForTimeout(300);
  await page.evaluate(() => shareSummary());
  check('owner: WhatsApp opens without a fixed number', await page.evaluate(() => window.__open.pop().startsWith('https://wa.me/?text=')));

  // Staff: button says "Send to boss" and goes to that number
  await page.evaluate(() => { S.role = 'staff'; S.perms = null; S.email = '254711000111@phone.duka.invalid'; S.products[0].created_at = new Date().toISOString(); S.products[0].buy_price = 0; render(); });
  check('staff see "Send to boss"', await page.locator('.qa button:has-text("Send to boss")').count() === 1);
  await page.click('.qa button:has-text("Send to boss")');
  const u = await page.evaluate(() => window.__open.pop()); const txt = decodeURIComponent(u.split('?text=')[1] || '');
  check('staff summary goes to the boss number', u.startsWith('https://wa.me/254722111222?text='), u.slice(0, 40));
  check('summary has sales, new products and sender', /Sales:/.test(txt) && /New products today: \d+ \(\d+ need a buying price\)/.test(txt) && /Sent by 0711000111/.test(txt), txt.replace(/\n/g, ' | ').slice(0, 160));
  check('staff summary has no profit', !/profit/i.test(txt));

  // After a cash count, staff are offered to send it
  await page.evaluate(() => cashCount()); await page.waitForSelector('#ccc');
  await page.fill('#ccc', '1000'); await page.click('.sheet button:has-text("Save count")');
  await page.waitForSelector('text=Send the closing summary to the boss?', { timeout: 3000 }).catch(() => {});
  check('after counting cash, staff asked to send to boss', await page.locator('text=Send the closing summary to the boss?').count() === 1);
  await page.click('.sheet button:has-text("Send on WhatsApp")');
  check('tapping it opens WhatsApp to the boss', (await page.evaluate(() => window.__open.pop() || '')).startsWith('https://wa.me/254722111222'));

  // No boss number and no shop mobile: staff get the normal picker
  await page.evaluate(() => { S.shop.boss_whatsapp = null; S.shop.phone = null; render(); });
  check('no number set: normal "Send today\'s summary"', await page.locator(".qa button:has-text(\"Send today's summary\")").count() === 1);

  // Simple mode: staff still see the cash count
  await page.evaluate(async () => { await setMode('simple'); S.role = 'staff'; go('today'); }); await page.waitForTimeout(300);
  check('simple mode: staff can count the cash', await page.locator('button:has-text("Count the cash")').count() > 0);

  check('no JavaScript errors', errs.length === 0, errs.join(' | '));
  console.log(R.join('\n')); await b.close(); process.exit(R.some((r) => r.startsWith('FAIL')) ? 1 : 0);
})();
