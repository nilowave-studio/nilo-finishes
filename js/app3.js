/* Nilo Finishes - part 3 (v1.4.0): accordions, favorites + share links, price alerts,
   price summary, glossary, tips, personal ratings, room photo recolor, contractor mode.
   Everything runs on the device. Nothing is uploaded and no emails are collected. */
'use strict';

Object.assign(IC, {
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
  share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  chev: '<path d="M6 9l6 6 6-6"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'
});

/* ---------- storage for the new features ---------- */
function s3() {
  storeInit();
  if (!Array.isArray(store.favs)) store.favs = [];
  if (!store.watch) store.watch = {};
  if (!store.ratings) store.ratings = {};
  if (!Array.isArray(store.quotes)) store.quotes = [];
  return store;
}
/* Local calendar date. toISOString() is UTC, so between midnight and 02:00 Egypt time
   it reported yesterday (BUG-010). */
function localISO(d) {
  const x = d instanceof Date ? d : new Date();
  const p2 = n => String(n).padStart(2, '0');
  return x.getFullYear() + '-' + p2(x.getMonth() + 1) + '-' + p2(x.getDate());
}
const today = () => localISO();
function mid(i) { return (i.min + i.max) / 2; }
function pctText(p) { return (p > 0 ? '+' : '') + (Math.round(p * 10) / 10) + '%'; }

/* ---------- accordion ---------- */
const ACC_KEY = 'nf-acc';
function accState() { try { return JSON.parse(localStorage.getItem(ACC_KEY)) || {}; } catch (e) { return {}; } }
function accSave(k, v) { const s = accState(); s[k] = v ? 1 : 0; try { localStorage.setItem(ACC_KEY, JSON.stringify(s)); } catch (e) {} }
function acc(key, title, body, defOpen, badge, force) {
  const st = accState();
  const open = force ? true : (key in st ? !!st[key] : !!defOpen);
  return '<section class="acc' + (open ? ' open' : '') + '"' + (force ? ' data-force="1"' : '') + ' data-acc="' + key + '">' +
    '<button type="button" class="acc-h" aria-expanded="' + open + '" data-acc-t="' + key + '"><span class="grow">' + title + '</span>' +
    (badge ? '<span class="chip">' + badge + '</span>' : '') + icon('chev', 'ic acc-chev') + '</button>' +
    '<div class="acc-b"><div class="acc-in"><div class="acc-pad">' + body + '</div></div></div></section>';
}
function accBar() {
  return '<div class="acc-bar"><button type="button" class="btn ghost small" data-acc-all="1">فتح الكل</button>' +
    '<button type="button" class="btn ghost small" data-acc-all="0">طيّ الكل</button></div>';
}
function setAcc(sec, open) {
  sec.classList.toggle('open', open);
  const b = sec.querySelector('.acc-h'); if (b) b.setAttribute('aria-expanded', open);
  if (!sec.dataset.force) accSave(sec.dataset.acc, open);
}

/* ---------- small helpers ---------- */
function backLabel(href) {
  if (!href || href === '#/tools') return 'الأدوات';
  const h = String(href).replace(/^#\/?/, '');
  if (h === '') return 'الرئيسية';
  if (h === 'projects') return 'مشاريعي';
  if (h === 'library') return 'المكتبة';
  if (h === 'more') return 'المزيد';
  if (h === 'compare') return 'قارن';
  if (h === 'search') return 'بحث';
  if (h.startsWith('project/')) return 'المشروع';
  if (h === 'site' || h.startsWith('site/') || h.startsWith('site-')) return 'إدارة الموقع';
  if (h.startsWith('item/')) return 'الخامة';
  if (h.startsWith('profits')) return 'لوحة الأرباح';
  if (h.startsWith('purchase/')) return 'المشتريات';
  return 'رجوع';
}
function pg(title, body, back) {
  return shell('<div class="page-h"><a class="btn ghost small" href="' + (back || '#/tools') + '">' + icon('back', 'ic tiny') + ' ' + backLabel(back) + '</a><h1>' + title + '</h1></div>' + body, 'tools');
}
function shareLink(hash, title) {
  const url = location.href.split('#')[0] + hash;
  if (navigator.share) { navigator.share({ title: title, url: url }).catch(() => {}); return; }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(url).then(() => toast('تم نسخ الرابط'), () => prompt('انسخ الرابط:', url));
  } else prompt('انسخ الرابط:', url);
}
function itemLi(i, extra) {
  return '<li><a class="grow" href="#/item/' + i.id + '"><b>' + esc(i.name) + '</b><br><small>' + esc(catOf(i.cat).name) + ' · ' + range(i.min, i.max) + ' / ' + esc(i.unit) + ' · ' + esc(i.date) + '</small></a>' + (extra || '') + '</li>';
}
function stars(n, attr) {
  let h = '<span class="stars-in" role="group" aria-label="التقييم">';
  for (let k = 1; k <= 5; k++) h += '<button type="button" class="star' + (k <= n ? ' on' : '') + '" data-nf="' + attr + ':' + k + '" aria-label="' + k + ' من 5">' + icon('star', 'ic') + '</button>';
  return h + '</span>';
}

/* ---------- item page extras: favorite, follow price, share, personal rating ---------- */
function itemExtras(i) { return '<div id="nf-extras">' + extrasInner(i) + '</div>'; }
function extrasInner(i) {
  s3();
  const f = store.favs.indexOf(i.id) >= 0, w = store.watch[i.id], r = store.ratings[i.id];
  return '<div class="card"><div class="row wrap">' +
    '<button type="button" class="btn small ' + (f ? 'primary' : 'ghost') + '" data-nf="fav:' + i.id + '" aria-pressed="' + f + '">' + icon('heart', 'ic tiny') + (f ? ' في المفضلة' : ' أضف للمفضلة') + '</button>' +
    '<button type="button" class="btn small ' + (w ? 'primary' : 'ghost') + '" data-nf="watch:' + i.id + '" aria-pressed="' + !!w + '">' + icon('bell', 'ic tiny') + (w ? ' أتابع سعرها' : ' تابع السعر') + '</button>' +
    '<button type="button" class="btn small ghost" data-nf="share:' + i.id + '">' + icon('share', 'ic tiny') + ' مشاركة</button></div>' +
    (w ? '<small class="note">سعر المتابعة المسجل: ' + range(w.min, w.max) + ' (' + esc(w.date) + '). ينبّهك التطبيق في صفحة تنبيهات الأسعار إذا تغير بعد تحديث الأسعار.</small>' : '') +
    '</div>' +
    '<div class="card"><div class="card-h"><h3>تقييمي الشخصي</h3>' + (r ? '<span class="chip">' + r.stars + ' / 5</span>' : '') + '</div>' +
    '<div class="row wrap">' + stars(r ? r.stars : 0, 'rate:' + i.id) + '</div>' +
    '<div class="two" style="margin-top:8px"><label class="fld"><span>الماركة التي جربتها</span><select class="sel" id="rt-brand-i">' +
    i.brands.map(b => '<option' + (r && r.brand === b ? ' selected' : '') + '>' + esc(b) + '</option>').join('') + '</select></label>' +
    '<label class="fld"><span>ملاحظتك (اختياري)</span><input id="rt-note-i" maxlength="140" value="' + esc(r ? r.note : '') + '" placeholder="مثال: غطاء ممتاز من وجهين"></label></div>' +
    '<small class="note">التقييم شخصي ومحفوظ على جهازك فقط. لا نجمع تقييمات من أحد ولا نعرض تقييمات الآخرين.</small>' +
    (r ? '<div style="margin-top:8px"><button type="button" class="btn danger small" data-nf="ratedel:' + i.id + '">حذف تقييمي</button></div>' : '') + '</div>';
}
function refreshExtras(id) {
  const i = itemOf(id), el = $('#nf-extras');
  if (i && el) el.innerHTML = extrasInner(i);
}

