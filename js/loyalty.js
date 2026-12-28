// Duka · Loyalty points. The owner sets how many shillings earn 1 point and what a point is worth.
// Customers earn on every sale recorded to them (cash, M-Pesa or credit) and can use points as a discount.
// The database checks every use (duka_24), so points can never go below zero.
// Plain browser script: loaded in order by index.html and shares the page's global scope.
const loyaltyOn = () => !!(S.shop && S.shop.loyalty && S.shop.loyalty.on !== false && +S.shop.loyalty.per > 0);
const ptsWorth = () => (loyaltyOn() ? +S.shop.loyalty.worth || 1 : 0);
const ptsOf = (cid) => Math.max(0, (S.pts && S.pts[cid]) || 0);
async function loadPoints() {
  if (!loyaltyOn()) { S.pts = {}; return; }
  const { data, error } = await sb.rpc('customer_points', { p_shop: S.shop.id });
  if (error) throw error;
  S.pts = {}; (data || []).forEach((r) => { S.pts[r.customer_id] = +r.earned - +r.used; });
}
// Cart: points discount, never more than the customer has or than the sale after other discounts.
const ptsAmt = () => (S.ptsUse > 0 ? Math.min(r2(S.ptsUse * ptsWorth()), r2(subtotal() - discAmt())) : 0);
function maxPtsFor(cid) { const w = ptsWorth(); return w ? Math.min(ptsOf(cid), Math.floor((subtotal() - discAmt()) / w)) : 0; }
function usePoints() { const n = maxPtsFor(S.cust); if (n < 1) return alert('Not enough points for this sale'); S.ptsUse = n; cartChanged(); }
function cartPoints() {
  if (!loyaltyOn() || S.method == 'deposit') return '';
  const pick = S.method == 'debt' ? '' : `<select onchange="if(this.value=='__new'){this.value='';customerForm(null,id=>{S.cust=id;render()})}else{S.cust=this.value;S.ptsUse=0;cartChanged()}"><option value="">⭐ Customer for points (optional)</option><option value="__new">+ New customer</option>${activeCustomers().map((c) => `<option value="${c.customer_id}" ${S.cust == c.customer_id ? 'selected' : ''}>${esc(c.name)} · ${ptsOf(c.customer_id)} pts</option>`).join('')}</select>`;
  if (!S.cust) return pick;
  const have = ptsOf(S.cust), a = ptsAmt();
  return pick + (a > 0 ? `<div class="row disc"><div>⭐ Points ${S.ptsUse}<small>${have - S.ptsUse} left after this sale</small></div><b>−${kes(a)}</b><button class="s" onclick="S.ptsUse=0;cartChanged()">✕</button></div>`
    : `<p class="lb">⭐ ${have} point(s)${have ? ' = ' + kes(r2(have * ptsWorth())) : ''}${maxPtsFor(S.cust) >= 1 ? ` <button class="s" onclick="usePoints()">Use points</button>` : ''}</p>`);
}
// Owner settings
function loyaltyForm() {
  const l = S.shop.loyalty || {}; closeEdit();
  document.body.insertAdjacentHTML('beforeend', `<div class="modal" onclick="if(event.target==this)closeEdit()"><div class="sheet"><h3>⭐ Loyalty points</h3>
  <p class="lb">Customers earn points when a sale is recorded to their name, and use them as money off. Example: 1 point for every KES 100, each point worth KES 1, gives back 1%.</p>
  <label class="row" style="cursor:pointer"><span>Turn on loyalty points</span><input id="lyo" type="checkbox" style="width:22px;height:22px;margin:0" ${loyaltyOn() ? 'checked' : ''}></label>
  <label class="lb">KES spent to earn 1 point</label><input id="lyp" type="number" inputmode="numeric" min="1" value="${+l.per || 100}">
  <label class="lb">One point is worth (KES)</label><input id="lyw" type="number" inputmode="decimal" step="any" min="0.01" value="${+l.worth || 1}">
  <div class="m"><button onclick="closeEdit()">Cancel</button><button class="p" onclick="saveLoyalty(this)">Save</button></div></div></div>`);
}
async function saveLoyalty(btn) {
  const on = $('#lyo').checked, per = Math.round(+$('#lyp').value), worth = r2(+$('#lyw').value);
  if (!(per >= 1 && per <= 100000)) return alert('Enter the shillings for 1 point (1 to 100,000)');
  if (!(worth >= 0.01 && worth <= 10000)) return alert('Enter what one point is worth (KES)');
  const loyalty = { on, per, worth }; btn.disabled = true;
  const { error } = await sb.from('shops').update({ loyalty }).eq('id', S.shop.id); if (error) { btn.disabled = false; return alert(error.message); }
  S.shop.loyalty = loyalty; const m = (S.members || []).find((x) => x.shops.id == S.shop.id); if (m) m.shops.loyalty = loyalty;
  try { await loadPoints(); } catch (e) { /* shown next load */ }
  saveCache(); closeEdit(); render(); toast(on ? '✓ Loyalty points on' : 'Loyalty points off');
}
const loyaltyLine = () => (loyaltyOn() ? `1 point per ${kes(S.shop.loyalty.per)} · 1 point = ${kes(ptsWorth())}` : 'Off. Reward customers who come back.');
