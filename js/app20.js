/* Nilo Finishes - part 20 (v1.22.0): aluminum calculator, supplier notes log,
   post-handover maintenance reminders, two-flat comparison, common finishing mistakes. */
'use strict';

function ensure20() {
  if (!store.suppNotes) store.suppNotes = [];
  if (!store.maint) store.maint = [];
}
function fmt20(n) { return Math.round(n * 100) / 100; }
function money20(n) { return Math.round(n).toLocaleString('en-US'); }
function dayDiff20(iso) { return Math.round((new Date(iso + 'T00:00:00') - new Date(new Date().toISOString().slice(0, 10) + 'T00:00:00')) / 86400000); }
function addMonths20(iso, m) { const d = new Date(iso + 'T00:00:00'); d.setMonth(d.getMonth() + m); return d.toISOString().slice(0, 10); }

/* ---------- 1. aluminum windows / doors calculator ---------- */
function viewAluminum() {
  const a = store._alu || (store._alu = { price: 2200, rows: [{ n: 'شباك غرفة', w: 1.5, h: 1.2, q: 2 }, { n: 'بلكونة', w: 2.2, h: 2.2, q: 1 }] });
  const price = num(a.price);
  let area = 0, glass = 0, prof = 0, pcs = 0;
  a.rows.forEach((r) => {
    const w = num(r.w), h = num(r.h), q = Math.max(0, Math.round(num(r.q)));
    area += w * h * q; glass += Math.max(0, w - 0.1) * Math.max(0, h - 0.1) * q; prof += 2 * (w + h) * q; pcs += q;
  });
  const rows = a.rows.map((r, i) =>
    '<li><div class="grow"><input class="input" value="' + esc(r.n || '') + '" data-q20row="' + i + ':n" placeholder="البند">' +
    '<div class="two" style="margin-top:6px"><label class="fld"><span>العرض (م)</span><input type="number" class="input" min="0" step="0.05" value="' + num(r.w) + '" data-q20row="' + i + ':w"></label>' +
    '<label class="fld"><span>الارتفاع (م)</span><input type="number" class="input" min="0" step="0.05" value="' + num(r.h) + '" data-q20row="' + i + ':h"></label></div>' +
    '<label class="fld"><span>العدد</span><input type="number" class="input" min="0" value="' + num(r.q) + '" data-q20row="' + i + ':q"></label></div>' +
    '<button type="button" class="icon-btn" data-q20="aludel:' + i + '">' + icon('trash') + '</button></li>').join('');
  return pg('حاسبة الألوميتال',
    '<p class="muted">المساحة والزجاج وطول القطاعات من مقاسات الشبابيك والأبواب. أرقام استرشادية وسعر المتر من عندك.</p>' +
    '<div class="card"><ul class="list">' + rows + '</ul><button type="button" class="btn ghost small" data-q20="aluadd">+ أضف بندًا</button></div>' +
    '<div class="card"><label class="fld"><span>سعر متر الألوميتال (ج.م/م²) من عرض المورد</span><input type="number" id="al-price" min="0" value="' + price + '" data-q20input="al-price"></label></div>' +
    '<div class="stats"><div class="stat"><small>إجمالي المساحة</small><b>' + fmt20(area) + '</b><em>م² · ' + pcs + ' قطعة</em></div>' +
    '<div class="stat"><small>التكلفة التقريبية</small><b>' + money20(area * price) + '</b><em>ج.م</em></div></div>' +
    '<div class="card"><ul class="list"><li><div class="grow"><b>مساحة الزجاج</b><br><small>بعد خصم 5 سم للإطار من كل جهة</small></div><b>' + fmt20(glass) + ' م²</b></li>' +
    '<li><div class="grow"><b>طول القطاعات (محيط)</b><br><small>للمقارنة مع عرض المورد</small></div><b>' + fmt20(prof) + ' م ط</b></li></ul></div>' +
    '<div class="card"><small class="note">استرشادي: قِس المقاس النهائي بعد البياض، واسأل المورد عن السماكة والنوع (سحاب/مفصلي) وسعر الزجاج، فقد يُحسب منفصلًا.</small></div>');
}