/* ---------- favorites + share links ---------- */
function viewFavs() {
  s3();
  const items = store.favs.map(itemOf).filter(Boolean);
  const rows = items.map(i => itemLi(i, '<button type="button" class="icon-btn" data-nf="favdel:' + i.id + '" title="إزالة" aria-label="إزالة من المفضلة">' + icon('trash') + '</button>')).join('');
  return pg('مفضلتي',
    '<p class="muted">احفظ الخامات التي تهمك، ثم شارك قائمتك برابط. من يفتح الرابط يرى القائمة نفسها بأسعارها الحالية ويضيفها لمفضلته.</p>' +
    (items.length ?
      '<div class="card"><div class="card-h"><h3>القائمة</h3><span class="chip">' + items.length + ' خامة</span></div><ul class="list">' + rows + '</ul>' +
      '<div class="row wrap" style="margin-top:10px"><button type="button" class="btn primary small" data-nf="favshare">' + icon('share', 'ic tiny') + ' مشاركة القائمة برابط</button>' +
      '<button type="button" class="btn ghost small" data-nf="favclear">إفراغ المفضلة</button></div></div>'
      : '<div class="empty">لا خامات في مفضلتك بعد. افتح أي خامة من <a href="#/library">المكتبة</a> واضغط «أضف للمفضلة».</div>'));
}
function viewShared(h) {
  const ids = h.split(',').map(decodeURIComponent).filter(x => itemOf(x)).slice(0, 60);
  const items = ids.map(itemOf);
  return pg('قائمة مشاركة',
    (items.length ?
      '<p class="muted">وصلتك هذه القائمة عبر رابط مشاركة. الأسعار المعروضة هي أسعار مكتبتك الحالية بتاريخ مراجعتها.</p>' +
      '<div class="card"><div class="card-h"><h3>الخامات</h3><span class="chip">' + items.length + '</span></div><ul class="list">' + items.map(i => itemLi(i)).join('') + '</ul>' +
      '<div style="margin-top:10px"><button type="button" class="btn primary small" data-nf="favimport" data-ids="' + esc(ids.join(',')) + '">أضف الكل لمفضلتي</button></div></div>'
      : '<div class="empty">الرابط لا يحتوي خامات معروفة في هذه النسخة من التطبيق.</div>'), '#/favs');
}

/* ---------- price alerts (local, compared with the last-seen price) ---------- */
function watchRows() {
  s3();
  return Object.keys(store.watch).map(id => {
    const i = itemOf(id); if (!i) return null;
    const w = store.watch[id];
    const p = (mid(i) - (w.min + w.max) / 2) / ((w.min + w.max) / 2 || 1) * 100;
    return { i: i, w: w, p: p, changed: i.min !== w.min || i.max !== w.max };
  }).filter(Boolean).sort((a, b) => (b.changed - a.changed) || Math.abs(b.p) - Math.abs(a.p));
}
function viewAlerts() {
  s3();
  const rows = watchRows();
  const nCh = rows.filter(r => r.changed).length;
  const li = rows.map(r => '<li><a class="grow" href="#/item/' + r.i.id + '"><b>' + esc(r.i.name) + '</b><br>' +
    '<small>آخر ما رأيته: ' + range(r.w.min, r.w.max) + ' (' + esc(r.w.date) + ')<br>الآن: ' + range(r.i.min, r.i.max) + ' / ' + esc(r.i.unit) + ' (' + esc(r.i.date) + ')</small></a>' +
    '<div class="al-side">' + (r.changed ? '<span class="chip ' + (r.p > 0 ? 'al-up' : 'al-down') + '">' + (r.p > 0 ? 'ارتفع ' : 'انخفض ') + pctText(r.p) + '</span><button type="button" class="btn ghost small" data-nf="wack:' + r.i.id + '">تم الاطلاع</button>'
      : '<span class="chip">لم يتغير</span>') +
    '<button type="button" class="icon-btn" data-nf="wdel:' + r.i.id + '" title="إيقاف المتابعة" aria-label="إيقاف المتابعة">' + icon('trash') + '</button></div></li>').join('');
  const opts = ITEMS.filter(i => !store.watch[i.id]).slice().sort((a, b) => a.name.localeCompare(b.name, 'ar')).map(i => '<option value="' + i.id + '">' + esc(i.name) + '</option>').join('');
  return pg('تنبيهات الأسعار',
    '<p class="muted">تابع خامات بعينها. نسجّل سعرها وقت المتابعة، وعند تحديث أسعار المكتبة ينبّهك التطبيق إن تغير السعر مع نسبة التغير. المقارنة تتم على جهازك دون أي حساب أو إرسال بيانات.</p>' +
    '<div class="card"><div class="card-h"><h3>تابع خامة</h3></div><div class="row wrap"><select id="al-item" class="inline-sel grow">' + opts + '</select>' +
    '<button type="button" class="btn primary" data-nf="wadd">' + icon('bell', 'ic tiny') + ' تابع</button></div></div>' +
    (rows.length ? '<div class="card"><div class="card-h"><h3>خاماتي المتابَعة</h3><span class="chip">' + (nCh ? nCh + ' تغيّرت' : 'لا تغييرات') + '</span></div><ul class="list">' + li + '</ul>' +
      (nCh ? '<div style="margin-top:10px"><button type="button" class="btn ghost small" data-nf="wackall">تم الاطلاع على الكل</button></div>' : '') + '</div>'
      : '<div class="empty">لا خامات متابَعة بعد. اختر خامة من القائمة أعلاه أو من صفحتها.</div>'));
}
function checkAlerts() {
  try {
    if (sessionStorage.getItem('nf-alert-shown')) return;
    const n = watchRows().filter(r => r.changed).length;
    if (n) { sessionStorage.setItem('nf-alert-shown', '1'); toast('تغير سعر ' + n + ' من الخامات التي تتابعها. افتح تنبيهات الأسعار.'); }
  } catch (e) {}
}
setTimeout(checkAlerts, 1500);

/* ---------- monthly price summary (computed locally from the latest data) ---------- */
function snapNow() { const p = {}; ITEMS.forEach(i => { p[i.id] = [i.min, i.max]; }); return { date: today(), prices: p }; }
function viewSummary() {
  s3();
  let first = false;
  if (!store.snap) { store.snap = snapNow(); save(); first = true; }
  const ch = [];
  ITEMS.forEach(i => {
    const o = store.snap.prices[i.id];
    if (!o) return;
    const om = (o[0] + o[1]) / 2;
    if (o[0] !== i.min || o[1] !== i.max) ch.push({ i: i, p: (mid(i) - om) / (om || 1) * 100, o: o });
  });
  ch.sort((a, b) => Math.abs(b.p) - Math.abs(a.p));
  const up = ch.filter(c => c.p > 0).length, down = ch.filter(c => c.p < 0).length;
  const byDate = {};
  ITEMS.forEach(i => { byDate[i.date] = (byDate[i.date] || 0) + 1; });
  const dates = Object.keys(byDate).map(d => '<li><span class="grow">' + esc(d) + '</span><b>' + byDate[d] + ' خامة</b></li>').join('');
  const list = ch.slice(0, 15).map(c => '<li><a class="grow" href="#/item/' + c.i.id + '"><b>' + esc(c.i.name) + '</b><br><small>من ' + range(c.o[0], c.o[1]) + ' إلى ' + range(c.i.min, c.i.max) + '</small></a><span class="chip ' + (c.p > 0 ? 'al-up' : 'al-down') + '">' + pctText(c.p) + '</span></li>').join('');
  const nw = watchRows().filter(r => r.changed).length;
  return pg('ملخص الأسعار',
    '<p class="muted">ملخص يحسبه التطبيق على جهازك من آخر تحديث لأسعار المكتبة، مقارنة بلقطة الأسعار التي اعتمدتها في زيارتك السابقة. لا بريد ولا اشتراك.</p>' +
    '<div class="stats"><div class="stat"><small>الخامات في المكتبة</small><b>' + ITEMS.length + '</b><em>' + CATS.length + ' قسمًا</em></div>' +
    '<div class="stat warn"><small>تغيّر سعرها</small><b>' + ch.length + '</b><em>' + up + ' ارتفاع · ' + down + ' انخفاض</em></div>' +
    '<div class="stat"><small>لقطتك المعتمدة</small><b style="font-size:15px">' + esc(store.snap.date) + '</b><em>تاريخ المقارنة</em></div>' +
    '<div class="stat"><small>تنبيهات خاماتك</small><b>' + nw + '</b><em>تغيّرت</em></div></div>' +
    (first ? '<div class="card dir-note"><p>هذه أول زيارة لك. سجّلنا لقطة بالأسعار الحالية، وسنقارن بها عند وصول تحديث الأسعار القادم.</p></div>' : '') +
    (ch.length ? '<div class="card"><div class="card-h"><h3>أكبر التغيرات</h3><span class="chip">' + Math.min(15, ch.length) + ' من ' + ch.length + '</span></div><ul class="list">' + list + '</ul></div>'
      : '<div class="card"><p class="muted" style="margin:0">لا تغييرات في الأسعار منذ لقطتك المعتمدة.</p></div>') +
    '<div class="card"><div class="card-h"><h3>تواريخ مراجعة الأسعار</h3></div><ul class="list">' + dates + '</ul></div>' +
    '<div class="card"><button type="button" class="btn primary" data-nf="snapack">اعتمد الأسعار الحالية لقطةً للمقارنة القادمة</button></div>');
}

