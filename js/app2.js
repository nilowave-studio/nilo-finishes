/* Nilo Finishes - part 2: tools hub, directories, calculators, wizard,
   color visualizer, home record, contractor mode, gallery, styles, FAQ. */
'use strict';

const NAV2 = [
  { route: 'labor', icon: 'bricks', label: 'دليل المصنعيات', desc: 'أسعار التشطيب على المفتاح حسب المدينة وأسعار المصنعيات المنشورة للبنود.' },
  { route: 'checklists', icon: 'shield', label: 'قوائم الاستلام', desc: 'قائمة فحص لكل بند قبل الدفع: علّم على ما راجعته.' },
  { route: 'timeline', icon: 'date', label: 'الجدول الزمني', desc: 'ترتيب مراحل التشطيب والمدد المعتادة لشقة 100-150 م².' },
  { route: 'wizard', icon: 'calc', label: 'معالج الغرفة بغرفة', desc: 'أدخل غرف شقتك واختر مستوى الخامات لتحصل على مشروع جاهز.' },
  { route: 'colors', icon: 'paint', label: 'مجسم الألوان', desc: 'جرّب ألوان الدهانات على غرفة افتراضية قبل الشراء.' },
  { route: 'appliances', icon: 'bulb', label: 'الأجهزة والفاتورة', desc: 'قارن استهلاك الأجهزة للكهرباء واحسب فاتورتك الشهرية المتوقعة.' },
  { route: 'installment', icon: 'calc', label: 'حاسبة التقسيط', desc: 'قسّط تكلفة التشطيب على دفعات شهرية بفائدة أو بدون.' },
  { route: 'rental', icon: 'calc', label: 'حاسبة العائد الإيجاري', desc: 'هل يستحق التشطيب قبل التأجير؟ احسب العائد وسنوات الاسترداد.' },
  { route: 'styles', icon: 'lib', label: 'لوحات الستايلات', desc: 'ستايلات تشطيب جاهزة مع قائمة الخامات المطابقة وأسعارها.' },
  { route: 'gallery', icon: 'compare', label: 'معرض قبل وبعد', desc: 'أمثلة تجديد بتكاليف محسوبة من أسعار المكتبة الحالية.' },
  { route: 'index', icon: 'compare', label: 'مؤشر أسعار التشطيب', desc: 'رقم أسبوعي لحركة متوسط أسعار الخامات منذ الإطلاق.' },
  { route: 'home-record', icon: 'folder', label: 'سجل البيت', desc: 'العقود والضمانات وتذكيرات الصيانة على جهازك.' },
  { route: 'contractor', icon: 'pdf', label: 'وضع المقاول', desc: 'مقايسة PDF باسم شركتك وبياناتك لعملائك.' },
  { route: 'contractors', icon: 'compare', label: 'دليل المقاولين', desc: 'شركات تشطيب وموردون موثقون من مواقعهم الرسمية بتاريخ المراجعة.' },
  { route: 'deals', icon: 'bulb', label: 'عروض المخازن', desc: 'روابط صفحات العروض الرسمية لمخازن التشطيب الكبرى.' },
  { route: 'faq', icon: 'info', label: 'أسئلة شائعة', desc: 'إجابات محررة عن أكثر أسئلة التشطيب تكرارًا.' }
];

function storeInit() {
  if (!store.checks) store.checks = {};
  if (!store.homeRecords) store.homeRecords = [];
  if (!store.contractor) store.contractor = { name: '', phone: '', tagline: '' };
}

/* ---------- tools hub ---------- */
function viewTools() {
  return shell(
    '<div class="page-h"><h1>الأدوات</h1></div>' +
    '<p class="muted">كل أدوات التشطيب في مكان واحد: أدلة وحاسبات ومعارض مجانية.</p>' +
    '<div class="cards">' + NAV2.map(n =>
      '<a class="card click" href="#/' + n.route + '"><div class="linkcard">' + icon(n.icon) +
      '<div><h3>' + n.label + '</h3><small>' + n.desc + '</small></div></div></a>').join('') + '</div>', 'tools');
}

/* ---------- labor directory ---------- */
function viewLabor() {
  const rows = GOVS.map(g =>
    '<tr><td>' + esc(g.name) + '</td><td class="num">' + range(g.superLux[0], g.superLux[1]) + '</td><td class="num">' + range(g.luxury[0], g.luxury[1]) + '</td></tr>').join('');
  const items = LABOR_ITEMS.map(l =>
    '<tr><td>' + esc(l.work) + '</td><td class="num">' + range(l.min, l.max) + ' / ' + esc(l.unit) + '</td><td><small>' + esc(l.src) + '</small></td></tr>').join('');
  return shell(
    '<div class="page-h"><a class="btn ghost small" href="#/tools">' + icon('back', 'ic tiny') + ' الأدوات</a><h1>دليل المصنعيات</h1></div>' +
    '<div class="card"><div class="card-h"><h3>تشطيب كامل على المفتاح (للمتر المربع)</h3></div>' +
    '<div class="table-wrap" style="border:0"><table class="tbl"><thead><tr><th>المدينة</th><th class="num">سوبر لوكس</th><th class="num">فاخر</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
    '<small>' + esc(GOV_NOTE) + '</small></div>' +
    '<div class="card"><div class="card-h"><h3>مصنعيات بنود منشورة</h3></div>' +
    '<div class="table-wrap" style="border:0"><table class="tbl"><thead><tr><th>البند</th><th class="num">المصنعية</th><th>المصدر</th></tr></thead><tbody>' + items + '</tbody></table></div></div>', 'tools');
}

/* ---------- checklists ---------- */
function viewChecklists() {
  storeInit();
  const html = CHECKLISTS.map(cl => {
    const done = (store.checks[cl.id] || []).filter(Boolean).length;
    return '<details class="card cl-card"' + (done ? ' data-partial="1"' : '') + '><summary><span class="grow">' + esc(cl.title) + '</span><span class="chip">' + done + '/' + cl.items.length + '</span></summary>' +
      cl.items.map((it, ix) => {
        const on = (store.checks[cl.id] || [])[ix];
        return '<label class="chk cl-item"><input type="checkbox" data-cl="' + cl.id + '" data-ix="' + ix + '"' + (on ? ' checked' : '') + '><span>' + esc(it) + '</span></label>';
      }).join('') + '</details>';
  }).join('');
  return shell(
    '<div class="page-h"><a class="btn ghost small" href="#/tools">' + icon('back', 'ic tiny') + ' الأدوات</a><h1>قوائم الاستلام</h1></div>' +
    '<p class="muted">راجع كل نقطة على الطبيعة قبل دفع مستحقات أي بند. تقدمك محفوظ على جهازك.</p>' + html, 'tools');
}

