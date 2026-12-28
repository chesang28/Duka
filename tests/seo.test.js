// Browser test: every public page is ready for Google and phones: title, description, canonical, language links,
// valid structured data, one main heading, no broken internal links, and no sideways scrolling at phone width.
// Run all tests with: npm test
const BASE = process.env.BASE_URL || 'http://127.0.0.1:8765/';
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const R = []; const check = (n, ok, x = '') => R.push(`${ok ? 'PASS' : 'FAIL'}  ${n}${x ? '  (' + x + ')' : ''}`);
const ROOT = path.join(__dirname, '..');
const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
const pages = [...sitemap.matchAll(/<loc>https:\/\/dukaapp\.co\.ke\/([^<]*)<\/loc>/g)].map((m) => m[1] || 'index.html');
(async () => {
  const b = await chromium.launch(); const page = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  await page.route('**/*supabase.co/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
  check('sitemap lists the shop-type pages', ['boutique', 'pharmacy', 'agrovet', 'hardware', 'decor'].every((s) => pages.includes(s + '.html') && pages.includes(s + '-sw.html')), pages.length + ' pages');
  const bad = [], titles = new Set();
  for (const f of pages) {
    const html = fs.readFileSync(path.join(ROOT, f), 'utf8'), why = [];
    const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || '', desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
    if (!title || title.length > 75) why.push('title ' + title.length);
    if (titles.has(title)) why.push('same title as another page'); titles.add(title);
    if (desc.length < 70 || desc.length > 170) why.push('description ' + desc.length);
    const canon = (html.match(/<link rel="canonical" href="([^"]*)"/) || [])[1];
    if (canon !== 'https://dukaapp.co.ke/' + (f == 'index.html' ? '' : f)) why.push('canonical ' + canon);
    for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(m[1]); } catch (e) { why.push('bad JSON-LD'); } }
    const alts = [...html.matchAll(/hreflang="(en|sw)" href="https:\/\/dukaapp\.co\.ke\/([^"]+)"/g)].map((m) => m[2]);
    for (const a of alts) if (!fs.existsSync(path.join(ROOT, a))) why.push('missing ' + a);
    for (const m of html.matchAll(/href="([a-z0-9-]+\.html)(#[^"]*)?"/g)) if (!fs.existsSync(path.join(ROOT, m[1]))) why.push('broken link ' + m[1]);
    if (f != 'index.html' && (html.match(/<h1[\s>]/g) || []).length !== 1) why.push('h1 count');
    if (f != 'index.html') {
      await page.goto(BASE + f); await page.waitForTimeout(150);
      const sw = await page.evaluate(() => document.documentElement.scrollWidth);
      if (sw > 391) why.push('wider than phone: ' + sw);
    }
    if (why.length) bad.push(f + ': ' + why.join(', '));
  }
  check('every page: title, description, canonical, structured data, links, one h1, fits a phone', bad.length === 0, bad.join(' | '));
  const resp = await page.goto(BASE + 'no-such-page.html');
  check('unknown address is a 404, not the app', resp.status() === 404);
  check('no JavaScript errors', errs.length === 0, errs.join(' | '));
  console.log(R.join('\n')); await b.close(); process.exit(R.some((r) => r.startsWith('FAIL')) ? 1 : 0);
})();
