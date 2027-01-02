// Browser test: cancel alerts. The owner's Today lists today's cancelled sales, More has Cancel alerts, and the
// offline code shows a notification for a push message. Sending real pushes is checked against the server separately.
// Run all tests with: npm test
const BASE = process.env.BASE_URL || 'http://127.0.0.1:8765/';
const { chromium } = require('playwright');
const R = []; const check = (n, ok, x = '') => R.push(`${ok ? 'PASS' : 'FAIL'}  ${n}${x ? '  (' + x + ')' : ''}`);
(async () => {
  const b = await chromium.launch(); const page = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = [];
  page.on('pageerror', (e) => errs.push(e.message)); page.on('dialog', (d) => d.accept());
  await page.route('**/*supabase.co/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
  await page.goto(BASE + 'index.html?demo=general'); await page.waitForSelector('nav button[onclick^="go("]');
  check('no cancelled card when nothing was cancelled today', await page.evaluate(() => { S.sales.forEach((s) => (s.voided = false)); go('today'); return !document.querySelector('.vcard'); }));
  await page.evaluate(() => { const t = S.sales.filter((s) => nbDate(s.created_at) == today()); t[0].voided = true; t[1].voided = true; render(); });
  const v = await page.locator('.vcard').innerText().catch(() => '');
  check('owner Today shows cancelled sales with a link to alerts', /2 sale\(s\) cancelled today/.test(v) && /Alert me/.test(v), v.replace(/\n/g, ' '));
  check('staff do not see the cancelled card', await page.evaluate(() => { S.role = 'staff'; render(); const x = !document.querySelector('.vcard'); S.role = 'owner'; render(); return x; }));
  await page.evaluate(() => go('more')); await page.click('.tile:has-text("Cancel alerts")'); await page.waitForTimeout(300);
  check('Cancel alerts explains it needs a real shop in the demo', /own shop/.test(await page.locator('.sheet').innerText()));
  // The offline code turns a push message into a notification
  const sw = require('fs').readFileSync(require('path').join(__dirname, '..', 'sw.js'), 'utf8');
  const shown = await page.evaluate((code) => { const L = {}, out = []; const self = { addEventListener: (k, f) => (L[k] = f), registration: { showNotification: (t, o) => { out.push([t, o.body, o.data.url]); return Promise.resolve(); } }, location: { origin: 'https://dukaapp.co.ke' }, clients: {} };
    new Function('self', 'caches', 'fetch', code)(self, {}, () => Promise.reject());
    L.push({ data: { json: () => ({ title: '⚠ Sale cancelled · Nakim', body: '0712 cancelled KES 1,500', url: '/?tab=today' }) }, waitUntil: () => {} });
    return out; }, sw);
  check('a push message becomes a notification that opens Today', shown.length == 1 && shown[0][0] == '⚠ Sale cancelled · Nakim' && shown[0][2] == '/?tab=today', JSON.stringify(shown));
  check('no JavaScript errors', errs.length === 0, errs.join(' | '));
  console.log(R.join('\n')); await b.close(); process.exit(R.some((r) => r.startsWith('FAIL')) ? 1 : 0);
})();
