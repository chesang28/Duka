// Browser test: product photos. Pictures are shrunk on the phone, shown instead of the emoji, and the edit sheet
// offers Add / Change / Remove to people allowed to edit stock. Uploading is checked against the real database separately.
// Run all tests with: npm test
const BASE = process.env.BASE_URL || 'http://127.0.0.1:8765/';
const { chromium } = require('playwright');
const R = []; const check = (n, ok, x = '') => R.push(`${ok ? 'PASS' : 'FAIL'}  ${n}${x ? '  (' + x + ')' : ''}`);
(async () => {
  const b = await chromium.launch(); const page = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = [], alerts = [];
  page.on('pageerror', (e) => errs.push(e.message)); page.on('dialog', (d) => { alerts.push(d.message()); d.accept(); });
  await page.route('**/*supabase.co/**', (r) => r.fulfill({ status: 200, contentType: 'image/png', body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64') }));
  await page.goto(BASE + 'index.html?demo=boutique'); await page.waitForSelector('nav button[onclick^="go("]');
  // A big 3000x2000 picture becomes a small JPEG
  const sh = await page.evaluate(async () => { const c = document.createElement('canvas'); c.width = 3000; c.height = 2000; const x = c.getContext('2d');
    for (let i = 0; i < 400; i++) { x.fillStyle = `hsl(${i * 7},70%,50%)`; x.fillRect(Math.random() * 3000, Math.random() * 2000, 300, 200); }
    const big = await new Promise((r) => c.toBlob(r, 'image/png')); const small = await shrinkPhoto(new File([big], 'p.png', { type: 'image/png' }));
    const img = await createImageBitmap(small); return { big: big.size, small: small.size, type: small.type, w: img.width, h: img.height }; });
  check('photo is shrunk to 640 px JPEG under 120 KB', sh.type == 'image/jpeg' && sh.w == 640 && sh.h == 427 && sh.small <= 120000, JSON.stringify(sh));
  // A product with a photo shows the picture in the sell list
  await page.evaluate(() => { S.products[0].photo = S.shop.id.padEnd(36, '0').slice(0, 36) + '/abcdefgh12345678.jpg'; go('sell'); }); await page.waitForTimeout(300);
  const src = await page.locator('#pl .pt').first().locator('img.pph').getAttribute('src').catch(() => '');
  check('sell tile shows the product photo', /\/storage\/v1\/object\/public\/product-photos\//.test(src || ''), src);
  check('products without a photo keep their picture', (await page.locator('#pl .pt').nth(1).locator('img.pph').count()) == 0);
  // Edit sheet: owner sees Change / Remove; staff without stock permission see no buttons
  await page.evaluate(() => editProduct(S.products[0].id)); await page.waitForTimeout(150);
  check('owner: Change photo and Remove', (await page.locator('.sheet button:has-text("Change photo")').count()) == 1 && (await page.locator('.sheet button:has-text("Remove")').count()) >= 1);
  await page.evaluate(() => { closeEdit(); S.role = 'staff'; S.perms = { stock: false }; });
  check('staff without stock permission cannot change photos', await page.evaluate(() => !canPhoto() && !/pickPhoto/.test(photoRow(S.products[0]))));
  await page.evaluate(() => { S.role = 'owner'; S.perms = null; closeEdit(); editProduct(S.products[1].id); });
  await page.click('.sheet button:has-text("Add photo")'); await page.waitForTimeout(150);
  check('demo explains photos need a real shop', alerts.some((a) => /own shop/.test(a)));
  check('no JavaScript errors', errs.length === 0, errs.join(' | '));
  console.log(R.join('\n')); await b.close(); process.exit(R.some((r) => r.startsWith('FAIL')) ? 1 : 0);
})();
