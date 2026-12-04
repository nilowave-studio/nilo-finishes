/* Nilowave app emblem: animated gold line symbol (SMIL, no filters). kind: book | brief | house | car */
function niloEmblem(kind) {
  var mo = true; try { mo = !matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var an = function (x) { return ''; };
  var S = 'stroke="#C9A24B" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" fill="none"';
  var F = 'fill="rgba(201,162,75,.16)"';
  var g = {
    book: '<path d="M60 40C48 31 32 31 21 35V86C32 82 48 82 60 90C72 82 88 82 99 86V35C88 31 72 31 60 40Z" ' + S + ' ' + F + '/><path d="M60 40V90" ' + S + '/>' +
      '<path d="M32 48C38 47 44 47 50 49M32 59C38 58 44 58 50 60M32 70C38 69 44 69 50 71" ' + S + ' stroke-width="2.4" opacity=".7"/>' +
      '<path d="M70 49C76 47 82 47 88 48M70 60C76 58 82 58 88 59" ' + S + ' stroke-width="2.4" opacity=".7"/>' +
      '<path d="M60 40C66 30 78 24 92 24" ' + S + ' stroke-width="2.4" stroke-dasharray="3 6">' + an('<animate attributeName="stroke-dashoffset" values="0;-18" dur="1.6s" repeatCount="indefinite"/>') + '</path>' +
      '<circle cx="94" cy="22" r="3.2" fill="#fff2c4">' + an('<animate attributeName="opacity" values="1;.3;1" dur="1.8s" repeatCount="indefinite"/>') + '</circle>',
    brief: '<rect x="26" y="46" width="68" height="42" rx="9" ' + S + ' ' + F + '/><path d="M47 46V40a6 6 0 016-6h14a6 6 0 016 6v6M26 64h68M55 64v6h10v-6" ' + S + '/>' +
      '<g>' + an('<animateTransform attributeName="transform" type="translate" values="0 0;0 -7;0 0" dur="2s" repeatCount="indefinite"/>') + '<circle cx="60" cy="24" r="8.5" fill="rgba(201,162,75,.3)" stroke="#e8d5a3" stroke-width="2.6"/><path d="M60 20v8M57 22.5h5a1.6 1.6 0 010 3h-4" stroke="#fff2c4" stroke-width="1.8" stroke-linecap="round" fill="none"/></g>',
    house: '<path d="M24 62L60 30L96 62" ' + S + '/><path d="M32 56V90H88V56" ' + S + ' ' + F + '/><path d="M52 90V70h16v20" ' + S + '/>' +
      '<path d="M20 100H100" ' + S + ' stroke-width="2.6"/><path d="M28 100v-5M40 100v-3M52 100v-5M64 100v-3M76 100v-5M88 100v-3M100 100v-5" stroke="#C9A24B" stroke-width="2" stroke-linecap="round" opacity=".7">' + an('<animateTransform attributeName="transform" type="translate" values="0 0;-12 0" dur="1.8s" repeatCount="indefinite"/>') + '</path>',
    car: '<path d="M16 76C13 76 12 73 12.5 70L15 63C16 61 19 60 22 59L50 56C56 50 64 47 74 47H86C94 47 101 51 106 55L112 56C115 57 117 61 117 66V70C117 73 115 76 112 76" ' + S + ' ' + F + '/><circle cx="36" cy="76" r="8" fill="#0B1220" ' + S + '/><circle cx="96" cy="76" r="8" fill="#0B1220" ' + S + '/>'
  };
  var ring = '<circle cx="60" cy="60" r="55" stroke="#C9A24B" stroke-width="1.6" stroke-dasharray="2 9" stroke-linecap="round" fill="none" opacity=".6">' + an('<animateTransform attributeName="transform" type="rotate" from="0 60 60" to="360 60 60" dur="40s" repeatCount="indefinite"/>') + '</circle>';
  return '<div class="nh-emb" aria-hidden="true"><div class="nh-embglow"></div><svg viewBox="0 0 120 120" fill="none">' + ring + '<g>' + an('<animateTransform attributeName="transform" type="translate" values="0 0;0 -2;0 0" dur="3.4s" repeatCount="indefinite"/>') + (g[kind] || g.book) + '</g></svg></div>';
}
/* Nilo Finishes - home screen (styled after the Nilowave site), global search, "more" page, drawer. */
'use strict';

function closeDrawer() { const d = document.getElementById('nf-drawer'); if (d) d.classList.remove('open'); }
document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('[data-act]');
  if (!a) return;
  const d = document.getElementById('nf-drawer');
  if (a.dataset.act === 'menu' && d) d.classList.add('open');
  if (a.dataset.act === 'menu-close') closeDrawer();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });

function viewHome() {
  const WAVES = '<svg class="nh-waves" viewBox="0 0 720 60" fill="none" aria-hidden="true"><path d="M0 30c60-24 120-24 180 0s120 24 180 0 120-24 180 0 120 24 180 0" stroke="#3f7d8c" stroke-width="2" opacity=".55"/><path d="M0 42c60-24 120-24 180 0s120 24 180 0 120-24 180 0 120 24 180 0" stroke="#c9a24b" stroke-width="2" opacity=".35"/><path d="M0 18c60-24 120-24 180 0s120 24 180 0 120-24 180 0 120 24 180 0" stroke="#e8d5a3" stroke-width="1.5" opacity=".25"/></svg>';
  const tools = NAV2.slice(0, 6);
  const cats = CATS.map(c => '<a class="nh-cat" href="#/library" data-hcat="' + c.id + '">' + icon(c.icon) + '<span>' + esc(c.name) + '</span></a>').join('');
  return shell(
    '<section class="nh-hero">' + niloEmblem('house') + '' +
    '<p class="nh-kicker">من أرض النيل إلى العالم</p>' +
    '<h1>شطّب بيتك <span class="nh-w">بحساب</span>،<br>مش بالتخمين.</h1>' +
    '<p class="nh-tag"><span>أسعار موثقة بالجنيه، بتاريخها ومصدرها.</span><span>حاسبات كميات لكل بند.</span><span>ميزانيات جاهزة للتصدير إلى <bdi>PDF</bdi> و <bdi>Excel</bdi>.</span><span class="nh-tag-sub">مجانًا. تعمل بلا إنترنت، وبياناتك تبقى على جهازك.</span></p>' +
    '<div class="nh-actions"><a class="nh-btn nh-gold" href="#/library">تصفح المكتبة</a><a class="nh-btn nh-ghost" href="#/projects">ابدأ مشروعك</a></div>' +
    '<a class="dsearch nh-search" href="#/search">' + icon('search') + '<span>ابحث عن خامة أو أداة أو مشروع</span></a>' + WAVES + '</section>' +
    '<div class="nh-stats"><div><b>' + ITEMS.length + '</b><small>خامة بأسعار موثقة</small></div><div><b>' + CATS.length + '</b><small>قسم تشطيب</small></div><div><b>' + NAV2.length + '</b><small>أداة وحاسبة</small></div></div>' +
    '<p class="nh-kicker nh-k2">الأقسام</p><div class="nh-cats">' + cats + '</div>' +
    '<p class="nh-kicker nh-k2">أدوات تستخدمها كل يوم</p>' +
    '<div class="cards">' + tools.map(n => '<a class="card click nh-card" href="#/' + n.route + '"><div class="linkcard">' + icon(n.icon) + '<div><h3>' + n.label + '</h3><small>' + n.desc + '</small></div></div></a>').join('') + '</div>' +
    '<div class="nh-end"><p>من Nilowave Studio. أدوات عملية، بلا تسجيل، وتعمل دون إنترنت.</p><a class="nh-btn nh-ghost" href="https://nilowave.pages.dev" target="_blank" rel="noopener">زيارة Nilowave</a></div>',
    '');
}

function viewMore() {
  const items = NAV.filter(n => MOBILE_NAV.indexOf(n.route) < 0).concat([{ route: 'howto', icon: 'lib', label: 'كيفية الاستخدام' }, { route: 'compare', icon: 'compare', label: 'مقارنة الخامات' }, { route: 'search', icon: 'search', label: 'بحث' }]);
  return shell('<div class="page-h"><h1>المزيد</h1></div><div class="cards">' + items.map(n =>
    '<a class="card click" href="#/' + n.route + '"><div class="linkcard">' + icon(n.icon) + '<div><h3>' + n.label + '</h3></div></div></a>').join('') + '</div>', 'more');
}

