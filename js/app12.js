/* Nilo Finishes - part 12 (v1.14.0): English interface toggle.
   Translates the app frame (navigation, tools list, home, common
   buttons and field labels) and switches direction to LTR. Detailed
   tool content and price data stay in Arabic - stated in Settings.
   Everything runs on the device. Nothing is uploaded. */
'use strict';

const L10N_MAP = {};
function regL10N(pairs) { pairs.forEach(pr => { if (pr[0]) L10N_MAP[pr[0]] = pr[1]; }); }

/* tool names + descriptions by route */
const L10N_TOOLS = {
  wizard: ['Room-by-room wizard', 'Enter your rooms and get a ready-made project.'],
  plan2d: ['2D plan designer', 'Draw your flat with dimensions: rooms, walls, measurements - areas compute automatically.'],
  packages: ['Package comparison', 'Your project in three tiers: economy, standard and luxury, item by item.'],
  templates: ['Unit templates', 'Ready templates, or save your project as one and fill a new unit in seconds.'],
  site: ['Site management', 'Stages and payments, before/after photos, worker attendance and wages.'],
  elecplumb: ['Electrical & plumbing calculators', 'Points, wires, breakers and pipe lengths for your flat.'],
  aclight: ['AC & lighting calculator', 'AC horsepower and spotlight count per room.'],
  cammeasure: ['Camera measuring', 'Shoot and measure against a known reference: a door, a tile, a sheet.'],
  tiles: ['Tile layout patterns', 'Tile distribution, cuts and waste per laying pattern.'],
  moodboard: ['Color boards', 'Four ready boards with real Jotun codes.'],
  govcost: ['Cost per meter by governorate', 'Turnkey finishing total by city and level.'],
  gantt: ['Project Gantt timeline', 'Your project stages on a timeline with start dates and expected handover.'],
  dues: ['Payment due reminders', 'All unpaid payments with due dates, plus a WhatsApp reminder to the client.'],
  paintcalc: ['Paint & ceramic calculator', 'Paint and tile quantities with waste, in buckets and boxes.'],
  loads: ['Electrical load calculator', 'Total device wattage with a suggested breaker and cable size - indicative.'],
  duration: ['Duration estimate', 'Approximate duration of each stage by unit area and crew size.'],
  forget: ['Did you forget?', 'The most forgotten items per stage - tick off what is ready.'],
  duel: ['Two-quote item duel', 'The same item from two contractors - who is cheaper per item and overall.'],
  lvlcmp: ['Finishing level comparison', 'Published turnkey per-meter prices for both levels side by side in your city.'],
  citycmp: ['Cross-city price comparison', 'Your logged prices grouped by each supplier city - cheapest city first.'],
  profits: ['Project profits dashboard', 'All your projects: cost, value, expected profit and per-item margin.'],
  cprofile: ['Contractor profile', 'Your identity, works and client ratings in one page.'],
  quickadd: ['Quick-code material add', 'Add a material to your project by its short code or by searching for it.'],
  projalerts: ['Project price-rise alerts', 'Project materials that rose past your threshold since your approved snapshot.'],
  supplies: ['Site supplies schedule', 'Delivery dates for materials per stage, with a reminder one day ahead.'],
  gypsum: ['Gypsum board calculator', 'Board and metal framing counts from the area with waste - indicative.'],
  clientreport: ['Weekly client report', 'A week summary from the site log, ready to send on WhatsApp.'],
  waterproof: ['Bathroom waterproofing calculator', 'Cementitious coating quantity by area and coats - indicative.'],
  transport: ['Materials transport estimate', 'Materials transport cost by load, distance and floor - indicative.'],
  inspect: ['New flat inspection', 'Record inspection measurements and notes, then turn them into a project in one tap.'],
  negotiate: ['Contractor negotiation questions', 'What to ask before signing, with the ideal answer for each question.'],
  wallpaper: ['Wallpaper calculator', 'Roll count from wall lengths, height and pattern repeat - indicative.'],
  aluminum: ['Aluminum calculator', 'Area, glass and profile length for windows and doors with an indicative cost.'],
  suppnotes: ['Supplier notes log', 'Log your experience with each supplier: price, delays and quality.'],
  maint: ['Post-handover maintenance reminders', 'Inspections at 3, 6 and 12 months with a checklist for each.'],
  flatcmp: ['Two-flat comparison', 'Which is really cheaper after finishing, from price and area.'],
  mistakes: ['Common finishing mistakes', 'Frequent mistakes and how to avoid them.'],
  hdf: ['HDF & parquet calculator', 'Boards, packs and skirting from the area - indicative.'],
  assistant: ['Smart assistant', 'Ask about any material or tool - answers instantly from your device.'],
  contract: ['Contract generator', 'A printable contracting agreement with clauses and payments from your project.'],
  quotecompare: ['Compare contractor quotes', 'Log received quotes and compare them to the published range per city.'],
  pricelog: ['Field price log', 'Document store prices with a photo and date; review weekly.'],
  backup: ['Backup', 'Export all your data as one file and restore it on any device.'],
  suppliers: ['Suppliers & my ratings', 'Your personal store directory with phones and your rating for each.'],
  pricecmp: ['Supplier price comparison', 'The same material across suppliers, cheapest first, with change alerts.'],
  export: ['Excel export', 'Your project quote, price log and supplier list as Excel files.'],
  concrete: ['Concrete & masonry calculator', 'Cement bags, sand, gravel, rebar and bricks from dimensions.'],
  boq: ['BOQ generator', 'A full bill of quantities from your project, tender-ready - Excel and PDF.'],
  currency: ['Currency calculator', 'Imported material price in EGP after customs and shipping.'],
  handover: ['Handover & warranties', 'Record project handover and track each phase warranty and maintenance log.'],
  closeout: ['Client rating & closeout report', 'Document your client rating and issue an end-of-project PDF report.'],
  labor: ['Labor rates guide', 'Turnkey finishing prices by city and published labor rates per item.'],
  colors: ['Color visualizer', 'Try paints on a virtual room or on a photo of yours.'],
  checklists: ['Handover checklists', 'An inspection list per item before paying its installment.'],
  installment: ['Installment calculator', 'Split the finishing cost into monthly payments.'],
  alerts: ['Price alerts', 'Watch specific materials and get notified when prices change.'],
  timeline: ['Timeline', 'Finishing stages in order with their usual durations.'],
  appliances: ['Appliances & the bill', 'Compare appliance consumption and estimate the monthly electric bill.'],
  rental: ['Rental yield calculator', 'Estimate the return and payback years of a finishing investment.'],
  styles: ['Style boards', 'Ready styles with their material lists and prices.'],
  gallery: ['Before & after gallery', 'Renovation examples with costs computed from library prices.'],
  index: ['Finishing price index', 'Average material price movement since launch.'],
  summary: ['Price digest', 'What changed in the library since the last snapshot you approved.'],
  quickest: ['Quick estimate', 'Answer simple questions and get a preliminary min-max cost range.'],
  qeprices: ['Quick estimate prices', 'Edit the default planning prices to fit your area.'],
  leftovers: ['Leftover materials tracker', 'Materials left after your projects, with their cost value and resale estimate.'],
  changeorders: ['Change order log', 'Every scope change with its cost impact and client approval status.'],
  colorlog: ['Flat paint-color log', 'The brand, code and type of paint used in each room, ready for future touch-ups.'],
  pricehist: ['Material price history', 'Price trend of any material from your own field price log.'],
  favs: ['My favorites', 'Save materials and share them with a link.'],
  ratings: ['My ratings', 'Rate materials and brands you tried. Kept on your device.'],
  'home-record': ['Home record', 'Contracts, warranties and maintenance reminders.'],
  contractor: ['Contractor mode', 'Estimates and quotes with your company identity.'],
  contractors: ['Contractor directory', 'Companies and suppliers documented from their official sites.'],
  deals: ['Store offers', 'Links to official offer pages of major stores.'],
  glossary: ['Glossary', 'Finishing and contract terms with short definitions.'],
  tips: ['Tips', 'Practical finishing advice.'],
  faq: ['FAQ', 'Frequently asked questions.']
};
/* categories by id */
const L10N_CATS = {
  paints: 'Paints', ceramic: 'Ceramic & porcelain', stone: 'Marble & granite', parquet: 'Parquet & HDF',
  walls: 'Wallpaper', ceilings: 'Ceilings & gypsum board', aluminium: 'Aluminium', doors: 'Doors',
  kitchens: 'Kitchens', sanitary: 'Sanitary ware', electrical: 'Electrical', lighting: 'Lighting',
  insulation: 'Insulation', raw: 'Base materials'
};
/* phases */
const L10N_PHASES = {
  'التأسيس والمحارة': 'Foundation & plastering', 'العزل': 'Insulation', 'الأرضيات': 'Flooring',
  'الحوائط والدهانات': 'Walls & paints', 'الأسقف': 'Ceilings', 'الألوميتال والأبواب': 'Aluminium & doors',
  'الصحي': 'Plumbing', 'الكهرباء والإضاءة': 'Electrical & lighting', 'المطبخ': 'Kitchen', 'أخرى': 'Other'
};

