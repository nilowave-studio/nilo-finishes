/* Nilo Finishes - part 15 (v1.17.0): comparisons -
   item-by-item two-contractor quote duel, turnkey per-meter level
   comparison, and user-logged price comparison across cities. */
'use strict';

function s15() {
  if (!store.duel) store.duel = { rows: [] };
  if (!store.duel.rows) store.duel.rows = [];
}

/* ---------- 3) two-contractor item-by-item duel ---------- */
function viewDuel() {
  s15();
  const rows = store.duel.rows.map((r, ix) => {
    const a = num(r.a), b = num(r.b);
    let win = '';
    if (a > 0 && b > 0) win = a === b ? '<span class="chip">تعادل</span>' : (a < b ? '<span class="chip st-active">أ أرخص بـ ' + money(b - a) + '</span>' : '<span class="chip st-active">ب أرخص بـ ' + money(a - b) + '</span>');
    return '<div class="crow"><span><b>' + esc(r.name) + '</b><br><small class="muted">' + money(a) + ' / ' + money(b) + '</small></span>' + win +
      '<button type="button" class="icon-btn" data-q15="dudel:' + ix + '">' + icon('trash') + '</button></div>';
  }).join('');
  const ta = store.duel.rows.reduce((s, r) => s + num(r.a), 0), tb = store.duel.rows.reduce((s, r) => s + num(r.b), 0);
  const totals = store.duel.rows.length ? '<div class="stats" style="margin-top:10px">' +
    '<div class="stat"><small>إجمالي عرض أ</small><b>' + money(ta) + '</b></div>' +
    '<div class="stat"><small>إجمالي عرض ب</small><b>' + money(tb) + '</b></div>' +
    (ta && tb ? '<div class="stat warn"><small>الأرخص إجمالًا</small><b>' + (ta === tb ? 'تعادل' : (ta < tb ? 'عرض أ' : 'عرض ب')) + '</b><em>فرق ' + money(Math.abs(ta - tb)) + '</em></div>' : '') + '</div>' : '';
  return pg('مقارنة عرضين بندًا ببند',
    '<p class="muted">سجّل نفس البند من مقاولين اثنين وقارن سعر بسعر - تُحفظ على جهازك.</p>' +
    '<div class="card"><div class="card-h"><h3>أضف بندًا</h3></div>' +
    '<label class="fld"><span>البند</span><input id="du-name" placeholder="مثال: محارة الحمام الرئيسي"></label>' +
    '<div class="two"><label class="fld"><span>سعر المقاول أ (ج)</span><input type="number" id="du-a" min="0" placeholder="0"></label>' +
    '<label class="fld"><span>سعر المقاول ب (ج)</span><input type="number" id="du-b" min="0" placeholder="0"></label></div>' +
    '<button type="button" class="btn primary" data-q15="duadd">' + icon('plus', 'ic tiny') + ' أضف للمقارنة</button></div>' +
    (store.duel.rows.length ? '<div class="card"><div class="card-h"><h3>المقارنة</h3><button type="button" class="btn ghost small" data-q15="duclear">مسح الكل</button></div>' + rows + totals + '</div>'
      : '<div class="empty">لا بنود بعد. أضف نفس البند بسعر العرضين وستظهر المقارنة.</div>'));
}

/* ---------- 27) turnkey per-meter level comparison ---------- */
function viewLvlCmp() {
  const opts = GOVS.map((g, ix) => '<option value="' + ix + '">' + esc(g.name) + '</option>').join('');
  return pg('مقارنة مستويات التشطيب',
    '<p class="muted">سعر المتر على المفتاح في المستويين المنشورين جنبًا إلى جنب لنفس المدينة.</p>' +
    '<div class="card"><div class="form"><div class="two">' +
    '<label class="fld"><span>المدينة</span><select id="lc-gov" class="sel">' + opts + '</select></label>' +
    '<label class="fld"><span>المساحة (م²)</span><input type="number" id="lc-area" value="120" min="10"></label></div>' +
    '<button type="button" class="btn primary big" id="lc-go">قارن المستويين</button></div></div>' +
    '<div id="lc-result"></div>');
}
function runLvlCmp() {
  const g = GOVS[+$('#lc-gov').value], area = Math.max(10, num($('#lc-area').value, 120));
  const s = g.superLux, l = g.luxury;
  const diffMin = l[0] - s[0], diffMax = l[1] - s[1];
  $('#lc-result').innerHTML = '<div class="card welcome"><div class="card-h"><h3>' + esc(g.name) + '</h3></div><div class="stats">' +
    '<div class="stat"><small>سوبر لوكس</small><b>' + range(s[0], s[1]) + '</b><em>للمتر - إجمالي ' + range(s[0] * area, s[1] * area) + '</em></div>' +
    '<div class="stat warn"><small>لوكس</small><b>' + range(l[0], l[1]) + '</b><em>للمتر - إجمالي ' + range(l[0] * area, l[1] * area) + '</em></div>' +
    '<div class="stat"><small>فرق المستوى</small><b>' + range(diffMin, diffMax) + '</b><em>للمتر ≈ ' + Math.round((diffMin + diffMax) / 2 / ((s[0] + s[1]) / 2) * 100) + '% زيادة</em></div></div>' +
    '<small>' + esc(GOV_NOTE) + '</small></div>';
}

