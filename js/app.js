/* Nilo Finishes - app logic (Arabic RTL, offline-first) */
'use strict';

/* ---------- icons ---------- */
const IC = {
  paint: '<path d="M4 4h13v5H4z"/><path d="M15 6h3v4h-8v3"/><path d="M9 13h3v7H9z"/>',
  tiles: '<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/>',
  stone: '<path d="M5 5h14l2 5H3z"/><path d="M4 14h16"/><path d="M6 18h12"/>',
  wood: '<path d="M3 6h18M3 12h18M3 18h18"/><path d="M9 6v6M15 12v6"/>',
  roll: '<rect x="4" y="3" width="10" height="18" rx="2"/><path d="M14 6h4a2 2 0 0 1 2 2v11h-6"/>',
  ceiling: '<path d="M3 5h18"/><path d="M5 5v4a3 3 0 0 0 6 0V5"/><path d="M13 5v4a3 3 0 0 0 6 0V5"/><path d="M12 15v3M9 21h6"/>',
  window: '<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M12 3v18M4 12h16"/>',
  door: '<rect x="6" y="3" width="12" height="18" rx="1"/><circle cx="15" cy="12" r="1"/>',
  kitchen: '<path d="M4 4h16v6H4z"/><path d="M4 10v10h7V10M13 10v10h7V10"/><path d="M7 7h2M15 13v3"/>',
  bath: '<path d="M4 12h16v2a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M6 12V5a2 2 0 0 1 4 0"/>',
  bolt: '<path d="M13 2 5 13h6l-1 9 8-11h-6z"/>',
  bulb: '<path d="M9 18h6"/><path d="M10 21h4"/><path d="M12 3a6 6 0 0 1 4 10c-.8.8-1 1.5-1 3h-6c0-1.5-.2-2.2-1-3a6 6 0 0 1 4-10z"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  link: '<path d="M10 14a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 10a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  bricks: '<path d="M3 8h18v12H3z"/><path d="M3 12h18M3 16h18M9 8v4M15 12v4M9 16v4"/>',
  lib: '<path d="M4 4h6v16H4zM14 4h6v16h-6z"/>',
  calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 7h6M9 12h.01M12 12h.01M15 12h.01M9 15h.01M12 15h.01M15 15h.01"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  compare: '<path d="M8 3v18M16 3v18"/><path d="M3 8h5M3 16h5M16 8h5M16 16h5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>',
  pdf: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>',
  xls: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12l6 6M15 12l-6 6"/>',
  back: '<path d="M15 6l-6 6 6 6"/>',
  home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  more: '<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4-4"/>',
  date: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 3v4M16 3v4M4 11h16"/>'
};
function icon(n, cls) { return '<svg class="' + (cls || 'ic') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + (IC[n] || IC.lib) + '</svg>'; }

/* ---------- store ---------- */
const SKEY = 'nilo-finishes-v1';
let store = { projects: [] };
try { const s = JSON.parse(localStorage.getItem(SKEY)); if (s && Array.isArray(s.projects)) store = s; } catch (e) {}
function save() { localStorage.setItem(SKEY, JSON.stringify(store)); }
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
function fmt(n) { return Math.round(n).toLocaleString('en-US'); }
function money(n) { return fmt(n) + ' ج'; }
function range(a, b) { return a === b ? money(a) : money(a) + ' - ' + money(b); }
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function catOf(id) { return CATS.find(c => c.id === id) || CATS[0]; }
function itemOf(id) { return ITEMS.find(i => i.id === id); }
function num(v, d) { const n = parseFloat(v); return isNaN(n) || n < 0 ? (d || 0) : n; }
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 2200); }

/* ---------- theme (6 themes, dark navy/gold is the brand default) ---------- */
const THEMES = [
  { id: 'dark', name: 'داكن - هوية نايلو ويف' },
  { id: 'light', name: 'فاتح' },
  { id: 'sand', name: 'رملي' },
  { id: 'ocean', name: 'محيطي' },
  { id: 'emerald', name: 'زمردي' },
  { id: 'rose', name: 'وردي' }
];
function currentTheme() { try { return localStorage.getItem('nf-theme') || 'dark'; } catch (e) { return 'dark'; } }
function applyTheme(t) {
  if (!THEMES.some(x => x.id === t)) t = 'dark';
  document.documentElement.setAttribute('data-theme', t);
  try { localStorage.setItem('nf-theme', t); } catch (e) {}
}