/* ---------- glossary + tips ---------- */
function groupBy(arr) { const m = {}; arr.forEach(x => { (m[x.g] = m[x.g] || []).push(x); }); return m; }
function glossHTML(q) {
  const n = nrm(q || '');
  const list = GLOSSARY.filter(x => !n || sHit(n, [x.t, x.d]));
  if (!list.length) return '<div class="empty">لا مصطلحات مطابقة.</div>';
  const gs = groupBy(list); let ix = 0;
  return Object.keys(gs).map(g => acc('gl-' + g, esc(g), '<dl class="gl">' + gs[g].map(x => '<dt>' + esc(x.t) + '</dt><dd>' + esc(x.d) + '</dd>').join('') + '</dl>', ix++ === 0, gs[g].length, !!n)).join('');
}
function viewGlossary() {
  return pg('قاموس المصطلحات',
    '<p class="muted">' + GLOSSARY.length + ' مصطلحًا يتكرر في عقود التشطيب وعروض الأسعار. ابحث أو افتح القسم.</p>' +
    '<div class="s-bar">' + icon('search') + '<input id="gl-q" type="search" placeholder="ابحث في المصطلحات" autocomplete="off"></div><div id="gl-res">' + glossHTML('') + '</div>');
}
function viewTips() {
  const gs = groupBy(TIPS); let ix = 0;
  return pg('نصائح التشطيب',
    '<p class="muted">إرشادات عملية مرتبة بمراحل المشروع. هي نصائح عامة للتنظيم والمراجعة، وليست بديلًا عن رأي مهندس مختص في مشروعك.</p>' + accBar() +
    Object.keys(gs).map(g => acc('tp-' + g, esc(g), '<ul class="list tp">' + gs[g].map(x => '<li><div><b>' + esc(x.t) + '</b><br><small>' + esc(x.d) + '</small></div></li>').join('') + '</ul>', ix++ === 0, gs[g].length)).join(''));
}

/* ---------- personal ratings ---------- */
let rtDraft = { stars: 0 };
function viewRatings() {
  s3();
  const rs = Object.keys(store.ratings).map(id => ({ i: itemOf(id), r: store.ratings[id] })).filter(x => x.i);
  const li = rs.map(x => '<li><a class="grow" href="#/item/' + x.i.id + '"><b>' + esc(x.i.name) + '</b> <span class="chip">' + esc(x.r.brand) + '</span><br>' +
    '<small>' + '★'.repeat(x.r.stars) + '☆'.repeat(5 - x.r.stars) + (x.r.note ? ' · ' + esc(x.r.note) : '') + ' · ' + esc(x.r.date) + '</small></a>' +
    '<button type="button" class="icon-btn" data-nf="ratedelp:' + x.i.id + '" title="حذف" aria-label="حذف التقييم">' + icon('trash') + '</button></li>').join('');
  const opts = ITEMS.slice().sort((a, b) => a.name.localeCompare(b.name, 'ar')).map(i => '<option value="' + i.id + '">' + esc(i.name) + '</option>').join('');
  rtDraft = { stars: 0 };
  return pg('تقييماتي',
    '<p class="muted">قيّم الخامات والماركات التي جربتها فعلًا. تقييماتك محفوظة على جهازك فقط، لا تُرسل ولا تُجمع مع تقييمات غيرك.</p>' +
    '<div class="card"><div class="card-h"><h3>تقييم جديد</h3></div><div class="form">' +
    '<label class="fld"><span>الخامة</span><select class="sel" id="rt-item">' + opts + '</select></label>' +
    '<label class="fld"><span>الماركة</span><select class="sel" id="rt-brand"></select></label>' +
    '<div class="fld"><span>تقييمك</span><div id="rt-stars">' + stars(0, 'rform') + '</div></div>' +
    '<label class="fld"><span>ملاحظة (اختياري)</span><input id="rt-note" maxlength="140" placeholder="تجربتك في سطر"></label>' +
    '<button type="button" class="btn primary" data-nf="rsave">حفظ التقييم</button></div></div>' +
    (rs.length ? '<div class="card"><div class="card-h"><h3>تقييماتي</h3><span class="chip">' + rs.length + '</span></div><ul class="list">' + li + '</ul></div>'
      : '<div class="empty">لم تقيّم شيئًا بعد.</div>'));
}
function fillBrands() {
  const sel = $('#rt-item'), b = $('#rt-brand');
  if (!sel || !b) return;
  const i = itemOf(sel.value);
  b.innerHTML = i ? i.brands.map(x => '<option>' + esc(x) + '</option>').join('') : '';
}

