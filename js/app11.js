/* Nilo Finishes - part 11 (v1.13.0): project handover with warranty
   tracking per phase, client rating and end-of-project closeout PDF.
   Everything runs on the device. Nothing is uploaded. */
'use strict';

Object.assign(IC, {
  shield2: '<path d="M12 2l8 3v6c0 5-3.5 8.5-8 11-4.5-2.5-8-6-8-11V5z"/><path d="M9 12l2 2 4-4" fill="none"/>',
  flag: '<path d="M5 3v18M5 4h13l-3 4 3 4H5"/>'
});

function s11() {
  storeInit();
  return store;
}

/* warranty months per phase (workmanship), common Egyptian market practice */
const WARR_MONTHS = {
  'التأسيس والمحارة': 12, 'العزل': 60, 'الأرضيات': 24, 'الحوائط والدهانات': 12,
  'الأسقف': 12, 'الألوميتال والأبواب': 12, 'الصحي': 24, 'الكهرباء والإضاءة': 24,
  'المطبخ': 12, 'أخرى': 12
};
function warrStatus(start, months) {
  const end = new Date(start); end.setMonth(end.getMonth() + months);
  const left = Math.ceil((end - new Date()) / 86400000 / 30);
  if (left <= 0) return { chip: '<span class="chip s-overdue">انتهى</span>', end: end.toISOString().slice(0, 10) };
  if (left <= 2) return { chip: '<span class="chip s-partial">شارف على الانتهاء · ' + left + ' شهر</span>', end: end.toISOString().slice(0, 10) };
  return { chip: '<span class="chip st-active">ساري · يتبقى ' + left + ' شهر</span>', end: end.toISOString().slice(0, 10) };
}

