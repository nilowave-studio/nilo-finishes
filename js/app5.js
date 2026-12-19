/* Nilo Finishes - part 5: quotes & money. Package comparison (economy/mid/luxury) from a
   project's own price ranges, purchase list grouped by supplier, actual vs estimated costs,
   contractor profit report, invoices with VAT, client-approval links and client signature. */
'use strict';

/* ---------- package comparison: same scope priced economy / mid / luxury ---------- */
function viewPackages() {
  storeInit();
  const projOpts = store.projects.map(p => '<option value="' + p.id + '">' + esc(p.name) + '</option>').join('');
  let body = '';
  const p = store.projects.find(x => x.id === (window.__pkSel || '')) || store.projects[0];
  if (p) {
    const tiers = [
      ['اقتصادي', t => t.min, 'بأقل الأسعار المسجلة لكل بند'],
      ['متوسط', t => (t.min + t.max) / 2, 'بمتوسط نطاق كل بند'],
      ['فاخر', t => t.max, 'بأعلى الأسعار المسجلة لكل بند']
    ];
    const rows = PHASES.map(ph => {
      const items = p.items.filter(e => e.phase === ph);
      if (!items.length) return '';
      const cells = tiers.map(t => {
        const v = items.reduce((s2, e) => s2 + t[1](entryTotals(e)), 0);
        return '<td class="num">' + money(Math.round(v)) + '</td>';
      }).join('');
      return '<tr><td>' + esc(ph) + '</td>' + cells + '</tr>';
    }).join('');
    const totals = tiers.map(t => Math.round(p.items.reduce((s2, e) => s2 + t[1](entryTotals(e)), 0)));
    const best = 0;
    body = '<div class="table-wrap"><table class="tbl"><thead><tr><th>المرحلة</th>' +
      tiers.map((t, i) => '<th class="num' + (i === best ? ' best' : '') + '">' + t[0] + '</th>').join('') + '</tr></thead><tbody>' + rows +
      '<tr class="trow-total"><td><b>الإجمالي</b></td>' + totals.map((v, i) => '<td class="num' + (i === best ? ' best' : '') + '"><b>' + money(v) + '</b></td>').join('') + '</tr></tbody></table></div>' +
      '<div class="cards">' + tiers.map((t, i) =>
        '<div class="card"><div class="card-h"><h3>باقة ' + t[0] + '</h3><b class="gold-t">' + money(totals[i]) + '</b></div><small class="muted">' + t[2] + '</small>' +
        '<div class="p2-bar" style="margin:6px 0">' + icon('bricks', 'ic tiny') + '<span>' + p.items.length + ' بند · ' + money(totals[i] - totals[0]) + ' فوق الاقتصادي</span></div></div>').join('') + '</div>';
  }
  return pg('مقارنة الباقات',
    '<p class="muted">نفس مشروعك بثلاث باقات: اقتصادي بأقل سعر مسجل لكل بند، متوسط بمنتصف النطاق، وفاخر بأعلى سعر - من أسعار مكتبتك الحية.</p>' +
    (store.projects.length ?
      '<div class="form"><label class="fld"><span>المشروع</span><select id="pk-proj" class="sel">' + projOpts + '</select></label></div>' + body
      : '<div class="empty">أنشئ مشروعًا أولًا من <a href="#/library">المكتبة</a> أو <a href="#/wizard">معالج الغرف</a>.</div>'));
}

