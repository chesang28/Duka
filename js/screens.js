// Duka · Tab screens, selling and checkout, receipts, stock list, deliveries.
// Plain browser script: loaded in order by index.html and shares the page's global scope.
const VIEWS={
 sell:()=>`<div class="ib"><input placeholder="Search product" value="${esc(S.q)}" oninput="S.q=this.value;$('#pl').innerHTML=plist()" onkeydown="if(event.key=='Enter')scanAdd(this)"><button class="s" onclick="scanInto(null,sellScanned)">📷</button></div><div id="pl" class="pg">${plist()}</div><div id="cart">${cartView()}</div>`,
 stock:()=>`<div class="tools"><button class="p" onclick="quickAdd()">⚡ Quick add</button><button onclick="productForm()">➕ Add one product</button>${S.products.length?'<button onclick="priceList()">📣 Share prices</button>':''}${isSimple()?'':`<button onclick="scanInto(null,stockScanned)">📷 Scan to add</button><button onclick="stocktake()">📋 Stock-take</button><button onclick="showImport()">📥 Excel</button>${S.products.length&&S.role=='owner'?`<button onclick="exportData('stock',this)">📤 Download</button>`:''}`}</div>
  ${noBuyCard()}<h3>Stock (${S.products.length})</h3>${S.products.length?`<div class="ib"><input placeholder="Search stock" value="${esc(S.sq||'')}" oninput="S.sq=this.value;$('#stl').innerHTML=stockList()">${isSimple()?'':'<button class="s" onclick="scanInto(null,stockScanned)">📷</button>'}</div>
  ${isSimple()?'':`<div class="g"><select onchange="S.ss=this.value;$('#stl').innerHTML=stockList()">${[['name','A to Z'],['low','Running low first'],['nobuy','No buying price first'],['phi','Price: highest first'],['plo','Price: lowest first'],['qty','Least stock first'],['value','Highest stock value'],...(cfg().exp?[['exp','Expiring soonest']]:[])].map(([v,l])=>`<option value="${v}" ${(S.ss||'name')==v?'selected':''}>${l}</option>`).join('')}</select>
  ${cats().length?`<select onchange="S.sc=this.value;$('#stl').innerHTML=stockList()"><option value="">All categories</option>${cats().map(c=>`<option ${S.sc==c?'selected':''}>${esc(c)}</option>`).join('')}</select>`:''}</div>`}`:''}
  <div id="stl">${stockList()}</div>`,
 debts:()=>{if(S.role=='owner'&&S.dmode=='sup'&&!isSimple())return debtSwitch()+supplierView();const d=S.customers.filter(c=>+c.balance>0),tot=d.reduce((a,c)=>a+ +c.balance,0),od=d.filter(c=>ageDays(c)>30),odv=od.reduce((a,c)=>a+ +c.balance,0),all=S.df=='all';
  return`${debtSwitch()}<div class="tools"><button class="p" onclick="customerForm()">+ Add customer</button></div>${remindCard()}${laysSection()}
  <div class="g"><div class="card">Total owed<b>${kes(r2(tot))}</b><small>${d.length} customer(s)</small></div><div class="card">Over 30 days<b class="${odv?'low':''}">${kes(r2(odv))}</b><small>${od.length} customer(s)</small></div></div>
  <div class="m"><button class="${all?'':'on'}" onclick="S.df='owe';render()">Who owes you</button><button class="${all?'on':''}" onclick="S.df='all';render()">All customers</button></div>
  ${S.customers.length?`<input placeholder="Search customers" value="${esc(S.dq||'')}" oninput="S.dq=this.value;$('#dl').innerHTML=debtList()">`:''}<div id="dl">${debtList()}</div>`},
 today:()=>{const R=S.rep,low=S.products.filter(isLow),own=S.role=='owner',simple=isSimple();
  const lowList=low.map(p=>`<div class="row">${pn(p)}<span class="low">${fq(p.stock_qty)} ${esc(p.unit)} left</span></div>`).join('')||'<p>Nothing low.</p>';
  const expiry=cfg().exp&&S.products.some(p=>p.expiry)?S.products.filter(p=>p.expiry&&p.expiry<=soon(30)).sort((a,b)=>a.expiry<b.expiry?-1:1).map(p=>`<div class="row">${pn(p)}<span class="ex">${p.expiry<=today()?'EXPIRED ':''}${p.expiry}</span></div>`).join('')||'<p>Nothing expiring soon.</p>':'';
  const upsell=own?`<div class="card"><span class="pn">See your profit, stock value and best sellers</span><small>Included in Standard and Premium.</small><p><button class="s" onclick="showPlans()">Upgrade</button></p></div>`:'';
  return`${S.members&&S.members.length>1?shopSwitcher():''}<div class="hero"><small>${new Date().toLocaleDateString('en-KE',{weekday:'long',day:'numeric',month:'long',timeZone:'Africa/Nairobi'})}</small><h2>Habari, ${esc(S.shop.name)} 👋</h2></div>
  ${planEndCard()}${onboardingCard()}${voidedCard()}${remindCard(true)}${lowCard()}${simple?'':periodPicker()}${R?moneyHero(R,S.repPrev):''}
  <div class="qa"><button onclick="go('sell')"><i>🛒</i><span>New sale</span></button><button onclick="go('debts')"><i>📒</i><span>Debts</span></button>${own?`<button onclick="go('stock')"><i>📦</i><span>Stock</span></button>`:''}${!simple&&can('expenses')?'<button onclick="expenseForm()"><i>➕</i><span>+ Expense</span></button>':''}<button onclick="shareSummary()"><i>📤</i><span>${toBoss()?'Send to boss':"Send today's summary"}</span></button></div>
  ${R?bestSeller(R)+(simple?simpleCards(R):reportCards(R,S.repPrev)):'<p class="lb">Loading…</p>'}${isTodayRange()?savedCard():''}
  ${simple&&S.role!='staff'?'':sec('cash','💰 Cash and expenses',(R&&isTodayRange()?cashCheckCard(R):'')+expenseList())}
  ${simple?'':sec('charts','📊 Charts and best sellers',(R?payMixR(R):'')+(reports()?(R?trendChart(R)+topItems(R)+staffSales(R):''):upsell),true)}
  ${isTodayRange()?sec('recent','🧾 Recent sales',recent()):''}
  ${sec('low','📦 Running low',lowList+(low.length&&own&&!simple?'<p><button class="s" onclick="orderList()">📦 Order list</button></p>':''),true,low.length?`<b class="cnt">${low.length}</b>`:'')}
  ${expiry?sec('expiry','⏳ Expiry watch (30 days)',expiry):''}`},
 // More: see js/more.js
};

