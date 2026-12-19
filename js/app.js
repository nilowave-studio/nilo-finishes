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
  car: '<path d="M3.5 16.5v-3.2c0-.8.3-1.5.8-2.1L6.3 8c.5-1 1.4-1.6 2.5-1.6h6.4c1.1 0 2 .6 2.5 1.6l2 3.2c.5.6.8 1.3.8 2.1v3.2"/><path d="M3.5 16.5h17v2h-3v-1.2H6.5v1.2h-3z"/><path d="M7 11h10"/>',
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
/* Lookup is normalised on purpose: some data ids contain a space (e.g. "granite-halaye b")
   and data saved on a device may hold either form. The data ids are never rewritten here. */
function normId(s) { return String(s == null ? '' : s).toLowerCase().replace(/[\s\u00a0\u200b\u200c\u200d\u200e\u200f\u202a-\u202e]+/g, ''); }
let ITEMS_BY_NORM = null;
function itemOf(id) {
  const exact = ITEMS.find(i => i.id === id);
  if (exact) return exact;
  if (!ITEMS_BY_NORM) { ITEMS_BY_NORM = {}; ITEMS.forEach(i => { const k = normId(i.id); if (!ITEMS_BY_NORM[k]) ITEMS_BY_NORM[k] = i; }); }
  return ITEMS_BY_NORM[normId(id)];
}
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
const MOBILE_NAV = ['projects', 'library', '', 'tools'];
const NAV_GROUPS = [
  ['', ['']],
  ['الخامات والميزانية', ['library', 'projects', 'compare']],
  ['الأدوات', ['tools']],
  ['', ['about']]
];
function niloMini(kind, size) {
  var S = 'fill="none" stroke="#C9A24B" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"', F = ' fill="rgba(201,162,75,.2)"';
  var g = {
    book: '<path d="M32 14C26 9 17 9 10 11V38C17 36 26 36 32 41C38 36 47 36 54 38V11C47 9 38 9 32 14Z" ' + S + F + '/><path d="M32 14V41" ' + S + '/>',
    brief: '<rect x="11" y="18" width="42" height="26" rx="5" ' + S + F + '/><path d="M24 18v-3a4 4 0 014-4h8a4 4 0 014 4v3M11 30h42" ' + S + '/>',
    house: '<path d="M8 28L32 9L56 28" ' + S + '/><path d="M15 25V44H49V25" ' + S + F + '/><path d="M27 44V33h10v11" ' + S + '/>',
    car: '<path d="M4 38C3 38 2.5 36 3 34L5 30C6 28 8 28 10 27L24 25C28 21 33 19 38 19H44C49 19 53 22 57 25L60 26C62 27 62 30 62 33V36C62 37 61 38 60 38" ' + S + F + '/><circle cx="17" cy="38" r="5" fill="#0B1220" ' + S + '/><circle cx="49" cy="38" r="5" fill="#0B1220" ' + S + '/>'
  };
  return '<svg class="mini-logo" viewBox="0 0 64 64" width="' + size + '" height="' + size + '" aria-hidden="true">' + g[kind] + '<path d="M5 54c6-5 12-5 18 0s12 5 18 0 12-5 18 0" ' + S + ' opacity=".9"/></svg>';
}

