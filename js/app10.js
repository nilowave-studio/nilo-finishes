/* Nilo Finishes - part 10 (v1.12.0): concrete & masonry calculator,
   full BOQ generator (PDF + Excel), currency calculator for imported
   materials. Everything runs on the device. Nothing is uploaded. */
'use strict';

Object.assign(IC, {
  brick: '<path d="M2 8h20v12H2zM2 14h20M9 8v6M15 14v6M8 14v6M16 8v6" fill="none"/>',
  cur: '<circle cx="12" cy="12" r="9"/><path d="M12 7v10M9 9.5c0-1 1.3-1.8 3-1.8s3 .8 3 1.8-1 1.6-3 2-3 1-3 2 1.3 1.8 3 1.8 3-.8 3-1.8" fill="none"/>',
  boq: '<path d="M5 3h14v18H5zM9 8h6M9 12h6M9 16h4"/>'
});

function s10() {
  storeInit();
  if (!store.rates) store.rates = { USD: 50.5, EUR: 54.5, SAR: 13.5, AED: 13.8, CNY: 7, GBP: 64, updated: '' };
  return store;
}

/* ---------- concrete & masonry calculator ---------- */
const MIXES = {
  'c250': { n: 'خرسانة عادية (1:4:8)', cement: 4.5, sand: 0.45, gravel: 0.9, steel: 0 },
  'c300': { n: 'خرسانة مسلحة (1:2:4)', cement: 7, sand: 0.4, gravel: 0.8, steel: 1 },
};
function viewConcrete() {
  s10();
  return pg('حاسبة الخرسانة والمباني',
    '<p class="muted">كميات الأسمنت والرمل والسن والحديد والطوب من الأبعاد. النسب استرشادية شائعة في السوق المصري - يعتمدها مهندسك قبل الصرف.</p>' +
    '<div class="card"><div class="card-h"><h3>خرسانة</h3></div>' +
    '<label class="fld"><span>النوع</span><select id="cc-mix" class="sel">' + Object.keys(MIXES).map(k => '<option value="' + k + '">' + MIXES[k].n + '</option>').join('') + '</select></label>' +
    '<div class="two"><label class="fld"><span>الطول (م)</span><input id="cc-l" type="number" min="0" inputmode="decimal" value="0"></label>' +
    '<label class="fld"><span>العرض (م)</span><input id="cc-w" type="number" min="0" inputmode="decimal" value="0"></label></div>' +
    '<div class="two"><label class="fld"><span>السماكة/الارتفاع (م)</span><input id="cc-t" type="number" min="0" inputmode="decimal" value="0.15"></label>' +
    '<label class="fld"><span>حديد التسليح (كجم/م³)</span><input id="cc-steel" type="number" min="0" inputmode="decimal" value="100"></label></div>' +
    '<button type="button" class="btn primary" data-q10="ccgo">احسب الخرسانة</button><div id="cc-out"></div></div>' +
    '<div class="card"><div class="card-h"><h3>مباني (طوب)</h3></div>' +
    '<div class="two"><label class="fld"><span>طول الحائط (م)</span><input id="mb-l" type="number" min="0" inputmode="decimal" value="0"></label>' +
    '<label class="fld"><span>ارتفاع الحائط (م)</span><input id="mb-h" type="number" min="0" inputmode="decimal" value="3"></label></div>' +
    '<div class="two"><label class="fld"><span>سماكة الحائط</span><select id="mb-t" class="sel"><option value="0.12">نصف طوبة (12 سم)</option><option value="0.25">طوبة (25 سم)</option></select></label>' +
    '<label class="fld"><span>نوع الطوب</span><select id="mb-b" class="sel"><option value="500">طوب أحمر 20×10×6</option><option value="70">طوب بلوك 40×20×20</option></select></label></div>' +
    '<button type="button" class="btn primary" data-q10="mbgo">احسب المباني</button><div id="mb-out"></div></div>');
}
function concCalc() {
  const v = num($('#cc-l').value) * num($('#cc-w').value) * num($('#cc-t').value);
  if (v <= 0) { toast('أدخل أبعادًا صحيحة'); return; }
  const m = MIXES[$('#cc-mix').value], steelKg = m.steel ? num($('#cc-steel').value, 100) : 0;
  const waste = 1.05;
  const bags = Math.ceil(v * m.cement * waste), sand = (v * m.sand * waste).toFixed(2), gravel = (v * m.gravel * waste).toFixed(2);
  const steel = steelKg ? Math.round(v * steelKg * waste) : 0;
  $('#cc-out').innerHTML = '<div class="stats" style="margin-top:10px">' +
    '<div class="stat"><small>الحجم</small><b>' + v.toFixed(2) + ' م³</b><em>+5% هالك محسوب</em></div>' +
    '<div class="stat"><small>الأسمنت</small><b>' + bags + ' شيكارة</b><em>' + (bags * 50) + ' كجم</em></div>' +
    '<div class="stat"><small>الرمل</small><b>' + sand + ' م³</b><em></em></div>' +
    '<div class="stat"><small>السن</small><b>' + gravel + ' م³</b><em></em></div>' +
    (steel ? '<div class="stat"><small>حديد التسليح</small><b>' + steel + ' كجم</b><em>' + (steel / 1000).toFixed(2) + ' طن</em></div>' : '') + '</div>';
}
function masonCalc() {
  const v = num($('#mb-l').value) * num($('#mb-h').value) * num($('#mb-t').value);
  if (v <= 0) { toast('أدخل أبعادًا صحيحة'); return; }
  const perM3 = num($('#mb-b').value, 500);
  const bricks = Math.ceil(v * perM3 * 1.05);
  const mortar = v * 0.25, bags = Math.ceil(mortar * 7 * 1.05), sand = (mortar * 1.05).toFixed(2);
  $('#mb-out').innerHTML = '<div class="stats" style="margin-top:10px">' +
    '<div class="stat"><small>حجم المباني</small><b>' + v.toFixed(2) + ' م³</b><em>+5% هالك محسوب</em></div>' +
    '<div class="stat"><small>الطوب</small><b>' + bricks + ' طوبة</b><em></em></div>' +
    '<div class="stat"><small>أسمنت المونة</small><b>' + bags + ' شيكارة</b><em>مونة 1:4</em></div>' +
    '<div class="stat"><small>رمل المونة</small><b>' + sand + ' م³</b><em></em></div></div>';
}

