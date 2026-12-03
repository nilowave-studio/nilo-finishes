/* Nilo Finishes - part 13 (v1.15.0): site ops 2 - Gantt timeline,
   payment-due reminders across projects, site daily log, daily
   expenses + worker petty cash, defect tracking with photos.
   Everything runs on the device. Nothing is uploaded. */
'use strict';

Object.assign(IC, {
  gantt: '<path d="M3 5h18M3 12h18M3 19h18M6 3v4M12 10v4M9 17v4" fill="none"/>',
  bell2: '<path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6M10 20a2 2 0 0 0 4 0" fill="none"/>',
  wallet: '<path d="M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 7V6a2 2 0 0 1 2-2h12"/><circle cx="16.5" cy="14" r="1.2"/>',
  bug: '<circle cx="12" cy="13" r="6"/><path d="M12 7V4M6 13H3M21 13h-3M7.5 8.5L5 6M16.5 8.5L19 6M7.5 17.5L5 20M16.5 17.5l2.5 2.5" fill="none"/>',
  logbook: '<path d="M5 3h14v18H5zM9 7h6M9 11h6M9 15h3"/>'
});

function s13() {
  storeInit();
  return store;
}
function ensureP13(p) {
  ensureP6(p);
  if (!Array.isArray(p.dayLog)) p.dayLog = [];
  if (!Array.isArray(p.expenses)) p.expenses = [];
  if (!Array.isArray(p.custody)) p.custody = [];
  if (!Array.isArray(p.issues)) p.issues = [];
  return p;
}
function projOpts(selId) {
  return store.projects.map(p => '<option value="' + p.id + '"' + (selId === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>').join('');
}

/* ---------- 1. Gantt timeline ---------- */
function viewGantt() {
  s13();
  if (!store.projects.length) return pg('الجدول الزمني للمشروع', '<div class="empty">لا مشاريع بعد. أنشئ مشروعًا من <a href="#/wizard">معالج الغرفة بغرفة</a>.</div>');
  const p = store.projects.find(x => x.id === (store._gProj || store.projects[0].id));
  ensureP13(p);
  var GANTT_WEEKS = [1, 3, 2, 3, 2, 2, 1];
  if (!p.stages.length) p.stages = DEFAULT_STAGES.map((n, i) => ({ name: n, weeks: GANTT_WEEKS[i] || 2, done: false }));
  const totalWeeks = p.stages.reduce((s, x) => s + (num(x.weeks) || 2), 0);
  const start = p.startDate || today();
  let cum = 0;
  const rows = p.stages.map(s2 => {
    const w = num(s2.weeks) || 2;
    const from = new Date(start); from.setDate(from.getDate() + cum * 7);
    const to = new Date(start); to.setDate(to.getDate() + (cum + w) * 7);
    const left = (cum / totalWeeks * 100).toFixed(1), width = (w / totalWeeks * 100).toFixed(1);
    cum += w;
    return '<div class="gantt-row"><div class="gantt-name' + (s2.done ? ' done' : '') + '">' + esc(s2.name) + '<small>' + from.toISOString().slice(0, 10) + ' ← ' + to.toISOString().slice(0, 10) + '</small></div>' +
      '<div class="gantt-track"><i class="' + (s2.done ? 'g-done' : '') + '" style="inset-inline-start:' + left + '%;width:' + width + '%"></i></div></div>';
  }).join('');
  const end = new Date(start); end.setDate(end.getDate() + totalWeeks * 7);
  return pg('الجدول الزمني للمشروع',
    '<p class="muted">مخطط جانت من مراحل مشروعك ومددها بالأسابيع. حدّث المدد من <a href="#/site-plan/' + p.id + '">الجدول الزمني والدفعات</a>.</p>' +
    '<div class="card"><div class="two"><label class="fld"><span>المشروع</span><select id="g-proj" class="sel" data-q13change="gproj">' + projOpts(p.id) + '</select></label>' +
    '<label class="fld"><span>تاريخ البداية</span><input type="date" id="g-start" value="' + esc(start) + '" data-q13change="gstart"></label></div>' +
    '<div class="stats"><div class="stat"><small>المدة الكلية</small><b>' + totalWeeks + ' أسبوع</b><em>تقريبية من مدد المراحل</em></div>' +
    '<div class="stat"><small>التسليم المتوقع</small><b>' + end.toISOString().slice(0, 10) + '</b><em>' + p.stages.filter(s2 => s2.done).length + '/' + p.stages.length + ' مرحلة منفذة</em></div></div></div>' +
    '<div class="card">' + rows + '<small class="note">المدد والمواعيد تقديرية تتغير بتقدم التنفيذ الفعلي.</small></div>');
}

/* ---------- 10. payment due reminders (all projects) ---------- */
function viewDues() {
  s13();
  const now = today();
  const rows = [];
  store.projects.forEach(p => {
    ensureP13(p);
    p.payments.forEach((y, ix) => {
      if (y.paid || !y.due) return;
      const days = Math.ceil((new Date(y.due) - new Date(now)) / 86400000);
      rows.push({ p, y, ix, days });
    });
  });
  rows.sort((a, b) => a.days - b.days);
  const list = rows.map(r => {
    const chip = r.days < 0 ? '<span class="chip s-overdue">متأخرة ' + Math.abs(r.days) + ' يوم</span>' : r.days <= 7 ? '<span class="chip s-partial">بعد ' + r.days + ' يوم</span>' : '<span class="chip">بعد ' + r.days + ' يوم</span>';
    return '<li><div class="grow"><b>' + esc(r.y.name) + '</b> · ' + money(r.y.amount) + '<br><small>' + esc(r.p.name) + (r.p.client ? ' · ' + esc(r.p.client) : '') + ' · استحقاق ' + esc(r.y.due) + '</small></div>' + chip +
      (r.p.clientPhone ? '<a class="icon-btn" target="_blank" rel="noopener" href="' + waLink(r.p.clientPhone, 'السلام عليكم ' + (r.p.client || '') + '، تذكير بدفعة «' + r.y.name + '» بقيمة ' + fmt(r.y.amount) + ' ج لمشروع ' + r.p.name + ' مستحقة بتاريخ ' + r.y.due + '. شكرًا لتعاونكم.') + '" aria-label="تذكير واتساب">' + icon('wa') + '</a>' : '') + '</li>';
  }).join('');
  const late = rows.filter(r => r.days < 0).length, soon = rows.filter(r => r.days >= 0 && r.days <= 7).length;
  return pg('تذكير الدفعات المستحقة',
    '<p class="muted">كل دفعات مشاريعك غير المسددة ذات تاريخ الاستحقاق، مرتبة بالأقرب، مع زر تذكير واتساب للعميل.</p>' +
    '<div class="stats"><div class="stat out"><small>متأخرة</small><b>' + late + '</b><em>تحتاج متابعة فورية</em></div>' +
    '<div class="stat warn"><small>خلال 7 أيام</small><b>' + soon + '</b><em>ذكّر مبكرًا</em></div></div>' +
    (list ? '<div class="card"><ul class="list">' + list + '</ul></div>' : '<div class="empty">لا دفعات مجدولة بتاريخ استحقاق. أضف تواريخ الاستحقاق في <a href="#/site">إدارة الموقع</a>.</div>'));
}

/* ---------- 23. site daily log ---------- */
function viewSiteLog(pid) {
  const p = store.projects.find(x => x.id === pid);
  if (!p) { location.hash = '#/site'; return ''; }
  ensureP13(p);
  const rows = p.dayLog.slice().reverse().map((l, ix) =>
    '<li><div class="grow"><b>' + esc(l.date) + '</b><br><small>' + esc(l.text) + '</small></div>' +
    (l.pct ? '<span class="chip">' + l.pct + '%</span>' : '') +
    '<button type="button" class="icon-btn" data-q13="logdel:' + p.id + ':' + (p.dayLog.length - 1 - ix) + '">' + icon('trash') + '</button></li>').join('');
  return pg('دفتر يومية الموقع',
    '<p class="muted"><a href="#/site/' + p.id + '">' + esc(p.name) + '</a> · سجّل كل يوم عمل: ما أُنجز ونسبة التقدم والملاحظات.</p>' +
    '<div class="card"><div class="two"><label class="fld"><span>التاريخ</span><input type="date" id="dl-date" value="' + today() + '"></label>' +
    '<label class="fld"><span>نسبة التقدم % (اختياري)</span><input id="dl-pct" type="number" min="0" max="100" inputmode="numeric"></label></div>' +
    '<label class="fld"><span>ما أُنجز اليوم</span><textarea id="dl-text" class="input" rows="2" placeholder="مثال: انتهاء محارة الدور الأول وحضور 6 عمال"></textarea></label>' +
    '<button type="button" class="btn primary" data-q13="logadd:' + p.id + '">سجّل اليومية</button></div>' +
    (rows ? '<div class="card"><div class="card-h"><h3>السجل</h3><span class="chip">' + p.dayLog.length + '</span></div><ul class="list">' + rows + '</ul></div>' : ''));
}

/* ---------- 8. daily expenses + worker petty cash ---------- */
function viewSiteExp(pid) {
  const p = store.projects.find(x => x.id === pid);
  if (!p) { location.hash = '#/site'; return ''; }
  ensureP13(p);
  const total = p.expenses.reduce((s, x) => s + x.amount, 0);
  const expRows = p.expenses.slice().reverse().map((x, ix) =>
    '<li><div class="grow"><b>' + esc(x.item) + '</b><br><small>' + esc(x.date) + (x.by ? ' · ' + esc(x.by) : '') + '</small></div><b>' + money(x.amount) + '</b>' +
    '<button type="button" class="icon-btn" data-q13="expdel:' + p.id + ':' + (p.expenses.length - 1 - ix) + '">' + icon('trash') + '</button></li>').join('');
  const custRows = p.custody.map((c, ix) => {
    const spent = p.expenses.filter(x => x.by === c.worker).reduce((s, x) => s + x.amount, 0);
    const left = c.amount - spent;
    return '<li><div class="grow"><b>' + esc(c.worker) + '</b><br><small>عهدة ' + money(c.amount) + ' · ' + esc(c.date) + '</small></div>' +
      '<div style="text-align:end"><b class="' + (left < 0 ? 'gold-t' : '') + '">' + money(left) + '</b><br><small>' + (left < 0 ? 'تجاوز العهدة' : 'متبقٍ معه') + '</small></div>' +
      '<button type="button" class="icon-btn" data-q13="cusdel:' + p.id + ':' + ix + '">' + icon('trash') + '</button></li>';
  }).join('');
  return pg('مصاريف الموقع وعهدة العمال',
    '<p class="muted"><a href="#/site/' + p.id + '">' + esc(p.name) + '</a> · مصاريف يومية صغيرة، والعهدة المسلمة لكل عامل وما صرفه منها.</p>' +
    '<div class="stats"><div class="stat"><small>إجمالي المصاريف</small><b>' + money(total) + '</b><em>' + p.expenses.length + ' عملية</em></div>' +
    '<div class="stat"><small>عهدة قائمة</small><b>' + money(p.custody.reduce((s, c) => s + c.amount, 0)) + '</b><em>' + p.custody.length + ' عهدة</em></div></div>' +
    '<div class="card"><div class="card-h"><h3>مصروف جديد</h3></div>' +
    '<div class="two"><label class="fld"><span>البند</span><input id="ex-item" placeholder="مثال: مواصلات خامات"></label>' +
    '<label class="fld"><span>المبلغ (ج)</span><input id="ex-amount" type="number" min="0" inputmode="decimal"></label></div>' +
    '<label class="fld"><span>صرف من عهدة (اختياري)</span><select id="ex-by" class="sel"><option value="">—</option>' + p.custody.map(c => '<option>' + esc(c.worker) + '</option>').join('') + '</select></label>' +
    '<button type="button" class="btn primary" data-q13="expadd:' + p.id + '">سجّل المصروف</button></div>' +
    '<div class="card"><div class="card-h"><h3>تسليم عهدة</h3></div>' +
    '<div class="two"><label class="fld"><span>العامل</span><input id="cu-name" placeholder="مثال: الحاج رمضان"></label>' +
    '<label class="fld"><span>المبلغ (ج)</span><input id="cu-amount" type="number" min="0" inputmode="decimal"></label></div>' +
    '<button type="button" class="btn ghost" data-q13="cusadd:' + p.id + '">سجّل العهدة</button>' +
    (custRows ? '<ul class="list">' + custRows + '</ul>' : '') + '</div>' +
    (expRows ? '<div class="card"><div class="card-h"><h3>سجل المصاريف</h3></div><ul class="list">' + expRows + '</ul></div>' : ''));
}

/* ---------- 12. defect/issue tracking ---------- */
let issueImg = null;
function viewSiteIssues(pid) {
  const p = store.projects.find(x => x.id === pid);
  if (!p) { location.hash = '#/site'; return ''; }
  ensureP13(p);
  const rows = p.issues.slice().reverse().map((is, ix) =>
    '<li>' + (is.img ? '<img src="' + is.img + '" style="width:52px;height:52px;object-fit:cover;border-radius:8px">' : icon('bug')) +
    '<div class="grow"><b>' + esc(is.text) + '</b><br><small>' + esc(is.date) + (is.phase ? ' · ' + esc(is.phase) : '') + '</small></div>' +
    '<button type="button" class="btn ghost small" data-q13="istoggle:' + p.id + ':' + (p.issues.length - 1 - ix) + '">' + (is.fixed ? 'أعِد الفتح' : 'أُصلح') + '</button>' +
    '<span class="chip ' + (is.fixed ? 'st-active' : 's-overdue') + '">' + (is.fixed ? 'أُصلح' : 'مفتوح') + '</span></li>').join('');
  const open = p.issues.filter(i => !i.fixed).length;
  return pg('تتبع عيوب الموقع',
    '<p class="muted"><a href="#/site/' + p.id + '">' + esc(p.name) + '</a> · وثّق كل عيب بصورة وتاريخ وحالة حتى إصلاحه.</p>' +
    '<div class="stats"><div class="stat ' + (open ? 'out' : 'in') + '"><small>عيوب مفتوحة</small><b>' + open + '</b><em>' + p.issues.length + ' إجمالًا</em></div></div>' +
    '<div class="card"><label class="fld"><span>العيب</span><input id="is-text" placeholder="مثال: شرخ في محارة الحمام"></label>' +
    '<div class="two"><label class="fld"><span>المرحلة</span><select id="is-phase" class="sel">' + PHASES.map(ph => '<option>' + ph + '</option>').join('') + '</select></label>' +
    '<label class="fld"><span>صورة (اختياري)</span><input type="file" id="is-file" accept="image/*" capture="environment" class="input"></label></div>' +
    '<button type="button" class="btn primary" data-q13="isadd:' + p.id + '">سجّل العيب</button></div>' +
    (rows ? '<div class="card"><ul class="list">' + rows + '</ul></div>' : ''));
}

/* ---------- router hook ---------- */
function route13(h) {
  const app = $('#app');
  if (h === 'gantt') { app.innerHTML = viewGantt(); return true; }
  if (h === 'dues') { app.innerHTML = viewDues(); return true; }
  if (h.startsWith('sitelog/')) { app.innerHTML = viewSiteLog(h.slice(8)); return true; }
  if (h.startsWith('siteexp/')) { app.innerHTML = viewSiteExp(h.slice(8)); return true; }
  if (h.startsWith('siteissues/')) { app.innerHTML = viewSiteIssues(h.slice(11)); return true; }
  return false;
}

/* ---------- actions ---------- */
document.addEventListener('click', e => {
  const n = e.target.closest && e.target.closest('[data-q13]');
  if (!n) return;
  const parts = n.dataset.q13.split(':'), act = parts[0], pid = parts[1];
  s13();
  const p = store.projects.find(x => x.id === pid);
  if (act === 'logadd' && p) {
    const tx = ($('#dl-text') || {}).value.trim();
    if (!tx) { toast('اكتب ما أُنجز'); return; }
    ensureP13(p).dayLog.push({ date: $('#dl-date').value || today(), text: tx, pct: num($('#dl-pct').value) || 0 });
    save(); route(); toast('سُجلت اليومية');
  } else if (act === 'logdel' && p) { p.dayLog.splice(+parts[2], 1); save(); route();
  } else if (act === 'expadd' && p) {
    const item = ($('#ex-item') || {}).value.trim(), amount = num(($('#ex-amount') || {}).value);
    if (!item || !amount) { toast('اكتب البند والمبلغ'); return; }
    ensureP13(p).expenses.push({ date: today(), item, amount, by: $('#ex-by').value });
    save(); route(); toast('سُجل المصروف');
  } else if (act === 'expdel' && p) { p.expenses.splice(+parts[2], 1); save(); route();
  } else if (act === 'cusadd' && p) {
    const w = ($('#cu-name') || {}).value.trim(), amount = num(($('#cu-amount') || {}).value);
    if (!w || !amount) { toast('اكتب اسم العامل والمبلغ'); return; }
    ensureP13(p).custody.push({ worker: w, amount, date: today() });
    save(); route(); toast('سُجلت العهدة');
  } else if (act === 'cusdel' && p) { p.custody.splice(+parts[2], 1); save(); route();
  } else if (act === 'isadd' && p) {
    const tx = ($('#is-text') || {}).value.trim();
    if (!tx) { toast('اكتب العيب'); return; }
    ensureP13(p).issues.push({ id: uid(), date: today(), text: tx, phase: $('#is-phase').value, img: issueImg, fixed: false });
    issueImg = null;
    try { save(); } catch (err) { p.issues.pop(); toast('مساحة الجهاز ممتلئة'); return; }
    route(); toast('سُجل العيب');
  } else if (act === 'istoggle' && p) {
    const is = p.issues[+parts[2]];
    if (is) { is.fixed = !is.fixed; save(); route(); }
  }
});
document.addEventListener('change', e => {
  const t = e.target;
  const c = t.closest && t.closest('[data-q13change]');
  if (c) {
    storeInit();
    if (c.dataset.q13change === 'gproj') store._gProj = c.value;
    if (c.dataset.q13change === 'gstart') { const p = store.projects.find(x => x.id === (store._gProj || store.projects[0].id)); if (p) p.startDate = c.value; }
    save(); route();
    return;
  }
  if (t.id === 'is-file' && t.files && t.files[0]) {
    const url = URL.createObjectURL(t.files[0]), img = new Image();
    img.onload = () => {
      const sc = Math.min(1, 700 / Math.max(img.naturalWidth, img.naturalHeight));
      const cv = document.createElement('canvas');
      cv.width = Math.max(1, Math.round(img.naturalWidth * sc)); cv.height = Math.max(1, Math.round(img.naturalHeight * sc));
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      issueImg = cv.toDataURL('image/jpeg', 0.75);
      URL.revokeObjectURL(url); toast('أُرفقت الصورة');
    };
    img.onerror = () => { toast('تعذّر فتح الصورة'); URL.revokeObjectURL(url); };
    img.src = url;
  }
});