const NILO_MARK = function (s) { return '<svg class="mini-logo" viewBox="0 0 48 48" width="' + s + '" height="' + s + '" aria-hidden="true"><circle cx="24" cy="20" r="9" fill="#c9a24b"/><path d="M4 34c5-6 9-6 14 0s9 6 14 0 9-6 12 0" fill="none" stroke="#3f7d8c" stroke-width="3" stroke-linecap="round"/><path d="M4 41c5-6 9-6 14 0s9 6 14 0 9-6 12 0" fill="none" stroke="#c9a24b" stroke-width="3" stroke-linecap="round" opacity=".65"/></svg>'; };
const LOGO = NILO_MARK(30);
const NAV_ALL = NAV.concat([{ route: 'compare', icon: 'compare', label: 'مقارنة الخامات' }]);
function navGrouped(active, cls) {
  return NAV_GROUPS.map(g => (g[0] ? '<div class="nav-grp">' + g[0] + '</div>' : '') + g[1].map(k => {
    const n = NAV_ALL.find(x => x.route === k);
    return '<a class="' + cls + (active === k ? ' active' : '') + '" href="#/' + k + '">' + icon(n.icon) + '<span>' + n.label + '</span></a>';
  }).join('')).join('');
}
function sideFoot() {
  return '<div class="side-foot"><div class="sf-label">تطبيقات Nilo</div>' +
    '<a class="sf-link" href="https://nilowave-studio.github.io/nilo-freelance/" target="_blank" rel="noopener">' + icon('calc') + '<span><b>Nilo Freelance</b><small>فواتير وأدوات المستقل</small></span></a>' +
    '<a class="sf-link" href="https://nilowave-studio.github.io/nilo-courses/" target="_blank" rel="noopener">' + icon('lib') + '<span><b>Nilo Courses</b><small>دورات مجانية بالعربية</small></span></a>' +
    '<a class="sf-link" href="https://nilowave.pages.dev/tools/hieroglyph-name" target="_blank" rel="noopener"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="9" r="3.6"/><path d="M12 2.2v2.4M12 13.4v2.4M5.2 9h2.4M16.4 9h2.4" opacity=".5"/><path d="M3 19c1.5-1.7 3-1.7 4.5 0s3 1.7 4.5 0 3-1.7 4.5 0 3 1.7 4.5 0"/></svg>' + '<span><b>اكتب اسمك بالهيروغليفي</b><small>أداة مجانية</small></span></a>' +
    '<a class="sf-link" href="https://nilowave-studio.github.io/nilo-cars/" target="_blank" rel="noopener">' + icon('car') + '<span><b>Nilo Cars</b><small>تطبيق شامل لصاحب السيارة</small></span></a>' +
    '<div class="sf-brand">Nilowave Studio<span class="sf-tag">من أرض النيل إلى العالم</span></div></div>';
}
function niloFooterRows(ar) {
    var T = function (a, e) { return ar ? a : e; };
    var ico = {
      ig: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none"/></svg>',
      tt: '<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><path d="M16.5 3h-2.7v11.2a2.6 2.6 0 1 1-2.2-2.6V9a5.2 5.2 0 1 0 4.9 5.2V8.6a6 6 0 0 0 3.5 1.1V7.1a3.4 3.4 0 0 1-3.5-3.4z"/></svg>',
      yt: '<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><path d="M21.6 7.6a2.5 2.5 0 0 0-1.8-1.8C18.2 5.4 12 5.4 12 5.4s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.6 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.4 2.5 2.5 0 0 0 1.8 1.8c1.6.4 7.8.4 7.8.4s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.4zM10 15.1V8.9l5.2 3.1z"/></svg>',
      pin: '<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><path d="M12.2 2C7 2 4.3 5.4 4.3 8.8c0 1.7 1 3.8 2.5 4.4.3.1.4 0 .5-.2l.3-1.2c0-.1 0-.2-.1-.3a3.6 3.6 0 0 1-.8-2.3c0-2.3 1.7-4.4 4.7-4.4 2.6 0 4.4 1.7 4.4 4.1 0 2.8-1.4 4.9-3.3 4.9-1 0-1.8-.9-1.6-1.9l.5-2.1c.2-.7.2-1.3 0-1.7-.2-.4-.6-.7-1.1-.7-.9 0-1.7 1-1.7 2.2 0 .8.3 1.4.3 1.4l-1.1 4.8c-.2 1-.1 2.3 0 3.2h.1c.1 0 1.3-1.6 1.7-2.6l.6-2.1c.4.7 1.4 1.2 2.5 1.2 3 0 5-2.7 5-6.3C18.8 4.5 16.2 2 12.2 2z"/></svg>'
    };
    var soc = [['ig', 'https://www.instagram.com/nilowave.studio/', 'Instagram'], ['tt', 'https://www.tiktok.com/@nilowave.studio', 'TikTok'], ['yt', 'https://www.youtube.com/@Nilowave', 'YouTube'], ['pin', 'https://www.pinterest.com/nilowave/', 'Pinterest']]
      .map(function (s) { return '<a href="' + s[1] + '" target="_blank" rel="noopener" aria-label="Nilowave on ' + s[2] + '" title="' + s[2] + '">' + ico[s[0]] + '</a>'; }).join('');
    var stores = [['https://nilowave.gumroad.com/', 'Gumroad'], ['https://payhip.com/Nilowave', 'Payhip'], ['https://ko-fi.com/nilowave', 'Ko-fi']]
      .map(function (s) { return '<a href="' + s[0] + '" target="_blank" rel="noopener">' + s[1] + '</a>'; }).join('');
    var legal = [['https://nilowave.pages.dev/privacy/', T('الخصوصية', 'Privacy')], ['https://nilowave.pages.dev/terms/', T('الشروط', 'Terms')], ['https://nilowave.pages.dev/refunds/', T('الاسترداد', 'Refunds')], ['https://nilowave.pages.dev/cookies/', T('الكوكيز', 'Cookies')]]
      .map(function (s) { return '<a href="' + s[0] + '" target="_blank" rel="noopener">' + s[1] + '</a>'; }).join('');
    return '<div class="af-social" aria-label="Nilowave on social media">' + soc + '</div>'
      + '<div class="af-stores" aria-label="Nilowave stores">' + stores + '</div>'
      + '<p class="af-copy">' + T('© 2026 نايلو ويف · استوديو منتجات رقمية', '© 2026 Nilowave · A digital products studio') + '</p>'
      + '<p class="af-operator">' + T('نايلو ويف استوديو مستقل يديره محمد عبد الرحيم، القاهرة، مصر', 'Nilowave is an independent studio operated by Mohamed AbdelRaheem, Cairo, Egypt') + ' · <a href="mailto:nilowave.studio@outlook.com">nilowave.studio@outlook.com</a></p>'
      + '<nav class="af-policy" aria-label="' + T('قانوني', 'Legal') + '">' + legal + '</nav>';
  }
  function footHtml() {
  return '<footer class="afoot"><div class="af-art" aria-hidden="true"><svg viewBox="0 0 1440 160" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="af-glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#e8c876" stop-opacity=".8"/><stop offset=".45" stop-color="#c9a24b" stop-opacity=".3"/><stop offset="1" stop-color="#c9a24b" stop-opacity="0"/></radialGradient></defs><circle cx="720" cy="96" r="70" fill="url(#af-glow)"/><circle cx="720" cy="96" r="24" fill="#c9a24b"/><path d="M0 104C180 78 300 128 480 106S780 80 960 104S1260 130 1440 100V160H0Z" fill="#3f7d8c" opacity=".26"/><path d="M0 122C160 100 320 140 500 122S820 98 1000 120S1300 142 1440 118V160H0Z" fill="#3f7d8c" opacity=".45"/><path d="M0 138C200 118 360 152 560 138S900 116 1100 136S1340 152 1440 134V160H0Z" fill="#c9a24b" opacity=".32"/><path d="M0 150C220 134 420 162 640 152S1000 132 1200 150S1380 160 1440 148V160H0Z" fill="var(--af-base,#0b1220)"/></svg></div><div class="af-body"><span class="af-brand">' + niloMini('house', 26) + '<b>Nilo Finishes</b><small>نيلو للتشطيبات</small></span><p class="af-tag">من أرض النيل إلى العالم</p><p class="af-by">من <a href="https://nilowave.pages.dev/" target="_blank" rel="noopener">Nilowave Studio</a> · v' + (window.NF_VERSION || '') + '</p></div>' + niloFooterRows(true) + '</footer>';
}
function shell(content, active) {
  const searchLink = '<a class="nav-item' + (active === 'search' ? ' active' : '') + '" href="#/search">' + icon('search') + '<span>بحث</span></a>';
  const bottom = MOBILE_NAV.map(k => {
    const n = NAV.find(x => x.route === k);
    return '<a class="tab' + (k === '' ? ' tab-home' : '') + (active === k ? ' active' : '') + '" href="#/' + k + '">' + icon(n.icon) + '<span>' + n.label + '</span></a>';
  }).join('') + '<a class="tab' + (MOBILE_NAV.indexOf(active) < 0 ? ' active' : '') + '" href="#/more">' + icon('more') + '<span>المزيد</span></a>';
  return '<div class="layout"><aside class="side"><div class="brand">' + LOGO + '<div><b>Nilo Finishes</b><small>نيلو للتشطيبات</small></div></div><nav>' + searchLink + navGrouped(active, 'nav-item') + '</nav>' +
    sideFoot() + '</aside>' +
    '<main class="main"><header class="top"><div class="brand-m">' + LOGO + '<b>Nilo Finishes</b><span class="dev-badge">قيد التطوير</span></div><span class="grow"></span>' +
    '<a class="iconbtn" href="#/search" aria-label="بحث">' + icon('search') + '</a>' +
    '<button type="button" class="iconbtn" data-act="menu" aria-label="القائمة">' + icon('menu') + '</button></header>' +
    '<div class="content">' + content + footHtml() + '</div></main>' +

    '<nav class="tabbar">' + bottom + '</nav>' +
    '<div class="drawer-wrap" id="nf-drawer"><div class="drawer-bg" data-act="menu-close"></div><aside class="drawer">' +
    '<div class="drawer-h"><div class="brand-m">' + LOGO + '<b>Nilo Finishes</b></div><span class="grow"></span>' +
    '<button type="button" class="iconbtn" data-act="menu-close" aria-label="إغلاق">×</button></div>' +
    '<a class="dsearch" href="#/search">' + icon('search') + '<span>ابحث في المكتبة والأدوات والمشاريع</span></a>' +
    '<nav>' + navGrouped(active, 'd-item') + '</nav>' +
    sideFoot() + '</aside></div></div>';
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

  const searching = !!libState.q || libState.cat !== 'all';
  const card = i => {
    const c = catOf(i.cat);
    return '<a class="card click mcard" href="#/item/' + i.id + '">' +
      '<div class="mvis">' + icon(c.icon, 'ic big') + '</div>' +
      '<div class="mbody"><div class="mrow"><h3>' + esc(i.name) + '</h3></div>' +
      '<small>' + esc(c.name) + ' · ' + esc(i.brands.slice(0, 3).join('، ')) + '</small>' +
      '<div class="mrow mprice"><b>' + range(i.min, i.max) + '</b><span class="muted">/ ' + esc(i.unit) + '</span></div>' +
      '<div class="mrow"><span class="chip">' + icon('date', 'ic tiny') + ' ' + esc(i.date) + '</span>' + (i.est ? '<span class="chip warn-chip">تقديري</span>' : '') + '</div>' +
      '</div></a>';
  };
  const cards = CATS.map((c, ix) => {
    const its = list.filter(i => i.cat === c.id);
    if (!its.length) return '';
    return acc('lib-' + c.id, icon(c.icon) + ' ' + esc(c.name), '<div class="cards">' + its.map(card).join('') + '</div>', ix === 0, its.length + ' خامة', searching);
  }).join('') || '<div class="empty">لا نتائج مطابقة للبحث.</div>';

  return shell(
    '<div class="page-h"><h1>مكتبة خامات التشطيب</h1><span class="chip">' + ITEMS.length + ' خامة · ' + CATS.length + ' قسمًا</span></div>' +
    '<p class="muted">أسعار استرشادية محدثة بالجنيه المصري مع تاريخ آخر مراجعة ومصدرها. اضغط على أي خامة لحساب الكمية والتكلفة.</p>' +
    '<div class="row" style="margin-bottom:12px"><div class="grow" style="position:relative"><input class="search" id="q" placeholder="ابحث عن خامة أو ماركة..." value="' + esc(libState.q) + '"></div>' +
    '<select id="sort" class="inline-sel"><option value="name">بالاسم</option><option value="lo">السعر: من الأقل</option><option value="hi">السعر: من الأعلى</option></select></div>' +
    chips + (searching ? '' : accBar()) +
    cards +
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
/* BUG-001: every calculator field must hold a real, positive number before a result shows. */
function calcFieldIds(i) {
  if (i.calc === 'paint') return [['c-l', 'طول الغرفة'], ['c-w', 'العرض'], ['c-h', 'الارتفاع'], ['c-coats', 'عدد الأوجه']];
  if (i.calc === 'floor') return [['c-l', 'طول الغرفة'], ['c-w', 'العرض'], ['c-waste', 'نسبة الهادر']];
  if (i.calc === 'wallpaper') return [['c-perim', 'محيط الحوائط'], ['c-h', 'الارتفاع']];
  if (i.calc === 'ceiling') return [['c-l', 'طول الغرفة'], ['c-w', 'العرض']];
  if (i.calc === 'aluminium') return [['c-count', 'عدد الشبابيك'], ['c-ww', 'عرض الشباك'], ['c-wh', 'ارتفاع الشباك']];
  if (i.calc === 'count' || i.calc === 'points') return [['c-count', 'العدد']];
  if (i.calc === 'meter') return [['c-len', 'طول المطبخ']];
  if (i.calc === 'area') return [['c-area', 'المساحة']];
  return [];
}
function calcCheck(i) {
  const bad = [];
  calcFieldIds(i).forEach(f => {
    const el = $('#' + f[0]);
    if (!el) return;
    const raw = String(el.value == null ? '' : el.value).trim();
    if (raw === '') { bad.push([f[0], 'اكتب ' + f[1]]); return; }
    const v = num(raw);
    if (!isFinite(v)) { bad.push([f[0], 'اكتب رقمًا صحيحًا في ' + f[1]]); return; }
    if (v < 0) { bad.push([f[0], f[1] + ' لا يكون بالسالب']); return; }
    if (v === 0 && f[0] !== 'c-waste') { bad.push([f[0], f[1] + ' يجب أن يكون أكبر من صفر']); return; }
    if (f[0] === 'c-count' && v > 5000) bad.push([f[0], 'العدد أكبر من المعتاد']);
    if (f[0] === 'c-coats' && v > 6) bad.push([f[0], 'عدد الأوجه من 1 إلى 6']);
    if (f[0] === 'c-waste' && v > 60) bad.push([f[0], 'نسبة الهادر حتى 60%']);
    if (f[0] === 'c-waste' && v < 0) bad.push([f[0], 'نسبة الهادر لا تكون بالسالب']);
  });
  return bad;
}
function markFieldErrors(bad) {
  clearFieldErrors();
  bad.forEach(b => {
    const el = $('#' + b[0]);
    if (!el) return;
    el.setAttribute('aria-invalid', 'true');
    el.style.borderColor = 'var(--out)';
    const msg = document.createElement('small');
    msg.className = 'fld-err';
    msg.textContent = b[1];
    msg.style.color = 'var(--out)';
    msg.style.display = 'block';
    msg.style.marginTop = '4px';
    if (el.parentNode) el.parentNode.appendChild(msg);
  });
  const first = $('#' + bad[0][0]);
  if (first && first.focus) first.focus();
}
function clearFieldErrors() {
  document.querySelectorAll('.fld-err').forEach(n => n.remove());
  document.querySelectorAll('[aria-invalid=true]').forEach(n => { n.removeAttribute('aria-invalid'); n.style.borderColor = ''; });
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

    itemExtras(i) + '<div id="c-result"></div>', '');
}

function runCalc(i) {
  const go = $('#c-go');
  if (go) go.onclick = () => runCalc(i);
  const bad = calcCheck(i);
  if (bad.length) {
    markFieldErrors(bad);
    const res = $('#c-result');
    if (res) res.innerHTML = '';
    return;
  }
  clearFieldErrors();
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
    '<label class="fld" id="c-newwrap" style="display:none;margin-top:8px"><span>اسم المشروع الجديد</span>' +
    '<input id="c-newname" type="text" placeholder="شقتي" value="شقتي" autocomplete="off"></label>' +
    '<small class="note">يُحفظ البند بأسعار اليوم الاسترشادية، ويمكنك تعديل الكمية والمصنعية داخل المشروع.</small></div>';
  const projSel = $('#c-proj'), newWrap = $('#c-newwrap');
  if (projSel && newWrap) projSel.onchange = () => { newWrap.style.display = projSel.value === '__new' ? '' : 'none'; };
  $('#c-add').onclick = () => {
    let pid = projSel.value;
    if (pid === '__new') {
      const ni = $('#c-newname');
      const name = ((ni && ni.value) || '').trim() || 'مشروعي';
      pid = uid();
      store.projects.push({ id: pid, name: name, created: localISO(), items: [] });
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
/* The descriptive part of a saved quantity label, so editing the quantity keeps it. */
function qtyNote(e) {
  const raw = String(e.qtyLabel || '').trim();
  const m = raw.match(/^[\d.,]+\s*(م²|م³|متر طولي|متر|طن|نقطة|باب|طقم|عبوة|رول|لتر)?\s*(·|—|-)?\s*/);
  if (!m) return raw;
  return raw.slice(m[0].length).trim();
}
function projectTotals(p) {
  let min = 0, max = 0;
  p.items.forEach(e => { const t = entryTotals(e); min += t.min; max += t.max; });
  return { min, max };
}
let projFilter = 'all';
function viewProjects() {
  if (typeof ensureP6 === 'function') store.projects.forEach(ensureP6);
  const stName = { active: 'نشط', done: 'مكتمل', archived: 'مؤرشف' };
  const shown = store.projects.filter(p => projFilter === 'all' || (p.status || 'active') === projFilter);
  const list = shown.map(p => {
    const t = projectTotals(p);
    const pr = (typeof siteProgress === 'function') ? siteProgress(p) : { st: 0 };
    return '<a class="card click" href="#/project/' + p.id + '"><div class="linkcard">' + icon('folder') +
      '<div class="grow"><h3>' + esc(p.name) + (p.client ? ' <small>· ' + esc(p.client) + '</small>' : '') + '</h3>' +
      '<small>' + p.items.length + ' بند · أُنشئ ' + esc(p.created) + (p.stages && p.stages.length ? ' · تنفيذ ' + pr.st + '%' : '') + '</small></div>' +
      '<div style="text-align:end"><b class="gold-t">' + range(t.min, t.max) + '</b><br><span class="chip">' + stName[p.status || 'active'] + '</span></div>' +
      '</div></a>';
  }).join('') || '<div class="empty">' + (store.projects.length ? 'لا مشاريع في هذه الحالة.' : 'لا مشاريع بعد. احسب أي خامة من المكتبة وأضفها إلى مشروعك الأول.') + '</div>';
  const active = store.projects.filter(p => (p.status || 'active') === 'active');
  let dash = '';
  if (store.projects.length) {
    let actMin = 0, actMax = 0, actReal = 0;
    active.forEach(p => { const t = projectTotals(p); actMin += t.min; actMax += t.max; p.items.forEach(e => { if (e.actual != null) actReal += e.actual; }); });
    dash = '<div class="stats"><div class="stat"><small>مشاريع نشطة</small><b>' + active.length + '</b><em>من ' + store.projects.length + ' إجمالًا</em></div>' +
      '<div class="stat warn"><small>إجمالي ميزانيات النشطة</small><b>' + range(actMin, actMax) + '</b><em>تقريبي</em></div>' +
      '<div class="stat"><small>المصروف الفعلي المسجل</small><b>' + money(actReal) + '</b><em>عبر كل المشاريع</em></div></div>';
  }
  const chips = '<div class="tf-chips">' + [['all', 'الكل (' + store.projects.length + ')'], ['active', 'نشط'], ['done', 'مكتمل'], ['archived', 'مؤرشف']].map(f =>
    '<button type="button" class="tf-chip' + (projFilter === f[0] ? ' on' : '') + '" data-pf="' + f[0] + '">' + f[1] + '</button>').join('') + '</div>';
  return shell(
    '<div class="page-h"><h1>مشاريعي</h1><div class="row wrap"><a class="btn ghost" href="#/compare">' + icon('compare', 'ic tiny') + ' قارن</a><button type="button" class="btn primary" id="p-new">' + icon('plus', 'ic tiny') + ' مشروع جديد</button></div></div>' +
    '<div class="card" id="p-newform" style="display:none"><label class="fld"><span>اسم المشروع الجديد</span>' +
    '<input id="p-newname" type="text" placeholder="شقتي" value="شقتي" autocomplete="off"></label>' +
    '<div class="row wrap" style="margin-top:10px"><button type="button" class="btn primary" id="p-create">' + icon('plus', 'ic tiny') + ' أنشئ المشروع</button>' +
    '<button type="button" class="btn ghost" id="p-cancel">إلغاء</button></div></div>' +
    '<p class="muted">كل مشروع هو ميزانية تشطيب مستقلة بعميلها وحالتها وموقعها. من صفحة المشروع تدخل «إدارة الموقع» للمراحل والدفعات والعمال.</p>' +
    dash + chips + list, 'projects');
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
      return '<li class="item-row"><div class="grow"><b>' + esc(e.name) + '</b><br><small>' + esc(e.qtyLabel) + ' · ' + range(e.min, e.max) + ' / ' + esc(e.unit) +
        ((e.laborMin || e.laborMax) ? ' · مصنعية ' + range(e.laborMin, e.laborMax) + '/' + esc(e.laborUnit) : '') + '</small></div>' +
        '<div style="text-align:end"><b>' + range(t.min, t.max) + '</b>' +
        '<input class="input act-cost" data-actcost="' + e.key + '" type="number" min="0" inputmode="decimal" placeholder="الفعلي" value="' + (e.actual == null ? '' : e.actual) + '"></div>' +
        '<button type="button" class="icon-btn" data-edit="' + e.key + '" title="تعديل الكمية والمصنعية">' + icon('edit') + '</button>' +
        '<button type="button" class="icon-btn" data-del="' + e.key + '" title="حذف">' + icon('trash') + '</button>' +
        '<div class="item-edit" id="ie-' + e.key + '" hidden><div class="three">' +
        '<label class="fld"><span>الكمية (' + esc(e.unit) + ')</span><input type="number" min="0" step="any" inputmode="decimal" id="ie-q-' + e.key + '" value="' + e.qty + '"></label>' +
        '<label class="fld"><span>مصنعية أقل (ج / ' + esc(e.laborUnit || e.unit) + ')</span><input type="number" min="0" step="any" inputmode="decimal" id="ie-l1-' + e.key + '" value="' + (e.laborMin || 0) + '"></label>' +
        '<label class="fld"><span>مصنعية أعلى (ج / ' + esc(e.laborUnit || e.unit) + ')</span><input type="number" min="0" step="any" inputmode="decimal" id="ie-l2-' + e.key + '" value="' + (e.laborMax || 0) + '"></label>' +
        '</div><div class="row wrap"><button type="button" class="btn primary small" data-editsave="' + e.key + '">حفظ التعديل</button>' +
        '<button type="button" class="btn ghost small" data-editcancel="' + e.key + '">إلغاء</button></div></div></li>';
    }).join('');
    html += '<div class="card"><div class="card-h"><h3>' + esc(ph) + '</h3><b class="gold-t">' + range(pMin, pMax) + '</b></div><ul class="list">' + rows + '</ul></div>';
  });
  if (!p.items.length) html = '<div class="empty">المشروع فارغ. أضف بنودًا من المكتبة.</div>';
  const t = projectTotals(p);
  return shell(
    '<div class="page-h"><a class="btn ghost small" href="#/projects">' + icon('back', 'ic tiny') + ' مشاريعي</a>' +
    '<div class="row wrap">' +
    '<button type="button" class="btn ghost small" id="p-pdf">' + icon('pdf', 'ic tiny') + ' PDF</button>' +
    '<a class="btn ghost small" href="#/purchase/' + p.id + '">' + icon('lib', 'ic tiny') + ' المشتريات</a>' +
    '<a class="btn ghost small" href="#/projshare/' + p.id + '">' + icon('share', 'ic tiny') + ' مشاركة</a>' +
    '<a class="btn primary small" href="#/site/' + p.id + '">' + icon('bricks', 'ic tiny') + ' إدارة الموقع</a>' +
    '<button type="button" class="btn ghost small" id="p-csv">' + icon('xls', 'ic tiny') + ' Excel</button>' +
    '<button type="button" class="btn danger small" id="p-del">' + icon('trash', 'ic tiny') + ' حذف</button></div></div>' +
    '<div class="row wrap" style="gap:8px;align-items:center"><h1 style="margin:0">' + esc(p.name) + '</h1>' +
    '<button type="button" class="btn ghost small" id="p-rename-btn">' + icon('edit', 'ic tiny') + ' تعديل الاسم</button></div>' +
    '<div class="card" id="p-rename-wrap" style="display:none"><label class="fld"><span>اسم المشروع</span>' +
    '<input id="p-rename" type="text" value="' + esc(p.name) + '" autocomplete="off"></label>' +
    '<div class="row wrap" style="margin-top:8px"><button type="button" class="btn primary small" id="p-rename-save">حفظ الاسم</button>' +
    '<button type="button" class="btn ghost small" id="p-rename-cancel">إلغاء</button></div></div>' +
    '<div class="stats"><div class="stat"><small>عدد البنود</small><b>' + p.items.length + '</b><em>في ' + phases.length + ' مراحل</em></div>' +
    '<div class="stat warn"><small>الحد الأدنى</small><b>' + money(t.min) + '</b><em>تقريبي</em></div>' +
    '<div class="stat warn"><small>الحد الأعلى</small><b>' + money(t.max) + '</b><em>تقريبي</em></div>' +
    '<div class="stat"><small>هامش التوقع</small><b>' + money(t.max - t.min) + '</b><em>بين الأقل والأعلى</em></div></div>' +
    html +
    '<div class="card"><div class="card-h"><h3>الفعلي مقابل التقديري</h3></div><div id="act-summary">' + actualSummaryHtml(actualRows(p)) + '</div></div>' +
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
    '<div class="p-meta"><div>تاريخ الإنشاء: ' + esc(p.created) + '</div><div>تاريخ الطباعة: ' + localISO() + '</div></div>' +
    '<table class="p-tbl"><thead><tr><th>البند</th><th class="n">سعر الوحدة</th><th class="n">الإجمالي</th></tr></thead><tbody>' + body + '</tbody></table>' +
    '<div class="p-tot"><div><span>الحد الأدنى التقريبي</span><b>' + money(t.min) + '</b></div>' +
    '<div><span>الحد الأعلى التقريبي</span><b>' + money(t.max) + '</b></div>' +
    '<div class="g"><span>الميزانية المتوقعة</span><b>' + range(t.min, t.max) + '</b></div></div>' +
    '<div class="p-note">' + esc(DISCLAIMER) + '</div>' +
    '<div class="p-foot">Nilo Finishes · nilowave.pages.dev</div>' +
    '</div></div><script>window.onload=function(){window.print()}<' + '/script></body></html>');
  w.document.close();
}

