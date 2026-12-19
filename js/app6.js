/* Nilo Finishes - part 6 (v1.8.0): site operations - execution timeline & payment
   stages, unit templates, multi-project management, before/after photos + site
   notes, workers attendance & wages, WhatsApp payment reminders.
   Everything runs on the device. Nothing is uploaded. */
'use strict';

Object.assign(IC, {
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M16 15c2.8.4 5 2.6 5 5"/>',
  wa: '<path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .7a4.2 4.2 0 0 1-1.7-1.7l.7-1-1-2z"/>',
  check: '<path d="M4 12.5l5 5L20 6.5"/>',
  edit: '<path d="M4 20h4L20 8l-4-4L4 16z"/>'
});

/* ---------- storage ---------- */
/* BUG-005 repair: the 100/150 m² templates stored cement in bags while the item is
   priced per ton, so a saved project or template holds 60/90 "bags" as 60/90 tons.
   50 kg a bag means 20 bags a ton; convert once, keep the label readable. */
function migCement6() {
  if (store.__migCement5) return;
  store.__migCement5 = 1;
  let changed = false;
  const fix = list => (list || []).forEach(p => (p.items || []).forEach(e => {
    if (e.itemId !== 'raw-cement' || !(e.qty > 10) || !/شيكارة/.test(e.qtyLabel || '')) return;
    const bags = e.qty;
    e.qty = +(bags / 20).toFixed(2);
    e.qtyLabel = (Math.round(e.qty * 100) / 100) + ' طن أسمنت (' + Math.round(bags) + ' شيكارة × 50 كجم)';
    changed = true;
  }));
  fix(store.projects);
  fix(store.templates);
  if (changed) save();
}
function s6() { storeInit(); if (!Array.isArray(store.templates)) store.templates = []; migCement6(); return store; }
function ensureP6(p) {
  if (!p) return p;
  if (!Array.isArray(p.stages)) p.stages = [];
  if (!Array.isArray(p.payments)) p.payments = [];
  if (!Array.isArray(p.photos)) p.photos = [];
  if (!Array.isArray(p.notes)) p.notes = [];
  if (!Array.isArray(p.workers)) p.workers = [];
  if (!p.attendance) p.attendance = {};
  if (!Array.isArray(p.wagePaid)) p.wagePaid = [];
  if (!Array.isArray(p.dayLog)) p.dayLog = [];
  if (!Array.isArray(p.expenses)) p.expenses = [];
  if (!Array.isArray(p.custody)) p.custody = [];
  if (!Array.isArray(p.issues)) p.issues = [];
  if (!Array.isArray(p.supplies)) p.supplies = [];
  if (p.client == null) p.client = '';
  if (p.clientPhone == null) p.clientPhone = '';
  if (!p.status) p.status = 'active';
  return p;
}
function waPhone(ph) {
  ph = String(ph || '').replace(/[^0-9]/g, '');
  if (ph.indexOf('01') === 0) ph = '2' + ph;
  return ph;
}
function waLink(ph, text) { return 'https://wa.me/' + waPhone(ph) + '?text=' + encodeURIComponent(text); }

