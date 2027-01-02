// Duka · Cancelled-sale alerts on the owner's phone (push notifications, free). The database tells the push-void
// function when staff cancel a sale; it sends a notification to every phone where the owner turned alerts on.
// Plain browser script: loaded in order by index.html and shares the page's global scope.
const pushOk = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent), standalone = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone;
const b64u = (s) => { const p = '='.repeat((4 - (s.length % 4)) % 4), r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from([...r].map((c) => c.charCodeAt(0))); };
async function pushSub() { try { const r = await navigator.serviceWorker.ready; return await r.pushManager.getSubscription(); } catch (e) { return null; } }
const alertsLine = () => (lsGet('duka:alerts') == 'on' ? 'On for this phone' : 'Know at once when staff cancel a sale');
async function alertsForm() {
  closeEdit(); const sub = pushOk() ? await pushSub() : null, on = !!sub && Notification.permission == 'granted';
  const why = S.demo ? 'Alerts work in your own shop. Create your free shop to turn them on.'
    : !pushOk() ? (isIOS() && !standalone() ? 'On iPhone: tap Share → Add to Home Screen, open Duka from there, then turn alerts on.' : 'This browser cannot show alerts. Use Chrome on Android.')
    : Notification.permission == 'denied' ? 'Notifications are blocked for Duka. Allow them in your phone settings (Site settings → Notifications), then come back.' : '';
  document.body.insertAdjacentHTML('beforeend', `<div class="modal" onclick="if(event.target==this)closeEdit()"><div class="sheet"><h3>🔔 Cancel alerts</h3>
  <p class="lb">Get a notification on this phone the moment a staff member cancels a sale: who, how much and what. It works even when Duka is closed, and it is free.</p>
  ${why ? `<div class="card"><small>${esc(why)}</small></div>` : on ? `<div class="card"><span class="pn">✅ Alerts are on for this phone</span><small>Turn them on on every phone you use.</small></div>
  <div class="m"><button onclick="alertsTest(this)">Send a test alert</button><button onclick="alertsOff(this)">Turn off</button></div>`
    : `<p><button class="p" style="width:100%" onclick="alertsOn(this)">Turn on alerts on this phone</button></p>`}
  <div class="m"><button onclick="closeEdit()">Close</button></div></div></div>`);
}
async function alertsOn(btn) {
  btn.disabled = true; btn.textContent = 'Turning on…';
  try {
    if (await Notification.requestPermission() != 'granted') throw new Error('Allow notifications to get alerts.');
    let { data: key } = await sb.rpc('push_public_key');
    if (!key) { const r = await fetch(SUPABASE_URL + '/functions/v1/push-void?key=1'); key = (await r.json()).public_key; }
    const reg = await navigator.serviceWorker.ready;
    const sub = (await reg.pushManager.getSubscription()) || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(key) }));
    const j = sub.toJSON(), { error } = await sb.from('push_subscriptions').insert({ endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth });
    if (error && error.code != '23505') throw error;
    lsSet('duka:alerts', 'on'); toast('✓ Alerts on'); await alertsTest(null); alertsForm();
  } catch (e) { btn.disabled = false; btn.textContent = 'Turn on alerts on this phone'; alert(e.message || e); }
}
async function alertsTest(btn) {
  if (btn) btn.disabled = true;
  const { data, error } = await sb.functions.invoke('push-void', { body: { test: true } });
  if (btn) btn.disabled = false;
  if (error || !data || !data.sent) return alert('The test alert did not arrive. Turn alerts off and on again.');
  if (btn) toast('✓ Test alert sent');
}
async function alertsOff(btn) {
  btn.disabled = true; const sub = await pushSub();
  if (sub) { await sb.from('push_subscriptions').delete().eq('endpoint', sub.endpoint); try { await sub.unsubscribe(); } catch (e) { /* ignore */ } }
  lsSet('duka:alerts', 'off'); toast('Alerts off'); alertsForm();
}
// Today (owner): today's cancelled sales, so none go unnoticed even without alerts.
function voidedCard() {
  if (S.role != 'owner') return '';
  const L = (S.sales || []).filter((s) => s.voided && nbDate(s.created_at) == today());
  if (!L.length) return '';
  const tot = L.reduce((a, s) => a + +s.total, 0);
  return `<div class="card vcard"><span class="pn">⚠ ${L.length} sale(s) cancelled today · ${kes(r2(tot))}</span><small>${L.slice(0, 4).map((s) => `${hm(s.created_at)} ${kes(s.total)}`).join(' · ')}${L.length > 4 ? ' …' : ''}</small>
  ${lsGet('duka:alerts') == 'on' ? '' : `<p><button class="s" onclick="alertsForm()">🔔 Alert me when this happens</button></p>`}</div>`;
}