/* ---------- handover + warranty tracking ---------- */
function viewHandover() {
  s11();
  const projs = store.projects.map(p => '<option value="' + p.id + '"' + (store._hoProj === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>').join('');
  if (!projs) return pg('التسليم والضمانات', '<div class="empty">لا مشاريع بعد. أنشئ مشروعًا من <a href="#/wizard">معالج الغرفة بغرفة</a>.</div>');
  const p = store.projects.find(x => x.id === (store._hoProj || store.projects[0].id));
  ensureP6(p);
  let body = '';
  if (p.handover) {
    const phases = [...new Set(p.items.map(e => e.phase || 'أخرى'))];
    body += '<div class="card"><div class="card-h"><h3>ضمانات الصنعة من التسليم (' + esc(p.handover) + ')</h3></div><ul class="list">' +
      phases.map(ph => {
        const m = WARR_MONTHS[ph] || 12, st = warrStatus(p.handover, m);
        return '<li><div class="grow"><b>' + esc(ph) + '</b><br><small>' + m + ' شهرًا - حتى ' + st.end + '</small></div>' + st.chip + '</li>';
      }).join('') + '</ul>' +
      '<small class="note">مدد استرشادية لضمان الصنعة؛ المدة التعاقدية هي ما ينص عليه عقدك.</small></div>';
    if (!Array.isArray(p.maintLog)) p.maintLog = [];
    body += '<div class="card"><div class="card-h"><h3>سجل صيانة المشروع</h3><span class="chip">' + p.maintLog.length + '</span></div>' +
      '<div class="two"><label class="fld"><span>العمل</span><input id="ho-maint" placeholder="مثال: إعادة سيليكون الحمام"></label>' +
      '<label class="fld"><span>التاريخ</span><input type="date" id="ho-mdate" value="' + today() + '"></label></div>' +
      '<button type="button" class="btn ghost" data-q11="madd">سجّل الصيانة</button>' +
      (p.maintLog.length ? '<ul class="list">' + p.maintLog.slice().reverse().map((m, ix) =>
        '<li><div class="grow"><b>' + esc(m.job) + '</b><br><small>' + esc(m.date) + '</small></div>' +
        '<button type="button" class="icon-btn" data-q11="mdel:' + (p.maintLog.length - 1 - ix) + '">' + icon('trash') + '</button></li>').join('') + '</ul>' : '') + '</div>';
  } else {
    body = '<div class="empty">لم يُسجّل تسليم هذا المشروع بعد. سجّل تاريخ التسليم لتبدأ عدّادات الضمان.</div>';
  }
  return pg('التسليم والضمانات',
    '<p class="muted">سجّل تاريخ تسليم كل مشروع وتابع ضمانات الصنعة لكل مرحلة وسجل الصيانة بعد التسليم - مرتبط بمشاريعك، بخلاف سجل البيت العام.</p>' +
    '<div class="card"><div class="two"><label class="fld"><span>المشروع</span><select id="ho-proj" class="sel" data-q11change="projsel">' + projs + '</select></label>' +
    '<label class="fld"><span>تاريخ التسليم الابتدائي</span><input type="date" id="ho-date" value="' + (p.handover || today()) + '"></label></div>' +
    '<button type="button" class="btn primary" data-q11="hosave">' + (p.handover ? 'تحديث تاريخ التسليم' : 'تسجيل التسليم') + '</button></div>' + body);
}

/* ---------- client rating + end-of-project closeout PDF ---------- */
function coStars(cur) {
  let s = '<span class="stars" role="group" aria-label="تقييم العميل">';
  for (let i = 1; i <= 5; i++) s += '<button type="button" class="star' + (i <= cur ? ' on' : '') + '" data-q11="corate:' + i + '" aria-label="' + i + ' نجوم">★</button>';
  return s + '</span>';
}
function viewCloseout() {
  s11();
  const projs = store.projects.map(p => '<option value="' + p.id + '"' + (store._coProj === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>').join('');
  if (!projs) return pg('تقييم العميل وتقرير النهاية', '<div class="empty">لا مشاريع بعد. أنشئ مشروعًا من <a href="#/wizard">معالج الغرفة بغرفة</a>.</div>');
  const p = store.projects.find(x => x.id === (store._coProj || store.projects[0].id));
  ensureP6(p);
  const r = p.clientRating || {};
  return pg('تقييم العميل وتقرير النهاية',
    '<p class="muted">وثّق تقييم عميلك بعد التسليم وأصدر تقرير نهاية مشروع PDF يجمع الكميات والدفعات والضمان والتقييم - يصلح ملحقًا لملف المشروع.</p>' +
    '<div class="card"><label class="fld"><span>المشروع</span><select id="co-proj" class="sel" data-q11change="projsel2">' + projs + '</select></label></div>' +
    '<div class="card"><div class="card-h"><h3>تقييم العميل</h3>' + (r.date ? '<span class="chip">سُجل ' + esc(r.date) + '</span>' : '') + '</div>' +
    '<div style="margin-bottom:8px">' + coStars(r.stars || 0) + '</div>' +
    '<label class="fld"><span>كلمة العميل (اختياري)</span><textarea id="co-note" class="input" rows="2" maxlength="300" placeholder="مثال: شغل نظيف والتزام بالمواعيد">' + esc(r.note || '') + '</textarea></label>' +
    '<button type="button" class="btn primary" data-q11="cosave">حفظ التقييم</button></div>' +
    '<div class="card"><div class="card-h"><h3>تقرير نهاية المشروع</h3></div>' +
    '<button type="button" class="btn primary big" data-q11="copdf">' + icon('pdf', 'ic tiny') + ' إصدار التقرير PDF</button>' +
    '<small class="note">تقرير داخلي توثيقي وليس محضر استلام قانونيًا - وقّعه مع عميلك إن أردت اعتماده.</small></div>');
}
function closeoutPDF() {
  const p = store.projects.find(x => x.id === $('#co-proj').value);
  if (!p) { toast('اختر مشروعًا'); return; }
  ensureP6(p);
  const c = ctInit(), t = projectTotals(p);
  const r = p.clientRating || {};
  const paid = p.payments.filter(y => y.paid).reduce((s, y) => s + y.amount, 0);
  const total = p.payments.reduce((s, y) => s + y.amount, 0);
  const stages = p.stages.length ? p.stages.filter(s2 => s2.done).length + ' من ' + p.stages.length + ' مرحلة مكتملة' : '—';
  const starsTxt = r.stars ? '★'.repeat(r.stars) + '☆'.repeat(5 - r.stars) + ' (' + r.stars + '/5)' : 'لم يُسجل';
  const warrRows = [...new Set(p.items.map(e2 => e2.phase || 'أخرى'))].map(ph => {
    const m = WARR_MONTHS[ph] || 12;
    return '<tr><td>' + esc(ph) + '</td><td>' + m + ' شهرًا' + (p.handover ? ' - حتى ' + warrStatus(p.handover, m).end : '') + '</td></tr>';
  }).join('');
  const w = window.open('', '_blank');
  if (!w) { toast('اسمح بالنوافذ المنبثقة ثم أعد المحاولة'); return; }
  w.document.write('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>تقرير نهاية مشروع - ' + esc(p.name) + '</title>' +
    '<link rel="stylesheet" href="' + location.href.split('#')[0].replace(/[^/]*$/, '') + 'css/app.css"><style>body{background:#fff}.print-stage{background:#fff;padding:0}</style></head><body>' +
    '<div class="print-stage"><div class="paper">' +
    '<div class="p-head"><div class="p-id"><div><b style="font-size:15pt">' + esc(c.name || 'Nilo Finishes') + '</b><br><span style="color:#6b7488">' + esc(c.tagline || '') + '</span>' +
    ((c.phone || c.address) ? '<br><span style="color:#6b7488;font-size:9pt">' + [c.phone, c.address].filter(Boolean).map(esc).join(' · ') + '</span>' : '') + '</div></div>' +
    '<div class="p-title"><h1>تقرير نهاية مشروع</h1><div class="p-num">' + today() + '</div></div></div>' +
    '<div class="p-meta"><div>المشروع: ' + esc(p.name) + '</div><div>العميل: ' + esc(p.client || '—') + '</div>' +
    '<div>التسليم الابتدائي: ' + esc(p.handover || 'لم يُسجل') + '</div><div>المراحل: ' + esc(stages) + '</div></div>' +
    '<div class="p-note"><b>القيمة التقديرية:</b> ' + range(t.min, t.max) + ' بأسعار المكتبة المنشورة.</div>' +
    '<div class="p-note"><b>الدفعات:</b> تحصّل ' + money(paid) + (total ? ' من إجمالي مجدول ' + money(total) : '') + '.</div>' +
    (warrRows ? '<div class="p-note"><b>ضمانات الصنعة:</b><table class="p-tbl"><thead><tr><th>المرحلة</th><th>الضمان</th></tr></thead><tbody>' + warrRows + '</tbody></table></div>' : '') +
    (p.photos && p.photos.length ? '<div class="p-note"><b>صور التوثيق (' + p.photos.length + '):</b><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:8px">' + p.photos.slice(0, 12).map(x => '<figure style="margin:0"><img src="' + x.img + '" style="width:100%;border:1px solid #ddd;border-radius:6px"><figcaption style="font-size:8pt;color:#555">' + esc(x.caption || '') + ' · ' + esc(x.date || '') + '</figcaption></figure>').join('') + '</div>' + (p.photos.length > 12 ? '<small>+ ' + (p.photos.length - 12) + ' صورة أخرى في سجل التطبيق.</small>' : '') + '</div>' : '') +
    '<div class="p-note"><b>تقييم العميل:</b> ' + esc(starsTxt) + (r.note ? '<br>«' + esc(r.note) + '»' : '') + '</div>' +
    '<div class="p-note" style="display:flex;justify-content:space-between;margin-top:28px"><span>توقيع المقاول<br><br>...............</span><span>توقيع العميل<br><br>...............</span></div>' +
    '<div class="p-note">تقرير توثيقي أُعدّ بواسطة Nilo Finishes وليس محضر استلام قانونيًا ما لم يوقّعه الطرفان.</div>' +
    '<div class="p-foot">Nilo Finishes · Nilowave Studio</div>' +
    '</div></div><script>window.onload=function(){setTimeout(function(){window.print()},300)}<' + '/script></body></html>');
  w.document.close();
  toast('أُصدر التقرير');
}

/* ---------- router hook ---------- */
function route11(h) {
  const app = $('#app');
  if (h === 'handover') { app.innerHTML = viewHandover(); return true; }
  if (h === 'closeout') { app.innerHTML = viewCloseout(); return true; }
  return false;
}

/* ---------- actions ---------- */
document.addEventListener('click', e => {
  const n = e.target.closest && e.target.closest('[data-q11]');
  if (!n) return;
  const parts = n.dataset.q11.split(':'), act = parts[0];
  s11();
  if (act === 'hosave') {
    const p = store.projects.find(x => x.id === $('#ho-proj').value);
    if (!p) return;
    ensureP6(p);
    p.handover = $('#ho-date').value || today();
    if (p.status === 'active') p.status = 'handed';
    save(); route(); toast('سُجل التسليم - بدأت عدّادات الضمان');
  } else if (act === 'madd') {
    const p = store.projects.find(x => x.id === $('#ho-proj').value);
    const job = ($('#ho-maint') || {}).value.trim();
    if (!p || !job) { toast('اكتب عمل الصيانة'); return; }
    if (!Array.isArray(p.maintLog)) p.maintLog = [];
    p.maintLog.push({ job, date: $('#ho-mdate').value || today() });
    save(); route(); toast('سُجلت الصيانة');
  } else if (act === 'mdel') {
    const p = store.projects.find(x => x.id === $('#ho-proj').value);
    if (p && p.maintLog) { p.maintLog.splice(+parts[1], 1); save(); route(); }
  } else if (act === 'cosave') {
    const p = store.projects.find(x => x.id === $('#co-proj').value);
    if (!p) return;
    ensureP6(p);
    if (!p.clientRating) p.clientRating = {};
    p.clientRating.note = ($('#co-note') || {}).value.trim();
    p.clientRating.date = today();
    if (!p.clientRating.stars) { toast('اختر عدد النجوم أولًا'); save(); route(); return; }
    save(); route(); toast('حُفظ تقييم العميل');
  } else if (act === 'copdf') closeoutPDF();
  else if (act === 'corate') {
    const p = store.projects.find(x => x.id === $('#co-proj').value);
    if (!p) return;
    ensureP6(p);
    if (!p.clientRating) p.clientRating = {};
    p.clientRating.stars = +parts[1];
    save(); route();
  }
});
document.addEventListener('change', e => {
  const sel = e.target.closest && e.target.closest('[data-q11change]');
  if (!sel) return;
  storeInit();
  if (sel.dataset.q11change === 'projsel') store._hoProj = sel.value;
  if (sel.dataset.q11change === 'projsel2') store._coProj = sel.value;
  save(); route();
});
