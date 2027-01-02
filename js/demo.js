// Duka · Demo shop: a full sample shop that runs only in this browser tab.
// Nothing is sent to the database and nothing is saved; closing the page ends the demo.
const DEMO_SHOP_ID = 'demo-shop';
const nbDate = (d) => new Date(d).toLocaleDateString('en-CA', { timeZone: 'Africa/Nairobi' });
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'id-' + Math.random().toString(36).slice(2));

// One demo shop per shop type, so a shop owner can see Duka with products like theirs.
// [name, size/colour, unit, buy price, sell price, stock, category, expiry in days (pharmacy, agrovet, cosmetics)]
const DEMO_SETS = {
  boutique: { name: 'Classic Fashion Boutique', footer: 'Karibu tena! Exchange within 3 days.', p: [
    ['Men\'s suit', 'Black, Size 40', 'pc', 4500, 7500, 6, 'Suits'], ['Men\'s suit', 'Navy, Size 42', 'pc', 4500, 7500, 4, 'Suits'], ['Official shirt', 'White, M', 'pc', 650, 1200, 18, 'Shirts'],
    ['Official shirt', 'Blue, L', 'pc', 650, 1200, 14, 'Shirts'], ['T-shirt', 'Black, L', 'pc', 300, 600, 30, 'Shirts'], ['Jeans', 'Blue, 32', 'pc', 900, 1800, 20, 'Trousers'],
    ['Khaki trousers', 'Beige, 34', 'pc', 800, 1500, 12, 'Trousers'], ['Floral dress', 'Red, M', 'pc', 1100, 2200, 10, 'Dresses'], ['Maxi dress', 'Green, L', 'pc', 1300, 2500, 8, 'Dresses'],
    ['Leather shoes', 'Brown, 42', 'pair', 1800, 3500, 9, 'Shoes'], ['Sneakers', 'White, 41', 'pair', 1500, 2800, 11, 'Shoes'], ['Heels', 'Black, 38', 'pair', 1200, 2400, 7, 'Shoes'],
    ['Belt', 'Leather, Black', 'pc', 250, 600, 25, 'Accessories'], ['Socks', '3 pairs', 'set', 120, 300, 40, 'Accessories'], ['Necktie', 'Maroon', 'pc', 200, 500, 15, 'Accessories'], ['Handbag', 'Brown', 'pc', 900, 1800, 6, 'Accessories']] },
  pharmacy: { name: 'Afya Bora Chemist', footer: 'Get well soon!', p: [
    ['Paracetamol', '500mg', 'strip', 15, 30, 120, 'Pain relief', 400], ['Ibuprofen', '400mg', 'strip', 25, 50, 80, 'Pain relief', 300], ['Amoxicillin', '500mg', 'strip', 60, 120, 40, 'Antibiotics', 20],
    ['Cetirizine', '10mg', 'strip', 20, 50, 60, 'Allergy', 500], ['ORS sachets', '', 'pkt', 15, 30, 70, 'Stomach', 25], ['Antacid tablets', '', 'strip', 30, 60, 45, 'Stomach', 200],
    ['Cough syrup', '100ml', 'bottle', 180, 300, 25, 'Cough & cold', 14], ['Vitamin C', '500mg', 'strip', 40, 80, 50, 'Vitamins', 365], ['Multivitamin', '', 'box', 350, 600, 15, 'Vitamins', 9],
    ['Malaria tablets', '', 'box', 120, 250, 30, 'Malaria', 180], ['Plasters', '', 'box', 80, 150, 20, 'First aid', 700], ['Cotton wool', '100g', 'pc', 60, 120, 18, 'First aid', 900],
    ['Hand sanitizer', '250ml', 'bottle', 120, 250, 22, 'Hygiene', 240], ['Condoms', '3 pack', 'pkt', 40, 100, 60, 'Family planning', 600], ['Pregnancy test', '', 'pc', 50, 150, 25, 'Tests', 400], ['Thermometer', 'Digital', 'pc', 250, 500, 8, 'Devices']] },
  agrovet: { name: 'Mkulima Agrovet', footer: 'Mavuno mema!', p: [
    ['DAP fertiliser', '50kg', 'bag', 3500, 4200, 30, 'Fertiliser', 700], ['CAN fertiliser', '50kg', 'bag', 3000, 3600, 25, 'Fertiliser', 700], ['NPK fertiliser', '', 'kg', 75, 95, 200, 'Fertiliser'],
    ['Maize seed', '2kg', 'pkt', 550, 700, 60, 'Seeds', 240], ['Sukuma seeds', '50g', 'pkt', 60, 100, 40, 'Seeds', 300], ['Tomato seeds', '10g', 'pkt', 180, 280, 30, 'Seeds', 300],
    ['Dairy meal', '70kg', 'bag', 2600, 3100, 20, 'Animal feeds', 60], ['Layers mash', '70kg', 'bag', 3100, 3700, 18, 'Animal feeds', 60], ['Chick mash', '', 'kg', 60, 80, 150, 'Animal feeds', 45],
    ['Dewormer', '100ml', 'bottle', 250, 400, 24, 'Vet drugs', 365], ['Tick dip (acaricide)', '100ml', 'bottle', 300, 450, 20, 'Vet drugs', 18], ['Antibiotic injection', '50ml', 'bottle', 450, 650, 12, 'Vet drugs', 200],
    ['Insecticide', '250ml', 'bottle', 380, 550, 25, 'Crop protection', 500], ['Herbicide', '1L', 'bottle', 650, 900, 15, 'Crop protection', 500], ['Knapsack sprayer', '16L', 'pc', 2500, 3500, 4, 'Tools'], ['Mineral lick', '2kg', 'pc', 180, 280, 30, 'Animal feeds']] },
  hardware: { name: 'Jenga Hardware', footer: 'Asante! Goods once sold are not returnable.', p: [
    ['Cement', '50kg', 'bag', 720, 800, 120, 'Building'], ['Nails', '3 inch', 'kg', 160, 220, 80, 'Fasteners'], ['Nails', '4 inch', 'kg', 160, 220, 60, 'Fasteners'],
    ['Roofing nails', '', 'kg', 220, 300, 40, 'Fasteners'], ['Iron sheet', 'Gauge 30', 'sheet', 650, 800, 70, 'Roofing'], ['Binding wire', '', 'kg', 180, 250, 50, 'Building'],
    ['Timber', '2x4', 'length', 300, 400, 60, 'Timber'], ['PVC pipe', '1/2 inch', 'length', 180, 260, 45, 'Plumbing'], ['Tap', '1/2 inch', 'pc', 250, 400, 20, 'Plumbing'],
    ['Paint', '4L, White', 'pc', 1600, 2100, 18, 'Paint'], ['Paint brush', '3 inch', 'pc', 80, 150, 35, 'Paint'], ['Electric cable', '2.5mm', 'm', 45, 70, 300, 'Electrical'],
    ['Padlock', 'Medium', 'pc', 250, 450, 25, 'Hardware'], ['Door hinges', '4 inch', 'pair', 90, 160, 40, 'Hardware'], ['Wheelbarrow', '', 'pc', 4500, 5800, 5, 'Tools'], ['Jembe', '', 'pc', 450, 650, 15, 'Tools']] },
  decor: { name: 'Bloom Home Décor', footer: 'Thank you for decorating with us!', p: [
    ['Artificial roses', 'Red', 'pc', 150, 300, 60, 'Flowers'], ['Flower bouquet', 'Mixed colours', 'pc', 600, 1200, 15, 'Flowers'], ['Orchid in vase', 'White', 'pc', 900, 1800, 8, 'Flowers'],
    ['Flower vase', 'Glass, Large', 'pc', 450, 900, 12, 'Vases'], ['Money plant', 'Medium', 'pc', 700, 1400, 10, 'Plants'], ['Palm tree in pot', 'Large', 'pc', 2200, 4000, 4, 'Plants'],
    ['Throw pillow', 'Grey', 'pc', 350, 700, 25, 'Bedding & home'], ['Pillow covers', 'Set of 2', 'set', 250, 500, 30, 'Bedding & home'], ['Duvet', '6x6, Floral', 'pc', 2200, 3800, 9, 'Bedding & home'],
    ['Curtains', 'Beige, pair', 'pair', 1500, 2800, 10, 'Bedding & home'], ['Wall clock', 'Gold', 'pc', 800, 1500, 7, 'Decor'], ['Photo frame', 'A4', 'pc', 200, 450, 20, 'Decor'],
    ['Fairy lights', '10m', 'pc', 300, 600, 18, 'Party & gifts'], ['Balloons', 'Pack of 50', 'pkt', 250, 500, 15, 'Party & gifts'], ['Gift box', 'Medium', 'pc', 150, 350, 25, 'Party & gifts'], ['Box wig', '', 'pc', 1800, 3500, 5, 'Wigs & hair']] },
  cosmetics: { name: 'Glow Beauty Shop', footer: 'Stay beautiful!', p: [
    ['Body lotion', '400ml', 'bottle', 280, 450, 30, 'Skin care', 500], ['Face cream', '50g', 'pc', 350, 600, 18, 'Skin care', 20], ['Petroleum jelly', '250ml', 'pc', 120, 200, 35, 'Skin care', 700],
    ['Sunscreen', 'SPF 50', 'tube', 650, 1100, 10, 'Skin care', 300], ['Lipstick', 'Nude', 'pc', 250, 500, 24, 'Make-up', 600], ['Lipstick', 'Red', 'pc', 250, 500, 20, 'Make-up', 600],
    ['Foundation', 'Shade 3', 'bottle', 600, 1100, 12, 'Make-up', 400], ['Mascara', 'Black', 'pc', 300, 600, 15, 'Make-up', 25], ['Eyelashes', '', 'pkt', 120, 300, 40, 'Make-up'],
    ['Nail polish', 'Pink', 'bottle', 100, 250, 30, 'Nails', 500], ['Hair oil', '200ml', 'bottle', 180, 320, 25, 'Hair', 600], ['Relaxer', '', 'pc', 350, 550, 15, 'Hair', 400],
    ['Braids', 'Black, 1B', 'pkt', 180, 350, 50, 'Hair'], ['Perfume', '100ml', 'bottle', 900, 1800, 10, 'Fragrance', 900], ['Roll-on deodorant', '', 'pc', 150, 280, 30, 'Fragrance', 600], ['Shower gel', '500ml', 'bottle', 300, 500, 20, 'Bath', 600]] },
  carwash: { name: 'Sparkle Car Wash', footer: 'Asante! Come again for a shine.', workers: [['Otieno', 40], ['Kiptoo', 40], ['Musa', 35]], p: [
    ['Car wash', 'Saloon', 'job', 0, 300, 0, 'Wash', 0, 1], ['Car wash', 'SUV', 'job', 0, 400, 0, 'Wash', 0, 1], ['Car wash', 'Pick-up / van', 'job', 0, 450, 0, 'Wash', 0, 1],
    ['Matatu wash', '', 'job', 0, 600, 0, 'Wash', 0, 1], ['Motorbike wash', '', 'job', 0, 100, 0, 'Wash', 0, 1], ['Body wash only', '', 'job', 0, 200, 0, 'Wash', 0, 1],
    ['Interior vacuum', '', 'job', 0, 250, 0, 'Interior', 0, 1], ['Seat shampoo', '', 'job', 0, 1500, 0, 'Interior', 0, 1], ['Engine wash', '', 'job', 0, 500, 0, 'Extras', 0, 1],
    ['Wax and polish', '', 'job', 0, 800, 0, 'Extras', 0, 1], ['Tyre shine', '', 'job', 0, 100, 0, 'Extras', 0, 1],
    ['Air freshener', '', 'pc', 120, 250, 30, 'Products'], ['Car shampoo', '1L', 'bottle', 350, 550, 12, 'Products'], ['Wiper blades', 'Pair', 'pair', 600, 1000, 8, 'Products']] },
};
const DEMO_TYPES = ['general', ...Object.keys(DEMO_SETS)];
function demoData() {
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const now = Date.now(), sid = DEMO_SHOP_ID, ago = (d, h = 0) => new Date(now - d * 864e5 - h * 36e5).toISOString();
  const P = [['Sugar', '', 'kg', 150, 180, 80], ['Maize flour (unga)', '2kg', 'pkt', 140, 165, 60], ['Cooking oil', '1L', 'bottle', 280, 320, 40], ['Rice', '', 'kg', 120, 150, 70],
    ['Bread', '400g', 'pc', 55, 65, 30], ['Milk', '500ml', 'pkt', 50, 60, 40], ['Tea leaves', '100g', 'pkt', 45, 55, 35], ['Salt', '1kg', 'pkt', 25, 30, 4],
    ['Bar soap', '', 'pc', 90, 110, 30], ['Washing powder', '500g', 'pkt', 120, 140, 25], ['Matches', '', 'pkt', 3, 5, 100], ['Eggs', '', 'pc', 13, 16, 90],
    ['Soda', '500ml', 'bottle', 50, 60, 48], ['Toothpaste', '', 'pc', 85, 100, 3], ['Candles', '', 'pc', 15, 20, 50], ['Margarine', '250g', 'pc', 95, 115, 20]];
  const set = DEMO_SETS[S.demoType];
  const workers = set && set.workers ? set.workers.map(([name, pct], i) => ({ id: uid(), shop_id: sid, name, phone: null, commission_pct: pct, active: true, created_at: ago(40 - i) })) : [];
  const products = set ? set.p.map(([name, variant, unit, b, s, q, category, exp, svc]) => ({ id: uid(), shop_id: sid, name, variant: variant || null, unit, buy_price: b, sell_price: s, stock_qty: svc ? 0 : q * 3, low_stock_at: svc ? 0 : Math.max(2, Math.round(q / 5)), active: true, category, sku: null, is_service: !!svc,
      expiry: exp ? new Date(now + exp * 864e5).toISOString().slice(0, 10) : null, created_at: ago(20) }))
    : P.map(([name, variant, unit, b, s, q]) => ({ id: uid(), shop_id: sid, name, variant: variant || null, unit, buy_price: b, sell_price: s, stock_qty: q + 40, low_stock_at: 8, active: true, category: null, sku: null, expiry: null, created_at: ago(20) }));
  const customers = [['Jane Wanjiku', '0712345678', 3000], ['Kiprop', '0722000111', null], ['Achieng', '0733444555', 1500], ['Mzee Rotich', '0711222333', null]]
    .map(([name, phone, lim], i) => ({ id: uid(), shop_id: sid, name, phone, credit_limit: lim, active: true, created_at: ago(30 - i) }));
  const sales = [], sale_items = [], debt_payments = [], expenses = [], stock_movements = [];
  for (let d = 13; d >= 0; d--) {
    const hoursNow = new Date(new Date().toLocaleString('en-US', { timeZone: 'Africa/Nairobi' })).getHours();
    const n = 6 + Math.floor(rnd() * 8);
    for (let k = 0; k < n; k++) {
      // Earlier days: shop hours 8:00-20:00. Today: spread over the hours so far, so the demo never shows an empty day.
      const dayStart = new Date(nbDate(ago(d)) + 'T00:00:00+03:00').getTime();
      let at;
      if (d > 0) at = new Date(dayStart + (8 + Math.floor(rnd() * 12)) * 36e5 + Math.floor(rnd() * 3600e3)).toISOString();
      else { const from = hoursNow >= 9 ? dayStart + 8 * 36e5 : dayStart; at = new Date(from + rnd() * Math.max(60e3, now - 60e3 - from)).toISOString(); }
      const id = uid(), lines = 1 + Math.floor(rnd() * 3); let total = 0; const its = [];
      for (let l = 0; l < lines; l++) {
        const p = pick(products), qty = p.unit == 'kg' ? pick([0.5, 1, 1, 2]) : 1 + Math.floor(rnd() * 3);
        const w = p.is_service && workers.length ? workers[Math.floor(rnd() * workers.length)] : null, q2 = p.is_service ? 1 : qty;
        its.push({ id: uid(), sale_id: id, shop_id: sid, product_id: p.id, name: p.name + (p.variant ? ' · ' + p.variant : ''), qty: q2, unit_price: p.sell_price, unit_cost: p.buy_price, worker_id: w ? w.id : null, commission: w ? r2(q2 * p.sell_price * w.commission_pct / 100) : null });
        total += q2 * p.sell_price; if (!p.is_service) p.stock_qty = Math.max(0, p.stock_qty - qty);
      }
      const r = rnd(), method = r < 0.55 ? 'cash' : r < 0.88 ? 'mpesa' : 'debt';
      const vehicle = S.demoType == 'carwash' ? 'K' + 'ABCDE'[Math.floor(rnd() * 5)] + 'ABCDEFGHJKLMNPRSTUVWXYZ'[Math.floor(rnd() * 23)] + ' ' + (100 + Math.floor(rnd() * 900)) + 'ABCDEFGHJK'[Math.floor(rnd() * 10)] : null;
      const cust = method == 'debt' ? pick(customers) : null;
      sales.push({ id, shop_id: sid, vehicle, customer_id: cust ? cust.id : null, total, paid: method == 'debt' ? 0 : total, method, mpesa_code: method == 'mpesa' ? 'S' + Math.random().toString(36).slice(2, 11).toUpperCase() : null, created_by: 'demo', created_at: at, voided: false });
      sale_items.push(...its);
    }
    if (d % 3 === 0) expenses.push({ id: uid(), shop_id: sid, category: 'Transport', label: 'Boda to wholesaler', amount: 200, paid_from: 'cash', spent_on: nbDate(ago(d)), created_at: ago(d) });
  }
  // Products the demo shows as running low
  const byName = (n, i) => products.find((p) => p.name == n) || products[i];
  byName('Salt', 3).stock_qty = 4; byName('Toothpaste', 6).stock_qty = 3;
  expenses.push({ id: uid(), shop_id: sid, category: 'Electricity', label: 'Tokens', amount: 1000, paid_from: 'mpesa', spent_on: nbDate(ago(6)), created_at: ago(6) });
  // A stock-take last week found 3 kg of sugar and 2 bars of soap missing
  [['Sugar', -3, 0], ['Bar soap', -2, 1]].forEach(([n, c, i]) => stock_movements.push({ id: uid(), shop_id: sid, product_id: byName(n, i).id, change: c, reason: 'stocktake', created_at: ago(Math.min(4, Math.max(0, +nbDate(ago(0)).slice(8) - 1))) }));
  const jane = customers[0];
  debt_payments.push({ id: uid(), shop_id: sid, customer_id: jane.id, amount: 300, method: 'mpesa', mpesa_code: 'SKL2DEMO1', created_at: ago(2) });
  const supplier = { id: uid(), shop_id: sid, name: 'Kabarnet Wholesalers', phone: '0722000000', active: true, created_at: ago(15) };
  return {
    products, customers, sales, sale_items, debt_payments, expenses, stock_movements, layaways: [], layaway_payments: [], workers,
    cash_counts: [{ id: uid(), shop_id: sid, day: nbDate(ago(1)), opening_float: 1000, expected: 6250, counted: 6200, difference: -50, note: null, counted_by: 'demo', created_at: ago(1, -8) }],
    staff_invites: [{ id: uid(), shop_id: sid, email: 'mary@example.com', user_id: 'demo-staff', perms: { credit: true, void: true, expenses: true, discount: false }, created_at: ago(10) }],
    suppliers: [supplier],
    purchases: [{ id: uid(), shop_id: sid, supplier_id: supplier.id, product_id: null, description: 'Invoice 2041, mixed goods', qty: null, total: 15000, paid: 10000, paid_from: 'mpesa', created_at: ago(10) }],
    supplier_payments: [{ id: uid(), shop_id: sid, supplier_id: supplier.id, amount: 2000, method: 'cash', mpesa_code: null, note: null, created_at: ago(4) }],
  };
}

