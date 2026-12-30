// Duka · Excel/CSV import, quick add, stock-take, camera barcode scanning.
// Plain browser script: loaded in order by index.html and shares the page's global scope.
// ---------- Import products from Excel (.xlsx) or CSV ----------
// Minimal .xlsx reader (zip + XML) using the browser's own decompression; reads the first sheet.
async function readXlsx(buf){const dv=new DataView(buf),u8=new Uint8Array(buf),td=new TextDecoder();
 let e=u8.length-22;while(e>=0&&dv.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw new Error('This is not an Excel (.xlsx) file');
 const files={};let p=dv.getUint32(e+16,true);
 for(let i=0,n=dv.getUint16(e+10,true);i<n&&dv.getUint32(p,true)===0x02014b50;i++){const nl=dv.getUint16(p+28,true);
  files[td.decode(u8.subarray(p+46,p+46+nl))]={m:dv.getUint16(p+10,true),cs:dv.getUint32(p+20,true),off:dv.getUint32(p+42,true)};p+=46+nl+dv.getUint16(p+30,true)+dv.getUint16(p+32,true)}
 const get=async n=>{const f=files[n];if(!f)return null;const s=f.off+30+dv.getUint16(f.off+26,true)+dv.getUint16(f.off+28,true),d=u8.subarray(s,s+f.cs);
  if(f.m===0)return td.decode(d);if(typeof DecompressionStream=='undefined')throw new Error('This browser cannot open Excel files. Save the sheet as CSV and import that.');
  return new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()};
 const xml=s=>new DOMParser().parseFromString(s,'application/xml'),tags=(n,t)=>[...n.getElementsByTagName(t)];
 const ss=[],sx=await get('xl/sharedStrings.xml');if(sx)tags(xml(sx),'si').forEach(si=>ss.push(tags(si,'t').map(t=>t.textContent).join('')));
 const sheet=files['xl/worksheets/sheet1.xml']?'xl/worksheets/sheet1.xml':Object.keys(files).find(k=>/^xl\/worksheets\/sheet\d+\.xml$/.test(k));
 if(!sheet)throw new Error('No sheet found in this file');
 const col=r=>[...r.replace(/\d+/g,'')].reduce((a,ch)=>a*26+ch.charCodeAt(0)-64,0)-1;
 return tags(xml(await get(sheet)),'row').map(r=>{const row=[];tags(r,'c').forEach(c=>{const t=c.getAttribute('t'),v=tags(c,'v')[0];
  row[col(c.getAttribute('r')||'A')]=t=='s'?ss[+(v&&v.textContent)]:t=='inlineStr'?tags(c,'t').map(x=>x.textContent).join(''):(v?v.textContent:'')});
  return Array.from(row,x=>x??'')})}
function readCsv(text){text=text.replace(/^﻿/,'');const first=text.split(/\r?\n/)[0]||'',d=(first.split(';').length>first.split(',').length)?';':',';
 const rows=[];let row=[],f='',q=false;
 for(let i=0;i<text.length;i++){const ch=text[i];
  if(q){if(ch=='"'){if(text[i+1]=='"'){f+='"';i++}else q=false}else f+=ch}
  else if(ch=='"')q=true;else if(ch==d){row.push(f);f=''}else if(ch=='\n'||ch=='\r'){if(ch=='\r'&&text[i+1]=='\n')i++;row.push(f);rows.push(row);row=[];f=''}else f+=ch}
 if(f||row.length){row.push(f);rows.push(row)}return rows}
const IMPORT_COLS={name:['name','product','productname','item','itemname','description','jina','bidhaa'],
 variant:['variant','size','sizevariant','spec','strength','packsize','colour','color'],category:['category','aina','group','department'],
 sku:['sku','barcode','skubarcode','code','itemcode','msimbo'],unit:['unit','units','uom','kipimo'],
 buy:['buyprice','buyingprice','cost','costprice','purchaseprice','beiyakununua'],sell:['sellprice','sellingprice','price','retailprice','beiyakuuza','bei'],
 qty:['quantity','qty','stock','instock','stockqty','quantityinstock','idadi'],reorder:['reorderat','reorder','reorderlevel','lowstock','minstock','warnat','warnmewhenstockreaches'],
 expiry:['expiry','expirydate','exp','expires','bestbefore']};
const num=v=>{const n=parseFloat(String(v).replace(/[^\d.\-]/g,''));return isFinite(n)?n:null};
function excelDate(v){v=String(v||'').trim();if(!v)return null;if(/^\d{4}-\d{2}-\d{2}/.test(v))return v.slice(0,10);
 if(/^\d{5}(\.\d+)?$/.test(v))return new Date(Date.UTC(1899,11,30)+(+v)*864e5).toISOString().slice(0,10);
 const m=v.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/);return m?`${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`:null}
function showImport(){document.body.insertAdjacentHTML('beforeend',`<div class="modal" onclick="if(event.target==this)closeEdit()"><div class="sheet">
 <h3>Import products</h3><p class="lb">Choose an Excel (.xlsx) or CSV file. The first row must be column names, such as <b>Name, Buy price, Sell price, Quantity, Unit</b>. Optional: Size, Category, Barcode, Reorder at, Expiry.<br>Products already in your list (same barcode, or same name and size) are updated; the rest are added.</p>
 <p><button class="s" onclick="importTemplate()">⬇ Download a template</button></p>
 <input type="file" id="imf" accept=".xlsx,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onchange="parseImport(this.files[0])">
 <div id="imp"></div><p><button onclick="closeEdit()" style="width:100%">Close</button></p></div></div>`)}
function importTemplate(){download('duka-products-template.csv',[['Name','Size','Category','Barcode','Unit','Buy price','Sell price','Quantity','Reorder at','Expiry'],
 ['Sugar','','Food','','kg',150,180,50,10,''],['Cooking oil','1 L','Food','','bottle',280,320,24,6,'']])}