/* ---------- timeline ---------- */
function viewTimeline() {
  const total = 15;
  const bars = TIMELINE.map((t, ix) => {
    const l = (t.weeks[0] - 1) / total * 100, w = (t.weeks[1] - t.weeks[0] + 1) / total * 100;
    return '<div class="tl-row"><div class="tl-label"><b>' + esc(t.phase) + '</b><small>' + esc(t.note) + '</small></div>' +
      '<div class="tl-track"><i style="inset-inline-start:' + l + '%;width:' + w + '%"></i><span>أسبوع ' + t.weeks[0] + ' - ' + t.weeks[1] + '</span></div></div>';
  }).join('');
  return shell(
    '<div class="page-h"><a class="btn ghost small" href="#/tools">' + icon('back', 'ic tiny') + ' الأدوات</a><h1>الجدول الزمني للتنفيذ</h1></div>' +
    '<div class="card">' + bars + '</div>' +
    '<div class="card"><small>' + esc(TIMELINE_NOTE) + '</small></div>', 'tools');
}

/* ---------- installment ---------- */
function viewInstallment() {
  return shell(
    '<div class="page-h"><a class="btn ghost small" href="#/tools">' + icon('back', 'ic tiny') + ' الأدوات</a><h1>حاسبة التقسيط</h1></div>' +
    '<div class="card"><div class="form"><div class="two">' +
    '<label class="fld"><span>إجمالي التكلفة (ج)</span><input type="number" id="i-total" value="300000" min="0"></label>' +
    '<label class="fld"><span>المقدم %</span><input type="number" id="i-down" value="20" min="0" max="100"></label></div><div class="two">' +
    '<label class="fld"><span>عدد الشهور</span><input type="number" id="i-months" value="24" min="1"></label>' +
    '<label class="fld"><span>فائدة سنوية % (0 = بدون فائدة)</span><input type="number" id="i-rate" value="0" min="0" step="any"></label></div>' +
    '<button type="button" class="btn primary big" id="i-go">احسب القسط</button></div></div>' +
    '<div id="i-result"></div>', 'tools');
}
function runInstallment() {
  const total = num($('#i-total').value), down = num($('#i-down').value), months = Math.max(1, num($('#i-months').value, 1)), rate = num($('#i-rate').value);
  const downVal = total * down / 100, principal = total - downVal;
  const years = months / 12;
  const withInterest = principal * (1 + rate * years / 100);
  const monthly = withInterest / months;
  $('#i-result').innerHTML = '<div class="card welcome"><div class="stats">' +
    '<div class="stat"><small>المقدم</small><b>' + money(downVal) + '</b><em>' + down + '%</em></div>' +
    '<div class="stat"><small>المبلغ المقسط</small><b>' + money(principal) + '</b><em>بعد المقدم</em></div>' +
    '<div class="stat warn"><small>القسط الشهري</small><b>' + money(monthly) + '</b><em>× ' + months + ' شهر</em></div>' +
    '<div class="stat"><small>إجمالي ما ستدفعه</small><b>' + money(downVal + withInterest) + '</b><em>' + (rate ? 'شامل فوائد ' + money(withInterest - principal) : 'بدون فائدة') + '</em></div>' +
    '</div><small>الحساب بطريقة الفائدة الثابتة (Flat) الشائعة في تقسيط التشطيبات والأجهزة. تأكد من طريقة حساب جهة التمويل قبل التوقيع.</small></div>';
}

/* ---------- rental yield ---------- */
function viewRental() {
  return shell(
    '<div class="page-h"><a class="btn ghost small" href="#/tools">' + icon('back', 'ic tiny') + ' الأدوات</a><h1>حاسبة العائد الإيجاري</h1></div>' +
    '<div class="card"><div class="form"><div class="two">' +
    '<label class="fld"><span>تكلفة التشطيب (ج)</span><input type="number" id="r-cost" value="400000" min="0"></label>' +
    '<label class="fld"><span>قيمة العقار (ج) - اختياري</span><input type="number" id="r-price" value="0" min="0"></label></div><div class="two">' +
    '<label class="fld"><span>الإيجار الشهري بدون تشطيب (ج)</span><input type="number" id="r-before" value="6000" min="0"></label>' +
    '<label class="fld"><span>الإيجار الشهري بعد التشطيب (ج)</span><input type="number" id="r-after" value="10000" min="0"></label></div>' +
    '<button type="button" class="btn primary big" id="r-go">احسب العائد</button></div></div>' +
    '<div id="r-result"></div>', 'tools');
}
function runRental() {
  const cost = num($('#r-cost').value), price = num($('#r-price').value), before = num($('#r-before').value), after = num($('#r-after').value);
  const gain = Math.max(0, after - before) * 12;
  const recover = gain ? cost / gain : 0;
  const yieldOnCost = cost ? gain / cost * 100 : 0;
  const yieldOnPrice = price ? after * 12 / price * 100 : 0;
  $('#r-result').innerHTML = '<div class="card welcome"><div class="stats">' +
    '<div class="stat in"><small>فرق الإيجار السنوي</small><b>' + money(gain) + '</b><em>بفضل التشطيب</em></div>' +
    '<div class="stat"><small>سنوات استرداد التشطيب</small><b>' + (recover ? recover.toFixed(1) : '—') + '</b><em>سنة</em></div>' +
    '<div class="stat"><small>العائد على تكلفة التشطيب</small><b>' + yieldOnCost.toFixed(1) + '%</b><em>سنويًا</em></div>' +
    '<div class="stat"><small>العائد على قيمة العقار</small><b>' + (yieldOnPrice ? yieldOnPrice.toFixed(1) + '%' : '—') + '</b><em>سنويًا بعد التشطيب</em></div>' +
    '</div><small>كلما قلت سنوات الاسترداد عن 5 كان التشطيب قبل التأجير قرارًا أقوى، مع مراعاة أن التشطيب الجيد يسرّع التأجير نفسه ويقلل فترات الإخلاء.</small></div>';
}