// Tap anywhere on a product to add it.
// Sell: products as picture tiles; a tile shows how many are already in the cart.
function plist(){const q=S.q;return S.products.filter(p=>matches(p.name+' '+(p.variant||'')+' '+(p.category||'')+' '+(p.sku||''),q)).map(p=>{const n=S.cart[p.id],low=isLow(p);
 return`<div class="row tap pt${n?' in':''}" onclick="tapAdd('${p.id}')">${n?`<b class="qn">${fq(n)}</b><button class="qm" aria-label="Remove one" onclick="event.stopPropagation();tapDec('${p.id}')">−</button>`:''}${pIcon(p)}<span class="ptn">${esc(p.name)}${p.variant?`<span class="pvr">${cdot(p.variant)}${esc(p.variant)}</span>`:cdot(p.name)}</span><b class="ptp">${kes(p.sell_price)}<small>/${esc(p.unit)}</small></b>${p.is_service?'<small>service</small>':`<small class="${low?'low':''}">${fq(p.stock_qty)} ${esc(p.unit)} left</small>`}</div>`}).join('')||'<p>No products. Add some in Stock.</p>'}
// After any cart change: redraw the cart and the tiles' counts.
function cartChanged(){$('#cart').innerHTML=cartView();const pl=$('#pl');if(pl)pl.innerHTML=plist()}
// Loose goods sold by weight, volume or length get quick amounts and "sell by money".
const LOOSE={kg:[.25,.5,1,2],L:[.25,.5,1,2],m:[.5,1,2,5],g:[100,250,500,1000],ml:[100,250,500,1000]};
const rq=n=>Math.round(n*1e4)/1e4, r2=n=>Math.round(n*100)/100;
const fq=n=>{n=+n;return{0.25:'¼',0.5:'½',0.75:'¾'}[n]||String(rq(n))};
const subtotal=()=>r2(Object.entries(S.cart).reduce((a,[id,q])=>a+q*price(S.products.find(p=>p.id==id)),0));
// Discount on the whole sale: S.disc = {p:10} (percent) or {a:100} (KES). Saved as a "Discount" line so profit stays right.
const discAmt=()=>{const d=S.disc,s=subtotal();if(!d||!s)return 0;return Math.min(s,r2(d.p!=null?s*d.p/100:d.a))};
const total=()=>r2(subtotal()-discAmt()-(typeof ptsAmt=='function'?ptsAmt():0));
function setDiscount(){if(!can('discount'))return;const s=subtotal(),v=prompt(`Discount for this sale (total ${kes(s)}).\nType an amount like 100, or a percent like 10%`,S.disc?(S.disc.p!=null?S.disc.p+'%':S.disc.a):'');
 if(v===null)return;const t=v.replace(/[\s,]/g,'').replace(/^(kes|ksh|sh)/i,'');if(!t||+t===0){S.disc=null;return cartChanged()}
 const m=t.match(/^(\d+(?:\.\d+)?)(%?)$/);if(!m)return alert('Type a number like 100, or a percent like 10%');
 const d=m[2]?{p:Math.min(100,+m[1])}:{a:+m[1]};if(!m[2]&&d.a>s)return alert(`The discount is more than the total (${kes(s)}).`);
 const cost=r2(Object.entries(S.cart).reduce((a,[id,q])=>a+q*(+S.products.find(p=>p.id==id).buy_price||0),0)),after=r2(s-(d.p!=null?s*d.p/100:d.a));
 if(after<cost&&!confirm(`After the discount you get ${kes(after)}, less than the ${kes(cost)} the items cost you. Give it anyway?`))return;
 S.disc=d;cartChanged()}