async function parseImport(file){const out=$('#imp');if(!file)return;out.innerHTML='<p class="lb">Reading file…</p>';
 try{const rows=/\.xlsx$/i.test(file.name)?await readXlsx(await file.arrayBuffer()):readCsv(await file.text());
  const hi=rows.findIndex(r=>r.some(c=>String(c).trim()));if(hi<0)throw new Error('The file is empty');
  const head=rows[hi].map(h=>String(h).toLowerCase().replace(/[^a-z]/g,'')),ix={};
  for(const[k,names]of Object.entries(IMPORT_COLS)){const i=head.findIndex(h=>names.includes(h));if(i>=0)ix[k]=i}
  if(ix.name==null)throw new Error('No "Name" column found. The first row must have column names.');
  const units=unitsFor(),cell=(r,k)=>ix[k]==null?'':String(r[ix[k]]??'').trim(),errs=[],items=[],seen=new Set();
  rows.slice(hi+1).forEach((r,n)=>{const name=cell(r,'name');if(!name)return;const line=hi+n+2;
   const it={name:name.slice(0,120),variant:cell(r,'variant')||null,category:cell(r,'category')||null,sku:cell(r,'sku')||null,
    unit:cell(r,'unit')||null,buy:num(cell(r,'buy')),sell:num(cell(r,'sell')),qty:num(cell(r,'qty')),reorder:num(cell(r,'reorder')),expiry:excelDate(cell(r,'expiry'))};
   if(it.qty!=null&&it.qty<0||it.buy!=null&&it.buy<0||it.sell!=null&&it.sell<0)return errs.push(`Row ${line}: negative number`);
   const key=it.sku?'s:'+it.sku.toLowerCase():'n:'+(it.name+'|'+(it.variant||'')).toLowerCase();if(seen.has(key))return errs.push(`Row ${line}: ${name} appears twice`);seen.add(key);
   it.match=S.products.find(p=>it.sku&&p.sku&&p.sku.toLowerCase()==it.sku.toLowerCase())||S.products.find(p=>(p.name+'|'+(p.variant||'')).toLowerCase()==(it.name+'|'+(it.variant||'')).toLowerCase());
   if(it.unit&&!it.match&&!units.includes(it.unit)){const u=units.find(x=>x.toLowerCase()==it.unit.toLowerCase());if(u)it.unit=u}
   if(it.unit&&!/^[\p{L}\p{N} .\/-]{1,15}$/u.test(it.unit))it.unit=null;
   items.push(it)});
  if(!items.length)throw new Error('No products found under the column names');
  const add=items.filter(i=>!i.match),upd=items.filter(i=>i.match);
  if(S.shop.plan=='basic'&&S.products.length+add.length>300)throw new Error(`Your Basic plan allows 300 products. This file would bring you to ${S.products.length+add.length}. Upgrade to Standard for unlimited products.`);
  S.imp=items;
  out.innerHTML=`<div class="card"><span class="pn">${add.length} new · ${upd.length} to update</span><small>${ix.qty==null?'No quantity column: stock levels stay as they are.':S.role=='owner'?'Quantities in the file become the stock level (changes are logged).':'New products get the quantity in the file. For products you already have, use Stock-take to change the count.'}</small>
   ${errs.length?`<small class="low">${errs.length} row(s) skipped: ${esc(errs.slice(0,5).join('; '))}${errs.length>5?'…':''}</small>`:''}</div>
   ${items.slice(0,8).map(i=>`<div class="row"><div>${esc(i.name)}${i.variant?' · '+esc(i.variant):''}<small>${i.match?'update':'new'} · ${i.sell!=null?kes(i.sell):'no price'}${i.qty!=null?' · '+i.qty+' '+esc(i.unit||(i.match&&i.match.unit)||'pc'):''}</small></div></div>`).join('')}
   ${items.length>8?`<p class="lb">…and ${items.length-8} more</p>`:''}<button class="p" style="width:100%" onclick="runImport(this)">Import ${items.length} product(s)</button>`}
 catch(e){S.imp=null;out.innerHTML=`<p class="low">${esc(e.message||e)}</p>`}}
async function runImport(btn){const items=S.imp;if(!items)return;btn.disabled=true;btn.textContent='Importing…';const sid=S.shop.id,moves=[],own=S.role=='owner';let kept=0;
 try{const add=items.filter(i=>!i.match).map(i=>({shop_id:sid,name:plainText(i.name),variant:i.variant&&plainText(i.variant),category:i.category&&plainText(i.category),sku:i.sku,unit:i.unit||'pc',
   buy_price:i.buy||0,sell_price:i.sell||0,stock_qty:svcShop()?0:(i.qty||0),low_stock_at:svcShop()?0:(i.reorder??5),expiry:i.expiry,...(svcShop()?{is_service:true}:{})}));
  for(let k=0;k<add.length;k+=200){const {error}=await sb.from('products').insert(add.slice(k,k+200));
   if(error)throw new Error(/products_shop_sku/.test(error.message)?'A barcode in the file is already used by another product':error.message)}
  const upd=items.filter(i=>i.match);
  for(let k=0;k<upd.length;k+=10)await Promise.all(upd.slice(k,k+10).map(async i=>{const p=i.match,u={};
   if(i.category)u.category=i.category;if(i.sku)u.sku=i.sku;if(i.unit)u.unit=i.unit;// Staff: existing stock counts, a set buying price and (without "Change prices") selling prices stay; the database refuses them.
   if(i.buy!=null&&(own||!(+p.buy_price>0)))u.buy_price=i.buy;if(i.sell!=null&&(own||can('discount')))u.sell_price=i.sell;
   if(!own&&((i.qty!=null&&i.qty!=+p.stock_qty)||(i.buy!=null&&+p.buy_price>0&&i.buy!=+p.buy_price)||(i.sell!=null&&!can('discount')&&i.sell!=+p.sell_price)))kept++;
   if(i.reorder!=null)u.low_stock_at=i.reorder;if(i.expiry)u.expiry=i.expiry;if(own&&i.qty!=null&&i.qty!=+p.stock_qty){u.stock_qty=i.qty;moves.push({shop_id:sid,product_id:p.id,change:rq(i.qty-p.stock_qty),reason:'import'})}
   if(!Object.keys(u).length)return;const {error}=await sb.from('products').update(u).eq('id',p.id);if(error)throw new Error(i.name+': '+error.message)}));
  if(moves.length){const {error}=await sb.from('stock_movements').insert(moves);if(error)console.warn(error)}
  closeEdit();await load();saveCache();render();alert(`Imported ✔ ${add.length} added, ${upd.length} updated.`+(kept?`\n${kept} existing product(s) kept their stock count or prices. Use Stock-take for counts; the owner changes prices.`:''))}
 catch(e){btn.disabled=false;btn.textContent='Try again';alert('Import stopped: '+(e.message||e)+'\nProducts saved before the error are kept.');await load();render()}}

