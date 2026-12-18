// Duka · At a glance: today's money with a goal ring, best seller, "this month Duka kept track of",
// product pictures, confetti when the daily goal is reached, and the animated preview on the sign-in page.

// ---------- Product pictures (emoji guessed from the name; English and Kiswahili) ----------
const PEMO = [[/oil|mafuta/, '🫗'], [/sugar|sukari/, '🍬'], [/flour|unga|maize|ugali/, '🌾'], [/rice|mchele/, '🍚'], [/bread|mkate/, '🍞'],
  [/yog|milk|maziwa|mala/, '🥛'], [/tea|chai|majani/, '🍵'], [/coffee|kahawa/, '☕'], [/salt|chumvi/, '🧂'], [/soap|sabuni|washing|detergent|omo/, '🧼'],
  [/match|kibiriti/, '🔥'], [/egg|mayai/, '🥚'], [/soda|coke|fanta|sprite|juice|drink|water|maji/, '🥤'], [/tooth/, '🪥'], [/candle|mshumaa/, '🕯️'],
  [/margarine|butter|blue band|kimbo/, '🧈'], [/beer|wine|whisk|vodka|gin|pombe/, '🍺'], [/cigar|sigara/, '🚬'], [/airtime|bundle|scratch/, '📱'],
  [/battery|torch|bulb/, '🔋'], [/sweet|candy|biscuit|cookie|pipi/, '🍪'], [/meat|nyama|beef|chicken|kuku|sausage/, '🍗'], [/fish|samaki|omena/, '🐟'],
  [/banana|ndizi/, '🍌'], [/tomato|nyanya/, '🍅'], [/onion|kitunguu/, '🧅'], [/potato|viazi/, '🥔'], [/bean|maharag|lentil|ndengu|pojo/, '🫘'],
  [/cabbage|sukuma|spinach|kale|mboga/, '🥬'], [/apple|orange|mango|fruit|tunda/, '🍎'], [/medicine|tablet|panadol|dawa|syrup/, '💊'],
  [/diaper|pamper|sanitary|always/, '🧷'], [/tissue|toilet/, '🧻'], [/paraffin|gas|fuel|petrol|diesel/, '⛽'], [/cement|nail|paint|hardware|msumari/, '🔨'],
  [/suit|blazer|tuxedo/, '🤵'], [/dress|gown|rinda/, '👗'], [/sock|soksi/, '🧦'], [/trouser|jean|pant|suruali/, '👖'], [/shoe|sneaker|boot|sandal|viatu|kiatu/, '👟'], [/skirt|sketi/, '👗'], [/hat|cap|kofia/, '🧢'], [/handbag|purse|mkoba/, '👜'], [/scarf|leso|kanga|kitenge/, '🧣'], [/shirt|blouse|t-shirt|tee|top|sweater|jacket|cloth|nguo|shati/, '👕'], [/book|pen|pencil|exercise|kalamu/, '✏️'], [/noodle|spaghetti|pasta|macaroni/, '🍝'], [/lotion|vaseline|cream|jelly/, '🧴']];
// Décor, flowers, bedding, wigs and party items. Checked first in a décor shop, last elsewhere.
// Only emoji that older Android phones can draw (no 🪴 🪟 🪞 🪭).
const PEMO_DECOR = [[/christmas|xmas/, '🎄'], [/flower|\brose|lily|orchi|carnation|bouquet|bonsai|wistaria|wisteria|wistna|tulip|daisy/, '💐'],
  [/\bplants?\b|\bpalm|leaves|\bleaf|creeper/, '🌿'], [/\bvases?\b/, '🏺'], [/pillow|cushion/, '🛋️'], [/duvet|blanket|bed ?sheet|shuka|\bnets?\b|mattress/, '🛏️'],
  [/curtain/, '🏠'], [/\bwigs?\b|hair|headband/, '💇'], [/ball?oon/, '🎈'], [/popper|confetti/, '🎉'], [/ribbon/, '🎀'], [/teddy/, '🧸'], [/basket/, '🧺'],
  [/valentine|\bcards?\b/, '💌'], [/\bfans?\b/, '🌀'], [/mirror/, '✨'], [/crown|tiara/, '👑'], [/\brings?\b|bangle|bungle|chain|\bpins?\b|earring|necklace|jewel/, '💍'],
  [/extension|socket/, '🔌'], [/reflector/, '🦺'], [/portrait|frame|picture/, '🖼️'], [/clock/, '⏰'], [/snow/, '❄️'], [/grape/, '🍇'], [/porch|wedding|bridal|bride/, '💒'],
  [/spray/, '🧴'], [/gift/, '🎁']];