function cartView(){const e=Object.entries(S.cart);if(!e.length){S.disc=null;return''}const t=total(),d=discAmt();
 return`<button class="cbar" onclick="$('#cart').scrollIntoView({behavior:'smooth',block:'start'})"><span>🛒 ${e.length} item(s)</span><b>${kes(t)}</b><span class="go">Pay ›</span></button>
 <h3 style="display:flex;justify-content:space-between;align-items:center">Cart <button class="s" onclick="clearCart()">Clear cart</button></h3>${e.map(([id,q])=>{const p=S.products.find(x=>x.id==id),qs=LOOSE[p.unit];return`<div class="row cl"><div>${pIcon(p)}${pn(p)} × ${fq(q)} ${esc(p.unit)}<small>${kes(r2(q*price(p)))}${!p.is_service&&q>p.stock_qty?` · <span class="low">only ${fq(p.stock_qty)} in stock</span>`:''}</small>
  ${qs?`<div class="chips">${qs.map(v=>`<button class="s${+q==v?' on':''}" onclick="setQ('${id}',${v})">${fq(v)}</button>`).join('')}<button class="s" onclick="byMoney('${id}')">By KES</button></div>`:''}</div>
  <div class="qb"><button class="s" onclick="dec('${id}')">−</button><button class="s" onclick="add('${id}',true)">+</button><button class="s" onclick="setQty('${id}')">Qty</button>${can('discount')?`<button class="s" onclick="setPrice('${id}')">Price</button>`:''}</div></div>`}).join('')}
 ${d?`<div class="row disc"><div>🏷 Discount${S.disc.p!=null?' '+fq(S.disc.p)+'%':''}<small>Before discount ${kes(subtotal())}</small></div><b>−${kes(d)}</b><button class="s" onclick="setDiscount()">Edit</button><button class="s" onclick="S.disc=null;cartChanged()">✕</button></div>`
  :can('discount')?`<button class="s discb" onclick="setDiscount()">🏷 Give a discount</button>`:''}
 <div class="m">${['cash','mpesa',...(can('credit')?['debt']:[]),'deposit'].map(m=>`<button class="${S.method==m?'on':''}" onclick="S.method='${m}';cartChanged()">${{cash:'💵',mpesa:'📱',debt:'📒',deposit:'🧾'}[m]} ${m=='mpesa'?'M-Pesa':m[0].toUpperCase()+m.slice(1)}</button>`).join('')}</div>
 ${S.method=='debt'||S.method=='deposit'?`<select onchange="if(this.value=='__new'){this.value='';customerForm(null,id=>{S.cust=id;render()})}else{S.cust=this.value;cartChanged()}"><option value="">Choose customer</option><option value="__new">+ New customer</option>${activeCustomers().map(c=>`<option value="${c.customer_id}" ${S.cust==c.customer_id?'selected':''}>${esc(c.name)}${+c.balance>0?' · owes '+kes(c.balance):''}</option>`).join('')}</select>${S.method=='debt'?custLine():depositBox()}`:''}
 ${svcShop()?`<input id="plate" maxlength="20" autocapitalize="characters" placeholder="🚗 Number plate, e.g. KDA 123A (optional)" value="${esc(S.plate||'')}" oninput="S.plate=this.value">`:''}${workerPick()}${cartPoints()}
 ${S.method=='cash'?`<div class="g"><input id="given" type="number" inputmode="numeric" placeholder="Customer gave (optional)" value="${S.given||''}" oninput="S.given=this.value;$('#chg').innerHTML=changeText()"><div class="card" id="chg" style="padding:10px 12px">${changeText()}</div></div>`:''}
 <button class="p sellbtn" style="width:100%" onclick="checkout()">${S.method=='deposit'?'🧾 Keep aside':'Sell'} · ${kes(t)}</button><div class="cspace"></div>`}
function changeText(){const g=+S.given,t=total();if(!g)return'<small>Change</small>';
 return g<t?`<small class="low">Short by ${kes(r2(t-g))}</small>`:`<small>Change</small><b style="font-size:18px">${kes(r2(g-t))}</b>`}