/* ---------- room photo recolor (client-side canvas, nothing is uploaded) ---------- */
const ph = { color: '#E3D2AE', hist: [], has: false };
function photoCard() {
  return '<div class="card"><div class="card-h"><h3>' + icon('camera', 'ic tiny') + ' جرّب الألوان على صورة غرفتك</h3><span class="chip">على جهازك</span></div>' +
    '<p class="muted" style="margin-top:0">اختر صورة لغرفتك، ثم اختر لونًا واضغط على الحائط في الصورة ليتلوّن مع الحفاظ على الظلال والإضاءة. الصورة لا تغادر جهازك.</p>' +
    '<label class="btn ghost small ph-file">' + icon('camera', 'ic tiny') + ' اختر صورة<input type="file" id="ph-file" accept="image/*" hidden></label>' +
    '<div id="ph-tools" hidden>' +
    '<div class="palette" id="ph-pal">' + PAINT_COLORS.map(c => '<button type="button" class="swatch phpick' + (c.hex === ph.color ? ' on' : '') + '" style="background:' + c.hex + '" data-pc="' + c.hex + '" title="' + esc(c.name) + '" aria-label="' + esc(c.name) + '"></button>').join('') + '</div>' +
    '<label class="fld" style="margin-top:8px"><span>حساسية التحديد (زِدها إن لم يغطِّ اللون كل الحائط)</span><input type="range" id="ph-tol" min="8" max="80" value="32"></label>' +
    '<div class="ph-stage"><canvas id="ph-cv" aria-label="صورة الغرفة. اضغط على الحائط لتلوينه"></canvas></div>' +
    '<div class="row wrap"><button type="button" class="btn ghost small" data-nf="phundo">تراجع</button><button type="button" class="btn ghost small" data-nf="phreset">الصورة الأصلية</button><button type="button" class="btn primary small" data-nf="phsave">حفظ الصورة</button></div></div></div>';
}
function phLoad(file) {
  const cv = $('#ph-cv'); if (!cv || !file) return;
  const url = URL.createObjectURL(file), img = new Image();
  img.onload = () => {
    const mx = 900, sc = Math.min(1, mx / Math.max(img.naturalWidth, img.naturalHeight));
    cv.width = Math.round(img.naturalWidth * sc); cv.height = Math.round(img.naturalHeight * sc);
    cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
    ph.orig = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height); ph.hist = []; ph.has = true;
    $('#ph-tools').hidden = false; URL.revokeObjectURL(url);
  };
  img.onerror = () => { toast('تعذّر فتح الصورة'); URL.revokeObjectURL(url); };
  img.src = url;
}
function phFill(x, y) {
  const cv = $('#ph-cv'), ctx = cv.getContext('2d'), w = cv.width, h = cv.height;
  const im = ctx.getImageData(0, 0, w, h), d = im.data;
  ph.hist.push(new ImageData(new Uint8ClampedArray(d), w, h)); if (ph.hist.length > 8) ph.hist.shift();
  let sr = 0, sg = 0, sb = 0, n = 0;
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
    const px = Math.min(w - 1, Math.max(0, x + dx)), py = Math.min(h - 1, Math.max(0, y + dy)), k = (py * w + px) * 4;
    sr += d[k]; sg += d[k + 1]; sb += d[k + 2]; n++;
  }
  sr /= n; sg /= n; sb /= n;
  const tol = (+$('#ph-tol').value) * 1.7, t2 = tol * tol;
  const seen = new Uint8Array(w * h), stack = [y * w + x], tc = ph.color;
  const tr = parseInt(tc.slice(1, 3), 16), tg = parseInt(tc.slice(3, 5), 16), tb = parseInt(tc.slice(5, 7), 16);
  const sl = Math.max(30, .299 * sr + .587 * sg + .114 * sb);
  seen[y * w + x] = 1;
  while (stack.length) {
    const p = stack.pop(), k = p * 4;
    const r = d[k], g = d[k + 1], b = d[k + 2];
    const dr = r - sr, dg = g - sg, db = b - sb;
    if (dr * dr + dg * dg + db * db > t2) continue;
    const kf = Math.min(1.7, Math.max(.3, (.299 * r + .587 * g + .114 * b) / sl));
    d[k] = Math.min(255, tr * kf); d[k + 1] = Math.min(255, tg * kf); d[k + 2] = Math.min(255, tb * kf);
    const px = p % w, py = (p / w) | 0;
    if (px > 0 && !seen[p - 1]) { seen[p - 1] = 1; stack.push(p - 1); }
    if (px < w - 1 && !seen[p + 1]) { seen[p + 1] = 1; stack.push(p + 1); }
    if (py > 0 && !seen[p - w]) { seen[p - w] = 1; stack.push(p - w); }
    if (py < h - 1 && !seen[p + w]) { seen[p + w] = 1; stack.push(p + w); }
  }
  ctx.putImageData(im, 0, 0);
}
/* NOTE: pixels are compared against the tapped seed color, so recoloring is kept to the same-colored region. */

