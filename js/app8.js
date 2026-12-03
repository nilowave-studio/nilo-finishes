/* Nilo Finishes - part 8 (v1.10.0): platform - offline status, device backup
   export/import, smart assistant, contract generator, contractor-quote
   comparison by area, price log with photo evidence and weekly review.
   Everything runs on the device. Nothing is uploaded. */
'use strict';

Object.assign(IC, {
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
  scale: '<path d="M12 4v16M5 7l7-3 7 3M5 7l-2 6a3.5 3.5 0 0 0 7 0L8 7M19 7l-2 6a3.5 3.5 0 0 0 7 0l-2-6"/>',
  save: '<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v5h8V3M8 21v-7h8v7"/>'
});

function s8() {
  storeInit();
  if (!Array.isArray(store.priceLog)) store.priceLog = [];
  if (!Array.isArray(store.quotesArea)) store.quotesArea = [];
  if (!Array.isArray(store.assistantLog)) store.assistantLog = [];
  return store;
}

/* ---------- 24. smart assistant ---------- */
const ASSIST_RULES = [
  [/كميات|احسب كمية|هالك|هادر/, 'الكميات التلقائية بنسبة الهادر تجدها في مصمم المخطط 2D - ارسم الغرفة وشاهد الأرضيات والدهانات والوزرة.', '#/plan2d'],
  [/سعر|أسعار|بكام|تكلفة خامة/, 'ابحث عن الخامة في المكتبة باسمها أو ماركتها - كل سعر بتاريخ مراجعته ومصدره.', '#/library'],
  [/مقايسة|عرض سعر|فاتورة/, 'أصدر مقايسة أو عرض سعر أو فاتورة بهوية شركتك من وضع المقاول.', '#/contractor'],
  [/باقة|اقتصادي|فاخر/, 'قارن مشروعك بثلاث باقات (اقتصادي/متوسط/فاخر) من مقارنة الباقات.', '#/packages'],
  [/دفعة|دفعات|دفع/, 'قسّم المستحقات على مراحل وذكّر العميل واتساب من إدارة الموقع.', '#/site'],
  [/عمال|حضور|أجور|يومية/, 'سجّل حضور العمال وأجورهم وانسخ كشف واتساب من إدارة الموقع.', '#/site'],
  [/تكييف|تكييفات|حصان/, 'حاسبة التكييف تحسب الحمولة الحرارية والقدرة المناسبة بالحصان.', '#/aclight'],
  [/إضاءة|سبوت|إنارة/, 'حاسبة الإضاءة تخبرك بعدد السبوتات لكل غرفة.', '#/aclight'],
  [/كهرباء|نقاط|قاطع/, 'حاسبة الكهرباء تقدّر النقاط والقواطع والأسلاك.', '#/elecplumb'],
  [/سباكة|مواسير|عزل/, 'حاسبة السباكة تقدّر نقاط التغذية والصرف والعزل.', '#/elecplumb'],
  [/عقد|اتفاق/, 'مولّد العقود يكتب عقد مقاولة ببنوده ودفعاته من مشروعك.', '#/contract'],
  [/سيراميك|أرضيات|بلاط|باركيه/, 'شكل تركيب الأرضيات يوضح التوزيع والمقصوص والهادر، والأسعار في قسم الأرضيات بالمكتبة.', '#/tiles'],
  [/لون|دهان|ألوان/, 'لوحات الألوان بأكواد جوتن الحقيقية، ومجسم الألوان يجرّب الدرجة على صورة غرفتك.', '#/moodboard'],
  [/قياس|قِس|مسطرة/, 'القياس بالكاميرا: صوّر وحدّد مرجعًا معروفًا ثم قِس أي بعد.', '#/cammeasure'],
  [/مصنعية|مصنعيات|مقاول/, 'دليل المصنعيات فيه أسعار التشطيب على المفتاح ومصنعيات البنود، وقارن عروض المقاولين ترتب عروضك المستلمة.', '#/labor'],
  [/محافظة|مدينة|متر/, 'تكلفة المتر بالمحافظة تحسب إجمالي التشطيب على المفتاح حسب المدينة والمستوى.', '#/govcost'],
  [/تقسيط|قسط/, 'حاسبة التقسيط توزع التكلفة على دفعات شهرية.', '#/installment'],
  [/إيجار|عائد/, 'حاسبة العائد الإيجاري تقيس جدوى التشطيب للاستثمار.', '#/rental'],
  [/استلام|فحص/, 'قوائم الاستلام تراجع كل بند قبل صرف دفعته.', '#/checklists'],
  [/نسخة|احتياطية|بيانات/, 'النسخ الاحتياطي يصدّر كل بياناتك لملف ويسترجعها.', '#/backup'],
  [/مخطط|رسم|2d|٢d/i, 'مصمم المخطط 2D يرسم شقتك بالأبعاد ويحسب الكميات ويصدّر DXF وPDF.', '#/plan2d']
];
function assistAnswer(q) {
  for (const it of ITEMS) {
    if (q.includes(it.name) || it.brands.some(b => q.includes(b)))
      return { text: it.name + ': ' + range(it.min, it.max) + ' / ' + it.unit + ' (' + it.date + '، ' + it.src + '). التفاصيل وحاسبة الكمية في صفحتها.', link: '#/item/' + it.id };
  }
  for (const r of ASSIST_RULES) if (r[0].test(q)) return { text: r[1], link: r[2] };
  return { text: 'لم أفهم السؤال بعد. جرّب: اسم خامة (مثال: سعر البورسلين)، أو موضوع (تكييف، دهان، دفعات، عقد، مصنعيات).', link: null };
}
function viewAssistant() {
  s8();
  const log = store.assistantLog.slice(-12).map(m =>
    '<div class="chat-row ' + m.who + '"><div class="chat-bub">' + esc(m.text) + (m.link ? ' <a href="' + m.link + '">افتح ←</a>' : '') + '</div></div>').join('');
  setTimeout(() => { const el = $('#as-log'); if (el) el.scrollTop = el.scrollHeight; }, 50);
  return pg('المساعد الذكي',
    '<p class="muted">اسأل بالعربية عن أي خامة أو أداة في التطبيق - أجيب من بيانات جهازك فورًا.</p>' +
    '<div class="card"><div id="as-log" class="chat-log">' +
    '<div class="chat-row bot"><div class="chat-bub">أهلًا! اسألني مثلًا: سعر البورسلين؟ كام سبوت للريسبشن؟ أعمل عقد؟</div></div>' + log + '</div>' +
    '<div class="p2-bar" style="margin-top:10px"><input id="as-q" class="input grow" placeholder="اكتب سؤالك..."><button class="btn primary sm" data-q8="asask">اسأل</button></div>' +
    '<div class="row wrap" style="margin-top:8px">' + ['سعر البورسلين', 'حاسبة التكييف', 'أعمال عقد', 'مصنعيات المحافظات', 'النسخ الاحتياطي'].map(c =>
      '<button class="tf-chip" data-q8="aschip:' + c + '">' + c + '</button>').join('') + '</div></div>');
}

