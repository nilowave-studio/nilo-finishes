/* Nilo Finishes - part 16 (v1.18.0): sharing & contractor -
   read-only client project share link with QR, per-project JSON export,
   multi-project profit dashboard with per-item margins,
   and a contractor profile page with works and client ratings. */
'use strict';

/* ---------- 7+24) read-only project share + export ---------- */
function projPayload(p) {
  const t = projectTotals(p);
  return {
    v: 1, n: p.name, c: p.client || '', h: p.handover || '',
    t: { min: Math.round(t.min), max: Math.round(t.max) },
    st: p.stages && p.stages.length ? [p.stages.filter(s => s.done).length, p.stages.length] : null,
    items: p.items.slice(0, 80).map(e => [e.name, e.qtyLabel || '', Math.round(entryTotals(e).min), Math.round(entryTotals(e).max)]),
    log: (p.dayLog || []).slice(-14).map(l => [l.date, l.text, l.pct || 0])
  };
}
function viewProjShare(pid) {
  const p = store.projects.find(x => x.id === pid);
  if (!p) { location.hash = '#/projects'; return ''; }
  ensureP6(p);
  const payload = btoa(unescape(encodeURIComponent(JSON.stringify(projPayload(p)))));
  const link = location.origin + location.pathname + '#/proj-shared/' + payload;
  return pg('مشاركة المشروع مع العميل',
    '<p class="muted">رابط قراءة فقط لعميلك: ملخص «' + esc(p.name) + '» ببنوده وقيمته التقديرية وتقدم مراحله وآخر يومية الموقع - بدون تحرير وبدون بياناتك الأخرى.</p>' +
    '<div class="card"><div class="card-h"><h3>رابط العميل</h3><span class="chip">' + p.items.length + ' بند</span></div>' +
    '<label class="fld"><input id="ps-link" readonly value="' + esc(link) + '" dir="ltr" style="font-size:11px"></label>' +
    '<div class="row wrap">' +
    '<button type="button" class="btn primary small" data-q16="pscopy:' + p.id + '">نسخ الرابط</button>' +
    '<a class="btn ghost small" target="_blank" rel="noopener" href="' + ('https://wa.me/?text=' + encodeURIComponent('ملخص مشروع «' + p.name + '» من Nilo Finishes:' + '\n' + link)) + '">إرسال واتساب</a>' +
    '<button type="button" class="btn ghost small" data-q16="psjson:' + p.id + '">' + icon('xls', 'ic tiny') + ' تصدير المشروع JSON</button></div>' +
    '<div id="ps-qr" style="text-align:center;margin-top:12px"></div></div>' +
    '<div class="card"><small class="note">الرابط يحمل نسخة ثابتة من الملخص لحظة إنشائه؛ حدّث المشروع ثم انسخ الرابط مجددًا لمشاركة آخر حالة. لا يفتح الرابط سوى الملخص ولا يكشف باقي مشاريعك ولا أسعار مورديك.</small></div>', '#/project/' + p.id);
}
function projShareQR() {
  const q = $('#ps-qr'), link = $('#ps-link') && $('#ps-link').value;
  if (!q || !link) return;
  if (window.qrcode && link.length < 2600) {
    try {
      const qr = window.qrcode(0, 'M'); qr.addData(link); qr.make();
      q.innerHTML = '<div style="display:inline-block;background:#fff;padding:10px;border-radius:10px">' + qr.createSvgTag({ cellSize: 3, margin: 0, scalable: false }) + '</div>';
      return;
    } catch (e) {}
  }
  q.innerHTML = '<p class="muted">الرابط طويل جدًا للرمز المربع - انسخه مباشرة.</p>';
}
function viewProjShared(payload) {
  let d;
  try { d = JSON.parse(decodeURIComponent(escape(atob(payload)))); } catch (e) { return pg('ملخص مشروع', '<div class="empty">الرابط غير صالح أو تالف.</div>'); }
  if (!d || !Array.isArray(d.items)) return pg('ملخص مشروع', '<div class="empty">الرابط غير صالح أو تالف.</div>');
  const rows = d.items.map(it =>
    '<li><div class="grow"><b>' + esc(it[0]) + '</b><br><small>' + esc(it[1]) + '</small></div><b>' + (it[2] === it[3] ? money(it[2]) : money(it[2]) + ' - ' + money(it[3])) + '</b></li>').join('');
  return pg('ملخص مشروع - عرض العميل',
    '<div class="card welcome"><div class="stats">' +
    '<div class="stat"><small>المشروع</small><b style="font-size:16px">' + esc(d.n || '') + '</b><em>' + esc(d.c ? 'العميل: ' + d.c : '') + '</em></div>' +
    (d.st ? '<div class="stat"><small>تقدم المراحل</small><b>' + d.st[0] + '/' + d.st[1] + '</b><em>مرحلة مكتملة</em></div>' : '') +
    '<div class="stat warn"><small>القيمة التقديرية</small><b>' + money(d.t.min) + ' - ' + money(d.t.max) + '</b><em>تقريبية بأسعار المكتبة</em></div></div></div>' +
    '<div class="card"><div class="card-h"><h3>البنود</h3><span class="chip">' + d.items.length + '</span></div><ul class="list">' + rows + '</ul></div>' +
    (d.log && d.log.length ? '<div class="card"><div class="card-h"><h3>آخر يومية الموقع</h3><span class="chip">' + d.log.length + '</span></div><ul class="list">' +
      d.log.map(l => '<li><div class="grow"><b>' + esc(l[0]) + '</b><br><small>' + esc(l[1]) + '</small></div>' + (l[2] ? '<span class="chip">' + l[2] + '%</span>' : '') + '</li>').join('') + '</ul></div>' : '') +
    (d.h ? '<p class="muted">التسليم الابتدائي: ' + esc(d.h) + '</p>' : '') +
    '<p class="muted">ملخص قراءة فقط أُرسل إليك من مقاولك عبر Nilo Finishes - الأدوات والأسعار التفصيلية متاحة في التطبيق.</p>');
}

