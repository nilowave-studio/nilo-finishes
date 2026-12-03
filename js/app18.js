/* Nilo Finishes - part 18 (v1.20.0): site supplies schedule, gypsum-board
   calculator, weekly client report, bathroom waterproofing calculator,
   materials transport estimate. */
'use strict';

function ensureP18(p) {
  if (!p.supplies) p.supplies = [];
}

/* ---------- 1. site supplies schedule ---------- */
function supProj() { return store.projects.find(p => p.id === store._supProj) || store.projects[0] || null; }
function viewSupplies() {
  const opts = store.projects.map(p => '<option value="' + p.id + '"' + (supProj() && p.id === supProj().id ? ' selected' : '') + '>' + esc(p.name) + '</option>').join('');
  const p = supProj();
  let body = '<div class="card"><label class="fld"><span>المشروع</span><select id="sup-proj" class="sel" data-q18change="proj">' + (opts || '<option value="">لا مشاريع</option>') + '</select></label></div>';
  if (!p) {
    return pg('جدول توريدات الموقع', '<div class="empty">أنشئ مشروعًا أولًا لتجدول توريداته.</div>');
  }
  ensureP18(p);
  const stageOpts = (p.stages && p.stages.length ? p.stages.map(s => '<option>' + esc(s.name) + '</option>').join('') : '') + '<option>أخرى</option>';
  const t = today();
  const tomorrow = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
  const rows = p.supplies.slice().sort((a, b) => a.date < b.date ? -1 : 1).map((s) => {
    const ix = p.supplies.indexOf(s);
    let chip = '';
    if (s.done) chip = '<span class="chip st-active">وصلت</span>';
    else if (s.date < t) chip = '<span class="chip s-overdue">متأخرة</span>';
    else if (s.date <= tomorrow) chip = '<span class="chip warn">تذكير: ' + (s.date === t ? 'اليوم' : 'غدًا') + '</span>';
    return '<li><div class="grow"><b>' + esc(s.item) + '</b>' + (s.qty ? ' <small>· ' + esc(s.qty) + '</small>' : '') +
      '<br><small>' + esc(s.date) + (s.stage ? ' · ' + esc(s.stage) : '') + (s.supplier ? ' · ' + esc(s.supplier) : '') + '</small></div>' +
      chip +
      '<button type="button" class="btn ghost small" data-q18="supdone:' + ix + '">' + (s.done ? 'تراجع' : 'وصلت') + '</button>' +
      '<button type="button" class="icon-btn" data-q18="supdel:' + ix + '">' + icon('trash') + '</button></li>';
  }).join('');
  const pending = p.supplies.filter(s => !s.done);
  const soon = pending.filter(s => s.date <= tomorrow).length;
  body += '<div class="stats"><div class="stat"><small>توريدات منتظرة</small><b>' + pending.length + '</b></div>' +
    '<div class="stat ' + (soon ? 'warn' : '') + '"><small>تصل اليوم أو غدًا</small><b>' + soon + '</b></div></div>' +
    '<div class="card"><div class="card-h"><h3>توريدة جديدة</h3></div>' +
    '<div class="two"><label class="fld"><span>الخامة</span><input id="sup-item" placeholder="مثال: 40 شيكارة أسمنت"></label>' +
    '<label class="fld"><span>تاريخ الوصول</span><input type="date" id="sup-date" value="' + t + '"></label></div>' +
    '<div class="two"><label class="fld"><span>المرحلة</span><select id="sup-stage" class="sel">' + stageOpts + '</select></label>' +
    '<label class="fld"><span>الكمية / ملاحظة</span><input id="sup-qty" placeholder="اختياري"></label></div>' +
    '<label class="fld"><span>المورد (اختياري)</span><input id="sup-supplier" placeholder="مثال: مخزن الحاج سمير"></label>' +
    '<button type="button" class="btn primary" data-q18="supadd">أضِف التوريدة</button></div>' +
    (rows ? '<div class="card"><div class="card-h"><h3>الجدول</h3><span class="chip">' + p.supplies.length + '</span></div><ul class="list">' + rows + '</ul></div>'
      : '<div class="card"><p class="muted" style="margin:0">لا توريدات بعد. أضف أول توريدة وسيظهر تذكير قبل يوم وصولها.</p></div>') +
    '<div class="card"><small class="note">التوريدات المنتظرة التي يحل موعدها اليوم أو غدًا تُعلَّم تلقائيًا، وما فات موعده دون تسليم يظهر متأخرًا.</small></div>';
  return pg('جدول توريدات الموقع', body);
}