/* ---------- 9. contract generator ---------- */
function viewContractGen() {
  s8();
  const c = ctInit();
  return pg('مولّد عقد المقاولة',
    '<p class="muted">عقد مقاولة تشطيب جاهز للطباعة ببنوده الأساسية، ببيانات شركتك ومشروعك ودفعاتك. راجعه مع محامٍ قبل التوقيع - النموذج استرشادي وليس استشارة قانونية.</p>' +
    '<div class="card"><div class="two"><label class="fld"><span>المشروع</span><select id="cg-proj" class="sel">' + store.projects.map(p => '<option value="' + p.id + '">' + esc(p.name) + '</option>').join('') + '</select></label>' +
    '<label class="fld"><span>مدة التنفيذ (يوم)</span><input id="cg-days" type="number" min="1" inputmode="numeric" value="90"></label></div>' +
    '<div class="two"><label class="fld"><span>غرامة التأخير اليومية (ج)</span><input id="cg-pen" type="number" min="0" inputmode="decimal" value="500"></label>' +
    '<label class="fld"><span>ضمان التنفيذ (سنوات)</span><input id="cg-warr" type="number" min="0" inputmode="numeric" value="2"></label></div>' +
    '<label class="chk"><input type="checkbox" id="cg-mat" checked><span>المقاول يورد الخامات (ألغِ العلامة إذا كانت الخامات على العميل)</span></label>' +
    '<label class="chk"><input type="checkbox" id="cg-eng"><span>إشراف هندسي دوري ضمن العقد</span></label>' +
    '<div style="margin-top:10px"><button type="button" class="btn primary big" data-q8="cggo">' + icon('pdf', 'ic tiny') + ' إصدار العقد PDF</button></div>' +
    (c.name ? '<small class="note">سيصدر باسم «' + esc(c.name) + '» من إعدادات وضع المقاول.</small>' : '<small class="note">أدخل بيانات شركتك في <a href="#/contractor">وضع المقاول</a> أولًا لتظهر على العقد.</small>') + '</div>');
}
function contractPDF() {
  const p = store.projects.find(x => x.id === $('#cg-proj').value);
  if (!p) { toast('أنشئ مشروعًا أولًا'); return; }
  if (typeof ensureP6 === 'function') ensureP6(p);
  const c = ctInit();
  const t = projectTotals(p);
  const days = num($('#cg-days').value, 90), pen = num($('#cg-pen').value, 500), warr = num($('#cg-warr').value, 2);
  const withMat = $('#cg-mat').checked, eng = $('#cg-eng').checked;
  const pays = (p.payments || []).filter(y => !y.paid).map(y => '<tr><td>' + esc(y.name) + '</td><td class="n">' + money(y.amount) + '</td><td>' + esc(y.due || 'حسب التقدم') + '</td></tr>').join('') ||
    '<tr><td>حسب الاتفاق</td><td class="n">—</td><td>—</td></tr>';
  const scope = PHASES.filter(ph => p.items.some(e => e.phase === ph)).map(ph => '<li>' + esc(ph) + ' (' + p.items.filter(e => e.phase === ph).length + ' بندًا)</li>').join('');
  const w = window.open('', '_blank');
  if (!w) { toast('اسمح بالنوافذ المنبثقة ثم أعد المحاولة'); return; }
  w.document.write('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>عقد مقاولة - ' + esc(p.name) + '</title>' +
    '<link rel="stylesheet" href="' + location.href.split('#')[0].replace(/[^/]*$/, '') + 'css/app.css"><style>body{background:#fff}.print-stage{background:#fff;padding:0}.p-note{margin:10px 0}</style></head><body>' +
    '<div class="print-stage"><div class="paper">' +
    '<div class="p-head"><div class="p-id"><div><b style="font-size:15pt">' + esc(c.name || 'شركة تشطيبات') + '</b><br><span style="color:#6b7488">' + esc(c.tagline) + '</span>' +
    ((c.phone || c.address) ? '<br><span style="color:#6b7488;font-size:9pt">' + [c.phone, c.address].filter(Boolean).map(esc).join(' · ') + '</span>' : '') + '</div></div>' +
    '<div class="p-title"><h1>عقد مقاولة تشطيب</h1><div class="p-num">' + today() + '</div></div></div>' +
    '<div class="p-meta"><div>الطرف الأول (المقاول): ' + esc(c.name || '...............') + '</div><div>الطرف الثاني (العميل): ' + esc(p.client || '...............') + '</div></div>' +
    '<div class="p-note"><b>أولًا - موضوع العقد:</b> تشطيب الوحدة محل مشروع «' + esc(p.name) + '» ويشمل المراحل التالية:<ul>' + scope + '</ul></div>' +
    '<div class="p-note"><b>ثانيًا - القيمة:</b> القيمة التقديرية الإجمالية ' + range(t.min, t.max) + (withMat ? ' شاملة توريد الخامات.' : ' مصنعية فقط، والخامات على العميل.') + ' وتُحسم نهائيًا بالمقايسة الفعلية والمواصفات المعتمدة.</div>' +
    '<div class="p-note"><b>ثالثًا - الدفعات:</b><table class="p-tbl"><thead><tr><th>الدفعة</th><th class="n">المبلغ</th><th>الاستحقاق</th></tr></thead><tbody>' + pays + '</tbody></table></div>' +
    '<div class="p-note"><b>رابعًا - المدة:</b> ' + days + ' يومًا من تاريخ استلام الموقع. يتحمل المقاول غرامة تأخير ' + money(pen) + ' عن كل يوم تأخير بلا عذر قهري.</div>' +
    '<div class="p-note"><b>خامسًا - الضمان:</b> يضمن المقاول التنفيذ ضد عيوب الصنعة ' + warr + ' سنة من التسليم الابتدائي.' + (eng ? ' يلتزم المقاول بإشراف هندسي دوري على الأعمال.' : '') + '</div>' +
    '<div class="p-note"><b>سادسًا:</b> الاستلام على مراحل بقوائم فحص متفق عليها، ولا تُصرف دفعة مرحلة إلا بعد اعتماد استلامها.</div>' +
    '<div class="p-note" style="display:flex;justify-content:space-between;margin-top:28px"><span>توقيع الطرف الأول<br><br>...............</span><span>توقيع الطرف الثاني<br><br>...............</span></div>' +
    '<div class="p-note">نموذج استرشادي أُعدّ بواسطة Nilo Finishes وليس بديلًا عن المراجعة القانونية.</div>' +
    '<div class="p-foot">Nilo Finishes · Nilowave Studio</div>' +
    '</div></div><script>window.onload=function(){setTimeout(function(){window.print()},300)}<' + '/script></body></html>');
  w.document.close();
  toast('أُصدر العقد');
}