/* ---------- built-in unit templates ---------- */
function tplEntry(itemId, qty, qtyLabel, laborMin, laborMax, laborUnit, laborBase) {
  return { itemId, qty, qtyLabel, laborMin: laborMin || 0, laborMax: laborMax || 0, laborUnit: laborUnit || 'م²', laborBase: laborBase || qty };
}
const TPL_PRESETS = [
  {
    id: 'preset-100', builtin: true, name: 'شقة 100م² - تشطيب كامل', desc: 'أرضيات بورسلين ودهانات بلاستيك وسباكة وكهرباء وألوميتال وأبواب، بكميات نموذجية لشقة 100 متر.',
    items: [
      tplEntry('raw-cement', 3, '3 طن أسمنت (60 شيكارة × 50 كجم) للمحارة والتأسيسات'),
      tplEntry('raw-sand', 8, '8 م³ رمل'),
      tplEntry('ceramic-2', 112, '112 م² أرضيات (صافي 100 + هادر 12%)', 60, 90, 'م²', 100),
      tplEntry('ceramic-wall', 60, '60 م² سيراميك حوائط حمامين ومطبخ', 60, 90, 'م²', 60),
      tplEntry('sanitary-ideal', 2, '2 طقم أدوات صحية'),
      tplEntry('ins-cement', 12, '12 م² عزل أسمنتي للحمامين'),
      tplEntry('elec-point-normal', 80, '80 نقطة كهرباء', 0, 0, 'نقطة', 80),
      tplEntry('paint-sealer', 4, '4 بستلة سيلر أساس'),
      tplEntry('paint-plastic-mat', 8, '8 عبوة دهان بلاستيك مط لـ 320 م² تقريبًا', 25, 45, 'م²', 320),
      tplEntry('gypsum-flat', 30, '30 م² أسقف جبس بورد مستوية', 0, 0, 'م²', 30),
      tplEntry('al-ps-double', 12, '12 م² شبابيك ألوميتال قطاع PS', 0, 0, 'م²', 12),
      tplEntry('door-melamine', 4, '4 أبواب ميلامين'),
      tplEntry('kitchen-pvc', 3, '3 متر طولي مطبخ PVC')
    ]
  },
  {
    id: 'preset-150', builtin: true, name: 'شقة 150م² - مستوى متوسط', desc: 'بورسلين فاخر ودهانات نص لمعة وباركيه غرفة وسباكة وكهرباء، بكميات نموذجية لشقة 150 متر.',
    items: [
      tplEntry('raw-cement', 4.5, '4.5 طن أسمنت (90 شيكارة × 50 كجم)'),
      tplEntry('raw-sand', 12, '12 م³ رمل'),
      tplEntry('porcelain-lux', 130, '130 م² أرضيات بورسلين (صافي 116 + هادر)', 70, 110, 'م²', 116),
      tplEntry('hdf-installed', 20, '20 م² باركيه HDF لغرفة ماستر', 40, 70, 'م²', 20),
      tplEntry('ceramic-wall', 80, '80 م² سيراميك حوائط', 70, 100, 'م²', 80),
      tplEntry('sanitary-duravit', 2, '2 طقم أدوات صحية درافيت'),
      tplEntry('ins-cement', 16, '16 م² عزل أسمنتي'),
      tplEntry('elec-point-normal', 110, '110 نقطة كهرباء', 0, 0, 'نقطة', 110),
      tplEntry('elec-point-heavy', 8, '8 نقاط ثقيلة (تكييف وسخان)', 0, 0, 'نقطة', 8),
      tplEntry('paint-sealer', 6, '6 بستلة سيلر'),
      tplEntry('paint-quarter', 10, '10 عبوات دهان ربع لمعة لـ 480 م² تقريبًا', 30, 55, 'م²', 480),
      tplEntry('gypsum-cove', 60, '60 م² جبس بورد بإضاءة مخفية', 0, 0, 'م²', 60),
      tplEntry('al-ps-double', 18, '18 م² شبابيك ألوميتال', 0, 0, 'م²', 18),
      tplEntry('door-cpl', 5, '5 أبواب CPL'),
      tplEntry('kitchen-acrylic', 4, '4 متر طولي مطبخ أكريليك')
    ]
  }
];
function tplItems(t) { return (t.builtin ? t.items : t.items); }
function tplTotals(t) {
  let min = 0, max = 0;
  tplItems(t).forEach(te => {
    const i = itemOf(te.itemId); if (!i) return;
    min += te.qty * i.min + (te.laborBase || 0) * (te.laborMin || 0);
    max += te.qty * i.max + (te.laborBase || 0) * (te.laborMax || 0);
  });
  return { min, max };
}
function viewTemplates() {
  s6();
  const card = t => {
    const tot = tplTotals(t);
    return '<div class="card"><div class="card-h"><h3>' + esc(t.name) + '</h3><span class="chip">' + tplItems(t).length + ' بندًا</span></div>' +
      '<p class="muted">' + esc(t.desc || '') + '</p>' +
      '<div class="kv"><span>التكلفة التقديرية بأسعار اليوم</span><b class="gold-t">' + range(tot.min, tot.max) + '</b></div>' +
      '<div class="row wrap" style="margin-top:8px">' +
      '<button type="button" class="btn primary small" data-q6="tplapply:' + t.id + '">' + icon('plus', 'ic tiny') + ' مشروع جديد من القالب</button>' +
      (t.builtin ? '' : '<button type="button" class="btn danger small" data-q6="tpldel:' + t.id + '">حذف القالب</button>') + '</div></div>';
  };
  const mine = store.templates.map(card).join('');
  return shell(
    '<div class="page-h"><a class="btn ghost small" href="#/tools">' + icon('back', 'ic tiny') + ' الأدوات</a><h1>قوالب الوحدات</h1></div>' +
    '<p class="muted">قالب جاهز يملأ مشروعًا جديدًا بالبنود النموذجية بأسعار مكتبتك الحالية. احفظ أي مشروع من مشاريعك كقالب لإعادة استخدامه في وحدات مشابهة.</p>' +
    '<div class="card"><div class="card-h"><h3>احفظ مشروعًا كقالب</h3></div><div class="row wrap">' +
    '<select id="tpl-proj" class="sel grow"><option value="">اختر مشروعًا...</option>' + store.projects.map(p => '<option value="' + p.id + '">' + esc(p.name) + ' (' + p.items.length + ' بند)</option>').join('') + '</select>' +
    '<button type="button" class="btn primary small" data-q6="tplsave">حفظ كقالب</button></div></div>' +
    (mine ? '<p class="nh-kicker nh-k2" style="margin-top:14px">قوالبي</p>' + mine : '') +
    '<p class="nh-kicker nh-k2" style="margin-top:14px">قوالب جاهزة</p>' + TPL_PRESETS.map(card).join(''), 'tools');
}