/* ---------- appliances + bill ---------- */
let appSel = {};
function viewAppliances() {
  const cards = APPLIANCES.map((a, ix) => {
    const sel = appSel[ix] || { qty: 0 };
    return '<div class="card"><div class="card-h"><h3>' + esc(a.name) + '</h3><span class="chip">' + esc(a.cat) + '</span></div>' +
      '<div class="kv"><span>القدرة التقديرية</span><b>' + (a.watt ? a.watt + ' واط' : 'غاز') + '</b></div>' +
      '<div class="kv"><span>تشغيل يومي معتاد</span><b>' + (a.hours ? a.hours + ' ساعة' : '—') + '</b></div>' +
      '<div class="kv"><span>سعر الشراء الاسترشادي</span><b>' + range(a.price[0], a.price[1]) + '</b></div>' +
      '<div class="row"><label class="fld grow"><span>العدد</span><input type="number" min="0" value="' + sel.qty + '" data-app="' + ix + '" class="app-qty"></label>' +
      '<label class="fld grow"><span>ساعات التشغيل يوميًا</span><input type="number" min="0" step="any" value="' + a.hours + '" data-hours="' + ix + '" class="app-hrs"></label></div></div>';
  }).join('');
  return shell(
    '<div class="page-h"><a class="btn ghost small" href="#/tools">' + icon('back', 'ic tiny') + ' الأدوات</a><h1>الأجهزة وفاتورة الكهرباء</h1></div>' +
    '<p class="muted">حدد أجهزتك وعددها وساعات تشغيلها لتقارن استهلاكها وتقدر فاتورتك على شرائح الكهرباء المنزلية (' + TARIFF_DATE + ').</p>' +
    '<div class="cards">' + cards + '</div>' +
    '<button type="button" class="btn primary big" id="a-go" style="margin-top:14px">احسب الفاتورة الشهرية</button>' +
    '<div id="a-result"></div>' +
    '<div class="card" style="margin-top:14px"><small>' + esc(APPLIANCE_NOTE) + '</small></div>', 'tools');
}
function tierBill(kwh) {
  let cost = 0, prev = 0;
  for (const t of TARIFFS) {
    if (kwh <= 0) break;
    const use = Math.min(kwh, t.upTo - prev);
    cost += use * t.price;
    kwh -= use; prev = t.upTo;
  }
  return cost;
}
function runAppliances() {
  let kwh = 0, purchaseMin = 0, purchaseMax = 0;
  const rows = [];
  APPLIANCES.forEach((a, ix) => {
    const qty = num((document.querySelector('[data-app="' + ix + '"]') || {}).value);
    const hrs = num((document.querySelector('[data-hours="' + ix + '"]') || {}).value);
    if (!qty) return;
    const mkwh = a.watt * hrs * 30 / 1000 * qty;
    kwh += mkwh;
    purchaseMin += a.price[0] * qty; purchaseMax += a.price[1] * qty;
    if (mkwh > 0) rows.push({ name: a.name, kwh: mkwh });
  });
  rows.sort((a, b) => b.kwh - a.kwh);
  const bill = tierBill(kwh);
  $('#a-result').innerHTML = '<div class="card welcome" style="margin-top:14px"><div class="stats">' +
    '<div class="stat"><small>الاستهلاك الشهري</small><b>' + Math.round(kwh) + ' ك.و.س</b><em>تقديري</em></div>' +
    '<div class="stat warn"><small>الفاتورة المتوقعة</small><b>' + money(bill) + '</b><em>شهريًا بالشرائح</em></div>' +
    '<div class="stat"><small>تكلفة شراء الأجهزة</small><b>' + range(purchaseMin, purchaseMax) + '</b><em>استرشادي</em></div>' +
    '<div class="stat"><small>أكبر مستهلك</small><b style="font-size:15px">' + (rows[0] ? esc(rows[0].name) : '—') + '</b><em>' + (rows[0] ? Math.round(rows[0].kwh) + ' ك.و.س/شهر' : '') + '</em></div></div>' +
    (rows.length ? '<ul class="list">' + rows.slice(0, 5).map(r => '<li><span class="grow">' + esc(r.name) + '</span><b>' + Math.round(r.kwh) + ' ك.و.س</b><span class="muted">' + (kwh ? Math.round(r.kwh / kwh * 100) : 0) + '%</span></li>').join('') + '</ul>' : '') +
    '<small class="note">التكييف والسخان الكهربائي عادة أعلى بندين في الفاتورة. سخان الغاز الفوري يوفر الفارق كله تقريبًا.</small></div>';
}

/* ---------- styles boards ---------- */
function viewStyles() {
  const html = STYLES.map(s => {
    const chips = s.colors.map(c => '<span class="swatch" style="background:' + c + '"></span>').join('');
    const list = s.items.map(id => {
      const i = itemOf(id);
      return i ? '<li><a class="grow" href="#/item/' + i.id + '">' + esc(i.name) + '</a><b>' + range(i.min, i.max) + ' <small>/ ' + esc(i.unit) + '</small></b></li>' : '';
    }).join('');
    let lo = 0, hi = 0;
    s.items.forEach(id => { const i = itemOf(id); if (i) { lo += i.min; hi += i.max; } });
    return '<div class="card"><div class="card-h"><h3>' + esc(s.name) + '</h3><div class="row">' + chips + '</div></div>' +
      '<p class="muted" style="margin-top:0">' + esc(s.desc) + '</p>' +
      '<ul class="list">' + list + '</ul>' +
      '<div class="kv big"><span>مجموع وحدات الستايل</span><b>' + range(lo, hi) + '</b></div>' +
      '<small>وحدة واحدة من كل خامة للمقارنة. احسب كمياتك الفعلية من صفحة كل خامة.</small></div>';
  }).join('');
  return shell(
    '<div class="page-h"><a class="btn ghost small" href="#/tools">' + icon('back', 'ic tiny') + ' الأدوات</a><h1>لوحات الستايلات</h1></div>' +
    '<p class="muted">اختر الستايل الأقرب لذوقك وابدأ من قائمته. كل خامة مربوطة بصفحتها وحاسبتها.</p>' + html, 'tools');
}