/* ---------- 17+18) multi-project profit dashboard + per-item margin ---------- */
function viewProfits() {
  const projs = store.projects.filter(p => p.items.length);
  if (!projs.length) return pg('لوحة أرباح المشاريع', '<div class="empty">لا مشاريع ببنود بعد.</div>');
  const rows = projs.map(p => {
    const cost = p.items.reduce((s, e) => s + entryTotals(e).min, 0);
    const t = projectTotals(p);
    const val = (t.min + t.max) / 2;
    const profit = val - cost;
    const margin = val ? profit / val * 100 : 0;
    return '<tr><td><a href="#/profits/' + p.id + '"><b>' + esc(p.name) + '</b></a></td><td class="num">' + money(Math.round(cost)) + '</td><td class="num">' + money(Math.round(val)) + '</td><td class="num" style="color:var(--gold)"><b>' + money(Math.round(profit)) + '</b><br><small>' + margin.toFixed(1) + '%</small></td></tr>';
  }).join('');
  const totC = projs.reduce((s, p) => s + p.items.reduce((s2, e) => s2 + entryTotals(e).min, 0), 0);
  const totV = projs.reduce((s, p) => { const t = projectTotals(p); return s + (t.min + t.max) / 2; }, 0);
  return pg('لوحة أرباح المشاريع',
    '<p class="muted">كل مشاريعك: أقل تقدير للتكلفة، متوسط القيمة، والربح المتوقع والهامش. افتح مشروعًا لهامش كل بند.</p>' +
    '<div class="stats">' +
    '<div class="stat"><small>مشاريع نشطة</small><b>' + projs.length + '</b></div>' +
    '<div class="stat"><small>إجمالي التكلفة</small><b>' + money(Math.round(totC)) + '</b><em>أقل تقدير</em></div>' +
    '<div class="stat warn"><small>إجمالي الربح المتوقع</small><b>' + money(Math.round(totV - totC)) + '</b><em>' + (totV ? ((totV - totC) / totV * 100).toFixed(1) : 0) + '% هامش</em></div></div>' +
    '<div class="card"><div class="table-wrap" style="border:0"><table class="tbl"><thead><tr><th>المشروع</th><th class="num">التكلفة</th><th class="num">القيمة</th><th class="num">الربح</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
    '<small class="muted">الربح = متوسط قيمة المشروع بأسعار المكتبة ناقص أقل تقدير للتكلفة - تقدير استرشادي وليس قيدًا محاسبيًا.</small></div>');
}
function viewProfitItems(pid) {
  const p = store.projects.find(x => x.id === pid);
  if (!p) { location.hash = '#/profits'; return ''; }
  const cost = p.items.reduce((s, e) => s + entryTotals(e).min, 0);
  const t = projectTotals(p);
  const val = (t.min + t.max) / 2;
  const ratio = cost ? val / cost : 1;
  const rows = p.items.map(e => {
    const et = entryTotals(e);
    const implied = et.min * ratio;
    const m = implied ? (implied - et.min) / implied * 100 : 0;
    return '<tr><td>' + esc(e.name) + '<br><small class="muted">' + esc(e.qtyLabel || '') + '</small></td><td class="num">' + money(Math.round(et.min)) + '</td><td class="num">' + money(Math.round(implied)) + '</td><td class="num" style="color:var(--gold)"><b>' + m.toFixed(1) + '%</b></td></tr>';
  }).join('');
  return pg('هامش كل بند - ' + p.name,
    '<p class="muted">قيمة البند المستنتجة بتوزيع هامش المشروع بالتساوي على البنود نسبةً لتكلفتها.</p>' +
    '<div class="stats"><div class="stat"><small>هامش المشروع</small><b>' + (val ? ((val - cost) / val * 100).toFixed(1) : 0) + '%</b><em>ربح ' + money(Math.round(val - cost)) + '</em></div></div>' +
    '<div class="card"><div class="table-wrap" style="border:0"><table class="tbl"><thead><tr><th>البند</th><th class="num">التكلفة</th><th class="num">القيمة المستنتجة</th><th class="num">الهامش</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
    '<small class="muted">استنتاج تقديري: الهامش الفعلي لكل بند يعتمد على اتفاقك مع العميل.</small></div>', '#/profits');
}