/* ---------- contractor mode ---------- */
function ctInit() {
  s3();
  const c = store.contractor;
  if (c.address == null) c.address = '';
  if (c.reg == null) c.reg = '';
  if (c.logo == null) c.logo = '';
  if (!c.opt) c.opt = { type: 'boq', markup: 0, valid: 14, showUnit: true, terms: '', notes: '', client: '' };
  return c;
}
function viewContractor() {
  const c = ctInit(), o = c.opt;
  const projOpts = store.projects.map(p => '<option value="' + p.id + '">' + esc(p.name) + '</option>').join('');
  const qs = store.quotes.slice().reverse().map((q, ix) => '<li><div class="grow"><b>' + esc(q.no) + '</b> <span class="chip">' + (q.type === 'boq' ? 'مقايسة' : 'عرض سعر') + '</span><br><small>' + esc(q.date) + ' · ' + esc(q.client || 'بدون اسم عميل') + ' · ' + esc(q.project) + '</small></div>' +
    '<div style="text-align:end"><b>' + range(q.min, q.max) + '</b>' +
    '<div class="row wrap" style="margin-top:6px;justify-content:flex-end">' +
    '<button type="button" class="btn ghost sm" data-q5="qinv:' + q.no + '">فاتورة بالضريبة</button>' +
    '<button type="button" class="btn ghost sm" data-q5="qappr:' + q.no + '">رابط اعتماد</button>' +
    '<button type="button" class="btn ghost sm" data-q5="qsign:' + q.no + '">' + (q.sig ? 'التوقيع ✓' : 'توقيع العميل') + '</button></div></div>' +
    '<button type="button" class="icon-btn" data-nf="qdel:' + q.no + '" title="حذف من السجل" aria-label="حذف من السجل">' + icon('trash') + '</button></li>').join('');
  return pg('وضع المقاول',
    '<p class="muted">أصدر مقايسة تفصيلية أو عرض سعر مختصرًا بهوية شركتك من أي مشروع في التطبيق، وسجّل ما أصدرته. كل شيء محفوظ على جهازك.</p>' +
    acc('ct-id', 'هوية الشركة', '<div class="form"><div class="two">' +
      '<label class="fld"><span>اسم الشركة / المقاول</span><input id="ct-name" value="' + esc(c.name) + '" placeholder="مثال: شركة النيل للتشطيبات"></label>' +
      '<label class="fld"><span>الهاتف</span><input id="ct-phone" value="' + esc(c.phone) + '" placeholder="01xxxxxxxxx" inputmode="tel"></label></div>' +
      '<label class="fld"><span>سطر تعريفي (اختياري)</span><input id="ct-tag" value="' + esc(c.tagline) + '" placeholder="تشطيبات على المفتاح بضمان"></label>' +
      '<div class="two"><label class="fld"><span>نسبة ض.ق.م على الفواتير %</span><input id="ct-vat" type="number" min="0" max="30" inputmode="decimal" value="' + (store.vatRate == null ? 14 : store.vatRate) + '"></label><label class="fld"><span></span><small class="muted" style="margin-top:22px">تُطبق عند إصدار أي فاتورة من السجل. هذا نموذج فاتورة للطباعة وليس فاتورة أو إيصالًا إلكترونيًا بمنظومة مصلحة الضرائب؛ المعاملة الضريبية ونسبتها تختلف حسب طبيعة التعامل.</small></label></div>' +
      '<div class="two"><label class="fld"><span>العنوان (اختياري)</span><input id="ct-addr" value="' + esc(c.address) + '"></label>' +
      '<label class="fld"><span>السجل التجاري / رقم القيد (اختياري)</span><input id="ct-reg" value="' + esc(c.reg) + '"></label></div>' +
      '<div class="fld"><span>الشعار (اختياري)</span><div class="row wrap">' + (c.logo ? '<img class="ct-logo" src="' + c.logo + '" alt="شعار الشركة">' : '') +
      '<label class="btn ghost small">' + (c.logo ? 'تغيير الشعار' : 'اختر شعارًا') + '<input type="file" id="ct-logo-f" accept="image/*" hidden></label>' +
      (c.logo ? '<button type="button" class="btn danger small" data-nf="logodel">إزالة</button>' : '') + '</div></div>' +
      '<button type="button" class="btn primary" id="ct-save">حفظ بيانات الشركة</button></div>', true) +
    acc('ct-doc', 'إصدار مستند', store.projects.length ? '<div class="form">' +
      '<label class="fld"><span>المشروع</span><select id="ct-proj" class="sel">' + projOpts + '</select></label>' +
      '<div class="two"><label class="fld"><span>نوع المستند</span><select id="ct-type" class="sel"><option value="boq"' + (o.type === 'boq' ? ' selected' : '') + '>مقايسة تفصيلية بالبنود</option><option value="quote"' + (o.type === 'quote' ? ' selected' : '') + '>عرض سعر مختصر بالمراحل</option></select></label>' +
      '<label class="fld"><span>اسم العميل</span><input id="ct-client" value="' + esc(o.client) + '"></label></div>' +
      '<div class="two"><label class="fld"><span>هامش المقاول %</span><input id="ct-mk" type="number" min="0" max="100" step="0.5" inputmode="decimal" value="' + o.markup + '"></label>' +
      '<label class="fld"><span>مدة صلاحية العرض (يوم)</span><input id="ct-valid" type="number" min="1" max="180" inputmode="numeric" value="' + o.valid + '"></label></div>' +
      '<label class="fld"><span>شروط الدفع (اختياري)</span><textarea id="ct-terms" rows="2" placeholder="اكتب جدول الدفعات المتفق عليه">' + esc(o.terms) + '</textarea></label>' +
      '<label class="fld"><span>ملاحظات (اختياري)</span><textarea id="ct-notes" rows="2" placeholder="مثال: لا يشمل الأجهزة والإضاءة">' + esc(o.notes) + '</textarea></label>' +
      '<label class="chk"><input type="checkbox" id="ct-unit"' + (o.showUnit ? ' checked' : '') + '> إظهار سعر الوحدة والمصنعية تحت كل بند (للمقايسة)</label>' +
      '<button type="button" class="btn primary big" id="ct-pdf">' + icon('pdf', 'ic tiny') + ' إصدار PDF باسم شركتك</button></div>' +
      '<small class="note">الأسعار نطاقات استرشادية من المكتبة مضافًا إليها هامشك. يُطبع المستند من نافذة جديدة: اختر «حفظ كـ PDF».</small>'
      : '<div class="empty">أنشئ مشروعًا أولًا من <a href="#/library">المكتبة</a> أو <a href="#/wizard">معالج الغرف</a>.</div>', true) +
    acc('ct-hist', 'سجل ما أصدرته', store.quotes.length ? '<ul class="list">' + qs + '</ul>' : '<div class="empty">لم تُصدر مستندات بعد.</div>', false, store.quotes.length || '') +
    (typeof profitAcc === 'function' ? profitAcc() : ''));
}
function ctReadForm() {
  const c = ctInit(), o = c.opt;
  const g = id => { const e = $(id); return e ? e.value : null; };
  if (g('#ct-name') != null) { c.name = g('#ct-name').trim(); c.phone = g('#ct-phone').trim(); c.tagline = g('#ct-tag').trim(); c.address = g('#ct-addr').trim(); c.reg = g('#ct-reg').trim(); }
  if (g('#ct-vat') != null) store.vatRate = Math.min(30, num(g('#ct-vat'), 14));
  if (g('#ct-type') != null) {
    o.type = g('#ct-type'); o.client = g('#ct-client').trim();
    o.markup = Math.min(100, num(g('#ct-mk'))); o.valid = Math.max(1, num(g('#ct-valid'), 14)) || 14;
    o.terms = g('#ct-terms').trim(); o.notes = g('#ct-notes').trim(); o.showUnit = $('#ct-unit').checked;
  }
  save(); return c;
}
function contractorPDF(p) {
  const c = ctReadForm(), o = c.opt, mk = 1 + o.markup / 100;
  const t0 = projectTotals(p), tot = { min: t0.min * mk, max: t0.max * mk };
  c.seq = (c.seq || 0) + 1;
  const no = 'Q-' + today().replace(/-/g, '') + '-' + String(c.seq).padStart(3, '0');
  let body = '';
  PHASES.forEach(ph2 => {
    const items = p.items.filter(e => e.phase === ph2);
    if (!items.length) return;
    let pMin = 0, pMax = 0, rows = '';
    items.forEach(e => {
      const et = entryTotals(e); pMin += et.min * mk; pMax += et.max * mk;
      if (o.type === 'boq') {
        rows += '<tr><td>' + esc(e.name) + '<br><small style="color:#6b7488">' + esc(e.qtyLabel) +
          (o.showUnit ? ' · سعر الوحدة ' + range(e.min * mk, e.max * mk) + ' / ' + esc(e.unit) + ((e.laborMin || e.laborMax) ? ' · مصنعية ' + range(e.laborMin * mk, e.laborMax * mk) + ' / ' + esc(e.laborUnit) : '') : '') +
          '</small></td><td class="n">' + range(et.min * mk, et.max * mk) + '</td></tr>';
      }
    });
    if (o.type === 'boq') body += '<tr><td colspan="2" style="background:#f0ead9;font-weight:700">' + esc(ph2) + '</td></tr>' + rows + '<tr><td class="n"><b>إجمالي المرحلة</b></td><td class="n"><b>' + range(pMin, pMax) + '</b></td></tr>';
    else body += '<tr><td>' + esc(ph2) + ' <small style="color:#6b7488">(' + items.length + ' بند)</small></td><td class="n">' + range(pMin, pMax) + '</td></tr>';
  });
  const snapRows = [];
  PHASES.forEach(ph2 => {
    const its = p.items.filter(e => e.phase === ph2);
    if (!its.length) return;
    let pMin = 0, pMax = 0;
    its.forEach(e => { const et = entryTotals(e); pMin += et.min * mk; pMax += et.max * mk; });
    snapRows.push([ph2, range(pMin, pMax)]);
  });
  store.quotes.push({ no: no, type: o.type, date: today(), client: o.client, project: p.name, min: Math.round(tot.min), max: Math.round(tot.max),
    items: JSON.parse(JSON.stringify(p.items)), rows: snapRows, terms: o.terms, notes: o.notes, valid: o.valid, markup: o.markup });
  save();
  const logo = c.logo ? '<img src="' + c.logo + '" alt="" style="max-height:56px;max-width:140px;margin-inline-end:12px">' : '';
  const w = window.open('', '_blank');
  if (!w) { toast('اسمح بالنوافذ المنبثقة ثم أعد المحاولة'); return; }
  w.document.write('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>' + (o.type === 'boq' ? 'مقايسة' : 'عرض سعر') + ' ' + esc(no) + '</title>' +
    '<link rel="stylesheet" href="' + location.href.split('#')[0].replace(/[^/]*$/, '') + 'css/app.css"><style>body{background:#fff}.print-stage{background:#fff;padding:0}</style></head><body>' +
    '<div class="print-stage"><div class="paper">' +
    '<div class="p-head"><div class="p-id" style="display:flex;align-items:center">' + logo + '<div><b style="font-size:15pt">' + esc(c.name || 'شركة تشطيبات') + '</b><br>' +
    '<span style="color:#6b7488">' + esc(c.tagline) + '</span>' +
    ((c.phone || c.address || c.reg) ? '<br><span style="color:#6b7488;font-size:9pt">' + [c.phone, c.address, c.reg ? 'سجل ' + c.reg : ''].filter(Boolean).map(esc).join(' · ') + '</span>' : '') + '</div></div>' +
    '<div class="p-title"><h1>' + (o.type === 'boq' ? 'مقايسة تقديرية' : 'عرض سعر') + '</h1><div class="p-num">' + esc(no) + '</div></div></div>' +
    '<div class="p-meta"><div>المشروع: ' + esc(p.name) + (o.client ? ' · العميل: ' + esc(o.client) : '') + '</div><div>التاريخ: ' + today() + ' · صالح ' + o.valid + ' يومًا</div></div>' +
    '<table class="p-tbl"><thead><tr><th>' + (o.type === 'boq' ? 'البند' : 'المرحلة') + '</th><th class="n">الإجمالي التقديري</th></tr></thead><tbody>' + body + '</tbody></table>' +
    '<div class="p-tot"><div class="g"><span>الإجمالي</span><b>' + range(tot.min, tot.max) + '</b></div></div>' +
    (o.terms ? '<div class="p-note"><b>شروط الدفع:</b> ' + esc(o.terms).replace(/\n/g, '<br>') + '</div>' : '') +
    (o.notes ? '<div class="p-note"><b>ملاحظات:</b> ' + esc(o.notes).replace(/\n/g, '<br>') + '</div>' : '') +
    '<div class="p-note">الأرقام نطاقات تقديرية مبنية على أسعار سوق منشورة بتواريخها، وتُحسم نهائيًا بعد المعاينة والمواصفات المعتمدة.</div>' +
    '<div class="p-foot">أُعدّ بواسطة Nilo Finishes · Nilowave Studio</div>' +
    '</div></div><script>window.onload=function(){setTimeout(function(){window.print()},300)}<' + '/script></body></html>');
  w.document.close();
  toast('تم إصدار ' + no);
}
function logoLoad(file) {
  if (!file) return;
  const url = URL.createObjectURL(file), img = new Image();
  img.onload = () => {
    const sc = Math.min(1, 240 / Math.max(img.naturalWidth, img.naturalHeight)), cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(img.naturalWidth * sc)); cv.height = Math.max(1, Math.round(img.naturalHeight * sc));
    cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
    ctReadForm(); ctInit().logo = cv.toDataURL('image/png'); save(); URL.revokeObjectURL(url); route(); toast('تم حفظ الشعار');
  };
  img.onerror = () => { toast('تعذّر فتح الصورة'); URL.revokeObjectURL(url); };
  img.src = url;
}