/* ---------- before/after gallery ---------- */
function viewGallery() {
  const html = GALLERY.map(g => {
    let lo = 0, hi = 0;
    const list = g.items.map(e => {
      const i = itemOf(e.id);
      if (!i) return '';
      lo += i.min * e.qty; hi += i.max * e.qty;
      return '<li><span class="grow">' + esc(i.name) + ' · ' + e.qty + ' ' + esc(e.unit) + '</span><b>' + range(i.min * e.qty, i.max * e.qty) + '</b></li>';
    }).join('');
    return '<div class="card"><div class="ba">' +
      '<div class="ba-half ba-b"><small>قبل</small><p>' + esc(g.before) + '</p></div>' +
      '<div class="ba-half ba-a"><small>بعد</small><p>' + esc(g.after) + '</p></div></div>' +
      '<div class="card-h" style="margin-top:12px"><h3>' + esc(g.title) + '</h3><span class="chip">' + esc(g.duration) + '</span></div>' +
      '<ul class="list">' + list + '</ul>' +
      '<div class="kv big"><span>تكلفة الخامات التقريبية</span><b>' + range(lo, hi) + '</b></div></div>';
  }).join('');
  return shell(
    '<div class="page-h"><a class="btn ghost small" href="#/tools">' + icon('back', 'ic tiny') + ' الأدوات</a><h1>معرض قبل وبعد</h1></div>' +
    '<p class="muted">أمثلة محضّرة بتكاليف محسوبة من أسعار المكتبة بتاريخ اليوم.</p>' + html +
    '<div class="card"><small>' + esc(GALLERY_NOTE) + '</small></div>', 'tools');
}

/* ---------- price index ---------- */
function viewIndex() {
  const perCat = CATS.map(c => {
    const items = ITEMS.filter(i => i.cat === c.id);
    if (!items.length) return '';
    const mid = items.reduce((a, i) => a + (i.min + i.max) / 2, 0) / items.length;
    const latest = items.map(i => i.date).sort().pop();
    return '<tr><td>' + esc(c.name) + '</td><td class="num">' + fmt(mid) + '</td><td class="num">100.0</td><td><small>' + esc(latest) + '</small></td></tr>';
  }).join('');
  return shell(
    '<div class="page-h"><a class="btn ghost small" href="#/tools">' + icon('back', 'ic tiny') + ' الأدوات</a><h1>مؤشر أسعار التشطيب</h1></div>' +
    '<div class="stats"><div class="stat warn"><small>المؤشر العام</small><b>100.0</b><em>خط الأساس</em></div>' +
    '<div class="stat"><small>تاريخ خط الأساس</small><b style="font-size:15px">' + PRICE_INDEX.baseDate + '</b><em>إطلاق الأداة</em></div>' +
    '<div class="stat"><small>الأقسام المغطاة</small><b>' + CATS.length + '</b><em>' + ITEMS.length + ' خامة</em></div>' +
    '<div class="stat"><small>التغير منذ الإطلاق</small><b>0.0%</b><em>أول قراءة</em></div></div>' +
    '<div class="card"><div class="card-h"><h3>المؤشر حسب القسم</h3></div>' +
    '<div class="table-wrap" style="border:0"><table class="tbl"><thead><tr><th>القسم</th><th class="num">متوسط السعر (ج)</th><th class="num">المؤشر</th><th>آخر مراجعة</th></tr></thead><tbody>' + perCat + '</tbody></table></div></div>' +
    '<div class="card"><small>' + esc(PRICE_INDEX.note) + '</small></div>', 'tools');
}

/* ---------- home record ---------- */
const RECORD_TYPES = ['عقد مقاول', 'فاتورة خامات', 'ضمان', 'رسم/مخطط', 'صيانة', 'أخرى'];
const MAINTENANCE = [
  { name: 'جلي وتلميع الرخام', months: 24 }, { name: 'إعادة سيليكون الحمامات', months: 12 },
  { name: 'فحص السخان وصيانته', months: 12 }, { name: 'تنظيف فلاتر التكييف', months: 3 },
  { name: 'فحص تسريبات المحابس', months: 6 }, { name: 'دهان لمسات الحوائط', months: 18 }
];
function viewHomeRecord() {
  storeInit();
  const recs = store.homeRecords.map((r, ix) => {
    let badge = '';
    if (r.type === 'ضمان' && r.warranty) {
      const end = new Date(r.date); end.setMonth(end.getMonth() + +r.warranty);
      const left = Math.ceil((end - new Date()) / 86400000 / 30);
      badge = left > 0 ? '<span class="chip st-active">ساري · يتبقى ' + left + ' شهر</span>' : '<span class="chip s-overdue">انتهى</span>';
    }
    return '<li><div class="grow"><b>' + esc(r.title) + '</b><br><small>' + esc(r.type) + ' · ' + esc(r.date) + (r.note ? ' · ' + esc(r.note) : '') + '</small></div>' + badge +
      '<button type="button" class="icon-btn" data-rec-del="' + ix + '">' + icon('trash') + '</button></li>';
  }).join('') || '<div class="empty">لا سجلات بعد. أضف أول عقد أو ضمان.</div>';
  const maint = MAINTENANCE.map(m => {
    const last = store.checks['maint-' + m.name];
    let due = 'لم يُسجل';
    if (last) {
      const next = new Date(last); next.setMonth(next.getMonth() + m.months);
      const days = Math.ceil((next - new Date()) / 86400000);
      due = days > 0 ? 'التالي بعد ' + days + ' يوم' : 'مستحق الآن';
    }
    return '<li><div class="grow"><b>' + esc(m.name) + '</b><br><small>كل ' + m.months + ' شهر · ' + (last ? 'آخر مرة ' + esc(last) : 'لم يُسجل') + '</small></div>' +
      '<span class="chip' + (due === 'مستحق الآن' ? ' s-overdue' : '') + '">' + due + '</span>' +
      '<button type="button" class="btn small ghost" data-maint="' + esc(m.name) + '">تم اليوم</button></li>';
  }).join('');
  return shell(
    '<div class="page-h"><a class="btn ghost small" href="#/tools">' + icon('back', 'ic tiny') + ' الأدوات</a><h1>سجل البيت</h1></div>' +
    '<div class="card"><div class="card-h"><h3>إضافة سجل</h3></div><div class="form"><div class="two">' +
    '<label class="fld"><span>النوع</span><select id="hr-type">' + RECORD_TYPES.map(t => '<option>' + t + '</option>').join('') + '</select></label>' +
    '<label class="fld"><span>العنوان</span><input id="hr-title" placeholder="مثال: عقد مقاول التشطيب"></label></div><div class="two">' +
    '<label class="fld"><span>التاريخ</span><input type="date" id="hr-date" value="' + new Date().toISOString().slice(0, 10) + '"></label>' +
    '<label class="fld"><span>مدة الضمان (شهر) - للضمانات</span><input type="number" id="hr-warr" min="0" value="12"></label></div>' +
    '<label class="fld"><span>ملاحظة</span><input id="hr-note" placeholder="رقم هاتف المقاول، رقم الفاتورة..."></label>' +
    '<button type="button" class="btn primary" id="hr-add">' + icon('plus', 'ic tiny') + ' أضف السجل</button></div>' +
    '<small>السجلات نصوص محفوظة على جهازك. احتفظ بصور المستندات في ملفاتك وأشر إليها في الملاحظة.</small></div>' +
    '<div class="card"><div class="card-h"><h3>السجلات والضمانات</h3></div><ul class="list">' + recs + '</ul></div>' +
    '<div class="card"><div class="card-h"><h3>تذكيرات الصيانة الدورية</h3></div><ul class="list">' + maint + '</ul></div>', 'tools');
}

