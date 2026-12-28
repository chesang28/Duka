// Browser test: every product gets a picture that fits it, in every shop type, never the plain 📦 box.
// Run all tests with: npm test
const BASE = process.env.BASE_URL || 'http://127.0.0.1:8765/';
const { chromium } = require('playwright');
const R = []; const check = (n, ok, x = '') => R.push(`${ok ? 'PASS' : 'FAIL'}  ${n}${x ? '  (' + x + ')' : ''}`);
const SAMPLE = {
  general: { 'Cooking oil': '🌻', 'Sweet potatoes': '🍠', 'Toilet paper': '🧻', 'Chair': '💺', 'Indomie': '🍝', 'Ketepa': '🍵', 'Jik': '🧴', 'Dasani': '💧', 'Royco': '🍲', 'Pillow': '🛋️', 'Engine oil': '⛽', 'Watermelon': '🍉' },
  hardware: { 'Cement': '🧱', 'Wood screws': '🔩', 'Mabati': '🏠', 'Crown paint': '🎨', 'PVC pipe': '🚰', 'Padlock': '🔒', 'Electric cable': '🔌', 'Wheelbarrow': '⛏️', 'Binding wire': '⛓️', 'Timber': '🌲' },
  boutique: { 'Adult Underwear': '👙', 'Loafers': '👞', 'Black Suits': '🤵', 'Suitcase': '💼', 'Floral Dress': '👗', 'Hoodie': '🧥', 'Socks-Uncle': '🧦', 'High heels': '👠', 'Necktie': '👔', 'Belt': '👖' },
  pharmacy: { 'Paracetamol': '💊', 'Cough syrup': '🧴', 'Syringe': '💉', 'Thermometer': '🌡️', 'Cotton wool': '🤕', 'Pregnancy test': '🧪', 'Baby formula': '🍼', 'Condoms': '🛡️' },
  agrovet: { 'DAP fertiliser': '🌿', 'Maize seed': '🌱', 'Layers mash': '🐔', 'Day old chicks': '🐣', 'Dairy meal': '🐄', 'Dewormer': '💉', 'Milk can': '🥛', 'Dog food': '🐕', 'Rat poison': '🐀' },
  cosmetics: { 'Lipstick': '💄', 'Nail polish': '💅', 'Mascara': '👁️', 'Body lotion': '🧴', 'Perfume': '🌸', 'Shampoo': '💇', 'Box braids': '💇', 'Aftershave': '💈' },
  decor: { 'Pillow covers': '🛋️', '𝑅𝑜𝑠𝑒 vase': '💐', 'Curtains': '🏠', 'Duvet': '🛏️', 'Box wig': '💇', 'Fairy lights': '💡', 'Gift box': '🎁', 'Bath mat': '🛀' },
};
(async () => {
  const b = await chromium.launch(); const page = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = [];
  page.on('pageerror', (e) => errs.push(e.message)); page.on('dialog', (d) => d.accept());
  await page.route('**/*supabase.co/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
  await page.goto(BASE); await page.waitForSelector('#em');
  await page.click('button:has-text("Try a demo shop")'); await page.waitForSelector('nav');
  await page.evaluate(() => { EMO11 = true; });
  for (const [type, want] of Object.entries(SAMPLE)) {
    const got = await page.evaluate(([t, names]) => { S.shop.type = t; return names.map((n) => pEmo({ name: plainText(n) })); }, [type, Object.keys(want)]);
    const bad = Object.keys(want).filter((n, i) => got[i] !== want[n]).map((n) => `${n}→${got[Object.keys(want).indexOf(n)]}`);
    check(`${type}: products get matching pictures`, bad.length === 0, bad.join(', '));
  }
  const cos = await page.evaluate(() => { S.shop.type = 'cosmetics'; return { listed: TYPES.some(([k]) => k == 'cosmetics'), exp: !!cfg().exp, units: cfg().units.includes('tube'), starters: (CATALOG.cosmetics || []).length }; });
  check('cosmetics shop type: listed, expiry dates, tubes and starter products', cos.listed && cos.exp && cos.units && cos.starters >= 30, JSON.stringify(cos));
  const fb = await page.evaluate(() => Object.keys(TYPE_EMO).map((t) => { S.shop.type = t; return pEmo({ name: 'Zxqw item' }); }));
  check('unknown names get the shop-type picture, never 📦', !fb.includes('📦') && fb.length === 8, fb.join(' '));
  check('category is used when the name says nothing', await page.evaluate(() => { S.shop.type = 'general'; return pEmo({ name: 'Zxqw', category: 'Drinks' }); }) === '🥤');
  check('old phones: 2018 emoji swap to the shop picture', await page.evaluate(() => { EMO11 = false; S.shop.type = 'hardware'; const r = pEmo({ name: 'Cement' }); EMO11 = null; return r; }) === '🔧');
  await page.evaluate(() => { S.shop.type = 'general'; go('sell'); }); await page.waitForTimeout(200);
  check('sell list shows no 📦 pictures', await page.locator('.pe', { hasText: '📦' }).count() === 0);
  check('no JavaScript errors', errs.length === 0, errs.join(' | '));
  console.log(R.join('\n')); await b.close(); process.exit(R.some((r) => r.startsWith('FAIL')) ? 1 : 0);
})();
