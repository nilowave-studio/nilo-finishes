/* Nilo Finishes - part 17 (v1.19.0): plan & quick tools -
   quick-code material add to a project, and price-rise threshold
   alerts for project materials against your approved snapshot. */
'use strict';

/* ---------- 25) quick-code material add ---------- */
function viewQuickAdd() {
  const projs = store.projects.map(p => '<option value="' + p.id + '">' + esc(p.name) + '</option>').join('');
  if (!projs) return pg('إضافة خامة بالكود', '<div class="empty">لا مشاريع بعد. أنشئ مشروعًا من <a href="#/wizard">معالج الغرفة بغرفة</a>.</div>');
  return pg('إضافة خامة بالكود',
    '<p class="muted">كل خامة في المكتبة لها كود مختصر (مكتوب على بطاقتها). اكتبه أو ابحث بالاسم وأضفها لمشروعك بكمية وسعر المصنعية لاحقًا داخل المشروع. لا توجد قاعدة باركود تجارية؛ الكود هو معرّف الخامة في التطبيق.</p>' +
    '<div class="card"><div class="form">' +
    '<label class="fld"><span>المشروع</span><select id="qa-proj" class="sel">' + projs + '</select></label>' +
    '<label class="fld"><span>ابحث بالاسم أو الكود</span><input id="qa-q" placeholder="مثال: أسمنت أو cement-50" autocomplete="off"></label>' +
    '<div id="qa-results"></div></div></div>' +
    '<div class="card"><div class="card-h"><h3>إضافة مباشرة بالكود</h3></div><div class="form"><div class="two">' +
    '<label class="fld"><span>الكود</span><input id="qa-code" placeholder="مثال: ' + esc(ITEMS[0].id) + '" dir="ltr"></label>' +
    '<label class="fld"><span>الكمية</span><input type="number" id="qa-qty" value="1" min="0" step="any"></label></div>' +
    '<button type="button" class="btn primary" data-q17="qaadd">' + icon('plus', 'ic tiny') + ' أضف للمشروع</button></div></div>');
}
function qaRow(i) {
  return '<div class="crow"><span><b>' + esc(i.name) + '</b> <small class="muted">/ ' + esc(i.unit) + '</small><br><small class="muted" dir="ltr">' + esc(i.id) + '</small></span>' +
    '<button type="button" class="btn ghost small" data-q17="qapick:' + esc(i.id) + '">اختيار</button></div>';
}
function qaSearch() {
  const q = $('#qa-q').value.trim();
  const box = $('#qa-results');
  if (!q) { box.innerHTML = ''; return; }
  const ql = q.toLowerCase();
  const hits = ITEMS.filter(i => i.name.includes(q) || normId(i.id).includes(normId(ql))).slice(0, 6);
  box.innerHTML = hits.length ? hits.map(qaRow).join('') : '<div class="empty">لا نتائج مطابقة.</div>';
}
function qaAdd(itemId, qty) {
  const i = itemOf(itemId);
  if (!i) { toast('الكود غير معروف في المكتبة'); return; }
  const p = store.projects.find(x => x.id === $('#qa-proj').value);
  if (!p) { toast('اختر مشروعًا'); return; }
  if (!(qty > 0)) { toast('أدخل كمية صحيحة'); return; }
  p.items.push({
    key: uid(), itemId: i.id, name: i.name, unit: i.unit, phase: i.phase,
    qty: +qty.toFixed(2), qtyLabel: fmt(qty) + ' ' + i.unit,
    min: i.min, max: i.max, laborMin: 0, laborMax: 0, laborUnit: '', laborBase: 0, extra: null, date: i.date
  });
  save();
  toast('أُضيفت «' + i.name + '» إلى ' + p.name);
}

