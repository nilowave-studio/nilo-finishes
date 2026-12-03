/* Nilo Finishes - part 21 (v1.23.0): leftover-materials tracker, change-order
   log, flat paint-color log, material price-history chart. */
'use strict';

function ensure21() {
  if (!store.leftovers) store.leftovers = [];
  if (!store.changeOrders) store.changeOrders = [];
  if (!store.colorLog) store.colorLog = [];
  if (store.leftRate == null) store.leftRate = 50;
}
function money21(n) { return Math.round(n).toLocaleString('en-US'); }
function projOptions21(sel) {
  return '<option value="">بدون مشروع</option>' + (store.projects || []).map(p =>
    '<option value="' + esc(p.id) + '"' + (sel === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>').join('');
}
function projName21(id) { const p = (store.projects || []).find(x => x.id === id); return p ? p.name : ''; }

/* ---------- 1. leftover materials tracker ---------- */
function viewLeftovers() {
  ensure21();
  const rows = store.leftovers.slice().reverse().map(l =>
    '<li><div class="grow"><b>' + esc(l.name) + '</b><br><small>' + l.qty + ' ' + esc(l.unit) + ' × ' + money21(l.price) + ' ج' +
    (l.project ? ' · ' + esc(projName21(l.project)) : '') + ' · ' + esc(l.date) + '</small></div>' +
    '<b>' + money21(l.qty * l.price) + ' ج</b>' +
    '<button type="button" class="icon-btn" data-q21="lodel:' + l.id + '">' + icon('trash') + '</button></li>').join('');
  const total = store.leftovers.reduce((s, l) => s + l.qty * l.price, 0);
  const resale = total * num(store.leftRate) / 100;
  return pg('بواقي الخامات',
    '<p class="muted">الخامات الباقية بعد كل مشروع: قيمتها بسعر الشراء، وتقدير ما تعود به لو بعتها. البيانات على جهازك.</p>' +
    '<div class="card"><div class="two">' +
    '<label class="fld"><span>الخامة</span><input id="lo-name" placeholder="مثال: سيراميك أرضيات"></label>' +
    '<label class="fld"><span>الوحدة</span><select id="lo-unit" class="sel"><option>قطعة</option><option>متر</option><option>م²</option><option>شيكارة</option><option>كيلو</option><option>علبة</option><option>لفة</option></select></label></div>' +
    '<div class="two">' +
    '<label class="fld"><span>الكمية</span><input id="lo-qty" type="number" min="0" inputmode="decimal"></label>' +
    '<label class="fld"><span>سعر شراء الوحدة (ج)</span><input id="lo-price" type="number" min="0" inputmode="decimal"></label></div>' +
    '<label class="fld"><span>من مشروع</span><select id="lo-proj" class="sel">' + projOptions21() + '</select></label>' +
    '<button type="button" class="btn primary" data-q21="loadd">أضف البواقي</button></div>' +
    '<div class="stats"><div class="stat"><small>قيمة البواقي بسعر الشراء</small><b>' + money21(total) + ' ج</b><em>' + store.leftovers.length + ' بند</em></div>' +
    '<div class="stat"><small>تقدير البيع (' + num(store.leftRate) + '%)</small><b>' + money21(resale) + ' ج</b><em>لو بعتها</em></div></div>' +
    '<div class="card"><label class="fld"><span>نسبة تقدير البيع من سعر الشراء %</span><input id="lo-rate" type="number" min="0" max="100" inputmode="decimal" value="' + num(store.leftRate) + '" data-q21input="lo-rate"></label></div>' +
    (rows ? '<div class="card"><div class="card-h"><h3>البواقي المسجلة</h3><span class="chip">' + store.leftovers.length + '</span></div><ul class="list">' + rows + '</ul></div>'
      : '<div class="card"><p class="muted" style="margin:0">لا بواقي مسجلة بعد.</p></div>'));
}

/* ---------- 2. change-order log ---------- */
function viewChangeOrders() {
  ensure21();
  const byProj = {};
  store.changeOrders.forEach(c => { if (c.status === 'مقبول') byProj[c.project] = (byProj[c.project] || 0) + num(c.cost); });
  const sums = Object.keys(byProj).filter(k => byProj[k]).map(k =>
    '<div class="stat"><small>' + esc(projName21(k) || 'بدون مشروع') + '</small><b>' + (byProj[k] > 0 ? '+' : '') + money21(byProj[k]) + ' ج</b><em>أوامر تغيير مقبولة</em></div>').join('');
  const rows = store.changeOrders.slice().reverse().map(c => {
    const txt = 'أمر تغيير - ' + (projName21(c.project) || 'بدون مشروع') + ':\n' + c.desc + '\nأثر التكلفة: ' + (num(c.cost) >= 0 ? '+' : '') + money21(c.cost) + ' ج\nالحالة: ' + c.status;
    return '<li><div class="grow"><b>' + esc(c.desc) + '</b><br><small>' + esc(projName21(c.project) || 'بدون مشروع') + ' · ' + esc(c.date) + ' · ' + esc(c.status) + '</small></div>' +
      '<b>' + (num(c.cost) >= 0 ? '+' : '') + money21(c.cost) + ' ج</b>' +
      '<a class="btn ghost small" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(txt) + '">أرسل</a>' +
      '<button type="button" class="icon-btn" data-q21="codel:' + c.id + '">' + icon('trash') + '</button></li>';
  }).join('');
  return pg('سجل أوامر التغيير',
    '<p class="muted">كل تعديل على نطاق الشغل بعد الاتفاق: وصفه وأثره على التكلفة وحالة موافقة العميل، مع ملخص جاهز للإرسال واتساب.</p>' +
    '<div class="card">' +
    '<label class="fld"><span>المشروع</span><select id="co-proj" class="sel">' + projOptions21() + '</select></label>' +
    '<label class="fld"><span>وصف التغيير</span><input id="co-desc" placeholder="مثال: إضافة برواز جبس لسقف الرسيبشن"></label>' +
    '<div class="two">' +
    '<label class="fld"><span>أثر التكلفة (ج) - موجب زيادة / سالب خصم</span><input id="co-cost" type="number" inputmode="decimal"></label>' +
    '<label class="fld"><span>الحالة</span><select id="co-status" class="sel"><option>معلق</option><option>مقبول</option><option>مرفوض</option></select></label></div>' +
    '<button type="button" class="btn primary" data-q21="coadd">سجّل أمر التغيير</button></div>' +
    (sums ? '<div class="stats">' + sums + '</div>' : '') +
    (rows ? '<div class="card"><div class="card-h"><h3>السجل</h3><span class="chip">' + store.changeOrders.length + '</span></div><ul class="list">' + rows + '</ul></div>'
      : '<div class="card"><p class="muted" style="margin:0">لا أوامر تغيير بعد.</p></div>'));
}

/* ---------- 3. flat paint-color log ---------- */
function viewColorLog() {
  ensure21();
  const rooms = {};
  store.colorLog.forEach(c => { (rooms[c.room] = rooms[c.room] || []).push(c); });
  const groups = Object.keys(rooms).sort().map(room =>
    '<div class="card"><div class="card-h"><h3>' + esc(room) + '</h3><span class="chip">' + rooms[room].length + '</span></div><ul class="list">' +
    rooms[room].map(c =>
      '<li><div class="grow"><b>' + esc(c.name || c.code) + '</b>' + (c.name && c.code ? ' <small>(' + esc(c.code) + ')</small>' : '') +
      '<br><small>' + esc(c.brand) + ' · ' + esc(c.kind) + (c.dilution ? ' · تخفيف ' + esc(c.dilution) : '') + (c.liters ? ' · ' + c.liters + ' لتر' : '') + ' · ' + esc(c.date) + '</small></div>' +
      '<button type="button" class="icon-btn" data-q21="cldel:' + c.id + '">' + icon('trash') + '</button></li>').join('') + '</ul></div>').join('');
  return pg('سجل ألوان الشقة',
    '<p class="muted">أي لون اتدهن في أي غرفة: الماركة والكود ونسبة التخفيف والكمية. عند أي إصلاح أو ترميم مستقبلًا لن تخمن اللون.</p>' +
    '<div class="card"><div class="two">' +
    '<label class="fld"><span>الغرفة</span><input id="cl-room" placeholder="مثال: غرفة النوم الرئيسية"></label>' +
    '<label class="fld"><span>الماركة</span><select id="cl-brand" class="sel"><option>جوتن</option><option>سايبس</option><option>GLC</option><option>كابسي</option><option>أخرى</option></select></label></div>' +
    '<div class="two">' +
    '<label class="fld"><span>كود اللون</span><input id="cl-code" placeholder="مثال: 1024"></label>' +
    '<label class="fld"><span>اسم اللون</span><input id="cl-name" placeholder="مثال: بيج هادئ"></label></div>' +
    '<div class="two">' +
    '<label class="fld"><span>النوع</span><select id="cl-kind" class="sel"><option>بلاستيك مائي</option><option>زيتي</option><option>لاكيه</option><option>ديكور</option></select></label>' +
    '<label class="fld"><span>الكمية (لتر)</span><input id="cl-liters" type="number" min="0" inputmode="decimal"></label></div>' +
    '<label class="fld"><span>نسبة التخفيف</span><input id="cl-dil" placeholder="مثال: 10% ماء"></label>' +
    '<button type="button" class="btn primary" data-q21="cladd">سجّل اللون</button></div>' +
    (groups || '<div class="card"><p class="muted" style="margin:0">لا ألوان مسجلة بعد.</p></div>'));
}

/* ---------- 4. material price-history chart ---------- */
function viewPriceHist() {
  ensure21();
  const names = [];
  (store.priceLog || []).forEach(l => { if (l.itemName && names.indexOf(l.itemName) < 0) names.push(l.itemName); });
  if (!names.length) return pg('منحنى أسعار الخامات',
    '<div class="card"><p class="muted" style="margin:0">لا أسعار مسجلة بعد. سجّل أسعار المخازن أولًا من أداة «سجل الأسعار الميداني» وستظهر هنا حركة كل خامة.</p></div>');
  const sel = store._phItem && names.indexOf(store._phItem) >= 0 ? store._phItem : names[0];
  const pts = (store.priceLog || []).filter(l => l.itemName === sel).sort((a, b) => a.date < b.date ? -1 : 1);
  let chart = '<p class="muted">سعر واحد فقط مسجل لهذه الخامة - سجّل السعر مرة أخرى لاحقًا ليظهر المنحنى.</p>';
  let stats = '';
  if (pts.length >= 2) {
    const W = 340, H = 140, P = 18;
    const min = Math.min.apply(null, pts.map(p => p.price)), max = Math.max.apply(null, pts.map(p => p.price));
    const span = Math.max(1, max - min);
    const stepX = (W - 2 * P) / (pts.length - 1);
    const xy = pts.map((p, i) => (P + i * stepX).toFixed(1) + ',' + (H - P - ((p.price - min) / span) * (H - 2 * P)).toFixed(1));
    const dots = pts.map((p, i) => '<circle cx="' + xy[i].split(',')[0] + '" cy="' + xy[i].split(',')[1] + '" r="3.5" fill="#C9A24B"/>').join('');
    chart = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto" role="img" aria-label="منحنى السعر">' +
      '<polyline points="' + xy.join(' ') + '" fill="none" stroke="#C9A24B" stroke-width="2.5" stroke-linejoin="round"/>' + dots + '</svg>';
    const first = pts[0], last = pts[pts.length - 1];
    const chg = first.price ? Math.round((last.price - first.price) / first.price * 100) : 0;
    stats = '<div class="stats"><div class="stat"><small>أول تسجيل</small><b>' + money21(first.price) + ' ج</b><em>' + esc(first.date) + '</em></div>' +
      '<div class="stat"><small>آخر تسجيل</small><b>' + money21(last.price) + ' ج</b><em>' + esc(last.date) + '</em></div>' +
      '<div class="stat"><small>التغير</small><b>' + (chg >= 0 ? '+' : '') + chg + '%</b><em>' + pts.length + ' تسجيلات</em></div></div>';
  }
  const hist = pts.slice().reverse().map(p =>
    '<li><div class="grow"><b>' + money21(p.price) + ' ج</b><br><small>' + esc(p.date) + (p.place ? ' · ' + esc(p.place) : '') + '</small></div></li>').join('');
  return pg('منحنى أسعار الخامات',
    '<p class="muted">تطور سعر أي خامة وثّقتها في سجل الأسعار الميداني، على خط زمني.</p>' +
    '<div class="card"><label class="fld"><span>الخامة</span><select id="ph-item" class="sel" data-q21input="ph-item">' +
    names.map(n => '<option' + (n === sel ? ' selected' : '') + '>' + esc(n) + '</option>').join('') + '</select></label>' + chart + '</div>' +
    stats +
    '<div class="card"><div class="card-h"><h3>التسجيلات</h3><span class="chip">' + pts.length + '</span></div><ul class="list">' + hist + '</ul></div>');
}

/* ---------- router hook ---------- */
function route21(h) {
  const app = $('#app');
  if (h === 'leftovers') { app.innerHTML = viewLeftovers(); return true; }
  if (h === 'changeorders') { app.innerHTML = viewChangeOrders(); return true; }
  if (h === 'colorlog') { app.innerHTML = viewColorLog(); return true; }
  if (h === 'pricehist') { app.innerHTML = viewPriceHist(); return true; }
  return false;
}

/* ---------- actions ---------- */
document.addEventListener('input', e => {
  const k = e.target && e.target.dataset && e.target.dataset.q21input;
  if (!k) return;
  ensure21();
  if (k === 'lo-rate') { store.leftRate = num(e.target.value); save(); $('#app').innerHTML = viewLeftovers(); }
  else if (k === 'ph-item') { store._phItem = e.target.value; save(); $('#app').innerHTML = viewPriceHist(); }
});
document.addEventListener('click', e => {
  const n = e.target.closest && e.target.closest('[data-q21]');
  if (!n) return;
  const parts = n.dataset.q21.split(':'), act = parts[0];
  ensure21();
  if (act === 'loadd') {
    const name = $('#lo-name').value.trim();
    if (!name) { toast('أدخل اسم الخامة'); return; }
    const qty = num($('#lo-qty').value), price = num($('#lo-price').value);
    if (!qty || !price) { toast('أدخل الكمية وسعر الشراء'); return; }
    store.leftovers.push({ id: uid(), name, unit: $('#lo-unit').value, qty, price, project: $('#lo-proj').value, date: today() });
    save(); $('#app').innerHTML = viewLeftovers(); toast('أُضيفت البواقي');
  } else if (act === 'lodel') {
    store.leftovers = store.leftovers.filter(x => x.id !== parts[1]); save(); $('#app').innerHTML = viewLeftovers();
  } else if (act === 'coadd') {
    const desc = $('#co-desc').value.trim();
    if (!desc) { toast('أدخل وصف التغيير'); return; }
    store.changeOrders.push({ id: uid(), project: $('#co-proj').value, desc, cost: num($('#co-cost').value), status: $('#co-status').value, date: today() });
    save(); $('#app').innerHTML = viewChangeOrders(); toast('سُجل أمر التغيير');
  } else if (act === 'codel') {
    store.changeOrders = store.changeOrders.filter(x => x.id !== parts[1]); save(); $('#app').innerHTML = viewChangeOrders();
  } else if (act === 'cladd') {
    const room = $('#cl-room').value.trim();
    if (!room) { toast('أدخل اسم الغرفة'); return; }
    if (!$('#cl-code').value.trim() && !$('#cl-name').value.trim()) { toast('أدخل كود اللون أو اسمه'); return; }
    store.colorLog.push({ id: uid(), room, brand: $('#cl-brand').value, code: $('#cl-code').value.trim(), name: $('#cl-name').value.trim(), kind: $('#cl-kind').value, liters: num($('#cl-liters').value), dilution: $('#cl-dil').value.trim(), date: today() });
    save(); $('#app').innerHTML = viewColorLog(); toast('سُجل اللون');
  } else if (act === 'cldel') {
    store.colorLog = store.colorLog.filter(x => x.id !== parts[1]); save(); $('#app').innerHTML = viewColorLog();
  }
});
