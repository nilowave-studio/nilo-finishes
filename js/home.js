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
    '<section class="nh-hero"><div class="nh-sun"></div>' +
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
  const items = NAV.filter(n => MOBILE_NAV.indexOf(n.route) < 0).concat([{ route: 'compare', icon: 'compare', label: 'مقارنة الخامات' }, { route: 'search', icon: 'search', label: 'بحث' }]);
  return shell('<div class="page-h"><h1>المزيد</h1></div><div class="cards">' + items.map(n =>
    '<a class="card click" href="#/' + n.route + '"><div class="linkcard">' + icon(n.icon) + '<div><h3>' + n.label + '</h3></div></div></a>').join('') + '</div>', 'more');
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