/* ---------- layout ---------- */
const NAV = [
  { route: '', icon: 'home', label: 'الرئيسية' },
  { route: 'library', icon: 'lib', label: 'المكتبة' },
  { route: 'projects', icon: 'folder', label: 'مشاريعي' },
  { route: 'tools', icon: 'calc', label: 'الأدوات' },
  { route: 'about', icon: 'info', label: 'حول' }
];
const MOBILE_NAV = ['', 'library', 'projects', 'tools'];
const NAV_GROUPS = [
  ['', ['']],
  ['الخامات والميزانية', ['library', 'projects', 'compare']],
  ['الأدوات', ['tools']],
  ['', ['about']]
];
const LOGO = '<svg width="34" height="34" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="22" r="10" fill="#C9A24B"/><path d="M6 40c6-6 12-6 18 0s12 6 18 0 12-6 16 0" fill="none" stroke="#C9A24B" stroke-width="3.5" stroke-linecap="round"/><path d="M6 50c6-6 12-6 18 0s12 6 18 0 12-6 16 0" fill="none" stroke="#C9A24B" stroke-width="3.5" stroke-linecap="round" opacity=".55"/></svg>';
const NAV_ALL = NAV.concat([{ route: 'compare', icon: 'compare', label: 'مقارنة الخامات' }]);
function navGrouped(active, cls) {
  return NAV_GROUPS.map(g => (g[0] ? '<div class="nav-grp">' + g[0] + '</div>' : '') + g[1].map(k => {
    const n = NAV_ALL.find(x => x.route === k);
    return '<a class="' + cls + (active === k ? ' active' : '') + '" href="#/' + k + '">' + icon(n.icon) + '<span>' + n.label + '</span></a>';
  }).join('')).join('');
}
function shell(content, active) {
  const searchLink = '<a class="nav-item' + (active === 'search' ? ' active' : '') + '" href="#/search">' + icon('search') + '<span>بحث</span></a>';
  const bottom = MOBILE_NAV.map(k => {
    const n = NAV.find(x => x.route === k);
    return '<a class="tab' + (active === k ? ' active' : '') + '" href="#/' + k + '">' + icon(n.icon) + '<span>' + n.label + '</span></a>';
  }).join('') + '<a class="tab' + (MOBILE_NAV.indexOf(active) < 0 ? ' active' : '') + '" href="#/more">' + icon('more') + '<span>المزيد</span></a>';
  return '<div class="layout"><aside class="side"><div class="brand">' + LOGO + '<div><b>Nilo Finishes</b><small>نيلو للتشطيبات</small></div></div><nav>' + searchLink + navGrouped(active, 'nav-item') + '</nav>' +
    '<div class="side-foot">من Nilowave Studio<br>من أرض النيل إلى العالم</div></aside>' +
    '<main class="main"><header class="top"><div class="brand-m">' + LOGO + '<b>Nilo Finishes</b></div><span class="grow"></span>' +
    '<a class="iconbtn" href="#/search" aria-label="بحث">' + icon('search') + '</a>' +
    '<button type="button" class="iconbtn" data-act="menu" aria-label="القائمة">' + icon('menu') + '</button></header>' +
    '<div class="content">' + content + '</div></main>' +
    '<nav class="tabbar">' + bottom + '</nav>' +
    '<div class="drawer-wrap" id="nf-drawer"><div class="drawer-bg" data-act="menu-close"></div><aside class="drawer">' +
    '<div class="drawer-h"><div class="brand-m">' + LOGO + '<b>Nilo Finishes</b></div><span class="grow"></span>' +
    '<button type="button" class="iconbtn" data-act="menu-close" aria-label="إغلاق">×</button></div>' +
    '<a class="dsearch" href="#/search">' + icon('search') + '<span>ابحث في المكتبة والأدوات والمشاريع</span></a>' +
    '<nav>' + navGrouped(active, 'd-item') + '</nav>' +
    '<div class="side-foot">من Nilowave Studio<br>من أرض النيل إلى العالم</div></aside></div></div>';
}

/* ---------- library ---------- */
let libState = { q: '', cat: 'all', sort: 'name' };
function viewLibrary() {
  const chips = '<div class="tf-chips">' +
    '<button type="button" class="tf-chip' + (libState.cat === 'all' ? ' on' : '') + '" data-cat="all">الكل</button>' +
    CATS.map(c => '<button type="button" class="tf-chip' + (libState.cat === c.id ? ' on' : '') + '" data-cat="' + c.id + '">' + c.name + '</button>').join('') + '</div>';
  let list = ITEMS.filter(i => (libState.cat === 'all' || i.cat === libState.cat) &&
    (!libState.q || (i.name + ' ' + i.brands.join(' ') + ' ' + catOf(i.cat).name).includes(libState.q)));
  if (libState.sort === 'lo') list = list.slice().sort((a, b) => a.min - b.min);
  else if (libState.sort === 'hi') list = list.slice().sort((a, b) => b.max - a.max);
  else list = list.slice().sort((a, b) => a.name.localeCompare(b.name, 'ar'));

  const cards = list.map(i => {
    const c = catOf(i.cat);
    return '<a class="card click mcard" href="#/item/' + i.id + '">' +
      '<div class="mvis">' + icon(c.icon, 'ic big') + '</div>' +
      '<div class="mbody"><div class="mrow"><h3>' + esc(i.name) + '</h3></div>' +
      '<small>' + esc(c.name) + ' · ' + esc(i.brands.slice(0, 3).join('، ')) + '</small>' +
      '<div class="mrow mprice"><b>' + range(i.min, i.max) + '</b><span class="muted">/ ' + esc(i.unit) + '</span></div>' +
      '<div class="mrow"><span class="chip">' + icon('date', 'ic tiny') + ' ' + esc(i.date) + '</span>' + (i.est ? '<span class="chip warn-chip">تقديري</span>' : '') + '</div>' +
      '</div></a>';
  }).join('') || '<div class="empty">لا نتائج مطابقة للبحث.</div>';

  return shell(
    '<div class="page-h"><h1>مكتبة خامات التشطيب</h1><span class="chip">' + ITEMS.length + ' خامة · ' + CATS.length + ' قسمًا</span></div>' +
    '<p class="muted">أسعار استرشادية محدثة بالجنيه المصري مع تاريخ آخر مراجعة ومصدرها. اضغط على أي خامة لحساب الكمية والتكلفة.</p>' +
    '<div class="row" style="margin-bottom:12px"><div class="grow" style="position:relative"><input class="search" id="q" placeholder="ابحث عن خامة أو ماركة..." value="' + esc(libState.q) + '"></div>' +
    '<select id="sort" class="inline-sel"><option value="name">بالاسم</option><option value="lo">السعر: من الأقل</option><option value="hi">السعر: من الأعلى</option></select></div>' +
    chips +
    '<div class="cards">' + cards + '</div>' +
    '<div class="card" style="margin-top:14px"><small>' + esc(DISCLAIMER) + '</small></div>', 'library');
}

