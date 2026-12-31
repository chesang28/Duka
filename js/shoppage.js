// Duka · Online shop page (owner): dukaapp.co.ke/s/<name>. Customers see products with a selling price, photos and
// prices (never buying prices or stock numbers) and send their order on WhatsApp. Off until the owner turns it on.
// Plain browser script: loaded in order by index.html and shares the page's global scope.
const PAGE_HOST = 'dukaapp.co.ke/s/';
const pageUrl = () => 'https://' + PAGE_HOST + (S.shop.page_slug || '');
const slugify = (t) => fold(t).replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'my-shop';
const pageLine = () => (S.shop.page_on && S.shop.page_slug ? PAGE_HOST + S.shop.page_slug : 'Customers see your prices and order on WhatsApp');
function pageForm() {
  const h = S.shop, on = !!h.page_on, sl = h.page_slug || slugify(h.name), shown = S.products.filter((p) => +p.sell_price > 0).length; closeEdit();
  document.body.insertAdjacentHTML('beforeend', `<div class="modal" onclick="if(event.target==this)closeEdit()"><div class="sheet"><h3>🛍️ Online shop page</h3>
  <p class="lb">A page with your products, photos and prices. Customers tap what they want and send you the order on WhatsApp. Buying prices and stock numbers are never shown.</p>
  <label class="row" style="cursor:pointer"><span>Show my shop page</span><input id="pgo" type="checkbox" style="width:22px;height:22px;margin:0" ${on ? 'checked' : ''}></label>
  <label class="lb">Your link</label><div class="ib"><span class="lb" style="white-space:nowrap;margin:0 4px 0 0">${PAGE_HOST}</span><input id="pgs" maxlength="40" value="${esc(sl)}" autocapitalize="none" oninput="this.value=this.value.toLowerCase().replace(/[^a-z0-9-]/g,'')"></div>
  <p class="lb">${shown} product(s) have a selling price and will show.${(S.products.length - shown) ? ` ${S.products.length - shown} without a price stay hidden.` : ''}${h.boss_whatsapp || h.phone ? '' : ' Add your phone in Shop details so orders reach your WhatsApp.'}</p>
  ${on && h.page_slug ? `<div class="m"><button onclick="pageCopy(this)">📋 Copy link</button><button onclick="window.open('https://wa.me/?text='+encodeURIComponent('See our prices and order here: '+pageUrl()),'_blank')">📣 Share</button><button onclick="window.open(pageUrl(),'_blank')">Open</button></div>` : ''}
  <div class="m"><button onclick="closeEdit()">Close</button><button class="p" onclick="savePage(this)">Save</button></div></div></div>`);
}
async function savePage(btn) {
  const on = $('#pgo').checked, sl = $('#pgs').value.trim();
  if (!/^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/.test(sl)) return alert('Use 3 to 40 letters, numbers or dashes, like nakim or signature-mens-wear');
  btn.disabled = true;
  const u = { page_on: on, page_slug: sl }, { error } = await sb.from('shops').update(u).eq('id', S.shop.id);
  if (error) { btn.disabled = false; return alert(/page_slug_key|duplicate/i.test(error.message) ? 'That link is taken. Try another name.' : /page_slug_format/.test(error.message) ? 'That link name cannot be used. Try another.' : error.message); }
  Object.assign(S.shop, u); const m = (S.members || []).find((x) => x.shops.id == S.shop.id); if (m) Object.assign(m.shops, u);
  saveCache(); render(); toast(on ? '✓ Your shop page is on' : 'Shop page off'); pageForm();
}
async function pageCopy(btn) { try { await navigator.clipboard.writeText(pageUrl()); } catch (e) { prompt('Copy your link', pageUrl()); return; } btn.textContent = '✓ Copied'; setTimeout(() => { btn.textContent = '📋 Copy link'; }, 1500); }