/* ---------- 2. gypsum-board calculator ---------- */
function viewGypsum() {
  const g = store._gypsum || (store._gypsum = { area: 10, waste: 10, per: 13 });
  const area = num(g.area), waste = Math.min(50, num(g.waste)), per = num(g.per);
  const eff = area * (1 + waste / 100);
  const boards = Math.ceil(eff / 2.88);                    // 2.4 x 1.2 m board
  const omegaLen = eff * 2.5;                              // linear m of omega per m2 (40cm grid, both ways ~)
  const omega = Math.ceil(omegaLen / 3);                   // 3 m pieces
  const cChan = Math.ceil(per / 3);                        // perimeter C-channel, 3 m pieces
  const screws = Math.ceil(eff * 15);                      // drywall screws per m2
  const anchors = Math.ceil(eff * 1.2);                    // ceiling anchors
  const paste = Math.ceil(eff / 25);                       // joint compound 25kg per 25m2
  const tape = Math.ceil(eff * 1.4);                       // joint tape linear m
  return pg('حاسبة الجبس بورد',
    '<p class="muted">كميات ألواح الجبس بورد والشاسيه المعدني لسقف أو حائط - أرقام استرشادية تختلف حسب التصميم.</p>' +
    '<div class="card"><div class="two">' +
    '<label class="fld"><span>المساحة (م²)</span><input type="number" id="gy-area" min="0" inputmode="decimal" value="' + area + '" data-q18input="gy-area"></label>' +
    '<label class="fld"><span>الهالك %</span><input type="number" id="gy-waste" min="0" max="50" value="' + waste + '" data-q18input="gy-waste"></label></div>' +
    '<label class="fld"><span>المحيط (م ط) - لشاسيه السي المحيطي</span><input type="number" id="gy-per" min="0" inputmode="decimal" value="' + per + '" data-q18input="gy-per"></label></div>' +
    '<div class="stats"><div class="stat"><small>ألواح 2.4×1.2</small><b>' + boards + '</b><em>لوح</em></div>' +
    '<div class="stat"><small>شاسيه أوميجا 3م</small><b>' + omega + '</b><em>' + Math.round(omegaLen) + ' م ط</em></div></div>' +
    '<div class="card"><ul class="list">' +
    '<li><div class="grow"><b>شاسيه سي محيطي 3م</b><br><small>على محيط ' + per + ' م</small></div><b>' + cChan + '</b></li>' +
    '<li><div class="grow"><b>مسامير جبس</b><br><small>≈15 للمتر المربع</small></div><b>' + screws + '</b></li>' +
    '<li><div class="grow"><b>فشور تعليق</b><br><small>≈1.2 للمتر المربع</small></div><b>' + anchors + '</b></li>' +
    '<li><div class="grow"><b>معجون فواصل 25كجم</b><br><small>شيكارة لكل ~25 م²</small></div><b>' + paste + '</b></li>' +
    '<li><div class="grow"><b>شريط فواصل</b><br><small>≈1.4 م ط للمتر المربع</small></div><b>' + tape + ' م</b></li></ul></div>' +
    '<div class="card"><small class="note">استرشادي: المعدلات للأسقف المسطحة البسيطة بشبكة 40 سم. الأسقف متعددة المستويات والكرانيش تحتاج زيادة حسب الرسم.</small></div>');
}