function toast(m){const d=document.createElement('div');d.className='toast';d.textContent=m;d.setAttribute('data-nt','');document.body.appendChild(d);setTimeout(()=>d.remove(),1100)}
// Phones sometimes count the touch that stops a scroll as a tap. A tap is ignored when the finger moved, or when it
// landed while the list was still gliding from a swipe. Only scrolling caused by a finger counts (not the page
// shifting after an item is added), so quick taps on the same product still add every time.
let lastSwipe=0,lastScroll=0,touch=null;
addEventListener('scroll',()=>{if(Date.now()-lastSwipe<2500)lastScroll=Date.now()},{passive:true,capture:true});
addEventListener('touchstart',(e)=>{const t=e.touches[0];touch={x:t.clientX,y:t.clientY,scrolling:Date.now()-lastScroll<150,moved:false}},{passive:true});
addEventListener('touchmove',(e)=>{const t=e.touches[0];lastSwipe=Date.now();if(touch&&(Math.abs(t.clientX-touch.x)>10||Math.abs(t.clientY-touch.y)>10))touch.moved=true},{passive:true});
const realTap=()=>!(touch&&(touch.moved||touch.scrolling));
function tapAdd(id){if(realTap())add(id)}
function tapDec(id){if(realTap()){dec(id);const p=S.products.find(x=>x.id==id);toast('− '+p.name+(S.cart[id]?' · '+fq(S.cart[id])+' '+p.unit:' removed'))}}
function add(id,inCart){const p=S.products.find(x=>x.id==id),step=p.unit=='g'||p.unit=='ml'?100:1;
 S.cart[id]=rq((S.cart[id]||0)+step);cartChanged();
 if(!inCart){toast('✓ '+p.name+' · '+fq(S.cart[id])+' '+p.unit);try{navigator.vibrate&&navigator.vibrate(15)}catch(e){}}}
function dec(id){const p=S.products.find(x=>x.id==id),step=p.unit=='g'||p.unit=='ml'?100:1;
 S.cart[id]=rq(S.cart[id]-Math.min(step,S.cart[id]>=step?step:S.cart[id]));if(S.cart[id]<=0)delete S.cart[id];cartChanged()}
function setQ(id,v){S.cart[id]=v;cartChanged()}
// "Nipe sugar ya 50": work out the weight from the money.
function byMoney(id){const p=S.products.find(x=>x.id==id),pr=price(p);if(!(pr>0))return alert('Set a selling price for this product first');
 const a=parseFloat(prompt(`How much money? (KES)\n${p.name}: ${kes(pr)} per ${p.unit}`,''));if(!(a>0))return;
 S.cart[id]=rq(a/pr);cartChanged()}
function clearCart(){if(Object.keys(S.cart).length>1&&!confirm('Clear the cart?'))return;S.cart={};S.pr={};S.disc=null;S.given='';cartChanged()}
async function checkout(){if(S.method=='deposit')return depositCheckout();
 const items=Object.entries(S.cart).map(([id,q])=>({p:S.products.find(x=>x.id==id),q}));
 const over=items.filter(({p,q})=>!p.is_service&&q>p.stock_qty);if(over.length&&!confirm('Not enough stock: '+over.map(({p})=>p.name+' ('+p.stock_qty+' left)').join(', ')+'. Sell anyway?'))return;
 if(S.method=='debt'&&!can('credit'))S.method='cash';
 const t=total();let paid=t,code=null;
 if(S.method=='debt'){if(!S.cust)return alert('Choose a customer');
  const a=prompt('Amount paid now (0 if none)','0');if(a===null)return;paid=Math.min(t,Math.max(0,+a||0));
  const c=S.customers.find(x=>x.customer_id==S.cust),nb=r2(+(c&&c.balance||0)+t-paid);
  if(c&&c.credit_limit!=null&&nb>+c.credit_limit){const msg=`This sale takes ${c.name} to ${kes(nb)}, over the credit limit of ${kes(c.credit_limit)}.`;
   if(S.role!='owner')return alert(msg+' Ask the owner.');if(!confirm(msg+' Sell anyway?'))return}}
 if(S.method=='mpesa')code=(prompt('M-Pesa code (optional)')||'').toUpperCase()||null;
 const sid=crypto.randomUUID();
 const pu=S.cust&&loyaltyOn()&&ptsAmt()>0?S.ptsUse:0,pa=pu?ptsAmt():0;
 const sale={id:sid,shop_id:S.shop.id,customer_id:S.method=='debt'||(loyaltyOn()&&S.cust)?S.cust||null:null,total:t,paid,method:S.method,mpesa_code:code,created_by:S.uid,created_at:new Date().toISOString(),...(pu?{points_used:pu}:{}),...(svcShop()&&(S.plate||'').trim()?{vehicle:S.plate.trim().toUpperCase().replace(/\s+/g,' ').slice(0,20)}:{})};
 const rows=items.map(({p,q})=>({id:crypto.randomUUID(),sale_id:sid,shop_id:S.shop.id,product_id:p.id,name:p.name+(p.variant?' · '+p.variant:''),qty:q,unit_price:price(p),unit_cost:p.buy_price,...(S.worker?{worker_id:S.worker}:{})}));
 const dsc=discAmt();if(dsc>0)rows.push({id:crypto.randomUUID(),sale_id:sid,shop_id:S.shop.id,product_id:null,name:'Discount'+(S.disc.p!=null?' '+fq(S.disc.p)+'%':''),qty:1,unit_price:-dsc,unit_cost:0});
 if(pa>0)rows.push({id:crypto.randomUUID(),sale_id:sid,shop_id:S.shop.id,product_id:null,name:`Points (${pu})`,qty:1,unit_price:-pa,unit_cost:0});
 const x={sale,items:rows};let queued=false;
 try{if(!navigator.onLine)throw new Error('offline');await pushSale(x)}
 catch(e){if(!isNet(e))return alert(e.message||e);setQueue([...queue(),x]);queued=true;S.offline=!navigator.onLine}
 const earnedFor=sale.customer_id&&loyaltyOn()?sale.customer_id:null;
 S.cart={};S.pr={};S.disc=null;S.cust='';S.q='';S.given='';S.ptsUse=0;S.worker='';S.plate='';
 if(earnedFor&&queued){S.pts=S.pts||{};S.pts[earnedFor]=ptsOf(earnedFor)-pu+Math.floor(t/S.shop.loyalty.per)}
 if(queued){items.forEach(({p,q})=>{if(!p.is_service)p.stock_qty=+p.stock_qty-q});S.sales.unshift({...sale,voided:false,sale_items:rows,pending:true});saveCache()}
 else{try{await load();saveCache()}catch(e){}}
 render();showReceipt({...sale,voided:false,sale_items:rows,pending:queued})}

