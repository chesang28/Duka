// Duka · At a glance: today's money with a goal ring, best seller, "this month Duka kept track of",
// product pictures, confetti when the daily goal is reached, and the animated preview on the sign-in page.

// ---------- Product pictures (emoji guessed from the name; English, Kiswahili and Kenyan brand names) ----------
// Order: the shop type's own list, then the shared list, then the category, then a picture for the shop type.
// A product never shows the plain 📦 box. Emoji are from 2018 or older (Emoji 11); NEW11 lists the 2018 ones,
// and phones that cannot draw them get the shop-type picture instead of an empty square.
const PEMO_TYPE = {
  hardware: [[/cement|ballast|\bsand\b|hardcore|stones?\b|bricks?|blocks?\b|gypsum|putty|filler|tile|grout|plaster of/, '🧱'],
    [/nail|screw|bolt|\bnuts?\b|washer|rivet|hinge|bracket/, '🔩'], [/iron sheet|mabati|ridge|roofing|gutter|fascia|window glass|\bglass\b/, '🏠'],
    [/timber|mbao|plywood|blockboard|\bboard|\bwood|\bpole/, '🌲'], [/steel|rebar|\by\d+\b|brc|mesh|wire|chain ?link|welding|angle line|tube\b/, '⛓️'],
    [/paint|primer|undercoat|thinner|turpentine|varnish|crown|sadolin|basco|emulsion|gloss/, '🎨'], [/brush|roller/, '🖌️'],
    [/pipe|pvc|\bgi\b|ppr|elbow|\btee\b|union|valve|\btaps?\b|sink|water tank|\btank/, '🚰'], [/toilet|closet|cistern/, '🚽'], [/shower/, '🚿'],
    [/padlock|lock|\bkeys?\b/, '🔒'], [/\bdoors?\b|\bgates?\b|handle/, '🚪'], [/cable|electric|switch|socket|breaker|conduit|holder|insulation|extension/, '🔌'],
    [/glue|silicone|adhesive|sealant/, '🧴'], [/hammer/, '🔨'], [/spanner|wrench|pliers|screwdriver/, '🔧'], [/tape measure|ruler|spirit level|level\b/, '📏'],
    [/drill|saw|grind|cutting disc|sandpaper|sand paper|trowel|tool|ladder|rope/, '🛠️'], [/wheelbarrow|jembe|spade|shovel|panga|pick ?axe|rake|mattock/, '⛏️'],
    [/glove/, '🧤'], [/gumboot|boot/, '👢'], [/helmet/, '⛑️'], [/mask/, '😷'], [/overall|reflector|dustcoat/, '👷']],
  pharmacy: [[/syringe|needle|cannula|inject|vaccine|insulin|\bdrip\b|catheter|\biv\b/, '💉'], [/thermometer|bp machine|blood pressure/, '🌡️'],
    [/test|glucometer/, '🧪'], [/bandage|gauze|plaster|elastoplast|strapping|cotton wool|first aid/, '🤕'], [/condom|durex|trust\b|kiss\b/, '🛡️'],
    [/wheelchair|crutch|walking stick/, '♿']],
  agrovet: [[/milk|teat|udder|milking/, '🥛'], [/seed|mbegu|seedling/, '🌱'], [/fertili|mbolea|\bdap\b|\bcan\b|npk|urea|manure|foliar|booster|nitrate|mavuno|\btsp\b/, '🌿'],
    [/acaricide|\bticks?\b|\bdip\b|triatix|steladone|ectomin/, '🐄'], [/worm|albendazole|ivermectin|oxytet|penstrep|antibiotic|vaccine|newcastle|gumboro|inject|syringe|needle/, '💉'],
    [/rat\b|rodent/, '🐀'], [/tsetse|\btraps?\b|pesticide|insecticide|herbicide|weed|roundup|fungicide|duduthrin|actellic|dudu|thunder|bulldock|ridomil|mancozeb|spray(?!er)/, '🐛'],
    [/chicks\b|day.old/, '🐣'], [/layer|chick|grower|broiler|kienyeji|poultry|kuku|feeder|drinker|incubator|brooder|egg tray/, '🐔'],
    [/dairy|cow|ng.ombe|mineral|lick|maclick|calcium|\bhay\b|silage|napier|molasses|cattle/, '🐄'], [/pig|nguruwe/, '🐖'], [/\bdog/, '🐕'], [/\bcat\b|\bcats\b/, '🐈'],
    [/fish/, '🐟'], [/rabbit|sungura/, '🐇'], [/goat|mbuzi/, '🐐'], [/sheep|kondoo/, '🐑'], [/\bbees?\b|hive|nyuki/, '🐝'],
    [/sprayer|knapsack|drip kit|hose|irrigation|water pipe/, '🚿'], [/jembe|panga|slasher|rake|fork|pruning|shears|wheelbarrow|chaff|spade/, '⛏️'],
    [/gunny|sack|hermetic|pics bag|grain bag|storage bag|\bbags?\b/, '🛍️'], [/shade net|greenhouse|mulch/, '🌿'], [/feed|meal|mash|pellet/, '🐄']],
  boutique: [[/underwear|boxer|brief|pant(y|ies)|knicker|lingerie|\bbra\b|bikini|swim/, '👙'], [/pyjama|pajama|night ?(dress|wear|gown)|sleepwear/, '👘'],
    [/romper|bodysuit|onesie|baby|\bbibs?\b|infant/, '👶'], [/\bsuits?\b|tuxedo|waistcoat/, '🤵'], [/hoodie|sweat|cardigan|pullover|jumper|coat|jacket|blazer/, '🧥'],
    [/necktie|\bties?\b|bow tie/, '👔'], [/hijab|abaya|buibui/, '🧕'], [/kaftan|dera|kitenge|ankara|maxi|jumpsuit|dress|gown|rinda/, '👗'], [/blouse/, '👚'],
    [/short|chino|khaki|cargo|legging|tights|jogger|tracksuit|trouser|jean|pant|suruali|belt/, '👖'],
    [/heel|stiletto/, '👠'], [/flat shoe|ballerina|doll shoe|pump/, '🥿'], [/slipper|flip.?flop|sandal|crocs|open shoe|patipati/, '👡'],
    [/loafer|official|leather shoe|oxford|brogue|moccasin/, '👞'], [/boot/, '👢'], [/sneaker|converse|rubber|air ?force|jordan|vans|canvas|timberland|shoe|viatu|kiatu/, '👟'],
    [/beanie|marvin|durag|headwrap|head ?wrap|head.?cap|bonnet/, '🧣'], [/handkerchief|hanky/, '🧣'], [/uniform/, '👕'], [/towel/, '🛀']],
  decor: [[/christmas|xmas|tinsel|bauble/, '🎄'], [/flower|\brose|lily|orchi|carnation|bouquet|bonsai|wistaria|wisteria|wistna|tulip|daisy|corsage|boutonniere/, '💐'],
    [/artificial grass|turf|\bplants?\b|\bpalm|leaves|\bleaf|creeper/, '🌿'], [/flower ?pot|\bpots?\b|planter|hanging basket/, '🌱'], [/\bvases?\b/, '🏺'],
    [/pillow|cushion|throw\b/, '🛋️'], [/duvet|blanket|sheet|shuka|\bnets?\b|mattress|comforter|bed ?cover|bedding/, '🛏️'],
    [/towel|bath ?mat|apron/, '🛀'], [/curtain|sheer|tieback|carpet|\brugs?\b|doormat|\bmats?\b/, '🏠'], [/\bwigs?\b|\bhair|headband|weave|braid|lash|wig cap/, '💇'], [/ball?oon/, '🎈'],
    [/popper|confetti|banner|garland|bunting/, '🎉'], [/ribbon|\bsash\b/, '🎀'], [/teddy/, '🧸'], [/basket|hamper/, '🧺'], [/valentine|\bcards?\b/, '💌'], [/\bfans?\b/, '🌀'],
    [/mirror/, '✨'], [/crown|tiara/, '👑'], [/extension|socket/, '🔌'], [/reflector/, '👷'], [/portrait|frame|picture|wall art|painting|sticker/, '🖼️'],
    [/clock/, '⏰'], [/snow/, '❄️'], [/\bstars?\b/, '⭐'], [/grape/, '🍇'], [/porch|wedding|bridal|bride|veil/, '💒'], [/light|lamp|chandelier|bulb/, '💡'],
    [/sculpture|figurine|statue|ornament/, '🗿'], [/candle/, '🕯️'], [/tray|coaster|placemat|napkin|table ?(cloth|runner)|bowl|plate/, '🍽️'],
    [/shower/, '🚿'], [/cabinet|shelf|drawer/, '🗄️'], [/wrapping|gift/, '🎁'], [/spray/, '🧴']]
};
PEMO_TYPE.cosmetics = [[/lip(stick| ?gloss| ?balm| ?liner)?\b|\blips?\b/, '💄'], [/nail|manicure|pedicure|cutex/, '💅'],
  [/lash|mascara|eye ?liner|eyebrow|brow\b|eye ?shadow|kohl|wanja/, '👁️'], [/foundation|powder|concealer|make ?-?up|blush|primer|highlighter|contour|bb cream/, '💄'],
  [/brush|sponge|blender|loofah/, '🧽'], [/\bwigs?\b|\bhair|braid|weave|relaxer|shampoo|conditioner|comb|attachment|crochet/, '💇'],
  [/razor|shav|beard|aftershave/, '💈'], [/perfume|fragrance|cologne|body spray|body mist|roll.?on|deodorant/, '🌸'], [/soap|sabuni/, '🧼'],
  [/lotion|cream|jelly|vaseline|serum|toner|sunscreen|face ?wash|cleanser|\boil\b|gel|scrub|mask|moistur/, '🧴'], [/mirror/, '✨'], [/towel/, '🛀'], [/clip|band|bow\b/, '🎀']];