/* ---------- purchase list grouped by category/supplier ---------- */
function viewPurchase(pid) {
  const p = store.projects.find(x => x.id === pid);
  if (!p) { location.hash = '#/projects'; return ''; }
  /* BUG-007: every item used to fall into "أخرى" because the lookup used the row key
     instead of the item id. Group by execution phase, as the printed version does, and
     show the supplier section on each line. */
  const groups = {};
  p.items.forEach((e, ix) => {
    const it = itemOf(e.itemId || e.key.split('@')[0]);
    const g = (PHASES.indexOf(e.phase) >= 0 ? e.phase : 'أخرى');
    (groups[g] = groups[g] || []).push({ e: e, ix: ix, cat: (it && CATS.find(c => c.id === it.cat) || {}).name || '' });
  });
  const boughtCount = p.items.filter(e => e.bought).length;
  const cards = Object.keys(groups).map(g => {
    const rows = groups[g].map(x => {
      const e = x.e, t = entryTotals(e);
      return '<li><label class="crow"><input type="checkbox" data-q5="pubuy:' + p.id + ':' + x.ix + '"' + (e.bought ? ' checked' : '') + '>' +
        '<div class="grow"' + (e.bought ? ' style="opacity:.55;text-decoration:line-through"' : '') + '><b>' + esc(e.name) + '</b><br><small>' + esc(e.qtyLabel) + (x.cat ? ' · ' + esc(x.cat) : '') + '</small></div><b>' + range(t.min, t.max) + '</b></label></li>';
    }).join('');
    const t = groups[g].reduce((s2, x) => { const tt = entryTotals(x.e); return { min: s2.min + tt.min, max: s2.max + tt.max }; }, { min: 0, max: 0 });
    return '<div class="card"><div class="card-h"><h3>' + esc(g) + '</h3><b class="gold-t">' + range(t.min, t.max) + '</b></div><ul class="list">' + rows + '</ul></div>';
  }).join('');
  const boughtStat = p.items.length ? '<div class="stats"><div class="stat"><small>تم شراؤه</small><b>' + boughtCount + '/' + p.items.length + '</b><em>علّم ما اشتريته ليبقى محفوظًا</em></div></div>' : '';
  return shell('<div class="page-h"><a class="btn ghost small" href="#/project/' + p.id + '">' + icon('back', 'ic tiny') + ' ' + esc(p.name) + '</a><h1>قائمة المشتريات</h1></div>' +
    '<p class="muted">بنود «' + esc(p.name) + '» مجمعة حسب مرحلة التنفيذ - مثل النسخة المطبوعة - ومع كل بند قسم المورّد الذي تشتريه منه.</p>' +
    boughtStat +
    '<div class="row wrap" style="margin-bottom:10px"><button type="button" class="btn ghost small" data-q5="puprint:' + p.id + '">' + icon('pdf', 'ic tiny') + ' طباعة / PDF</button>' +
    '<button type="button" class="btn ghost small" data-q5="puwa:' + p.id + '">نسخ نص واتساب</button></div>' +
    (cards || '<div class="empty">لا بنود بعد.</div>'), 'projects');
}

/* ---------- invoices with VAT + approval link + signature ---------- */
function q5Find(no) { return (store.quotes || []).find(q => q.no === no); }
function q5Snapshot(q) { return q && q.items ? q : null; }

function invoicePDF(q) {
  const c = ctInit();
  const vatRate = store.vatRate == null ? 14 : store.vatRate;
  const sub = (q.min + q.max) / 2;
  const vat = sub * vatRate / 100, tot = sub + vat;
  const logo = c.logo ? '<img src="' + c.logo + '" alt="" style="max-height:56px;max-width:140px;margin-inline-end:12px">' : '';
  const rows = (q.rows || []).map(r => '<tr><td>' + esc(r[0]) + '</td><td class="n">' + esc(r[1]) + '</td></tr>').join('') ||
    '<tr><td>' + esc(q.project) + ' (حسب المقايسة ' + esc(q.no) + ')</td><td class="n">' + money(Math.round(sub)) + '</td></tr>';
  const w = window.open('', '_blank');
  if (!w) { toast('اسمح بالنوافذ المنبثقة ثم أعد المحاولة'); return; }
  w.document.write('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>فاتورة ' + esc(q.no) + '</title>' +
    '<link rel="stylesheet" href="' + location.href.split('#')[0].replace(/[^/]*$/, '') + 'css/app.css"><style>body{background:#fff}.print-stage{background:#fff;padding:0}</style></head><body>' +
    '<div class="print-stage"><div class="paper">' +
    '<div class="p-head"><div class="p-id" style="display:flex;align-items:center">' + logo + '<div><b style="font-size:15pt">' + esc(c.name || 'شركة تشطيبات') + '</b><br><span style="color:#6b7488">' + esc(c.tagline) + '</span></div></div>' +
    '<div class="p-title"><h1>فاتورة</h1><div class="p-num">INV-' + esc(q.no) + '</div></div></div>' +
    '<div class="p-meta"><div>العميل: ' + esc(q.client || '—') + ' · المشروع: ' + esc(q.project) + '</div><div>التاريخ: ' + today() + ' · مرجع: ' + esc(q.no) + '</div></div>' +
    '<table class="p-tbl"><thead><tr><th>البيان</th><th class="n">القيمة</th></tr></thead><tbody>' + rows + '</tbody></table>' +
    '<div class="p-tot"><div class="g"><span>الإجمالي قبل الضريبة</span><b>' + money(Math.round(sub)) + '</b></div>' +
    '<div class="g"><span>ض.ق.م ' + vatRate + '%</span><b>' + money(Math.round(vat)) + '</b></div>' +
    '<div class="g"><span>الإجمالي المستحق</span><b>' + money(Math.round(tot)) + '</b></div></div>' +
    (q.sig ? '<div class="p-note"><b>توقيع العميل:</b><br><img src="' + q.sig + '" style="max-height:70px"></div>' : '') +
    '<div class="p-note">هذا نموذج فاتورة للطباعة وليس فاتورة أو إيصالًا إلكترونيًا بمنظومة مصلحة الضرائب المصرية؛ المعاملة الضريبية ونسبتها تختلف حسب طبيعة التعامل.</div>' +
    '<div class="p-foot">أُعدّ بواسطة Nilo Finishes · Nilowave Studio</div>' +
    '</div></div><script>window.onload=function(){setTimeout(function(){window.print()},300)}<' + '/script></body></html>');
  w.document.close();
}