function buildL10N() {
  NAV2.forEach(n => { const t = L10N_TOOLS[n.route]; if (t) { L10N_MAP[n.label] = t[0]; L10N_MAP[n.desc] = t[1]; } });
  CATS.forEach(c => { if (L10N_CATS[c.id]) L10N_MAP[c.name] = L10N_CATS[c.id]; });
  regL10N(Object.keys(L10N_PHASES).map(k => [k, L10N_PHASES[k]]));
  regL10N([
    ['الرئيسية', 'Home'], ['المكتبة', 'Library'], ['مشاريعي', 'My Projects'], ['الأدوات', 'Tools'], ['حول', 'About'],
    ['مقارنة الخامات', 'Compare Materials'], ['بحث', 'Search'], ['المزيد', 'More'],
    ['احسب وخطّط', 'Calculate & plan'], ['صمّم ووثّق', 'Design & document'], ['أدلة ومراجع', 'Guides & references'],
    ['خاصّ بك على جهازك', 'Yours, on your device'], ['إلهام', 'Inspiration'], ['الخامات والميزانية', 'Materials & budget'],
    ['أداة في أقسام. افتح القسم الذي تحتاجه.', 'tools in groups. Open the group you need.'],
    /* home */
    ['من أرض النيل إلى العالم', 'From the land of the Nile to the world'],
    ['شطّب بيتك', 'Finish your home'], ['بحساب', 'with numbers'], ['مش بالتخمين.', 'not guesswork.'],
    ['أسعار موثقة بالجنيه، بتاريخها ومصدرها.', 'Documented EGP prices with date and source.'],
    ['حاسبات كميات لكل بند.', 'Quantity calculators for every item.'],
    ['ميزانيات جاهزة للتصدير إلى', 'Budgets ready to export to'],
    ['مجانًا. تعمل بلا إنترنت، وبياناتك تبقى على جهازك.', 'Free. Works offline; your data stays on your device.'],
    ['تصفح المكتبة', 'Browse the library'], ['ابدأ مشروعك', 'Start your project'],
    ['ابحث عن خامة أو أداة أو مشروع', 'Search a material, tool or project'],
    ['خامة بأسعار موثقة', 'materials with documented prices'], ['قسم تشطيب', 'finishing categories'], ['أداة وحاسبة', 'tools & calculators'],
    ['الأقسام', 'Categories'], ['أدوات تستخدمها كل يوم', 'Tools you use every day'],
    ['من Nilowave Studio. أدوات عملية، بلا تسجيل، وتعمل دون إنترنت.', 'By Nilowave Studio. Practical tools, no sign-up, works offline.'],
    ['زيارة Nilowave', 'Visit Nilowave'],
    /* common buttons + labels */
    ['أضف', 'Add'], ['حفظ', 'Save'], ['حذف', 'Delete'], ['تعديل', 'Edit'], ['إلغاء', 'Cancel'], ['تأكيد', 'Confirm'],
    ['تصدير', 'Export'], ['طباعة', 'Print'], ['نسخ', 'Copy'], ['مشاركة', 'Share'], ['إغلاق', 'Close'], ['رجوع', 'Back'],
    ['التالي', 'Next'], ['السابق', 'Previous'], ['احسب', 'Calculate'], ['عرض', 'View'], ['تحديث', 'Update'], ['تنزيل', 'Download'],
    ['الاسم', 'Name'], ['الهاتف', 'Phone'], ['التاريخ', 'Date'], ['السعر', 'Price'], ['الكمية', 'Quantity'], ['الوحدة', 'Unit'],
    ['المشروع', 'Project'], ['المدينة', 'City'], ['الملاحظات', 'Notes'], ['ملاحظة (اختياري)', 'Note (optional)'],
    ['الإجمالي', 'Total'], ['المرحلة', 'Phase'], ['البند', 'Item'], ['الحالة', 'Status'], ['التفاصيل', 'Details'],
    ['اختر', 'Choose'], ['الكل', 'All'], ['لا شيء بعد', 'Nothing yet'], ['اليوم', 'Today'], ['ج', 'EGP'],
    ['المظهر', 'Appearance'], ['اللغة', 'Language'], ['الإعدادات', 'Settings'], ['الإصدار الحالي', 'Current version'],
    ['التحقق من التحديثات', 'Check for updates'], ['حدّث الآن', 'Update now'],
    ['الداكن بهوية نايلو ويف هو الافتراضي. اختر ما يريح عينك.', 'Dark with the Nilowave identity is the default. Pick what suits your eyes.'],
    ['داكن - هوية نايلو ويف', 'Dark - Nilowave identity'], ['فاتح', 'Light'], ['رملي', 'Sand'], ['محيطي', 'Ocean'], ['زمردي', 'Emerald'], ['وردي', 'Rose'],
    ['تثبيت', 'Install'], ['ثبّت', 'Install'], ['ثبّت Nilo Finishes', 'Install Nilo Finishes'],
    ['مجانًا، يعمل دون اتصال، ولا يحتاج حسابًا.', 'Free, works offline, no account needed.'],
    ['و', 'and'],
    ['عن Nilo Finishes', 'About Nilo Finishes'], ['ما يقدّمه التطبيق', 'What the app offers'],
    ['روابطنا وتطبيقاتنا', 'Our links & apps'], ['المؤسس', 'Founder'], ['بياناتك وإخلاء المسؤولية', 'Your data & disclaimer'],
    ['التحديثات', 'Updates'], ['طي الكل', 'Collapse all'], ['فتح الكل', 'Expand all'], ['تابعنا', 'Follow us'],
    ['تطبيقاتنا ومواقعنا', 'Our apps & sites'], ['قناة Nilowave', 'Nilowave channel'], ['حساب الاستوديو', 'Studio account'],
    ['حساب المؤسس', 'Founder account'], ['مجانًا. يعمل دون اتصال، ولا يحتاج حسابًا.', 'Free. Works offline, no account needed.']
  ]);
}

/* ---------- English content (v1.25.28) ----------
   The frame dictionary above covered navigation only. This block carries the content
   the tester found untranslated: every material name, description, brand, unit and
   source, the library and project surfaces, the item calculator and the About page. */