// ---------- Quick add: for owners who do not use Excel ----------
// Common items per shop type: [name, size, unit, category]. Owners type only prices and quantity.
const CATALOG={
 general:[['Sugar','','kg','Food'],['Maize flour (unga wa ugali)','2kg','pkt','Food'],['Wheat flour (unga wa ngano)','2kg','pkt','Food'],['Rice','','kg','Food'],['Cooking oil','1L','bottle','Food'],['Cooking fat','500g','pc','Food'],['Salt','1kg','pkt','Food'],['Tea leaves','100g','pkt','Food'],['Milk','500ml','pkt','Food'],['Bread','400g','pc','Food'],['Eggs','','pc','Food'],['Margarine','250g','pc','Food'],['Beans','','kg','Food'],['Green grams (ndengu)','','kg','Food'],['Maize','','kg','Food'],['Tomatoes','','kg','Food'],['Onions','','kg','Food'],['Spaghetti','400g','pkt','Food'],['Soup / beef cubes','','pkt','Food'],['Biscuits','','pkt','Snacks'],['Sweets','','pc','Snacks'],['Soda','500ml','bottle','Drinks'],['Drinking water','500ml','bottle','Drinks'],['Juice','500ml','bottle','Drinks'],['Bar soap','','pc','Household'],['Washing powder','500g','pkt','Household'],['Toilet paper','','pc','Household'],['Matches','','pkt','Household'],['Candles','','pc','Household'],['Paraffin','','L','Household'],['Toothpaste','','pc','Personal care'],['Bathing soap','','pc','Personal care'],['Body lotion','','bottle','Personal care'],['Sanitary pads','','pkt','Personal care'],['Diapers','','pkt','Personal care'],['Razor blades','','pkt','Personal care']],
 hardware:[['Cement','50kg','bag','Building'],['Nails','3 inch','kg','Fasteners'],['Nails','4 inch','kg','Fasteners'],['Roofing nails','','kg','Fasteners'],['Wood screws','','pkt','Fasteners'],['Binding wire','','kg','Building'],['Iron sheet','gauge 30','sheet','Roofing'],['Ridge cap','','pc','Roofing'],['Timber','2x4','m','Timber'],['Timber','2x2','m','Timber'],['Paint','4L','pc','Paint'],['Paint','1L','pc','Paint'],['Paint brush','3 inch','pc','Paint'],['Sand paper','','sheet','Paint'],['PVC pipe','1/2 inch','length','Plumbing'],['PVC pipe','4 inch','length','Plumbing'],['Tap','1/2 inch','pc','Plumbing'],['Electric cable','1.5mm','m','Electrical'],['Electric cable','2.5mm','m','Electrical'],['Socket','','pc','Electrical'],['Switch','','pc','Electrical'],['Bulb','','pc','Electrical'],['Padlock','','pc','Security'],['Door hinges','','pc','Fittings'],['Wheelbarrow','','pc','Tools'],['Jembe','','pc','Tools'],['Panga','','pc','Tools'],['Spade','','pc','Tools']],
 pharmacy:[['Paracetamol','500mg','strip','Pain relief'],['Ibuprofen','400mg','strip','Pain relief'],['Amoxicillin','500mg','strip','Antibiotics'],['Cetirizine','10mg','strip','Allergy'],['Antacid tablets','','strip','Stomach'],['ORS sachets','','pkt','Stomach'],['Zinc tablets','20mg','strip','Stomach'],['Cough syrup','100ml','bottle','Cough & cold'],['Multivitamin','','box','Vitamins'],['Folic acid','','strip','Vitamins'],['Dewormer tablets','','pc','Dewormers'],['Antiseptic liquid','100ml','bottle','First aid'],['Bandage','','pc','First aid'],['Cotton wool','','pkt','First aid'],['Plasters','','box','First aid'],['Gloves','','box','First aid'],['Pregnancy test','','pc','Tests'],['Condoms','','pkt','Family planning'],['Sanitary pads','','pkt','Personal care'],['Diapers','','pkt','Personal care'],['Glucose','','pkt','Other'],['Thermometer','','pc','Equipment']],
 agrovet:[['DAP fertiliser','50kg','bag','Fertiliser'],['CAN fertiliser','50kg','bag','Fertiliser'],['NPK fertiliser','50kg','bag','Fertiliser'],['Urea','50kg','bag','Fertiliser'],['Maize seed','2kg','pkt','Seeds'],['Bean seed','2kg','pkt','Seeds'],['Vegetable seeds','','pkt','Seeds'],['Dairy meal','70kg','bag','Feeds'],['Layers mash','70kg','bag','Feeds'],['Chick mash','70kg','bag','Feeds'],['Growers mash','70kg','bag','Feeds'],['Mineral salt','','kg','Feeds'],['Dewormer','','bottle','Animal health'],['Acaricide (tick dip)','100ml','bottle','Animal health'],['Antibiotic injection','','bottle','Animal health'],['Pesticide','','bottle','Crop protection'],['Herbicide','1L','bottle','Crop protection'],['Fungicide','','pkt','Crop protection'],['Knapsack sprayer','','pc','Equipment'],['Day-old chicks','','pc','Livestock']],
 decor:[['Artificial flowers','','pc','Flowers'],['Flowers in vase','','pc','Flowers'],['Flower bouquet','','pc','Flowers'],['Single flower stem','','pc','Flowers'],['Flower vase','','pc','Flowers'],['Potted artificial plant','small','pc','Plants'],['Potted artificial plant','large','pc','Plants'],['Artificial palm tree','','pc','Plants'],['Hanging plant / creeper','','pc','Plants'],['Flower pot','','pc','Plants'],['Cushion','','pc','Cushions'],['Cushion cover','','pc','Cushions'],['Throw pillow (fluffy)','','pc','Cushions'],['Sleeping pillow','','pc','Bedding'],['Duvet','','pc','Bedding'],['Duvet cover set','','set','Bedding'],['Blanket','','pc','Bedding'],['Bedsheets','','set','Bedding'],['Mosquito net','','pc','Bedding'],['Curtains','','m','Curtains'],['Curtain rod','','pc','Curtains'],['Table cloth','','pc','Home'],['Doormat','','pc','Home'],['Carpet / rug','','pc','Home'],['Wall clock','','pc','Decor'],['Wall art / frame','','pc','Decor'],['Mirror','','pc','Decor'],['Candle holder','','pc','Decor'],['Gift box','','pc','Gifts'],['Storage cabinet','','pc','Storage']],
 cosmetics:[['Body lotion','400ml','bottle','Skin care'],['Face cream','','pc','Skin care'],['Petroleum jelly','250ml','pc','Skin care'],['Sunscreen','','tube','Skin care'],['Face wash','','tube','Skin care'],['Serum','','bottle','Skin care'],['Bathing soap','','pc','Bath'],['Shower gel','','bottle','Bath'],['Lipstick','','pc','Make-up'],['Lip gloss','','pc','Make-up'],['Foundation','','bottle','Make-up'],['Face powder','','pc','Make-up'],['Concealer','','pc','Make-up'],['Eyeliner','','pc','Make-up'],['Mascara','','pc','Make-up'],['Eyebrow pencil','','pc','Make-up'],['Eyeshadow palette','','pc','Make-up'],['Makeup brushes','','set','Make-up'],['Makeup remover','','bottle','Make-up'],['Eyelashes','','pkt','Make-up'],['Lash glue','','pc','Make-up'],['Nail polish','','bottle','Nails'],['Nail polish remover','','bottle','Nails'],['Artificial nails','','set','Nails'],['Nail glue','','pc','Nails'],['Hair oil','','bottle','Hair'],['Hair food','','pc','Hair'],['Relaxer','','pc','Hair'],['Shampoo','','bottle','Hair'],['Conditioner','','bottle','Hair'],['Hair gel','','pc','Hair'],['Braids','','pkt','Hair'],['Weave','','pkt','Hair'],['Wig','','pc','Hair'],['Perfume','','bottle','Fragrance'],['Body spray','','pc','Fragrance'],['Roll-on deodorant','','pc','Fragrance'],['Beard oil','','bottle','Men'],['Aftershave','','bottle','Men'],['Shaving cream','','tube','Men']],
 services:[['Haircut (men)','','job','Barber'],['Kids haircut','','job','Barber'],['Shave','','job','Barber'],['Beard trim','','job','Barber'],['Hair dye','','job','Barber'],['Braiding','','job','Salon'],['Cornrows','','job','Salon'],['Wash and blow-dry','','job','Salon'],['Relaxer application','','job','Salon'],['Weave fixing','','job','Salon'],['Manicure','','job','Nails'],['Pedicure','','job','Nails'],['Gel nails','','job','Nails'],['Make-up','','job','Salon'],['Printing (black and white)','A4','page','Cyber'],['Printing (colour)','A4','page','Cyber'],['Photocopy','A4','page','Cyber'],['Typing','','page','Cyber'],['Scanning','','page','Cyber'],['Lamination','A4','pc','Cyber'],['Passport photos','4 pcs','set','Cyber'],['KRA returns filing','','job','Cyber'],['eCitizen application','','job','Cyber'],['Car wash (saloon)','','job','Car wash'],['Car wash (SUV)','','job','Car wash'],['Motorbike wash','','job','Car wash'],['Interior cleaning','','job','Car wash'],['Laundry','','kg','Laundry'],['Duvet cleaning','','pc','Laundry'],['Ironing','','pc','Laundry']],
 boutique:[['T-shirt','','pc','Tops'],['Shirt','','pc','Tops'],['Blouse','','pc','Tops'],['Sweater','','pc','Tops'],['Jacket','','pc','Tops'],['Trousers','','pc','Bottoms'],['Jeans','','pc','Bottoms'],['Skirt','','pc','Bottoms'],['Dress','','pc','Dresses'],['Shoes','','pair','Shoes'],['Sandals','','pair','Shoes'],['Socks','','pair','Accessories'],['Underwear','','pc','Accessories'],['Belt','','pc','Accessories'],['Handbag','','pc','Accessories'],['School uniform','','set','Uniforms']]};