/* ---------- 10. contractor quotes comparison by area ---------- */
function viewQuoteCompare() {
  s8();
  const rows = store.quotesArea.slice().sort((a, b) => a.price - b.price).map((q, ix) => {
    const g = GOVS.find(g2 => g2.name === q.gov);
    const ref = g ? (q.lvl === 'luxury' ? g.luxury : g.superLux) : null;
    const verdict = ref ? (q.price < ref[0] ? '<span class="chip">أقل من المنشور</span>' : q.price > ref[1] ? '<span class="chip warn-chip">أعلى من المنشور</span>' : '<span class="chip">ضمن النطاق</span>') : '';
    return '<tr><td>' + esc(q.name) + '<br><small>' + esc(q.gov) + ' · ' + (q.lvl === 'luxury' ? 'فاخر' : 'سوبر لوكس') + '</small></td>' +
      '<td class="num"><b>' + money(q.price) + '</b><br><small>للمتر</small></td><td>' + verdict + '<br><small>' + esc(q.note || '') + '</small></td>' +
      '<td><button type="button" class="icon-btn" data-q8="qadel:' + store.quotesArea.indexOf(q) + '">' + icon('trash') + '</button></td></tr>';
  }).join('');
  return pg('قارن عروض المقاولين',
    '<p class="muted">سجّل العروض التي وصلتك من المقاولين بسعر المتر والمدينة والمستوى، وقارنها ببعضها وبنطاق الأسعار المنشورة.</p>' +
    '<div class="card"><div class="two"><label class="fld"><span>اسم المقاول / الشركة</span><input id="qa-name" placeholder="مثال: شركة النور"></label>' +
    '<label class="fld"><span>سعر المتر المعروض (ج)</span><input id="qa-price" type="number" min="0" inputmode="decimal"></label></div>' +
    '<div class="two"><label class="fld"><span>المدينة</span><select id="qa-gov" class="sel">' + GOVS.map(g => '<option>' + esc(g.name) + '</option>').join('') + '</select></label>' +
    '<label class="fld"><span>المستوى</span><select id="qa-lvl" class="sel"><option value="superLux">سوبر لوكس</option><option value="luxury">فاخر</option></select></label></div>' +
    '<label class="fld"><span>ملاحظة (اختياري)</span><input id="qa-note" maxlength="100" placeholder="مثال: لا يشمل الأجهزة"></label>' +
    '<button type="button" class="btn primary" data-q8="qaadd">أضف العرض</button></div>' +
    (rows ? '<div class="card"><div class="card-h"><h3>العروض مرتبة بالسعر</h3><span class="chip">' + store.quotesArea.length + '</span></div>' +
      '<div class="table-wrap" style="border:0"><table class="tbl"><thead><tr><th>المقاول</th><th class="num">السعر</th><th>مقابل المنشور</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div></div>'
      : '<div class="empty">لا عروض مسجلة بعد. النطاقات المنشورة للمقارنة في <a href="#/labor">دليل المصنعيات</a>.</div>'));
}

