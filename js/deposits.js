// Duka · Deposits ("lipa pole pole"): the customer pays part now, the shop keeps the items aside (out of stock),
// more payments come in over time, and the customer collects when it is fully paid. Cancel puts the items back.
// The database does the work (layaway_create / layaway_pay / layaway_collect / layaway_cancel), so it needs internet.
const layPaid = (l) => r2((l.layaway_payments || []).reduce((a, p) => a + +p.amount, 0));
const layBal = (l) => r2(+l.total - layPaid(l));
const layCust = (l) => S.customers.find((c) => c.customer_id == l.customer_id) || { name: 'Customer', phone: '' };
const layItems = (l) => (l.items || []).map((i) => `${i.name} ×${fq(i.qty)}`).join(', ');
const layDays = (l) => Math.max(0, Math.floor((Date.now() - new Date(l.created_at)) / 864e5));

async function loadLays() {
  if (!S.shop || S.shop.id == null) return;
  const { data, error } = await sb.from('layaways').select('*,layaway_payments(amount,method,created_at)').eq('shop_id', S.shop.id).eq('status', 'open').order('created_at');
  S.lays = error ? (S.lays || []) : (data || []);
}

// Cart: the deposit box under the payment buttons
function depositBox() {
  return `<div class="g"><input id="dep" type="number" step="any" inputmode="decimal" placeholder="Deposit paid now (KES)" value="${esc(S.dep || '')}" oninput="S.dep=this.value">
  <select onchange="S.depm=this.value"><option value="cash">💵 Cash</option><option value="mpesa" ${S.depm == 'mpesa' ? 'selected' : ''}>📱 M-Pesa</option></select></div>
  <p class="lb">The items are kept aside for the customer. They pay the rest bit by bit and collect when it is fully paid (Debts → Kept aside).</p>`;
}

async function depositCheckout() {
  if (!navigator.onLine) return alert('Deposits need internet. Connect and try again.');
  if (!S.cust) return alert('Choose the customer first');
  const t = total(), dep = +S.dep;
  if (!(dep > 0)) return alert('Type the deposit the customer is paying now');
  if (dep > t) return alert(`The deposit is more than the total (${kes(t)}).`);
  const items = Object.entries(S.cart).map(([id, q]) => ({ p: S.products.find((x) => x.id == id), q }));
  const over = items.filter(({ p, q }) => q > p.stock_qty);
  if (over.length && !confirm('Not enough stock: ' + over.map(({ p }) => p.name + ' (' + p.stock_qty + ' left)').join(', ') + '. Keep aside anyway?')) return;
  let code = null; if (S.depm == 'mpesa') { code = prompt('M-Pesa code (optional)'); if (code === null) return; code = code.trim().toUpperCase() || null; }
  const btn = $('.sellbtn'); if (btn) btn.disabled = true;
  const { data: id, error } = await sb.rpc('layaway_create', { p_shop: S.shop.id, p_customer: S.cust, p_items: items.map(({ p, q }) => ({ product_id: p.id, qty: q, unit_price: price(p) })),
    p_deposit: dep, p_method: S.depm || 'cash', p_mpesa_code: code, p_discount: discAmt(), p_note: null });
  if (btn) btn.disabled = false;
  if (error) return alert(error.message);
  const cust = S.cust;
  S.cart = {}; S.pr = {}; S.disc = null; S.dep = ''; S.depm = 'cash'; S.cust = ''; S.method = 'cash'; S.q = '';
  try { await load(); saveCache(); } catch (e) { /* shown on next load */ }
  render(); const l = (S.lays || []).find((x) => x.id == id);
  if (l) laySlip(l, `Kept aside ✔`); else toast('✓ Kept aside for ' + ((S.customers.find((c) => c.customer_id == cust) || {}).name || 'the customer'));
}

// Debts tab: everything kept aside
function laysSection() {
  const L = S.lays || []; if (!L.length) return '';
  const paid = r2(L.reduce((a, l) => a + layPaid(l), 0)), bal = r2(L.reduce((a, l) => a + layBal(l), 0));
  return `<h3 class="layh">🧾 Kept aside <span class="chip up">${L.length}</span></h3><p class="lb">Paid ${kes(paid)} · still to pay ${kes(bal)}</p>
  ${L.map((l) => { const c = layCust(l), p = layPaid(l), b = layBal(l), d = layDays(l), pc = Math.min(100, Math.round(p / l.total * 100));
    return `<div class="card lay"><div class="lyh"><b>${esc(c.name)}</b><small class="${d > 30 ? 'low' : ''}">${d ? d + ' day(s) ago' : 'today'}${d > 30 ? ' ⚠' : ''}</small></div>
    <small class="lyi">${esc(layItems(l))}</small>
    <div class="pbar"><i style="width:${Math.max(3, pc)}%"></i></div>
    <div class="lyh"><small>Paid <span class="lyp">${kes(p)}</span> of ${kes(l.total)}</small><b class="${b > 0 ? '' : 'ok'}">${b > 0 ? 'Balance ' + kes(b) : '✓ Fully paid'}</b></div>
    <div class="aact">${b > 0 ? `<button class="p" onclick="layPay('${l.id}')">+ Payment</button>` : `<button class="p" onclick="layCollect('${l.id}')">✅ Hand over</button>`}
    <button class="s" onclick="laySlip(S.lays.find(x=>x.id=='${l.id}'))">💬 Send</button>${can('void') ? `<button class="s" onclick="layCancel('${l.id}')">Cancel</button>` : ''}</div></div>`; }).join('')}`;
}