/* ---------- how to use ---------- */
function viewHowto() {
  return shell('<div class="page-h"><h1>كيفية الاستخدام</h1></div>' +
    '<div class="card"><div class="ht-vid"><video id="ht-v" controls playsinline preload="none" poster="media/howto-ar.jpg">' +
    '<source src="media/howto-ar.mp4" type="video/mp4">متصفحك لا يستطيع تشغيل الفيديو.</video></div>' +
    '<p class="muted">فيديو قصير بلا صوت: من المكتبة إلى إضافة بند في مشروع وحساب التكلفة. أقل من نصف دقيقة.</p></div>' +
    '<div class="card"><h3>أربع خطوات</h3><ol class="ht-steps">' +
    '<li>افتح «المكتبة» واختر الخامة. كل خامة فيها نطاق سعر وماركات ومقاسات الوحدة.</li>' +
    '<li>ابدأ مشروعًا جديدًا وأضف البنود: الكمية والمقاس والسعر، والتطبيق يحسب الإجمالي.</li>' +
    '<li>استخدم الحاسبات للدهانات والسيراميك والخرسانة والألوميتال قبل ما تشتري.</li>' +
    '<li>كل ما تحفظه يبقى على جهازك، وتقدر تصدّر المشروع CSV أو PDF للعميل.</li>' +
    '</ol></div>', 'more');
}

/* ---------- global search ---------- */
function nrm(s) {
  return String(s || '').toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').trim();
}
function sHit(q, fields) { const n = nrm(fields.filter(Boolean).join(' ')); return q.split(/\s+/).every(w => n.indexOf(w) >= 0); }
function searchGroups(q) {
  const g = [];
  const add = (title, items) => { if (items.length) g.push({ title, total: items.length, items: items.slice(0, 8) }); };
  add('الصفحات', NAV_ALL.concat([{ route: 'search', icon: 'search', label: 'بحث' }]).filter(n => sHit(q, [n.label])).map(n => ({ t: n.label, s: '', go: '#/' + n.route, ic: n.icon })));
  add('الأدوات', NAV2.filter(n => sHit(q, [n.label, n.desc])).map(n => ({ t: n.label, s: n.desc, go: '#/' + n.route, ic: n.icon })));
  add('الخامات', ITEMS.filter(i => sHit(q, [i.name, i.brands.join(' '), catOf(i.cat).name])).map(i => ({ t: i.name, s: catOf(i.cat).name + ' · ' + range(i.min, i.max) + ' / ' + i.unit, go: '#/item/' + i.id, ic: catOf(i.cat).icon })));
  add('مشاريعي', store.projects.filter(p => sHit(q, [p.name])).map(p => ({ t: p.name, s: p.items.length + ' بند', go: '#/project/' + p.id, ic: 'folder' })));
  add('المصطلحات', GLOSSARY.filter(x => sHit(q, [x.t, x.d])).map(x => ({ t: x.t, s: x.d, go: '#/glossary', ic: 'lib' })));
  add('أسئلة شائعة', FAQ.filter(f => sHit(q, [f.q, f.a])).map(f => ({ t: f.q, s: '', go: '#/faq', ic: 'info' })));
  return g;
}
function searchResults(q) {
  if (!q) return '<p class="muted">اكتب اسم خامة أو ماركة أو أداة أو مشروع.</p>';
  const gs = searchGroups(q);
  if (!gs.length) return '<div class="empty"><p>لا نتائج مطابقة.</p></div>';
  return gs.map(g => '<div class="card"><div class="card-h"><h3>' + g.title + '</h3><span class="chip">' + g.total + '</span></div>' +
    g.items.map(r => '<a class="s-row" href="' + r.go + '">' + icon(r.ic || 'lib') + '<span class="grow"><b>' + esc(r.t) + '</b>' + (r.s ? '<small>' + esc(r.s) + '</small>' : '') + '</span></a>').join('') + '</div>').join('');
}
function viewSearch() {
  return shell('<h1>بحث</h1><div class="s-bar">' + icon('search') + '<input id="nf-q" type="search" placeholder="ابحث في المكتبة والأدوات والمشاريع" autocomplete="off" enterkeyhint="search"></div><div id="nf-res">' + searchResults('') + '</div>', 'search');
}
document.addEventListener('input', e => {
  if (e.target && e.target.id === 'nf-q') { const h = document.getElementById('nf-res'); if (h) h.innerHTML = searchResults(nrm(e.target.value)); }
});
window.addEventListener('hashchange', () => {
  if (location.hash.replace(/^#\/?/, '') === 'search') setTimeout(() => { const i = document.getElementById('nf-q'); if (i) i.focus(); }, 60);
});
document.addEventListener('click', e => {
  const c = e.target.closest && e.target.closest('[data-hcat]');
  if (c && typeof libState !== 'undefined') libState.cat = c.dataset.hcat;
});