function approvalLink(q) {
  const c = ctInit();
  const payload = btoa(unescape(encodeURIComponent(JSON.stringify({
    no: q.no, client: q.client, project: q.project, date: q.date, min: q.min, max: q.max,
    company: c.name, phone: c.phone, terms: q.terms || '', rows: q.rows || []
  }))));
  return location.origin + location.pathname + '#/quote-view/' + payload;
}

function viewQuoteView(payload) {
  let d;
  try { d = JSON.parse(decodeURIComponent(escape(atob(payload)))); } catch (e) { return pg('عرض سعر', '<div class="empty">الرابط غير صالح أو تالف.</div>'); }
  const rows = (d.rows || []).map(r => '<div class="kv"><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></div>').join('');
  const phone = (d.phone || '').replace(/[^0-9]/g, '').replace(/^0/, '20');
  const waTxt = encodeURIComponent('أوافق على عرض السعر رقم ' + d.no + ' من ' + (d.company || 'المقاول') + ' لمشروع «' + d.project + '» بقيمة ' + range(d.min, d.max) + '.');
  return pg('عرض سعر للاعتماد',
    '<div class="card"><div class="card-h"><h3>' + esc(d.company || 'عرض سعر') + '</h3><span class="chip">' + esc(d.no) + '</span></div>' +
    '<div class="kv"><span>المشروع</span><b>' + esc(d.project) + '</b></div>' +
    (d.client ? '<div class="kv"><span>العميل</span><b>' + esc(d.client) + '</b></div>' : '') +
    '<div class="kv"><span>التاريخ</span><b>' + esc(d.date) + '</b></div>' + rows +
    '<div class="kv" style="border-top:1px solid var(--line);padding-top:8px"><span>الإجمالي التقديري</span><b class="gold-t">' + range(d.min, d.max) + '</b></div>' +
    (d.terms ? '<p class="muted">' + esc(d.terms) + '</p>' : '') + '</div>' +
    '<div class="card"><div class="card-h"><h3>اعتماد العرض</h3></div>' +
    '<p class="muted">بالضغط على «أوافق» تجهّز رسالة اعتماد ترسلها للمقاول على واتساب - وهي سجلّ اعتمادك.</p>' +
    (phone ? '<a class="btn primary big" href="https://wa.me/' + phone + '?text=' + waTxt + '" target="_blank" rel="noopener">أوافق - أرسل الاعتماد واتساب</a>'
           : '<p class="muted">لا يوجد رقم واتساب للمقاول في العرض.</p>') + '</div>');
}