/* ---------- 3. weekly client report ---------- */
function viewClientReport() {
  const opts = store.projects.map(p => '<option value="' + p.id + '"' + (store._repProj === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>').join('');
  const p = store.projects.find(x => x.id === store._repProj) || store.projects[0];
  if (!p) return pg('تقرير العميل الأسبوعي', '<div class="empty">أنشئ مشروعًا وسجّل يومية الموقع أولًا.</div>');
  ensureP13(p);
  const to = today();
  const from = new Date(Date.now() - 6 * 864e5).toISOString().slice(0, 10);
  const logs = p.dayLog.filter(l => l.date >= from && l.date <= to).sort((a, b) => a.date < b.date ? -1 : 1);
  const exps = p.expenses.filter(x => x.date >= from && x.date <= to);
  const expTotal = exps.reduce((s, x) => s + x.amount, 0);
  const lastPct = logs.slice().reverse().find(l => l.pct);
  const openIssues = p.issues.filter(i => !i.fixed).length;
  const lines = [];
  lines.push('تقرير أسبوعي - مشروع ' + p.name);
  lines.push('الفترة: ' + from + ' إلى ' + to);
  if (lastPct) lines.push('نسبة الإنجاز: ' + lastPct.pct + '%');
  lines.push('');
  lines.push('ما أُنجز هذا الأسبوع:');
  if (logs.length) logs.forEach(l => lines.push('- ' + l.date + ': ' + l.text));
  else lines.push('- لا يوميات مسجلة هذا الأسبوع.');
  if (exps.length) { lines.push(''); lines.push('مصاريف الأسبوع: ' + exps.length + ' عملية بإجمالي ' + expTotal + ' ج'); }
  if (openIssues) { lines.push(''); lines.push('ملاحظات قيد المعالجة: ' + openIssues); }
  lines.push('');
  lines.push('أطيب التحيات');
  const txt = lines.join('\n');
  return pg('تقرير العميل الأسبوعي',
    '<p class="muted">ملخص آخر 7 أيام من يومية الموقع ومصاريفها، جاهز للنسخ أو الإرسال واتساب.</p>' +
    '<div class="card"><label class="fld"><span>المشروع</span><select id="rep-proj" class="sel" data-q18change="repproj">' + opts + '</select></label></div>' +
    '<div class="card"><div class="card-h"><h3>نص التقرير</h3><span class="chip">' + logs.length + ' يومية</span></div>' +
    '<pre class="output" id="rep-text" style="white-space:pre-wrap">' + esc(txt) + '</pre>' +
    '<div class="actions"><button type="button" class="btn primary" data-q18="repcopy">انسخ التقرير</button>' +
    '<a class="btn ghost" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(txt) + '">أرسل واتساب</a></div></div>' +
    '<div class="card"><small class="note">يُجمَّع التقرير من دفتر يومية الموقع ومصاريف الموقع لنفس المشروع. راجع النص قبل الإرسال.</small></div>');
}

/* ---------- 4. bathroom waterproofing calculator ---------- */
function viewWaterproof() {
  const w = store._wproof || (store._wproof = { area: 4, per: 8, h: 0.3, coats: 2, rate: 1.5, baths: 1 });
  const area = num(w.area), per = num(w.per), h = num(w.h, 0.3), coats = Math.max(1, Math.round(num(w.coats, 2))), rate = num(w.rate, 1.5), baths = Math.max(1, Math.round(num(w.baths, 1)));
  const surfOne = area + per * h;
  const surf = surfOne * baths;
  const kg = surf * coats * rate;
  const bags = Math.ceil(kg / 25);
  const silicone = baths * 2;
  return pg('حاسبة عزل الحمامات',
    '<p class="muted">كمية العزل الأسمنتي للأرضية وجوار الحوائط - أرقام استرشادية تختلف حسب المنتج.</p>' +
    '<div class="card"><div class="two">' +
    '<label class="fld"><span>مساحة أرضية الحمام (م²)</span><input type="number" id="wp-area" min="0" inputmode="decimal" value="' + area + '" data-q18input="wp-area"></label>' +
    '<label class="fld"><span>محيط الأرضية (م ط)</span><input type="number" id="wp-per" min="0" inputmode="decimal" value="' + per + '" data-q18input="wp-per"></label></div>' +
    '<div class="two">' +
    '<label class="fld"><span>ارتفاع العزل على الحوائط (م)</span><input type="number" id="wp-h" min="0" step="0.1" inputmode="decimal" value="' + h + '" data-q18input="wp-h"></label>' +
    '<label class="fld"><span>عدد الحمامات</span><input type="number" id="wp-baths" min="1" inputmode="numeric" value="' + baths + '" data-q18input="wp-baths"></label></div>' +
    '<div class="two">' +
    '<label class="fld"><span>عدد الطبقات</span><input type="number" id="wp-coats" min="1" max="4" inputmode="numeric" value="' + coats + '" data-q18input="wp-coats"></label>' +
    '<label class="fld"><span>معدل الاستهلاك (كجم/م²/طبقة)</span><input type="number" id="wp-rate" min="0" step="0.1" inputmode="decimal" value="' + rate + '" data-q18input="wp-rate"></label></div></div>' +
    '<div class="stats"><div class="stat"><small>مساحة العزل الكلية</small><b>' + surf.toFixed(1) + '</b><em>م² (' + coats + ' طبقات)</em></div>' +
    '<div class="stat"><small>العزل المطلوب</small><b>' + Math.ceil(kg) + '</b><em>كجم</em></div></div>' +
    '<div class="card"><ul class="list">' +
    '<li><div class="grow"><b>شكاير عزل أسمنتي 25كجم</b><br><small>' + Math.ceil(kg) + ' كجم إجمالًا</small></div><b>' + bags + '</b></li>' +
    '<li><div class="grow"><b>سيليكون/معجون أكريليك للأركان</b><br><small>≈2 عبوة لكل حمام</small></div><b>' + silicone + '</b></li></ul></div>' +
    '<div class="card"><small class="note">استرشادي: اتبع نشرة المنتج لمعدل الاستهلاك الفعلي، واختبر ملء الحوض قبل التبليط.</small></div>');
}

/* ---------- 5. materials transport estimate ---------- */
function viewTransport() {
  const r = store._trans || (store._trans = { veh: 'half', km: 15, rate: 0, workers: 2, wage: 300, floors: 0, floorRate: 50, winch: 0 });
  const VEHS = { toktok: ['توك توك / ربع نقل', 250, 10], half: ['نصف نقل', 500, 15], full: ['نقل كبير', 900, 25], trilla: ['تريلا / جامبو', 1800, 40] };
  const km = num(r.km), workers = Math.round(num(r.workers)), wage = num(r.wage, 300), floors = Math.round(num(r.floors)), floorRate = num(r.floorRate, 50);
  const base = VEHS[r.veh] ? VEHS[r.veh][1] : 500;
  const perKm = num(r.rate) || (VEHS[r.veh] ? VEHS[r.veh][2] : 15);
  const ride = base + km * perKm;
  const labor = workers * wage;
  const lift = floors * floorRate;
  const winch = r.winch ? 800 : 0;
  const total = ride + labor + lift + winch;
  const vehOpts = Object.keys(VEHS).map(k => '<option value="' + k + '"' + (r.veh === k ? ' selected' : '') + '>' + VEHS[k][0] + ' (أجرة أساس ' + VEHS[k][1] + 'ج)</option>').join('');
  return pg('تقدير نقل وشحن الخامات',
    '<p class="muted">تكلفة تقريبية لنقل الخامات إلى موقعك - عدّل الأسعار على أسعار منطقتك.</p>' +
    '<div class="card"><label class="fld"><span>نوع العربية</span><select id="tr-veh" class="sel" data-q18change="trveh">' + vehOpts + '</select></label>' +
    '<div class="two"><label class="fld"><span>المسافة (كم)</span><input type="number" id="tr-km" min="0" inputmode="decimal" value="' + km + '" data-q18input="tr-km"></label>' +
    '<label class="fld"><span>سعر الكيلو (ج)</span><input type="number" id="tr-rate" min="0" inputmode="numeric" value="' + perKm + '" data-q18input="tr-rate"></label></div>' +
    '<div class="two"><label class="fld"><span>عمال تحميل وتنزيل</span><input type="number" id="tr-workers" min="0" inputmode="numeric" value="' + workers + '" data-q18input="tr-workers"></label>' +
    '<label class="fld"><span>أجر العامل (ج)</span><input type="number" id="tr-wage" min="0" inputmode="numeric" value="' + wage + '" data-q18input="tr-wage"></label></div>' +
    '<div class="two"><label class="fld"><span>رفع يدوي (أدوار)</span><input type="number" id="tr-floors" min="0" inputmode="numeric" value="' + floors + '" data-q18input="tr-floors"></label>' +
    '<label class="fld"><span>سعر الدور (ج)</span><input type="number" id="tr-floorRate" min="0" inputmode="numeric" value="' + floorRate + '" data-q18input="tr-floorRate"></label></div>' +
    '<label class="fld"><span><input type="checkbox" id="tr-winch" ' + (r.winch ? 'checked' : '') + ' data-q18change="trwinch"> ونش رفع (+800ج استرشادي)</span></label></div>' +
    '<div class="stats"><div class="stat"><small>الإجمالي التقديري</small><b>' + money(total) + '</b><em>استرشادي</em></div></div>' +
    '<div class="card"><ul class="list">' +
    '<li><div class="grow"><b>أجرة النقل</b><br><small>' + base + ' أساس + ' + km + 'كم × ' + perKm + 'ج</small></div><b>' + money(ride) + '</b></li>' +
    (labor ? '<li><div class="grow"><b>عمال التحميل</b><br><small>' + workers + ' × ' + wage + 'ج</small></div><b>' + money(labor) + '</b></li>' : '') +
    (lift ? '<li><div class="grow"><b>رفع يدوي</b><br><small>' + floors + ' دور × ' + floorRate + 'ج</small></div><b>' + money(lift) + '</b></li>' : '') +
    (winch ? '<li><div class="grow"><b>ونش رفع</b><br><small>استرشادي</small></div><b>' + money(winch) + '</b></li>' : '') +
    '</ul></div>' +
    '<div class="card"><small class="note">تقدير استرشادي فقط؛ الأسعار الفعلية تختلف بالمحافظة والموسم وحالة الطريق.</small></div>');
}

/* ---------- router hook ---------- */
function route18(h) {
  const app = $('#app');
  if (h === 'supplies') { app.innerHTML = viewSupplies(); return true; }
  if (h === 'gypsum') { app.innerHTML = viewGypsum(); return true; }
  if (h === 'clientreport') { app.innerHTML = viewClientReport(); return true; }
  if (h === 'waterproof') { app.innerHTML = viewWaterproof(); return true; }
  if (h === 'transport') { app.innerHTML = viewTransport(); return true; }
  return false;
}

/* ---------- actions ---------- */
document.addEventListener('change', e => {
  const k = e.target && e.target.dataset && e.target.dataset.q18change;
  if (!k) return;
  if (k === 'proj') { store._supProj = e.target.value; save(); $('#app').innerHTML = viewSupplies(); }
  else if (k === 'repproj') { store._repProj = e.target.value; save(); $('#app').innerHTML = viewClientReport(); }
  else if (k === 'trveh') { store._trans.veh = e.target.value; store._trans.rate = 0; save(); $('#app').innerHTML = viewTransport(); }
  else if (k === 'trwinch') { store._trans.winch = e.target.checked ? 1 : 0; save(); $('#app').innerHTML = viewTransport(); }
});
document.addEventListener('input', e => {
  const k = e.target && e.target.dataset && e.target.dataset.q18input;
  if (!k) return;
  const map = { 'gy-area': ['_gypsum', 'area'], 'gy-waste': ['_gypsum', 'waste'], 'gy-per': ['_gypsum', 'per'],
    'wp-area': ['_wproof', 'area'], 'wp-per': ['_wproof', 'per'], 'wp-h': ['_wproof', 'h'], 'wp-coats': ['_wproof', 'coats'], 'wp-rate': ['_wproof', 'rate'], 'wp-baths': ['_wproof', 'baths'],
    'tr-km': ['_trans', 'km'], 'tr-rate': ['_trans', 'rate'], 'tr-workers': ['_trans', 'workers'], 'tr-wage': ['_trans', 'wage'], 'tr-floors': ['_trans', 'floors'], 'tr-floorRate': ['_trans', 'floorRate'] };
  const m = map[k];
  if (!m) return;
  if (!store[m[0]]) store[m[0]] = {};
  store[m[0]][m[1]] = e.target.value;
  save();
  if (k.startsWith('gy-')) $('#app').innerHTML = viewGypsum();
  else if (k.startsWith('wp-')) $('#app').innerHTML = viewWaterproof();
  else if (k.startsWith('tr-')) $('#app').innerHTML = viewTransport();
});
document.addEventListener('click', e => {
  const n = e.target.closest && e.target.closest('[data-q18]');
  if (!n) return;
  const parts = n.dataset.q18.split(':'), act = parts[0];
  const p = supProj();
  if (act === 'supadd' && p) {
    const item = $('#sup-item').value.trim(), date = $('#sup-date').value;
    if (!item || !date) { toast('أدخل الخامة وتاريخ الوصول'); return; }
    ensureP18(p);
    p.supplies.push({ item, date, stage: $('#sup-stage').value, qty: $('#sup-qty').value.trim(), supplier: $('#sup-supplier').value.trim(), done: false });
    save(); $('#app').innerHTML = viewSupplies(); toast('أُضيفت التوريدة');
  } else if (act === 'supdone' && p) {
    const s = p.supplies[+parts[1]]; if (s) { s.done = !s.done; save(); $('#app').innerHTML = viewSupplies(); }
  } else if (act === 'supdel' && p) {
    p.supplies.splice(+parts[1], 1); save(); $('#app').innerHTML = viewSupplies();
  } else if (act === 'repcopy') {
    const t = $('#rep-text').textContent;
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => toast('نُسخ التقرير'), () => toast('تعذر النسخ'));
    else toast('تعذر النسخ');
  }
});