/* ---------- calculators ---------- */
function calcFields(i) {
  const f = [];
  const fld = (id, label, val, step) => '<label class="fld"><span>' + label + '</span><input type="number" inputmode="decimal" id="' + id + '" value="' + val + '" min="0" step="' + (step || 'any') + '"></label>';
  if (i.calc === 'paint') {
    f.push('<div class="three">' + fld('c-l', 'طول الغرفة (م)', 4) + fld('c-w', 'العرض (م)', 4) + fld('c-h', 'الارتفاع (م)', 3) + '</div>');
    f.push('<div class="three">' + fld('c-doors', 'عدد الأبواب', 1, 1) + fld('c-win', 'عدد الشبابيك', 1, 1) + fld('c-coats', 'عدد الأوجه', 2, 1) + '</div>');
    f.push('<div class="row wrap"><label class="chk"><input type="checkbox" id="c-ceil" checked><span>دهان السقف أيضًا</span></label>' +
      '<label class="chk"><input type="checkbox" id="c-primer" checked><span>طبقة سيلر أساس</span></label></div>');
  } else if (i.calc === 'floor') {
    f.push('<div class="three">' + fld('c-l', 'طول الغرفة (م)', 4) + fld('c-w', 'العرض (م)', 4) + fld('c-waste', 'نسبة الهادر %', 12, 1) + '</div>');
    f.push('<small>يُنصح بهادر 10-15% للقص والكسر في السيراميك والباركيه.</small>');
  } else if (i.calc === 'wallpaper') {
    f.push('<div class="three">' + fld('c-perim', 'محيط الحوائط (م)', 12) + fld('c-h', 'الارتفاع (م)', 2.7) + fld('c-open', 'مساحة الفتحات (م²)', 3) + '</div>');
    f.push('<small>يُضاف 15% هادر لتطابق النقشة. الرول يغطي حوالي 5.5 م².</small>');
  } else if (i.calc === 'ceiling') {
    f.push('<div class="two">' + fld('c-l', 'طول الغرفة (م)', 4) + fld('c-w', 'العرض (م)', 4) + '</div>');
    f.push('<small>أسعار الجبس بورد في المكتبة شاملة الخامة والتركيب.</small>');
  } else if (i.calc === 'aluminium') {
    f.push('<div class="three">' + fld('c-count', 'عدد الشبابيك', 2, 1) + fld('c-ww', 'عرض الشباك (م)', 1.2) + fld('c-wh', 'ارتفاع الشباك (م)', 1.2) + '</div>');
  } else if (i.calc === 'count') {
    f.push('<div class="two">' + fld('c-count', 'العدد', 1, 1) + '</div>');
  } else if (i.calc === 'points') {
    f.push('<div class="two">' + fld('c-count', 'عدد النقاط', 20, 1) + '</div>');
    f.push('<small>شقة 100 م² تحتاج عادة 70-90 نقطة. الأسعار مصنعية فقط بدون خامات.</small>');
  } else if (i.calc === 'meter') {
    f.push('<div class="two">' + fld('c-len', 'طول المطبخ (متر طولي)', 3) + '</div>');
  } else if (i.calc === 'area') {
    f.push('<div class="two">' + fld('c-area', 'المساحة (م²)', 100) + '</div>');
  }
  f.push('<div class="two"><label class="fld"><span>مصنعية إضافية (ج / ' + esc(laborUnit(i)) + ') - اختياري</span><input type="number" inputmode="decimal" id="c-labor" value="' + (i.labor ? i.labor.min : 0) + '" min="0" step="any"></label>' +
    '<label class="fld"><span>أقصى مصنعية (ج / ' + esc(laborUnit(i)) + ')</span><input type="number" inputmode="decimal" id="c-labor2" value="' + (i.labor ? i.labor.max : 0) + '" min="0" step="any"></label></div>');
  return f.join('');
}
function laborUnit(i) {
  if (i.calc === 'count' || i.calc === 'points') return i.unit;
  if (i.calc === 'meter') return 'متر';
  return 'م²';
}
function calcRun(i) {
  const v = id => num(($('#' + id) || {}).value);
  let qty = 0, qtyLabel = '', area = 0, extra = null;
  if (i.calc === 'paint') {
    const L = v('c-l'), W = v('c-w'), H = v('c-h');
    area = Math.max(0, 2 * H * (L + W) - 1.9 * v('c-doors') - 1.5 * v('c-win')) + ($('#c-ceil') && $('#c-ceil').checked ? L * W : 0);
    const coats = Math.max(1, v('c-coats'));
    const kg = area * coats / (i.coverage || 8);
    const buckets = Math.ceil(kg / i.size);
    qty = buckets; qtyLabel = buckets + ' × ' + i.unit + ' (' + kg.toFixed(1) + ' كجم لـ ' + area.toFixed(1) + ' م² في ' + coats + ' وجه)';
    if ($('#c-primer') && $('#c-primer').checked) {
      const pails = Math.ceil(area / 75);
      extra = { name: 'سيلر مائي (بريمر)', qty: pails, unit: 'بستلة 7.5 لتر', min: pails * 419, max: pails * 419 };
    }
  } else if (i.calc === 'floor') {
    const L = v('c-l'), W = v('c-w');
    area = L * W;
    qty = area * (1 + v('c-waste') / 100);
    qtyLabel = qty.toFixed(2) + ' م² شراء (صافي ' + area.toFixed(2) + ' م² + هادر)';
  } else if (i.calc === 'wallpaper') {
    area = Math.max(0, v('c-perim') * v('c-h') - v('c-open'));
    qty = Math.ceil(area * 1.15 / 5.5);
    qtyLabel = qty + ' رول (' + area.toFixed(1) + ' م² + 15% هادر نقشة)';
  } else if (i.calc === 'ceiling') {
    area = v('c-l') * v('c-w'); qty = area;
    qtyLabel = qty.toFixed(2) + ' م² سقف';
  } else if (i.calc === 'aluminium') {
    qty = v('c-count') * v('c-ww') * v('c-wh');
    qtyLabel = qty.toFixed(2) + ' م² إجمالي (' + v('c-count') + ' فتحة)';
    area = qty;
  } else if (i.calc === 'count' || i.calc === 'points') {
    qty = v('c-count'); area = qty;
    qtyLabel = qty + ' × ' + i.unit;
  } else if (i.calc === 'meter') {
    qty = v('c-len'); area = qty;
    qtyLabel = qty + ' متر طولي';
  } else if (i.calc === 'area') {
    qty = v('c-area'); area = qty;
    qtyLabel = qty + ' م²';
  }
  const matMin = qty * i.min, matMax = qty * i.max;
  const labBase = (i.calc === 'count' || i.calc === 'points' || i.calc === 'meter') ? qty : area;
  const labMin = labBase * v('c-labor'), labMax = labBase * v('c-labor2');
  return { qty, qtyLabel, area, matMin, matMax, labMin, labMax, extra,
    totMin: matMin + labMin + (extra ? extra.min : 0), totMax: matMax + labMax + (extra ? extra.max : 0) };
}