// ---------- Receipts ----------
function receiptLines(s){const c=s.customer_id&&S.customers.find(x=>x.customer_id==s.customer_id),d=new Date(s.created_at);
 return{c,no:String(s.id).slice(0,8).toUpperCase(),when:d.toLocaleString('en-KE',{timeZone:'Africa/Nairobi',dateStyle:'medium',timeStyle:'short'}),items:s.sale_items||[]}}
function receiptText(s){const r=receiptLines(s),L=[S.shop.name,S.shop.kra_pin?'KRA PIN: '+S.shop.kra_pin:'',r.when+' · Receipt '+r.no,'----'];
 r.items.forEach(i=>L.push(+i.unit_price<0?`${i.name}: -${kes(-i.qty*i.unit_price)}`:`${i.name} x${+i.qty} @ ${kes(i.unit_price)} = ${kes(i.qty*i.unit_price)}`));
 L.push('----','TOTAL: '+kes(s.total),'Paid: '+kes(s.paid)+' ('+(s.method=='mpesa'?'M-Pesa':s.method=='deposit'?'deposit, paid over time':s.method)+')');
 if(+s.total>+s.paid)L.push('Balance: '+kes(s.total-s.paid));if(s.mpesa_code)L.push('M-Pesa: '+s.mpesa_code);if(s.vehicle)L.push('Vehicle: '+s.vehicle);if(s.voided)L.push('*** VOIDED ***');
 if(s.customer_id&&loyaltyOn()&&!s.pending)L.push('Points balance: '+ptsOf(s.customer_id));
 if(payLine())L.push('',payLine());L.push('',footer());return L.filter((x,i)=>x!==''||i>3).join('\n')}
function showReceipt(s){const r=receiptLines(s),ph=r.c&&r.c.phone?(r.c.phone.replace(/\D/g,'').replace(/^0/,'254')):'';
 document.body.insertAdjacentHTML('beforeend',`<div class="modal" onclick="if(event.target==this)closeEdit()"><div class="sheet">
 <h3>${s.test?'Test receipt':s.pending?'Sale saved on this phone ✔':'Sale saved ✔'}</h3>${s.pending?'<p class="lb">You are offline. It will sync automatically when you are back online.</p>':''}
 <div class="rc" id="rcpt" data-nt><h4>${esc(S.shop.name)}</h4>${S.shop.phone?`<div class="c">${esc(S.shop.phone)}</div>`:''}${S.shop.kra_pin?`<div class="c">KRA PIN: ${esc(S.shop.kra_pin)}</div>`:''}
 <div class="c">${esc(r.when)} · No. ${esc(r.no)}</div><hr>
 ${r.items.map(i=>+i.unit_price<0?`<div class="l"><span>${esc(i.name)}</span><span>−${kes(-i.qty*i.unit_price)}</span></div>`:`<div>${esc(i.name)}</div><div class="l"><span>${+i.qty} × ${kes(i.unit_price)}</span><span>${kes(i.qty*i.unit_price)}</span></div>`).join('')}<hr>
 <div class="l t"><span>TOTAL</span><span>${kes(s.total)}</span></div><div class="l"><span>Paid (${s.method=='mpesa'?'M-Pesa':s.method=='deposit'?'deposit, paid over time':esc(s.method)})</span><span>${kes(s.paid)}</span></div>
 ${+s.total>+s.paid?`<div class="l"><span>Balance</span><span>${kes(s.total-s.paid)}</span></div>`:''}${s.mpesa_code?`<div class="l"><span>M-Pesa code</span><span>${esc(s.mpesa_code)}</span></div>`:''}${s.vehicle?`<div class="l"><span>Vehicle</span><span>${esc(s.vehicle)}</span></div>`:''}
 ${r.c?`<div class="l"><span>Customer</span><span>${esc(r.c.name)}</span></div>`:''}${r.c&&loyaltyOn()&&!s.pending?`<div class="l"><span>⭐ Points balance</span><span>${ptsOf(r.c.customer_id)}</span></div>`:''}${s.voided?'<div class="c t">*** VOIDED ***</div>':''}<hr>${payLine()?`<div class="c">${esc(payLine())}</div>`:''}<div class="c">${esc(footer())}</div></div>
 <div class="m"><button onclick="window.print()">🖨 Print</button><a style="flex:1" href="https://wa.me/${ph}?text=${encodeURIComponent(receiptText(s))}" target="_blank" rel="noopener"><button style="width:100%">WhatsApp</button></a><button class="p" onclick="closeEdit()">Close</button></div></div></div>`)}