const L10N_CONTENT = [
  /* material names */
  ['دهان بلاستيك مطفي داخلي', 'Interior matt plastic paint'],
  ['دهان أكريليك نصف لمعة', 'Semi-gloss acrylic paint'],
  ['دهان ربع لمعة', 'Quarter-gloss paint'],
  ['دهان أكريليك خارجي مقاوم', 'Weather-resistant exterior acrylic'],
  ['بلاستيك محلي اقتصادي', 'Economy local plastic paint'],
  ['بلاستيك مستورد', 'Imported plastic paint'],
  ['سيلر مائي داخلي (بريمر)', 'Interior water-based sealer (primer)'],
  ['سيراميك أرضيات فرز أول', 'Floor ceramic, first grade'],
  ['سيراميك أرضيات فرز ثاني', 'Floor ceramic, second grade'],
  ['سيراميك فرز ثالث اقتصادي', 'Economy third-grade ceramic'],
  ['بورسلين فاخر / مقاسات كبيرة', 'Luxury porcelain / large formats'],
  ['سيراميك حوائط حمامات ومطابخ', 'Wall ceramic for bathrooms and kitchens'],
  ['رخام جلالة', 'Galala marble'],
  ['رخام تريستا', 'Triesta marble'],
  ['جرانيت أحمر أسوان', 'Aswan red granite'],
  ['جرانيت حلايب', 'Halayeb granite'],
  ['جرانيت غزال', 'Ghazal granite'],
  ['أرضيات HDF تركي', 'Turkish HDF flooring'],
  ['أرضيات HDF ألماني', 'German HDF flooring'],
  ['HDF شامل التركيب', 'HDF flooring, supply and install'],
  ['ورق حائط محلي', 'Local wallpaper'],
  ['ورق حائط فينيل قابل للغسيل', 'Washable vinyl wallpaper'],
  ['ورق حائط مستورد فاخر', 'Imported luxury wallpaper'],
  ['سقف جبس بورد عادي (بيت نور)', 'Plain gypsum ceiling (cove lighting)'],
  ['سقف جبس بورد فلات كامل', 'Full flat gypsum ceiling'],
  ['سقف إضاءة مخفية (كوف لايت)', 'Cove-lighting gypsum ceiling'],
  ['جبس بورد مقاوم للرطوبة', 'Moisture-resistant gypsum board'],
  ['قواطيع جبس بورد للحوائط', 'Gypsum board partitions'],
  ['شباك ألوميتال PS زجاج سنجل', 'Aluminium PS window, single glazing'],
  ['شباك ألوميتال PS زجاج دبل', 'Aluminium PS window, double glazing'],
  ['شباك ألوميتال جامبو', 'Aluminium Jumbo window'],
  ['شباك ألوميتال تانجو / أنظمة ثقيلة', 'Aluminium Tango window / heavy systems'],
  ['أنظمة مستوردة عازلة', 'Imported insulated systems'],
  ['باب داخلي ميلامين', 'Interior melamine door'],
  ['باب داخلي CPL', 'Interior CPL door'],
  ['باب WPC', 'WPC door'],
  ['باب تجميع أوكراني', 'Ukrainian assembled door'],
  ['باب موسكي + MDF مغلف', 'Muski frame with wrapped MDF door'],
  ['باب HPL فاخر', 'Luxury HPL door'],
  ['مطبخ ألوميتال', 'Aluminium kitchen'],
  ['مطبخ HPL / MDF', 'HPL / MDF kitchen'],
  ['مطبخ PVC', 'PVC kitchen'],
  ['مطبخ خشمونيوم', 'Khashmonium kitchen'],
  ['مطبخ أكريليك', 'Acrylic kitchen'],
  ['طقم حمام اقتصادي (قاعدة + حوض)', 'Economy bathroom set (WC + basin)'],
  ['طقم حمام ايديال ستاندرد', 'Ideal Standard bathroom set'],
  ['طقم حمام ساني بيور', 'Sani Pure bathroom set'],
  ['طقم حمام ديورافيت', 'Duravit bathroom set'],
  ['طقم حمام روكا', 'Roca bathroom set'],
  ['نقطة كهرباء تأسيس (إنارة / بريزة / مفتاح)', 'Electrical point, first fix (light / socket / switch)'],
  ['نقطة أحمال عالية (تكييف / سخان / فرن)', 'Heavy-load point (AC / heater / oven)'],
  ['سبوت ليد داخلي', 'Interior LED spotlight'],
  ['نجفة ليد', 'LED chandelier'],
  ['عزل مائي بيتوميني للأسطح (لفائف)', 'Bituminous roof waterproofing (rolls)'],
  ['عزل أسمنتي (حمامات وخزانات)', 'Cementitious waterproofing (bathrooms, tanks)'],
  ['عزل فوم بولي يوريثان (مائي + حراري)', 'Polyurethane foam insulation (water and heat)'],
  ['أسمنت رمادي 42.5 (٤ ماركات)', 'Grey cement 42.5 (four brands)'],
  ['جبس محارة', 'Plaster gypsum'],
  ['رمل', 'Sand'],
  ['طوب طفلي مثقب 24×11×6', 'Perforated clay brick 24×11×6'],

  /* material descriptions */
  ['الدهان الأشهر للحوائط الداخلية. مطفي، اقتصادي، ويصلح لغرف النوم والمعيشة.', 'The most common paint for interior walls. Matt, economical, and suited to bedrooms and living rooms.'],
  ['نصف لمعة قابل للغسيل، مناسب داخليًا وخارجيًا وللأماكن كثيرة الاستخدام.', 'Washable semi-gloss, suited indoors and outdoors and to heavily used rooms.'],
  ['لمعان خفيف أنيق للمنازل والمكاتب، أسهل في التنظيف من المطفي.', 'A light, elegant sheen for homes and offices, easier to clean than matt.'],
  ['مقاومة عالية للعوامل الجوية، للواجهات والأسطح المعرضة للشمس والمطر.', 'High weather resistance for facades and surfaces exposed to sun and rain.'],
  ['الخيار الأرخص. الجودة تختلف كثيرًا من ماركة لأخرى، جرّب عينة أولًا. (سعر تقديري)', 'The cheapest option. Quality varies a lot between brands, so try a sample first. (estimated price)'],
  ['تغطية وثبات ألوان أعلى. السعر يتغير حسب الماركة واللون. (سعر تقديري)', 'Better coverage and colour stability. The price changes with brand and colour. (estimated price)'],
  ['طبقة أساس قبل الدهان تثبّت السطح وتقلل استهلاك الدهان. بستلة 7.5 لتر تغطي حوالي 75 م².', 'A base coat before painting that binds the surface and cuts paint use. A 7.5 L pail covers about 75 m².'],
  ['أفضل فرز: مقاسات منتظمة ولون ثابت. ميلو بيج كليوباترا 60×30 حوالي 183 ج/م² في المعارض.', 'The best grade: consistent sizes and a stable colour. Cleopatra Mello beige 60×30 is about 183 EGP/m² in showrooms.'],
  ['فروق بسيطة في الفرز بسعر أقل، مناسب للغرف الداخلية.', 'Small grading differences at a lower price, suited to interior rooms.'],
  ['الأقل سعرًا. راجع الفرز والمقاسات بنفسك قبل الشراء. (سعر تقديري)', 'The lowest price. Check the grade and sizes yourself before buying. (estimated price)'],
  ['بورسلين الجوهرة 60×120 فرز ثالث يبدأ من 273 ج/م² تقريبًا، والمقاسات الكبيرة أعلى.', 'El Gawhara 60×120 porcelain, third grade, starts at about 273 EGP/m²; larger formats cost more.'],
  ['يُحسب على محيط الغرفة × الارتفاع مع خصم الأبواب والشبابيك.', 'Measured as room perimeter × height, less doors and windows.'],
  ['جلالة عادي 440، لايت 517، بفص 508-560 ج/م². من أشهر الرخام المصري للأرضيات.', 'Standard Galala 440, Light 517, Befass 508-560 EGP/m². One of the best known Egyptian marbles for floors.'],
  ['رخام بيج هادئ مناسب للريسبشن والمداخل.', 'A calm beige marble, suited to reception areas and entrances.'],
  ['جرانيت مصري صلب يتحمل الاستخدام الشاق والمداخل.', 'A hard Egyptian granite that takes heavy use and entrances.'],
  ['لون غامق عملي للمداخل والسلالم.', 'A practical dark colour for entrances and stairs.'],
  ['أقل الجرانيت المصري سعرًا في القائمة، مناسب للمساحات الكبيرة.', 'The lowest-priced Egyptian granite here, suited to large areas.'],
  ['مظهر خشب طبيعي بسعر أقل. خامة فقط بدون تركيب.', 'A natural wood look at a lower price. Material only, no installation.'],
  ['أعلى تحملًا ومقاومة للخدش، خامة فقط بدون تركيب.', 'More durable and scratch resistant. Material only, no installation.'],
  ['سعر توريد وتركيب شامل الفواصل والوزرات تقريبًا.', 'Supply and installation, roughly including trims and skirting.'],
  ['الرول يغطي حوالي 5-6 م². مناسب لغرف النوم والممرات. التركيب 50-120 ج للمتر.', 'A roll covers about 5-6 m². Suited to bedrooms and corridors. Installation is 50-120 EGP a metre.'],
  ['يتحمل التنظيف والرطوبة، مناسب للمطابخ والأماكن كثيرة الاستخدام. المستورد يصل لـ 3000 ج.', 'Takes cleaning and humidity, suited to kitchens and busy rooms. Imported rolls reach 3,000 EGP.'],
  ['تصميمات وخامات أعلى. الأنواع ثلاثية الأبعاد والمخصصة قد تصل إلى 9000 ج للرول.', 'Better designs and materials. 3D and custom rolls can reach 9,000 EGP.'],
  ['بيت نور جانبي 30-40 سم. السعر شامل الخامة والتركيب.', 'A side cove of 30-40 cm. Price includes material and installation.'],
  ['سقف مستوي كامل، شامل الخامة والتركيب.', 'A full flat ceiling, material and installation included.'],
  ['بروفايلات إضاءة مخفية، شامل الخامة والتركيب. شائع للريسبشن وغرف النوم.', 'Concealed lighting profiles, material and installation included. Common in reception rooms and bedrooms.'],
  ['للحمامات والمطابخ، شامل الخامة والتركيب.', 'For bathrooms and kitchens, material and installation included.'],
  ['قواطيع داخلية خفيفة وسريعة التنفيذ، شامل الخامة والتركيب.', 'Light interior partitions that go up fast, material and installation included.'],
  ['الخيار الاقتصادي للشبابيك الصغيرة والمتوسطة، زجاج مفرد.', 'The economy choice for small and medium windows, single glazing.'],
  ['عزل صوتي وحراري أفضل مع زجاج مزدوج.', 'Better sound and heat insulation with double glazing.'],
  ['للفتحات الكبيرة والضلف الأوسع، قطاعات وبكرات أقوى.', 'For large openings and wider sashes, with stronger profiles and rollers.'],
  ['أعلى في قوة القطاع والتشطيب.', 'Stronger profile and finish.'],
  ['عزل متقدم للصوت والحرارة مع إكسسوارات عالية الجودة.', 'Advanced sound and heat insulation with high-quality fittings.'],
  ['مقاس معروض 2.15 م × 80-90 سم. تحقق مما يشمله السعر: الحلق والإكسسوارات والتركيب.', 'Listed size 2.15 m × 80-90 cm. Check what the price includes: frame, fittings and installation.'],
  ['تشطيب CPL مقاوم للخدش، مقاسات 2.15 م × 80-90 سم.', 'Scratch-resistant CPL finish, sizes 2.15 m × 80-90 cm.'],
  ['مقاوم جيد للرطوبة، مناسب للحمامات. ليس خشبًا طبيعيًا بالكامل.', 'Good moisture resistance, suited to bathrooms. Not fully natural wood.'],
  ['السعر مرتبط بالموديل والمقاس والتجهيزات لدى البائع.', 'The price depends on the model, size and fittings at the seller.'],
  ['إطار خشب موسكي وحشو هني كومب وطبقة MDF مغلفة، السعر المعروض شامل الإطار والإكسسوارات والتركيب.', 'Muski wood frame, honeycomb core and a wrapped MDF face; the listed price includes frame, fittings and installation.'],
  ['تشطيب HPL عالي المقاومة، موديلات متعددة.', 'A high-resistance HPL finish in several models.'],
  ['متين ومقاوم للرطوبة وسهل التنظيف. مطبخ 3 متر يتراوح إجمالًا بين 4500-7000 ج للمتر مع إكسسوارات أفضل.', 'Tough, moisture resistant and easy to clean. A 3 m kitchen runs 4,500-7,000 EGP a metre with better fittings.'],
  ['الأكثر انتشارًا: توازن جيد بين السعر والجودة، ألوان كثيرة.', 'The most common choice: a good balance of price and quality, many colours.'],
  ['مقاوم للرطوبة وعملي، ويشمل بعض العروض التصنيع والتركيب.', 'Moisture resistant and practical; some offers include making and installation.'],
  ['شكل الخشب الدافئ مع متانة الألوميتال.', 'The warm look of wood with the toughness of aluminium.'],
  ['لمعان عصري ومقاومة للخدش. اللامع 7000-9000 والفاخر يتجاوز 12000 ج للمتر.', 'A modern gloss with scratch resistance. Gloss runs 7,000-9,000 and the luxury range passes 12,000 EGP a metre.'],
  ['أرخص اختيار: طقم ميكافيت كامل بحوض 50 سم من 2922 ج.', 'The cheapest choice: a complete Mikavit set with a 50 cm basin from 2,922 EGP.'],
  ['الماركة المصرية الأشهر، قطع غيار متوفرة في كل مكان.', 'The best known Egyptian brand, with spare parts available everywhere.'],
  ['تشكيلة واسعة من الاقتصادي للفاخر.', 'A wide range from economy to luxury.'],
  ['جودة أعلى وتصميمات حديثة.', 'Higher quality and modern designs.'],
  ['الفئة الفاخرة، تصل الموديلات الأعلى إلى 49585 ج.', 'The luxury tier; the top models reach 49,585 EGP.'],
  ['مصنعية التأسيس للنقطة العادية بدون الخامات. نقاط التشطيب (تركيب مفتاح أو بريزة) 40-100 ج.', 'First-fix labour for a normal point, materials excluded. Second-fix points (fitting a switch or socket) are 40-100 EGP.'],
  ['نقاط الأجهزة الثقيلة تحتاج سلكًا أسمك ومفتاحًا مستقلًا. مصنعية فقط بدون الخامات.', 'Heavy-appliance points need thicker cable and a dedicated breaker. Labour only, materials excluded.'],
  ['سبوت ليد متحرك يبدأ من حوالي 250 ج. السعر يختلف حسب القدرة والتشطيب.', 'A tiltable LED spotlight starts at about 250 EGP. The price depends on power and finish.'],
  ['النجف الليد يبدأ من حوالي 2000 ج للتصميمات الاقتصادية ويزيد مع الخامة والحجم والإضافات الذكية.', 'LED chandeliers start at about 2,000 EGP for economy designs and rise with material, size and smart features.'],
  ['توريد وتركيب. سطح 100 م² يكلف إجمالًا 16000-21000 ج تقريبًا.', 'Supply and installation. A 100 m² roof costs about 16,000-21,000 EGP in total.'],
  ['شامل تجهيز السطح ومعالجة الشروخ قبل التنفيذ.', 'Includes surface preparation and crack treatment before application.'],
  ['عزل مزدوج للمياه والحرارة. سطح 100 م² يكلف 48000-65000 ج تقريبًا.', 'Insulates against both water and heat. A 100 m² roof costs about 48,000-65,000 EGP.'],
  ['مدى أسعار أربع ماركات محددة في هذا البند، للطن: السويس 3880، حلوان 4030، العسكري 3850، المخصوص 3880 ج.م. الأسعار من بورصة البناء.', 'The price range of four named brands per ton: Suez 3,880, Helwan 4,030, Askari 3,850, Makhsous 3,880 EGP. Prices from Borsa El Benaa.'],
  ['جبس المحارة الأساسي قبل الدهانات.', 'The basic plaster gypsum applied before painting.'],
  ['سعر المتر المكعب للخلطات والمحارة.', 'Price per cubic metre for mixes and plastering.'],
  ['الطوب الطفلي الأشهر للمباني الداخلية.', 'The most common clay brick for interior walls.'],

  /* units, sources, brands */
  ['عبوة 14 كجم', '14 kg pack'], ['عبوة 15 كجم', '15 kg pack'], ['بستلة 9 لتر', '9 L pail'],
  ['بستلة 11 كجم', '11 kg pail'], ['بستلة 7.5 لتر', '7.5 L pail'], ['متر طولي', 'linear metre'],
  ['ألف طوبة', '1,000 bricks'], ['طقم', 'set'], ['نقطة', 'point'], ['قطعة', 'piece'], ['باب', 'door'],
  ['رول', 'roll'], ['طن', 'ton'], ['بورصة البناء', 'Borsa El Benaa'],
  ['السويس', 'Suez'], ['حلوان', 'Helwan'], ['العسكري', 'Askari'], ['المخصوص', 'Makhsous'],
  ['جوتن', 'Jotun'], ['سايبس', 'Scibes'], ['كابسي', 'Caparol'], ['ليسيكو', 'Lecico'],
  ['كليوباترا', 'Cleopatra'], ['إينوفا', 'Inova'], ['ديورافيت', 'Duravit'], ['روكا', 'Roca'],
  ['ايديال ستاندرد', 'Ideal Standard'], ['ساني بيور', 'Sani Pure'], ['ميكافيت', 'Mikavit'],

  /* library + item page */
  ['مكتبة خامات التشطيب', 'Finishing materials library'],
  ['60 خامة · 14 قسمًا', '60 materials · 14 categories'],
  ['أسعار استرشادية محدثة بالجنيه المصري مع تاريخ آخر مراجعة ومصدرها. اضغط على أي خامة لحساب الكمية والتكلفة.', 'Indicative EGP prices with the date of the last review and the source. Tap any material to calculate quantity and cost.'],
  ['بالاسم', 'By name'], ['السعر: من الأقل', 'Price: low to high'], ['السعر: من الأعلى', 'Price: high to low'],
  ['ابحث عن خامة أو ماركة...', 'Search a material or brand...'],
  ['السعر الحالي', 'Current price'], ['آخر مراجعة', 'Last reviewed'], ['المصدر', 'Source'],
  ['حاسبة الكمية والتكلفة', 'Quantity and cost calculator'],
  ['الكمية المطلوبة', 'Quantity needed'], ['تكلفة الخامات', 'Material cost'],
  ['الإجمالي التقريبي', 'Approximate total'], ['النتيجة', 'Result'], ['تقريبي', 'Approximate'],
  ['أضف إلى المشروع', 'Add to project'], ['+ مشروع جديد', '+ New project'],
  ['اختر مشروعًا...', 'Choose a project...'], ['اسم المشروع الجديد', 'New project name'],
  ['يُحفظ البند بأسعار اليوم الاسترشادية، ويمكنك تعديل الكمية والمصنعية داخل المشروع.', 'The item is saved at today\'s indicative prices, and you can edit quantity and labour inside the project.'],
  ['مثال: غطاء ممتاز من وجهين', 'Example: excellent two-coat coverage'],
  ['أضف للمفضلة', 'Add to favourites'], ['تابع السعر', 'Track price'], ['تقييمي الشخصي', 'My rating'],
  ['الماركة التي جربتها', 'Brand you tried'], ['ملاحظتك (اختياري)', 'Your note (optional)'],
  ['التقييم شخصي ومحفوظ على جهازك فقط. لا نجمع تقييمات من أحد ولا نعرض تقييمات الآخرين.', 'Ratings are personal and kept on your device only. We collect no one\'s ratings and show no one else\'s.'],
  ['الأسعار استرشادية من مصادر منشورة وليست نهائية: تختلف من محل لآخر ومن محافظة لأخرى، وتتغير حسب النوع والماركة والكمية.', 'Prices are indicative from published sources, not final: they differ between shops and governorates and change with type, brand and quantity.'],
  ['عدد الأوجه', 'Number of coats'], ['طول الغرفة (م)', 'Room length (m)'], ['العرض (م)', 'Width (m)'],
  ['الارتفاع (م)', 'Height (m)'], ['نسبة الهادر %', 'Waste %'], ['المساحة (م²)', 'Area (m²)'],
  ['العدد', 'Count'], ['عدد النقاط', 'Number of points'], ['عدد الأبواب', 'Doors'],
  ['عدد الشبابيك', 'Windows'], ['عدد الشبابيك', 'Windows'], ['طول المطبخ (متر طولي)', 'Kitchen length (linear m)'],
  ['مصنعية إضافية (ج / م²) - اختياري', 'Extra labour (EGP / m²) - optional'],
  ['أقصى مصنعية (ج / م²)', 'Maximum labour (EGP / m²)'],
  ['مصنعية أقل (ج / م²)', 'Labour min (EGP / m²)'], ['مصنعية أعلى (ج / م²)', 'Labour max (EGP / m²)'],

  /* projects */
  ['مشاريعي', 'My projects'], ['مشروع جديد', 'New project'], ['أنشئ المشروع', 'Create project'],
  ['قارن', 'Compare'], ['حذف', 'Delete'], ['الفعلي', 'Actual'],
  ['نشط', 'Active'], ['مكتمل', 'Completed'], ['مؤرشف', 'Archived'],
  ['مشاريع نشطة', 'Active projects'], ['إجمالي ميزانيات النشطة', 'Total budget of active projects'],
  ['المصروف الفعلي المسجل', 'Recorded actual spend'], ['عبر كل المشاريع', 'Across all projects'],
  ['من 1 إجمالًا', 'of 1 in total'], ['حفظ التعديل', 'Save changes'], ['تعديل الكمية والمصنعية', 'Edit quantity and labour'],
  ['الكمية', 'Quantity'], ['تعديل الاسم', 'Rename'], ['اسم المشروع', 'Project name'],
  ['حفظ الاسم', 'Save name'], ['إلغاء', 'Cancel'],
  ['كل مشروع هو ميزانية تشطيب مستقلة بعميلها وحالتها وموقعها. من صفحة المشروع تدخل «إدارة الموقع» للمراحل والدفعات والعمال.', 'Each project is its own finishing budget with a client, a status and a site. From the project page you open Site management for stages, payments and workers.'],
  ['تاريخ الإنشاء', 'Created'], ['تاريخ الطباعة', 'Printed'], ['المشتريات', 'Purchases'],
  ['مشاركة', 'Share'], ['إدارة الموقع', 'Site management'], ['حذف', 'Delete'],
  ['الفعلي مقابل التقديري', 'Actual against estimated'],
  ['الأسعار محفوظة بتاريخ مراجعتها عند الإضافة. حدّث البند من المكتبة إذا تغير سعر السوق.', 'Prices are saved with the date they were reviewed. Refresh the item from the library if the market price moved.'],
  ['المشروع فارغ. أضف بنودًا من المكتبة.', 'The project is empty. Add items from the library.'],
  ['لا مشاريع بعد. احسب أي خامة من المكتبة وأضفها إلى مشروعك الأول.', 'No projects yet. Calculate any material from the library and add it to your first project.'],
  ['لا مشاريع في هذه الحالة.', 'No projects in this state.'],

  /* purchases + share */
  ['قائمة المشتريات', 'Purchase list'], ['طباعة / PDF', 'Print / PDF'], ['نسخ نص واتساب', 'Copy WhatsApp text'],
  ['تم شراؤه', 'Bought'], ['علّم ما اشتريته ليبقى محفوظًا', 'Tick what you bought; it stays saved'],
  ['لا بنود بعد.', 'No items yet.'],
  ['بنود «', 'Items of «'],
  ['» مجمعة حسب مرحلة التنفيذ - مثل النسخة المطبوعة - ومع كل بند قسم المورّد الذي تشتريه منه.', '» grouped by execution phase, as in the printed version, with the supplier section on every line.'],
  ['مشاركة المشروع مع العميل', 'Share the project with the client'],
  ['رابط العميل', 'Client link'], ['نسخ الرابط', 'Copy link'], ['إرسال واتساب', 'Send on WhatsApp'],
  ['تصدير المشروع JSON', 'Export project JSON'],
  ['ملخص مشروع', 'Project summary'], ['ملخص مشروع - عرض العميل', 'Project summary - client view'],
  ['البنود', 'Items'], ['القيمة التقديرية', 'Estimated value'], ['تقريبية بأسعار المكتبة', 'Indicative, at library prices'],
  ['آخر يومية الموقع', 'Latest site log'], ['تقدم المراحل', 'Stage progress'], ['مرحلة مكتملة', 'stages done'],
  ['الرابط غير صالح أو تالف.', 'The link is invalid or damaged.'],

  /* site hub */
  ['إدارة الموقع', 'Site management'], ['بيانات العميل والحالة', 'Client details and status'],
  ['اسم العميل', 'Client name'], ['هاتف العميل (للتذكيرات)', 'Client phone (for reminders)'],
  ['حالة المشروع', 'Project status'], ['حفظ', 'Save'],
  ['تقدم التنفيذ', 'Execution progress'], ['الدفعات المحصلة', 'Payments collected'],
  ['العمال', 'Workers'], ['صورة موثقة', 'documented photos'], ['مرحلة', 'stages'],
  ['الجدول الزمني ومراحل الدفع', 'Timeline and payment stages'],
  ['صور قبل وبعد وملاحظات الموقع', 'Before/after photos and site notes'],
  ['حضور العمال والأجور', 'Worker attendance and wages'],
  ['دفتر يومية الموقع', 'Site daily log'], ['يومية مسجلة', 'entries logged'],
  ['مصاريف الموقع وعهدة العمال', 'Site expenses and worker custody'],
  ['مصاريف', 'expenses'], ['عهدة', 'custody'],
  ['تتبع عيوب الموقع', 'Site defects'], ['عيب مفتوح من', 'open defects of'],
  ['الميزانية والبنود', 'Budget and items'],
  ['لا مشاريع بعد. أنشئ مشروعًا من المكتبة أو من قالب.', 'No projects yet. Create one from the library or from a template.'],
  ['اختر مشروعًا لتتابع تنفيذه: مراحل العمل والدفعات، صور قبل وبعد وملاحظات الموقع، وحضور العمال وأجورهم.', 'Pick a project to follow its execution: work stages and payments, before/after photos and site notes, worker attendance and wages.'],

  /* about */
  ['عن Nilo Finishes', 'About Nilo Finishes'],
  ['أداة مجانية من Nilowave Studio لأصحاب التشطيبات في مصر: مكتبة خامات بأسعار محدثة وموثقة بتاريخها ومصدرها، وحاسبات كميات، وميزانيات تُصدَّر PDF وExcel.', 'A free tool from Nilowave Studio for people finishing a home in Egypt: a materials library with dated, sourced prices, quantity calculators, and budgets exported to PDF and Excel.'],
  ['كل البيانات تُحفظ على جهازك فقط. لا تسجيل ولا خوادم. ويمكنك حذف كل ما حفظته الآن.', 'All data stays on your device. No sign-up, no servers. You can delete everything you saved right now.'],
  ['احذف بياناتي', 'Delete my data'], ['ما الجديد', "What's new"],
  ['يتحقق التطبيق من التحديثات تلقائيًا عند الفتح وكل ٣٠ دقيقة. بياناتك تبقى على جهازك مع كل تحديث.', 'The app checks for updates on open and every 30 minutes. Your data stays on your device through every update.'],
  ['الإنجليزية تترجم إطار التطبيق: التنقل وقائمة الأدوات والرئيسية والأزرار الشائعة، ويبقى المحتوى التفصيلي والأسعار بالعربية.', 'English translates the whole app: navigation, the tools list, the home page, the library, materials, projects, the item calculators and the common buttons. A few long reference pages inside individual tools are still Arabic.'],
  ['العربية', 'Arabic'], ['مصر عبر العصور', 'Egypt through the ages'],
  ['خريطة تفاعلية مجانية لمصر القديمة.', 'A free interactive map of ancient Egypt.'],
  ['موقع Nilowave Studio', 'Nilowave Studio site'], ['الاستوديو وكل أدواته المجانية.', 'The studio and all its free tools.'],
  ['متجر Nilowave على Gumroad', 'Nilowave on Gumroad'], ['قوالب ومنتجات رقمية.', 'Templates and digital products.'],
  ['تطبيق مجاني للفريلانسر يعمل على جهازك.', 'A free freelancer app that runs on your device.'],
  ['دورات مجانية بتقدم محفوظ على جهازك.', 'Free courses with progress saved on your device.'],
  ['تطبيق شامل لصاحب السيارة: صيانة ووقود ومستندات.', 'A complete app for car owners: servicing, fuel and documents.'],
  ['قيد التطوير', 'In development'], ['من', 'by'], ['يوتيوب', 'YouTube'], ['إنستجرام', 'Instagram'], ['تيك توك', 'TikTok'],
  ['الخصوصية', 'Privacy'], ['الشروط', 'Terms'], ['الاسترداد', 'Refunds'], ['الكوكيز', 'Cookies'],
  ['دعم Nilowave', 'Support Nilowave'], ['حساب Nilowave', 'Nilowave account'], ['متجر Nilowave', 'Nilowave store'],
  ['نيلو للتشطيبات', 'Nilo Finishes'], ['تطبيقات Nilo', 'Nilo apps'],
  ['فواتير وأدوات المستقل', 'Invoices and freelance tools'], ['دورات مجانية بالعربية', 'Free courses in Arabic'],
  ['اكتب اسمك بالهيروغليفي', 'Write your name in hieroglyphs'], ['أداة مجانية', 'Free tool'],
  ['تطبيق شامل لصاحب السيارة', 'A complete app for car owners'],
  ['ابحث في المكتبة والأدوات والمشاريع', 'Search the library, tools and projects'],
  ['© 2026 نايلو ويف · استوديو منتجات رقمية', '© 2026 Nilowave · digital products studio'],
  ['نايلو ويف استوديو مستقل يديره محمد عبد الرحيم، القاهرة، مصر ·', 'Nilowave is an independent studio run by Mohamed Abdel-Raheem, Cairo, Egypt ·'],
  ['محمد عبد الرحيم', 'Mohamed Abdel-Raheem'],
  ['محمد رأفت', 'Mohamed Raafat'],
  ['مستشار ومختبِر للمسائل القانونية والمالية', 'Adviser and tester for legal and financial matters'],
  ['يقدّم الاستشارة ويختبر المحتوى القانوني والمالي في حاسبات وأدوات نايلو ويف.', 'Provides the advice and tests the legal and financial content in Nilowave calculators and tools.'],

  /* templates */
  ['قوالب الوحدات', 'Unit templates'], ['شقة 100م² - تشطيب كامل', '100 m² flat - full finishing'],
  ['شقة 150م² - مستوى متوسط', '150 m² flat - mid level'],
  ['أرضيات بورسلين ودهانات بلاستيك وسباكة وكهرباء وألوميتال وأبواب، بكميات نموذجية لشقة 100 متر.', 'Porcelain floors, plastic paint, plumbing, electrical, aluminium and doors, in typical quantities for a 100 m² flat.'],
  ['بورسلين فاخر ودهانات نص لمعة وباركيه غرفة وسباكة وكهرباء، بكميات نموذجية لشقة 150 متر.', 'Luxury porcelain, semi-gloss paint, one parquet room, plumbing and electrical, in typical quantities for a 150 m² flat.'],
  ['مشروع جديد من القالب', 'New project from this template'],
  ['قالب جاهز يملأ مشروعًا جديدًا بالبنود النموذجية بأسعار مكتبتك الحالية. احفظ أي مشروع من مشاريعك كقالب لإعادة استخدامه في وحدات مشابهة.', 'A ready template fills a new project with typical items at your library prices. Save any project as a template to reuse it on a similar unit.'],
  ['التكلفة التقديرية بأسعار اليوم', 'Estimated cost at today\'s prices'], ['بندًا', 'items'],
  ['حفظ مشروعًا كقالب', 'Save a project as a template'], ['حفظ كقالب', 'Save as template'], ['قوالبي', 'My templates'], ['قوالب جاهزة', 'Ready templates']
];
regL10N(L10N_CONTENT);