/* ---------- item view ---------- */
function viewItem(id) {
  const i = itemOf(id);
  if (!i) { location.hash = '#/library'; return ''; }
  const c = catOf(i.cat);
  setTimeout(() => { runCalc(i); }, 0);
  return shell(
    '<div class="page-h"><a class="btn ghost small" href="#/">' + icon('back', 'ic tiny') + ' المكتبة</a></div>' +
    '<div class="card"><div class="row wrap" style="align-items:flex-start">' +
    '<div class="mvis big-vis">' + icon(c.icon, 'ic huge') + '</div>' +
    '<div class="grow"><h1 style="margin-bottom:6px">' + esc(i.name) + '</h1>' +
    '<p class="muted" style="margin-top:0">' + esc(i.desc || '') + '</p>' +
    '<div class="row wrap">' + i.brands.map(b => '<span class="chip">' + esc(b) + '</span>').join('') + '</div></div></div></div>' +

    '<div class="grid2">' +
    '<div class="card"><div class="card-h"><h3>السعر الحالي</h3><span class="chip">' + esc(c.name) + '</span></div>' +
    '<div class="pval">' + range(i.min, i.max) + ' <span class="muted">/ ' + esc(i.unit) + '</span></div>' +
    '<div class="kv"><span>آخر مراجعة</span><b>' + esc(i.date) + '</b></div>' +
    '<div class="kv"><span>المصدر</span><b>' + esc(i.src) + '</b></div>' +
    (i.est ? '<small>سعر تقديري بلا مصدر رسمي ثابت.</small>' : '') + '</div>' +

    '<div class="card"><div class="card-h"><h3>حاسبة الكمية والتكلفة</h3></div>' +
    '<div class="form">' + calcFields(i) +
    '<button type="button" class="btn primary big" id="c-go">احسب</button></div></div>' +
    '</div>' +

    '<div id="c-result"></div>', '');
}

function runCalc(i) {
  const go = $('#c-go');
  if (go) go.onclick = () => runCalc(i);
  const r = calcRun(i);
  const rows = [
    '<div class="kv"><span>الكمية المطلوبة</span><b>' + esc(r.qtyLabel) + '</b></div>',
    '<div class="kv"><span>تكلفة الخامات</span><b>' + range(r.matMin, r.matMax) + '</b></div>'
  ];
  if (r.extra) rows.push('<div class="kv"><span>' + esc(r.extra.name) + ' (' + r.extra.qty + ' × ' + esc(r.extra.unit) + ')</span><b>' + money(r.extra.min) + '</b></div>');
  if (r.labMin || r.labMax) rows.push('<div class="kv"><span>المصنعية</span><b>' + range(r.labMin, r.labMax) + '</b></div>');
  rows.push('<div class="kv big"><span>الإجمالي التقريبي</span><b>' + range(r.totMin, r.totMax) + '</b></div>');
  $('#c-result').innerHTML =
    '<div class="card welcome"><div class="card-h"><h3>النتيجة</h3><span class="chip">تقريبي</span></div>' +
    rows.join('') +
    '<div class="row wrap" style="margin-top:10px">' +
    '<select id="c-proj" class="inline-sel grow"><option value="">اختر مشروعًا...</option>' +
    store.projects.map(p => '<option value="' + p.id + '">' + esc(p.name) + '</option>').join('') +
    '<option value="__new">+ مشروع جديد</option></select>' +
    '<button type="button" class="btn primary" id="c-add">' + icon('plus', 'ic tiny') + ' أضف إلى المشروع</button></div>' +
    '<small class="note">يُحفظ البند بأسعار اليوم الاسترشادية، ويمكنك تعديل الكمية والمصنعية داخل المشروع.</small></div>';
  $('#c-add').onclick = () => {
    let pid = $('#c-proj').value;
    if (pid === '__new') {
      const name = prompt('اسم المشروع الجديد:', 'شقتي');
      if (!name) return;
      pid = uid();
      store.projects.push({ id: pid, name, created: new Date().toISOString().slice(0, 10), items: [] });
    }
    if (!pid) { toast('اختر مشروعًا أولًا'); return; }
    const p = store.projects.find(x => x.id === pid);
    if (!p) return;
    const labBase = (i.calc === 'count' || i.calc === 'points' || i.calc === 'meter') ? r.qty : r.area;
    p.items.push({
      key: uid(), itemId: i.id, name: i.name, unit: i.unit, phase: i.phase,
      qty: +r.qty.toFixed(2), qtyLabel: r.qtyLabel,
      min: i.min, max: i.max,
      laborMin: labBase ? +(r.labMin / labBase).toFixed(2) : 0,
      laborMax: labBase ? +(r.labMax / labBase).toFixed(2) : 0,
      laborUnit: laborUnit(i), laborBase: +labBase.toFixed(2),
      extra: r.extra || null, date: i.date
    });
    save();
    toast('تمت الإضافة إلى «' + p.name + '»');
    location.hash = '#/project/' + pid;
  };
}