/* ---------- 2. supplier notes log ---------- */
function viewSuppNotes() {
  ensure20();
  const flt = store._snFilter || '';
  const names = Array.from(new Set(store.suppNotes.map((n) => n.s))).sort();
  const list = store.suppNotes.filter((n) => !flt || n.s === flt).slice().reverse();
  return pg('سجل ملاحظات الموردين',
    '<p class="muted">دوّن تجربتك مع كل مورد: الأسعار والتأخير والجودة. سجل خاص على جهازك، يفيدك في المرة القادمة.</p>' +
    '<div class="card"><div class="two"><label class="fld"><span>المورد</span><input id="sn-s" placeholder="اسم المورد أو المحل"></label>' +
    '<label class="fld"><span>التقييم</span><select id="sn-r" class="sel"><option value="جيد">جيد</option><option value="متوسط">متوسط</option><option value="ضعيف">ضعيف</option></select></label></div>' +
    '<label class="fld"><span>الملاحظة</span><textarea id="sn-n" class="input" rows="2" placeholder="مثال: وصّل في الميعاد، سعر الجبس أقل من غيره"></textarea></label>' +
    '<button type="button" class="btn primary" data-q20="snadd">سجّل الملاحظة</button></div>' +
    (names.length ? '<div class="card"><label class="fld"><span>تصفية بالمورد</span><select id="sn-f" class="sel" data-q20input="sn-f"><option value="">الكل</option>' + names.map((n) => '<option' + (n === flt ? ' selected' : '') + '>' + esc(n) + '</option>').join('') + '</select></label></div>' : '') +
    (list.length ? '<div class="card"><div class="card-h"><h3>الملاحظات</h3><span class="chip">' + list.length + '</span></div><ul class="list">' + list.map((n) =>
      '<li><div class="grow"><b>' + esc(n.s) + '</b> <span class="chip">' + esc(n.r) + '</span><br><small>' + esc(n.d) + ' · ' + esc(n.t) + '</small></div><button type="button" class="icon-btn" data-q20="sndel:' + n.id + '">' + icon('trash') + '</button></li>').join('') + '</ul></div>'
      : '<div class="card"><p class="muted" style="margin:0">لا ملاحظات بعد.</p></div>'));
}

/* ---------- 3. post-handover maintenance reminders ---------- */
const MAINT20 = [
  [3, 'بعد 3 شهور', ['افحص شروخ الشعر في الدهان والبياض', 'جرّب كل مفاتيح وأفياش الكهرباء وقاطع الأمان', 'راقب أي بقع رطوبة حول الحمامات والمطبخ', 'افتح وأغلق كل الأبواب والشبابيك وراجع الدرف']],
  [6, 'بعد 6 شهور', ['افحص فواصل السيراميك والجروت في الحمامات', 'نظّف سيفونات الأحواض والبلاعات', 'راجع تسريب أي محبس أو خرطوم مياه', 'افحص أحمال الكهرباء على سخان وتكييف']],
  [12, 'بعد سنة', ['اطلب من المقاول إصلاح عيوب فترة الضمان قبل انتهائها', 'افحص العزل في الحمامات والأسطح ومناطق التسريب', 'راجع صيانة التكييف وتنظيف الفلاتر', 'دوّن أي ملاحظات وصوّرها قبل نهاية الضمان']]
];
function viewMaint() {
  ensure20();
  const projOpts = (store.projects || []).map((p) => '<option value="' + esc(p.name) + '">' + esc(p.name) + '</option>').join('');
  const cards = store.maint.slice().reverse().map((m) => {
    const ms = MAINT20.map((x) => {
      const due = addMonths20(m.date, x[0]), dd = dayDiff20(due), done = (m.done || []).indexOf(x[0]) >= 0;
      const tag = done ? 'تم' : dd < 0 ? 'متأخر ' + (-dd) + ' يوم' : dd === 0 ? 'اليوم' : 'بعد ' + dd + ' يوم';
      return '<details style="border-bottom:1px solid var(--line,#243049);padding:8px 0"><summary style="cursor:pointer;font-weight:600">' + x[1] + ' · ' + due + ' <span class="chip">' + tag + '</span></summary>' +
        '<ul style="margin:8px 18px">' + x[2].map((c) => '<li><small>' + esc(c) + '</small></li>').join('') + '</ul>' +
        '<button type="button" class="btn ghost small" data-q20="mdone:' + m.id + ':' + x[0] + '">' + (done ? 'ألغِ التعليم' : 'علّم كمنجز') + '</button> ' +
        '<button type="button" class="btn ghost small" data-q20="mmsg:' + m.id + ':' + x[0] + '">انسخ رسالة للعميل</button></details>';
    }).join('');
    return '<div class="card"><div class="card-h"><h3>' + esc(m.name) + '</h3><button type="button" class="icon-btn" data-q20="mdel:' + m.id + '">' + icon('trash') + '</button></div><small class="muted">تاريخ التسليم: ' + m.date + '</small>' + ms + '</div>';
  }).join('');
  return pg('تذكيرات الصيانة بعد التسليم',
    '<p class="muted">أدخل تاريخ تسليم الشقة لتحصل على مواعيد فحص بعد 3 و6 و12 شهرًا مع قائمة بما يُفحص في كل موعد. الاطلاع داخل التطبيق فقط؛ لا يُرسل شيء تلقائيًا.</p>' +
    '<div class="card"><div class="two"><label class="fld"><span>الشقة / المشروع</span><input id="mt-n" list="mt-list" placeholder="اسم الشقة"><datalist id="mt-list">' + projOpts + '</datalist></label>' +
    '<label class="fld"><span>تاريخ التسليم</span><input id="mt-d" type="date" value="' + new Date().toISOString().slice(0, 10) + '"></label></div>' +
    '<button type="button" class="btn primary" data-q20="madd">أضف التذكيرات</button></div>' +
    (cards || '<div class="card"><p class="muted" style="margin:0">لا تذكيرات بعد.</p></div>'));
}