/* ---------- input guard for every calculator button ---------- */
document.addEventListener('click', function (e) {
  const b = e.target && e.target.closest && e.target.closest('button');
  if (!b) return;
  const label = (b.textContent || '').trim();
  if (!/^(احسب|Calculate)/.test(label)) return;
  const scope = b.closest('.card') || b.closest('.acc-body') || b.closest('.content');
  if (!scope) return;
  if (scope.querySelector('#c-go')) return; /* the item calculator validates itself */
  const bad = [];
  scope.querySelectorAll('input[type=number],input[inputmode=decimal],input[inputmode=numeric]').forEach(inp => {
    const raw = String(inp.value == null ? '' : inp.value).trim();
    const fld = inp.closest('.fld');
    const nameEl = fld && fld.querySelector('span');
    const name = nameEl ? nameEl.textContent.trim() : 'هذا الحقل';
    if (/اختياري/.test(name)) return; /* the app marks optional fields in the label */
    if (raw === '') { bad.push([inp, 'اكتب ' + name]); return; }
    const v = num(raw);
    if (!isFinite(v)) { bad.push([inp, 'اكتب رقمًا صحيحًا في ' + name]); return; }
    const min = inp.getAttribute('min'), max = inp.getAttribute('max');
    if (min !== null && min !== '' && v < +min) { bad.push([inp, name + ' لا يقل عن ' + min]); return; }
    if (max !== null && max !== '' && v > +max) { bad.push([inp, name + ' لا يزيد عن ' + max]); return; }
    if (v < 0) bad.push([inp, name + ' لا يكون بالسالب']);
  });
  if (!bad.length) return;
  e.preventDefault();
  e.stopPropagation();
  bad.forEach(x => {
    const inp = x[0];
    inp.style.borderColor = 'var(--out)';
    inp.setAttribute('aria-invalid', 'true');
    const old = inp.parentNode && inp.parentNode.querySelector('.fld-err');
    if (old) old.remove();
    const msg = document.createElement('small');
    msg.className = 'fld-err';
    msg.textContent = x[1];
    msg.style.color = 'var(--out)';
    msg.style.display = 'block';
    msg.style.marginTop = '4px';
    if (inp.parentNode) inp.parentNode.appendChild(msg);
  });
  if (bad[0][0].focus) bad[0][0].focus();
}, true);
document.addEventListener('input', function (e) {
  const t = e.target;
  if (!t || t.tagName !== 'INPUT') return;
  if (t.getAttribute('aria-invalid') !== 'true') return;
  t.removeAttribute('aria-invalid');
  t.style.borderColor = '';
  const msg = t.parentNode && t.parentNode.querySelector('.fld-err');
  if (msg) msg.remove();
});