function demoBackend(db) {
  const balance = (c) => {
    const s = db.sales.filter((x) => x.customer_id == c.id && !x.voided), pd = db.debt_payments.filter((p) => p.customer_id == c.id).reduce((a, p) => a + +p.amount, 0);
    let cum = 0, oldest = null; for (const x of [...s].sort((a, b) => (a.created_at < b.created_at ? -1 : 1))) { if (x.total <= x.paid) continue; cum += x.total - x.paid; if (cum > pd && !oldest) oldest = x.created_at; }
    const lp = db.debt_payments.filter((p) => p.customer_id == c.id).map((p) => p.created_at).sort().pop() || null;
    return { customer_id: c.id, shop_id: c.shop_id, name: c.name, phone: c.phone, balance: r2(s.reduce((a, x) => a + x.total - x.paid, 0) - pd), credit_limit: c.credit_limit, active: c.active, created_at: c.created_at, oldest_unpaid_at: oldest, last_payment_at: lp };
  };
  const views = {
    customer_balances: () => db.customers.map(balance),
    supplier_balances: () => db.suppliers.map((x) => ({ supplier_id: x.id, shop_id: x.shop_id, name: x.name, phone: x.phone, active: x.active, created_at: x.created_at,
      owed: r2(db.purchases.filter((p) => p.supplier_id == x.id).reduce((a, p) => a + p.total - p.paid, 0) - db.supplier_payments.filter((p) => p.supplier_id == x.id).reduce((a, p) => a + +p.amount, 0)),
      last_purchase_at: db.purchases.filter((p) => p.supplier_id == x.id).map((p) => p.created_at).sort().pop() || null })),
    daily_summary: () => {
      const m = {}; db.sales.filter((s) => !s.voided).forEach((s) => {
        const day = nbDate(s.created_at), x = (m[day] = m[day] || { shop_id: DEMO_SHOP_ID, day, sales_total: 0, cash_in: 0, new_debt: 0, profit_estimate: 0 });
        x.sales_total += +s.total; x.cash_in += +s.paid; x.new_debt += s.total - s.paid;
        db.sale_items.filter((i) => i.sale_id == s.id).forEach((i) => (x.profit_estimate += i.qty * (i.unit_price - i.unit_cost)));
      }); return Object.values(m);
    },
  };
  const DEFAULTS = { products: { active: true, low_stock_at: 5, category: null, variant: null, sku: null, expiry: null }, customers: { active: true, credit_limit: null },
    suppliers: { active: true }, sales: { voided: false }, expenses: { paid_from: 'cash' }, staff_invites: { user_id: null, perms: { credit: true, void: true, expenses: true, discount: false } } };
  function query(table) {
    const st = { op: 'select', f: [], ord: [], lim: null, rng: null, single: false, sel: '', p: null };
    const api = {
      select(c) { if (st.op == 'select') st.sel = c || ''; return api; },
      eq(c, v) { st.f.push((r) => r[c] == v); return api; }, gte(c, v) { st.f.push((r) => String(r[c]) >= v); return api; }, lte(c, v) { st.f.push((r) => String(r[c]) <= v); return api; },
      order(c, o) { st.ord.push([c, !o || o.ascending !== false]); return api; }, limit(n) { st.lim = n; return api; }, range(a, b) { st.rng = [a, b]; return api; }, single() { st.single = true; return api; },
      insert(r) { st.op = 'insert'; st.p = [].concat(r); return api; }, update(u) { st.op = 'update'; st.p = u; return api; }, delete() { st.op = 'delete'; return api; },
      then(res, rej) { return Promise.resolve().then(() => run(table, st)).then(res, rej); },
    };
    return api;
  }
  function run(table, st) {
    const ok = (data) => ({ data, error: null }), match = (r) => st.f.every((fn) => fn(r));
    if (st.op == 'insert') {
      const rows = st.p.map((r) => ({ id: uid(), created_at: new Date().toISOString(), ...(DEFAULTS[table] || {}), ...r }));
      if (table == 'products' && rows.some((r) => r.sku && db.products.some((p) => p.active && p.sku && p.sku.toLowerCase() == r.sku.toLowerCase()))) return { data: null, error: { message: 'duplicate key value violates unique constraint "products_shop_sku"' } };
      if (table == 'sales' && rows.some((r) => db.sales.some((s) => s.id == r.id))) return { data: null, error: { code: '23505', message: 'duplicate' } };
      if (table == 'cash_counts') rows.forEach((r) => (r.difference = r2(r.counted - r.expected)));
      if (table == 'staff_invites') rows.forEach((r) => (r.join_code = /@phone\.duka\.invalid$/.test(r.email) ? String(Math.floor(Math.random() * 1e6)).padStart(6, '0') : null)); // like the database trigger
      (db[table] = db[table] || []).push(...rows);
      if (table == 'sale_items') rows.forEach((i) => { const p = db.products.find((x) => x.id == i.product_id); if (p && !p.is_service) p.stock_qty = rq(p.stock_qty - i.qty);
        const w = i.worker_id && (db.workers || []).find((x) => x.id == i.worker_id); i.commission = w && +i.unit_price > 0 ? r2(i.qty * i.unit_price * w.commission_pct / 100) : null; });
      return ok(st.single ? rows[0] : rows);
    }
    if (st.op == 'update') { (db[table] || []).filter(match).forEach((r) => Object.assign(r, st.p)); return ok(null); }
    if (st.op == 'delete') { db[table] = (db[table] || []).filter((r) => !match(r)); return ok(null); }
    let L = (views[table] ? views[table]() : (db[table] || []).map((r) => ({ ...r }))).filter(match);
    if (table == 'sales' && /sale_items/.test(st.sel)) L.forEach((s) => (s.sale_items = db.sale_items.filter((i) => i.sale_id == s.id)));
    if (table == 'layaways' && /layaway_payments/.test(st.sel)) L.forEach((l) => (l.layaway_payments = db.layaway_payments.filter((p) => p.layaway_id == l.id)));
    for (const [c, asc] of [...st.ord].reverse()) L.sort((a, b) => ((a[c] ?? '') < (b[c] ?? '') ? (asc ? -1 : 1) : (a[c] ?? '') > (b[c] ?? '') ? (asc ? 1 : -1) : 0));
    if (st.rng) L = L.slice(st.rng[0], st.rng[1] + 1);
    if (st.lim != null) L = L.slice(0, st.lim);
    return ok(st.single ? L[0] || null : L);
  }
  function report(from, to) {
    const inR = (t) => { const d = nbDate(t); return d >= from && d <= to; };
    const s = db.sales.filter((x) => !x.voided && inR(x.created_at)), v = db.sales.filter((x) => x.voided && inR(x.created_at));
    const items = db.sale_items.filter((i) => s.some((x) => x.id == i.sale_id)), d = db.debt_payments.filter((x) => inR(x.created_at)), lp = db.layaway_payments.filter((x) => inR(x.created_at));
    const e = db.expenses.filter((x) => x.spent_on >= from && x.spent_on <= to), pu = db.purchases.filter((x) => inR(x.created_at)), sp = db.supplier_payments.filter((x) => inR(x.created_at));
    const sum = (a, f) => r2(a.reduce((t, x) => t + +f(x), 0)), days = {}, staff = {}, top = {};
    s.forEach((x) => { const k = nbDate(x.created_at); days[k] = (days[k] || 0) + +x.total; staff[x.created_by] = staff[x.created_by] || { user: x.created_by, sales: 0, count: 0 }; staff[x.created_by].sales += +x.total; staff[x.created_by].count++; });
    items.filter((i) => +i.unit_price >= 0).forEach((i) => { const t = (top[i.name] = top[i.name] || { name: i.name, qty: 0, revenue: 0, profit: 0 }); t.qty += +i.qty; t.revenue += i.qty * i.unit_price; t.profit += i.qty * (i.unit_price - i.unit_cost); });
    return { from, to, sales_total: sum(s, (x) => x.total), sales_count: s.length, cash_sales: r2(sum(s.filter((x) => x.method != 'mpesa' && x.method != 'deposit'), (x) => x.paid) + sum(lp.filter((x) => x.method != 'mpesa'), (x) => x.amount)),
      mpesa_sales: r2(sum(s.filter((x) => x.method == 'mpesa'), (x) => x.paid) + sum(lp.filter((x) => x.method == 'mpesa'), (x) => x.amount)),
      new_debt: sum(s, (x) => x.total - x.paid), debt_cash: sum(d.filter((x) => x.method != 'mpesa'), (x) => x.amount), debt_mpesa: sum(d.filter((x) => x.method == 'mpesa'), (x) => x.amount),
      expenses: sum(e, (x) => x.amount), expenses_cash: sum(e.filter((x) => x.paid_from == 'cash'), (x) => x.amount), purchases: sum(pu, (x) => x.total),
      supplier_paid: r2(sum(pu, (x) => x.paid) + sum(sp, (x) => x.amount)), supplier_cash: r2(sum(pu.filter((x) => x.paid_from == 'cash'), (x) => x.paid) + sum(sp.filter((x) => x.method == 'cash'), (x) => x.amount)),
      gross_profit: sum(items, (i) => i.qty * (i.unit_price - i.unit_cost)), voided_count: v.length, voided_total: sum(v, (x) => x.total),
      by_day: Object.entries(days).sort().map(([day, sales]) => ({ day, sales })), by_staff: Object.values(staff).sort((a, b) => b.sales - a.sales),
      top_items: Object.values(top).sort((a, b) => b.revenue - a.revenue).slice(0, 10), expense_by_cat: [] };
  }
  const notInDemo = { data: null, error: { message: 'Not available in the demo. Create your free shop to use this.' } };
  async function rpc(fn, a) {
    switch (fn) {
      case 'shop_report': return { data: report(a.p_from, a.p_to), error: null };
      case 'worker_earnings': {
        const by = {};
        db.sale_items.filter((i) => i.worker_id && +i.unit_price > 0).forEach((i) => { const s = db.sales.find((x) => x.id == i.sale_id); const d = s && nbDate(s.created_at);
          if (!s || s.voided || d < a.p_from || d > a.p_to) return; const b = by[i.worker_id] = by[i.worker_id] || { worker_id: i.worker_id, jobs: 0, sales: 0, commission: 0 };
          b.jobs++; b.sales = r2(b.sales + i.qty * i.unit_price); b.commission = r2(b.commission + +(i.commission || 0)); });
        return { data: Object.values(by), error: null };
      }
      case 'customer_points': {
        const per = +((S.shop.loyalty || {}).per) || 100, by = {};
        db.sales.filter((x) => x.customer_id && !x.voided).forEach((x) => { const b = by[x.customer_id] = by[x.customer_id] || { t: 0, u: 0 }; b.t += +x.total; b.u += +(x.points_used || 0); });
        return { data: Object.entries(by).map(([customer_id, b]) => ({ customer_id, earned: Math.floor(b.t / per), used: b.u })), error: null };
      }
      case 'restock_product': {
        const p = db.products.find((x) => x.id == a.p_product); p.stock_qty = rq(+p.stock_qty + +a.p_qty);
        if (a.p_buy != null) p.buy_price = a.p_buy; if (a.p_sell != null) p.sell_price = a.p_sell; if (a.p_expiry) p.expiry = a.p_expiry;
        if (a.p_supplier) { const t = r2(a.p_qty * p.buy_price); db.purchases.push({ id: uid(), shop_id: DEMO_SHOP_ID, supplier_id: a.p_supplier, product_id: p.id, description: p.name, qty: a.p_qty, total: t, paid: Math.min(t, a.p_paid == null ? t : a.p_paid), paid_from: a.p_paid_from || 'cash', created_at: new Date().toISOString() }); }
        return { data: p.stock_qty, error: null };
      }
      case 'apply_stocktake': { let changed = 0, vm = 0; a.p_counts.forEach((c) => { const p = db.products.find((x) => x.id == c.id); const d = c.qty - p.stock_qty; if (d) { changed++; if (d < 0) vm -= d * p.buy_price; p.stock_qty = c.qty; } }); return { data: [{ changed, value_missing: r2(vm), value_extra: 0 }], error: null }; }
      case 'void_sale': { const s = db.sales.find((x) => x.id == a.p_sale); s.voided = true; db.sale_items.filter((i) => i.sale_id == s.id).forEach((i) => { const p = db.products.find((x) => x.id == i.product_id); if (p) p.stock_qty = rq(+p.stock_qty + +i.qty); }); return { data: null, error: null }; }
      case 'layaway_create': {
        const its = a.p_items.map((i) => { const p = db.products.find((x) => x.id == i.product_id); return { product_id: p.id, name: p.name + (p.variant ? ' · ' + p.variant : ''), qty: +i.qty, unit_price: i.unit_price ?? p.sell_price, unit_cost: p.buy_price }; });
        const tot = r2(its.reduce((t, i) => t + i.qty * i.unit_price, 0) - (+a.p_discount || 0));
        if (!(a.p_deposit > 0) || a.p_deposit > tot) return { data: null, error: { message: `The deposit must be more than 0 and not more than ${tot}` } };
        const id = uid(); db.layaways.push({ id, shop_id: DEMO_SHOP_ID, customer_id: a.p_customer, items: its, discount: +a.p_discount || 0, total: tot, status: 'open', created_at: new Date().toISOString() });
        its.forEach((i) => { const p = db.products.find((x) => x.id == i.product_id); p.stock_qty = rq(p.stock_qty - i.qty); });
        db.layaway_payments.push({ id: uid(), layaway_id: id, amount: +a.p_deposit, method: a.p_method || 'cash', created_at: new Date().toISOString() });
        return { data: id, error: null };
      }
      case 'layaway_pay': {
        const l = db.layaways.find((x) => x.id == a.p_layaway), bal = r2(l.total - db.layaway_payments.filter((p) => p.layaway_id == l.id).reduce((t, p) => t + p.amount, 0));
        if (!(a.p_amount > 0) || a.p_amount > bal) return { data: null, error: { message: `Amount must be more than 0 and not more than the balance (${bal})` } };
        db.layaway_payments.push({ id: uid(), layaway_id: l.id, amount: +a.p_amount, method: a.p_method || 'cash', created_at: new Date().toISOString() }); return { data: r2(bal - a.p_amount), error: null };
      }
      case 'layaway_collect': {
        const l = db.layaways.find((x) => x.id == a.p_layaway), paid = db.layaway_payments.filter((p) => p.layaway_id == l.id).reduce((t, p) => t + p.amount, 0);
        if (paid < l.total) return { data: null, error: { message: 'Not fully paid yet' } };
        const sid = uid(); db.sales.push({ id: sid, shop_id: DEMO_SHOP_ID, customer_id: l.customer_id, total: l.total, paid: l.total, method: 'deposit', created_by: 'demo', created_at: new Date().toISOString(), voided: false });
        l.items.forEach((i) => db.sale_items.push({ id: uid(), sale_id: sid, shop_id: DEMO_SHOP_ID, product_id: i.product_id, name: i.name, qty: i.qty, unit_price: i.unit_price, unit_cost: i.unit_cost }));
        if (l.discount) db.sale_items.push({ id: uid(), sale_id: sid, shop_id: DEMO_SHOP_ID, product_id: null, name: 'Discount', qty: 1, unit_price: -l.discount, unit_cost: 0 });
        l.status = 'collected'; l.sale_id = sid; return { data: sid, error: null };
      }
      case 'layaway_cancel': {
        const l = db.layaways.find((x) => x.id == a.p_layaway), paid = r2(db.layaway_payments.filter((p) => p.layaway_id == l.id).reduce((t, p) => t + p.amount, 0));
        l.items.forEach((i) => { const p = db.products.find((x) => x.id == i.product_id); if (p) p.stock_qty = rq(+p.stock_qty + i.qty); });
        if (paid > 0 && a.p_refund) db.layaway_payments.push({ id: uid(), layaway_id: l.id, amount: -paid, method: 'cash', created_at: new Date().toISOString() });
        else if (paid > 0) { const sid = uid(); db.sales.push({ id: sid, shop_id: DEMO_SHOP_ID, customer_id: l.customer_id, total: paid, paid, method: 'deposit', created_by: 'demo', created_at: new Date().toISOString(), voided: false });
          db.sale_items.push({ id: uid(), sale_id: sid, shop_id: DEMO_SHOP_ID, product_id: null, name: 'Deposit kept (cancelled)', qty: 1, unit_price: paid, unit_cost: 0 }); }
        l.status = 'cancelled'; return { data: null, error: null };
      }
      case 'remove_staff': db.staff_invites = db.staff_invites.filter((i) => i.id != a.p_invite); return { data: null, error: null };
      case 'my_referrals': return { data: [{ signed_up: 2, rewarded: 1 }], error: null };
      case 'shop_team': return { data: [{ user_id: 'demo', email: 'you', role: 'owner' }, { user_id: 'demo-staff', email: 'mary@example.com', role: 'staff' }], error: null };
      case 'app_settings': return { data: {}, error: null };
      case 'my_subscription_payments': case 'request_shop_deletion': case 'create_shop': return notInDemo;
      default: return { data: [], error: null };
    }
  }
  return { query, rpc, notInDemo };
}

