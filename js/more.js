// Duka · More tab: a profile card, quick switches and a grid of tiles.
// Each tile opens its own page (S.mp) with a Back button; tapping the More tab again goes back to the tiles.
const stripH3 = (h) => String(h || '').trim().replace(/^<h3[^>]*>[\s\S]*?<\/h3>/, '');

function shopDetails() {
  const main = !S.shop.is_branch;
  return `<div class="row"><div>${esc(S.shop.name)}<small>${esc(S.shop.phone || 'No phone')} · KRA PIN ${esc(S.shop.kra_pin || 'not set')}</small></div><button class="s" onclick="shopForm()">Edit</button></div>
  <div class="row"><div>How customers pay you<small>${payLine() ? esc(payLine()) : 'Not set. Shown on receipts and debt reminders.'}</small></div><button class="s" onclick="shopForm()">Edit</button></div>
  <div class="row"><div>Receipt message<small>${esc(footer())}</small></div><button class="s" onclick="shopForm()">Edit</button></div>
  <p><button class="s" onclick="testPrint()">🖨 Print a test receipt</button></p>
  ${S.shop.plan == 'premium' && main ? `<div class="row"><div>Branches<small>${S.shop.branches || 0} of 2 extra shops used</small></div>${(S.shop.branches || 0) < 2 ? '<button class="s" onclick="addBranch()">Add branch</button>' : ''}</div>` : ''}`;
}

// Every page the More tab offers. b = page body, f = action instead of a page, hidden = no tile.
function morePages() {
  const own = S.role == 'owner', main = own && !S.shop.is_branch, simple = isSimple(), r = S.refs || {}, n = (S.invites || []).length;
  const P = [];
  if (own) P.push({ k: 'shop', i: '🏪', t: 'Shop details', s: payLine() || 'Name, phone and receipts', b: shopDetails });
  if (own) P.push({ k: 'team', i: '👥', t: simple ? 'Staff' : 'Staff and cash counts', s: n ? `${n} staff` : 'Add your helpers', b: () => staffView() + (simple ? '' : cashCountHistory()) });
  if (own && (svcShop() || (S.workers || []).length)) P.push({ k: 'workers', i: '✂️', t: 'Workers and pay', s: (S.workers || []).length ? `${activeWorkers().length} worker(s)` : 'Commission for attendants', f: 'workersOpen()', b: workersPage });
  if (own) P.push({ k: 'alerts', i: '🔔', t: 'Cancel alerts', s: alertsLine(), f: 'alertsForm()' });
  if (main) P.push({ k: 'page', i: '🛍️', t: 'Online shop page', s: pageLine(), f: 'pageForm()' });
  if (own) P.push({ k: 'loyalty', i: '⭐', t: 'Loyalty points', s: loyaltyLine(), f: 'loyaltyForm()' });
  if (own) P.push({ k: 'data', i: '📤', t: 'Download your data', s: 'Sales, stock, customers', b: exportButtons });
  if (referralCard()) P.push({ k: 'invite', i: '🎁', t: 'Invite and earn', s: `${r.signed_up || 0} joined · ${r.rewarded || 0} free month(s)`, b: () => stripH3(referralCard()) });
  if (main) P.push({ k: 'paid', i: '💳', t: 'Duka payments', s: 'What you have paid', f: 'payHistory()' });
  P.push({ k: 'pw', i: '🔑', t: 'Password', s: 'Change your password', f: 'pwForm()' });
  if (own) P.push({ k: 'rc', i: '🛟', t: 'Recovery code', s: S.rcDate ? 'Saved ' + String(S.rcDate).slice(0, 10) : 'Not made yet', f: 'newRecovery()' });
  P.push({ k: 'help', i: '❓', t: 'How do I…?', s: 'Quick answers', b: () => stripH3(helpSection()) });
  P.push({ k: 'wa', i: '💬', t: 'WhatsApp us', s: PAY_TO, f: `window.open('https://wa.me/${SUPPORT_PHONE}','_blank')` });
  if (main) P.push({ k: 'delete', i: '🗑', t: 'Delete my shop', hidden: true, b: deleteZone });
  return P;
}
function moreOpen(k) { S.mp = k; render(); try { scrollTo(0, 0); } catch (e) { /* ignore */ } }