function layPay(id) {
  const l = S.lays.find((x) => x.id == id), b = layBal(l); closeEdit();
  document.body.insertAdjacentHTML('beforeend', `<div class="modal" onclick="if(event.target==this)closeEdit()"><div class="sheet"><h3>Payment · ${esc(layCust(l).name)}</h3>
  <p class="lb">${esc(layItems(l))}<br>Balance ${kes(b)}</p>
  <input id="lpa" type="number" step="any" inputmode="decimal" value="${b}" placeholder="Amount (KES)">
  <div class="g"><select id="lpm" onchange="$('#lpc').style.display=this.value=='mpesa'?'':'none'"><option value="cash">💵 Cash</option><option value="mpesa">📱 M-Pesa</option></select><input id="lpc" placeholder="M-Pesa code (optional)" style="display:none;text-transform:uppercase"></div>
  <div class="m"><button onclick="closeEdit()">Cancel</button><button class="p" onclick="laySavePay('${id}',this)">Save payment</button></div></div></div>`);
}
async function laySavePay(id, btn) {
  const amt = +$('#lpa').value, l = S.lays.find((x) => x.id == id);
  if (!(amt > 0)) return alert('Type the amount'); if (amt > layBal(l)) return alert(`That is more than the balance (${kes(layBal(l))}).`);
  btn.disabled = true;
  const { data: left, error } = await sb.rpc('layaway_pay', { p_layaway: id, p_amount: amt, p_method: $('#lpm').value, p_mpesa_code: $('#lpc').value.trim() || null });
  btn.disabled = false; if (error) return alert(error.message);
  closeEdit(); await loadLays(); try { await loadReport(); } catch (e) { /* ignore */ } render();
  const n = S.lays.find((x) => x.id == id); if (n) laySlip(n, +left > 0 ? `✓ ${kes(amt)} received` : '✓ Fully paid: ready to hand over');
}
async function layCollect(id) {
  const l = S.lays.find((x) => x.id == id);
  if (!confirm(`Hand over ${layItems(l)} to ${layCust(l).name}?`)) return;
  const { error } = await sb.rpc('layaway_collect', { p_layaway: id }); if (error) return alert(error.message);
  try { await load(); saveCache(); } catch (e) { /* ignore */ } render(); toast('✓ Handed over');
}
function layCancel(id) {
  const l = S.lays.find((x) => x.id == id), p = layPaid(l); closeEdit();
  document.body.insertAdjacentHTML('beforeend', `<div class="modal" onclick="if(event.target==this)closeEdit()"><div class="sheet"><h3>Cancel · ${esc(layCust(l).name)}</h3>
  <p class="lb">${esc(layItems(l))} go back to stock. The customer has paid ${kes(p)}.</p>
  ${p > 0 ? `<button class="p" style="width:100%;margin:4px 0" onclick="layDoCancel('${id}',true)">↩ Give back ${kes(p)} from the drawer</button>
  <button style="width:100%;margin:4px 0" onclick="layDoCancel('${id}',false)">Keep the ${kes(p)} (customer agreed)</button>` : `<button class="p" style="width:100%" onclick="layDoCancel('${id}',true)">Cancel it</button>`}
  <p><button style="width:100%" onclick="closeEdit()">Back</button></p></div></div>`);
}
async function layDoCancel(id, refund) {
  const { error } = await sb.rpc('layaway_cancel', { p_layaway: id, p_refund: refund }); if (error) return alert(error.message);
  closeEdit(); try { await load(); saveCache(); } catch (e) { /* ignore */ } render(); toast(refund ? '✓ Cancelled and refunded' : '✓ Cancelled, deposit kept');
}

// A slip the shop can send on WhatsApp: what is kept aside, paid so far and the balance.
function layText(l) {
  const c = layCust(l), b = layBal(l);
  return [`${S.shop.name}`, `Kept aside for ${c.name}:`, ...(l.items || []).map((i) => `• ${i.name} ×${fq(i.qty)} @ ${kes(i.unit_price)}`),
    ...(+l.discount ? [`Discount: -${kes(l.discount)}`] : []), `Total: ${kes(l.total)}`, `Paid so far: ${kes(layPaid(l))}`,
    b > 0 ? `Balance: ${kes(b)}` : 'Fully paid. Come and collect your items. Asante!', ...(b > 0 && payLine() ? ['', payLine()] : [])].join('\n');
}
function laySlip(l, title) {
  if (!l) return; closeEdit(); const ph = waNum(layCust(l).phone);
  document.body.insertAdjacentHTML('beforeend', `<div class="modal" onclick="if(event.target==this)closeEdit()"><div class="sheet"><h3>${esc(title || 'Deposit slip')}</h3>
  <pre class="rc lslip" data-nt>${esc(layText(l))}</pre>
  <div class="m"><button onclick="closeEdit()">Close</button><a style="flex:1" href="https://wa.me/${ph}?text=${encodeURIComponent(layText(l))}" target="_blank" rel="noopener"><button class="p" style="width:100%">Send on WhatsApp</button></a></div></div></div>`);
}