/* ---------- site operations hub ---------- */
function siteProgress(p) {
  const st = p.stages.length ? Math.round(p.stages.filter(s => s.done).length / p.stages.length * 100) : 0;
  const pd = p.payments.reduce((a, x) => a + (x.paid ? x.amount : 0), 0);
  const pt = p.payments.reduce((a, x) => a + x.amount, 0);
  return { st, pd, pt };
}
function viewSiteHub(pid) {
  s6();
  if (!pid) {
    const rows = store.projects.map(p => {
      ensureP6(p);
      const pr = siteProgress(p);
      return '<a class="card click" href="#/site/' + p.id + '"><div class="linkcard">' + icon('bricks') +
        '<div class="grow"><h3>' + esc(p.name) + '</h3><small>' + p.stages.filter(s => s.done).length + '/' + p.stages.length + ' مرحلة · ' + p.workers.length + ' عامل · ' + p.photos.length + ' صورة</small></div>' +
        '<b class="gold-t">' + pr.st + '%</b></div></a>';
    }).join('') || '<div class="empty">لا مشاريع بعد. أنشئ مشروعًا من المكتبة أو من قالب.</div>';
    return shell('<div class="page-h"><a class="btn ghost small" href="#/tools">' + icon('back', 'ic tiny') + ' الأدوات</a><h1>إدارة الموقع</h1></div>' +
      '<p class="muted">اختر مشروعًا لتتابع تنفيذه: مراحل العمل والدفعات، صور قبل وبعد وملاحظات الموقع، وحضور العمال وأجورهم.</p>' + rows, 'tools');
  }
  const p = store.projects.find(x => x.id === pid);
  if (!p) { location.hash = '#/site'; return ''; }
  ensureP6(p);
  const pr = siteProgress(p);
  const link = (href, ic2, t, d) => '<a class="card click" href="' + href + '"><div class="linkcard">' + icon(ic2) + '<div><h3>' + t + '</h3><small>' + d + '</small></div></div></a>';
  return shell(
    '<div class="page-h"><a class="btn ghost small" href="#/site">' + icon('back', 'ic tiny') + ' إدارة الموقع</a><h1>' + esc(p.name) + '</h1></div>' +
    '<div class="stats"><div class="stat"><small>تقدم التنفيذ</small><b>' + pr.st + '%</b><em>' + p.stages.filter(s => s.done).length + '/' + p.stages.length + ' مرحلة</em></div>' +
    '<div class="stat warn"><small>الدفعات المحصلة</small><b>' + money(pr.pd) + '</b><em>من ' + money(pr.pt) + '</em></div>' +
    '<div class="stat"><small>العمال</small><b>' + p.workers.length + '</b><em>' + p.photos.length + ' صورة موثقة</em></div></div>' +
    '<div class="card"><div class="card-h"><h3>بيانات العميل والحالة</h3></div>' +
    '<div class="two"><label class="fld"><span>اسم العميل</span><input id="st-client" value="' + esc(p.client) + '"></label>' +
    '<label class="fld"><span>هاتف العميل (للتذكيرات)</span><input id="st-phone" inputmode="tel" placeholder="01xxxxxxxxx" value="' + esc(p.clientPhone) + '"></label></div>' +
    '<div class="row wrap"><label class="fld grow"><span>حالة المشروع</span><select id="st-status" class="sel">' +
    [['active', 'نشط'], ['done', 'مكتمل'], ['archived', 'مؤرشف']].map(s => '<option value="' + s[0] + '"' + (p.status === s[0] ? ' selected' : '') + '>' + s[1] + '</option>').join('') + '</select></label>' +
    '<button type="button" class="btn primary small" data-q6="sitesave:' + p.id + '" style="align-self:end">حفظ</button></div></div>' +
    link('#/site-plan/' + p.id, 'clock', 'الجدول الزمني ومراحل الدفع', pr.st + '% منفذ · ' + money(pr.pt - pr.pd) + ' دفعات متبقية') +
    link('#/site-photos/' + p.id, 'camera', 'صور قبل وبعد وملاحظات الموقع', p.photos.length + ' صورة · ' + p.notes.length + ' ملاحظة') +
    link('#/site-workers/' + p.id, 'users', 'حضور العمال والأجور', p.workers.length + ' عامل مسجل') +
    link('#/sitelog/' + p.id, 'logbook', 'دفتر يومية الموقع', p.dayLog.length + ' يومية مسجلة') +
    link('#/siteexp/' + p.id, 'wallet', 'مصاريف الموقع وعهدة العمال', money(p.expenses.reduce((sm, x) => sm + x.amount, 0)) + ' مصاريف · ' + p.custody.length + ' عهدة') +
    link('#/siteissues/' + p.id, 'bug', 'تتبع عيوب الموقع', p.issues.filter(i2 => !i2.fixed).length + ' عيب مفتوح من ' + p.issues.length) +
    '<div class="row wrap" style="margin-top:10px"><a class="btn ghost small" href="#/project/' + p.id + '">' + icon('folder', 'ic tiny') + ' الميزانية والبنود</a></div>', 'projects');
}