/* ---------- 30) contractor profile ---------- */
function viewCProfile() {
  const c = ctInit();
  const rated = store.projects.filter(p => p.clientRating && p.clientRating.stars);
  const avg = rated.length ? rated.reduce((s, p) => s + p.clientRating.stars, 0) / rated.length : 0;
  const works = store.projects.map(p => {
    ensureP6(p);
    const done = p.stages.filter(s => s.done).length;
    const r = p.clientRating || {};
    const stars = r.stars ? '★'.repeat(r.stars) + '☆'.repeat(5 - r.stars) : '—';
    return '<li><div class="grow"><b>' + esc(p.name) + '</b><br><small>' + esc(p.client || 'بدون عميل مسجل') + ' · ' + done + '/' + (p.stages.length || 0) + ' مرحلة' + (p.handover ? ' · سُلّم ' + esc(p.handover) : '') + '</small>' +
      (r.note ? '<br><small class="muted">«' + esc(r.note) + '»</small>' : '') + '</div><span class="gold-t" style="white-space:nowrap">' + stars + '</span></li>';
  }).join('');
  return pg('صفحة المقاول',
    '<p class="muted">هويتك وأعمالك وتقييمات عملائك في صفحة واحدة - من بيانات جهازك.</p>' +
    '<div class="card welcome"><div class="card-h"><h3>' + esc(c.name || 'اسمك أو شركتك') + '</h3></div>' +
    '<p class="muted" style="margin-top:0">' + esc(c.tagline || '') + '</p>' +
    '<div class="stats">' +
    '<div class="stat"><small>الأعمال</small><b>' + store.projects.length + '</b><em>مشروع</em></div>' +
    '<div class="stat warn"><small>متوسط التقييم</small><b>' + (rated.length ? avg.toFixed(1) + ' ★' : '—') + '</b><em>' + rated.length + ' تقييم</em></div></div>' +
    '<div class="row wrap"><a class="btn ghost small" href="#/contractor">تعديل الهوية</a><a class="btn ghost small" href="#/closeout">تسجيل تقييم</a></div></div>' +
    '<div class="card"><div class="card-h"><h3>الأعمال والتقييمات</h3></div><ul class="list">' + (works || '<div class="empty">لا مشاريع بعد.</div>') + '</ul></div>');
}

/* ---------- router hook ---------- */
function route16(h) {
  const app = $('#app');
  if (h.startsWith('projshare/')) { app.innerHTML = viewProjShare(h.slice(10)); projShareQR(); return true; }
  if (h.startsWith('proj-shared/')) { app.innerHTML = viewProjShared(h.slice(12)); return true; }
  if (h === 'profits') { app.innerHTML = viewProfits(); return true; }
  if (h.startsWith('profits/')) { app.innerHTML = viewProfitItems(h.slice(8)); return true; }
  if (h === 'cprofile') { app.innerHTML = viewCProfile(); return true; }
  return false;
}

/* ---------- actions ---------- */
document.addEventListener('click', e => {
  const n = e.target.closest && e.target.closest('[data-q16]');
  if (!n) return;
  const parts = n.dataset.q16.split(':'), act = parts[0], pid = parts[1];
  const p = store.projects.find(x => x.id === pid);
  if (!p) return;
  if (act === 'pscopy') {
    const link = $('#ps-link').value;
    const done = () => toast('نُسخ الرابط');
    if (navigator.clipboard) navigator.clipboard.writeText(link).then(done, () => { prompt('انسخ الرابط:', link); });
    else prompt('انسخ الرابط:', link);
  } else if (act === 'psjson') {
    const blob = new Blob([JSON.stringify({ nf: 'project', app: 'nilo-finishes', date: today(), project: p }, null, 1)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'مشروع-' + (p.name || 'nilo').replace(/[\\/:*?"<>|]/g, '-') + '.json';
    a.click();
    toast('نُزّل المشروع');
  }
});