/* ---------- full BOQ generator ---------- */
function boqRows(p) {
  return p.items.map((e, ix) => {
    const i = itemOf(e.itemId) || {};
    const mid = Math.round(((i.min || 0) + (i.max || 0)) / 2);
    return { n: ix + 1, phase: e.phase || 'عام', name: e.name || i.name || '', unit: i.unit || e.unit || '', qty: e.qty || 0, price: mid, total: Math.round((e.qty || 0) * mid) };
  });
}
function viewBOQ() {
  s10();
  const projs = store.projects.map(p => '<option value="' + p.id + '">' + esc(p.name) + '</option>').join('');
  return pg('مولّد جدول الكميات BOQ',
    '<p class="muted">جدول كميات كامل من مشروعك: البند والوحدة والكمية وسعر الوحدة والإجمالي، مجمعًا بالمراحل - جاهز للمناقصات بالتصدير Excel أو الطباعة PDF.</p>' +
    '<div class="card">' + (projs ?
      '<label class="fld"><span>المشروع</span><select id="bq-proj" class="sel">' + projs + '</select></label>' +
      '<div class="row wrap"><button type="button" class="btn primary" data-q10="bqshow">عرض الجدول</button>' +
      '<button type="button" class="btn ghost" data-q10="bqxls">' + icon('xls', 'ic tiny') + ' Excel</button>' +
      '<button type="button" class="btn ghost" data-q10="bqpdf">' + icon('pdf', 'ic tiny') + ' طباعة PDF</button></div><div id="bq-out"></div>'
      : '<div class="empty">لا مشاريع بعد. أنشئ مشروعًا من <a href="#/wizard">معالج الغرفة بغرفة</a>.</div>') + '</div>' +
    '<div class="card"><small class="note">سعر الوحدة هو متوسط نطاق المكتبة المنشور بتاريخه - عدّل الأسعار بعروض مورديك قبل التقدم للمناقصة.</small></div>');
}
function boqTable(p) {
  const rows = boqRows(p);
  if (!rows.length) return '<div class="empty">المشروع بلا بنود بعد.</div>';
  const phases = [...new Set(rows.map(r => r.phase))];
  let html = '', grand = 0;
  phases.forEach(ph => {
    const rs = rows.filter(r => r.phase === ph), sub = rs.reduce((s, r) => s + r.total, 0);
    grand += sub;
    html += '<div class="card-h" style="margin-top:12px"><h3>' + esc(ph) + '</h3><span class="chip">' + money(sub) + '</span></div>' +
      '<div class="table-wrap" style="border:0"><table class="tbl"><thead><tr><th>م</th><th>البند</th><th>الوحدة</th><th class="num">الكمية</th><th class="num">سعر الوحدة</th><th class="num">الإجمالي</th></tr></thead><tbody>' +
      rs.map(r => '<tr><td>' + r.n + '</td><td>' + esc(r.name) + '</td><td>' + esc(r.unit) + '</td><td class="num">' + r.qty + '</td><td class="num">' + money(r.price) + '</td><td class="num"><b>' + money(r.total) + '</b></td></tr>').join('') +
      '</tbody></table></div>';
  });
  return html + '<div class="stats" style="margin-top:10px"><div class="stat"><small>الإجمالي التقديري</small><b>' + money(grand) + '</b><em>بمتوسط أسعار المكتبة</em></div></div>';
}
function boqXLS(p) {
  const rows = boqRows(p);
  if (!rows.length) { toast('المشروع بلا بنود'); return; }
  xlsDownload('BOQ-' + (p.name || 'مشروع'), 'جدول الكميات',
    ['م', 'المرحلة', 'البند', 'الوحدة', 'الكمية', 'سعر الوحدة (ج)', 'الإجمالي (ج)'],
    rows.map(r => [r.n, r.phase, r.name, r.unit, r.qty, r.price, r.total])
      .concat([[], ['', '', '', '', '', 'الإجمالي', rows.reduce((s, r) => s + r.total, 0)]]));
}
function boqPDF(p) {
  const rows = boqRows(p);
  if (!rows.length) { toast('المشروع بلا بنود'); return; }
  const c = ctInit();
  const grand = rows.reduce((s, r) => s + r.total, 0);
  const body = rows.map(r => '<tr><td>' + r.n + '</td><td>' + esc(r.phase) + '</td><td>' + esc(r.name) + '</td><td>' + esc(r.unit) + '</td><td class="n">' + r.qty + '</td><td class="n">' + money(r.price) + '</td><td class="n">' + money(r.total) + '</td></tr>').join('');
  const w = window.open('', '_blank');
  if (!w) { toast('اسمح بالنوافذ المنبثقة ثم أعد المحاولة'); return; }
  w.document.write('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>جدول كميات - ' + esc(p.name) + '</title>' +
    '<link rel="stylesheet" href="' + location.href.split('#')[0].replace(/[^/]*$/, '') + 'css/app.css"><style>body{background:#fff}.print-stage{background:#fff;padding:0}</style></head><body>' +
    '<div class="print-stage"><div class="paper">' +
    '<div class="p-head"><div class="p-id"><div><b style="font-size:15pt">' + esc(c.name || 'Nilo Finishes') + '</b>' +
    ((c.phone || c.address) ? '<br><span style="color:#6b7488;font-size:9pt">' + [c.phone, c.address].filter(Boolean).map(esc).join(' · ') + '</span>' : '') + '</div></div>' +
    '<div class="p-title"><h1>جدول كميات BOQ</h1><div class="p-num">' + esc(p.name) + ' · ' + today() + '</div></div></div>' +
    '<table class="p-tbl"><thead><tr><th>م</th><th>المرحلة</th><th>البند</th><th>الوحدة</th><th class="n">الكمية</th><th class="n">سعر الوحدة</th><th class="n">الإجمالي</th></tr></thead><tbody>' + body + '</tbody></table>' +
    '<div class="p-note"><b>الإجمالي التقديري: ' + money(grand) + '</b> بمتوسط الأسعار المنشورة في مكتبة Nilo Finishes بتاريخ مراجعتها.</div>' +
    '<div class="p-foot">Nilo Finishes · Nilowave Studio</div>' +
    '</div></div><script>window.onload=function(){setTimeout(function(){window.print()},300)}<' + '/script></body></html>');
  w.document.close();
  toast('أُصدر جدول الكميات');
}