/* ---------- projects ---------- */
function entryTotals(e) {
  const matMin = e.qty * e.min, matMax = e.qty * e.max;
  const labMin = (e.laborBase || 0) * (e.laborMin || 0), labMax = (e.laborBase || 0) * (e.laborMax || 0);
  const ex = e.extra ? e.extra.min : 0;
  return { min: matMin + labMin + ex, max: matMax + labMax + ex };
}
function projectTotals(p) {
  let min = 0, max = 0;
  p.items.forEach(e => { const t = entryTotals(e); min += t.min; max += t.max; });
  return { min, max };
}
function viewProjects() {
  const list = store.projects.map(p => {
    const t = projectTotals(p);
    return '<a class="card click" href="#/project/' + p.id + '"><div class="linkcard">' + icon('folder') +
      '<div class="grow"><h3>' + esc(p.name) + '</h3><small>' + p.items.length + ' بند · أُنشئ ' + esc(p.created) + '</small></div>' +
      '<div style="text-align:end"><b class="gold-t">' + range(t.min, t.max) + '</b><br><small>تقريبي</small></div>' +
      '</div></a>';
  }).join('') || '<div class="empty">لا مشاريع بعد. احسب أي خامة من المكتبة وأضفها إلى مشروعك الأول.</div>';
  return shell(
    '<div class="page-h"><h1>مشاريعي</h1><div class="row"><a class="btn ghost" href="#/compare">' + icon('compare', 'ic tiny') + ' قارن</a><button type="button" class="btn primary" id="p-new">' + icon('plus', 'ic tiny') + ' مشروع جديد</button></div></div>' +
    '<p class="muted">كل مشروع هو ميزانية تشطيب مستقلة: خامات ومصنعيات مقسمة على المراحل، مع تصدير PDF وExcel.</p>' +
    list, 'projects');
}
function viewProject(id) {
  const p = store.projects.find(x => x.id === id);
  if (!p) { location.hash = '#/projects'; return ''; }
  const byPhase = {};
  p.items.forEach(e => { (byPhase[e.phase] = byPhase[e.phase] || []).push(e); });
  const phases = PHASES.filter(ph => byPhase[ph]);
  let html = '';
  phases.forEach(ph => {
    let pMin = 0, pMax = 0;
    const rows = byPhase[ph].map(e => {
      const t = entryTotals(e); pMin += t.min; pMax += t.max;
      return '<li><div class="grow"><b>' + esc(e.name) + '</b><br><small>' + esc(e.qtyLabel) + ' · ' + range(e.min, e.max) + ' / ' + esc(e.unit) +
        ((e.laborMin || e.laborMax) ? ' · مصنعية ' + range(e.laborMin, e.laborMax) + '/' + esc(e.laborUnit) : '') + '</small></div>' +
        '<div style="text-align:end"><b>' + range(t.min, t.max) + '</b></div>' +
        '<button type="button" class="icon-btn" data-del="' + e.key + '" title="حذف">' + icon('trash') + '</button></li>';
    }).join('');
    html += '<div class="card"><div class="card-h"><h3>' + esc(ph) + '</h3><b class="gold-t">' + range(pMin, pMax) + '</b></div><ul class="list">' + rows + '</ul></div>';
  });
  if (!p.items.length) html = '<div class="empty">المشروع فارغ. أضف بنودًا من المكتبة.</div>';
  const t = projectTotals(p);
  return shell(
    '<div class="page-h"><a class="btn ghost small" href="#/projects">' + icon('back', 'ic tiny') + ' مشاريعي</a>' +
    '<div class="row">' +
    '<button type="button" class="btn ghost small" id="p-pdf">' + icon('pdf', 'ic tiny') + ' PDF</button>' +
    '<button type="button" class="btn ghost small" id="p-csv">' + icon('xls', 'ic tiny') + ' Excel</button>' +
    '<button type="button" class="btn danger small" id="p-del">' + icon('trash', 'ic tiny') + ' حذف</button></div></div>' +
    '<h1>' + esc(p.name) + '</h1>' +
    '<div class="stats"><div class="stat"><small>عدد البنود</small><b>' + p.items.length + '</b><em>في ' + phases.length + ' مراحل</em></div>' +
    '<div class="stat warn"><small>الحد الأدنى</small><b>' + money(t.min) + '</b><em>تقريبي</em></div>' +
    '<div class="stat warn"><small>الحد الأعلى</small><b>' + money(t.max) + '</b><em>تقريبي</em></div>' +
    '<div class="stat"><small>هامش التوقع</small><b>' + money(t.max - t.min) + '</b><em>بين الأقل والأعلى</em></div></div>' +
    html +
    '<div class="card"><small>الأسعار محفوظة بتاريخ مراجعتها عند الإضافة. حدّث البند من المكتبة إذا تغير سعر السوق. ' + esc(DISCLAIMER) + '</small></div>', 'projects');
}