async function sendSms(id,btn){if(S.shop.plan!='premium'){alert('SMS reminders are part of the Premium plan.');return showPlans()}
 if(!confirm('Send an SMS reminder to this customer?'))return;btn.disabled=true;
 const {error}=await sb.functions.invoke('send-sms',{body:{shop_id:S.shop.id,customer_id:id}});btn.disabled=false;
 if(error){let m=error.message;try{m=(await error.context.json()).error||m}catch(e){}return alert(m)}alert('SMS sent ✔')}

// One product at a time, in its own sheet so the stock list stays at the top of the screen.
function productForm(){closeEdit();document.body.insertAdjacentHTML('beforeend',`<div class="modal" onclick="if(event.target==this)closeEdit()"><div class="sheet"><h3>Add one product</h3>
 <input id="pn" placeholder="Name" maxlength="120">${cfg().sku?`<div class="ib"><input id="sk" maxlength="64" placeholder="SKU / barcode (optional)"><button class="s" onclick="scanInto('sk')">📷</button></div>`:''}${cfg().cat||cfg().var?`<div class="${cfg().cat&&cfg().var?'g':''}">${cfg().cat?'<input id="pc" maxlength="60" placeholder="Category (optional)">':''}${cfg().var?`<input id="pv" placeholder="${cfg().varph}">`:''}</div>${cfg().var?'<p class="lb">Several colours or sizes? Separate them with commas, e.g. <b>Black, Grey, Navy</b>. Each one gets its own stock.</p>':''}`:''}
 <div class="g"><input id="pb" type="number" step="any" inputmode="decimal" placeholder="${S.role=='owner'?'Buy price':'Buy price (empty if unknown)'}"><input id="ps" type="number" step="any" inputmode="decimal" placeholder="Sell price"></div>
 <div class="g"><input id="pq" type="number" step="any" inputmode="decimal" placeholder="Quantity in stock"><select id="pu">${unitsFor().map(u=>`<option>${u}</option>`).join('')}</select></div>
 <label class="row" style="margin:4px 0;cursor:pointer"><span>This is a service (no stock)</span><input id="psv" type="checkbox" style="width:22px;height:22px;margin:0" ${svcShop()?'checked':''}></label>
 <label class="lb">Warn me when stock reaches</label><input id="pr" type="number" step="any" value="5">${cfg().exp?'<label class="lb">Expiry date (earliest on the shelf)</label><input id="px" type="date">':''}
 <div class="m"><button onclick="closeEdit()">Cancel</button><button class="p" onclick="addProduct(this)">Save product</button></div></div></div>`);setTimeout(()=>$('#pn')&&$('#pn').focus(),50)}