/* ---------- 4. two-flat comparison ---------- */
function viewFlatCmp() {
  const c = store._fcmp || (store._fcmp = { a: { n: 'الشقة أ', price: 0, area: 0, fin: 0 }, b: { n: 'الشقة ب', price: 0, area: 0, fin: 0 } });
  function side(k, s) {
    const price = num(s.price), area = num(s.area), fin = num(s.fin);
    const total = price + fin * area;
    return { price, area, fin, total, per: area ? total / area : 0 };
  }
  const A = side('a', c.a), B = side('b', c.b);
  const field = (k, f, lab, v, step) => '<label class="fld"><span>' + lab + '</span><input type="number" min="0" step="' + (step || 1) + '" value="' + v + '" data-q20input="fc-' + k + '-' + f + '"></label>';
  const both = A.area > 0 && B.area > 0;
  const better = !both ? '' : A.per === B.per ? 'التكلفتان متساويتان للمتر.' : (A.per < B.per ? esc(c.a.n) : esc(c.b.n)) + ' أرخص للمتر بفارق ' + money20(Math.abs(A.per - B.per)) + ' ج.م/م²';
  return pg('مقارنة شقتين',
    '<p class="muted">قارن شقتين بسعر الشراء والمساحة وتكلفة التشطيب المتوقعة للمتر لتعرف الأرخص فعلًا بعد التشطيب. الأرقام من إدخالك.</p>' +
    ['a', 'b'].map((k) => '<div class="card"><label class="fld"><span>الاسم</span><input value="' + esc(c[k].n) + '" data-q20input="fc-' + k + '-n"></label>' +
      '<div class="two">' + field(k, 'price', 'سعر الشراء (ج.م)', c[k].price, 1000) + field(k, 'area', 'المساحة (م²)', c[k].area, 1) + '</div>' +
      field(k, 'fin', 'تشطيب متوقع (ج.م/م²)', c[k].fin, 100) + '</div>').join('') +
    '<div class="stats"><div class="stat"><small>' + esc(c.a.n) + '</small><b>' + money20(A.total) + '</b><em>' + money20(A.per) + ' ج.م/م² بعد التشطيب</em></div>' +
    '<div class="stat"><small>' + esc(c.b.n) + '</small><b>' + money20(B.total) + '</b><em>' + money20(B.per) + ' ج.م/م² بعد التشطيب</em></div></div>' +
    (better ? '<div class="card"><b>' + better + '</b></div>' : '') +
    '<div class="card"><small class="note">استرشادي: المقارنة تشمل سعر الشراء والتشطيب فقط. لا تشمل الموقع والخدمات والعمر والعمولة والرسوم، وهي عوامل مهمة في القرار.</small></div>');
}