/* ---------- compare ---------- */
let cmpSel = [];
function viewCompare() {
  const picks = store.projects.map(p =>
    '<label class="chk card" style="margin-bottom:8px"><input type="checkbox" class="cmp" value="' + p.id + '"' + (cmpSel.includes(p.id) ? ' checked' : '') + '><span class="grow">' + esc(p.name) + ' <small>(' + p.items.length + ' بند)</small></span></label>').join('') || '<div class="empty">أنشئ مشروعين على الأقل لتقارن بينهما.</div>';
  let table = '';
  const sel = store.projects.filter(p => cmpSel.includes(p.id));
  if (sel.length >= 2) {
    const rows = PHASES.map(ph => {
      const vals = sel.map(p => p.items.filter(e => e.phase === ph).reduce((a, e) => { const t = entryTotals(e); return { min: a.min + t.min, max: a.max + t.max }; }, { min: 0, max: 0 }));
      if (vals.every(v => !v.min && !v.max)) return '';
      const cheapest = vals.reduce((m, v, ix) => (v.min && (m.v === 0 || v.min < m.v)) ? { v: v.min, ix } : m, { v: 0, ix: -1 });
      return '<tr><td>' + esc(ph) + '</td>' + vals.map((v, ix) =>
        '<td class="num' + (ix === cheapest.ix && cheapest.ix >= 0 && sel.length > 1 ? ' best' : '') + '">' + (v.min || v.max ? range(v.min, v.max) : '—') + '</td>').join('') + '</tr>';
    }).join('');
    const totals = sel.map(p => projectTotals(p));
    const cheapT = totals.reduce((m, v, ix) => (v.min && (m.v === 0 || v.min < m.v)) ? { v: v.min, ix } : m, { v: 0, ix: -1 });
    table = '<div class="table-wrap"><table class="tbl"><thead><tr><th>المرحلة</th>' +
      sel.map(p => '<th class="num">' + esc(p.name) + '</th>').join('') + '</tr></thead><tbody>' + rows +
      '<tr class="trow-total"><td><b>الإجمالي</b></td>' + totals.map((t, ix) =>
        '<td class="num' + (ix === cheapT.ix ? ' best' : '') + '"><b>' + range(t.min, t.max) + '</b></td>').join('') + '</tr>' +
      '</tbody></table></div>' +
      '<p class="muted" style="margin-top:8px"><small>الخلايا المميزة بالذهبي هي الأقل تكلفة في صفها. قارن دائمًا على نفس المواصفات، ليس على السعر وحده.</small></p>';
  }
  return shell(
    '<div class="page-h"><h1>قارن الميزانيات</h1></div>' +
    '<p class="muted">اختر مشروعين أو أكثر لمقارنة تكلفة كل مرحلة والإجمالي. مفيد لمقارنة مستويي تشطيب أو عروض مختلفة.</p>' +
    picks + table, 'compare');
}

