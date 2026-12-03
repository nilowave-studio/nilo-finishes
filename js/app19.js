/* Nilo Finishes - part 19 (v1.21.0): new-flat inspection mode, contractor
   negotiation questions, wallpaper-roll calculator, HDF/parquet flooring
   calculator. Plus: site day log joins the client share link. */
'use strict';

function ensure19() { if (!store.inspections) store.inspections = []; }

/* ---------- 1. new-flat inspection mode ---------- */
function viewInspect() {
  ensure19();
  const rows = store.inspections.slice().reverse().map((n) =>
    '<li><div class="grow"><b>' + esc(n.name) + '</b><br><small>' + esc(n.date) + ' · ' + n.area + ' م² · ' + n.rooms + ' غرف · ' + esc(n.state) + '</small>' +
    (n.notes ? '<br><small>' + esc(n.notes) + '</small>' : '') + '</div>' +
    '<button type="button" class="btn primary small" data-q19="insproj:' + n.id + '">حوّل لمشروع</button>' +
    '<button type="button" class="icon-btn" data-q19="insdel:' + n.id + '">' + icon('trash') + '</button></li>').join('');
  return pg('معاينة شقة جديدة',
    '<p class="muted">في المعاينة: سجّل القياسات والملاحظات سريعًا، وبعدها حوّلها لمشروع بضغطة واحدة.</p>' +
    '<div class="card"><div class="two">' +
    '<label class="fld"><span>اسم المعاينة (العميل/العنوان)</span><input id="in-name" placeholder="مثال: شقة كمبوند زيد - أحمد"></label>' +
    '<label class="fld"><span>المساحة (م²)</span><input id="in-area" type="number" min="0" inputmode="decimal"></label></div>' +
    '<div class="two">' +
    '<label class="fld"><span>عدد الغرف</span><input id="in-rooms" type="number" min="0" inputmode="numeric"></label>' +
    '<label class="fld"><span>عدد الحمامات</span><input id="in-baths" type="number" min="0" inputmode="numeric"></label></div>' +
    '<div class="two">' +
    '<label class="fld"><span>الدور</span><input id="in-floor" type="number" min="0" inputmode="numeric"></label>' +
    '<label class="fld"><span>حالة الوحدة</span><select id="in-state" class="sel"><option>على الطوب</option><option>نصف تشطيب</option><option>تجديد قديم</option><option>استلام من المطور</option></select></label></div>' +
    '<label class="fld"><span>ملاحظات المعاينة</span><textarea id="in-notes" class="input" rows="2" placeholder="مثال: حائط الرسيبشن به رطوبة، العداد 3 فاز"></textarea></label>' +
    '<button type="button" class="btn primary" data-q19="insadd">سجّل المعاينة</button></div>' +
    (rows ? '<div class="card"><div class="card-h"><h3>معاينات مسجلة</h3><span class="chip">' + store.inspections.length + '</span></div><ul class="list">' + rows + '</ul></div>'
      : '<div class="card"><p class="muted" style="margin:0">لا معاينات بعد.</p></div>'));
}