const catalog=()=>CATALOG[S.shop.type]||CATALOG.general;
function quickAdd(tab){closeEdit();S.qaTab=tab||S.qaTab||'pick';S.qa=S.qa||{};
 document.body.insertAdjacentHTML('beforeend',`<div class="modal"><div class="sheet" style="max-height:96vh"><h3>Quick add products</h3>
 <div class="m"><button class="${S.qaTab=='pick'?'on':''}" onclick="quickAdd('pick')">Pick common items</button><button class="${S.qaTab=='type'?'on':''}" onclick="quickAdd('type')">Type a list</button></div>
 <div id="qa">${S.qaTab=='pick'?qaPick():qaType()}</div><p><button onclick="closeEdit()" style="width:100%">Close</button></p></div></div>`)}
// Low-stock alert level used for every product added here (a row in "Type a list" can set its own).
const qaAlertKey=()=>'duka:qaalert:'+S.shop.id;
const qaAlert=()=>{const v=lsGet(qaAlertKey());return v===null||v===''||!(+v>=0)?5:+v};
const qaAlertBox=()=>`<label class="qalb"><span>🔔 Warn me when stock falls to</span><input id="qaal" type="number" step="any" min="0" inputmode="decimal" value="${qaAlert()}" oninput="lsSet(qaAlertKey(),this.value)"></label>`;
// 1) Pick common items
function qaPick(){const have=new Set(S.products.map(p=>(p.name+'|'+(p.variant||'')).toLowerCase()));
 const L=catalog().filter(([n,v])=>!have.has((n+'|'+v).toLowerCase()));
 return`${qaAlertBox()}<p class="lb">Type the <b>selling price</b> for each item you sell. Buying price and quantity are optional but give you profit and stock alerts. Items without a selling price are skipped.</p>
 <input placeholder="Search" oninput="const q=this.value.toLowerCase();document.querySelectorAll('#qal .row').forEach(r=>r.style.display=r.dataset.n.includes(q)?'':'none')">
 <div id="qal">${L.map(([n,v,u],i)=>{const k=n+'|'+v,x=S.qa[k]||{};return`<div class="row" data-n="${esc((n+' '+v).toLowerCase())}"><div style="flex:1">${esc(n)}${v?' · '+esc(v):''}<small>per ${esc(u)}</small></div>
  <div class="qa3"><input type="number" step="any" inputmode="decimal" placeholder="Buy" value="${x.b??''}" oninput="qaSet('${esc(k)}','b',this.value)"><input type="number" step="any" inputmode="decimal" placeholder="Sell" value="${x.s??''}" oninput="qaSet('${esc(k)}','s',this.value)"><input type="number" step="any" inputmode="decimal" placeholder="Qty" value="${x.q??''}" oninput="qaSet('${esc(k)}','q',this.value)"></div></div>`}).join('')||'<p>You already have all the common items. Use "Type a list" for others.</p>'}</div>
 <p class="lb">Missing something? Use <a href="#" onclick="quickAdd('type');return false">Type a list</a>.</p>
 <button class="p sticky" id="qasave" style="width:100%" onclick="qaPickSave(this)">${qaLabel()}</button>`}