/* ---------- currency calculator for imported materials ---------- */
const CUR_NAMES = { USD: 'دولار أمريكي', EUR: 'يورو', SAR: 'ريال سعودي', AED: 'درهم إماراتي', CNY: 'يوان صيني', GBP: 'جنيه إسترليني' };
function viewCurrency() {
  s10();
  const r = store.rates;
  const rateRows = Object.keys(CUR_NAMES).map(k =>
    '<label class="fld"><span>' + CUR_NAMES[k] + ' (' + k + ')</span><input type="number" min="0" step="0.01" inputmode="decimal" value="' + r[k] + '" data-rate="' + k + '"></label>').join('');
  return pg('حاسبة العملات للخامات المستوردة',
    '<p class="muted">حوّل أسعار الخامات المستوردة للجنيه واحسب تكلفتها النهائية بعد الجمارك والشحن. الأسعار تُدخل يدويًا - لا يوجد جلب تلقائي لسعر الصرف.</p>' +
    '<div class="card"><div class="card-h"><h3>أسعار الصرف (ج لكل وحدة)</h3><span class="chip">' + (r.updated ? 'آخر تحديث ' + esc(r.updated) : 'لم تُحدّث') + '</span></div>' +
    '<div class="two">' + rateRows + '</div>' +
    '<button type="button" class="btn ghost" data-q10="cursave">حفظ الأسعار</button>' +
    '<small class="note">حدّث الأسعار من مصدر موثوق قبل كل حساب مهم.</small></div>' +
    '<div class="card"><div class="card-h"><h3>تكلفة خامة مستوردة</h3></div>' +
    '<div class="two"><label class="fld"><span>سعر الوحدة بالعملة الأجنبية</span><input id="cu-price" type="number" min="0" inputmode="decimal" value="0"></label>' +
    '<label class="fld"><span>العملة</span><select id="cu-cur" class="sel">' + Object.keys(CUR_NAMES).map(k => '<option>' + k + '</option>').join('') + '</select></label></div>' +
    '<div class="two"><label class="fld"><span>جمارك ورسوم (%)</span><input id="cu-customs" type="number" min="0" inputmode="decimal" value="14"></label>' +
    '<label class="fld"><span>شحن ونقل (%)</span><input id="cu-ship" type="number" min="0" inputmode="decimal" value="10"></label></div>' +
    '<button type="button" class="btn primary" data-q10="cugo">احسب بالجنيه</button><div id="cu-out"></div></div>');
}
function curCalc() {
  const price = num($('#cu-price').value), cur = $('#cu-cur').value;
  const rate = num(store.rates[cur]);
  if (!price || !rate) { toast('أدخل السعر وحدّث سعر الصرف'); return; }
  const base = price * rate, cust = base * num($('#cu-customs').value) / 100, ship = base * num($('#cu-ship').value) / 100;
  $('#cu-out').innerHTML = '<div class="stats" style="margin-top:10px">' +
    '<div class="stat"><small>السعر بالجنيه</small><b>' + money(base) + '</b><em>' + price + ' ' + cur + ' × ' + rate + '</em></div>' +
    '<div class="stat"><small>جمارك ورسوم</small><b>' + money(cust) + '</b><em>' + num($('#cu-customs').value) + '%</em></div>' +
    '<div class="stat"><small>شحن ونقل</small><b>' + money(ship) + '</b><em>' + num($('#cu-ship').value) + '%</em></div>' +
    '<div class="stat"><small>التكلفة النهائية</small><b>' + money(base + cust + ship) + '</b><em>للوحدة واصلة</em></div></div>';
}