// Fancy-font letters some phone keyboards type (𝑃𝑖𝑙𝑙𝑜𝑤, 𝐁𝐨𝐥𝐝, ℎ) look like normal letters but are not, so search and
// pictures miss them and some phones draw them as boxes. plainText turns them into normal letters; fold also drops
// accents (décor → decor) and case, for searching only.
const FANCY = /[\u{1D400}-\u{1D7FF}\u210A-\u2134]/u;
const plainText = (t) => { const s = String(t ?? ''); return FANCY.test(s) ? s.normalize('NFKC') : s; };
const fold = (t) => String(t ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
// Every word typed must be found; "covers" also finds "cover", "pillows" finds "pillow".
const matches = (hay, q) => { const h = fold(hay); return fold(q).split(/\s+/).filter(Boolean).every((w) => h.includes(w) || (w.length > 3 && /s$/.test(w) && h.includes(w.slice(0, -1)))); };
const pEmo = (p) => { const n = fold(p && p.name), L = S.shop && S.shop.type == 'decor' ? [...PEMO_DECOR, ...PEMO] : [...PEMO, ...PEMO_DECOR];
  const f = L.find(([r]) => r.test(n)); return f ? f[1] : '📦'; };
// Colours: a small dot when a colour word is in the name or the colour/size.
const COLS = { black: '#111', nyeusi: '#111', white: '#fff', nyeupe: '#fff', grey: '#8a8a8a', gray: '#8a8a8a', kijivu: '#8a8a8a', red: '#d32f2f', nyekundu: '#d32f2f',
  maroon: '#7b1e2b', blue: '#2563eb', bluu: '#2563eb', navy: '#1e2a5a', green: '#16a34a', kijani: '#16a34a', yellow: '#eab308', njano: '#eab308', orange: '#f97316',
  pink: '#ec4899', pinki: '#ec4899', purple: '#8b5cf6', zambarau: '#8b5cf6', brown: '#8b5a2b', kahawia: '#8b5a2b', beige: '#e8dcc0', cream: '#f3ead3', khaki: '#b9a66b',
  gold: '#d4a017', silver: '#c0c0c0' };
const cdot = (t) => { const w = fold(t).match(/[a-z]+/g) || [], c = w.map((x) => COLS[x]).find(Boolean); return c ? `<i class="cdot" style="background:${c}"></i>` : ''; };
// "Black, Grey / Navy" → ["Black","Grey","Navy"] (no repeats)
const splitVars = (t) => { const seen = new Set(); return String(t || '').split(/[,/;]+/).map((x) => x.trim().slice(0, 60)).filter((x) => x && !seen.has(x.toLowerCase()) && seen.add(x.toLowerCase())); };
// "Suit (Black, Grey)" → {name:"Suit", vars:["Black","Grey"]}
const nameVars = (t) => { const m = String(t || '').match(/^(.*?)\s*\(([^)]*)\)\s*$/); return m && m[1].trim() ? { name: m[1].trim(), vars: splitVars(m[2]) } : { name: String(t || '').trim(), vars: [] }; };
const pIcon = (p) => `<i class="pe">${pEmo(p)}</i>`;