async function addProduct(btn){if(btn&&btn.disabled)return;const v=i=>{const e=$('#'+i);return e?e.value.trim():''};if(!v('pn'))return alert('Enter a name');
 // Already in stock under the same name (and size/colour)? Usually a double tap or someone else already added it.
 const same=S.products.find(p=>fold(p.name).trim()==fold(plainText(v('pn'))).trim()&&fold(p.variant||'')==fold(splitVars(v('pv'))[0]||''));
 if(same&&!confirm(`${same.name}${same.variant?' ('+same.variant+')':''} is already in your stock (${fq(same.stock_qty)} ${same.unit}).\n\nTo add more of it, cancel and use + Stock instead.\n\nAdd it again as a separate product?`))return;
 const vs=splitVars(v('pv')),many=vs.length>1;if(many&&v('sk'))return alert('A barcode belongs to one colour or size. Add the barcode later with Edit on each one.');
 if(planFull(Math.max(1,vs.length)))return;
 const base={shop_id:S.shop.id,name:plainText(v('pn')),buy_price:+v('pb')||0,sell_price:+v('ps')||0,stock_qty:+v('pq')||0,unit:v('pu'),category:plainText(v('pc'))||null,sku:v('sk')||null,expiry:v('px')||null,low_stock_at:v('pr')===''?5:(+v('pr')||0)};
 const svc=!!($('#psv')&&$('#psv').checked);if(svc){base.is_service=true;base.stock_qty=0;base.low_stock_at=0}
 if(btn){btn.disabled=true;btn.textContent='Saving…'}
 const {error}=await sb.from('products').insert((vs.length?vs:[null]).map(x=>({...base,variant:x&&plainText(x)})));
 if(error){if(btn){btn.disabled=false;btn.textContent='Save product'}}
 if(error)return alert(/products_shop_sku/.test(error.message)?'That barcode is already used by another product':error.message);const nm=v('pn');closeEdit();await load();saveCache();render();toast(many?`✓ ${nm}: ${vs.length} colours/sizes added`:'✓ '+nm+' added')}

