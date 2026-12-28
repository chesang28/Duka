// Builds the shop-type landing pages (boutique.html, boutique-sw.html, ...) from one template.
// Run after editing: node scripts/seo-pages.mjs   (the output files are committed; the app does not use this script)
import { writeFileSync, readFileSync } from 'node:fs';
const ROOT = new URL('..', import.meta.url).pathname, SITE = 'https://dukaapp.co.ke/', WA = '254701252785';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Reuse the marketing page's styles so every page looks the same.
const home = readFileSync(ROOT + 'home.html', 'utf8');
const CSS = home.slice(home.indexOf('<style>') + 7, home.indexOf('</style>')) + '.types{display:flex;flex-wrap:wrap;gap:8px}.types a{padding:8px 12px;border:1px solid var(--line);border-radius:20px;text-decoration:none;color:var(--tx);font-size:15px}.types a.on{border-color:var(--accent);color:var(--accent)}';

const T = {
  en: { nav: ['Features', 'Pricing', 'Kiswahili', 'Log in'], start: 'Start free for 30 days', demo: '👀 Try the demo shop', note: 'No card needed. Pay by M-Pesa from KES 500 a month. Works without internet. Kiswahili or English.',
    built: (n) => `Built for ${n}`, also: 'Also in every Duka', alsoList: ['Fast selling with WhatsApp or printed receipts', 'Customer debts with WhatsApp reminders', 'Stock-take that shows missing stock in shillings', 'Evening cash count and a closing summary to the boss', 'Staff accounts with permissions you choose', 'Works offline, in Kiswahili or English'],
    more: 'See all features and pricing', price: 'Pricing', priceLead: '30 days free with everything. Then Basic KES 500, Standard KES 1,000 or Premium KES 2,000 a month, paid by M-Pesa.',
    q: 'Questions', ready: 'Ready to try it in your shop?', readyLead: '30 days free. No card. Cancel any time.', ask: '💬 Ask us on WhatsApp', askText: 'Hello, I would like to know more about Duka for my',
    other: 'Duka for other shops', home: 'home.html', homeName: 'Home', foot: 'Kabarnet, Kenya', terms: 'Terms', privacy: 'Privacy', login: 'Log in', lang: 'en', alt: 'Duka app on a phone' },
  sw: { nav: ['Huduma', 'Bei', 'English', 'Ingia'], start: 'Anza bure siku 30', demo: '👀 Jaribu duka la mfano', note: 'Hakuna kadi. Lipa kwa M-Pesa kuanzia KES 500 kwa mwezi. Inafanya kazi bila intaneti. Kiswahili au Kiingereza.',
    built: (n) => `Imetengenezwa kwa ${n}`, also: 'Pia kwenye kila Duka', alsoList: ['Kuuza haraka na risiti za WhatsApp au printa', 'Madeni ya wateja na vikumbusho vya WhatsApp', 'Hesabu ya stoo inayoonyesha upotevu kwa shilingi', 'Hesabu ya pesa jioni na muhtasari kwa bosi', 'Akaunti za wafanyakazi na ruhusa unazochagua', 'Inafanya kazi bila intaneti, Kiswahili au Kiingereza'],
    more: 'Ona huduma zote na bei', price: 'Bei', priceLead: 'Siku 30 bure na kila kitu. Kisha Basic KES 500, Standard KES 1,000 au Premium KES 2,000 kwa mwezi, kwa M-Pesa.',
    q: 'Maswali', ready: 'Uko tayari kujaribu kwenye duka lako?', readyLead: 'Siku 30 bure. Hakuna kadi. Acha wakati wowote.', ask: '💬 Tuulize WhatsApp', askText: 'Habari, ningependa kujua zaidi kuhusu Duka kwa',
    other: 'Duka kwa maduka mengine', home: 'home-sw.html', homeName: 'Mwanzo', foot: 'Kabarnet, Kenya', terms: 'Masharti', privacy: 'Faragha', login: 'Ingia', lang: 'sw', alt: 'Programu ya Duka kwenye simu' },
};