/* ---------- tools hub (grouped, collapsible) ---------- */
const TOOL_GROUPS = [
  ['احسب وخطّط', ['wizard', 'quickest', 'qeprices', 'plan2d', 'packages', 'templates', 'elecplumb', 'aclight', 'govcost', 'lvlcmp', 'concrete', 'currency', 'installment', 'rental', 'appliances', 'colors', 'paintcalc', 'loads', 'duration', 'gypsum', 'waterproof', 'transport', 'wallpaper', 'hdf', 'aluminum', 'flatcmp']],
  ['صمّم ووثّق', ['tiles', 'moodboard', 'cammeasure', 'pricelog']],
  ['أدلة ومراجع', ['labor', 'quotecompare', 'duel', 'pricecmp', 'citycmp', 'contractors', 'deals', 'negotiate', 'mistakes', 'glossary', 'tips', 'faq', 'checklists', 'timeline', 'index']],
  ['خاصّ بك على جهازك', ['favs', 'alerts', 'projalerts', 'summary', 'ratings', 'home-record', 'contractor', 'cprofile', 'profits', 'quickadd', 'contract', 'site', 'gantt', 'dues', 'forget', 'handover', 'closeout', 'assistant', 'suppliers', 'supplies', 'clientreport', 'inspect', 'suppnotes', 'maint', 'boq', 'export', 'backup', 'leftovers', 'changeorders', 'colorlog', 'pricehist']],
  ['إلهام', ['styles', 'gallery']]
];
function viewTools() {
  const card = n => '<a class="card click" href="#/' + n.route + '"><div class="linkcard">' + icon(n.icon) + '<div><h3>' + n.label + '</h3><small>' + n.desc + '</small></div></div></a>';
  return shell(
    '<div class="page-h"><h1>الأدوات</h1></div>' +
    '<p class="muted">' + NAV2.length + ' أداة في أقسام. افتح القسم الذي تحتاجه.</p>' + accBar() +
    TOOL_GROUPS.map((g, ix) => {
      const ns = g[1].map(r => NAV2.find(n => n.route === r)).filter(Boolean);
      return acc('tools-' + ix, esc(g[0]), '<div class="cards">' + ns.map(card).join('') + '</div>', ix === 0, ns.length);
    }).join(''), 'tools');
}