/* Dates, currency and counted nouns inside otherwise dynamic strings. */
const L10N_MONTHS = {
  'يناير': 'January', 'فبراير': 'February', 'مارس': 'March', 'أبريل': 'April', 'مايو': 'May', 'يونيو': 'June',
  'يوليو': 'July', 'أغسطس': 'August', 'سبتمبر': 'September', 'أكتوبر': 'October', 'نوفمبر': 'November', 'ديسمبر': 'December'
};
const L10N_MONTH_RE = new RegExp('(' + Object.keys(L10N_MONTHS).join('|') + ')', 'g');

function l10nOne(s) {
  const core = s.trim();
  if (L10N_MAP[core]) return s.replace(core, L10N_MAP[core]);
  if (/^\//.test(core)) return '/ ' + l10nOne(core.replace(/^\s*\/\s*/, ''));
  if (/^الكل \(\d+\)$/.test(core)) return core.replace('الكل', 'All');
  let out = core;
  out = out.replace(L10N_MONTH_RE, m => L10N_MONTHS[m]);
  out = out.replace(/([\d\u0660-\u0669][\d.,\u0660-\u0669]*)\s*ج(?![\u0621-\u064A])/g, '$1 EGP');
  out = out.replace(/م²/g, 'm²').replace(/م³/g, 'm³');
  out = out.replace(/([\d\u0660-\u0669][\d.,\u0660-\u0669]*)\s*خامة/g, '$1 materials');
  out = out.replace(/([\d\u0660-\u0669][\d.,\u0660-\u0669]*)\s*بند(ًا)?/g, '$1 items');
  out = out.replace(/([\d\u0660-\u0669][\d.,\u0660-\u0669]*)\s*أداة/g, '$1 tools');
  out = out.replace(/([\d\u0660-\u0669][\d.,\u0660-\u0669]*)\s*قسم(ًا)?/g, '$1 categories');
  out = out.replace(/أُنشئ/g, 'created');
  out = out.replace(/([\d\u0660-\u0669][\d.,\u0660-\u0669]*)\s*عيب/g, '$1 defects');
  out = out.replace(/([\d\u0660-\u0669][\d.,\u0660-\u0669]*)\s*صورة/g, '$1 photos');
  out = out.replace(/([\d\u0660-\u0669][\d.,\u0660-\u0669]*)\s*عامل/g, '$1 workers');
  out = out.replace(/([\d\u0660-\u0669][\d.,\u0660-\u0669]*)\s*ملاحظة/g, '$1 notes');
  /* connective words only inside strings that carry numbers, so plain sentences stay whole */
  if (/\d/.test(core)) {
    out = out.replace(/\sفي\s/g, ' in ').replace(/\sو(?=\d)/g, ' and ');
  }
  out = out.replace(/،/g, ',').replace(/كلها تعمل الآن\./g, 'all live now.');
  return out;
}

/* Translate a whole string: exact entry, then part by part around the app's " · " separator. */
function l10nText(s) {
  const core = s.trim();
  if (L10N_MAP[core]) return s.replace(core, L10N_MAP[core]);
  const parts = core.split(/\s+·\s+/);
  if (parts.length > 1) return parts.map(l10nOne).join(' · ');
  return l10nOne(core);
}

/* ---------- English content, second pass ---------- */
const L10N_CONTENT2 = [
  /* category detail lines */
  ['ورش محلية', 'local workshops'], ['ألواح جبس محلية ومستوردة', 'local and imported gypsum boards'],
  ['قطاع PS', 'PS profile'], ['باري وود', 'Bare Wood'], ['مصنعية كهربائي', 'electrician labour'],
  ['ماركات محلية متنوعة', 'various local brands'], ['حسب الماركة واللون', 'by brand and colour'],
  ['GLC أكريليك 20000', 'GLC Acrylic 20000'],
  ['GLC 7070 أكريليك، جوتن، كابسي', 'GLC 7070 acrylic, Jotun, Caparol'],
  ['GLC سوبر داي تون 3030، جوتن، سايبس', 'GLC Super Day Tone 3030, Jotun, Scibes'],
  ['GLC ربع لمعة', 'GLC quarter gloss'], ['GLC سيلر مائي', 'GLC water-based sealer'],
  ['الجوهرة، بورسلين 60×120 وأكبر', 'El Gawhara, porcelain 60×120 and larger'],
  ['ليسيكو، كليوباترا، إينوفا', 'Lecico, Cleopatra, Inova'],
  ['جرانيتو، مارسيليا، اليجانت', 'Granito, Marsilia, Elegant'],
  ['كليوباترا، الجوهرة، رويال', 'Cleopatra, El Gawhara, Royal'],
  ['ماركات متنوعة', 'various brands'], ['أسوان', 'Aswan'], ['حلايب', 'Halayeb'],
  ['فردي غزال', 'Ghazal individual'], ['تريستا', 'Triesta'],
  ['جلالة عادي، جلالة لايت، جلالة بفص', 'Galala standard, Galala Light, Galala Befass'],
  ['Kronotex، Swiss Krono', 'Kronotex, Swiss Krono'],
  ['ماركات تركية متنوعة', 'various Turkish brands'], ['حسب الماركة', 'by brand'],
  ['فينيل، فايبرجلاس', 'vinyl, fibreglass'], ['ماركات مستوردة', 'imported brands'],
  ['ألواح خضراء مقاومة', 'moisture-resistant green boards'], ['أنظمة مستوردة', 'imported systems'],
  ['قطاع تانجو', 'Tango profile'], ['قطاع جامبو', 'Jumbo profile'],
  ['تجميع أوكراني', 'Ukrainian assembled'], ['طارق السلاب', 'Tarek El-Sallab'],
  ['صفا للاضاءة، ماركات متنوعة', 'Safa Lighting, various brands'],
  ['وهج، ماركات متنوعة', 'Wahag, various brands'],
  ['مواد عزل أسمنتية', 'cementitious insulation'], ['فوم رش', 'spray foam'],
  ['لفائف بيتومينية', 'bituminous rolls'],
  ['السويس، حلوان، العسكري', 'Suez, Helwan, Askari'],
  ['جبسينا', 'Gypsina'], ['محاجر محلية', 'local quarries'], ['مصانع محلية', 'local factories'],

  /* shared calculator labels */
  ['القدرة التقديرية', 'Estimated capacity'], ['تشغيل يومي معتاد', 'usual daily use'],
  ['سعر الشراء الاسترشادي', 'Indicative purchase price'], ['ساعات التشغيل يوميًا', 'Running hours a day'],
  ['أضف للمشروع', 'Add to project'], ['أضف هذا الحساب للمشروع النشط', 'Add this result to the active project'],
  ['المشروع النشط', 'Active project'], ['اختر المشروع النشط', 'Choose the active project'],
  ['اسم البند', 'Item name'], ['الكمية أو الوصف (اختياري)', 'Quantity or description (optional)'],
  ['التكلفة من (ج)', 'Cost from (EGP)'], ['إلى (ج)', 'to (EGP)'],
  ['مثال: 45 م²', 'Example: 45 m²'], ['مثال: 45 m²', 'Example: 45 m²'], ['شقتي', 'My flat'],
  ['مطبخ', 'Kitchen'], ['معيشة', 'Living room'], ['فاخر', 'Luxury'], ['سوبر لوكس', 'Super lux'],
  ['تقديري', 'Estimated'], ['الخامة', 'Material'], ['لم يُسجل', 'Not recorded'], ['تم اليوم', 'Done today'],
  ['مجموع وحدات الستايل', 'Total for one unit of each material'],
  ['وحدة واحدة من كل خامة للمقارنة. احسب كمياتك الفعلية من صفحة كل خامة.', 'One unit of each material for comparison. Calculate your real quantities from each material page.'],
  ['نسخ الأكواد', 'Copy codes'], ['حوائط أساسية', 'Main walls'], ['حائط إبراز', 'Feature wall'],
  ['سقف وفتحات', 'Ceiling and openings'], ['المحارة', 'Plastering'], ['8 ساعة', '8 hours'],
  ['القاهرة (مدينة نصر، مصر الجديدة)', 'Cairo (Nasr City, Heliopolis)'],
  ['الشيخ زايد و6 أكتوبر', 'Sheikh Zayed and 6 October'],
  ['التجمع والقاهرة الجديدة', 'New Cairo and the Fifth Settlement'],
  ['الإسكندرية', 'Alexandria'], ['طي الكل', 'Collapse all'], ['الكل (1)', 'All (1)'],

  /* about page */
  ['أداة مجانية من Nilowave Studio لأصحاب التشطيبات في مصر: مكتبة خامات بأسعار محدثة وموثقة بتاريخها ومصدرها، حاسبات كميات لكل بند، وميزانيات مشاريع كاملة تصدّرها PDF أو Excel.',
   'A free tool from Nilowave Studio for people finishing a home in Egypt: a materials library with dated, sourced prices, quantity calculators for every item, and full project budgets exported to PDF or Excel.'],
  ['أنا مؤسس نايلو ويف، استوديو رقمي مستقل يطوّر أدوات عملية وكورسات منظّمة للمستقلين. يقوم منهجي على تعريف واضح لكل مشروع، وسجل واحد منظّم لسياق كل عميل، ومراجعة منهجية لكل عمل قبل تسليمه. تقدّم كورساتي هذا المنهج كما يجري في جلسات عمل حقيقية، بما فيها الحالات التي يحتاج فيها الناتج إلى تصحيح. وكل مواد نايلو ويف تسعى لأن تكون دقيقة وصريحة إزاء قدرات الأدوات التي تعلّمها وحدودها.',
   'I founded Nilowave, an independent digital studio that builds practical tools and structured courses for freelancers. My method rests on a clear definition of every project, one organised record of each client\'s context, and a systematic review of every piece of work before delivery. My courses teach that method as it runs in real working sessions, including the cases where the output needs correcting. Every Nilowave product aims to be accurate and honest about what the tools it teaches can and cannot do.'],
  ['ما يقدّمه التطبيق', 'What the app offers'],
  ['الداكن بهوية نايلو ويف هو الافتراضي. اختر ما يريح عينك.', 'Dark with the Nilowave identity is the default. Pick what suits your eyes.'],
  ['اللغة', 'Language'], ['المظهر', 'Appearance'], ['المؤسس', 'Founder'],
  ['روابطنا وتطبيقاتنا', 'Our links and apps'], ['بياناتك وإخلاء المسؤولية', 'Your data and disclaimer'],
  ['الخصوصية', 'Privacy'], ['الشروط', 'Terms'], ['الاسترداد', 'Refunds'], ['الكوكيز', 'Cookies']
];
regL10N(L10N_CONTENT2);


/* ---------- English content, third pass: the strings a partial pass left behind ---------- */
const L10N_CONTENT3 = [
  ['الكمية (م²)', 'Quantity (m²)'], ['طيّ الكل', 'Collapse all'], ['طي الكل', 'Collapse all'],
  ['GLC سوبر داي تون 3030', 'GLC Super Day Tone 3030'],
  ['ماركات محلية', 'local brands'],
  ['الأسعار استرشادية من مصادر منشورة وليست نهائية: تختلف من محل لآخر ومن محافظة لأخرى، وتتغير حسب النوع والماركة ودرجة الفرز وحجم الكمية. راجع السعر مع المورد قبل الشراء.',
   'Prices are indicative from published sources, not final: they differ between shops and governorates and change with type, brand, grade and quantity. Check the price with the supplier before buying.'],
  ['الإنجليزية تترجم التطبيق كله: التنقل وقائمة الأدوات والرئيسية والمكتبة والخامات ومشاريعي والحاسبات والأزرار الشائعة، ويتبقى بالعربية بعض الصفحات المرجعية الطويلة داخل الأدوات.', ''],
  ['الأسعار محفوظة بتاريخ مراجعتها عند الإضافة. حدّث البند من المكتبة إذا تغير سعر السوق.', 'Prices are saved with the date they were reviewed. Refresh the item from the library if the market price moved.'],
  ['كل البيانات تُحفظ على جهازك فقط. لا تسجيل ولا خوادم. ويمكنك حذف كل ما حفظته الآن.', 'All data stays on your device. No sign-up, no servers. You can delete everything you saved right now.'],
  ['الداكن بهوية نايلو ويف هو الافتراضي. اختر ما يريح عينك.', 'Dark with the Nilowave identity is the default. Pick what suits your eyes.']
];
regL10N(L10N_CONTENT3);

function currentLang() { try { return localStorage.getItem('nf-lang') || 'ar'; } catch (e) { return 'ar'; } }
function setLang(l) { try { localStorage.setItem('nf-lang', l); } catch (e) {} }

function translateTree() {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode(n) {
      if (!n.nodeValue || !n.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
      const p = n.parentElement;
      if (!p || p.tagName === 'SCRIPT' || p.tagName === 'STYLE') return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(n => {
    const t = n.nodeValue, core = t.trim();
    if (!core) return;
    const tr = l10nText(core);
    if (tr != null && tr !== core) n.nodeValue = t.replace(core, tr);
  });
  document.querySelectorAll('[placeholder]').forEach(el => {
    const v = el.getAttribute('placeholder');
    if (v && v.trim()) el.setAttribute('placeholder', l10nText(v.trim()));
  });
  document.querySelectorAll('[title]').forEach(el => {
    const v = el.getAttribute('title');
    if (v && L10N_MAP[v.trim()]) el.setAttribute('title', L10N_MAP[v.trim()]);
  });
}

function applyLang() {
  if (!applyLang._built && typeof NAV2 !== 'undefined') { buildL10N(); applyLang._built = 1; }
  const l = currentLang();
  const html = document.documentElement;
  html.setAttribute('lang', l);
  html.setAttribute('dir', l === 'en' ? 'ltr' : 'rtl');
  const sel = document.getElementById('lang-sel');
  if (sel && !sel._l10nBound) {
    sel._l10nBound = 1;
    sel.value = l;
    sel.onchange = () => {
      setLang(sel.value);
      location.reload();
    };
  }
  if (l === 'en') translateTree();
}

/* wrap the router and the library refresh so every render re-applies */
if (typeof route === 'function') {
  const __routeL = route;
  route = function () { __routeL.apply(this, arguments); applyLang(); };
}
if (typeof refreshLibrary === 'function') {
  const __refL = refreshLibrary;
  refreshLibrary = function () { __refL.apply(this, arguments); applyLang(); };
}
window.addEventListener('hashchange', () => setTimeout(applyLang, 0));
/* late-injected UI (install banner, toasts, async cards) */
let __l10nMoT = null;
new MutationObserver(() => {
  if (currentLang() !== 'en') return;
  clearTimeout(__l10nMoT);
  __l10nMoT = setTimeout(translateTree, 150);
}).observe(document.documentElement, { childList: true, subtree: true });
document.addEventListener('DOMContentLoaded', applyLang);
if (document.readyState !== 'loading') applyLang();