function startDemo(type) {
  if (!type) { const m = location.search.match(/[?&]demo=([a-z]+)/); type = m ? m[1] : 'general'; }
  S.demoType = DEMO_SETS[type] ? type : 'general';
  const be = demoBackend(demoData());
  S.demo = true; S.uid = 'demo'; S.email = 'demo@duka'; S.role = 'owner'; S.admin = false; S.settings = {}; S.perms = null;
  sb.from = be.query; sb.rpc = be.rpc;
  sb.functions.invoke = async () => ({ error: { message: be.notInDemo.error.message, context: { json: async () => ({ error: be.notInDemo.error.message }) } } });
  sb.auth.signOut = async () => exitDemo();
  sb.auth.updateUser = async () => be.notInDemo; sb.auth.signInWithPassword = async () => be.notInDemo;
  S.shop = { id: DEMO_SHOP_ID, name: 'Mama Wanjiku Shop', phone: '0712000000', type: 'general', plan: 'standard', paid_until: '2099-12-31', referral_code: 'DEMO01', pay_type: 'till', pay_number: '123456', receipt_footer: 'Karibu tena!', kra_pin: null, ui_mode: 'simple' };
  const set = DEMO_SETS[S.demoType]; if (set) Object.assign(S.shop, { name: set.name, type: S.demoType, receipt_footer: set.footer });
  S.members = [{ role: 'owner', shops: S.shop }]; S.tab = 'today';
  return load().then(() => render());
}
function exitDemo(signup) { location.href = location.pathname + (signup ? '#signup' : ''); }
function demoBar() {
  const nm = (t) => t == 'general' ? 'General duka' : (TYPES.find((x) => x[0] == t) || [0, t])[1];
  return `<div class="ob"><span>👀 <b>Demo shop.</b> Try anything: nothing is saved.</span><button class="s p" onclick="exitDemo(true)">Create my free shop</button></div>
  <div class="demosw"><label class="lb" for="dtyp">Show the demo for:</label><select id="dtyp" onchange="location.search='?demo='+this.value">${DEMO_TYPES.map((t) => `<option value="${t}" ${t == S.demoType ? 'selected' : ''}>${esc(nm(t))}</option>`).join('')}</select></div>`;
}