/* ---------- room-by-room wizard ---------- */
const ROOM_TYPES = [
  { id: 'reception', name: 'ريسبشن', l: 5, w: 6, h: 3, points: 16, ceiling: true },
  { id: 'bedroom', name: 'غرفة نوم', l: 4, w: 4, h: 3, points: 10, ceiling: false },
  { id: 'kids', name: 'غرفة أطفال', l: 3.5, w: 4, h: 3, points: 8, ceiling: false },
  { id: 'kitchen', name: 'مطبخ', l: 3, w: 4, h: 3, points: 8, ceiling: false, wallTiles: true },
  { id: 'bath', name: 'حمام', l: 2, w: 2.5, h: 3, points: 3, ceiling: false, wallTiles: true, sanitary: true },
  { id: 'corridor', name: 'طرقة ومدخل', l: 6, w: 1.5, h: 3, points: 5, ceiling: false }
];
let wizRooms = [{ type: 'reception', n: 1 }, { type: 'bedroom', n: 2 }, { type: 'kitchen', n: 1 }, { type: 'bath', n: 1 }, { type: 'corridor', n: 1 }];
function viewWizard() {
  const roomRows = ROOM_TYPES.map(rt => {
    const cur = wizRooms.find(r => r.type === rt.id);
    return '<label class="fld"><span>' + rt.name + ' (' + rt.l + '×' + rt.w + ' م)</span><input type="number" min="0" max="10" value="' + (cur ? cur.n : 0) + '" data-room="' + rt.id + '" class="wiz-n"></label>';
  }).join('');
  const floorOpts = ITEMS.filter(i => i.calc === 'floor').map(i => '<option value="' + i.id + '">' + esc(i.name) + ' (' + range(i.min, i.max) + '/م²)</option>').join('');
  const paintOpts = ITEMS.filter(i => i.calc === 'paint' && i.size).map(i => '<option value="' + i.id + '">' + esc(i.name) + ' (' + range(i.min, i.max) + '/' + esc(i.unit) + ')</option>').join('');
  return shell(
    '<div class="page-h"><a class="btn ghost small" href="#/tools">' + icon('back', 'ic tiny') + ' الأدوات</a><h1>معالج الغرفة بغرفة</h1></div>' +
    '<p class="muted">حدد غرف شقتك وخاماتك، وسيجهز المعالج مشروعًا كاملًا بالكميات: أرضيات ودهانات ونقاط كهرباء وأسقف وأطقم صحية.</p>' +
    '<div class="card"><div class="card-h"><h3>1 · غرف الشقة</h3></div><div class="three">' + roomRows + '</div>' +
    '<small>أبعاد معتادة قابلة للتعديل لاحقًا من صفحة كل بند داخل المشروع.</small></div>' +
    '<div class="card"><div class="card-h"><h3>2 · اختيارات الخامات</h3></div><div class="form">' +
    '<label class="fld"><span>أرضية الغرف والريسبشن</span><select id="wz-floor">' + floorOpts + '</select></label>' +
    '<label class="fld"><span>دهان الحوائط</span><select id="wz-paint">' + paintOpts + '</select></label>' +
    '<div class="row wrap"><label class="chk"><input type="checkbox" id="wz-ceil"><span>سقف جبس بورد للريسبشن</span></label>' +
    '<label class="chk"><input type="checkbox" id="wz-primer" checked><span>طبقة سيلر قبل الدهان</span></label></div>' +
    '<label class="fld"><span>مستوى نقاط الكهرباء (مصنعية/نقطة)</span><select id="wz-elec"><option value="80-180">عادي: 80-180 ج</option><option value="130-180">مرتفع: قرب الحد الأعلى</option><option value="0-0">بدون كهرباء الآن</option></select></label>' +
    '<button type="button" class="btn primary big" id="wz-go">3 · أنشئ المشروع</button></div></div>' +
    '<div id="wz-result"></div>', 'tools');
}
function runWizard() {
  const rooms = [];
  ROOM_TYPES.forEach(rt => {
    const n = num((document.querySelector('[data-room="' + rt.id + '"]') || {}).value);
    for (let k = 0; k < n; k++) rooms.push(rt);
  });
  if (!rooms.length) { toast('حدد غرفة واحدة على الأقل'); return; }
  const floor = itemOf($('#wz-floor').value), paint = itemOf($('#wz-paint').value);
  const withCeil = $('#wz-ceil').checked, withPrimer = $('#wz-primer').checked;
  const elec = $('#wz-elec').value.split('-').map(Number);
  let floorArea = 0, wallArea = 0, ceilArea = 0, points = 0, baths = 0, kitchens = 0;
  rooms.forEach(r => {
    const fa = r.l * r.w;
    floorArea += fa;
    if (r.wallTiles) { kitchens += r.id === 'kitchen' ? 1 : 0; baths += r.id === 'bath' ? 1 : 0; }
    else { wallArea += 2 * r.h * (r.l + r.w) - 3.4 + fa; ceilArea += fa; }
    points += r.points;
    if (r.ceiling && withCeil) {} // counted below
  });
  const p = { id: uid(), name: 'شقة بالمعالج - ' + new Date().toISOString().slice(0, 10), created: new Date().toISOString().slice(0, 10), items: [] };
  const push = (i, qty, label) => p.items.push({
    key: uid(), itemId: i.id, name: i.name, unit: i.unit, phase: i.phase,
    qty: +qty.toFixed(2), qtyLabel: label, min: i.min, max: i.max,
    laborMin: 0, laborMax: 0, laborUnit: 'م²', laborBase: +qty.toFixed(2), extra: null, date: i.date
  });
  const fQty = floorArea * 1.12;
  push(floor, fQty, fQty.toFixed(2) + ' م² شراء (صافي ' + floorArea.toFixed(2) + ' + 12% هادر)');
  const coats = 2, kg = wallArea * coats / (paint.coverage || 8);
  const buckets = Math.ceil(kg / paint.size);
  const ex = withPrimer ? { name: 'سيلر مائي (بريمر)', qty: Math.ceil(wallArea / 75), unit: 'بستلة 7.5 لتر', min: Math.ceil(wallArea / 75) * 419, max: Math.ceil(wallArea / 75) * 419 } : null;
  p.items.push({ key: uid(), itemId: paint.id, name: paint.name, unit: paint.unit, phase: paint.phase,
    qty: buckets, qtyLabel: buckets + ' × ' + paint.unit + ' (' + kg.toFixed(1) + ' كجم لـ ' + wallArea.toFixed(1) + ' م² في وجهين)',
    min: paint.min, max: paint.max, laborMin: 0, laborMax: 0, laborUnit: 'م²', laborBase: +wallArea.toFixed(2), extra: ex, date: paint.date });
  const wallTileArea = (kitchens * 20) + (baths * 15);
  if (wallTileArea) {
    const wt = itemOf('ceramic-wall');
    push(wt, wallTileArea * 1.1, (wallTileArea * 1.1).toFixed(2) + ' م² حوائط (مطابخ وحمامات + 10% هادر)');
  }
  if (withCeil) {
    const gy = itemOf('gypsum-cove');
    const recArea = rooms.filter(r => r.ceiling).reduce((a, r) => a + r.l * r.w, 0);
    if (recArea) push(gy, recArea, recArea.toFixed(2) + ' م² سقف ريسبشن');
  }
  if (elec[0] || elec[1]) {
    const el = itemOf('elec-point-normal');
    p.items.push({ key: uid(), itemId: el.id, name: el.name, unit: el.unit, phase: el.phase,
      qty: points, qtyLabel: points + ' نقطة تأسيس', min: elec[0], max: elec[1] || elec[0],
      laborMin: 0, laborMax: 0, laborUnit: 'نقطة', laborBase: points, extra: null, date: el.date });
  }
  for (let b = 0; b < baths; b++) {
    const sa = itemOf('sanitary-ideal');
    p.items.push({ key: uid(), itemId: sa.id, name: sa.name + ' (حمام ' + (b + 1) + ')', unit: sa.unit, phase: sa.phase,
      qty: 1, qtyLabel: 'طقم واحد', min: sa.min, max: sa.max, laborMin: 0, laborMax: 0, laborUnit: sa.unit, laborBase: 1, extra: null, date: sa.date });
  }
  store.projects.push(p); save();
  $('#wz-result').innerHTML = '<div class="card welcome" style="margin-top:14px"><h3>تم إنشاء المشروع</h3>' +
    '<p class="muted">مساحة أرضيات ' + floorArea.toFixed(1) + ' م² · دهانات ' + wallArea.toFixed(1) + ' م² · ' + points + ' نقطة كهرباء · ' + baths + ' حمام.</p>' +
    '<a class="btn primary" href="#/project/' + p.id + '">افتح المشروع</a></div>';
}