PEMO_TYPE.services = [[/hair ?cut|shave|beard|barber|kinyozi|trim/, '💈'], [/braid|cornrow|weave|relaxer|blow.?dry|hair|dread|locs|wig/, '💇'], [/manicure|pedicure|nail/, '💅'],
  [/make.?up/, '💄'], [/massage|spa|facial/, '💆'], [/print|photocopy|copy|typing|scan|lamination/, '🖨️'], [/passport|photo/, '📷'], [/kra|ecitizen|filing|application|helb|nhif|sha\b|form/, '📝'],
  [/motorbike|boda/, '🏍️'], [/car wash|wash.*car|saloon|suv|interior|engine/, '🚗'], [/laundry|duvet|iron|dry clean|wash/, '👕'], [/repair|fix|service/, '🔧'], [/charge|charging/, '🔌'], [/internet|browsing|wifi/, '💻']];
PEMO_TYPE.other = [];
// Shared by every shop type. More specific words come before general ones ("shoe polish" before "shoe").
const PEMO = [[/engine oil|brake|\bgear oil|motor oil/, '⛽'], [/shoe polish|kiwi\b/, '👞'], [/chair|\bstools?\b|sofa|furniture|\btables?\b(?! ?(cloth|runner|salt|spoon))/, '💺'], [/rat poison|\brats?\b|rodent/, '🐀'], [/insecticide|doom|mosquito coil|\bcoil\b|pesticide|dudu|baygon|raid\b/, '🐜'],
  [/toilet (paper|roll)|tissue|serviette|napkin|kitchen (towel|roll)/, '🧻'], [/toilet seat/, '🚽'], [/phone charger|charger|power ?bank/, '🔌'],
  [/earphone|headphone|earpiece/, '🎧'], [/phone|screen protector|sim ?card|airtime|bundle|scratch|m-?pesa|credit\b/, '📱'], [/memory card|flash ?dis[ck]|usb/, '💾'],
  [/laptop|computer/, '💻'], [/\bmouse\b/, '🖱️'], [/keyboard/, '⌨️'], [/\btv\b|television|decoder/, '📺'], [/remote/, '📡'], [/radio/, '📻'], [/speaker|woofer/, '🔊'],
  [/\bhair|relaxer/, '💇'], [/baby formula|formula|lactogen|\bnan\b|cerelac|feeding bottle|gripe/, '🍼'],
  [/diaper|pamper|huggies|softcare|molfix/, '🚼'], [/scour|steel wool|sponge|sufuria brush/, '🧽'], [/sanitary|always|\bpads?\b|kotex/, '🌸'],
  [/ketchup|tomato (sauce|paste)|\bsauce|\bpaste\b|tinned|canned|baked beans/, '🥫'], [/peanut butter|\bjam\b|honey|asali/, '🍯'],
  [/cooking fat|kasuku|kimbo|cowboy|\bfat\b|margarine|butter|blue band|prestige/, '🍳'], [/\boil|mafuta|elianto|golden fry|fresh fri|rina|salit/, '🌻'],
  [/sugar|sukari|kabras|mumias/, '🍬'], [/flour|unga|\batta\b|ngano|jogoo|pembe|soko\b|ajab|\bexe\b|hostess|porridge|\buji\b/, '🌾'], [/rice|mchele|pishori|basmati/, '🍚'],
  [/bread|\bloaf\b|supaloaf|mkate|festive|toast/, '🍞'], [/chapati|pancake/, '🥞'], [/mandazi|doughnut|donut|cake|muffin|bun\b|scone/, '🍩'],
  [/yog|milk|maziwa|mala\b|lala\b|brookside|ilara|tuzo|fresha/, '🥛'], [/\btea\b|\bchai\b|ketepa|majani|kericho gold/, '🍵'], [/coffee|kahawa|nescafe|africafe/, '☕'],
  [/cocoa|milo|chocolate|cadbury|drinking choc/, '🍫'], [/salt|chumvi|kensalt/, '🧂'], [/spice|masala|curry|pilau|royco|mchuzi|soup|cube/, '🍲'],
  [/bleach|jik|harpic|dettol|savlon|antiseptic|disinfect|sanitizer|softener|downy|toilet clean/, '🧴'],
  [/soap|sabuni|washing|detergent|\bomo\b|ariel|sunlight|toss|geisha|menengai|white star|ushindi|imperial|panga soap|msafi/, '🧼'],
  [/match|lighter|kibiriti|charcoal|makaa|firewood|kuni|briquette/, '🔥'], [/egg|mayai/, '🥚'],
  [/\bwater\b|\bmaji\b|dasani|keringet|aquamist|highlands/, '💧'], [/soda|coke|coca|pepsi|fanta|sprite|krest|stoney|minute maid|delmonte|del monte|juice|drink|red ?bull|monster|predator|power play|quencher|squash|afia/, '🥤'],
  [/tooth|colgate|close ?up|aquafresh|whitedent|mouthwash/, '🦷'], [/candle|mshumaa/, '🕯️'],
  [/beer|tusker|guinness|pilsner|white ?cap|balozi|wine|whisk|vodka|\bgin\b|brandy|\brum\b|pombe|kenya cane|chrome|smirnoff|keg/, '🍺'],
  [/cigar|sigara|sportsman|embassy|rooster|dunhill|tobacco|ugoro/, '🚬'], [/bulb|light|lamp/, '💡'], [/battery|batteries|torch|tochi/, '🔋'],
  [/biscuit|cookie|marie|nuvita|digestive|cracker/, '🍪'], [/crisp|krackles|chips|popcorn/, '🍟'], [/\bsweets?\b(?! potato)|candy|pipi|big g|chewing|gum\b|glucose|lollipop|toffee|mints?\b/, '🍬'],
  [/sausage|smokie|hot ?dog/, '🌭'], [/meat|nyama|beef|chicken|kuku|mutton|goat meat|pork/, '🍗'], [/fish|samaki|omena|dagaa|tilapia|sardine|tuna/, '🐟'],
  [/banana|ndizi/, '🍌'], [/tomato|nyanya/, '🍅'], [/pilipili|chil+i|pepper/, '🌶️'], [/carrot/, '🥕'], [/avocado|parachichi/, '🥑'],
  [/onion|kitunguu|garlic|ginger|tangawizi|dhania|coriander|\bherbs?\b/, '🥗'], [/sweet potato|viazi vitamu/, '🍠'], [/potato|viazi|cassava|muhogo|nduma|arrow ?root|yam/, '🥔'],
  [/bean|maharag|lentil|ndengu|pojo|gram|githeri|soya|peas|kamande|mbaazi|njahi/, '🍲'], [/peanut|njugu|groundnut|cashew|\bnuts\b/, '🥜'],
  [/cabbage|sukuma|spinach|\bkale\b|mboga|managu|terere|lettuce|kunde/, '🥬'], [/maize|mahindi|corn\b|cornflakes/, '🌽'], [/pineapple|nanasi/, '🍍'],
  [/watermelon|tikiti/, '🍉'], [/lemon|lime|ndimu/, '🍋'], [/pawpaw|papaya|melon/, '🍈'], [/orange|chungwa|tangerine/, '🍊'], [/apple|mango|embe|fruit|tunda|passion|guava/, '🍎'],
  [/noodle|indomie|spaghetti|pasta|macaroni/, '🍝'], [/weetabix|cereal|oats|muesli/, '🥣'], [/baking|yeast|icing|custard/, '🍰'],
  [/ice ?cream/, '🍦'], [/cough|syrup|benylin|tricohist|\bors\b|drops?\b|calamine|lotion|vaseline|jelly|cream|nivea|rexona|deodorant|roll.?on|perfume|body spray|spirit|peroxide|iodine|ointment|\bgel\b|balm|vicks|robb|deep heat|canesten|hydrocortisone|inhaler|nasal|spray/, '🧴'],
  [/medicine|dawa|tablet|capsule|\bpills?\b|panadol|paracetamol|ibuprofen|brufen|amoxi|augmentin|flagyl|metronid|cetirizine|piriton|antacid|\beno\b|gaviscon|zinc|vitamin|multivit|folic|ranferon|coartem|malaria|duocot|septrin|cipro|doxy|azithro|omepra|diclo|mara moja|hedex|betapyn|metformin|\bp2\b|postinor|contracep|family planning|strepsils|lozenge|suppositor|\d+ ?mg\b|antibiotic|painkiller/, '💊'],
  [/syringe|needle|inject|vaccine|insulin/, '💉'], [/thermometer/, '🌡️'], [/bandage|gauze|plaster|cotton wool|first aid/, '🤕'], [/condom|durex/, '🛡️'], [/face mask|\bmasks?\b/, '😷'],
  [/razor|shav|blade/, '💈'], [/manicure|pedicure|nail polish|cutex/, '💅'], [/haircut|barber|braiding|salon/, '💇'],
  [/broom|mop|ufagio|brush/, '🧹'], [/scour|steel wool|sponge|sufuria brush/, '🧽'], [/hanger|peg/, '🧷'],
  [/sufuria|\bpans?\b|cooker|jiko|frying/, '🍳'], [/thermos|flask|kettle|\bjug\b/, '☕'], [/sunglass|spectacle/, '🕶️'], [/\bcups?\b|mug|plate|spoon|fork|knife|bowl|glass|sahani|kikombe|cutlery/, '🍽️'],
  [/bucket|basin|jerry ?can|karai|ndoo|\bdrum\b|container/, '🛢️'], [/paraffin|\bgas\b|fuel|petrol|diesel|k-?gas|pro ?gas|meko|engine oil|brake fluid/, '⛽'],
  [/cement|nail|paint|hardware|msumari/, '🔨'],
  [/\bsuits?\b|blazer|tuxedo/, '🤵'], [/dress|gown|rinda|skirt|sketi/, '👗'], [/sock|soksi/, '🧦'], [/glove/, '🧤'], [/underwear|boxer|brief|bra\b|lingerie|pant(y|ies)/, '👙'],
  [/trouser|jean|pant|suruali|short|belt/, '👖'], [/heel/, '👠'], [/slipper|sandal|flip.?flop|crocs/, '👡'], [/boot/, '👢'], [/shoe|sneaker|viatu|kiatu/, '👟'],
  [/\bhats?\b|\bcaps?\b|kofia/, '🧢'], [/handbag|purse|mkoba|clutch/, '👜'], [/wallet/, '👛'], [/backpack|school bag/, '🎒'], [/suitcase|luggage/, '💼'], [/\bbags?\b/, '👜'],
  [/scarf|leso|kanga|kitenge|hijab/, '🧣'], [/jacket|coat|sweater|hoodie|cardigan/, '🧥'], [/necktie|\bties?\b/, '👔'], [/blouse/, '👚'],
  [/shirt|t-shirt|\btees?\b|\btops?\b|\bvests?\b|polo|cloth|nguo|shati|uniform/, '👕'], [/watch/, '⌚'], [/sunglass|spectacle/, '🕶️'],
  [/\brings?\b|bangle|bungle|chain|cufflink|earring|necklace|bracelet|jewel|pendant/, '💍'],
  [/exercise book|\bbooks?\b|notebook|daftari|diary/, '📒'], [/\bpens?\b|biro|pencil|kalamu|crayon|marker|ruler|rubber|sharpener/, '✏️'], [/envelope|bahasha/, '✉️'],
  [/photocopy|print|lamination|typing|scan|ream|\bpaper\b|toner|\bink\b/, '📄'], [/passport photo|photo|camera/, '📷'], [/calculator/, '🔢'], [/stapler|paper clip|pin\b/, '📎'], [/file|folder/, '📁'],
  [/toy car|\bcar\b|car wash/, '🚗'], [/bicycle|bike|spoke|sprocket|\btyre|\btube\b|motorbike|boda/, '🚲'], [/helmet/, '⛑️'], [/ball\b|football/, '⚽'],
  [/doll|toy|teddy/, '🧸'], [/game|playstation|console/, '🎮'], [/movie|film|dvd/, '🎬'], [/music|song|cd\b/, '🎵'], [/gift/, '🎁'], [/towel/, '🛀']];
