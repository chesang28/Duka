// Duka · Workers and commission (barbers, stylists, attendants). Workers need no login: the person at the counter
// picks "Done by" on each sale. The database works out each job's commission from the worker's rate (duka_27).
// Plain browser script: loaded in order by index.html and shares the page's global scope.
const activeWorkers = () => (S.workers || []).filter((w) => w.active !== false).sort((a, b) => a.name.localeCompare(b.name));
async function loadWorkers() {
  const { data, error } = await sb.from('workers').select('*').eq('shop_id', S.shop.id).order('name');
  if (error) throw error; S.workers = data || [];
}
// Nairobi dates for Today / This week (from Monday) / This month
function wRange(k) {
  const t = today(), d = new Date(t + 'T12:00:00');
  if (k == 'week') { d.setDate(d.getDate() - (d.getDay() + 6) % 7); return [d.toISOString().slice(0, 10), t]; }
  if (k == 'month') return [t.slice(0, 8) + '01', t];
  return [t, t];
}
async function loadEarnings(k) {
  const [f, t] = wRange(k || S.wPer || 'today'), { data, error } = await sb.rpc('worker_earnings', { p_shop: S.shop.id, p_from: f, p_to: t });
  if (error) throw error; S.wEarn = data || [];
}
// Cart: who did the job (applies to every service in this sale)
function workerPick() {
  const W = activeWorkers(); if (!W.length) return '';
  return `<select id="wpick" onchange="S.worker=this.value"><option value="">✂️ Done by… (optional)</option>${W.map((w) => `<option value="${w.id}" ${S.worker == w.id ? 'selected' : ''}>${esc(w.name)}</option>`).join('')}</select>`;
}
// More → Workers and commission (owner)
async function workersOpen(k) {
  S.wPer = k || S.wPer || 'today';
  try { await loadWorkers(); await loadEarnings(S.wPer); } catch (e) { if (!isNet(e)) return alert(e.message || e); }
  moreOpen('workers');
}
function workersPage() {
  const W = (S.workers || []).slice().sort((a, b) => (b.active !== false) - (a.active !== false) || a.name.localeCompare(b.name)), E = {};
  (S.wEarn || []).forEach((e) => { E[e.worker_id] = e; });
  const tot = (S.wEarn || []).reduce((a, e) => a + +e.commission, 0), per = S.wPer || 'today';
  const chips = [['today', 'Today'], ['week', 'This week'], ['month', 'This month']].map(([k, l]) => `<button class="s${per == k ? ' on' : ''}" onclick="workersOpen('${k}')">${l}</button>`).join('');
  const rows = W.map((w) => { const e = E[w.id] || { jobs: 0, sales: 0, commission: 0 };
    return `<div class="row"><div>${esc(w.name)}${w.active === false ? ' <small>(stopped)</small>' : ''}<small>${+e.jobs} job(s) · ${kes(e.sales)} · ${fq(+w.commission_pct)}%</small></div><div class="act"><b>${kes(e.commission)}</b> <button class="s" onclick="workerForm('${w.id}')">Edit</button></div></div>`; }).join('');
  return `<p class="lb">Pick "Done by" when you sell a service. Duka adds up each worker's jobs and pay.</p>
  <div class="chips">${chips}</div>
  ${W.length ? `<div class="card"><small>To pay for ${per == 'today' ? 'today' : per == 'week' ? 'this week' : 'this month'}</small><b>${kes(r2(tot))}</b></div>${rows}
  <div class="m"><button onclick="workerForm()">+ Add worker</button><button class="p" onclick="shareEarnings()">Send on WhatsApp</button></div>`
    : `<div class="card"><span class="pn">Add your barbers, stylists or attendants</span><small>They do not need a phone or login. Set each one's commission, for example 40% of every job.</small><p><button class="p" onclick="workerForm()">+ Add worker</button></p></div>`}`;
}
function workerForm(id) {
  const w = id ? (S.workers || []).find((x) => x.id == id) : null; closeEdit();
  document.body.insertAdjacentHTML('beforeend', `<div class="modal" onclick="if(event.target==this)closeEdit()"><div class="sheet"><h3>${w ? 'Edit worker' : 'Add worker'}</h3>
  <input id="wn" maxlength="80" placeholder="Name e.g. Brian" value="${esc(w ? w.name : '')}"><input id="wp" type="tel" maxlength="30" placeholder="Phone (optional)" value="${esc(w && w.phone || '')}">
  <label class="lb">Commission: % of every job they do</label><input id="wc" type="number" inputmode="decimal" min="0" max="100" step="any" value="${w ? +w.commission_pct : 40}">
  ${w ? `<label class="row" style="cursor:pointer"><span>Still working here</span><input id="wa" type="checkbox" style="width:22px;height:22px;margin:0" ${w.active !== false ? 'checked' : ''}></label>` : ''}
  <div class="m"><button onclick="closeEdit()">Cancel</button><button class="p" onclick="saveWorker(${w ? `'${w.id}'` : 'null'},this)">Save</button></div></div></div>`);
  setTimeout(() => $('#wn') && $('#wn').focus(), 50);
}
async function saveWorker(id, btn) {
  const name = $('#wn').value.trim(), pct = +$('#wc').value;
  if (!name) return alert('Enter the worker\'s name');
  if (!(pct >= 0 && pct <= 100)) return alert('Commission is a percentage from 0 to 100');
  const u = { name, phone: $('#wp').value.trim() || null, commission_pct: r2(pct) }; if ($('#wa')) u.active = $('#wa').checked;
  btn.disabled = true;
  const { error } = id ? await sb.from('workers').update(u).eq('id', id) : await sb.from('workers').insert({ ...u, shop_id: S.shop.id });
  if (error) { btn.disabled = false; return alert(error.message); }
  closeEdit(); toast('✓ Saved'); await workersOpen(S.wPer);
}
function shareEarnings() {
  const E = {}; (S.wEarn || []).forEach((e) => { E[e.worker_id] = e; }); const per = S.wPer || 'today', [f, t] = wRange(per);
  const L = [`*${S.shop.name} · Workers' pay*`, f == t ? dLabel(f) : `${dLabel(f)} – ${dLabel(t)}`, ''];
  activeWorkers().forEach((w) => { const e = E[w.id] || { jobs: 0, sales: 0, commission: 0 }; L.push(`${w.name}: ${+e.jobs} job(s), ${kes(e.sales)} → pay ${kes(e.commission)} (${fq(+w.commission_pct)}%)`); });
  L.push('', `Total to pay: ${kes(r2((S.wEarn || []).reduce((a, e) => a + +e.commission, 0)))}`);
  window.open('https://wa.me/?text=' + encodeURIComponent(L.join('\n')), '_blank');
}