/* ---------- about / roadmap ---------- */
function viewAbout() {
  return shell(
    '<div class="page-h"><h1>عن Nilo Finishes</h1></div>' +
    '<div class="card"><p>أداة مجانية من Nilowave Studio لأصحاب التشطيبات في مصر: مكتبة خامات بأسعار محدثة وموثقة بتاريخها ومصدرها، حاسبات كميات لكل بند، وميزانيات مشاريع كاملة تصدّرها PDF أو Excel.</p>' +
    '<p class="muted">كل البيانات تُحفظ على جهازك فقط. لا تسجيل ولا خوادم.</p></div>' +
    '<div class="card"><div class="card-h"><h3>المظهر</h3></div>' +
    '<p class="muted" style="margin-top:0">الداكن بهوية نايلو ويف هو الافتراضي. اختر ما يريح عينك.</p>' +
    '<select id="theme-sel" class="sel">' + THEMES.map(t => '<option value="' + t.id + '">' + t.name + '</option>').join('') + '</select></div>' +
    '<div class="card"><div class="card-h"><h3>من Nilowave Studio</h3></div><ul class="list">' +
    '<li><span class="grow">موقع الاستوديو وكل الأدوات المجانية</span><a href="https://nilowave.pages.dev/" target="_blank" rel="noopener">nilowave.pages.dev</a></li>' +
    '<li><span class="grow">متجر القوالب والمنتجات الرقمية</span><a href="https://nilowave.gumroad.com/" target="_blank" rel="noopener">Gumroad</a></li>' +
    '<li><span class="grow">قناة يوتيوب: كورسات مجانية للفريلانسر</span><a href="https://www.youtube.com/@Nilowave" target="_blank" rel="noopener">@Nilowave</a></li>' +
    '<li><span class="grow">كورس Claude للمعماريين</span><span class="chip">قيد الإنتاج - قريبًا</span></li>' +
    '</ul></div>' +
    '<div class="card founder"><p class="kicker">المؤسس</p>' +
    '<p class="founder-name">محمد عبد الرحيم</p>' +
    '<p class="founder-bio">أنا مؤسس نايلو ويف، استوديو رقمي مستقل يطوّر أدوات عملية وكورسات منظّمة للمستقلين. يقوم منهجي على تعريف واضح لكل مشروع، وسجل واحد منظّم لسياق كل عميل، ومراجعة منهجية لكل عمل قبل تسليمه. تقدّم كورساتي هذا المنهج كما يجري في جلسات عمل حقيقية، بما فيها الحالات التي يحتاج فيها الناتج إلى تصحيح. وكل مواد نايلو ويف تسعى لأن تكون دقيقة وصريحة إزاء قدرات الأدوات التي تعلّمها وحدودها.</p>' +
    '<div class="founder-links">' +
    '<a href="https://www.linkedin.com/in/mohamed-abdel-raheem-6b4094292/" target="_blank" rel="noopener" aria-label="محمد عبد الرحيم على لينكدإن"><svg viewBox="0 0 24 24" role="img" aria-hidden="true"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg><span>لينكدإن</span></a>' +
    '<a href="https://www.instagram.com/raheem_universe/" target="_blank" rel="noopener" aria-label="محمد عبد الرحيم على إنستجرام"><svg viewBox="0 0 24 24" role="img" aria-hidden="true"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg><span>إنستجرام</span></a>' +
    '</div>' +
    '<div class="founder-advisor"><p class="a-name">محمد رأفت</p><p class="a-role">مستشار ومختبِر للمسائل القانونية والمالية</p><p class="a-desc">يقدّم الاستشارة ويختبر المحتوى القانوني والمالي في حاسبات وأدوات نايلو ويف.</p></div>' +
    '</div>' +
    '<div class="card"><div class="card-h"><h3>النشرة البريدية</h3></div>' +
    '<p class="muted" style="margin-top:0">رسالة قصيرة عند إطلاق أداة أو قالب جديد. بلا إزعاج.</p>' +
    '<form class="frm" action="https://buttondown.com/api/emails/embed-subscribe/nilowave" method="post" target="_blank" rel="noopener">' +
    '<input type="email" name="email" placeholder="بريدك الإلكتروني" required aria-label="البريد الإلكتروني">' +
    '<button type="submit">اشترك</button></form>' +
    '<p class="note">ستصلك رسالة تأكيد أولًا. عبر Buttondown.</p></div>' +
    '<div class="card"><p style="margin:0"><a href="https://nilowave.pages.dev/" target="_blank" rel="noopener">nilowave.pages.dev</a> · من أرض النيل إلى العالم</p></div>' +
    '<div class="card"><small>' + esc(DISCLAIMER) + '</small></div>' +
    '<h1 style="margin-top:18px">قريبًا</h1>' +
    '<p class="muted">النسخة الحالية مجانية بالكامل. هذه المزايا على خارطة الطريق:</p>' +
    '<div class="cards">' + ROADMAP.map(r => '<div class="card"><div class="mrow"><h3>' + esc(r.title) + '</h3><span class="chip">قريبًا</span></div><small>' + esc(r.desc) + '</small></div>').join('') + '</div>', 'about');
}