/* ---------- 5. price log with photo evidence + weekly review ---------- */
function viewPriceLog() {
  s8();
  const rows = store.priceLog.slice().reverse().map(l => {
    const i = itemOf(l.itemId);
    return '<li>' + (l.img ? '<img src="' + l.img + '" style="width:52px;height:52px;object-fit:cover;border-radius:8px">' : icon('camera')) +
      '<div class="grow"><b>' + esc(i ? i.name : l.itemName || '') + '</b><br><small>' + money(l.price) + ' / ' + esc(l.unit || (i ? i.unit : '')) + ' · ' + esc(l.date) + (l.place ? ' · ' + esc(l.place) : '') + '</small></div>' +
      '<button type="button" class="icon-btn" data-q8="pldel:' + l.id + '">' + icon('trash') + '</button></li>';
  }).join('');
  const last = store.lastPriceReview || 'لم تراجع بعد';
  return pg('سجل الأسعار الميداني',
    '<p class="muted">وثّق الأسعار التي تراها في المخازن بصورة من هاتفك وتاريخها، وراجع أسعار مكتبتك أسبوعيًا لتبقى حساباتك واقعية.</p>' +
    '<div class="card"><div class="card-h"><h3>المراجعة الأسبوعية</h3><span class="chip">آخر مراجعة: ' + esc(last) + '</span></div>' +
    '<button type="button" class="btn primary small" data-q8="plreview">راجعت الأسعار هذا الأسبوع</button></div>' +
    '<div class="card"><div class="card-h"><h3>سجّل سعرًا رأيته</h3></div>' +
    '<div class="two"><label class="fld"><span>الخامة</span><select id="pl-item" class="sel">' + ITEMS.map(i => '<option value="' + i.id + '">' + esc(i.name) + '</option>').join('') + '</select></label>' +
    '<label class="fld"><span>السعر المعروض (ج)</span><input id="pl-price" type="number" min="0" inputmode="decimal"></label></div>' +
    '<label class="fld"><span>المكان (اختياري)</span><input id="pl-place" maxlength="60" placeholder="مثال: مخزن البركة - شبرا"></label>' +
    '<input type="file" id="pl-file" accept="image/*" capture="environment" class="input">' +
    '<div style="margin-top:8px"><button type="button" class="btn primary" data-q8="pladd">حفظ السعر</button></div>' +
    '<small class="note">الصورة تُصغّر وتُحفظ على جهازك مع السعر كمستند للتفاوض.</small></div>' +
    (rows ? '<div class="card"><div class="card-h"><h3>السجل</h3><span class="chip">' + store.priceLog.length + '</span></div><ul class="list">' + rows + '</ul></div>' : ''));
}
let plImg = null;
function plLoad(file) {
  if (!file) { plImg = null; return; }
  const url = URL.createObjectURL(file), img = new Image();
  img.onload = () => {
    const sc = Math.min(1, 700 / Math.max(img.naturalWidth, img.naturalHeight));
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(img.naturalWidth * sc)); cv.height = Math.max(1, Math.round(img.naturalHeight * sc));
    cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
    plImg = cv.toDataURL('image/jpeg', 0.75);
    URL.revokeObjectURL(url); toast('أُرفقت الصورة');
  };
  img.onerror = () => { toast('تعذّر فتح الصورة'); URL.revokeObjectURL(url); };
  img.src = url;
}