function qaSet(k,f,v){S.qa[k]=S.qa[k]||{};S.qa[k][f]=v;const b=$('#qasave');if(b)b.textContent=qaLabel()}
const qaLabel=()=>{const n=Object.values(S.qa||{}).filter(x=>+x.s>0).length;return n?`Save ${n} product(s)`:'Save products'}
function qaPickSave(btn){const items=[];
 for(const[n,v,u,c]of catalog()){const x=S.qa[n+'|'+v];if(!x||!(+x.s>0))continue;
  items.push({name:n,variant:v||null,category:c,sku:null,unit:unitsFor().includes(u)?u:unitsFor()[0],buy:+x.b>0?+x.b:null,sell:+x.s,qty:+x.q>0?+x.q:null,reorder:qaAlert(),expiry:null,match:null})}
 if(!items.length)return alert('Type a selling price for at least one item');
 if(planFull(items.length))return;S.imp=items;S.qa={};runImport(btn)}
// 2) Type or paste a list, one product per line, e.g. "Sugar 150 180 50kg"
const UNIT_WORDS={kg:'kg',kgs:'kg',kilo:'kg',kilos:'kg',g:'g',gm:'g',gms:'g',l:'L',ltr:'L',ltrs:'L',litre:'L',litres:'L',liter:'L',ml:'ml',m:'m',metre:'m',meter:'m',metres:'m',
 pc:'pc',pcs:'pc',piece:'pc',pieces:'pc',pkt:'pkt',pkts:'pkt',packet:'pkt',packets:'pkt',bag:'bag',bags:'bag',box:'box',boxes:'box',bottle:'bottle',bottles:'bottle',btl:'bottle',
 dozen:'dozen',doz:'dozen',tray:'tray',trays:'tray',roll:'roll',rolls:'roll',sheet:'sheet',sheets:'sheet',pair:'pair',pairs:'pair',set:'set',sets:'set',strip:'strip',strips:'strip',length:'length',lengths:'length'};
function parseLine(line){let t=line.replace(/\b(ksh|kshs|kes|sh|shs|bob)\.?\b/gi,' ').replace(/\/=/g,' ').replace(/[@x×]\s*(?=\d)/gi,' ').trim();if(!t)return null;
 let parts;const commas=t.split(',').map(x=>x.trim());
 if(commas.length>=2&&commas.slice(1).every(x=>/^[\d.]+\s*[a-z]*$/i.test(x)||!x))parts=[commas[0],...commas.slice(1).filter(Boolean)];
 else parts=t.replace(/(\d),(\d{3})\b/g,'$1$2').split(/[\s,;]+/).filter(Boolean);
 // "50 kg" -> "50kg"
 for(let i=parts.length-1;i>0;i--)if(UNIT_WORDS[parts[i].toLowerCase()]&&/^\d+(\.\d+)?$/.test(parts[i-1])){parts[i-1]+=parts[i];parts.splice(i,1)}
 const tail=[];
 while(parts.length>1&&tail.length<3){const m=parts[parts.length-1].match(/^(\d+(?:\.\d+)?)\s*([a-z]*)$/i);if(!m)break;
  const u=m[2]?UNIT_WORDS[m[2].toLowerCase()]:null;if(m[2]&&!u)break;tail.unshift({n:+m[1],u});parts.pop()}
 const name=(parts.length?parts.join(' '):'').replace(/\s+/g,' ').replace(/^(?:[-*•]|\d+[.)])\s+/,'').trim();if(!name)return null;
 let buy=null,sell=null,qty=null,unit=null;const uq=tail.findIndex(x=>x.u);
 if(uq>=0){qty=tail[uq].n;unit=tail[uq].u;const rest=tail.filter((_,i)=>i!=uq);if(rest.length>=2){buy=rest[0].n;sell=rest[1].n}else if(rest.length==1)sell=rest[0].n}
 else if(tail.length==3){buy=tail[0].n;sell=tail[1].n;qty=tail[2].n}else if(tail.length==2){sell=tail[0].n;qty=tail[1].n}else if(tail.length==1)sell=tail[0].n;
 return{name:name.slice(0,120),buy,sell,qty,unit}}
// Rows: one product per row (name, buying price, selling price, quantity, unit). Kept on the phone until saved.
const QR=()=>'duka:qarows:'+(S.shop&&S.shop.id);
const qaRows=()=>{if(!S.qaRows){S.qaRows=lsGet(QR(),true)||[];}while(S.qaRows.length<5||S.qaRows[S.qaRows.length-1].n)S.qaRows.push({n:'',b:'',s:'',q:'',a:'',u:''});return S.qaRows};
function qaRowSet(i,f,v){qaRows()[i][f]=v;lsSet(QR(),S.qaRows.filter(r=>r.n||r.b||r.s||r.q||r.a));
 if(f=='n'&&v&&i==S.qaRows.length-1){S.qaRows.push({n:'',b:'',s:'',q:'',a:'',u:''});$('#qarows').insertAdjacentHTML('beforeend',qaRowHTML(S.qaRows.length-1))}}