/* ---------- color visualizer ---------- */
let viz = { walls: '#E3D2AE', accent: '#4F7D8C', ceil: '#FDFDFB', floor: '#B8B0A0' };
function roomSVG() {
  return '<svg class="room" viewBox="0 0 400 260" role="img" aria-label="معاينة ألوان الغرفة">' +
    '<rect x="0" y="0" width="400" height="260" fill="#0B1220"/>' +
    '<polygon points="0,0 70,40 70,190 0,240" fill="' + viz.accent + '"/>' +
    '<polygon points="400,0 330,40 330,190 400,240" fill="' + viz.accent + '"/>' +
    '<polygon points="70,40 330,40 330,190 70,190" fill="' + viz.walls + '"/>' +
    '<polygon points="0,0 400,0 330,40 70,40" fill="' + viz.ceil + '"/>' +
    '<polygon points="0,240 70,190 330,190 400,240" fill="' + viz.floor + '"/>' +
    '<rect x="170" y="75" width="60" height="70" rx="3" fill="#0B1220" opacity=".85"/>' +
    '<path d="M172 78h56v64h-56z" fill="none" stroke="#C9A24B" stroke-width="2"/>' +
    '<rect x="90" y="120" width="60" height="45" rx="4" fill="#243049"/>' +
    '<rect x="96" y="112" width="48" height="14" rx="4" fill="#2E3A56"/>' +
    '<ellipse cx="260" cy="172" rx="34" ry="10" fill="#1A2338"/>' +
    '<rect x="250" y="140" width="20" height="34" rx="3" fill="#243049"/>' +
    '<circle cx="260" cy="132" r="10" fill="#C9A24B" opacity=".9"/>' +
    '</svg>';
}
function viewColors() {
  const picker = (key, label) =>
    '<div class="card"><div class="card-h"><h3>' + label + '</h3><span class="swatch big" style="background:' + viz[key] + '"></span></div>' +
    '<div class="palette">' + PAINT_COLORS.map(c =>
      '<button type="button" class="swatch pick' + (viz[key] === c.hex ? ' on' : '') + '" style="background:' + c.hex + '" data-k="' + key + '" data-c="' + c.hex + '" title="' + esc(c.name) + '"></button>').join('') + '</div></div>';
  const floors = [ { n: 'بورسلين رمادي', c: '#B8B0A0' }, { n: 'رخام بيج', c: '#D9C8A0' }, { n: 'HDF خشبي', c: '#9A6B45' }, { n: 'جرانيت غامق', c: '#4A4A50' } ];
  return shell(
    '<div class="page-h"><a class="btn ghost small" href="#/tools">' + icon('back', 'ic tiny') + ' الأدوات</a><h1>مجسم الألوان</h1></div>' +
    '<div class="card"><div class="card-h"><h3>الغرفة الافتراضية</h3><span class="chip">معاينة</span></div>' + roomSVG() +
    '<div class="row wrap" style="margin-top:10px">' + floors.map(f =>
      '<button type="button" class="btn small ghost fl-pick" data-c="' + f.c + '"><span class="swatch" style="background:' + f.c + '"></span> ' + f.n + '</button>').join('') + '</div></div>' +
    picker('walls', 'لون الحوائط') + picker('accent', 'الحائط المميز') + picker('ceil', 'السقف') +
    '<div class="card"><small>' + esc(COLORS_NOTE) + '</small></div>', 'tools');
}