/* ---------- timeline & payment stages ---------- */
const DEFAULT_STAGES = ['المعاينة والاتفاق', 'التأسيسات (سباكة وكهرباء)', 'المحارة', 'الأرضيات والحوائط', 'النجارة والألوميتال', 'الدهانات', 'التشطيبات الأخيرة والتسليم'];
function viewSitePlan(pid) {
  const p = store.projects.find(x => x.id === pid);
  if (!p) { location.hash = '#/site'; return ''; }
  ensureP6(p);
  const t = projectTotals(p);
  const stageRows = p.stages.map((s, ix) =>
    '<li><label class="chk grow" style="display:flex;align-items:center;gap:8px"><input type="checkbox" data-q6c="stage:' + p.id + ':' + ix + '"' + (s.done ? ' checked' : '') + '>' +
    '<span style="' + (s.done ? 'text-decoration:line-through;opacity:.6' : '') + '"><b>' + esc(s.name) + '</b>' + (s.weeks ? ' <small>أسبوع ' + s.weeks + '</small>' : '') + '</span></label>' +
    '<button type="button" class="icon-btn" data-q6="stagedel:' + p.id + ':' + ix + '" title="حذف">' + icon('trash') + '</button></li>').join('') || '<div class="empty">لا مراحل بعد. أضف مراحل التنفيذ أو ابدأ بالترتيب المعتاد.</div>';
  const payRows = p.payments.map((y, ix) =>
    '<li><div class="grow"><b>' + esc(y.name) + '</b><br><small>' + (y.due ? 'استحقاق ' + esc(y.due) + ' · ' : '') + (y.paid ? 'سُددت ' + esc(y.paidDate || '') : 'لم تُسدد') + '</small></div>' +
    '<div style="text-align:end"><b>' + money(y.amount) + '</b><br>' +
    (y.paid ? '<span class="chip">مسددة</span>' :
      '<button type="button" class="btn ghost small" data-q6="paydone:' + p.id + ':' + ix + '">' + icon('check', 'ic tiny') + ' سُددت</button> ' +
      (p.clientPhone ? '<a class="btn primary small" target="_blank" rel="noopener" href="' + waLink(p.clientPhone, 'السلام عليكم ' + (p.client || '') + '، تذكير بدفعة «' + y.name + '» بقيمة ' + fmt(y.amount) + ' ج لمشروع ' + p.name + (y.due ? ' مستحقة بتاريخ ' + y.due : '') + '. شكرًا لتعاونكم.') + '">' + icon('wa', 'ic tiny') + ' ذكّر العميل</a>' : '<small class="muted">أضف هاتف العميل للتذكير</small>')) +
    '</div><button type="button" class="icon-btn" data-q6="paydel:' + p.id + ':' + ix + '" title="حذف">' + icon('trash') + '</button></li>').join('') || '<div class="empty">لا دفعات بعد. قسّم قيمة العقد على دفعات مربوطة بالمراحل.</div>';
  const pr = siteProgress(p);
  return pg('الجدول الزمني والدفعات',
    '<p class="muted"><a href="#/site/' + p.id + '">' + esc(p.name) + '</a> · الميزانية التقديرية ' + range(t.min, t.max) + '</p>' +
    acc('sp-stages', 'مراحل التنفيذ',
      '<div class="prog"><i style="width:' + pr.st + '%"></i></div><small class="note">' + pr.st + '% منفذ</small>' +
      '<ul class="list">' + stageRows + '</ul>' +
      '<div class="row wrap" style="margin-top:8px"><input id="stg-name" class="input grow" placeholder="مرحلة جديدة، مثال: أعمال الكهرباء">' +
      '<input id="stg-weeks" class="input" style="max-width:110px" placeholder="الأسابيع" inputmode="numeric">' +
      '<button type="button" class="btn primary small" data-q6="stageadd:' + p.id + '">إضافة</button></div>' +
      '<div style="margin-top:6px"><button type="button" class="btn ghost small" data-q6="stagedef:' + p.id + '">ابدأ بالترتيب المعتاد للتشطيب</button></div>', true, p.stages.filter(s => s.done).length + '/' + p.stages.length) +
    acc('sp-pays', 'مراحل الدفع',
      '<ul class="list">' + payRows + '</ul>' +
      '<div class="kv" style="margin-top:6px"><span>المحصل</span><b>' + money(pr.pd) + ' من ' + money(pr.pt) + '</b></div>' +
      '<div class="three" style="margin-top:8px"><label class="fld"><span>اسم الدفعة</span><input id="pay-name" placeholder="مثال: دفعة المحارة"></label>' +
      '<label class="fld"><span>المبلغ (ج)</span><input id="pay-amount" type="number" min="0" inputmode="decimal"></label>' +
      '<label class="fld"><span>تاريخ الاستحقاق</span><input id="pay-due" type="date"></label></div>' +
      '<div class="row wrap"><button type="button" class="btn primary small" data-q6="payadd:' + p.id + '">إضافة دفعة</button>' +
      '<button type="button" class="btn ghost small" data-q6="paydef:' + p.id + '">قسّم متوسط الميزانية على 4 دفعات</button></div>' +
      '<small class="note">زر «ذكّر العميل» يفتح واتساب برسالة جاهزة على هاتف العميل المسجل في صفحة الموقع.</small>', true, money(pr.pt - pr.pd) + ' متبقٍ'),
    '#/site/' + p.id);
}

