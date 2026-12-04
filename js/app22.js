/* Nilo Finishes - part 22 (v1.24.0): quick estimate (مقايسة سريعة) as a step-by-step
   choice flow with editable planning prices, and "add to active project" for the
   calculators. All numbers are planning figures, never quotes. */
'use strict';

(function () {
  const PH_CALC = 'حسابات مضافة';
  if (PHASES.indexOf(PH_CALC) < 0) PHASES.splice(PHASES.length - 1, 0, PH_CALC);

  /* default planning prices, EGP. [min, max, label, unit] */
  const DEF = {
    demoPart: [60, 120, 'تكسير جزئي (حمامات ومطبخ وفتحات)', 'م² من مساحة الشقة'],
    demoFull: [150, 260, 'تكسير كامل (أرضيات وحوائط وتأسيس قديم)', 'م² من مساحة الشقة'],
    plumbPart: [150, 300, 'تعديل سباكة جزئي', 'م²'],
    plumbFull: [350, 650, 'تأسيس سباكة كامل جديد', 'م²'],
    elecPart: [120, 260, 'تعديل كهرباء جزئي', 'م²'],
    elecFull: [320, 520, 'تأسيس كهرباء كامل جديد', 'م²'],
    floorCer: [450, 750, 'أرضيات سيراميك (توريد وتركيب)', 'م²'],
    floorPor: [700, 1200, 'أرضيات بورسلين (توريد وتركيب)', 'م²'],
    floorPar: [900, 1500, 'أرضيات باركيه (توريد وتركيب)', 'م²'],
    floorMar: [1500, 2800, 'أرضيات رخام (توريد وتركيب)', 'م²'],
    paintPlastic: [120, 220, 'دهانات بلاستيك مائي', 'م² من مساحة الشقة'],
    paintDecor: [260, 460, 'دهانات ديكور وتشطيب خاص', 'م² من مساحة الشقة'],
    gypRec: [450, 750, 'جبس بورد للريسبشن (30% من المساحة)', 'م² جبس'],
    gypAll: [450, 750, 'جبس بورد لمعظم الشقة (80% من المساحة)', 'م² جبس'],
    kitBasic: [25000, 45000, 'مطبخ بسيط (سيراميك وتجهيزات)', 'مطبخ'],
    kitFull: [60000, 130000, 'مطبخ كامل بوحدات وتجهيزات', 'مطبخ'],
    bath: [35000, 65000, 'حمام: سيراميك وأطقم صحية وتأسيس', 'حمام']
  };
  const LEVELS = [['eco', 'اقتصادي', 0.8], ['mid', 'متوسط', 1], ['lux', 'لوكس', 1.5]];
  const STEPS = [
    { k: 'area', t: 'مساحة الشقة', q: 'كم مساحة الشقة بالمتر المربع؟', type: 'num', ph: 'مثال: 120' },
    { k: 'level', t: 'مستوى التشطيب', q: 'ما مستوى التشطيب المطلوب؟', opts: [['eco', 'اقتصادي', 'خامات بسيطة وسعر أقل'], ['mid', 'متوسط', 'الأكثر شيوعًا'], ['lux', 'لوكس', 'خامات فاخرة']] },
    { k: 'demo', t: 'التكسير', q: 'هل يوجد تكسير؟', opts: [['none', 'لا يوجد', ''], ['part', 'تكسير جزئي', 'حمامات أو مطبخ أو فتحات'], ['full', 'تكسير كامل', 'أرضيات وحوائط وتأسيس']] },
    { k: 'plumb', t: 'السباكة', q: 'هل يوجد تعديل في السباكة؟', opts: [['none', 'لا', ''], ['part', 'تعديل جزئي', ''], ['full', 'تأسيس كامل جديد', '']] },
    { k: 'elec', t: 'الكهرباء', q: 'هل يوجد تعديل في الكهرباء؟', opts: [['none', 'لا', ''], ['part', 'تعديل جزئي', ''], ['full', 'تأسيس كامل جديد', '']] },
    { k: 'floor', t: 'الأرضيات', q: 'ما نوع الأرضيات؟', opts: [['none', 'بدون أرضيات', 'الأرضيات سليمة'], ['cer', 'سيراميك', ''], ['por', 'بورسلين', ''], ['par', 'باركيه', ''], ['mar', 'رخام', '']] },
    { k: 'paint', t: 'الدهانات', q: 'ما نوع الدهانات؟', opts: [['none', 'بدون دهانات', ''], ['plastic', 'بلاستيك مائي', ''], ['decor', 'ديكور وتشطيب خاص', '']] },
    { k: 'gyp', t: 'الجبس والأسقف', q: 'هل يوجد جبس بورد أو أسقف مستعارة؟', opts: [['none', 'لا', ''], ['rec', 'ريسبشن فقط', ''], ['all', 'معظم الشقة', '']] },
    { k: 'kit', t: 'المطبخ', q: 'ماذا عن المطبخ؟', opts: [['none', 'بدون', ''], ['basic', 'مطبخ بسيط', ''], ['full', 'مطبخ كامل', '']] },
    { k: 'baths', t: 'الحمامات', q: 'كم حمام سيتم تجديده؟', type: 'num', ph: 'مثال: 2' }
  ];

  function ensure() {
    if (!store.qe) store.qe = { step: 0, a: {} };
    if (!store.qePrices) store.qePrices = {};
    if (store.activeProject === undefined) store.activeProject = '';
  }
  const P = k => { const o = store.qePrices[k]; return o ? [o[0], o[1]] : [DEF[k][0], DEF[k][1]]; };
  const mulOf = lv => (LEVELS.find(l => l[0] === lv) || LEVELS[1])[2];

  function calc(a) {
    const area = num(a.area), mult = mulOf(a.level || 'mid'), lines = [];
    const add = (key, qty, phase, unitLabel, level) => {
      if (!qty) return;
      const p = P(key), m = level === false ? 1 : mult;
      lines.push({ key, name: DEF[key][2], qty: +qty.toFixed(2), unit: DEF[key][3], phase,
        min: Math.round(p[0] * m), max: Math.round(p[1] * m), label: qty.toFixed(qty % 1 ? 1 : 0) + ' ' + (unitLabel || DEF[key][3]) });
    };
    if (a.demo === 'part') add('demoPart', area, 'أخرى', 'م²', false);
    if (a.demo === 'full') add('demoFull', area, 'أخرى', 'م²', false);
    if (a.plumb === 'part') add('plumbPart', area, 'الصحي');
    if (a.plumb === 'full') add('plumbFull', area, 'الصحي');
    if (a.elec === 'part') add('elecPart', area, 'الكهرباء والإضاءة');
    if (a.elec === 'full') add('elecFull', area, 'الكهرباء والإضاءة');
    const fk = { cer: 'floorCer', por: 'floorPor', par: 'floorPar', mar: 'floorMar' }[a.floor];
    if (fk) add(fk, area, 'الأرضيات');
    if (a.paint === 'plastic') add('paintPlastic', area, 'الحوائط والدهانات');
    if (a.paint === 'decor') add('paintDecor', area, 'الحوائط والدهانات');
    if (a.gyp === 'rec') add('gypRec', area * 0.3, 'الأسقف');
    if (a.gyp === 'all') add('gypAll', area * 0.8, 'الأسقف');
    if (a.kit === 'basic') add('kitBasic', 1, 'المطبخ', 'مطبخ');
    if (a.kit === 'full') add('kitFull', 1, 'المطبخ', 'مطبخ');
    if (num(a.baths)) add('bath', num(a.baths), 'الصحي', 'حمام');
    let min = 0, max = 0;
    lines.forEach(l => { l.totMin = l.qty * l.min; l.totMax = l.qty * l.max; min += l.totMin; max += l.totMax; });
    return { lines, min, max, area };
  }

  function summaryText(r, a) {
    const lv = (LEVELS.find(l => l[0] === a.level) || LEVELS[1])[1];
    return 'مقايسة سريعة تقديرية - Nilo Finishes\nالمساحة: ' + r.area + ' م² · المستوى: ' + lv + '\n' +
      r.lines.map(l => '• ' + l.name + ': ' + fmt(l.totMin) + ' - ' + fmt(l.totMax) + ' ج').join('\n') +
      '\nالإجمالي التقديري: ' + fmt(r.min) + ' - ' + fmt(r.max) + ' ج\nتقدير مبدئي بأسعار تخطيطية قابلة للتعديل، وليس عرض سعر.';
  }

  /* ---------- active project helpers ---------- */
  function projSelect(id) {
    const ps = store.projects || [];
    return '<select id="' + id + '" class="sel" data-q22input="activeproj"><option value="">اختر المشروع النشط</option>' +
      ps.map(p => '<option value="' + esc(p.id) + '"' + (store.activeProject === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>').join('') + '</select>';
  }
  function activeProj() { return (store.projects || []).find(p => p.id === store.activeProject); }
  function pushItem(p, o) {
    p.items.push({ key: uid(), itemId: o.itemId || 'calc', name: o.name, unit: o.unit || 'حساب', phase: o.phase || PH_CALC,
      qty: o.qty == null ? 1 : o.qty, qtyLabel: o.qtyLabel || '', min: o.min, max: o.max,
      laborMin: 0, laborMax: 0, laborUnit: 'م²', laborBase: 0, extra: null, date: today(), calc: true });
  }
  function projTotalLine(p) { const t = projectTotals(p); return range(t.min, t.max); }

  /* ---------- quick estimate views ---------- */
  function viewQuick() {
    ensure();
    const qe = store.qe, st = Math.min(qe.step, STEPS.length);
    const bar = '<div class="bar-prog"><i style="width:' + Math.round(st / STEPS.length * 100) + '%"></i></div>';
    const head = '<div class="page-h"><h1>مقايسة سريعة</h1><a class="btn ghost small" href="#/qeprices">أسعار التقدير</a></div>';
    if (st < STEPS.length) {
      const s = STEPS[st], cur = qe.a[s.k];
      let body;
      if (s.type === 'num') {
        body = '<label class="fld"><span>' + s.q + '</span><input id="qe-num" type="number" min="0" inputmode="decimal" placeholder="' + s.ph + '" value="' + (cur == null ? '' : cur) + '"></label>';
      } else {
        body = '<p><b>' + s.q + '</b></p><div class="qe-opts">' + s.opts.map(o =>
          '<button type="button" class="qe-opt' + (cur === o[0] ? ' sel' : '') + '" data-q22="pick:' + s.k + ':' + o[0] + '"><b>' + o[1] + '</b>' + (o[2] ? '<small>' + o[2] + '</small>' : '') + '</button>').join('') + '</div>';
      }
      return shell(head + '<p class="muted">الخطوة ' + (st + 1) + ' من ' + STEPS.length + ' · ' + s.t + '</p>' + bar +
        '<div class="card">' + body + '</div>' +
        '<div class="row">' + (st > 0 ? '<button type="button" class="btn ghost" data-q22="back">السابق</button>' : '') +
        (s.type === 'num' ? '<button type="button" class="btn primary" data-q22="numnext">التالي</button>' : (cur ? '<button type="button" class="btn primary" data-q22="next">التالي</button>' : '')) + '</div>', 'tools');
    }
    const r = calc(qe.a);
    if (!r.lines.length) return shell(head + '<div class="empty">لم تختر أي بنود. ارجع وحدد ما تحتاجه.</div><button type="button" class="btn ghost" data-q22="restart">ابدأ من جديد</button>', 'tools');
    const ap = activeProj();
    return shell(head +
      '<div class="card welcome"><span class="chip">تقدير مبدئي</span><h2>' + fmt(r.min) + ' - ' + fmt(r.max) + ' ج</h2>' +
      '<p class="muted">مساحة ' + r.area + ' م² · مستوى ' + (LEVELS.find(l => l[0] === qe.a.level) || LEVELS[1])[1] + '. أرقام تخطيطية للمقارنة وليست عرض سعر.</p></div>' +
      '<div class="card"><div class="card-h"><h3>تفصيل التقدير</h3></div><ul class="list">' + r.lines.map(l =>
        '<li><div class="grow"><b>' + esc(l.name) + '</b><br><small>' + esc(l.label) + ' × ' + range(l.min, l.max) + '</small></div><b>' + range(l.totMin, l.totMax) + '</b></li>').join('') + '</ul></div>' +
      '<div class="card"><div class="card-h"><h3>احفظ التقدير</h3></div>' +
      '<div class="row wrap"><button type="button" class="btn primary" data-q22="save">احفظه كمشروع جديد</button>' +
      '<button type="button" class="btn ghost" data-q22="pdf">PDF</button>' +
      '<a class="btn ghost" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(summaryText(r, qe.a)) + '">واتساب</a>' +
      '<button type="button" class="btn ghost" data-q22="copy">نسخ الملخص</button></div>' +
      '<label class="fld" style="margin-top:12px"><span>أو أضفه للمشروع النشط</span>' + projSelect('qe-ap') + '</label>' +
      '<button type="button" class="btn ghost" data-q22="addactive">أضف للمشروع النشط</button>' +
      (ap ? '<p class="muted">إجمالي ' + esc(ap.name) + ' الآن: ' + projTotalLine(ap) + '</p>' : '') + '</div>' +
      '<button type="button" class="btn ghost" data-q22="restart">ابدأ من جديد</button>', 'tools');
  }

  function viewPrices() {
    ensure();
    return shell('<div class="page-h"><h1>أسعار التقدير</h1><a class="btn ghost small" href="#/quickest">رجوع</a></div>' +
      '<p class="muted">أسعار تخطيطية افتراضية بالجنيه للمتر أو الوحدة، من تقديرنا وليست أسعار موردين. عدّلها لتناسب منطقتك، وتبقى محفوظة على جهازك. مستوى اقتصادي × 0.8، لوكس × 1.5 (ما عدا التكسير).</p>' +
      '<div class="card">' + Object.keys(DEF).map(k => { const p = P(k); return '<div class="two"><label class="fld"><span>' + DEF[k][2] + '<small> (' + DEF[k][3] + ')</small></span></label>' +
        '<div class="row"><input class="input" type="number" min="0" inputmode="decimal" data-q22price="' + k + ':0" value="' + p[0] + '" aria-label="الحد الأدنى"><input class="input" type="number" min="0" inputmode="decimal" data-q22price="' + k + ':1" value="' + p[1] + '" aria-label="الحد الأعلى"></div></div>'; }).join('') +
      '<button type="button" class="btn ghost" data-q22="resetprices">استرجاع الأسعار الافتراضية</button></div>', 'tools');
  }

  /* ---------- "add calculation to active project" card on calculators ---------- */
  const CALC_ROUTES = { aclight: 'حاسبة التكييف والإضاءة', concrete: 'حاسبة الخرسانة', paintcalc: 'حاسبة الدهانات والسيراميك', gypsum: 'حاسبة الجبس بورد',
    waterproof: 'حاسبة عزل الحمامات', wallpaper: 'حاسبة ورق الحائط', aluminum: 'حاسبة الألوميتال', hdf: 'حاسبة HDF وباركيه', govcost: 'تكلفة المتر بالمحافظة', lvlcmp: 'مقارنة مستويات التشطيب', loads: 'حاسبة الأحمال الكهربائية' };
  function calcCard(route) {
    ensure();
    const ap = activeProj();
    return '<div class="card" id="q22-addcard" data-route="' + route + '"><div class="card-h"><h3>أضف هذا الحساب للمشروع النشط</h3></div>' +
      '<label class="fld"><span>المشروع النشط</span>' + projSelect('q22-ap') + '</label>' +
      '<label class="fld"><span>اسم البند</span><input id="q22-name" value="' + esc(CALC_ROUTES[route]) + '"></label>' +
      '<label class="fld"><span>الكمية أو الوصف (اختياري)</span><input id="q22-label" placeholder="مثال: 45 م²"></label>' +
      '<div class="two"><label class="fld"><span>التكلفة من (ج)</span><input id="q22-min" type="number" min="0" inputmode="decimal"></label>' +
      '<label class="fld"><span>إلى (ج)</span><input id="q22-max" type="number" min="0" inputmode="decimal"></label></div>' +
      '<button type="button" class="btn primary" data-q22="addcalc">أضف للمشروع</button>' +
      (ap ? '<p class="muted">إجمالي ' + esc(ap.name) + ' الآن: ' + projTotalLine(ap) + '</p>' : '') + '</div>';
  }
  function injectCard() {
    const route = (location.hash || '').replace(/^#\//, '').split('/')[0];
    if (!CALC_ROUTES[route] || document.getElementById('q22-addcard')) return;
    const app = $('#app'); if (!app || !app.firstElementChild) return;
    const main = app.querySelector('.content') || app;
    main.insertAdjacentHTML('beforeend', calcCard(route));
  }
  new MutationObserver(() => injectCard()).observe(document.documentElement, { childList: true, subtree: true });

  /* ---------- router + actions ---------- */
  window.route22 = function (h) {
    const app = $('#app');
    if (h === 'quickest') { app.innerHTML = viewQuick(); return true; }
    if (h === 'qeprices') { app.innerHTML = viewPrices(); return true; }
    return false;
  };
  const rerender = () => { $('#app').innerHTML = viewQuick(); };
  document.addEventListener('input', e => {
    const t = e.target; if (!t || !t.dataset) return;
    if (t.dataset.q22input === 'activeproj') { ensure(); store.activeProject = t.value; save(); }
    if (t.dataset.q22price) {
      ensure(); const [k, i] = t.dataset.q22price.split(':'); const cur = P(k).slice(); cur[+i] = num(t.value); store.qePrices[k] = cur; save();
    }
  });
  document.addEventListener('click', e => {
    const n = e.target.closest && e.target.closest('[data-q22]'); if (!n) return;
    ensure();
    const parts = n.dataset.q22.split(':'), act = parts[0], qe = store.qe;
    if (act === 'pick') { qe.a[parts[1]] = parts[2]; save(); rerender(); }
    else if (act === 'next') { qe.step++; save(); rerender(); }
    else if (act === 'numnext') {
      const s = STEPS[qe.step], v = num($('#qe-num').value);
      if (s.k === 'area' && !v) { toast('أدخل المساحة'); return; }
      qe.a[s.k] = v; qe.step++; save(); rerender();
    }
    else if (act === 'back') { qe.step = Math.max(0, qe.step - 1); save(); rerender(); }
    else if (act === 'restart') { store.qe = { step: 0, a: {} }; save(); rerender(); }
    else if (act === 'resetprices') { store.qePrices = {}; save(); $('#app').innerHTML = viewPrices(); toast('رجعت الأسعار الافتراضية'); }
    else if (act === 'copy') {
      const txt = summaryText(calc(qe.a), qe.a);
      if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => toast('تم نسخ الملخص')).catch(() => toast('تعذر النسخ'));
    }
    else if (act === 'save') {
      const r = calc(qe.a), p = { id: uid(), name: 'مقايسة سريعة - ' + today(), created: today(), items: [], notes: 'تقدير مبدئي من المقايسة السريعة: ' + r.area + ' م²' };
      r.lines.forEach(l => pushItem(p, { itemId: 'qe-' + l.key, name: l.name, unit: l.unit, phase: l.phase, qty: l.qty, qtyLabel: l.label, min: l.min, max: l.max }));
      store.projects.push(p); store.activeProject = p.id; save(); toast('تم حفظ المشروع'); location.hash = '#/project/' + p.id;
    }
    else if (act === 'addactive') {
      const p = activeProj(); if (!p) { toast('اختر المشروع النشط أولًا'); return; }
      const r = calc(qe.a);
      r.lines.forEach(l => pushItem(p, { itemId: 'qe-' + l.key, name: l.name, unit: l.unit, phase: l.phase, qty: l.qty, qtyLabel: l.label, min: l.min, max: l.max }));
      save(); toast('أُضيف للمشروع'); rerender();
    }
    else if (act === 'addcalc') {
      const p = activeProj(); if (!p) { toast('اختر المشروع النشط أولًا'); return; }
      const name = $('#q22-name').value.trim() || 'حساب'; const mn = num($('#q22-min').value); let mx = num($('#q22-max').value);
      if (!mn && !mx) { toast('أدخل التكلفة'); return; }
      if (!mx || mx < mn) mx = mn;
      pushItem(p, { itemId: 'calc-' + $('#q22-addcard').dataset.route, name, qty: 1, qtyLabel: $('#q22-label').value.trim(), min: mn || mx, max: mx });
      save(); toast('أُضيف للمشروع: ' + p.name);
      const c = $('#q22-addcard'); if (c) { c.remove(); injectCard(); const nc = $('#q22-ap'); if (nc) nc.value = store.activeProject; }
    }
    else if (act === 'pdf') {
      const r = calc(qe.a), w = window.open('', '_blank'); if (!w) { toast('اسمح بالنوافذ المنبثقة'); return; }
      w.document.write('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>مقايسة سريعة</title><style>body{font-family:'Noto Sans Arabic',Arial,sans-serif;padding:24px;color:#14213d}h1{color:#a8863c}table{width:100%;border-collapse:collapse}td,th{border-bottom:1px solid #ddd;padding:8px;text-align:right}.t{font-size:20px;color:#a8863c;margin:14px 0}.s{color:#667;font-size:12px}</style></head><body>' +
        '<h1>مقايسة سريعة تقديرية</h1><p class="s">Nilo Finishes · من Nilowave Studio · ' + today() + '</p>' +
        '<p>المساحة: ' + r.area + ' م² · المستوى: ' + (LEVELS.find(l => l[0] === qe.a.level) || LEVELS[1])[1] + '</p>' +
        '<table><tr><th>البند</th><th>الكمية</th><th>التقدير (ج)</th></tr>' + r.lines.map(l => '<tr><td>' + esc(l.name) + '</td><td>' + esc(l.label) + '</td><td>' + range(l.totMin, l.totMax) + '</td></tr>').join('') + '</table>' +
        '<div class="t">الإجمالي التقديري: ' + range(r.min, r.max) + '</div><p class="s">تقدير مبدئي بأسعار تخطيطية قابلة للتعديل وليس عرض سعر. الأسعار الفعلية تختلف حسب الموقع والخامات والمقاول.</p></body></html>');
      w.document.close(); setTimeout(() => w.print(), 400);
    }
  });
})();