/* ---------- 9) logged prices across cities ---------- */
function viewCityCmp() {
  s15();
  const supCity = {};
  (store.suppliers || []).forEach(sp => { if (sp.name && sp.gov) supCity[sp.name.trim()] = sp.gov.trim(); });
  const byItem = {};
  (store.priceLog || []).forEach(l => {
    const k = l.itemId || l.itemName;
    (byItem[k] = byItem[k] || []).push(l);
  });
  const cards = Object.keys(byItem).map(k => {
    const logs = byItem[k];
    const latest = {};
    logs.forEach(l => { const pl = l.place || 'بدون مكان'; if (!latest[pl] || l.date >= latest[pl].date) latest[pl] = l; });
    const entries = Object.keys(latest).map(pl => latest[pl]);
    const byCity = {};
    entries.forEach(l => { const c = supCity[(l.place || '').trim()] || ''; (byCity[c] = byCity[c] || []).push(l); });
    const cities = Object.keys(byCity).filter(c => c);
    if (!cities.length) return '';
    const name = logs[0].itemName || (itemOf(logs[0].itemId) || {}).name || 'خامة';
    const unit = logs[0].unit || '';
    const rows = cities.sort((a, b) => Math.min.apply(null, byCity[a].map(x => x.price)) - Math.min.apply(null, byCity[b].map(x => x.price))).map(c => {
      const best = byCity[c].slice().sort((x, y) => x.price - y.price)[0];
      return '<tr><td>' + esc(c) + '</td><td>' + esc(best.place || '') + '</td><td class="num"><b>' + money(best.price) + '</b> <small>/ ' + esc(unit) + '</small></td></tr>';
    }).join('');
    const noCity = byCity[''] ? '<small class="muted">أماكن بدون مدينة مسجلة: ' + byCity[''].map(l => esc(l.place || '')).join('، ') + '</small>' : '';
    return '<div class="card"><div class="card-h"><h3>' + esc(name) + '</h3></div>' +
      '<div class="table-wrap" style="border:0"><table class="tbl"><thead><tr><th>المدينة</th><th>أرخص مكان فيها</th><th class="num">السعر</th></tr></thead><tbody>' + rows + '</tbody></table></div>' + noCity + '</div>';
  }).join('');
  return pg('مقارنة الأسعار بين المدن',
    '<p class="muted">أسعارك المسجلة في <a href="#/pricelog">سجل الأسعار</a> مجمعة بمدينة كل مورد من <a href="#/suppliers">دليل الموردين</a> - أرخص مدينة أولًا. بيانات من تسجيلك أنت وليست مؤشر سوق.</p>' +
    (cards || '<div class="empty">لا بيانات كافية بعد: سجّل سعر الخامة في سجل الأسعار باسم مورد له مدينة في دليل الموردين، وستظهر المقارنة بين المدن هنا.</div>'));
}

/* ---------- router hook ---------- */
function route15(h) {
  const app = $('#app');
  if (h === 'duel') { app.innerHTML = viewDuel(); return true; }
  if (h === 'lvlcmp') { app.innerHTML = viewLvlCmp(); return true; }
  if (h === 'citycmp') { app.innerHTML = viewCityCmp(); return true; }
  return false;
}

/* ---------- actions ---------- */
document.addEventListener('click', e => {
  if (e.target && e.target.id === 'lc-go') { runLvlCmp(); return; }
  const n = e.target.closest && e.target.closest('[data-q15]');
  if (!n) return;
  const parts = n.dataset.q15.split(':');
  const act = parts[0];
  if (act === 'duadd') {
    const name = $('#du-name').value.trim();
    const a = num($('#du-a').value), b = num($('#du-b').value);
    if (!name || (!a && !b)) { toast('أدخل البند وسعرًا واحدًا على الأقل'); return; }
    s15();
    store.duel.rows.push({ name: name, a: a, b: b });
    save();
    $('#app').innerHTML = viewDuel();
    toast('أُضيف البند');
  } else if (act === 'dudel') {
    store.duel.rows.splice(+parts[1], 1); save();
    $('#app').innerHTML = viewDuel();
  } else if (act === 'duclear') {
    store.duel.rows = []; save();
    $('#app').innerHTML = viewDuel();
    toast('مُسحت المقارنة');
  }
});