/* ---------- before/after photos + site notes ---------- */
function viewSitePhotos(pid) {
  const p = store.projects.find(x => x.id === pid);
  if (!p) { location.hash = '#/site'; return ''; }
  ensureP6(p);
  const ph = (kind, title) => {
    const list = p.photos.filter(x => x.kind === kind);
    return '<p class="nh-kicker nh-k2" style="margin-top:10px">' + title + ' (' + list.length + ')</p>' +
      (list.length ? '<div class="photo-grid">' + list.map(x =>
        '<figure class="photo-cell"><img src="' + x.img + '" alt="' + esc(x.caption || title) + '">' +
        '<figcaption><small>' + esc(x.caption || '') + ' · ' + esc(x.date) + '</small>' +
        '<button type="button" class="icon-btn" data-q6="photodel:' + p.id + ':' + x.id + '" title="حذف">' + icon('trash') + '</button></figcaption></figure>').join('') + '</div>'
        : '<div class="empty">لا صور ' + title + ' بعد.</div>');
  };
  const noteRows = p.notes.map((n, ix) =>
    '<li><div class="grow"><b>' + esc(n.text) + '</b><br><small>' + esc(n.date) + '</small></div>' +
    '<button type="button" class="icon-btn" data-q6="notedel:' + p.id + ':' + ix + '">' + icon('trash') + '</button></li>').join('') || '<div class="empty">لا ملاحظات بعد.</div>';
  return pg('صور الموقع والملاحظات',
    '<p class="muted"><a href="#/site/' + p.id + '">' + esc(p.name) + '</a> · وثّق الحالة قبل البدء وبعد كل مرحلة. الصور تُصغّر وتُحفظ على جهازك فقط.</p>' +
    acc('spt-add', 'أضف صورة',
      '<div class="two"><label class="fld"><span>النوع</span><select id="ph6-kind" class="sel"><option value="before">قبل</option><option value="after">بعد</option><option value="work">أثناء العمل</option></select></label>' +
      '<label class="fld"><span>وصف (اختياري)</span><input id="ph6-cap" maxlength="80" placeholder="مثال: ريسبشن قبل المحارة"></label></div>' +
      '<input type="file" id="ph6-file" accept="image/*" capture="environment" class="input" data-pid="' + p.id + '">', true) +
    acc('spt-ph', 'التوثيق المصور', ph('before', 'قبل') + ph('work', 'أثناء العمل') + ph('after', 'بعد'), true, p.photos.length || '') +
    acc('spt-notes', 'ملاحظات الموقع',
      '<ul class="list">' + noteRows + '</ul>' +
      '<div class="row wrap" style="margin-top:8px"><input id="note-text" class="input grow" maxlength="200" placeholder="ملاحظة، مثال: المورد أخر تسليم السيراميك يومين">' +
      '<button type="button" class="btn primary small" data-q6="noteadd:' + p.id + '">إضافة</button></div>', false, p.notes.length || ''),
    '#/site/' + p.id);
}
function photoLoad6(file, pid) {
  if (!file) return;
  const p = store.projects.find(x => x.id === pid);
  if (!p) return;
  ensureP6(p);
  const url = URL.createObjectURL(file), img = new Image();
  img.onload = () => {
    const sc = Math.min(1, 900 / Math.max(img.naturalWidth, img.naturalHeight));
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(img.naturalWidth * sc)); cv.height = Math.max(1, Math.round(img.naturalHeight * sc));
    cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
    const kind = ($('#ph6-kind') || {}).value || 'before';
    const caption = (($('#ph6-cap') || {}).value || '').trim();
    p.photos.push({ id: uid(), kind, caption, date: today(), img: cv.toDataURL('image/jpeg', 0.78) });
    URL.revokeObjectURL(url);
    try { save(); } catch (e) { p.photos.pop(); toast('مساحة الجهاز ممتلئة - احذف صورًا قديمة'); return; }
    route(); toast('حُفظت الصورة');
  };
  img.onerror = () => { toast('تعذّر فتح الصورة'); URL.revokeObjectURL(url); };
  img.src = url;
}