/* ---------- About ---------- */
const SOCIAL_SVG = {
  youtube: 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z',
  tiktok: 'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z',
  instagram: 'M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z',
  gumroad: 'M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0Zm-.007 5.12c4.48 0 5.995 3.025 6.064 4.744h-3.239c-.069-.962-.897-2.406-2.896-2.406-2.136 0-3.514 1.857-3.514 4.126 0 2.27 1.378 4.125 3.514 4.125 1.93 0 2.758-1.512 3.103-3.025h-3.103v-1.238h6.509v6.327h-2.855v-3.989c-.207 1.444-1.102 4.264-4.617 4.264-3.516 0-5.584-2.82-5.584-6.326 0-3.645 2.276-6.602 6.618-6.602z',
  payhip: 'M3.695 0A3.696 3.696 0 0 0 0 3.695v12.92A7.384 7.384 0 0 0 7.385 24h12.92A3.696 3.696 0 0 0 24 20.305V0H3.695zm11.653 5.604a3.88 3.88 0 0 1 .166 0 3.88 3.88 0 0 1 2.677 1.132 3.88 3.88 0 0 1 0 5.48l-.36.356c-1.826-1.825-3.648-3.656-5.476-5.482l.358-.354a3.88 3.88 0 0 1 2.635-1.132zm-6.627.125a3.88 3.88 0 0 1 2.566 1c2.068 2.062 4.127 4.133 6.192 6.199l-5.481 5.482-6.19-6.203C3.549 9.7 5.346 5.702 8.722 5.729zm-1.744 1.71a.464.464 0 0 0-.465.465v1.817c0 .256.208.463.465.463h1.816a.464.464 0 0 0 .463-.463l.008-1.817A.464.464 0 0 0 8.8 7.44H6.977z',
  kofi: 'M11.351 2.715c-2.7 0-4.986.025-6.83.26C2.078 3.285 0 5.154 0 8.61c0 3.506.182 6.13 1.585 8.493 1.584 2.701 4.233 4.182 7.662 4.182h.83c4.209 0 6.494-2.234 7.637-4a9.5 9.5 0 0 0 1.091-2.338C21.792 14.688 24 12.22 24 9.208v-.415c0-3.247-2.13-5.507-5.792-5.87-1.558-.156-2.65-.208-6.857-.208m0 1.947c4.208 0 5.09.052 6.571.182 2.624.311 4.13 1.584 4.13 4v.39c0 2.156-1.792 3.844-3.87 3.844h-.935l-.156.649c-.208 1.013-.597 1.818-1.039 2.546-.909 1.428-2.545 3.064-5.922 3.064h-.805c-2.571 0-4.831-.883-6.078-3.195-1.09-2-1.298-4.155-1.298-7.506 0-2.181.857-3.402 3.012-3.714 1.533-.233 3.559-.26 6.39-.26m6.547 2.287c-.416 0-.65.234-.65.546v2.935c0 .311.234.545.65.545 1.324 0 2.051-.754 2.051-2s-.727-2.026-2.052-2.026m-10.39.182c-1.818 0-3.013 1.48-3.013 3.142 0 1.533.858 2.857 1.949 3.897.727.701 1.87 1.429 2.649 1.896a1.47 1.47 0 0 0 1.507 0c.78-.467 1.922-1.195 2.623-1.896 1.117-1.039 1.974-2.364 1.974-3.897 0-1.662-1.247-3.142-3.039-3.142-1.065 0-1.792.545-2.338 1.298-.493-.753-1.246-1.298-2.312-1.298',
  shop: 'M6.5 7h11l1.3 13.2a1.8 1.8 0 01-1.8 1.8H7a1.8 1.8 0 01-1.8-1.8L6.5 7zm3-1.5V5a2.5 2.5 0 015 0v.5h1.6V5a4.1 4.1 0 00-8.2 0v.5h1.6z',
  linkedin: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z'
};
const SOCIALS = [
  { k: 'youtube', n: 'يوتيوب', s: 'قناة Nilowave', u: 'https://www.youtube.com/@Nilowave' },
  { k: 'instagram', n: 'إنستجرام', s: 'حساب Nilowave', u: 'https://www.instagram.com/nilowave.studio/' },
  { k: 'tiktok', n: 'تيك توك', s: 'حساب Nilowave', u: 'https://www.tiktok.com/@nilowave.studio' },
  { k: 'gumroad', n: 'Gumroad', s: 'متجر Nilowave', u: 'https://nilowave.gumroad.com/' },
  { k: 'payhip', n: 'Payhip', s: 'متجر Nilowave', u: 'https://payhip.com/Nilowave' },
  { k: 'kofi', n: 'Ko-fi', s: 'دعم Nilowave', u: 'https://ko-fi.com/nilowave' }
];
const NILO_SURFACES = [
  { n: 'Nilo Freelance', d: 'تطبيق مجاني للفريلانسر يعمل على جهازك.', u: 'https://nilowave-studio.github.io/nilo-freelance/', ic: 'folder' },
  { n: 'Nilo Courses', d: 'دورات مجانية بتقدم محفوظ على جهازك.', u: 'https://nilowave-studio.github.io/nilo-courses/', ic: 'lib' },
  { n: 'Nilo Cars', d: 'تطبيق شامل لصاحب السيارة: صيانة ووقود ومستندات.', u: 'https://nilowave-studio.github.io/nilo-cars/', ic: 'car' },
  { n: 'مصر عبر العصور', d: 'خريطة تفاعلية مجانية لمصر القديمة.', u: 'https://nilowave.pages.dev/tools/egypt-map/?lang=ar', ic: 'link' },
  { n: 'موقع Nilowave Studio', d: 'الاستوديو وكل أدواته المجانية.', u: 'https://nilowave.pages.dev/', ic: 'link' },
  { n: 'متجر Nilowave على Gumroad', d: 'قوالب ومنتجات رقمية.', u: 'https://nilowave.gumroad.com/', ic: 'lib' }
];
function aboutLinks() {
  const soc = '<div class="soc-grid">' + SOCIALS.map(s => '<a class="soc" href="' + s.u + '" target="_blank" rel="noopener" aria-label="' + s.n + ' - ' + s.s + '">' +
    '<svg viewBox="0 0 24 24" role="img" aria-hidden="true"><path d="' + SOCIAL_SVG[s.k] + '"/></svg><b>' + s.n + '</b><small>' + s.s + '</small></a>').join('') + '</div>';
  const apps = '<p class="nh-kicker nh-k2" style="margin-top:16px">تطبيقاتنا ومواقعنا</p><div class="app-list">' + NILO_SURFACES.map(a =>
    '<a class="app-row" href="' + a.u + '" target="_blank" rel="noopener">' + icon(a.ic) + '<span class="grow"><b>' + a.n + '</b><small>' + a.d + '</small></span>' + icon('back', 'ic tiny app-go') + '</a>').join('') + '</div>';
  return '<p class="nh-kicker nh-k2" style="margin-top:0">تابعنا</p>' + soc + apps;
}
function viewAbout() {
  s3();
  const feats = NAV2.map(n => '<a class="card click" href="#/' + n.route + '"><div class="linkcard">' + icon(n.icon) + '<div><h3>' + n.label + '</h3><small>' + n.desc + '</small></div></div></a>').join('');
  return shell(
    '<div class="page-h"><h1>عن Nilo Finishes</h1><span class="dev-badge dev-badge-lg">قيد التطوير</span></div>' +
        '<div class="card"><p>أداة مجانية من Nilowave Studio لأصحاب التشطيبات في مصر: مكتبة خامات بأسعار محدثة وموثقة بتاريخها ومصدرها، حاسبات كميات لكل بند، وميزانيات مشاريع كاملة تصدّرها PDF أو Excel.</p>' +     '</div>' + accBar() +
    acc('about-feats', 'ما يقدّمه التطبيق', '<p class="muted" style="margin-top:0">' + ITEMS.length + ' خامة في ' + CATS.length + ' قسمًا و' + NAV2.length + ' أداة، كلها تعمل الآن.</p><div class="cards">' + feats + '</div>', false, NAV2.length + ' أداة') +
    acc('about-links', 'روابطنا وتطبيقاتنا', aboutLinks(), true) +
    acc('about-founder', 'المؤسس', '<div class="card founder"><p class="kicker">المؤسس</p>' + '<p class="founder-name">محمد عبد الرحيم</p>' + '<p class="founder-bio">أنا مؤسس نايلو ويف، استوديو رقمي مستقل يطوّر أدوات عملية وكورسات منظّمة للمستقلين. يقوم منهجي على تعريف واضح لكل مشروع، وسجل واحد منظّم لسياق كل عميل، ومراجعة منهجية لكل عمل قبل تسليمه. تقدّم كورساتي هذا المنهج كما يجري في جلسات عمل حقيقية، بما فيها الحالات التي يحتاج فيها الناتج إلى تصحيح. وكل مواد نايلو ويف تسعى لأن تكون دقيقة وصريحة إزاء قدرات الأدوات التي تعلّمها وحدودها.</p>' + '<div class="founder-advisor"><p class="a-name">محمد رأفت</p><p class="a-role">مستشار ومختبِر للمسائل القانونية والمالية</p><p class="a-desc">يقدّم الاستشارة ويختبر المحتوى القانوني والمالي في حاسبات وأدوات نايلو ويف.</p></div>' + '</div>', false) +
    acc('about-theme', 'المظهر', '<p class="muted" style="margin-top:0">الداكن بهوية نايلو ويف هو الافتراضي. اختر ما يريح عينك.</p><select id="theme-sel" class="sel">' + THEMES.map(t => '<option value="' + t.id + '">' + t.name + '</option>').join('') + '</select>', false) +
    acc('about-lang', 'اللغة', '<p class="muted" style="margin-top:0">English translates the whole app: navigation, the tools list, the home page, the library, materials, projects, the item calculators and the common buttons. A few long reference pages inside individual tools are still Arabic.<br>الإنجليزية تترجم التطبيق كله: التنقل وقائمة الأدوات والرئيسية والمكتبة والخامات ومشاريعي والحاسبات والأزرار الشائعة، ويتبقى بالعربية بعض الصفحات المرجعية الطويلة داخل الأدوات.</p><select id="lang-sel" class="sel"><option value="ar">العربية</option><option value="en">English</option></select>', false) +
    acc('about-data', 'بياناتك وإخلاء المسؤولية', '<p class="muted" style="margin-top:0">كل البيانات تُحفظ على جهازك فقط. لا تسجيل ولا خوادم. ويمكنك حذف كل ما حفظته الآن.</p><div class="row"><button type="button" class="btn ghost" id="nf-del-data">احذف بياناتي</button></div><small>' + esc(DISCLAIMER) + '</small>', false) +
    (window.NiloShell ? NiloShell.updatesCard() : ''), 'about');
}