const PAGES = [
  { slug: 'boutique', img: 'screen-sell.jpg',
    en: { name: 'boutiques', short: 'Boutique', title: 'Boutique app for clothes and shoe shops in Kenya · Duka', desc: 'Duka is the boutique app for Kenyan clothes, shoe and fashion shops: sizes and colours, deposits (lay-by), stock, debts and real profit on your phone. 30 days free.',
      h1: 'The boutique app for clothes and shoe shops. <em>Every size, every colour, every shilling.</em>', lead: 'Record sales in seconds, keep stock by size and colour, take deposits for items customers collect later, and see your real profit. Made for Kenyan boutiques, shoe shops and fashion stores.',
      f: [['👗', 'Sizes and colours', 'One product with its sizes and colours, like "Shirt (M, L, XL)". A colour dot shows on every item so staff pick the right one.'], ['🧾', 'Deposits (lay-by)', 'Customer pays part now and collects later. Duka keeps the item aside, records each payment and reminds you who still owes.'], ['📣', 'Share your prices', 'One tap makes a neat price list with pictures for WhatsApp chats, groups or your Status. Buying prices are never shown.'], ['👩‍💼', 'Staff add stock', 'Let a trusted staff member add new stock while the owner fills in buying prices later, from one screen.'], ['🏷️', 'Discounts with control', 'Allow price changes only for the people you choose. Every discount shows on the receipt and in your reports.'], ['📈', 'Real profit', 'See what each day, week or month really made after expenses, and which items sell best.']],
      faq: [['Can I record sizes and colours?', 'Yes. Each product can have its sizes or colours, and you can search by them. Pictures are picked from the name, like 👖 for jeans and 👠 for heels.'], ['Can customers pay a deposit and collect later?', 'Yes. Use "Keep aside": record the deposit, add more payments any time, and mark it collected when they pick it up.'], ['Can my staff add new stock?', 'Yes, if you allow it. Staff can add products and quantities; you fill in buying prices later in one screen sorted by price.']] },
    sw: { name: 'maduka ya nguo na viatu', short: 'Boutique', title: 'Programu ya boutique kwa maduka ya nguo na viatu Kenya · Duka', desc: 'Duka ni programu ya boutique kwa maduka ya nguo, viatu na mitindo Kenya: saizi na rangi, amana (weka kando), stoo, madeni na faida halisi kwenye simu. Siku 30 bure.',
      h1: 'Programu ya boutique kwa maduka ya nguo na viatu. <em>Kila saizi, kila rangi, kila shilingi.</em>', lead: 'Rekodi mauzo kwa sekunde, weka stoo kwa saizi na rangi, pokea amana kwa bidhaa ambazo wateja watachukua baadaye, na uone faida halisi.',
      f: [['👗', 'Saizi na rangi', 'Bidhaa moja na saizi na rangi zake, kama "Shati (M, L, XL)". Alama ya rangi inaonekana ili wafanyakazi wachague sahihi.'], ['🧾', 'Amana (weka kando)', 'Mteja analipa sehemu sasa na kuchukua baadaye. Duka inaweka bidhaa kando, inarekodi kila malipo na kukukumbusha anayedaiwa.'], ['📣', 'Shiriki bei zako', 'Bonyeza mara moja upate orodha ya bei na picha kwa WhatsApp, vikundi au Status. Bei za kununua hazionyeshwi.'], ['👩‍💼', 'Wafanyakazi waongeze stoo', 'Ruhusu mfanyakazi unayemwamini aongeze stoo mpya, kisha mwenye duka ajaze bei za kununua baadaye kwenye skrini moja.'], ['🏷️', 'Punguzo kwa udhibiti', 'Ruhusu kubadilisha bei kwa watu unaowachagua tu. Kila punguzo linaonekana kwenye risiti na ripoti.'], ['📈', 'Faida halisi', 'Ona kila siku, wiki au mwezi umepata kiasi gani baada ya matumizi, na bidhaa zinazouzwa zaidi.']],
      faq: [['Naweza kurekodi saizi na rangi?', 'Ndiyo. Kila bidhaa inaweza kuwa na saizi au rangi zake, na unaweza kutafuta kwazo.'], ['Mteja anaweza kulipa amana na kuchukua baadaye?', 'Ndiyo. Tumia "Weka kando": rekodi amana, ongeza malipo wakati wowote, na uweke imechukuliwa akichukua.'], ['Wafanyakazi wangu wanaweza kuongeza stoo?', 'Ndiyo, ukiruhusu. Wanaongeza bidhaa na idadi; wewe unajaza bei za kununua baadaye.']] } },
  { slug: 'pharmacy', img: 'screen-stocktake.jpg',
    en: { name: 'pharmacies and chemists', short: 'Pharmacy', title: 'Pharmacy and chemist stock app in Kenya · Duka', desc: 'Pharmacy app for Kenyan chemists: expiry dates, strengths like 500mg, strips and boxes, stock-take, credit and real profit on your phone. 30 days free.',
      h1: 'The stock app for pharmacies and chemists. <em>Know what is expiring before it costs you.</em>', lead: 'Sell by strip, box or bottle, track expiry dates, find missing stock and see your real profit. Made for Kenyan chemists and pharmacies.',
      f: [['📅', 'Expiry dates', 'Add the expiry date to each product. Duka lists what expires in the next 30 days and sorts your stock by expiry.'], ['💊', 'Strengths and packs', 'Record strengths like 500mg and sell by strip, box, bottle, piece or ml.'], ['📷', 'Barcode scanning', 'Scan to find a product at the counter or add new stock. Search also finds names typed in any way.'], ['🔍', 'Stock-take', 'Count your shelves and Duka shows, in shillings, what has gone missing since the last count.'], ['👨‍⚕️', 'Staff permissions', 'Staff sell without seeing profit or changing prices, unless you allow it. Every void and discount is recorded.'], ['📒', 'Customer credit', 'Regular customers on credit, with limits, statements and WhatsApp reminders.']],
      faq: [['Does Duka track expiry dates?', 'Yes. Pharmacy shops get an expiry date on each product and a list of what expires within 30 days on the Today screen.'], ['Can I sell part of a box?', 'Yes. Use the unit that fits, like strip or piece, and set the price per unit.'], ['Is it a full pharmacy system with prescriptions?', 'No. Duka is for sales, stock, expiry, credit and profit. It does not keep patient records or prescriptions.']] },
    sw: { name: 'famasia na kemisti', short: 'Famasia', title: 'Programu ya stoo kwa famasia na kemisti Kenya · Duka', desc: 'Duka ni programu ya famasia kwa kemisti za Kenya: tarehe za kuisha, nguvu kama 500mg, strip na boksi, hesabu ya stoo, madeni ya wateja na faida halisi. Siku 30 bure.',
      h1: 'Programu ya stoo kwa famasia na kemisti. <em>Jua kinachoisha muda kabla hakijakugharimu.</em>', lead: 'Uza kwa strip, boksi au chupa, fuatilia tarehe za kuisha, tafuta stoo inayopotea na uone faida halisi.',
      f: [['📅', 'Tarehe za kuisha', 'Weka tarehe ya kuisha kwa kila bidhaa. Duka inaorodhesha zinazoisha ndani ya siku 30.'], ['💊', 'Nguvu na pakiti', 'Rekodi nguvu kama 500mg na uuze kwa strip, boksi, chupa, kipande au ml.'], ['📷', 'Kuskani barcode', 'Skani kupata bidhaa kaunta au kuongeza stoo mpya.'], ['🔍', 'Hesabu ya stoo', 'Hesabu rafu zako na Duka inaonyesha, kwa shilingi, kilichopotea tangu hesabu iliyopita.'], ['👨‍⚕️', 'Ruhusa za wafanyakazi', 'Wafanyakazi wanauza bila kuona faida au kubadilisha bei, isipokuwa ukiruhusu.'], ['📒', 'Madeni ya wateja', 'Wateja wa kawaida kwa mkopo, na kikomo, taarifa na vikumbusho vya WhatsApp.']],
      faq: [['Duka inafuatilia tarehe za kuisha?', 'Ndiyo. Famasia zinapata tarehe ya kuisha kwa kila bidhaa na orodha ya zinazoisha ndani ya siku 30.'], ['Naweza kuuza sehemu ya boksi?', 'Ndiyo. Tumia kipimo kinachofaa, kama strip au kipande, na uweke bei kwa kila kimoja.'], ['Ni mfumo kamili wa famasia na maagizo ya daktari?', 'Hapana. Duka ni ya mauzo, stoo, tarehe za kuisha, madeni na faida. Haihifadhi rekodi za wagonjwa.']] } },
  { slug: 'agrovet', img: 'screen-debts.jpg',
    en: { name: 'agrovets', short: 'Agrovet', title: 'Agrovet app for stock, credit and profit in Kenya · Duka', desc: 'Agrovet app for Kenya: sell fertiliser by the bag or kg, seeds, feeds and vet drugs, with expiry dates and farmer credit on your phone. 30 days free.',
      h1: 'The agrovet app for Kenyan farm shops. <em>Bags, kilos, seeds and farmer credit, sorted.</em>', lead: 'Sell fertiliser by the bag or kilo, keep seeds, feeds and vet drugs in stock with expiry dates, and never forget which farmer owes you. Made for Kenyan agrovets.',
      f: [['⚖️', 'Bags and kilos', 'Sell a whole bag or part of it, by kg, litre, packet or bottle. Quick ½ and ¼ buttons at the counter.'], ['📒', 'Farmer credit', 'Farmers who pay after harvest: every credit sale recorded, with limits, statements and a weekly WhatsApp reminder round.'], ['📅', 'Expiry dates', 'Vet drugs, chemicals and seeds with expiry dates, and a list of what expires in the next 30 days.'], ['🚚', 'Suppliers', 'Record deliveries and what you owe each supplier, and pay them off over time.'], ['📦', 'Running-low list', 'See what is running low before planting season and send a ready order list to your supplier.'], ['🔍', 'Stock-take', 'Count the store and Duka shows in shillings what has gone missing.']],
      faq: [['Can I sell part of a bag?', 'Yes. Sell by kg or the unit you choose, with quick ½ and ¼ buttons.'], ['Can I give farmers credit until harvest?', 'Yes. Record credit sales against each farmer, set a limit, and send reminders on WhatsApp when payment is due.'], ['Does it track expiry dates?', 'Yes. Agrovet shops get expiry dates on products and a list of what expires soon.']] },
    sw: { name: 'maduka ya agrovet', short: 'Agrovet', title: 'Programu ya agrovet kwa stoo, madeni na faida Kenya · Duka', desc: 'Duka ni programu ya agrovet Kenya: uza mbolea kwa gunia au kilo, mbegu, chakula cha mifugo na dawa, fuatilia tarehe za kuisha na madeni ya wakulima. Siku 30 bure.',
      h1: 'Programu ya agrovet kwa maduka ya kilimo. <em>Magunia, kilo, mbegu na madeni ya wakulima.</em>', lead: 'Uza mbolea kwa gunia au kilo, weka mbegu, chakula cha mifugo na dawa na tarehe za kuisha, na usisahau mkulima anayedaiwa.',
      f: [['⚖️', 'Magunia na kilo', 'Uza gunia zima au sehemu yake, kwa kilo, lita, pakiti au chupa. Vitufe vya ½ na ¼ kaunta.'], ['📒', 'Madeni ya wakulima', 'Wakulima wanaolipa baada ya mavuno: kila mauzo ya mkopo yanarekodiwa, na kikomo na vikumbusho vya WhatsApp kila wiki.'], ['📅', 'Tarehe za kuisha', 'Dawa za mifugo, kemikali na mbegu na tarehe za kuisha, na orodha ya zinazoisha ndani ya siku 30.'], ['🚚', 'Wasambazaji', 'Rekodi mizigo na unachodaiwa na kila msambazaji, na uwalipe polepole.'], ['📦', 'Orodha ya zinazoisha', 'Ona kinachoisha kabla ya msimu wa kupanda na umtumie msambazaji orodha ya kuagiza.'], ['🔍', 'Hesabu ya stoo', 'Hesabu stoo na Duka inaonyesha kwa shilingi kilichopotea.']],
      faq: [['Naweza kuuza sehemu ya gunia?', 'Ndiyo. Uza kwa kilo au kipimo unachochagua, na vitufe vya ½ na ¼.'], ['Naweza kuwapa wakulima mkopo hadi mavuno?', 'Ndiyo. Rekodi mauzo ya mkopo kwa kila mkulima, weka kikomo, na utume vikumbusho vya WhatsApp.'], ['Inafuatilia tarehe za kuisha?', 'Ndiyo. Agrovet zinapata tarehe za kuisha na orodha ya zinazoisha karibuni.']] } },
  { slug: 'hardware', img: 'screen-stocktake.jpg',
    en: { name: 'hardware shops', short: 'Hardware', title: 'Hardware shop app for stock and sales in Kenya · Duka', desc: 'Hardware shop app for Kenya: cement by the bag, nails by the kg, pipes by the length, suppliers, stock-take and real profit on your phone. 30 days free.',
      h1: 'The app for Kenyan hardware shops. <em>From cement bags to nails by the kilo.</em>', lead: 'Sell by the bag, kg, metre, length, roll or sheet, track what you owe suppliers, and find stock that goes missing from the yard. Made for Kenyan hardware shops.',
      f: [['📏', 'Every unit you sell', 'Bags, kg, metres, lengths, rolls, sheets and pieces. Sizes like ½ inch or gauge 30 on each item.'], ['🚚', 'Suppliers and deliveries', 'Record each delivery, its cost and what you still owe, and pay suppliers in parts.'], ['🔍', 'Stock-take', 'Count the store and yard and Duka shows in shillings what is missing.'], ['📥', 'Load your list fast', 'Import from Excel, pick common hardware items, or paste a list from WhatsApp.'], ['📒', 'Contractor credit', 'Fundis and contractors on credit, with limits, statements and reminders.'], ['👷', 'Staff you can trust', 'Staff sell without seeing profit; voids and discounts only if you allow, all recorded.']],
      faq: [['Can I sell nails by the kg and pipes by the length?', 'Yes. Hardware shops get units like kg, metre, length, roll, sheet and bag.'], ['Can I track what I owe suppliers?', 'Yes. Record deliveries and payments for each supplier and see the balance.'], ['Can I import my stock from Excel?', 'Yes. Upload your Excel list, or send it to us on WhatsApp.']] },
    sw: { name: 'maduka ya hardware', short: 'Hardware', title: 'Programu ya hardware kwa stoo na mauzo Kenya · Duka', desc: 'Duka ni programu ya maduka ya hardware Kenya: simenti kwa gunia, misumari kwa kilo, mabati, mabomba kwa urefu, wasambazaji, hesabu ya stoo na faida halisi. Siku 30 bure.',
      h1: 'Programu ya maduka ya hardware. <em>Kutoka magunia ya simenti hadi misumari kwa kilo.</em>', lead: 'Uza kwa gunia, kilo, mita, urefu, roli au shiti, fuatilia unachodaiwa na wasambazaji, na upate stoo inayopotea.',
      f: [['📏', 'Kila kipimo', 'Magunia, kilo, mita, urefu, roli, shiti na vipande. Saizi kama inchi ½ au gauge 30.'], ['🚚', 'Wasambazaji na mizigo', 'Rekodi kila mzigo, bei yake na unachodaiwa, na ulipe kidogo kidogo.'], ['🔍', 'Hesabu ya stoo', 'Hesabu stoo na yadi na Duka inaonyesha kwa shilingi kilichopotea.'], ['📥', 'Weka orodha haraka', 'Leta kutoka Excel, chagua bidhaa za kawaida za hardware, au bandika orodha kutoka WhatsApp.'], ['📒', 'Madeni ya mafundi', 'Mafundi na wakandarasi kwa mkopo, na kikomo, taarifa na vikumbusho.'], ['👷', 'Wafanyakazi wa kuaminika', 'Wafanyakazi wanauza bila kuona faida; kufuta mauzo na punguzo ukiruhusu tu.']],
      faq: [['Naweza kuuza misumari kwa kilo na mabomba kwa urefu?', 'Ndiyo. Hardware zinapata vipimo kama kilo, mita, urefu, roli, shiti na gunia.'], ['Naweza kufuatilia ninachodaiwa na wasambazaji?', 'Ndiyo. Rekodi mizigo na malipo kwa kila msambazaji.'], ['Naweza kuleta stoo kutoka Excel?', 'Ndiyo. Pakia orodha ya Excel, au tutumie WhatsApp.']] } },
  { slug: 'decor', img: 'screen-sell.jpg',
    en: { name: 'home décor and flower shops', short: 'Home décor', title: 'App for home décor, flower and bedding shops in Kenya · Duka', desc: 'Shop app for Kenyan home décor, flower, bedding, wig and party shops: pictures, categories, deposits, stock and profit on your phone. 30 days free.',
      h1: 'The app for décor, flower and bedding shops. <em>Hundreds of items, easy to find.</em>', lead: 'Flowers, vases, duvets, curtains, wigs, party and bridal items: group them, find them fast, and know what sells. Made for Kenyan décor shops.',
      f: [['🖼️', 'A picture for every item', 'Duka picks a picture from the name: 💐 for flowers, 🛏️ for duvets, 💇 for wigs. Even names typed in fancy fonts.'], ['🗂️', 'Categories', 'Flowers, vases, bedding, bridal, party: give each item a category, type the category to see them all, or share one category\'s prices.'], ['🔎', 'Search that finds it', '"pillow cover" finds "Pillow covers". Search works with plurals and fancy letters.'], ['🧾', 'Deposits for events', 'Weddings and parties: take a deposit, keep items aside and record each payment.'], ['📣', 'Share prices on WhatsApp', 'Send a price list with pictures to customers or post it on your Status, one category at a time.'], ['📈', 'What sells', 'See your best sellers and real profit for any day, week or month.']],
      faq: [['Will my products have pictures?', 'Yes. Duka picks a fitting picture from each product name, and shows a picture for your shop type for anything it does not recognise.'], ['Can I group items into categories?', 'Yes. Add a category to each product, find them by typing the category, and send a price list for one category at a time.'], ['Can customers pay a deposit for an event?', 'Yes. Use "Keep aside" to record deposits and payments until the items are collected.']] },
    sw: { name: 'maduka ya mapambo na maua', short: 'Mapambo', title: 'Programu ya maduka ya mapambo, maua na mashuka Kenya · Duka', desc: 'Duka ni programu ya maduka ya mapambo ya nyumba, maua bandia, mashuka, wigi na sherehe Kenya: picha, aina, amana, stoo na faida kwenye simu. Siku 30 bure.',
      h1: 'Programu ya maduka ya mapambo na maua. <em>Mamia ya bidhaa, rahisi kupata.</em>', lead: 'Maua, vazi, duveti, mapazia, wigi, vitu vya sherehe na harusi: viweke kwa aina, vipate haraka, na ujue kinachouzwa.',
      f: [['🖼️', 'Picha kwa kila bidhaa', 'Duka inachagua picha kutoka jina: 💐 kwa maua, 🛏️ kwa duveti, 💇 kwa wigi.'], ['🗂️', 'Aina', 'Maua, vazi, mashuka, harusi, sherehe: weka aina kwa kila bidhaa, andika jina la aina uzione zote, au shiriki bei za aina moja.'], ['🔎', 'Utafutaji unaopata', '"pillow cover" inapata "Pillow covers". Inafanya kazi na wingi na herufi za mapambo.'], ['🧾', 'Amana za sherehe', 'Harusi na sherehe: pokea amana, weka bidhaa kando na rekodi kila malipo.'], ['📣', 'Shiriki bei WhatsApp', 'Tuma orodha ya bei na picha kwa wateja au weka kwenye Status.'], ['📈', 'Kinachouzwa', 'Ona bidhaa zinazouzwa zaidi na faida halisi.']],
      faq: [['Bidhaa zangu zitakuwa na picha?', 'Ndiyo. Duka inachagua picha inayofaa kutoka jina la kila bidhaa.'], ['Naweza kuweka bidhaa kwa aina?', 'Ndiyo. Ongeza aina kwa kila bidhaa, zitafute kwa kuandika aina, na utume orodha ya bei ya aina moja.'], ['Wateja wanaweza kulipa amana kwa sherehe?', 'Ndiyo. Tumia "Weka kando" kurekodi amana na malipo hadi bidhaa zichukuliwe.']] } },
];