/* ---------- contractor mode ---------- */
function viewContractor() {
  storeInit();
  const c = store.contractor;
  const projOpts = store.projects.map(p => '<option value="' + p.id + '">' + esc(p.name) + '</option>').join('');
  return shell(
    '<div class="page-h"><a class="btn ghost small" href="#/tools">' + icon('back', 'ic tiny') + ' الأدوات</a><h1>وضع المقاول</h1></div>' +
    '<p class="muted">جهّز مقايسة PDF باسم شركتك وبياناتك من أي مشروع، لترسلها لعميلك.</p>' +
    '<div class="card"><div class="card-h"><h3>بيانات شركتك</h3></div><div class="form"><div class="two">' +
    '<label class="fld"><span>اسم الشركة / المقاول</span><input id="ct-name" value="' + esc(c.name) + '" placeholder="مثال: شركة النيل للتشطيبات"></label>' +
    '<label class="fld"><span>الهاتف</span><input id="ct-phone" value="' + esc(c.phone) + '" placeholder="01xxxxxxxxx"></label></div>' +
    '<label class="fld"><span>سطر تعريفي (اختياري)</span><input id="ct-tag" value="' + esc(c.tagline) + '" placeholder="تشطيبات على المفتاح بضمان"></label>' +
    '<button type="button" class="btn primary" id="ct-save">حفظ البيانات</button></div></div>' +
    '<div class="card"><div class="card-h"><h3>إصدار مقايسة</h3></div>' +
    (store.projects.length ?
      '<div class="row wrap"><select id="ct-proj" class="inline-sel grow">' + projOpts + '</select>' +
      '<button type="button" class="btn primary" id="ct-pdf">' + icon('pdf', 'ic tiny') + ' مقايسة PDF باسمك</button></div>' +
      '<small class="note">تظهر أسعار المكتبة الاسترشادية كمرجع داخل المقايسة مع توضيح أنها قابلة للتفاوض.</small>'
      : '<div class="empty">أنشئ مشروعًا أولًا من المكتبة أو معالج الغرف.</div>') + '</div>', 'tools');
}
function contractorPDF(p) {
  storeInit();
  const c = store.contractor;
  const t = projectTotals(p);
  let body = '';
  PHASES.forEach(ph => {
    const items = p.items.filter(e => e.phase === ph);
    if (!items.length) return;
    let pMin = 0, pMax = 0;
    const rows = items.map(e => {
      const et = entryTotals(e); pMin += et.min; pMax += et.max;
      return '<tr><td>' + esc(e.name) + '<br><small style="color:#6b7488">' + esc(e.qtyLabel) + '</small></td><td class="n">' + range(et.min, et.max) + '</td></tr>';
    }).join('');
    body += '<tr><td colspan="2" style="background:#f0ead9;font-weight:700">' + esc(ph) + '</td></tr>' + rows +
      '<tr><td class="n"><b>إجمالي المرحلة</b></td><td class="n"><b>' + range(pMin, pMax) + '</b></td></tr>';
  });
  const w = window.open('', '_blank');
  w.document.write('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>مقايسة - ' + esc(c.name || p.name) + '</title>' +
    '<link rel="stylesheet" href="css/app.css"><style>body{background:#fff}.print-stage{background:#fff;padding:0}</style></head><body>' +
    '<div class="print-stage"><div class="paper">' +
    '<div class="p-head"><div class="p-id"><div><b style="font-size:15pt">' + esc(c.name || 'مقايسة تشطيب') + '</b><br>' +
    '<span style="color:#6b7488">' + esc(c.tagline || '') + (c.phone ? ' · ' + esc(c.phone) : '') + '</span></div></div>' +
    '<div class="p-title"><h1>مقايسة تقديرية</h1><div class="p-num">' + esc(p.name) + '</div></div></div>' +
    '<div class="p-meta"><div>التاريخ: ' + new Date().toISOString().slice(0, 10) + '</div><div>صالحة لمدة 14 يومًا</div></div>' +
    '<table class="p-tbl"><thead><tr><th>البند</th><th class="n">الإجمالي التقديري</th></tr></thead><tbody>' + body + '</tbody></table>' +
    '<div class="p-tot"><div class="g"><span>إجمالي المقايسة</span><b>' + range(t.min, t.max) + '</b></div></div>' +
    '<div class="p-note">الأسعار تقديرية مبنية على أسعار سوق منشورة بتاريخها، وقابلة للتفاوض حسب المواصفات النهائية والمعاينة.</div>' +
    '<div class="p-foot">أُعدت بواسطة Nilo Finishes · Nilowave Studio</div>' +
    '</div></div><script>window.onload=function(){window.print()}<' + '/script></body></html>');
  w.document.close();
}

/* ---------- verified contractors directory ---------- */
function dirPhones(phones) {
  if (!phones.length) return '';
  return phones.map(p => '<a class="dir-phone" href="tel:+2' + p + '" dir="ltr">' + icon('phone', 'ic tiny') + ' ' + esc(p) + '</a>').join('');
}
function dirWeb(url, label) {
  return '<a class="dir-web" href="' + esc(url) + '" target="_blank" rel="noopener">' + icon('link', 'ic tiny') + ' ' + esc(label) + '</a>';
}
function viewContractors() {
  const cs = CONTRACTORS.map(c =>
    '<div class="card dir-card"><div class="card-h"><h3>' + esc(c.name) + '</h3><span class="chip">' + esc(c.kind) + '</span></div>' +
    '<p class="dir-line">' + esc(c.services) + '</p>' +
    '<p class="dir-line muted">' + icon('home', 'ic tiny') + ' ' + esc(c.areas) + '</p>' +
    '<div class="dir-actions">' + dirPhones(c.phones) + dirWeb(c.web, c.src) + '</div></div>').join('');
  const ss = SUPPLIERS.map(s =>
    '<div class="card dir-card"><div class="card-h"><h3>' + esc(s.name) + '</h3><span class="chip">' + esc(s.contact) + '</span></div>' +
    '<p class="dir-line">' + esc(s.what) + '</p>' +
    '<p class="dir-line muted">' + icon('home', 'ic tiny') + ' ' + esc(s.areas) + '</p>' +
    '<div class="dir-actions">' + dirWeb(s.web, s.src) + '</div></div>').join('');
  return shell(
    '<div class="page-h"><a class="btn ghost small" href="#/tools">' + icon('back', 'ic tiny') + ' الأدوات</a><h1>دليل المقاولين</h1></div>' +
    '<div class="card dir-note"><p>شركات وموردون حقيقيون وثّقنا بياناتهم من مواقعهم الرسمية بتاريخ ' + esc(DIR_REVIEW) + '. الدليل للتعريف فقط وليس توصية أو ضمانًا لأي جهة: قارن العروض، وافحص سابقة الأعمال، واكتب عقدًا واضح البنود قبل أي تعاقد. لا ننشر تقييمات إلا عندما تتوفر من مصدر موثق.</p></div>' +
    '<p class="nh-kicker nh-k2">شركات التشطيب</p>' + cs +
    '<p class="nh-kicker nh-k2">موردون وماركات</p>' + ss, 'tools');
}