/* ---------- 5. common finishing mistakes ---------- */
const MISTAKES20 = [
  ['الكهرباء والسباكة', [
    ['تركيب الأسلاك قبل رسم أماكن الأجهزة', 'أماكن الأفياش تتغير بعد الدهان وتكسر الحائط', 'ارسم مخطط الأفياش والإضاءة على الحائط وصوّره قبل التكسير'],
    ['تجاهل الأحمال وقاطع الأمان', 'ارتفاع الحمل يسبب سخونة أو فصلًا متكررًا', 'احسب أحمال التكييف والسخان والمطبخ واستشر مهندس كهرباء'],
    ['عدم اختبار مواسير المياه بالضغط قبل التغطية', 'التسريب بعد البلاط يعني تكسير الأرضية', 'اختبر الضغط لمدة كافية وصوّر القراءة قبل الردم']]],
  ['العزل والرطوبة', [
    ['الاستعجال في عزل الحمامات', 'التسريب للجيران من أشهر الخلافات', 'عزل بدهانين وانتظار الجفاف ثم اختبار غمر 48 ساعة'],
    ['إهمال الوصلات بين الحائط والأرضية', 'تبدأ الرطوبة من الأركان', 'ارفع العزل على الحوائط وعالج الزوايا بشريط مخصص']]],
  ['الأرضيات والحوائط', [
    ['عدم ترك فواصل تمدد للأرضيات', 'تنتفخ الأرضية أو تتشقق مع الحرارة', 'اترك فواصل عند الحوائط والأعتاب كما ينصح المورد'],
    ['شراء كمية على الحد بدون هالك', 'ظهور فرق الدفعات (الشيد) لو اشتريت لاحقًا', 'اشترِ الكمية كاملة بهالك 7-10% من نفس الدفعة'],
    ['الدهان فوق حائط لم يجف', 'تتقشر الدهانات وتظهر الفقاعات', 'انتظر جفاف البياض والمعجون والأساس قبل كل وجه']]],
  ['المقاول والعقد', [
    ['التعاقد بدون بنود مكتوبة وجدول للدفعات', 'لا مرجع عند الخلاف', 'عقد مكتوب بجدول مراحل ودفعات مرتبطة بالاستلام'],
    ['دفع نسبة كبيرة مقدمًا', 'تفقد قدرتك على الضغط لإكمال الشغل', 'دفعات صغيرة مرتبطة بمراحل منجزة، وأكبر دفعة في النهاية'],
    ['عدم متابعة الموقع أسبوعيًا', 'الأخطاء الصغيرة تكبر وتكلف', 'زيارة أسبوعية بصور ويومية موقع في التطبيق']]]
];
function viewMistakes() {
  return pg('أخطاء التشطيب الشائعة',
    '<p class="muted">أخطاء متكررة يقع فيها أصحاب الشقق، مع السبب وكيف تتجنبها. عامة وإرشادية؛ لا تغني عن رأي مهندس مختص.</p>' +
    MISTAKES20.map((g) => '<div class="card"><div class="card-h"><h3>' + esc(g[0]) + '</h3></div>' + g[1].map((q) =>
      '<details style="border-bottom:1px solid var(--line,#243049);padding:10px 0"><summary style="cursor:pointer;font-weight:600">' + esc(q[0]) + '</summary>' +
      '<div style="padding:8px 4px 2px"><small class="muted">لماذا هو خطأ: ' + esc(q[1]) + '</small><br><small style="color:var(--gold,#C9A24B)">كيف تتجنبه: ' + esc(q[2]) + '</small></div></details>').join('') + '</div>').join(''));
}

/* ---------- router hook ---------- */
function route20(h) {
  const app = $('#app');
  if (h === 'aluminum') { app.innerHTML = viewAluminum(); return true; }
  if (h === 'suppnotes') { app.innerHTML = viewSuppNotes(); return true; }
  if (h === 'maint') { app.innerHTML = viewMaint(); return true; }
  if (h === 'flatcmp') { app.innerHTML = viewFlatCmp(); return true; }
  if (h === 'mistakes') { app.innerHTML = viewMistakes(); return true; }
  return false;
}