/* ---------- export ---------- */
function exportCSV(p) {
  const rows = [['المشروع', p.name], ['تاريخ الإنشاء', p.created], [],
    ['المرحلة', 'البند', 'الكمية', 'الوحدة', 'أقل سعر', 'أعلى سعر', 'مصنعية أقل/' + 'وحدة', 'مصنعية أعلى/وحدة', 'إجمالي أقل', 'إجمالي أعلى']];
  PHASES.forEach(ph => p.items.filter(e => e.phase === ph).forEach(e => {
    const t = entryTotals(e);
    rows.push([ph, e.name, e.qty, e.unit, e.min, e.max, e.laborMin || 0, e.laborMax || 0, Math.round(t.min), Math.round(t.max)]);
  }));
  const t = projectTotals(p);
  rows.push([], ['الإجمالي التقريبي', '', '', '', '', '', '', '', Math.round(t.min), Math.round(t.max)]);
  rows.push([], [DISCLAIMER]);
  const csv = '﻿' + rows.map(r => r.map(c => '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"').join(',')).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  a.download = p.name.replace(/[\\/:*?"<>|]/g, '-') + '.csv';
  a.click();
  toast('تم تنزيل ملف Excel (CSV)');
}
function exportPDF(p) {
  const t = projectTotals(p);
  let body = '';
  PHASES.forEach(ph => {
    const items = p.items.filter(e => e.phase === ph);
    if (!items.length) return;
    let pMin = 0, pMax = 0;
    const rows = items.map(e => {
      const et = entryTotals(e); pMin += et.min; pMax += et.max;
      return '<tr><td>' + esc(e.name) + '<br><small style="color:#6b7488">' + esc(e.qtyLabel) + ' · أسعار ' + esc(e.date) + '</small></td>' +
        '<td class="n">' + range(e.min, e.max) + '</td><td class="n">' + range(et.min, et.max) + '</td></tr>';
    }).join('');
    body += '<tr><td colspan="3" style="background:#f0ead9;font-weight:700">' + esc(ph) + '</td></tr>' + rows +
      '<tr><td></td><td class="n"><b>إجمالي المرحلة</b></td><td class="n"><b>' + range(pMin, pMax) + '</b></td></tr>';
  });
  const w = window.open('', '_blank');
  w.document.write('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>' + esc(p.name) + ' - ميزانية Nilo Finishes</title>' +
    '<link rel="stylesheet" href="css/app.css"><style>body{background:#fff}.print-stage{background:#fff;padding:0}</style></head><body>' +
    '<div class="print-stage"><div class="paper">' +
    '<div class="p-head"><div class="p-id"><div><b style="font-size:15pt">Nilo Finishes</b><br><span style="color:#6b7488">من Nilowave Studio · من أرض النيل إلى العالم</span></div></div>' +
    '<div class="p-title"><h1>ميزانية تشطيب</h1><div class="p-num">' + esc(p.name) + '</div></div></div>' +
    '<div class="p-meta"><div>تاريخ الإنشاء: ' + esc(p.created) + '</div><div>تاريخ الطباعة: ' + new Date().toISOString().slice(0, 10) + '</div></div>' +
    '<table class="p-tbl"><thead><tr><th>البند</th><th class="n">سعر الوحدة</th><th class="n">الإجمالي</th></tr></thead><tbody>' + body + '</tbody></table>' +
    '<div class="p-tot"><div><span>الحد الأدنى التقريبي</span><b>' + money(t.min) + '</b></div>' +
    '<div><span>الحد الأعلى التقريبي</span><b>' + money(t.max) + '</b></div>' +
    '<div class="g"><span>الميزانية المتوقعة</span><b>' + range(t.min, t.max) + '</b></div></div>' +
    '<div class="p-note">' + esc(DISCLAIMER) + '</div>' +
    '<div class="p-foot">Nilo Finishes · nilowave.pages.dev</div>' +
    '</div></div><script>window.onload=function(){window.print()}<' + '/script></body></html>');
  w.document.close();
}

/* ---------- router ---------- */
function route() {
  const h = location.hash.replace(/^#\/?/, '');
  const app = $('#app');
  if (h === '') app.innerHTML = viewHome();
  else if (h === 'search') app.innerHTML = viewSearch();
  else if (h === 'more') app.innerHTML = viewMore();
  else if (h === 'library') app.innerHTML = viewLibrary();
  else if (h.startsWith('item/')) app.innerHTML = viewItem(h.slice(5));
  else if (h.startsWith('project/')) app.innerHTML = viewProject(h.slice(8));
  else if (h === 'projects') app.innerHTML = viewProjects();
  else if (h === 'compare') app.innerHTML = viewCompare();
  else if (h === 'about') app.innerHTML = viewAbout();
  else if (typeof route2 === 'function' && route2(h)) {} // handled in app2.js
  else app.innerHTML = viewLibrary();
  closeDrawer();
  bind();
  if (typeof bind2 === 'function') bind2();
  window.scrollTo(0, 0);
}
function bind() {
  const q = $('#q');
  if (q) q.oninput = () => { libState.q = q.value; refreshLibrary(); };
  const sort = $('#sort');
  if (sort) { sort.value = libState.sort; sort.onchange = () => { libState.sort = sort.value; refreshLibrary(); }; }
  document.querySelectorAll('.tf-chip').forEach(ch => ch.onclick = () => { libState.cat = ch.dataset.cat; refreshLibrary(); });
  const pn = $('#p-new');
  if (pn) pn.onclick = () => {
    const name = prompt('اسم المشروع الجديد:', 'شقتي');
    if (!name) return;
    const p = { id: uid(), name, created: new Date().toISOString().slice(0, 10), items: [] };
    store.projects.push(p); save(); location.hash = '#/project/' + p.id;
  };
  document.querySelectorAll('[data-del]').forEach(b => b.onclick = () => {
    const h = location.hash.replace(/^#\/?/, '').slice(8);
    const p = store.projects.find(x => x.id === h);
    if (!p) return;
    p.items = p.items.filter(e => e.key !== b.dataset.del);
    save(); route(); toast('تم حذف البند');
  });
  const pd = $('#p-del');
  if (pd) pd.onclick = () => {
    const h = location.hash.replace(/^#\/?/, '').slice(8);
    const p = store.projects.find(x => x.id === h);
    if (p && confirm('حذف مشروع «' + p.name + '» نهائيًا؟')) {
      store.projects = store.projects.filter(x => x.id !== p.id);
      save(); location.hash = '#/projects'; toast('تم حذف المشروع');
    }
  };
  const pc = $('#p-csv');
  if (pc) pc.onclick = () => { const p = store.projects.find(x => x.id === location.hash.replace(/^#\/?/, '').slice(8)); if (p) exportCSV(p); };
  const pp = $('#p-pdf');
  if (pp) pp.onclick = () => { const p = store.projects.find(x => x.id === location.hash.replace(/^#\/?/, '').slice(8)); if (p) exportPDF(p); };
  document.querySelectorAll('.cmp').forEach(c => c.onchange = () => {
    cmpSel = Array.from(document.querySelectorAll('.cmp:checked')).map(x => x.value);
    route();
  });
  const th = $('#theme-sel');
  if (th) { th.value = currentTheme(); th.onchange = () => { applyTheme(th.value); toast('تم تغيير المظهر'); }; }
}
function refreshLibrary() {
  const active = document.activeElement;
  const wasQ = active && active.id === 'q';
  if (wasQ) libState.q = active.value;
  $('#app').innerHTML = viewLibrary();
  bind();
  if (wasQ) { const nq = $('#q'); nq.focus(); nq.setSelectionRange(nq.value.length, nq.value.length); }
}
window.addEventListener('hashchange', route);
/* initial route() is called at the end of app2.js, after all views are defined */