/* ---------- workers attendance & wages ---------- */
function workerDays(p, wid) { const a = p.attendance[wid] || {}; return Object.keys(a).filter(d => a[d]).length; }
function workerPaid(p, wid) { return p.wagePaid.filter(w => w.wid === wid).reduce((a, w) => a + w.amount, 0); }
function viewSiteWorkers(pid) {
  const p = store.projects.find(x => x.id === pid);
  if (!p) { location.hash = '#/site'; return ''; }
  ensureP6(p);
  const rows = p.workers.map(w => {
    const days = workerDays(p, w.id), due = days * w.wage - workerPaid(p, w.id);
    const todayOn = (p.attendance[w.id] || {})[today()];
    return '<li><div class="grow"><b>' + esc(w.name) + '</b><br><small>' + esc(w.trade || '') + ' · يومية ' + money(w.wage) + ' · حضر ' + days + ' يوم</small></div>' +
      '<div style="text-align:end"><b style="color:' + (due > 0 ? 'var(--out)' : 'var(--in)') + '">' + money(due) + '</b><br><small>مستحق له</small><br>' +
      '<button type="button" class="btn ' + (todayOn ? 'primary' : 'ghost') + ' small" data-q6="att:' + p.id + ':' + w.id + '">' + (todayOn ? 'حاضر اليوم' : 'سجّل حضور اليوم') + '</button> ' +
      '<button type="button" class="btn ghost small" data-q6="wagepay:' + p.id + ':' + w.id + '">صرف</button> ' +
      '<button type="button" class="icon-btn" data-q6="wdel:' + p.id + ':' + w.id + '" title="حذف">' + icon('trash') + '</button></div></li>';
  }).join('') || '<div class="empty">لا عمال بعد. أضف فريق الموقع بيومياتهم.</div>';
  const totDue = p.workers.reduce((a, w) => a + workerDays(p, w.id) * w.wage - workerPaid(p, w.id), 0);
  return pg('حضور العمال والأجور',
    '<p class="muted"><a href="#/site/' + p.id + '">' + esc(p.name) + '</a> · سجّل الحضور يوميًا؛ المستحق = الأيام × اليومية − ما صُرف.</p>' +
    acc('sw-add', 'أضف عاملًا',
      '<div class="three"><label class="fld"><span>الاسم</span><input id="wk-name" placeholder="مثال: عم محمود"></label>' +
      '<label class="fld"><span>الصنعة</span><input id="wk-trade" placeholder="مثال: محار"></label>' +
      '<label class="fld"><span>اليومية (ج)</span><input id="wk-wage" type="number" min="0" inputmode="decimal"></label></div>' +
      '<button type="button" class="btn primary small" data-q6="wadd:' + p.id + '">إضافة</button>', true) +
    acc('sw-list', 'الفريق والمستحقات', '<ul class="list">' + rows + '</ul>' +
      '<div class="kv big" style="margin-top:6px"><span>إجمالي المستحق للعمال</span><b>' + money(totDue) + '</b></div>' +
      '<div class="row wrap" style="margin-top:8px"><button type="button" class="btn ghost small" data-q6="wsum:' + p.id + '">نسخ كشف واتساب</button>' +
      '<button type="button" class="btn ghost small" data-q6="whist:' + p.id + '">سجل الحضور</button></div>' +
      '<div id="wk-hist"></div>', true, p.workers.length || ''),
    '#/site/' + p.id);
}
function workerHistoryHtml(p) {
  const dates = [];
  for (let d = 13; d >= 0; d--) dates.push(localISO(new Date(Date.now() - d * 864e5)));
  if (!p.workers.length) return '';
  return '<div class="table-wrap" style="margin-top:10px"><table class="tbl"><thead><tr><th>العامل</th>' +
    dates.map(d => '<th class="num"><small>' + d.slice(5) + '</small></th>').join('') + '</tr></thead><tbody>' +
    p.workers.map(w => '<tr><td>' + esc(w.name) + '</td>' +
      dates.map(d => '<td class="num"><button type="button" class="att-dot' + ((p.attendance[w.id] || {})[d] ? ' on' : '') + '" data-q6="attd:' + p.id + ':' + w.id + ':' + d + '" aria-label="' + d + '">' + ((p.attendance[w.id] || {})[d] ? '✓' : '·') + '</button></td>').join('') + '</tr>').join('') +
    '</tbody></table></div><small class="note">اضغط أي خلية لتبديل حضور ذلك اليوم.</small>';
}