/* ---------- 26) project price-rise threshold alerts ---------- */
function viewProjAlerts() {
  const projs = store.projects.map(p => '<option value="' + p.id + '"' + (store._paProj === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>').join('');
  if (!projs) return pg('تنبيه ارتفاع أسعار خامات المشروع', '<div class="empty">لا مشاريع بعد.</div>');
  const pid = store._paProj || store.projects[0].id;
  const p = store.projects.find(x => x.id === pid);
  const th = store._paTh || 10;
  if (!store.snap) { store.snap = snapNow(); save(); }
  const rows = p.items.map(e => {
    const i = itemOf(e.itemId || (e.key || '').split('@')[0]);
    if (!i) return null;
    const o = store.snap.prices[i.id];
    if (!o) return null;
    const om = (o[0] + o[1]) / 2, cm = (i.min + i.max) / 2;
    const pct = om ? (cm - om) / om * 100 : 0;
    return { e: e, i: i, pct: pct, o: o };
  }).filter(Boolean);
  const risen = rows.filter(r => r.pct >= th).sort((a, b) => b.pct - a.pct);
  const list = risen.map(r =>
    '<li><a class="grow" href="#/item/' + r.i.id + '"><b>' + esc(r.e.name) + '</b><br><small>من ' + range(r.o[0], r.o[1]) + ' إلى ' + range(r.i.min, r.i.max) + '</small></a>' +
    '<span class="chip warn-chip">▲ ' + r.pct.toFixed(0) + '%</span></li>').join('');
  return pg('تنبيه ارتفاع أسعار خامات المشروع',
    '<p class="muted">خامات مشروعك التي ارتفع سعرها في المكتبة بأكثر من الحد الذي تضبطه، مقارنة بلقطة الأسعار المعتمدة (' + esc(store.snap.date) + ').</p>' +
    '<div class="card"><div class="form"><div class="two">' +
    '<label class="fld"><span>المشروع</span><select id="pa-proj" class="sel" data-q17change="paproj">' + projs + '</select></label>' +
    '<label class="fld"><span>حد التنبيه %</span><input type="number" id="pa-th" value="' + th + '" min="1" max="100" data-q17change="path"></label></div></div></div>' +
    '<div class="stats"><div class="stat"><small>بنود المشروع</small><b>' + rows.length + '</b></div>' +
    '<div class="stat warn"><small>تجاوزت الحد</small><b>' + risen.length + '</b><em>ارتفاع ≥ ' + th + '%</em></div></div>' +
    (risen.length ? '<div class="card"><div class="card-h"><h3>الخامات المتجاوزة</h3></div><ul class="list">' + list + '</ul></div>'
      : '<div class="card"><p class="muted" style="margin:0">لا خامات في هذا المشروع تجاوزت حد ' + th + '% منذ لقطتك المعتمدة.</p></div>') +
    '<div class="card"><small class="note">المقارنة بلقطة الأسعار التي اعتمدتها في ملخص الأسعار. حدّث اللقطة من <a href="#/summary">ملخص الأسعار</a> عندما تعتمد الوضع الجديد.</small></div>');
}

/* ---------- router hook ---------- */
function route17(h) {
  const app = $('#app');
  if (h === 'quickadd') { app.innerHTML = viewQuickAdd(); return true; }
  if (h === 'projalerts') { app.innerHTML = viewProjAlerts(); return true; }
  return false;
}

/* ---------- actions ---------- */
document.addEventListener('input', e => {
  if (e.target && e.target.id === 'qa-q') qaSearch();
});
document.addEventListener('change', e => {
  const k = e.target && e.target.dataset && e.target.dataset.q17change;
  if (k === 'paproj') { store._paProj = e.target.value; save(); $('#app').innerHTML = viewProjAlerts(); }
  else if (k === 'path') { store._paTh = Math.max(1, num(e.target.value, 10)); save(); $('#app').innerHTML = viewProjAlerts(); }
});
document.addEventListener('click', e => {
  const n = e.target.closest && e.target.closest('[data-q17]');
  if (!n) return;
  const parts = n.dataset.q17.split(':'), act = parts[0];
  if (act === 'qapick') {
    $('#qa-code').value = parts[1];
    $('#qa-code').focus();
  } else if (act === 'qaadd') {
    qaAdd($('#qa-code').value.trim(), num($('#qa-qty').value));
  }
});