/* ---------- actions ---------- */
document.addEventListener('input', (e) => {
  const t = e.target, ds = (t && t.dataset) || {};
  if (ds.q20row !== undefined) {
    const p = ds.q20row.split(':'), i = +p[0];
    if (store._alu && store._alu.rows[i]) { store._alu.rows[i][p[1]] = t.value; save(); const keep = i + ':' + p[1], pos = t.selectionStart; $('#app').innerHTML = viewAluminum(); const n = document.querySelector('[data-q20row="' + keep + '"]'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) {} } }
    return;
  }
  const k = ds.q20input;
  if (!k) return;
  if (k === 'al-price') { store._alu.price = t.value; save(); const pos = t.selectionStart; $('#app').innerHTML = viewAluminum(); const n = $('#al-price'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) {} } }
  else if (k === 'sn-f') { store._snFilter = t.value; $('#app').innerHTML = viewSuppNotes(); }
  else if (k.indexOf('fc-') === 0) {
    const p = k.split('-'); store._fcmp[p[1]][p[2]] = t.value; save();
    const pos = t.selectionStart; $('#app').innerHTML = viewFlatCmp();
    const n = document.querySelector('[data-q20input="' + k + '"]'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) {} }
  }
});
document.addEventListener('click', (e) => {
  const n = e.target.closest && e.target.closest('[data-q20]');
  if (!n) return;
  const parts = n.dataset.q20.split(':'), act = parts[0];
  ensure20();
  if (act === 'aluadd') { store._alu.rows.push({ n: '', w: 1, h: 1, q: 1 }); save(); $('#app').innerHTML = viewAluminum(); }
  else if (act === 'aludel') { store._alu.rows.splice(+parts[1], 1); save(); $('#app').innerHTML = viewAluminum(); }
  else if (act === 'snadd') {
    const s = $('#sn-s').value.trim(), t = $('#sn-n').value.trim();
    if (!s || !t) { toast('أدخل المورد والملاحظة'); return; }
    store.suppNotes.push({ id: 's' + Date.now().toString(36), s, r: $('#sn-r').value, t, d: new Date().toISOString().slice(0, 10) });
    save(); $('#app').innerHTML = viewSuppNotes(); toast('سُجلت الملاحظة');
  } else if (act === 'sndel') { store.suppNotes = store.suppNotes.filter((x) => x.id !== parts[1]); save(); $('#app').innerHTML = viewSuppNotes(); }
  else if (act === 'madd') {
    const name = $('#mt-n').value.trim(), d = $('#mt-d').value;
    if (!name || !d) { toast('أدخل الشقة وتاريخ التسليم'); return; }
    store.maint.push({ id: 'm' + Date.now().toString(36), name, date: d, done: [] }); save(); $('#app').innerHTML = viewMaint(); toast('أُضيفت التذكيرات');
  } else if (act === 'mdel') { store.maint = store.maint.filter((x) => x.id !== parts[1]); save(); $('#app').innerHTML = viewMaint(); }
  else if (act === 'mdone') {
    const m = store.maint.find((x) => x.id === parts[1]), k = +parts[2]; if (!m) return;
    m.done = m.done || []; const i = m.done.indexOf(k); if (i >= 0) m.done.splice(i, 1); else m.done.push(k);
    save(); $('#app').innerHTML = viewMaint();
  } else if (act === 'mmsg') {
    const m = store.maint.find((x) => x.id === parts[1]), k = +parts[2], x = MAINT20.find((y) => y[0] === k); if (!m || !x) return;
    const msg = 'مرحبًا، حان موعد فحص ' + x[1] + ' للتسليم في ' + m.name + '. نقترح فحص: ' + x[2].join('، ') + '. يسعدنا ترتيب زيارة إن لزم.';
    if (navigator.clipboard) navigator.clipboard.writeText(msg).then(() => toast('نُسخت الرسالة'), () => toast('نُسخت الرسالة')); else toast('نُسخت الرسالة');
  }
});