/* ---------- router ---------- */
function route() {
  try { routeInner(); } catch (err) { routeFail(err); }
}
/* A broken page used to leave the screen empty with no message (BUG-004). */
function routeFail(err) {
  try { console.error(err); } catch (e) {}
  const app = $('#app');
  if (!app) return;
  app.innerHTML = shell('<div class="card"><div class="card-h"><h3>تعذّر فتح الصفحة</h3></div>' +
    '<p class="muted">حدث خطأ غير متوقع أثناء عرض هذه الصفحة. بياناتك محفوظة على جهازك.</p>' +
    '<div class="row wrap"><a class="btn primary" href="#/projects">مشاريعي</a>' +
    '<a class="btn ghost" href="#/">الرئيسية</a>' +
    '<button type="button" class="btn ghost" onclick="location.reload()">إعادة تحميل التطبيق</button></div></div>', '');
  closeDrawer();
}
function routeInner() {
  const h = location.hash.replace(/^#\/?/, '');
  const app = $('#app');
  if (h === '') app.innerHTML = viewHome();
  else if (h === 'search') app.innerHTML = viewSearch();
  else if (h === 'more') app.innerHTML = viewMore();
  else if (h === 'library') app.innerHTML = viewLibrary();
  else if (h.startsWith('item/')) { let iid = h.slice(5); try { iid = decodeURIComponent(iid); } catch (e) {} app.innerHTML = viewItem(iid); }
  else if (h.startsWith('project/')) app.innerHTML = viewProject(h.slice(8));
  else if (h === 'projects') app.innerHTML = viewProjects();
  else if (h === 'compare') app.innerHTML = viewCompare();
  else if (h === 'about') { app.innerHTML = viewAbout(); initAboutData(); }
  else if (h === 'howto') app.innerHTML = viewHowto();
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
  const pn = $('#p-new'), pnf = $('#p-newform');
  if (pn && pnf) pn.onclick = () => {
    pnf.style.display = '';
    const inp = $('#p-newname');
    if (inp) { inp.focus(); inp.select(); }
    pnf.scrollIntoView({ block: 'center' });
  };
  const pcreate = $('#p-create');
  if (pcreate) pcreate.onclick = () => {
    const inp = $('#p-newname');
    const name = ((inp && inp.value) || '').trim() || 'مشروعي';
    const p = { id: uid(), name: name, created: localISO(), items: [] };
    store.projects.push(p); save(); location.hash = '#/project/' + p.id;
  };
  const pcancel = $('#p-cancel');
  if (pcancel && pnf) pcancel.onclick = () => { pnf.style.display = 'none'; };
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
  const rn = $('#p-rename-btn'), rw = $('#p-rename-wrap');
  if (rn && rw) {
    rn.onclick = () => { rw.style.display = ''; const inp = $('#p-rename'); if (inp) { inp.focus(); inp.select(); } };
    const rc = $('#p-rename-cancel');
    if (rc) rc.onclick = () => { rw.style.display = 'none'; };
    const rs = $('#p-rename-save');
    if (rs) rs.onclick = () => {
      const h2 = location.hash.replace(/^#\/?/, '').slice(8);
      const pj = store.projects.find(x => x.id === h2);
      const nm = (($('#p-rename') || {}).value || '').trim();
      if (!pj) return;
      if (!nm) { toast('اكتب اسمًا للمشروع'); return; }
      pj.name = nm; save(); route(); toast('تم تعديل اسم المشروع');
    };
  }
  document.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => {
    const box = $('#ie-' + b.dataset.edit); if (box) box.hidden = !box.hidden;
  });
  document.querySelectorAll('[data-editcancel]').forEach(b => b.onclick = () => {
    const box = $('#ie-' + b.dataset.editcancel); if (box) box.hidden = true;
  });
  document.querySelectorAll('[data-editsave]').forEach(b => b.onclick = () => {
    const h2 = location.hash.replace(/^#\/?/, '').slice(8);
    const pj = store.projects.find(x => x.id === h2); if (!pj) return;
    const e = pj.items.find(x => x.key === b.dataset.editsave); if (!e) return;
    const q = num(($('#ie-q-' + e.key) || {}).value);
    const l1 = num(($('#ie-l1-' + e.key) || {}).value);
    const l2 = num(($('#ie-l2-' + e.key) || {}).value);
    if (!isFinite(q) || q <= 0) { toast('اكتب كمية أكبر من صفر'); return; }
    if (!isFinite(l1) || !isFinite(l2) || l1 < 0 || l2 < 0) { toast('اكتب مصنعية صحيحة'); return; }
    const note = qtyNote(e);
    e.qty = q; e.laborMin = l1; e.laborMax = l2;
    e.qtyLabel = (Math.round(q * 100) / 100) + ' ' + (e.unit || '') + (note ? ' · ' + note : '');
    save(); route(); toast('حُدّث البند');
  });
  const pc = $('#p-csv');
  if (pc) pc.onclick = () => { const p = store.projects.find(x => x.id === location.hash.replace(/^#\/?/, '').slice(8)); if (p) exportCSV(p); };
  const pp = $('#p-pdf');
  if (pp) pp.onclick = () => { const p = store.projects.find(x => x.id === location.hash.replace(/^#\/?/, '').slice(8)); if (p) exportPDF(p); };
  document.querySelectorAll('.cmp').forEach(c => c.onchange = () => {
    cmpSel = Array.from(document.querySelectorAll('.cmp:checked')).map(x => x.value);
    route();
  });
  document.querySelectorAll('[data-pf]').forEach(b => b.onclick = () => { projFilter = b.dataset.pf; route(); });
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