/* ---------- 2. contractor negotiation questions ---------- */
const NEGQ = [
  ['قبل التعاقد', [
    ['كم مشروعًا أنجزت بنفس نوع شقتي ومستواها؟', 'الخبرة بنفس النوع تختصر الأخطاء.', 'أمثلة حقيقية بصور وأرقام عملاء سابقين يمكن الاتصال بهم.'],
    ['من سينفذ فعليًا: طاقمك أم مقاول باطن؟', 'كثير من المقاولين يسندون التنفيذ لطاقم آخر بجودة مختلفة.', 'طاقمه الثابت، ومعرفة أسماء الصنايعية الأساسيين.'],
    ['هل السعر شامل الخامات أم مصنعية فقط؟', 'أكبر سبب للخلافات لاحقًا.', 'بند واضح في العقد: شامل أو مصنعية، وما يشمله كل منهما بالضبط.'],
    ['ما البنود التي تراها غير مشمولة في عرضك؟', 'الاستثناءات أهم من الشمول.', 'قائمة استثناءات مكتوبة، لا "كل حاجة مشمولة".']]],
  ['الأسعار والبنود', [
    ['على أي أساس سعرت المتر؟ وما نطاقه المنشور في منطقتي؟', 'تقارن عرضه بقارن العروض وتكلفة المتر بالمحافظة.', 'رقم قريب من النطاق المنشور، مع مبرر واضح لأي تجاوز.'],
    ['هل الأسعار ثابتة حتى نهاية المشروع أم تتغير بتغير السوق؟', 'الأسعار تتحرك بسرعة.', 'سعر ثابت للمصنعية، وخامات بفواتير فعلية أو بند تسوية متفق عليه.'],
    ['كيف نحتسب البنود الزائدة أو الناقصة أثناء التنفيذ؟', 'الإضافات منتصف المشروع أغلى نقطة تفاوض.', 'سعر وحدة متفق عليه مسبقًا للإضافات والخصومات.']]],
  ['الجدول والتنفيذ', [
    ['ما مدة التنفيذ لكل مرحلة؟ وما جزاء التأخير؟', 'المدد الشفهية لا تحميك.', 'جدول مكتوب لكل مرحلة مع بند جزاء تأخير متفق عليه.'],
    ['كم مشروعًا آخر تعمل عليه الآن؟', 'توزيع الطاقم يعني بطء موقعك.', 'عدد واقعي (1-2 موقع)، ووعد بحضور يومي ثابت لطاقمك.'],
    ['من المسؤول اليومي في الموقع وكيف أتابع؟', 'تحتاج جهة واحدة ترد عليك.', 'مشرف معين برقم هاتف، وتقرير تقدم دوري متفق عليه.']]],
  ['الدفعات والضمان', [
    ['ما نظام الدفعات؟ وهل ترتبط بمراحل مستلمة؟', 'الدفع المقدم الكبير يفقدك قوتك التفاوضية.', 'دفعات مرتبطة باستلام مراحل، وأكبر دفعة في النهاية.'],
    ['ما ضمانك على التنفيذ؟ وهل هو مكتوب؟', 'الضمان الشفهي لا ينفذ.', 'بند ضمان مكتوب بمدة واضحة (سنة تنفيذ مثلًا) يشمل ما يشمله.'],
    ['هل توقع عقد مقاولة مكتوبًا؟', 'العقد مرجعك الوحيد عند الخلاف.', 'قبول فوري؛ التردد هنا علامة تحذير.']]]
];
function viewNegotiate() {
  return pg('أسئلة التفاوض مع المقاول',
    '<p class="muted">اسأل هذه الأسئلة قبل التوقيع، وقارن إجاباته بالإجابة المثلى. علّم على المقاول الذي يتهرب من الكتابة.</p>' +
    NEGQ.map(g =>
      '<div class="card"><div class="card-h"><h3>' + esc(g[0]) + '</h3></div>' +
      g[1].map(q =>
        '<details style="border-bottom:1px solid var(--line,#243049);padding:10px 0"><summary style="cursor:pointer;font-weight:600">' + esc(q[0]) + '</summary>' +
        '<div style="padding:8px 4px 2px"><small class="muted">لماذا تسألها: ' + esc(q[1]) + '</small><br><small style="color:var(--gold,#C9A24B)">الإجابة المثلى: ' + esc(q[2]) + '</small></div></details>').join('') + '</div>').join('') +
    '<div class="card"><small class="note">بعد الاتفاق، وثّق كل شيء في <a href="#/contract">مولّد العقود</a>، وقارن عرضه في <a href="#/quotecompare">قارن عروض المقاولين</a>.</small></div>');
}