function profileCard() {
  const own = S.role == 'owner', pu = S.shop.paid_until;
  const left = pu ? Math.ceil((new Date(pu + 'T23:59:59+03:00') - Date.now()) / 864e5) : null;
  const warn = left != null && left <= 5, showLeft = left != null && left <= 60;
  return `<div class="card prof"><div class="pa" aria-hidden="true">${esc((S.shop.name || 'D').trim().charAt(0).toUpperCase())}</div>
  <div class="pi"><b>${esc(S.shop.name)}</b><small>${esc(who(S.email))} · ${own ? 'Owner' : 'Staff'}</small></div></div>
  <div class="card planc"><div class="ph"><span class="chip ${warn ? 'dn' : 'up'}">${esc(planName(S.shop.plan))}${S.shop.is_branch ? ' (from main shop)' : ''}</span>
  <small class="${warn ? 'low' : ''}">${showLeft ? (left > 0 ? `${left} day(s) left` : 'Expired') : ''}</small></div>
  ${showLeft ? `<div class="pbar"><i style="width:${Math.max(3, Math.min(100, Math.round(left / 30 * 100)))}%"></i></div>` : ''}
  <div class="ph"><small>Paid until ${esc(pu || '-')}</small>${own && !S.shop.is_branch ? '<button class="s" onclick="showPlans()">Renew / upgrade</button>' : ''}</div></div>`;
}

function quickSwitches() {
  const own = S.role == 'owner', simple = isSimple();
  return `<div class="qs"><button onclick="toggleTheme()"><i>🌗</i><span>Light / dark</span></button>
  <button onclick="setLang(LANG=='sw'?'en':'sw')"><i>🌐</i><span>${LANG == 'sw' ? 'English' : 'Kiswahili'}</span></button>
  ${own ? `<button onclick="setMode('${simple ? 'full' : 'simple'}')"><i>${simple ? '🧰' : '⚡'}</i><span>${simple ? 'Show all tools' : 'Make it simple'}</span></button>` : ''}</div>
  ${own ? `<p class="lb qsn">${simple ? 'Simple mode: only the everyday screens.' : 'Full mode: every tool is shown.'}</p>` : ''}`;
}

VIEWS.more = () => {
  const P = morePages(), p = S.mp && P.find((x) => x.k == S.mp && x.b);
  if (p) return `<div class="mph"><button class="s" onclick="moreOpen(null)">‹ Back</button><h2>${p.i} <span>${p.t}</span></h2></div>${p.b()}`;
  const main = S.role == 'owner' && !S.shop.is_branch;
  const rcNudge = S.role == 'owner' && !S.demo && S.rcDate === null ? `<div class="card ob rcn"><span class="pn">🛟 Make your recovery code</span><small>If you forget your password, this code lets you reset it yourself, free. It takes 10 seconds.</small><button class="p" onclick="newRecovery()">Make my code</button></div>` : '';
  return `${S.members && S.members.length > 1 ? shopSwitcher() : ''}${profileCard()}${rcNudge}${quickSwitches()}
  <div class="mt">${P.filter((x) => !x.hidden).map((x) => `<button class="tile" onclick="${x.f || `moreOpen('${x.k}')`}"><i>${x.i}</i><b>${x.t}</b><small>${esc(x.s)}</small></button>`).join('')}</div>
  <p><button style="width:100%" onclick="logout()">Log out</button></p><p class="lb ver">Duka ${APP_VERSION}</p>
  ${main ? `<p><button class="lnk" onclick="moreOpen('delete')">Delete my shop</button></p>` : ''}`;
};