function qaRowHTML(i){const r=S.qaRows[i],U=unitsFor(),num=(f,ph)=>`<input type="number" step="any" inputmode="decimal" placeholder="${ph}" value="${esc(r[f])}" oninput="qaRowSet(${i},'${f}',this.value)">`;
 return`<div class="qr"><input placeholder="${i==0?'e.g. Sugar':'Name'}" maxlength="120" value="${esc(r.n)}" oninput="qaRowSet(${i},'n',this.value)">${num('b','Buy')}${num('s','Sell')}${num('q','Qty')}${num('a','Alert')}
 <select onchange="qaRowSet(${i},'u',this.value)">${[...new Set([...(r.u&&!U.includes(r.u)?[r.u]:[]),...U])].map(u=>`<option ${(r.u||U[0])==u?'selected':''}>${esc(u)}</option>`).join('')}</select></div>`}
function qaType(){qaRows();return`${qaAlertBox()}<p class="lb">One product per row. Only the <b>name</b> and <b>selling price</b> are needed; buying price and quantity give you profit and stock alerts. <b>Alert</b> is optional: leave it empty to use the level above. A new row appears as you type.</p>
 <p class="lb qcol">🎨 <b>Colours or sizes?</b> Put them in brackets after the name: <b>Suit (Black, Grey, Navy)</b>. Each one becomes its own product with its own stock; Qty is for each one.</p>
 <div class="qr qh"><span>Name</span><span>Buy</span><span>Sell</span><span>Qty</span><span>Alert</span><span>Unit</span></div>
 <div id="qarows">${S.qaRows.map((_,i)=>qaRowHTML(i)).join('')}</div>
 <p><button class="s" onclick="for(let k=0;k<5;k++)S.qaRows.push({n:'',b:'',s:'',q:'',a:'',u:''});$('#qa').innerHTML=qaType()">+ 5 more rows</button> <button class="s" onclick="if(confirm('Clear all rows?')){S.qaRows=null;lsSet(QR(),'');$('#qa').innerHTML=qaType()}">Clear rows</button></p>
 <details class="card" id="qapaste"><summary>📋 Paste a list from WhatsApp or SMS instead</summary>
  <p class="lb">One product per line, e.g. <b>Sugar 150 180 50kg</b> (buy, sell, quantity) · <b>Bread 60 20</b> (sell, quantity) · <b>Matches 5</b> (sell).</p>
  <textarea id="qat" rows="5" style="width:100%;padding:12px;margin:8px 0;border:1px solid var(--line);border-radius:10px;font:inherit;background:var(--bg);color:var(--tx)" placeholder="Sugar 150 180 50kg"></textarea>
  <button class="s" onclick="qaPasteRows()">Put the list into rows</button></details>
 <button class="p" style="width:100%;margin-top:10px" onclick="qaCheck()">Check my list</button><div id="qap"></div>`}
// Turn pasted lines into rows; lines without a selling price are reported.
function qaPasteRows(){const t=$('#qat');if(!t||!t.value.trim())return[];const bad=[];
 const rows=qaRows().filter(r=>r.n||r.b||r.s||r.q||r.a);
 t.value.split(/\r?\n/).forEach((l,i)=>{if(!l.trim())return;const br=(l.match(/\([^)]*\)/)||[''])[0],r=parseLine(l.replace(br,' '));if(!r||r.sell==null)return bad.push(i+1);
  rows.push({n:r.name+(br?' '+br:''),b:r.buy??'',s:r.sell,q:r.qty??'',a:'',u:r.unit||''})});
 S.qaRows=rows;lsSet(QR(),rows);$('#qa').innerHTML=qaType();
 if(bad.length)$('#qap').innerHTML=`<p class="low">Line(s) ${bad.join(', ')} need a selling price and were skipped.</p>`;return bad}
function qaCheck(){const bad=$('#qat')&&$('#qat').value.trim()?qaPasteRows():[],units=unitsFor(),items=[],miss=[];
 qaRows().forEach((r,i)=>{const nv=nameVars(r.n),n=nv.name;if(!n&&!r.s)return;if(!n||!(+r.s>0))return miss.push(i+1);
  const u=r.u||units[0];(nv.vars.length?nv.vars:[null]).forEach(vr=>{const match=S.products.find(p=>p.name.toLowerCase()==n.toLowerCase()&&String(p.variant||'').toLowerCase()==String(vr||'').toLowerCase());
  items.push({name:n.slice(0,120),variant:vr,category:null,sku:null,unit:u,buy:+r.b>0?+r.b:null,sell:+r.s,qty:r.q!==''&&+r.q>=0?+r.q:null,reorder:r.a!==''&&r.a!=null&&+r.a>=0?+r.a:qaAlert(),expiry:null,match})})});
 if(!items.length)return $('#qap').innerHTML='<p class="low">Type at least one product with a name and a selling price.</p>';
 S.imp=items;
 $('#qap').innerHTML=`${bad.length?`<p class="low">Pasted line(s) ${bad.join(', ')} need a selling price and were skipped.</p>`:''}${miss.length?`<p class="low">Row(s) ${miss.join(', ')} need a name and a selling price and were skipped.</p>`:''}
  ${items.map(i=>`<div class="row"><div>${esc(i.name)}${i.variant?` · ${cdot(i.variant)}${esc(i.variant)}`:''}<small>${i.match?'update · ':''}buy ${i.buy!=null?kes(i.buy):'-'} · sell ${kes(i.sell)} · qty ${i.qty!=null?i.qty+' '+esc(i.unit):'-'} · 🔔 at ${i.reorder}</small></div></div>`).join('')}
  <p class="lb">Check the numbers. If something is wrong, fix the row above and tap Check again.</p>
  <button class="p" style="width:100%" onclick="if(!planFull(S.imp.filter(i=>!i.match).length)){S.qaRows=null;lsSet(QR(),'');runImport(this)}">Save ${items.length} product(s)</button>`}