// ---------- Daily goal (kept on this phone, per shop) ----------
const goalKey = () => 'duka:goal:' + (S.shop && S.shop.id);
const getGoal = () => +lsGet(goalKey(), true) || 0;
function setGoal() {
  if (S.role != 'owner') return;
  const v = prompt('Daily sales goal in KES (0 to turn off)', getGoal() || '');
  if (v === null) return;
  lsSet(goalKey(), Math.max(0, Math.round(+String(v).replace(/[^\d.]/g, '') || 0))); render();
}
function ring(p) {
  const r = 34, c = 2 * Math.PI * r, o = c * (1 - Math.max(0, Math.min(1, p)));
  return `<svg viewBox="0 0 80 80" class="ring" aria-hidden="true"><circle cx="40" cy="40" r="${r}" class="rt"/><circle cx="40" cy="40" r="${r}" class="rf${p >= 1 ? ' done' : ''}" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${o.toFixed(1)}"/></svg>`;
}

// ---------- Today: the big number ----------
function moneyHero(R, P) {
  if (!R || !isTodayRange()) return '';
  const s = +R.sales_total || 0, [, , lbl] = prevRange(), p = pct(s, P && +P.sales_total), g = getGoal(), own = S.role == 'owner';
  const chip = p === null ? '' : `<span class="chip ${p < 0 ? 'dn' : 'up'}">${p > 0 ? '▲' : p < 0 ? '▼' : '='} ${Math.abs(p)}% vs ${lbl}</span>`;
  const goalLine = g ? (s >= g ? `🎉 Goal of ${kes(g)} reached!` : `${kes(r2(g - s))} more to reach ${kes(g)}`)
    : (own ? '<a href="#" onclick="setGoal();return false">🎯 Set a daily goal</a>' : '');
  if (g && s >= g) celebrate();
  if (!S.cuDone) setTimeout(countUp, 0);
  return `<div class="mh card"><div class="mhr${own ? ' tap' : ''}" ${own ? 'onclick="setGoal()" title="Daily goal"' : ''}>${ring(g ? s / g : 0)}<span>${g ? Math.min(999, Math.round(s / g * 100)) + '%' : '🎯'}</span></div>
  <div class="mht"><small>Sales today</small><b class="cu" data-v="${s}">${kes(s)}</b>${chip}<small>${R.sales_count || 0} sale(s)${goalLine ? ' · ' + goalLine : ''}</small></div></div>`;
}
// The big number counts up the first time it is shown in a session.
function countUp() {
  const el = document.querySelector('.mh .cu'); if (!el || S.cuDone) return; S.cuDone = true;
  const v = +el.dataset.v; if (!v) return; const t0 = performance.now(), from = v * 0.6;
  const step = (t) => { const k = Math.min(1, (t - t0) / 700), e = 1 - Math.pow(1 - k, 3); if (!el.isConnected) return;
    el.textContent = kes(Math.round(from + (v - from) * e)); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
function celebrate() {
  const k = 'duka:goalhit:' + (S.shop && S.shop.id) + ':' + today(); if (lsGet(k)) return; lsSet(k, '1');
  setTimeout(() => {
    const box = document.createElement('div'); box.className = 'confetti'; box.setAttribute('aria-hidden', 'true');
    const cols = ['#e2a65b', '#5fb37a', '#d9786a', '#6fa8dc', '#f3d36b'];
    box.innerHTML = Array.from({ length: 60 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${cols[i % 5]};animation-delay:${(Math.random() * 0.5).toFixed(2)}s;transform:rotate(${Math.round(Math.random() * 360)}deg)"></i>`).join('');
    document.body.appendChild(box); setTimeout(() => box.remove(), 2800); toast('🎉 Daily goal reached!');
  }, 200);
}

// ---------- Best seller ----------
function bestSeller(R) {
  const t = (R && R.top_items || [])[0]; if (!t || !reports()) return '';
  return `<div class="bs card"><span>⭐ Best seller${isTodayRange() ? ' today' : ''}</span><b>${pEmo(t)} ${esc(t.name)} ×${fq(t.qty)}</b></div>`;
}

// ---------- This month Duka kept track of… (owners) ----------
async function loadMonth() {
  if (!S.shop || S.role != 'owner' || (S.monthAt && Date.now() - S.monthAt < 3e5)) return;
  const sid = S.shop.id, t = today(), f = t.slice(0, 8) + '01';
  const [m, mv] = await Promise.all([sb.rpc('shop_report', { p_shop: sid, p_from: f, p_to: t }),
    sb.from('stock_movements').select('product_id,change').eq('shop_id', sid).eq('reason', 'stocktake').gte('created_at', f).limit(2000)]);
  if (m.error || !m.data) return;
  const cost = {}; S.products.forEach((p) => (cost[p.id] = +p.buy_price || 0));
  const missing = ((mv && mv.data) || []).filter((x) => +x.change < 0).reduce((a, x) => a - x.change * (cost[x.product_id] || 0), 0);
  S.month = { collected: r2(+m.data.debt_cash + +m.data.debt_mpesa), missing: r2(missing) }; S.monthAt = Date.now();
}
function savedCard() {
  const M = S.month; if (!M || S.role != 'owner') return '';
  const still = owed(), total = r2(M.collected + still + M.missing); if (!total) return '';
  const fee = PLANS[S.shop.plan] ? PLANS[S.shop.plan].m : PLANS.standard.m, x = Math.floor(total / fee);
  return `<div class="card sv"><small>This month Duka kept track of</small><b>${kes(total)}</b>
  <small>${x >= 2 ? `That is ${x}× what Duka costs you.` : 'Money that is easy to lose without records.'}</small>
  <div class="svg"><div>💵<b>${kes(M.collected)}</b><small>debts collected</small></div><div>📒<b>${kes(still)}</b><small>still owed, written down</small></div><div>🔍<b>${kes(M.missing)}</b><small>missing stock found</small></div></div>
  ${M.missing || isSimple() ? '' : '<p class="lb" style="margin:10px 0 0"><a href="#" onclick="stocktake();return false">📋 Count your shelves to find missing stock →</a></p>'}</div>`;
}

// ---------- Sign-in page: a live preview of a shop's day ----------
function authPreview() {
  return `<div class="pv card" aria-hidden="true"><div class="mh"><div class="mhr">${ring(0.72)}<span id="pvp">72%</span></div>
  <div class="mht"><small>Sales today</small><b id="pvs">KES 3,514</b><span class="chip up">▲ 20% vs last week</span><small>Profit KES 561 · Owed to you KES 5,080</small></div></div>
  <div id="pvl"><div class="row"><span>🍞 Bread ×2</span><b>KES 130</b></div><div class="row"><span>🫗 Cooking oil</span><b>KES 320</b></div></div></div>`;
}
let PV_T = null;
function startPreview() {
  clearInterval(PV_T); let s = 3514, n = 0;
  const items = [['🥛 Milk ×2', 120], ['🍬 Sugar 1kg', 180], ['🍞 Bread', 65], ['🧼 Bar soap', 110], ['🥤 Soda ×3', 180], ['🌾 Maize flour', 165], ['🥚 Eggs ×6', 96]];
  PV_T = setInterval(() => {
    const L = document.getElementById('pvl'); if (!L) return clearInterval(PV_T);
    const [t, v] = items[n++ % items.length]; s += v;
    L.insertAdjacentHTML('afterbegin', `<div class="row pvn"><span>${t}</span><b>KES ${v}</b></div>`); while (L.children.length > 2) L.lastElementChild.remove();
    document.getElementById('pvs').textContent = kes(s);
    const p = Math.min(1, s / 5000); document.getElementById('pvp').textContent = Math.round(p * 100) + '%';
    const c = document.querySelector('.pv .rf'); if (c) c.setAttribute('stroke-dashoffset', (2 * Math.PI * 34 * (1 - p)).toFixed(1));
    if (s > 4900) s = 3514;
  }, 1800);
}