/* ---------- router hook ---------- */
function route10(h) {
  const app = $('#app');
  if (h === 'concrete') { app.innerHTML = viewConcrete(); return true; }
  if (h === 'boq') { app.innerHTML = viewBOQ(); return true; }
  if (h === 'currency') { app.innerHTML = viewCurrency(); return true; }
  return false;
}

/* ---------- actions ---------- */
document.addEventListener('click', e => {
  const n = e.target.closest && e.target.closest('[data-q10]');
  if (!n) return;
  const act = n.dataset.q10;
  s10();
  if (act === 'ccgo') concCalc();
  else if (act === 'mbgo') masonCalc();
  else if (act === 'bqshow') { const p = store.projects.find(x => x.id === $('#bq-proj').value); if (p) $('#bq-out').innerHTML = boqTable(p); }
  else if (act === 'bqxls') { const p = store.projects.find(x => x.id === $('#bq-proj').value); if (p) boqXLS(p); }
  else if (act === 'bqpdf') { const p = store.projects.find(x => x.id === $('#bq-proj').value); if (p) boqPDF(p); }
  else if (act === 'cursave') {
    document.querySelectorAll('[data-rate]').forEach(el => { store.rates[el.dataset.rate] = num(el.value); });
    store.rates.updated = today(); save(); route(); toast('حُفظت الأسعار');
  }
  else if (act === 'cugo') curCalc();
});
