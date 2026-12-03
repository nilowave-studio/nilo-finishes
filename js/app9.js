/* Nilo Finishes - part 9 (v1.11.0): suppliers directory with personal
   ratings, supplier price comparison with change alerts, Excel export.
   Everything runs on the device. Nothing is uploaded. */
'use strict';

Object.assign(IC, {
  truck: '<path d="M1 7h12v9H1zM13 10h5l3 3v3h-8z"/><circle cx="6" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/>',
  xls: '<path d="M5 3h9l4 4v14H5z"/><path d="M14 3v4h4M8 13l8 6M16 13l-8 6"/>',
  cmp: '<path d="M4 6h13M13 2l4 4-4 4M20 18H7M11 14l-4 4 4 4"/>'
});

function s9() {
  storeInit();
  if (!Array.isArray(store.suppliers)) store.suppliers = [];
  if (!Array.isArray(store.priceLog)) store.priceLog = [];
  return store;
}

/* ---------- Excel export (SpreadsheetML .xls, opens in Excel/Sheets) ---------- */
function xlsEsc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function buildXLS(sheetName, headers, rows) {
  const cell = v => {
    const n = typeof v === 'number' && isFinite(v);
    return '<Cell' + (n ? '><Data ss:Type="Number">' + v : '><Data ss:Type="String">' + xlsEsc(v)) + '</Data></Cell>';
  };
  const row = r => '<Row>' + r.map(cell).join('') + '</Row>';
  const xml = '<?xml version="1.0" encoding="UTF-8"?><?mso-application progid="Excel.Sheet"?>' +
    '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">' +
    '<Styles><Style ss:ID="h"><Font ss:Bold="1"/><Interior ss:Color="#C9A24B" ss:Pattern="Solid"/></Style></Styles>' +
    '<Worksheet ss:Name="' + xlsEsc(sheetName) + '" ss:RightToLeft="1"><Table>' +
    '<Row ss:StyleID="h">' + headers.map(h => '<Cell><Data ss:Type="String">' + xlsEsc(h) + '</Data></Cell>').join('') + '</Row>' +
    rows.map(row).join('') + '</Table></Worksheet></Workbook>';
  return '﻿' + xml;
}
function xlsDownload(filename, sheetName, headers, rows) {
  const blob = new Blob([buildXLS(sheetName, headers, rows)], { type: 'application/vnd.ms-excel;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename + '.xls';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast('نُزّل ملف Excel');
}

/* ---------- suppliers directory with personal ratings ---------- */
const SUP_CATS = ['أرضيات', 'دهانات', 'سباكة', 'كهرباء', 'نجارة وألوميتال', 'أدوات صحية', 'محارة وأسمنت', 'جبس وأسقف', 'عام'];
function starRow(id, cur) {
  let s = '<span class="stars" role="group" aria-label="تقييمك">';
  for (let i = 1; i <= 5; i++) s += '<button type="button" class="star' + (i <= cur ? ' on' : '') + '" data-q9="srate:' + id + ':' + i + '" aria-label="' + i + ' نجوم">★</button>';
  return s + '</span>';
}
function viewSuppliers() {
  s9();
  const rows = store.suppliers.map((sp, ix) => {
    const tel = (sp.phone || '').replace(/[^\d+]/g, '');
    const wa = tel ? 'https://wa.me/' + tel.replace(/^0/, '20').replace(/^\+/, '') : '';
    return '<li><div class="grow"><b>' + esc(sp.name) + '</b> <span class="chip">' + esc(sp.cat) + '</span><br>' +
      '<small>' + (sp.phone ? esc(sp.phone) : 'بلا هاتف') + (sp.gov ? ' · ' + esc(sp.gov) : '') + (sp.note ? ' · ' + esc(sp.note) : '') + '</small><br>' +
      starRow(sp.id, sp.rating || 0) + '</div>' +
      (tel ? '<a class="icon-btn" href="tel:' + esc(tel) + '" aria-label="اتصال">' + icon('phone') + '</a>' : '') +
      (wa ? '<a class="icon-btn" href="' + wa + '" target="_blank" rel="noopener" aria-label="واتساب">' + icon('chat') + '</a>' : '') +
      '<button type="button" class="icon-btn" data-q9="sdel:' + ix + '">' + icon('trash') + '</button></li>';
  }).join('');
  const count = store.suppliers.length;
  return pg('موردون وتقييماتهم',
    '<p class="muted">دليلك الشخصي للمخازن والموردين الذين تتعامل معهم: هواتفهم وتقييمك لكل واحد بعد كل تعامل. يبقى على جهازك.</p>' +
    '<div class="card"><div class="card-h"><h3>أضف موردًا</h3></div>' +
    '<div class="two"><label class="fld"><span>الاسم</span><input id="sp-name" placeholder="مثال: مخزن البركة"></label>' +
    '<label class="fld"><span>الهاتف</span><input id="sp-phone" inputmode="tel" placeholder="01xxxxxxxxx"></label></div>' +
    '<div class="two"><label class="fld"><span>التخصص</span><select id="sp-cat" class="sel">' + SUP_CATS.map(c => '<option>' + c + '</option>').join('') + '</select></label>' +
    '<label class="fld"><span>المدينة (اختياري)</span><input id="sp-gov" placeholder="مثال: شبرا"></label></div>' +
    '<label class="fld"><span>ملاحظة (اختياري)</span><input id="sp-note" maxlength="100" placeholder="مثال: يقبل التقسيط، توصيل مجاني"></label>' +
    '<button type="button" class="btn primary" data-q9="sadd">' + icon('plus', 'ic tiny') + ' أضف المورد</button></div>' +
    (count ? '<div class="card"><div class="card-h"><h3>موردوك</h3><span class="chip">' + count + '</span></div><ul class="list">' + rows + '</ul>' +
      '<div style="margin-top:10px"><button type="button" class="btn ghost" data-q9="sexp">' + icon('xls', 'ic tiny') + ' تصدير القائمة Excel</button></div></div>'
      : '<div class="empty">لا موردون بعد. أضف أول مخزن تتعامل معه.</div>'));
}

/* ---------- supplier price comparison + change alerts ---------- */
function priceChangeChip(itemId, place, cur) {
  const prev = store.priceLog.filter(l => l.itemId === itemId && (l.place || '') === place && l.price !== cur.price && l.date <= cur.date && l.id !== cur.id)
    .sort((a, b) => a.date < b.date ? 1 : -1)[0];
  if (!prev) return '';
  const pct = Math.round((cur.price - prev.price) / prev.price * 100);
  if (pct === 0) return '<span class="chip">بلا تغيير</span>';
  return pct > 0 ? '<span class="chip warn-chip">▲ ارتفع ' + pct + '%</span>' : '<span class="chip st-active">▼ انخفض ' + Math.abs(pct) + '%</span>';
}
function viewPriceCmp() {
  s9();
  const byItem = {};
  store.priceLog.forEach(l => {
    const k = l.itemId || l.itemName;
    (byItem[k] = byItem[k] || []).push(l);
  });
  const cards = Object.keys(byItem).map(k => {
    const logs = byItem[k];
    const latest = {};
    logs.forEach(l => { const pl = l.place || 'بدون مكان'; if (!latest[pl] || l.date >= latest[pl].date) latest[pl] = l; });
    const entries = Object.keys(latest).map(pl => latest[pl]).sort((a, b) => a.price - b.price);
    const min = entries.length ? entries[0].price : 0;
    const name = logs[0].itemName || (itemOf(logs[0].itemId) || {}).name || 'خامة';
    const unit = logs[0].unit || '';
    const lib = itemOf(logs[0].itemId);
    const libChip = l => {
      if (!lib || !lib.min) return '';
      if (l.price < lib.min) return '<span class="chip st-active">أقل من المكتبة ' + Math.round((lib.min - l.price) / lib.min * 100) + '%</span>';
      if (l.price > lib.max) return '<span class="chip warn-chip">أعلى من المكتبة ' + Math.round((l.price - lib.max) / lib.max * 100) + '%</span>';
      return '<span class="chip">داخل نطاق المكتبة</span>';
    };
    const rows = entries.map(l =>
      '<tr><td>' + esc(l.place || 'بدون مكان') + '</td><td class="num"><b>' + money(l.price) + '</b> <small>/ ' + esc(unit) + '</small></td>' +
      '<td>' + esc(l.date) + '</td><td>' + (l.price === min && entries.length > 1 ? '<span class="chip st-active">أقل سعر</span>' : '') + priceChangeChip(l.itemId, l.place || '', l) + libChip(l) + '</td></tr>').join('');
    return '<div class="card"><div class="card-h"><h3>' + esc(name) + '</h3><span class="chip">' + entries.length + ' مصدر</span></div>' +
      (lib && lib.min ? '<p class="muted" style="margin:0 4px 8px">نطاق المكتبة: ' + range(lib.min, lib.max) + ' / ' + esc(lib.unit || unit) + '</p>' : '') +
      '<div class="table-wrap" style="border:0"><table class="tbl"><thead><tr><th>المكان</th><th class="num">آخر سعر</th><th>التاريخ</th><th>المقارنة</th></tr></thead><tbody>' + rows + '</tbody></table></div></div>';
  }).join('');
  return pg('مقارنة أسعار الموردين',
    '<p class="muted">نفس الخامة عند كل مورد سجّلت سعره في <a href="#/pricelog">سجل الأسعار</a>، مرتبة من الأرخص، مع تنبيه عند ارتفاع أو انخفاض السعر عن آخر مرة.</p>' +
    (cards || '<div class="empty">لا أسعار مسجلة بعد. سجّل أسعار نفس الخامة من أكثر من مخزن في <a href="#/pricelog">سجل الأسعار الميداني</a> وستظهر المقارنة هنا.</div>'));
}

/* ---------- Excel export hub ---------- */
function viewExport() {
  s9();
  const projs = store.projects.map(p => '<option value="' + p.id + '">' + esc(p.name) + '</option>').join('');
  return pg('تصدير Excel',
    '<p class="muted">صدّر جداولك ملف Excel حقيقي (.xls) يفتح في Excel وGoogle Sheets: عرض سعر مشروع، سجل الأسعار الميداني، أو قائمة مورديك.</p>' +
    '<div class="card"><div class="card-h"><h3>عرض سعر مشروع</h3></div>' +
    (projs ? '<label class="fld"><span>المشروع</span><select id="ex-proj" class="sel">' + projs + '</select></label>' +
      '<button type="button" class="btn primary" data-q9="exproj">' + icon('xls', 'ic tiny') + ' تصدير عرض السعر Excel</button>'
      : '<div class="empty">لا مشاريع بعد. أنشئ مشروعًا من <a href="#/wizard">معالج الغرفة بغرفة</a>.</div>') + '</div>' +
    '<div class="card"><div class="card-h"><h3>جداول أخرى</h3></div><div class="row wrap">' +
    '<button type="button" class="btn ghost" data-q9="exlog"' + (store.priceLog.length ? '' : ' disabled') + '>' + icon('xls', 'ic tiny') + ' سجل الأسعار (' + store.priceLog.length + ')</button>' +
    '<button type="button" class="btn ghost" data-q9="exsup"' + (store.suppliers.length ? '' : ' disabled') + '>' + icon('xls', 'ic tiny') + ' الموردون (' + store.suppliers.length + ')</button>' +
    '</div></div>' +
    '<div class="card"><small class="note">الملف بتنسيق Excel 2003 XML - يفتح مباشرة في Excel وSheets وLibreOffice، وقد يعرض Excel تنبيه صيغة عند أول فتح (آمن، اختر "نعم").</small></div>');
}
function exportProjectXLS(pid) {
  const p = store.projects.find(x => x.id === pid);
  if (!p) { toast('اختر مشروعًا'); return; }
  const rows = p.items.map(e => {
    const i = itemOf(e.itemId) || {};
    return [e.name || i.name || '', i.unit || e.unit || '', e.qty || 0, i.min || 0, i.max || 0, Math.round((e.qty || 0) * (i.min || 0)), Math.round((e.qty || 0) * (i.max || 0))];
  });
  rows.push([]);
  rows.push(['الإجمالي التقديري', '', '', '', '', p.items.reduce((s, e) => { const i = itemOf(e.itemId) || {}; return s + (e.qty || 0) * (i.min || 0); }, 0), p.items.reduce((s, e) => { const i = itemOf(e.itemId) || {}; return s + (e.qty || 0) * (i.max || 0); }, 0)]);
  xlsDownload('عرض-سعر-' + (p.name || 'مشروع'), 'عرض السعر', ['البند', 'الوحدة', 'الكمية', 'سعر وحدة من', 'سعر وحدة إلى', 'إجمالي من', 'إجمالي إلى'], rows);
}

/* ---------- router hook ---------- */
function route9(h) {
  const app = $('#app');
  if (h === 'suppliers') { app.innerHTML = viewSuppliers(); return true; }
  if (h === 'pricecmp') { app.innerHTML = viewPriceCmp(); return true; }
  if (h === 'export') { app.innerHTML = viewExport(); return true; }
  return false;
}

/* ---------- actions ---------- */
document.addEventListener('click', e => {
  const n = e.target.closest && e.target.closest('[data-q9]');
  if (!n) return;
  const parts = n.dataset.q9.split(':'), act = parts[0];
  s9();
  if (act === 'sadd') {
    const nm = ($('#sp-name') || {}).value.trim();
    if (!nm) { toast('اكتب اسم المورد'); return; }
    store.suppliers.push({ id: uid(), name: nm, phone: ($('#sp-phone') || {}).value.trim(), cat: $('#sp-cat').value, gov: ($('#sp-gov') || {}).value.trim(), note: ($('#sp-note') || {}).value.trim(), rating: 0, added: today() });
    save(); route(); toast('أُضيف المورد - قيّمه بعد أول تعامل');
  } else if (act === 'sdel') { store.suppliers.splice(+parts[1], 1); save(); route(); toast('تم الحذف');
  } else if (act === 'srate') {
    const sp = store.suppliers.find(x => x.id === parts[1]);
    if (sp) { sp.rating = +parts[2]; save(); route(); toast('سُجل تقييمك: ' + parts[2] + ' من 5'); }
  } else if (act === 'sexp' || act === 'exsup') {
    if (!store.suppliers.length) { toast('لا موردون بعد'); return; }
    xlsDownload('موردون', 'الموردون', ['الاسم', 'الهاتف', 'التخصص', 'المدينة', 'تقييمي (من 5)', 'ملاحظة', 'أُضيف'],
      store.suppliers.map(sp => [sp.name, sp.phone || '', sp.cat, sp.gov || '', sp.rating || 0, sp.note || '', sp.added || '']));
  } else if (act === 'exproj') exportProjectXLS($('#ex-proj').value);
  else if (act === 'exlog') {
    if (!store.priceLog.length) { toast('لا أسعار مسجلة بعد'); return; }
    xlsDownload('سجل-الأسعار', 'سجل الأسعار', ['الخامة', 'السعر (ج)', 'الوحدة', 'المكان', 'التاريخ'],
      store.priceLog.map(l => [l.itemName || '', l.price, l.unit || '', l.place || '', l.date]));
  }
});