const url = (slug, lang) => `${slug}${lang == 'sw' ? '-sw' : ''}.html`;
function page(p, lang) {
  const c = p[lang], t = T[lang], other = lang == 'en' ? 'sw' : 'en', self = SITE + url(p.slug, lang);
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'SoftwareApplication', name: 'Duka', url: SITE, applicationCategory: 'BusinessApplication', operatingSystem: 'Android, iOS, Web', inLanguage: lang, description: c.desc, image: SITE + 'img/' + p.img,
      offers: { '@type': 'AggregateOffer', priceCurrency: 'KES', lowPrice: '500', highPrice: '2000', offerCount: '3' }, publisher: { '@id': SITE + '#org' } },
    { '@type': 'Organization', '@id': SITE + '#org', name: 'JOEDFRAME TECHNOLOGIES', url: SITE, logo: SITE + 'icons/icon-512.png' },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: t.homeName, item: SITE + t.home }, { '@type': 'ListItem', position: 2, name: c.short, item: self }] },
    { '@type': 'FAQPage', mainEntity: c.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] };
  const links = PAGES.map((x) => `<a href="${url(x.slug, lang)}"${x.slug == p.slug ? ' class="on" aria-current="page"' : ''}>${esc(x[lang].short)}</a>`).join('');
  return `<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#1d1815">
<title>${esc(c.title)}</title>
<meta name="description" content="${esc(c.desc)}">
<meta property="og:title" content="${esc(c.title)}">
<meta property="og:description" content="${esc(c.desc)}">
<meta property="og:image" content="${SITE}img/${p.img}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Duka">
<meta property="og:url" content="${self}">
<meta property="og:locale" content="${lang == 'sw' ? 'sw_KE' : 'en_KE'}">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="${self}">
<link rel="alternate" hreflang="en" href="${SITE + url(p.slug, 'en')}">
<link rel="alternate" hreflang="sw" href="${SITE + url(p.slug, 'sw')}">
<link rel="alternate" hreflang="x-default" href="${SITE + url(p.slug, 'en')}">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
<link rel="icon" href="icons/icon-192.png"><link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<style>${CSS}</style></head><body>
<header><div class="w"><a class="brand" href="${t.home}"><img src="icons/icon-192.png" alt="">Duka</a>
<nav><a class="hide" href="#features">${t.nav[0]}</a><a class="hide" href="#pricing">${t.nav[1]}</a><a href="${url(p.slug, other)}" hreflang="${other}">${t.nav[2]}</a><a href="index.html" class="btn s">${t.nav[3]}</a></nav></div></header>
<main class="w">
<div class="hero"><div>
<h1>${c.h1}</h1>
<p>${esc(c.lead)}</p>
<div class="cta"><a class="btn p" href="index.html">${t.start}</a><a class="btn" href="index.html?demo=1">${t.demo}</a></div>
<p class="note">${t.note}</p>
</div><div class="phone"><img src="img/${p.img}" alt="${esc(t.alt)}" width="390" height="780"></div></div>
<section id="features"><h2>${esc(t.built(c.name))}</h2>
<div class="grid">${c.f.map(([i, h, d]) => `<div class="card"><div class="ico">${i}</div><h3>${esc(h)}</h3><p>${esc(d)}</p></div>`).join('')}</div></section>
<section><h2>${t.also}</h2><div class="grid">${t.alsoList.map((x) => `<div class="card"><p>✓ ${esc(x)}</p></div>`).join('')}</div>
<p style="margin-top:18px"><a href="${t.home}#features">${t.more} ›</a></p></section>
<section id="pricing"><h2>${t.price}</h2><p class="lead">${t.priceLead}</p><a class="btn" href="${t.home}#pricing">${t.more}</a></section>
<section><h2>${t.q}</h2>${c.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>
<section><h2>${t.other}</h2><div class="types">${links}</div></section>
<section style="text-align:center"><h2>${t.ready}</h2><p class="lead">${t.readyLead}</p>
<div class="cta" style="justify-content:center"><a class="btn p" href="index.html">${t.start}</a><a class="btn" href="https://wa.me/${WA}?text=${encodeURIComponent(t.askText + ' ' + c.short)}" rel="noopener">${t.ask}</a></div></section>
</main>
<footer><div class="w"><span>© JOEDFRAME TECHNOLOGIES · ${t.foot} · <a href="https://wa.me/${WA}" rel="noopener">0701 252 785</a></span>
<span><a href="${t.home}">${t.homeName}</a> · <a href="terms.html">${t.terms}</a> · <a href="privacy.html">${t.privacy}</a> · <a href="index.html">${t.login}</a></span></div></footer>
</body></html>
`;
}
const out = [];
for (const p of PAGES) for (const lang of ['en', 'sw']) { writeFileSync(ROOT + url(p.slug, lang), page(p, lang)); out.push(url(p.slug, lang)); }
// Sitemap: the marketing pages, shop-type pages and legal pages (the app itself at / points to home.html).
const today = new Date().toISOString().slice(0, 10);
const sm = [['', '0.6', 'weekly'], ['home.html', '1.0', 'weekly'], ['home-sw.html', '0.9', 'weekly'], ...out.map((u) => [u, '0.8', 'monthly']), ['privacy.html', '0.3', 'yearly'], ['terms.html', '0.3', 'yearly']];
writeFileSync(ROOT + 'sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sm.map(([u, pr, f]) => `  <url><loc>${SITE}${u}</loc><lastmod>${today}</lastmod><changefreq>${f}</changefreq><priority>${pr}</priority></url>`).join('\n')}\n</urlset>\n`);
console.log('wrote', out.join(' '), '+ sitemap.xml');