/* ---------- 22. backup export/import ---------- */
function viewBackup() {
  s8();
  const size = Math.round(JSON.stringify(store).length / 1024);
  return pg('النسخ الاحتياطي',
    '<p class="muted">كل بياناتك على جهازك. صدّر نسخة ملفًا واحدًا واحتفظ به في Drive أو أي مكان آمن، واسترجعه على أي جهاز. لا يوجد رفع تلقائي - التطبيق بلا خوادم.</p>' +
    '<div class="stats"><div class="stat"><small>حجم بياناتك</small><b>' + size + ' ك.ب</b><em>مشاريع ومخططات وصور وسجلات</em></div>' +
    '<div class="stat"><small>آخر تصدير</small><b>' + esc(store.lastBackup || 'لم تصدّر') + '</b><em>صدّر أسبوعيًا</em></div></div>' +
    '<div class="card"><div class="card-h"><h3>تصدير</h3></div>' +
    '<button type="button" class="btn primary big" data-q8="bkexp">' + icon('save', 'ic tiny') + ' تنزيل نسخة احتياطية كاملة</button></div>' +
    '<div class="card"><div class="card-h"><h3>استرجاع</h3></div>' +
    '<input type="file" id="bk-file" accept="application/json,.json" class="input">' +
    '<small class="note">الاسترجاع يستبدل بيانات هذا الجهاز بمحتوى الملف بعد تأكيدك.</small></div>');
}
function bkExport() {
  store.lastBackup = today(); save();
  const blob = new Blob([JSON.stringify({ app: 'nilo-finishes', version: 1, date: today(), store })], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'nilo-finishes-backup-' + today() + '.json';
  a.click();
  toast('نُزّلت النسخة');
}
function bkImport(file) {
  if (!file) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result);
      if (d && d.nf === 'project' && d.project && Array.isArray(d.project.items)) {
        const np = d.project;
        if (store.projects.some(x => x.id === np.id)) np.id = uid();
        store.projects.push(np); save();
        toast('استُورد المشروع «' + (np.name || '') + '»');
        location.hash = '#/project/' + np.id;
        return;
      }
      if (!d || !d.store || !Array.isArray(d.store.projects)) { toast('الملف ليس نسخة Nilo Finishes'); return; }
      if (!confirm('استبدال كل بيانات هذا الجهاز بمحتوى النسخة بتاريخ ' + (d.date || 'غير معروف') + '؟')) return;
      store = d.store; save(); route(); toast('استُرجعت النسخة');
    } catch (e) { toast('تعذّر قراءة الملف'); }
  };
  r.readAsText(file);
}