function planFull(n){if(S.shop.plan=='basic'&&S.products.length+n>300){alert(`Your Basic plan allows 300 products. This would bring you to ${S.products.length+n}. Upgrade to Standard for unlimited products.`);return true}return false}
// 3) Scan to add: unknown barcodes open a short "new product" form
function stockScanned(code){const p=S.products.find(x=>x.sku&&x.sku.toLowerCase()==code.toLowerCase());
 if(p){S.sq=code;render();return}newFromBarcode(code)}
function newFromBarcode(code){closeEdit();document.body.insertAdjacentHTML('beforeend',`<div class="modal" onclick="if(event.target==this)closeEdit()"><div class="sheet">
 <h3>New product</h3><p class="lb">Barcode ${esc(code)} is not in your shop yet.</p>
 <input id="nbn" placeholder="Name"><div class="g"><input id="nbb" type="number" step="any" inputmode="decimal" placeholder="Buy price"><input id="nbs" type="number" step="any" inputmode="decimal" placeholder="Sell price"></div>
 <div class="g"><input id="nbq" type="number" step="any" inputmode="decimal" placeholder="Quantity in stock"><select id="nbu">${unitsFor().map(u=>`<option>${u}</option>`).join('')}</select></div>
 <label class="lb">🔔 Warn me when stock falls to</label><input id="nbl" type="number" step="any" min="0" inputmode="decimal" value="5">
 <div class="m"><button onclick="closeEdit()">Cancel</button><button class="p" onclick="saveFromBarcode('${esc(code)}',this,false)">Save</button><button class="p" onclick="saveFromBarcode('${esc(code)}',this,true)">Save & scan next</button></div></div></div>`);
 setTimeout(()=>$('#nbn')&&$('#nbn').focus(),50)}
async function saveFromBarcode(code,btn,next){const n=$('#nbn').value.trim();if(!n)return alert('Enter a name');if(!(+$('#nbs').value>0))return alert('Enter the selling price');
 if(planFull(1))return;btn.disabled=true;
 const {error}=await sb.from('products').insert({shop_id:S.shop.id,name:plainText(n).slice(0,120),sku:code,buy_price:+$('#nbb').value||0,sell_price:+$('#nbs').value,stock_qty:+$('#nbq').value||0,unit:$('#nbu').value,low_stock_at:$('#nbl').value===''?5:Math.max(0,+$('#nbl').value||0)});
 if(error){btn.disabled=false;return alert(/products_shop_sku/.test(error.message)?'That barcode is already used by another product':error.message)}
 closeEdit();await load();saveCache();render();toast('✓ '+n+' added');if(next)scanInto(null,stockScanned)}

// ---------- Stock-take: count the shelf, see what is missing ----------
const STK=()=>'duka:stocktake:'+S.shop.id;
function stocktake(){if(!S.products.length)return alert('Add products first');S.stc=lsGet(STK(),true)||{};S.stq='';
 document.body.insertAdjacentHTML('beforeend',`<div class="modal"><div class="sheet" style="max-height:96vh">
 <h3>Stock-take</h3><p class="lb">Count what is on the shelf and type the number. Leave blank anything you did not count. Your counts are saved on this phone until you apply them.</p>
 <input id="stks" placeholder="Search" oninput="S.stq=this.value;$('#stk').innerHTML=stkList()"><div id="stk">${stkList()}</div>
 <div class="m"><button onclick="closeEdit()">Close</button><button class="p" id="stkr" onclick="stkReview()">Review counts</button></div></div></div>`)}
function stkMode(review){const a=$('#stks'),b=$('#stkr');if(a)a.style.display=review?'none':'';if(b)b.style.display=review?'none':''}
function stkList(){const q=(S.stq||'').toLowerCase();
 return S.products.filter(p=>!p.is_service&&(!q||matches([p.name,p.variant,p.category,p.sku].join(' '),q))).sort((a,b)=>(a.category||'').localeCompare(b.category||'')||a.name.localeCompare(b.name))
  .map(p=>`<div class="row"><div>${pn(p)}<small>System: ${fq(p.stock_qty)} ${esc(p.unit)}${p.category?' · '+esc(p.category):''}</small></div><input style="width:96px;margin:0" type="number" step="any" inputmode="decimal" placeholder="Count" value="${S.stc[p.id]??''}" oninput="stkSet('${p.id}',this.value)"></div>`).join('')||'<p>No products match.</p>'}
function stkSet(id,v){if(v==='')delete S.stc[id];else S.stc[id]=v;lsSet(STK(),S.stc)}
function stkReview(){const L=Object.entries(S.stc).map(([id,v])=>{const p=S.products.find(x=>x.id==id);return p&&{p,c:+v,d:rq(+v-p.stock_qty)}}).filter(x=>x&&x.c>=0&&isFinite(x.c));
 if(!L.length)return alert('Type at least one count');const ch=L.filter(x=>x.d);stkMode(true);
 const miss=ch.filter(x=>x.d<0),extra=ch.filter(x=>x.d>0),vm=r2(miss.reduce((a,x)=>a-x.d*x.p.buy_price,0)),ve=r2(extra.reduce((a,x)=>a+x.d*x.p.buy_price,0));
 $('#stk').innerHTML=`<div class="g"><div class="card">Counted<b>${L.length}</b><small>${L.length-ch.length} match the system</small></div><div class="card">Missing<b class="${vm?'low':''}">${kes(vm)}</b><small>${miss.length} product(s), at buying price</small></div></div>
  ${extra.length?`<p class="lb">Extra found: ${kes(ve)} in ${extra.length} product(s).</p>`:''}
  ${ch.sort((a,b)=>a.d*a.p.buy_price-b.d*b.p.buy_price).map(x=>`<div class="row"><div>${pn(x.p)}<small>System ${fq(x.p.stock_qty)} → counted ${fq(x.c)} ${esc(x.p.unit)}</small></div><b class="${x.d<0?'low':''}">${x.d>0?'+':''}${fq(x.d)} · ${kes(r2(x.d*x.p.buy_price))}</b></div>`).join('')||'<p>Everything you counted matches. 🎉</p>'}
  ${ch.length?`<button class="p" style="width:100%" onclick="stkApply(this)">Apply ${ch.length} correction(s)</button>`:''}<p><button class="s" onclick="stkMode(false);$('#stk').innerHTML=stkList()">← Back to counting</button></p>`}