// ---------- Stock list: search, sort, category ----------
const cats=()=>[...new Set(S.products.map(p=>p.category).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
// Owner: products saved without a buying price (often added by staff who did not know it). Profit for them is not right until it is filled in.
function noBuyCard(){if(S.role!='owner')return'';const n=S.products.filter(p=>+p.buy_price<=0).length;if(!n)return'';
 return`<div class="card nobuy"><span class="pn">⚠ ${n} product${n>1?'s have':' has'} no buying price</span><small>Profit is not right for ${n>1?'them':'it'} until you add it.</small><p><button class="p" onclick="buyFill()">✍️ Fill in buying prices</button> <button class="s" onclick="S.ss='nobuy';S.sq='';S.sc='';render()">Show them</button></p></div>`}
// Owner: one screen to type the buying price of every product that has none, most expensive first.
function buyFill(){closeEdit();const L=S.products.filter(p=>+p.buy_price<=0).sort((a,b)=>b.sell_price-a.sell_price||a.name.localeCompare(b.name));
 document.body.insertAdjacentHTML('beforeend',`<div class="modal"><div class="sheet" style="max-height:96vh"><h3>Fill in buying prices</h3>
 <p class="lb">Most expensive first. Leave a box empty to do it later.</p>
 ${L.map(p=>`<div class="row"><div>${pIcon(p)}${pn(p)}<small>Sells at ${kes(p.sell_price)}/${esc(p.unit)} · ${fq(p.stock_qty)} in stock</small></div><input class="bf" data-id="${p.id}" style="width:104px;margin:0" type="number" step="any" min="0" inputmode="decimal" placeholder="Buy price"></div>`).join('')}
 <div class="m"><button onclick="closeEdit()">Close</button><button class="p" onclick="saveBuyFill(this)">Save</button></div></div></div>`)}
async function saveBuyFill(btn){const U=[...document.querySelectorAll('.bf')].filter(i=>i.value!==''&&+i.value>0).map(i=>({id:i.dataset.id,b:+i.value}));
 if(!U.length)return closeEdit();btn.disabled=true;btn.textContent='Saving…';let bad=0;
 for(let k=0;k<U.length;k+=10)await Promise.all(U.slice(k,k+10).map(async u=>{const {error}=await sb.from('products').update({buy_price:u.b}).eq('id',u.id);if(error)bad++}));
 closeEdit();await load();saveCache();render();toast(bad?`Saved ${U.length-bad}, ${bad} failed. Try again.`:`✓ ${U.length} buying price${U.length>1?'s':''} saved`)}
function stockList(){const q=(S.sq||'').toLowerCase().trim(),c=S.sc||'',srt=S.ss||'name';
 let L=S.products.filter(p=>(!c||p.category==c)&&(!q||matches([p.name,p.variant,p.category,p.sku].join(' '),q)));
 const by={name:(a,b)=>a.name.localeCompare(b.name),
  low:(a,b)=>(isLow(b)-isLow(a))||(a.stock_qty/(a.low_stock_at||1))-(b.stock_qty/(b.low_stock_at||1)),
  qty:(a,b)=>a.stock_qty-b.stock_qty, value:(a,b)=>b.stock_qty*b.buy_price-a.stock_qty*a.buy_price,
  exp:(a,b)=>(a.expiry||'9999')<(b.expiry||'9999')?-1:1,
  nobuy:(a,b)=>((+b.buy_price<=0)-(+a.buy_price<=0))||b.sell_price-a.sell_price||a.name.localeCompare(b.name),
  phi:(a,b)=>b.sell_price-a.sell_price||a.name.localeCompare(b.name), plo:(a,b)=>a.sell_price-b.sell_price||a.name.localeCompare(b.name)};
 L=L.sort(by[srt]||by.name);
 if(!L.length)return S.products.length?'<p>No products match.</p>':`<div class="card"><span class="pn">Add your stock the quick way</span><small>Pick from common items, type a list like an SMS, or scan barcodes.</small><p><button class="p" onclick="quickAdd()">⚡ Quick add</button></p></div>`;
 return L.map(p=>`<div class="row"><div>${pIcon(p)}${pn(p)}<small>${kes(p.sell_price)}/${esc(p.unit)} · ${p.is_service?'<span>service</span>':`<span class="${isLow(p)?'low':''}">${fq(p.stock_qty)} ${esc(p.unit)} left</span>${isLow(p)?' · reorder at '+p.low_stock_at:''}`}${meta(p)}${srt=='value'?' · value '+kes(r2(p.stock_qty*p.buy_price)):''}</small></div><div class="act"><button class="s" onclick="restock('${p.id}')">+ Stock</button><button class="s" onclick="editProduct('${p.id}')">Edit</button></div></div>`).join('')}

// ---------- Delivery (restock) with current buying price ----------
function debtSwitch(){if(S.role!='owner'||isSimple())return'';const sup=S.dmode=='sup';
 return`<div class="m" style="margin-top:0"><button class="${sup?'':'on'}" onclick="S.dmode='cust';render()">Customers owe you</button><button class="${sup?'on':''}" onclick="S.dmode='sup';render()">You owe suppliers${supplierOwed()?' · '+kes(supplierOwed()):''}</button></div>`}
function restock(id){const p=S.products.find(x=>x.id==id),c=cfg(),own=S.role=='owner',lockB=!own&&+p.buy_price>0,lockS=!own&&!can('discount');
 document.body.insertAdjacentHTML('beforeend',`<div class="modal" onclick="if(event.target==this)closeEdit()"><div class="sheet">
 <h3>Delivery · ${pn(p)}</h3><p class="lb">Now ${fq(p.stock_qty)} ${esc(p.unit)} in stock.</p>
 <label class="lb">Quantity received (${esc(p.unit)})</label><input id="rq" type="number" step="any" inputmode="decimal" oninput="rsCalc()">
 <div class="g"><div><label class="lb">Buying price per ${esc(p.unit)}</label><input id="rb" type="number" step="any" value="${p.buy_price}" oninput="rsCalc()"${lockB?' disabled':''}></div>
 <div><label class="lb">Selling price per ${esc(p.unit)}</label><input id="rs" type="number" step="any" value="${p.sell_price}" oninput="rsCalc()"${lockS?' disabled':''}></div></div>
 ${c.exp?`<label class="lb">Earliest expiry on the shelf now</label><input id="rx" type="date" value="${p.expiry||''}">`:''}
 ${deliverySupplierFields()}<p class="lb" id="rm"></p>
 <div class="m"><button onclick="closeEdit()">Cancel</button><button class="p" onclick="saveRestock('${p.id}',this)">Save delivery</button></div></div></div>`);
 S.rsp=p;rsCalc();setTimeout(()=>$('#rq')&&$('#rq').focus(),50)}
function rsCalc(){const p=S.rsp,b=+$('#rb').value,s=+$('#rs').value,q=+$('#rq').value,m=$('#rm');if(!m)return;
 const L=[];if(q>0)L.push(`New stock: ${fq(rq(+p.stock_qty+q))} ${esc(p.unit)}. Cost of this delivery: ${kes(r2(q*b))}.`);
 if(b>0&&s>0)L.push(s<b?`<span class="low">Selling price is below buying price.</span>`:`Profit ${kes(r2(s-b))} per ${esc(p.unit)} (${Math.round((s-b)/s*100)}% margin).`);
 if(b!=+p.buy_price)L.push(`Buying price changes from ${kes(p.buy_price)} to ${kes(b)}.`);
 m.innerHTML=L.join('<br>')}
async function saveRestock(id,btn){const q=+$('#rq').value,b=$('#rb').value,s=$('#rs').value,x=$('#rx');
 if(!(q>0))return alert('Enter the quantity received');if(+s<+b&&!confirm('The selling price is below the buying price. Save anyway?'))return;
 btn.disabled=true;
 const su=$('#rsu')&&$('#rsu').value||null,pa=$('#rpa')?$('#rpa').value:'';
 const {error}=await sb.rpc('restock_product',{p_product:id,p_qty:q,p_buy:b===''?null:+b,p_sell:s===''?null:+s,p_expiry:x&&x.value||null,p_supplier:su,p_paid:su&&pa!==''?Math.max(0,+pa):null,p_paid_from:su?$('#rpf').value:'cash'});
 if(error){btn.disabled=false;return alert(error.message)}closeEdit();await load();saveCache();render();toast('✓ Delivery saved')}
