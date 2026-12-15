// Browser test: sign up and log in with a phone number (no email), and forgotten passwords for phone accounts.
// Supabase is faked: we only check what the app sends.
// Run all tests with: npm test
const BASE = process.env.BASE_URL || 'http://127.0.0.1:8765/';
const { chromium } = require('playwright');
const R = []; const check = (n, ok, x = '') => R.push(`${ok ? 'PASS' : 'FAIL'}  ${n}${x ? '  (' + x + ')' : ''}`);
(async () => {
  const b = await chromium.launch(); const page = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = [], alerts = [], calls = [];
  page.on('pageerror', (e) => errs.push(e.message)); page.on('dialog', (d) => { alerts.push(d.message()); d.accept(); });
  await page.route('**/*supabase.co/**', (r) => {
    const u = r.request().url(), body = r.request().postData();
    if (/functions\/v1\/phone-auth/.test(u)) { calls.push(['fn', JSON.parse(body)]);
      const j = JSON.parse(body); const exists = j.phone.includes('799');
      return r.fulfill({ status: exists ? 409 : 200, contentType: 'application/json', body: JSON.stringify(exists ? { error: 'This phone number already has an account. Tap Log in.', code: 'exists' } : { ok: true }) }); }
    if (/auth\/v1\/token/.test(u)) { calls.push(['token', JSON.parse(body)]);
      return r.fulfill({ status: 400, contentType: 'application/json', body: JSON.stringify({ error: 'invalid_grant', error_description: 'Invalid login credentials' }) }); }
    if (/rpc\/join_shop/.test(u)) { calls.push(['join', JSON.parse(body)]); const ok = JSON.parse(body).p_code == '123456';
      return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(ok ? { shop: 'Mama Shop' } : { error: 'Wrong join code. Check it with the shop owner.' }) }); }
    if (/auth\/v1\/signup/.test(u)) { calls.push(['signup', JSON.parse(body)]); return r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }); }
    return r.fulfill({ status: 200, contentType: 'application/json', body: '[]' });
  });
  await page.goto(BASE); await page.waitForSelector('#em');
  check('one box for phone or email', (await page.getAttribute('#em', 'placeholder')) === 'Phone number or email');

  // Create account with a phone number: function creates it, then the app logs in with the phone login
  await page.fill('#em', '0712 345 678'); await page.fill('#pw', 'secret123'); await page.click('button:has-text("Create account")'); await page.waitForTimeout(500);
  const fn = calls.find((c) => c[0] == 'fn'), tok = calls.find((c) => c[0] == 'token');
  check('phone sign-up goes to phone-auth', fn && fn[1].action == 'signup' && fn[1].password == 'secret123', JSON.stringify(fn && fn[1]));
  check('then logs in with the phone login', tok && tok[1].email == '254712345678@phone.duka.invalid', JSON.stringify(tok && tok[1]));
  check('no email sign-up for a phone number', !calls.some((c) => c[0] == 'signup'));

  // Log in with +254 format
  calls.length = 0; await page.fill('#em', '+254 712 345 678'); await page.click('button:has-text("Log in")'); await page.waitForTimeout(400);
  check('+254 number logs in with the same login', calls[0] && calls[0][0] == 'token' && calls[0][1].email == '254712345678@phone.duka.invalid');

  // Number already registered
  alerts.length = 0; calls.length = 0; await page.fill('#em', '0799000000'); await page.click('button:has-text("Create account")'); await page.waitForTimeout(400);
  check('existing number told to log in', alerts.some((a) => /already has an account/.test(a)) && !calls.some((c) => c[0] == 'token'));

  // Email still works the old way
  calls.length = 0; await page.fill('#em', 'Owner@Shop.co.ke'); await page.click('button:has-text("Create account")'); await page.waitForTimeout(400);
  check('email sign-up unchanged', calls[0] && calls[0][0] == 'signup' && calls[0][1].email == 'owner@shop.co.ke');

  // Bad input and short password
  alerts.length = 0; await page.fill('#em', 'mama'); await page.click('button:has-text("Log in")'); await page.waitForTimeout(200);
  check('bad login text explained', alerts.some((a) => /phone number/.test(a)));
  alerts.length = 0; await page.fill('#em', '0712345678'); await page.fill('#pw', 'short'); await page.click('button:has-text("Create account")'); await page.waitForTimeout(200);
  check('short password refused before calling', alerts.some((a) => /8 or more/.test(a)));

  // Forgot password for a phone account opens WhatsApp to support
  await page.evaluate(() => { window.open = (u) => { window.__opened = u; }; });
  await page.fill('#em', '0712345678'); await page.click('text=Forgot password?'); await page.waitForTimeout(200);
  check('forgot password opens recovery form', await page.locator('#rcc').count() === 1 && await page.locator('#rcp').count() === 1);
  check('recovery form keeps the phone number', (await page.inputValue('#rcl')) === '0712345678');
  const wa = await page.locator('.modal a[href*="wa.me"]').first().getAttribute('href').catch(() => '');
  check('lost code falls back to WhatsApp', /wa\.me\/.*0712345678/.test(decodeURIComponent(wa || '')), (wa || '').slice(0, 60));
  await page.evaluate(() => closeEdit());

  // Phone staff join a shop with the owner's code (they never join automatically)
  await page.evaluate(() => { S.email = '254712345678@phone.duka.invalid'; window.boot = () => { window.__booted = true; }; setupView(); });
  check('phone login sees "join code" box', await page.locator('#jc').count() === 1);
  alerts.length = 0; await page.fill('#jc', '111111'); await page.click('button:has-text("Join shop")'); await page.waitForTimeout(300);
  check('wrong join code explained', alerts.some((a) => /Wrong join code/.test(a)));
  alerts.length = 0; await page.fill('#jc', '123456'); await page.click('button:has-text("Join shop")'); await page.waitForTimeout(300);
  check('right join code joins the shop', alerts.some((a) => /Welcome to Mama Shop/.test(a)) && await page.evaluate(() => window.__booted === true));
  await page.evaluate(() => { S.email = 'owner@shop.co.ke'; setupView(); });
  check('email login has no join-code box', await page.locator('#jc').count() === 0);

  // Owner adds staff by phone in the demo: a join code is shown
  await page.reload(); await page.waitForSelector('#em'); await page.click('button:has-text("Try a demo shop")'); await page.waitForSelector('nav');
  await page.click('nav button:has-text("More")'); await page.click('.tile:has-text("Staff")');
  alerts.length = 0; await page.fill('#se', '0722 111 222'); await page.click('button:has-text("Add staff")'); await page.waitForTimeout(400);
  const staff = await page.locator('main').innerText();
  check('owner sees the join code for a phone invite', /0722111222[\s\S]*Join code \d{6}/.test(staff) && alerts.some((a) => /join code: \d{6}/.test(a)));

  // Display helpers
  const d = await page.evaluate(() => [who('254712345678@phone.duka.invalid'), who('a@b.co'), loginId('0112 345678'), toMsisdn('12345')]);
  check('phone logins shown as 07… numbers', d[0] == '0712345678' && d[1] == 'a@b.co' && d[2] == '254112345678@phone.duka.invalid' && d[3] === null, JSON.stringify(d));
  check('no JavaScript errors', errs.length === 0, errs.join(' | '));
  console.log(R.join('\n')); await b.close(); if (R.some((l) => l.startsWith('FAIL'))) process.exitCode = 1;
})().catch((e) => { console.log(R.join('\n')); console.log('CRASH', e.message.split('\n')[0]); process.exit(1); });