async function stkApply(btn){btn.disabled=true;const counts=Object.entries(S.stc).filter(([,v])=>v!==''&&+v>=0).map(([id,v])=>({id,qty:+v}));
 const {data,error}=await sb.rpc('apply_stocktake',{p_shop:S.shop.id,p_counts:counts});if(error){btn.disabled=false;return alert(error.message)}
 const r=data&&data[0]||{};lsSet(STK(),'');S.stc={};closeEdit();await load();saveCache();render();
 alert(`Stock-take saved ✔ ${r.changed||0} product(s) corrected.${+r.value_missing?' Missing: '+kes(r.value_missing)+'.':''}`)}

// ---------- Camera barcode scanning (Android Chrome; other phones can use a scanner or type) ----------
async function scanInto(inputId,cb){
 if(!('BarcodeDetector' in window)||!navigator.mediaDevices)return alert('This browser cannot scan with the camera. Use Chrome on Android, a barcode scanner, or type the code.');
 let det;try{det=new BarcodeDetector({formats:['ean_13','ean_8','upc_a','upc_e','code_128','code_39','qr_code']})}catch(e){det=new BarcodeDetector()}
 document.body.insertAdjacentHTML('beforeend',`<div class="modal" id="scanm"><div class="sheet"><h3>Point the camera at the barcode</h3>
  <video id="scv" playsinline muted style="width:100%;border-radius:12px;background:#000;max-height:60vh"></video><p><button style="width:100%" onclick="stopScan()">Cancel</button></p></div></div>`);
 try{S.scs=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}})}catch(e){stopScan();return alert('Camera not allowed. Allow camera access for this site and try again.')}
 const v=$('#scv');v.srcObject=S.scs;await v.play().catch(()=>{});
 const tick=async()=>{if(!S.scs)return;try{const r=await det.detect(v);if(r&&r.length){const code=r[0].rawValue;stopScan();try{navigator.vibrate&&navigator.vibrate(60)}catch(e){}
   if(inputId){const el=$('#'+inputId);if(el)el.value=code}if(cb)cb(code);return}}catch(e){}setTimeout(tick,250)};tick()}
function stopScan(){if(S.scs){S.scs.getTracks().forEach(t=>t.stop());S.scs=null}const m=$('#scanm');if(m)m.remove()}
function sellScanned(code){const p=S.products.find(x=>x.sku&&x.sku.toLowerCase()==code.toLowerCase());
 if(p)return add(p.id);
 if(S.role=='owner'&&confirm('No product has barcode '+code+'. Add it to your stock now?'))return newFromBarcode(code);
 alert('No product has barcode '+code+'. Ask the owner to add it in Stock.')}


// ---------- Price list for customers: WhatsApp chat or Status ----------
// Sell prices only (never buying prices), grouped by category, with the shop's phone and M-Pesa details.
function priceList(){closeEdit();const cats=[...new Set(S.products.map(p=>p.category||'').filter(Boolean))].sort();S.plc=S.plc||'';if(S.plIn==null)S.plIn=true;
 document.body.insertAdjacentHTML('beforeend',`<div class="modal" onclick="if(event.target==this)closeEdit()"><div class="sheet" style="max-height:96vh"><h3>📣 Share your prices</h3>
 <p class="lb">Send it to customers or groups, or copy it for your WhatsApp Status. Buying prices are never included.</p>
 ${cats.length?`<select id="plc" onchange="S.plc=this.value;plFill()"><option value="">All products</option>${cats.map(c=>`<option ${S.plc==c?'selected':''}>${esc(c)}</option>`).join('')}</select>`:''}
 <label class="row" style="margin:4px 0;cursor:pointer"><span>Only what is in stock</span><input id="pli" type="checkbox" style="width:22px;height:22px;margin:0" ${S.plIn?'checked':''} onchange="S.plIn=this.checked;plFill()"></label>
 <textarea id="plt" rows="10" style="width:100%;padding:12px;border:1px solid var(--line);border-radius:10px;font:inherit;background:var(--card);color:var(--tx)" oninput="plCount()"></textarea><small id="plk" class="lb"></small>
 <div class="m"><button onclick="plCopy(this)">📋 Copy</button><button class="p" onclick="window.open('https://wa.me/?text='+encodeURIComponent($('#plt').value),'_blank')">Send on WhatsApp</button></div>
 <div class="m"><button onclick="closeEdit()">Close</button></div></div></div>`);plFill()}
function priceText(cat,inStock){const P=S.products.filter(p=>p.active!==false&&(!cat||p.category==cat)&&(!inStock||+p.stock_qty>0)&&+p.sell_price>0),seen=new Set(),G={};
 for(const p of P){const nm=plainText(p.name)+(p.variant?' ('+plainText(p.variant)+')':''),k=nm.toLowerCase()+'|'+p.sell_price;if(seen.has(k))continue;seen.add(k);(G[p.category||'']=G[p.category||'']||[]).push(`${pEmo(p)} ${nm}: ${kes(p.sell_price)}`)}
 const keys=Object.keys(G).sort((a,b)=>!a?1:!b?-1:a.localeCompare(b)),L=[`*${S.shop.name}*${cat?' · '+cat:''}`,''];
 if(!P.length)return L.concat('(No products to show)').join('\n');
 for(const k of keys){if(keys.length>1)L.push(`*${k||'Other'}*`);L.push(...G[k].sort((a,b)=>a.localeCompare(b)),'')}
 const ph=S.shop.phone;if(ph)L.push(`📞 Call or WhatsApp: ${ph}`);if(payLine())L.push(payLine());return L.join('\n').trim()}
function plFill(){const t=$('#plt');if(!t)return;t.value=priceText(S.plc,S.plIn);plCount()}
function plCount(){const n=$('#plt').value.length;$('#plk').textContent=n>700?`${n} letters: good for chats. WhatsApp Status takes about 700, so pick one category for Status.`:`${n} letters: fits a chat or a Status.`}
async function plCopy(btn){const t=$('#plt');try{await navigator.clipboard.writeText(t.value)}catch(e){t.select();document.execCommand('copy')}btn.textContent='✓ Copied';setTimeout(()=>{btn.textContent='📋 Copy'},1500)}