/* ---------- 3. wallpaper-roll calculator ---------- */
function viewWallpaper() {
  const w = store._wallp || (store._wallp = { len: 12, h: 2.8, rw: 0.53, rl: 10.05, rep: 0, waste: 10 });
  const len = num(w.len), hgt = num(w.h, 2.8), rw = num(w.rw, 0.53), rl = num(w.rl, 10.05), rep = num(w.rep) / 100, waste = Math.min(50, num(w.waste, 10));
  const strips = len && rw ? Math.ceil(len / rw) : 0;
  const trim = 0.1;
  const stripLen = rep > 0 ? Math.ceil((hgt + trim) / rep) * rep : hgt + trim;
  const perRoll = stripLen ? Math.floor(rl / stripLen) : 0;
  const rollsBase = perRoll ? Math.ceil(strips / perRoll) : 0;
  const rolls = Math.ceil(rollsBase * (1 + waste / 100));
  return pg('حاسبة ورق الحائط',
    '<p class="muted">عدد الرولات من أطوال الحوائط والارتفاع وتكرار النقشة - أرقام استرشادية.</p>' +
    '<div class="card"><div class="two">' +
    '<label class="fld"><span>إجمالي أطوال الحوائط (م ط)</span><input type="number" id="wp2-len" min="0" step="0.1" value="' + len + '" data-q19input="wp2-len"></label>' +
    '<label class="fld"><span>الارتفاع (م)</span><input type="number" id="wp2-h" min="0" step="0.05" value="' + hgt + '" data-q19input="wp2-h"></label></div>' +
    '<div class="two">' +
    '<label class="fld"><span>عرض الرولة (م)</span><input type="number" id="wp2-rw" min="0" step="0.01" value="' + rw + '" data-q19input="wp2-rw"></label>' +
    '<label class="fld"><span>طول الرولة (م)</span><input type="number" id="wp2-rl" min="0" step="0.05" value="' + rl + '" data-q19input="wp2-rl"></label></div>' +
    '<div class="two">' +
    '<label class="fld"><span>تكرار النقشة (سم)</span><input type="number" id="wp2-rep" min="0" value="' + num(w.rep) + '" data-q19input="wp2-rep"></label>' +
    '<label class="fld"><span>الهالك %</span><input type="number" id="wp2-waste" min="0" max="50" value="' + waste + '" data-q19input="wp2-waste"></label></div></div>' +
    '<div class="stats"><div class="stat"><small>الرولات المطلوبة</small><b>' + rolls + '</b><em>' + rollsBase + ' قبل الهالك</em></div>' +
    '<div class="stat"><small>الشرائح</small><b>' + strips + '</b><em>' + stripLen.toFixed(2) + ' م للشريحة</em></div></div>' +
    '<div class="card"><ul class="list">' +
    '<li><div class="grow"><b>شرائح من الرولة الواحدة</b><br><small>' + rl + ' ÷ ' + stripLen.toFixed(2) + '</small></div><b>' + perRoll + '</b></li></ul></div>' +
    '<div class="card"><small class="note">استرشادي: اخصم الأبواب والشبابيك الكبيرة من أطوال الحوائط قبل الحساب، وزد رولة احتياطية للنقوش الكبيرة والزوايا الكثيرة.</small></div>');
}

/* ---------- 4. HDF / parquet flooring calculator ---------- */
function viewHdf() {
  const f = store._hdf || (store._hdf = { area: 20, bl: 1.2, bw: 0.19, pack: 8, per: 18, waste: 7 });
  const area = num(f.area), bl = num(f.bl, 1.2), bw = num(f.bw, 0.19), pack = Math.max(1, Math.round(num(f.pack, 8))), per = num(f.per), waste = Math.min(50, num(f.waste, 7));
  const boardArea = bl * bw;
  const eff = area * (1 + waste / 100);
  const boards = boardArea ? Math.ceil(eff / boardArea) : 0;
  const packs = Math.ceil(boards / pack);
  return pg('حاسبة أرضيات HDF وباركيه',
    '<p class="muted">عدد الألواح والكراتين والوزرة من المساحة - أرقام استرشادية.</p>' +
    '<div class="card"><div class="two">' +
    '<label class="fld"><span>المساحة (م²)</span><input type="number" id="hd-area" min="0" step="0.1" value="' + area + '" data-q19input="hd-area"></label>' +
    '<label class="fld"><span>الهالك %</span><input type="number" id="hd-waste" min="0" max="50" value="' + waste + '" data-q19input="hd-waste"></label></div>' +
    '<div class="two">' +
    '<label class="fld"><span>طول اللوح (م)</span><input type="number" id="hd-bl" min="0" step="0.01" value="' + bl + '" data-q19input="hd-bl"></label>' +
    '<label class="fld"><span>عرض اللوح (م)</span><input type="number" id="hd-bw" min="0" step="0.01" value="' + bw + '" data-q19input="hd-bw"></label></div>' +
    '<div class="two">' +
    '<label class="fld"><span>ألواح الكرتونة</span><input type="number" id="hd-pack" min="1" value="' + pack + '" data-q19input="hd-pack"></label>' +
    '<label class="fld"><span>محيط الغرفة (م ط) - للوزرة</span><input type="number" id="hd-per" min="0" step="0.1" value="' + per + '" data-q19input="hd-per"></label></div></div>' +
    '<div class="stats"><div class="stat"><small>الكراتين</small><b>' + packs + '</b><em>' + boards + ' لوح</em></div>' +
    '<div class="stat"><small>الوزرة</small><b>' + per + '</b><em>م ط</em></div></div>' +
    '<div class="card"><ul class="list">' +
    '<li><div class="grow"><b>طبقة الفوم/العازل</b><br><small>بمساحة الأرضية</small></div><b>' + area + ' م²</b></li>' +
    '<li><div class="grow"><b>فواصل تمدد</b><br><small>اترك 8-10 مم عند الحوائط والأعتاب</small></div><b>—</b></li></ul></div>' +
    '<div class="card"><small class="note">استرشادي: زد الهالك للتركيب القطري (هيرنج بون) إلى 15%، وراجع اتجاه فتح الغرفة عند حساب القص.</small></div>');
}

