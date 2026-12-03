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
    const tr = L10N_MAP[core];
    if (tr) n.nodeValue = t.replace(core, tr);
  });
  document.querySelectorAll('[placeholder]').forEach(el => {
    const v = el.getAttribute('placeholder');
    if (v && L10N_MAP[v.trim()]) el.setAttribute('placeholder', L10N_MAP[v.trim()]);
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