// Emoji 11 (2018) characters used above; old phones that cannot draw them get the shop-type picture.
const NEW11 = ['🧱', '🧴', '🧪', '🧸', '🧺', '🧻', '🦷', '🧂', '🧼', '🥬', '🥿', '🧹', '🧽', '🧷'];
const TYPE_EMO = { general: '🛒', hardware: '🔧', boutique: '🛍️', pharmacy: '💊', agrovet: '🌱', decor: '🏵️', cosmetics: '💄', services: '✂️', other: '🏷️' };
// Fancy-font letters some phone keyboards type (𝑃𝑖𝑙𝑙𝑜𝑤, 𝐁𝐨𝐥𝐝, ℎ) look like normal letters but are not, so search and
// pictures miss them and some phones draw them as boxes. plainText turns them into normal letters; fold also drops
// accents (décor → decor) and case, for searching only.
const FANCY = /[\u{1D400}-\u{1D7FF}\u210A-\u2134]/u;
const plainText = (t) => { const s = String(t ?? ''); return FANCY.test(s) ? s.normalize('NFKC') : s; };
const fold = (t) => String(t ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
// Every word typed must be found; "covers" also finds "cover", "pillows" finds "pillow".
const matches = (hay, q) => { const h = fold(hay); return fold(q).split(/\s+/).filter(Boolean).every((w) => h.includes(w) || (w.length > 3 && /s$/.test(w) && h.includes(w.slice(0, -1)))); };
// Can this phone draw 2018 emoji? A colour emoji has coloured pixels; an empty square is one flat colour.
let EMO11 = null;
const emo11 = () => {
  if (EMO11 !== null) return EMO11;
  try {
    const c = document.createElement('canvas'); c.width = c.height = 24; const x = c.getContext('2d');
    x.textBaseline = 'top'; x.font = '18px sans-serif'; x.fillText('🧴', 0, 0); const d = x.getImageData(0, 0, 24, 24).data; EMO11 = false;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 100 && (Math.abs(d[i] - d[i + 1]) > 40 || Math.abs(d[i + 1] - d[i + 2]) > 40)) { EMO11 = true; break; }
  } catch (e) { EMO11 = true; }
  return EMO11;
};
const PEMO_ORDER = {};
const emoLists = (type) => PEMO_ORDER[type] || (PEMO_ORDER[type] = [PEMO_TYPE[type] || [], PEMO, ...Object.keys(PEMO_TYPE).filter((k) => k != type).map((k) => PEMO_TYPE[k])]);
const emoFor = (txt, type) => { const n = fold(txt); if (!n) return null; for (const L of emoLists(type)) { const f = L.find(([r]) => r.test(n)); if (f) return f[1]; } return null; };
const pEmo = (p) => {
  const type = (S.shop && S.shop.type) || 'general', fb = TYPE_EMO[type] || '🏷️';
  const e = emoFor(p && p.name, type) || emoFor(p && p.category, type) || fb;
  return NEW11.includes(e) && !emo11() ? fb : e;
};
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
const pIcon = (p) => (p && p.photo && typeof photoUrl == 'function' ? `<i class="pe"><img class="pph" src="${esc(photoUrl(p))}" alt="" loading="lazy" onerror="this.replaceWith(document.createTextNode('${pEmo(p)}'))"></i>` : `<i class="pe">${pEmo(p)}</i>`);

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