/* ---------- client signature pad ---------- */
function viewQuoteSign(no) {
  const q = q5Find(no);
  if (!q) { location.hash = '#/contractor'; return ''; }
  return pg('توقيع العميل',
    '<p class="muted">وقّع العميل بإصبعه على «' + esc(q.no) + '» - يُحفظ التوقيع على هذا الجهاز ويُطبع على الفاتورة.</p>' +
    '<div class="card"><div class="p2-wrap"><canvas id="q5-sig" style="width:100%;height:220px;background:#fff;border-radius:10px;touch-action:none"></canvas></div>' +
    '<div class="p2-bar" style="margin-top:10px"><button class="btn ghost sm" id="q5-sigclear">مسح</button><span class="grow"></span><button class="btn primary sm" id="q5-sigsave">حفظ التوقيع</button></div></div>' +
    (q.sig ? '<div class="card"><div class="card-h"><h3>التوقيع الحالي</h3></div><img src="' + q.sig + '" style="max-height:90px;background:#fff;border-radius:8px;padding:6px"></div>' : ''));
}
function initQuoteSign(no) {
  const cv = $('#q5-sig'), ctx = cv.getContext('2d');
  cv.width = cv.clientWidth; cv.height = 220;
  ctx.strokeStyle = '#0B1220'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
  let drawing = false;
  const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointerdown', e => { drawing = true; cv.setPointerCapture(e.pointerId); const p = pos(e); ctx.beginPath(); ctx.moveTo(p[0], p[1]); });
  cv.addEventListener('pointermove', e => { if (!drawing) return; const p = pos(e); ctx.lineTo(p[0], p[1]); ctx.stroke(); });
  cv.addEventListener('pointerup', () => { drawing = false; });
  $('#q5-sigclear').onclick = () => ctx.clearRect(0, 0, cv.width, cv.height);
  $('#q5-sigsave').onclick = () => {
    const q = q5Find(no); if (!q) return;
    q.sig = cv.toDataURL('image/png'); save(); toast('حُفظ توقيع العميل'); route();
  };
}

/* ---------- actual vs estimated on the project page ---------- */
function actualRows(p) {
  let est = 0, act = 0, has = false;
  p.items.forEach(e => {
    const t = entryTotals(e);
    est += (t.min + t.max) / 2;
    if (e.actual != null && e.actual !== '') { act += +e.actual || 0; has = true; }
  });
  return { est: Math.round(est), act: Math.round(act), has, diff: Math.round(act - est) };
}

/* ---------- contractor profit report ---------- */
function profitAcc() {
  const qs = (store.quotes || []).filter(q => q.items && q.items.length);
  if (!qs.length) return '';
  const rows = qs.map(q => {
    const cost = q.items.reduce((s2, e) => s2 + entryTotals(e).min, 0);
    const val = (q.min + q.max) / 2;
    const profit = val - cost;
    return '<tr><td>' + esc(q.no) + '<br><small>' + esc(q.project) + '</small></td><td class="num">' + money(Math.round(cost)) + '</td><td class="num">' + money(Math.round(val)) + '</td><td class="num" style="color:var(--gold)"><b>' + money(Math.round(profit)) + '</b></td></tr>';
  }).join('');
  const totP = qs.reduce((s2, q) => s2 + (q.min + q.max) / 2 - q.items.reduce((s3, e) => s3 + entryTotals(e).min, 0), 0);
  return acc('ct-profit', 'تقرير الربح المتوقع',
    '<div class="table-wrap"><table class="tbl"><thead><tr><th>المستند</th><th class="num">التكلفة (أقل تقدير)</th><th class="num">قيمة العرض</th><th class="num">الربح</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
    '<div class="kv" style="margin-top:8px"><span>إجمالي الربح المتوقع</span><b style="color:var(--gold)">' + money(Math.round(totP)) + '</b></div>' +
    '<small class="muted">الربح = متوسط قيمة العرض بهامشك ناقص أقل تقدير لتكلفة البنود من المكتبة. المصنعيات المسجلة داخل البنود مشمولة.</small>', false, qs.length || '');
}