/* ---------- router hook ---------- */
function route8(h) {
  const app = $('#app');
  if (h === 'assistant') { app.innerHTML = viewAssistant(); return true; }
  if (h === 'contract') { app.innerHTML = viewContractGen(); return true; }
  if (h === 'quotecompare') { app.innerHTML = viewQuoteCompare(); return true; }
  if (h === 'pricelog') { app.innerHTML = viewPriceLog(); return true; }
  if (h === 'backup') { app.innerHTML = viewBackup(); return true; }
  return false;
}

/* ---------- actions ---------- */
document.addEventListener('click', e => {
  const n = e.target.closest && e.target.closest('[data-q8]');
  if (!n) return;
  const parts = n.dataset.q8.split(':'), act = parts[0];
  s8();
  if (act === 'asask' || act === 'aschip') {
    const q = act === 'aschip' ? parts.slice(1).join(':') : ($('#as-q') || {}).value.trim();
    if (!q) return;
    const a = assistAnswer(q);
    store.assistantLog.push({ who: 'me', text: q });
    store.assistantLog.push({ who: 'bot', text: a.text, link: a.link });
    if (store.assistantLog.length > 40) store.assistantLog = store.assistantLog.slice(-40);
    save(); route();
  } else if (act === 'cggo') contractPDF();
  else if (act === 'qaadd') {
    const nm = ($('#qa-name') || {}).value.trim(), pr = num(($('#qa-price') || {}).value);
    if (!nm || !pr) { toast('اكتب الاسم وسعر المتر'); return; }
    store.quotesArea.push({ name: nm, price: pr, gov: $('#qa-gov').value, lvl: $('#qa-lvl').value, note: ($('#qa-note') || {}).value.trim(), date: today() });
    save(); route(); toast('أُضيف العرض');
  } else if (act === 'qadel') { store.quotesArea.splice(+parts[1], 1); save(); route();
  } else if (act === 'pladd') {
    const iid = $('#pl-item').value, pr = num(($('#pl-price') || {}).value);
    if (!pr) { toast('اكتب السعر'); return; }
    const i = itemOf(iid);
    const plc = ($('#pl-place') || {}).value.trim();
    const prev = store.priceLog.filter(l => l.itemId === iid && (l.place || '') === plc).slice(-1)[0];
    store.priceLog.push({ id: uid(), itemId: iid, itemName: i ? i.name : '', unit: i ? i.unit : '', price: pr, place: plc, date: today(), img: plImg });
    plImg = null;
    try { save(); } catch (err) { store.priceLog.pop(); toast('مساحة الجهاز ممتلئة'); return; }
    route();
    if (prev && prev.price !== pr) {
      const pct = Math.round((pr - prev.price) / prev.price * 100);
      toast(pct > 0 ? 'تنبيه: السعر ارتفع ' + pct + '% عن آخر تسجيل هنا' : 'السعر انخفض ' + Math.abs(pct) + '% عن آخر تسجيل هنا');
    } else toast('سُجل السعر');
  } else if (act === 'pldel') { store.priceLog = store.priceLog.filter(x => x.id !== parts[1]); save(); route();
  } else if (act === 'plreview') { store.lastPriceReview = today(); save(); route(); toast('سُجلت المراجعة - نراك الأسبوع القادم');
  } else if (act === 'bkexp') { bkExport(); route(); }
});
document.addEventListener('change', e => {
  const pf = e.target.closest && e.target.closest('#pl-file');
  if (pf && pf.files && pf.files[0]) plLoad(pf.files[0]);
  const bf = e.target.closest && e.target.closest('#bk-file');
  if (bf && bf.files && bf.files[0]) bkImport(bf.files[0]);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target && e.target.id === 'as-q') {
    const b = document.querySelector('[data-q8="asask"]'); if (b) b.click();
  }
});

/* ---------- 14. offline status indicator ---------- */
(function () {
  const dot = document.createElement('span');
  dot.id = 'net-dot';
  dot.setAttribute('role', 'status');
  const paint = () => {
    const on = navigator.onLine;
    dot.className = 'net-dot ' + (on ? 'on' : 'off');
    dot.title = on ? 'متصل - التطبيق يعمل بدون إنترنت أيضًا' : 'بدون إنترنت - كل شيء يعمل محليًا';
    dot.innerHTML = '<i></i>' + (on ? '' : '<b>بدون إنترنت</b>');
  };
  window.addEventListener('online', paint);
  window.addEventListener('offline', paint);
  document.addEventListener('DOMContentLoaded', () => { document.body.appendChild(dot); paint(); });
  if (document.body) { document.body.appendChild(dot); paint(); }
})();