/* ---------- router hook ---------- */
function route6(h) {
  const app = $('#app');
  if (h === 'templates') { app.innerHTML = viewTemplates(); return true; }
  if (h === 'site') { app.innerHTML = viewSiteHub(null); return true; }
  if (h.startsWith('site/')) { app.innerHTML = viewSiteHub(h.slice(5)); return true; }
  if (h.startsWith('site-plan/')) { app.innerHTML = viewSitePlan(h.slice(10)); return true; }
  if (h.startsWith('site-photos/')) { app.innerHTML = viewSitePhotos(h.slice(12)); return true; }
  if (h.startsWith('site-workers/')) { app.innerHTML = viewSiteWorkers(h.slice(13)); return true; }
  return false;
}

/* ---------- actions ---------- */
document.addEventListener('click', e => {
  const n = e.target.closest && e.target.closest('[data-q6]');
  if (!n) return;
  const parts = n.dataset.q6.split(':'), act = parts[0], pid = parts[1], ix = parts[2], d = parts[3];
  s6();
  const p = () => ensureP6(store.projects.find(x => x.id === pid));
  if (act === 'tplsave') {
    const sel = $('#tpl-proj'); if (!sel || !sel.value) { toast('اختر مشروعًا'); return; }
    const src = store.projects.find(x => x.id === sel.value);
    if (!src || !src.items.length) { toast('المشروع فارغ'); return; }
    const name = prompt('اسم القالب:', src.name + ' (قالب)');
    if (!name) return;
    store.templates.push({ id: uid(), name, desc: 'محفوظ من مشروع «' + src.name + '»', items: src.items.map(en => tplEntry(en.itemId, en.qty, en.qtyLabel, en.laborMin, en.laborMax, en.laborUnit, en.laborBase)) });
    save(); route(); toast('حُفظ القالب');
  } else if (act === 'tplapply') {
    const t = TPL_PRESETS.find(x => x.id === pid) || store.templates.find(x => x.id === pid);
    if (!t) return;
    const name = prompt('اسم المشروع الجديد:', 'وحدة جديدة - ' + t.name);
    if (!name) return;
    const proj = { id: uid(), name, created: today(), items: [] };
    tplItems(t).forEach(te => {
      const i = itemOf(te.itemId); if (!i) return;
      proj.items.push({ key: uid(), itemId: i.id, name: i.name, unit: i.unit, phase: i.phase, qty: te.qty, qtyLabel: te.qtyLabel, min: i.min, max: i.max, laborMin: te.laborMin, laborMax: te.laborMax, laborUnit: te.laborUnit, laborBase: te.laborBase, extra: null, date: i.date });
    });
    ensureP6(proj);
    store.projects.push(proj); save();
    toast('أُنشئ المشروع من القالب'); location.hash = '#/project/' + proj.id;
  } else if (act === 'tpldel') {
    store.templates = store.templates.filter(x => x.id !== pid); save(); route(); toast('حُذف القالب');
  } else if (act === 'sitesave') {
    const pr = p(); if (!pr) return;
    pr.client = ($('#st-client') || {}).value.trim(); pr.clientPhone = ($('#st-phone') || {}).value.trim();
    pr.status = ($('#st-status') || {}).value || 'active';
    save(); route(); toast('حُفظت البيانات');
  } else if (act === 'stageadd') {
    const pr = p(); const nm = ($('#stg-name') || {}).value.trim();
    if (!nm) { toast('اكتب اسم المرحلة'); return; }
    pr.stages.push({ name: nm, weeks: ($('#stg-weeks') || {}).value.trim(), done: false });
    save(); route();
  } else if (act === 'stagedef') {
    const pr = p();
    DEFAULT_STAGES.forEach(nm => { if (!pr.stages.some(s => s.name === nm)) pr.stages.push({ name: nm, weeks: '', done: false }); });
    save(); route(); toast('أُضيف الترتيب المعتاد');
  } else if (act === 'stagedel') { const pr = p(); pr.stages.splice(+ix, 1); save(); route();
  } else if (act === 'payadd') {
    const pr = p(); const nm = ($('#pay-name') || {}).value.trim(), am = num(($('#pay-amount') || {}).value);
    if (!nm || !am) { toast('اكتب اسم الدفعة ومبلغها'); return; }
    pr.payments.push({ id: uid(), name: nm, amount: am, due: ($('#pay-due') || {}).value, paid: false });
    save(); route();
  } else if (act === 'paydef') {
    const pr = p(); const t = projectTotals(pr), each = Math.round((t.min + t.max) / 2 / 4);
    ['دفعة التعاقد', 'دفعة بعد التأسيسات', 'دفعة بعد الأرضيات', 'دفعة التسليم'].forEach(nm => pr.payments.push({ id: uid(), name: nm, amount: each, due: '', paid: false }));
    save(); route(); toast('قُسمت الميزانية على 4 دفعات');
  } else if (act === 'paydone') { const pr = p(); pr.payments[+ix].paid = true; pr.payments[+ix].paidDate = today(); save(); route(); toast('سُجلت الدفعة');
  } else if (act === 'paydel') { const pr = p(); pr.payments.splice(+ix, 1); save(); route();
  } else if (act === 'photodel') { const pr = p(); pr.photos = pr.photos.filter(x => x.id !== ix); save(); route(); toast('حُذفت الصورة');
  } else if (act === 'noteadd') {
    const pr = p(); const tx = ($('#note-text') || {}).value.trim();
    if (!tx) return;
    pr.notes.unshift({ text: tx, date: today() }); save();
    if (typeof accSave === 'function') accSave('spt-notes', 1);
    route();
  } else if (act === 'notedel') { const pr = p(); pr.notes.splice(+ix, 1); save(); route();
  } else if (act === 'wadd') {
    const pr = p(); const nm = ($('#wk-name') || {}).value.trim(), wg = num(($('#wk-wage') || {}).value);
    if (!nm || !wg) { toast('اكتب الاسم واليومية'); return; }
    pr.workers.push({ id: uid(), name: nm, trade: ($('#wk-trade') || {}).value.trim(), wage: wg });
    save(); route();
  } else if (act === 'att' || act === 'attd') {
    const pr = p(); const date = act === 'att' ? today() : ix, wid = act === 'att' ? ix : parts[2];
    const wid2 = act === 'att' ? ix : parts[2], dt = act === 'att' ? today() : parts[3];
    const a = pr.attendance[wid2] = pr.attendance[wid2] || {};
    a[dt] = !a[dt]; save(); route();
  } else if (act === 'wagepay') {
    const pr = p(); const w = pr.workers.find(x => x.id === ix); if (!w) return;
    const due = workerDays(pr, w.id) * w.wage - workerPaid(pr, w.id);
    const v = prompt('المبلغ المصروف لـ ' + w.name + ' (المستحق ' + fmt(due) + ' ج):', due > 0 ? due : '');
    if (v == null) return;
    pr.wagePaid.push({ wid: w.id, amount: num(v), date: today() }); save(); route(); toast('سُجل الصرف');
  } else if (act === 'wdel') { const pr = p(); pr.workers = pr.workers.filter(x => x.id !== ix); save(); route();
  } else if (act === 'whist') { const pr = p(); $('#wk-hist').innerHTML = workerHistoryHtml(pr);
  } else if (act === 'wsum') {
    const pr = p();
    const lines = ['كشف أجور عمال «' + pr.name + '» - ' + today(), ''];
    pr.workers.forEach(w => lines.push('• ' + w.name + ' (' + (w.trade || '-') + '): حضر ' + workerDays(pr, w.id) + ' يوم × ' + fmt(w.wage) + ' ج، صُرف ' + fmt(workerPaid(pr, w.id)) + ' ج، مستحق ' + fmt(workerDays(pr, w.id) * w.wage - workerPaid(pr, w.id)) + ' ج'));
    const txt = lines.join('\n');
    const done = () => toast('نُسخ الكشف');
    if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done, () => prompt('انسخ النص:', txt));
    else prompt('انسخ النص:', txt);
  }
});
/* stage done toggles */
document.addEventListener('change', e => {
  const n = e.target.closest && e.target.closest('[data-q6c]');
  if (n) {
    const parts = n.dataset.q6c.split(':');
    if (parts[0] === 'stage') {
      const pr = ensureP6(store.projects.find(x => x.id === parts[1]));
      if (pr && pr.stages[+parts[2]]) { pr.stages[+parts[2]].done = n.checked; save(); route(); }
    }
    return;
  }
  const f = e.target.closest && e.target.closest('#ph6-file');
  if (f && f.files && f.files[0]) photoLoad6(f.files[0], f.dataset.pid);
});