/* ---------- store deals: official offers pages ---------- */
function viewDeals() {
  const ds = DEALS.map(d =>
    '<div class="card dir-card"><div class="card-h"><h3>' + esc(d.store) + '</h3><span class="chip">' + esc(d.title) + '</span></div>' +
    '<p class="dir-line">' + esc(d.desc) + '</p>' +
    '<div class="dir-actions">' + dirWeb(d.url, 'صفحة العروض الرسمية (' + d.src + ')') + '</div></div>').join('');
  return shell(
    '<div class="page-h"><a class="btn ghost small" href="#/tools">' + icon('back', 'ic tiny') + ' الأدوات</a><h1>عروض المخازن</h1></div>' +
    '<div class="card dir-note"><p>العروض تتغير باستمرار ولا يمكن تثبيتها داخل تطبيق يعمل دون إنترنت، لذلك نجمع هنا روابط صفحات العروض الرسمية للمخازن الكبرى لتتفقدها بنفسك. كل مصدر راجعناه بتاريخ ' + esc(DIR_REVIEW) + '. تأكد من السعر النهائي وشروط العرض على صفحة المخزن قبل الشراء.</p></div>' +
    ds +
    '<div class="card"><div class="card-h"><h3>نصائح قبل استغلال أي عرض</h3></div>' +
    '<ul class="list"><li>قارن سعر العرض بأسعار المكتبة هنا لتعرف قيمة الخصم الحقيقية.</li><li>اسأل عن تاريخ الصلاحية وشروط الاسترجاع والاستبدال قبل الدفع.</li><li>اطلب فاتورة رسمية باسم الصنف والكمية لضمان حقك.</li></ul></div>', 'tools');
}

/* ---------- FAQ ---------- */
function viewFaq() {
  return shell(
    '<div class="page-h"><a class="btn ghost small" href="#/tools">' + icon('back', 'ic tiny') + ' الأدوات</a><h1>أسئلة شائعة</h1></div>' +
    FAQ.map(f => '<details class="card cl-card"><summary><span class="grow">' + esc(f.q) + '</span></summary><p class="muted" style="margin:10px 0 0">' + esc(f.a) + '</p></details>').join('') +
    '<div class="card"><small>سؤالك مش هنا؟ ابحث في المكتبة عن الخامة وستجد تفاصيلها وحاسبتها ومصدر سعرها.</small></div>', 'tools');
}

/* ---------- router hook ---------- */
function route2(h) {
  const app = $('#app');
  if (h === 'tools') { app.innerHTML = viewTools(); return true; }
  if (h === 'labor') { app.innerHTML = viewLabor(); return true; }
  if (h === 'checklists') { app.innerHTML = viewChecklists(); return true; }
  if (h === 'timeline') { app.innerHTML = viewTimeline(); return true; }
  if (h === 'installment') { app.innerHTML = viewInstallment(); return true; }
  if (h === 'rental') { app.innerHTML = viewRental(); return true; }
  if (h === 'appliances') { app.innerHTML = viewAppliances(); return true; }
  if (h === 'styles') { app.innerHTML = viewStyles(); return true; }
  if (h === 'gallery') { app.innerHTML = viewGallery(); return true; }
  if (h === 'index') { app.innerHTML = viewIndex(); return true; }
  if (h === 'home-record') { app.innerHTML = viewHomeRecord(); return true; }
  if (h === 'wizard') { app.innerHTML = viewWizard(); return true; }
  if (h === 'colors') { app.innerHTML = viewColors(); return true; }
  if (h === 'contractor') { app.innerHTML = viewContractor(); return true; }
  if (h === 'contractors') { app.innerHTML = viewContractors(); return true; }
  if (h === 'deals') { app.innerHTML = viewDeals(); return true; }
  if (h === 'faq') { app.innerHTML = viewFaq(); return true; }
  return false;
}
function bind2() {
  const ig = $('#i-go'); if (ig) ig.onclick = runInstallment;
  const rg = $('#r-go'); if (rg) rg.onclick = runRental;
  const ag = $('#a-go'); if (ag) ag.onclick = runAppliances;
  document.querySelectorAll('[data-cl]').forEach(cb => cb.onchange = () => {
    storeInit();
    const arr = store.checks[cb.dataset.cl] || [];
    arr[+cb.dataset.ix] = cb.checked;
    store.checks[cb.dataset.cl] = arr; save();
    cb.closest('.cl-card').querySelector('.chip').textContent = arr.filter(Boolean).length + '/' + cb.closest('.cl-card').querySelectorAll('[data-cl]').length;
  });
  const hra = $('#hr-add');
  if (hra) hra.onclick = () => {
    storeInit();
    const title = $('#hr-title').value.trim();
    if (!title) { toast('اكتب عنوان السجل'); return; }
    store.homeRecords.push({ type: $('#hr-type').value, title, date: $('#hr-date').value, warranty: num($('#hr-warr').value), note: $('#hr-note').value.trim() });
    save(); route(); toast('تم حفظ السجل');
  };
  document.querySelectorAll('[data-rec-del]').forEach(b => b.onclick = () => {
    store.homeRecords.splice(+b.dataset.recDel, 1); save(); route(); toast('تم الحذف');
  });
  document.querySelectorAll('[data-maint]').forEach(b => b.onclick = () => {
    storeInit();
    store.checks['maint-' + b.dataset.maint] = new Date().toISOString().slice(0, 10);
    save(); route(); toast('سُجلت الصيانة اليوم');
  });
  const wz = $('#wz-go'); if (wz) wz.onclick = runWizard;
  document.querySelectorAll('.swatch.pick').forEach(s => s.onclick = () => { viz[s.dataset.k] = s.dataset.c; route(); });
  document.querySelectorAll('.fl-pick').forEach(s => s.onclick = () => { viz.floor = s.dataset.c; route(); });
  const cts = $('#ct-save');
  if (cts) cts.onclick = () => {
    storeInit();
    store.contractor = { name: $('#ct-name').value.trim(), phone: $('#ct-phone').value.trim(), tagline: $('#ct-tag').value.trim() };
    save(); toast('تم حفظ بيانات الشركة');
  };
  const ctp = $('#ct-pdf');
  if (ctp) ctp.onclick = () => {
    const p = store.projects.find(x => x.id === $('#ct-proj').value);
    if (p) contractorPDF(p);
  };
}

/* initial route */
if (typeof route === "function") route();