/* ---------- q5 action dispatcher ---------- */
document.addEventListener('click', e => {
  const n = e.target.closest && e.target.closest('[data-q5]');
  if (!n) return;
  const a = n.dataset.q5.split(':'), act = a[0], id = a[1];
  if (act === 'pubuy') {
    const p = store.projects.find(x => x.id === id);
    if (p && p.items[+a[2]]) { p.items[+a[2]].bought = !p.items[+a[2]].bought; save(); $('#app').innerHTML = viewPurchase(id); }
  }
  else if (act === 'qinv') { const q = q5Find(id); if (q) invoicePDF(q); }
  else if (act === 'qappr') {
    const q = q5Find(id); if (!q) return;
    const link = approvalLink(q);
    const done = () => toast('نُسخ رابط الاعتماد');
    if (navigator.clipboard) navigator.clipboard.writeText(link).then(done, () => { prompt('انسخ الرابط:', link); });
    else prompt('انسخ الرابط:', link);
  }
  else if (act === 'qsign') { location.hash = '#/quote-sign/' + id; }
  else if (act === 'puprint') {
    const p = store.projects.find(x => x.id === id); if (!p) return;
    const t = projectTotals(p);
    const rows = PHASES.map(ph => p.items.filter(e => e.phase === ph)).filter(g => g.length).map(g =>
      '<tr><td colspan="2" style="background:#f0ead9;font-weight:700">' + esc(g[0].phase) + '</td></tr>' +
      g.map(e => '<tr><td>' + esc(e.name) + ' <small style="color:#6b7488">(' + esc(e.qtyLabel) + ')</small></td><td class="n">' + range(entryTotals(e).min, entryTotals(e).max) + '</td></tr>').join('')).join('');
    const w = window.open('', '_blank');
    if (!w) { toast('اسمح بالنوافذ المنبثقة ثم أعد المحاولة'); return; }
    w.document.write('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>قائمة مشتريات ' + esc(p.name) + '</title>' +
      '<link rel="stylesheet" href="' + location.href.split('#')[0].replace(/[^/]*$/, '') + 'css/app.css"><style>body{background:#fff}.print-stage{background:#fff;padding:0}</style></head><body>' +
      '<div class="print-stage"><div class="paper"><div class="p-title"><h1>قائمة مشتريات</h1><div class="p-num">' + esc(p.name) + ' · ' + today() + '</div></div>' +
      '<table class="p-tbl"><thead><tr><th>البند</th><th class="n">التقدير</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<div class="p-tot"><div class="g"><span>الإجمالي</span><b>' + range(t.min, t.max) + '</b></div></div>' +
      '<div class="p-foot">أُعدّ بواسطة Nilo Finishes · Nilowave Studio</div></div></div>' +
      '<script>window.onload=function(){setTimeout(function(){window.print()},300)}<' + '/script></body></html>');
    w.document.close();
  }
  else if (act === 'puwa') {
    const p = store.projects.find(x => x.id === id); if (!p) return;
    const lines = ['قائمة مشتريات «' + p.name + '» - ' + today()];
    PHASES.forEach(ph => {
      const g = p.items.filter(e => e.phase === ph);
      if (!g.length) return;
      lines.push('', '◾ ' + ph);
      g.forEach(e => lines.push('• ' + e.name + ' (' + e.qtyLabel + '): ' + range(entryTotals(e).min, entryTotals(e).max)));
    });
    const t = projectTotals(p);
    lines.push('', 'الإجمالي: ' + range(t.min, t.max));
    const txt = lines.join('\n');
    const done = () => toast('نُسخ نص القائمة');
    if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done, () => { prompt('انسخ النص:', txt); });
    else prompt('انسخ النص:', txt);
  }
});

/* actual-cost inputs on the project page (delegated) */
document.addEventListener('change', e => {
  const n = e.target.closest && e.target.closest('[data-actcost]');
  if (!n) return;
  const pid = location.hash.replace(/^#\/?/, '').slice(8);
  const p = store.projects.find(x => x.id === pid);
  if (!p) return;
  const en = p.items.find(x => x.key === n.dataset.actcost);
  if (!en) return;
  en.actual = n.value === '' ? null : num(n.value);
  save();
  const box = $('#act-summary');
  if (box) {
    const r = actualRows(p);
    box.innerHTML = actualSummaryHtml(r);
  }
  toast('سُجلت التكلفة الفعلية');
});
function actualSummaryHtml(r) {
  if (!r.has) return '<p class="muted">سجّل ما دفعته فعلًا لأي بند لترى الفرق هنا.</p>';
  const cls = r.diff > 0 ? 'var(--out)' : 'var(--in)';
  return '<div class="kv"><span>التقديري (متوسط)</span><b>' + money(r.est) + '</b></div>' +
    '<div class="kv"><span>الفعلي حتى الآن</span><b>' + money(r.act) + '</b></div>' +
    '<div class="kv"><span>الفرق</span><b style="color:' + cls + '">' + (r.diff > 0 ? '+' : '') + money(r.diff) + (r.diff > 0 ? ' فوق التقدير' : ' تحت التقدير') + '</b></div>';
}