/* ---------- router hook ---------- */
function route19(h) {
  const app = $('#app');
  if (h === 'inspect') { app.innerHTML = viewInspect(); return true; }
  if (h === 'negotiate') { app.innerHTML = viewNegotiate(); return true; }
  if (h === 'wallpaper') { app.innerHTML = viewWallpaper(); return true; }
  if (h === 'hdf') { app.innerHTML = viewHdf(); return true; }
  return false;
}

/* ---------- actions ---------- */
document.addEventListener('input', e => {
  const k = e.target && e.target.dataset && e.target.dataset.q19input;
  if (!k) return;
  const map = { 'wp2-len': ['_wallp', 'len'], 'wp2-h': ['_wallp', 'h'], 'wp2-rw': ['_wallp', 'rw'], 'wp2-rl': ['_wallp', 'rl'], 'wp2-rep': ['_wallp', 'rep'], 'wp2-waste': ['_wallp', 'waste'],
    'hd-area': ['_hdf', 'area'], 'hd-bl': ['_hdf', 'bl'], 'hd-bw': ['_hdf', 'bw'], 'hd-pack': ['_hdf', 'pack'], 'hd-per': ['_hdf', 'per'], 'hd-waste': ['_hdf', 'waste'] };
  const m = map[k];
  if (!m) return;
  if (!store[m[0]]) store[m[0]] = {};
  store[m[0]][m[1]] = e.target.value;
  save();
  if (k.startsWith('wp2-')) $('#app').innerHTML = viewWallpaper();
  else $('#app').innerHTML = viewHdf();
});
document.addEventListener('click', e => {
  const n = e.target.closest && e.target.closest('[data-q19]');
  if (!n) return;
  const parts = n.dataset.q19.split(':'), act = parts[0];
  ensure19();
  if (act === 'insadd') {
    const name = $('#in-name').value.trim();
    if (!name) { toast('أدخل اسم المعاينة'); return; }
    store.inspections.push({ id: 'i' + Date.now().toString(36), name, area: num($('#in-area').value), rooms: num($('#in-rooms').value), baths: num($('#in-baths').value), floor: num($('#in-floor').value), state: $('#in-state').value, notes: $('#in-notes').value.trim(), date: today() });
    save(); $('#app').innerHTML = viewInspect(); toast('سُجلت المعاينة');
  } else if (act === 'insdel') {
    store.inspections = store.inspections.filter(x => x.id !== parts[1]); save(); $('#app').innerHTML = viewInspect();
  } else if (act === 'insproj') {
    const n2 = store.inspections.find(x => x.id === parts[1]);
    if (!n2) return;
    const pid = 'p' + Date.now().toString(36);
    store.projects.push({ id: pid, name: n2.name, created: today(), items: [], notes: 'معاينة ' + n2.date + ': ' + n2.area + ' م²، ' + n2.rooms + ' غرف، ' + n2.baths + ' حمام، الدور ' + n2.floor + '، ' + n2.state + (n2.notes ? ' - ' + n2.notes : '') });
    store.inspections = store.inspections.filter(x => x.id !== parts[1]);
    save(); location.hash = '#/project/' + pid; toast('أُنشئ المشروع من المعاينة');
  }
});