/* ---------- routing + events ---------- */
function route3(h) {
  const app = $('#app');
  const map = { favs: viewFavs, alerts: viewAlerts, summary: viewSummary, glossary: viewGlossary, tips: viewTips, ratings: viewRatings };
  if (map[h]) { app.innerHTML = map[h](); return true; }
  if (h === 'plan2d') { app.innerHTML = viewPlan2D(); initPlan2D(); return true; }
  if (h === 'packages') { app.innerHTML = viewPackages(); return true; }
  if (h.startsWith('purchase/')) { app.innerHTML = viewPurchase(h.slice(9)); return true; }
  if (h.startsWith('quote-view/')) { app.innerHTML = viewQuoteView(h.slice(11)); return true; }
  if (h.startsWith('quote-sign/')) { const no = h.slice(11); app.innerHTML = viewQuoteSign(no); initQuoteSign(no); return true; }
  if (h.startsWith('shared/')) { app.innerHTML = viewShared(h.slice(7)); return true; }
  if (h.startsWith('plan-shared/')) { app.innerHTML = viewSharedPlan(h.slice(12)); return true; }
  if (typeof route6 === 'function' && route6(h)) return true;
  if (typeof route7 === 'function' && route7(h)) return true;
  if (typeof route8 === 'function' && route8(h)) return true;
  if (typeof route9 === 'function' && route9(h)) return true;
  if (typeof route10 === 'function' && route10(h)) return true;
  if (typeof route11 === 'function' && route11(h)) return true;
  if (typeof route13 === 'function' && route13(h)) return true;
  if (typeof route14 === 'function' && route14(h)) return true;
  if (typeof route15 === 'function' && route15(h)) return true;
  if (typeof route16 === 'function' && route16(h)) return true;
  if (typeof route17 === 'function' && route17(h)) return true;
  if (typeof route18 === 'function' && route18(h)) return true;
  if (typeof route19 === 'function' && route19(h)) return true;
  if (typeof route20 === 'function' && route20(h)) return true;
  if (typeof route21 === 'function' && route21(h)) return true;
  if (typeof route22 === 'function' && route22(h)) return true;
  return false;
}
function bind3() {
  const f = $('#ph-file'); if (f) f.onchange = () => phLoad(f.files[0]);
  const cv = $('#ph-cv');
  if (cv) cv.onclick = e => {
    if (!ph.has) return;
    const r = cv.getBoundingClientRect();
    phFill(Math.max(0, Math.min(cv.width - 1, Math.floor((e.clientX - r.left) * cv.width / r.width))), Math.max(0, Math.min(cv.height - 1, Math.floor((e.clientY - r.top) * cv.height / r.height))));
  };
  const lf = $('#ct-logo-f'); if (lf) lf.onchange = () => logoLoad(lf.files[0]);
  const gl = $('#gl-q'); if (gl) gl.oninput = () => { $('#gl-res').innerHTML = glossHTML(gl.value); };
  fillBrands();
  const cs = $('#ct-save'); if (cs) cs.onclick = () => { ctReadForm(); toast('تم حفظ بيانات الشركة'); };
  const cp = $('#ct-pdf'); if (cp) cp.onclick = () => { const p = store.projects.find(x => x.id === $('#ct-proj').value); if (p) contractorPDF(p); };
}
document.addEventListener('change', e => { if (e.target && e.target.id === 'rt-item') fillBrands(); });
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-acc-t]');
  if (t) { const s = t.closest('.acc'); setAcc(s, !s.classList.contains('open')); return; }
  const all = e.target.closest && e.target.closest('[data-acc-all]');
  if (all) { document.querySelectorAll('.content .acc').forEach(s => setAcc(s, all.dataset.accAll === '1')); return; }
  const pc = e.target.closest && e.target.closest('[data-pc]');
  if (pc) { ph.color = pc.dataset.pc; document.querySelectorAll('[data-pc]').forEach(b => b.classList.toggle('on', b === pc)); return; }
  const n = e.target.closest && e.target.closest('[data-nf]');
  if (!n) return;
  const a = n.dataset.nf.split(':'), act = a[0], id = a[1];
  s3();
  const hashNow = location.hash.replace(/^#\/?/, '');
  if (act === 'fav') { const ix = store.favs.indexOf(id); if (ix >= 0) store.favs.splice(ix, 1); else store.favs.push(id); save(); refreshExtras(id); toast(ix >= 0 ? 'أُزيلت من المفضلة' : 'أُضيفت إلى المفضلة'); }
  else if (act === 'favdel') { store.favs = store.favs.filter(x => x !== id); save(); route(); }
  else if (act === 'favclear') { if (confirm('إفراغ قائمة المفضلة؟')) { store.favs = []; save(); route(); } }
  else if (act === 'favshare') shareLink('#/shared/' + store.favs.map(encodeURIComponent).join(','), 'قائمة خامات من Nilo Finishes');
  else if (act === 'favimport') { (n.dataset.ids || '').split(',').forEach(x => { const it = itemOf(x); if (it && store.favs.indexOf(it.id) < 0) store.favs.push(it.id); }); save(); location.hash = '#/favs'; toast('أُضيفت إلى مفضلتك'); }
  else if (act === 'share') { const i = itemOf(id); shareLink('#/item/' + id, i ? i.name : 'Nilo Finishes'); }
  else if (act === 'watch') { const i = itemOf(id); if (store.watch[id]) delete store.watch[id]; else if (i) store.watch[id] = { min: i.min, max: i.max, date: i.date }; save(); refreshExtras(id); toast(store.watch[id] ? 'تمت المتابعة' : 'أُوقفت المتابعة'); }
  else if (act === 'wadd') { const i = itemOf($('#al-item').value); if (i) { store.watch[i.id] = { min: i.min, max: i.max, date: i.date }; save(); route(); toast('تمت المتابعة'); } }
  else if (act === 'wack') { const i = itemOf(id); if (i) { store.watch[id] = { min: i.min, max: i.max, date: i.date }; save(); route(); } }
  else if (act === 'wackall') { watchRows().forEach(r => { store.watch[r.i.id] = { min: r.i.min, max: r.i.max, date: r.i.date }; }); save(); route(); }
  else if (act === 'wdel') { delete store.watch[id]; save(); route(); }
  else if (act === 'snapack') { store.snap = snapNow(); save(); route(); toast('اعتُمدت الأسعار الحالية'); }
  else if (act === 'rate') {
    const b = $('#rt-brand-i'), nt = $('#rt-note-i');
    store.ratings[id] = { brand: b ? b.value : '', stars: +a[2], note: nt ? nt.value.trim() : '', date: today() };
    save(); refreshExtras(id); toast('حُفظ تقييمك');
  }
  else if (act === 'ratedel') { delete store.ratings[id]; save(); refreshExtras(id); }
  else if (act === 'ratedelp') { delete store.ratings[id]; save(); route(); }
  else if (act === 'rform') { rtDraft.stars = +id; $('#rt-stars').innerHTML = stars(rtDraft.stars, 'rform'); }
  else if (act === 'rsave') {
    const i = itemOf($('#rt-item').value);
    if (!i || !rtDraft.stars) { toast('اختر عدد النجوم أولًا'); return; }
    store.ratings[i.id] = { brand: $('#rt-brand').value, stars: rtDraft.stars, note: $('#rt-note').value.trim(), date: today() };
    save(); route(); toast('حُفظ تقييمك');
  }
  else if (act === 'phundo') { const cv = $('#ph-cv'); const im = ph.hist.pop(); if (im) cv.getContext('2d').putImageData(im, 0, 0); }
  else if (act === 'phreset') { if (ph.orig) { $('#ph-cv').getContext('2d').putImageData(ph.orig, 0, 0); ph.hist = []; } }
  else if (act === 'phsave') { const l = document.createElement('a'); l.href = $('#ph-cv').toDataURL('image/png'); l.download = 'غرفتي-بألوان-جديدة.png'; l.click(); }
  else if (act === 'logodel') { ctInit().logo = ''; save(); route(); }
  else if (act === 'qdel') { store.quotes = store.quotes.filter(q => q.no !== id); save(); route(); }
});

function initAboutData() {
  const b = document.getElementById('nf-del-data'); if (!b) return;
  b.addEventListener('click', function () {
    if (!confirm('سيُحذف كل ما حفظته في هذا التطبيق من هذا الجهاز. هل تريد المتابعة؟')) return;
    try {
      Object.keys(localStorage).forEach(function (k) {
        if (/^nilo-finishes/.test(k) || (k.indexOf('nf-') === 0 && k !== 'nf-lang' && k !== 'nf-theme')) localStorage.removeItem(k);
      });
    } catch (e) {}
    location.reload();
  });
}
