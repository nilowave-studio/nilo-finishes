/* Nilo Finishes - part 14 (v1.16.0): calculators 2 -
   paint & ceramic with waste and carton counts, electrical loads with
   approximate cable cross-section, duration estimate by area,
   and per-phase "did you forget?" lists. All estimates are labeled. */
'use strict';

/* ---------- 4) paint & ceramic calculator ---------- */
function viewPaintCalc() {
  return shell(
    '<div class="page-h"><a class="btn ghost small" href="#/tools">' + icon('back', 'ic tiny') + ' الأدوات</a><h1>حاسبة الدهانات والسيراميك</h1></div>' +
    '<p class="muted">كميات تقريبية بنسبة هالك، بعدد العبوات والكراتين. راجع عبوة المنتج الفعلية قبل الشراء.</p>' +
    '<div class="card"><div class="card-h"><h3>' + icon('paint', 'ic tiny') + ' الدهانات</h3></div><div class="form"><div class="two">' +
    '<label class="fld"><span>مساحة الحوائط (م²)</span><input type="number" id="pc-walls" value="250" min="0"></label>' +
    '<label class="fld"><span>مساحة الأسقف (م²)</span><input type="number" id="pc-ceil" value="100" min="0"></label></div><div class="two">' +
    '<label class="fld"><span>عدد الأوجه</span><select id="pc-coats" class="sel"><option value="2">وجهان (الشائع)</option><option value="3">3 أوجه</option></select></label>' +
    '<label class="fld"><span>تغطية اللتر للوجه (م²)</span><input type="number" id="pc-cov" value="10" min="1" step="any"></label></div>' +
    '<label class="fld"><span>حجم العبوة</span><select id="pc-bucket" class="sel"><option value="4">جالون 4 لتر</option><option value="15">برميل 15 لتر</option><option value="2.5">عبوة 2.5 لتر</option><option value="1">عبوة 1 لتر</option></select></label>' +
    '<button type="button" class="btn primary big" id="pc-go">احسب الدهان</button></div></div>' +
    '<div class="card"><div class="card-h"><h3>' + icon('tiles', 'ic tiny') + ' السيراميك والأرضيات</h3></div><div class="form"><div class="two">' +
    '<label class="fld"><span>مساحة الأرضية (م²)</span><input type="number" id="pc-floor" value="100" min="0"></label>' +
    '<label class="fld"><span>نسبة الهالك %</span><input type="number" id="pc-waste" value="10" min="0" max="30"></label></div><div class="two">' +
    '<label class="fld"><span>مقاس اللوح</span><select id="pc-tile" class="sel"><option value="1.44">60×60 (كرتونة 1.44 م²)</option><option value="1.92">80×80 (كرتونة 1.92 م²)</option><option value="1.28">40×40 (كرتونة 1.28 م²)</option><option value="1.5">60×120 (كرتونة 1.44-1.5 م²)</option></select></label>' +
    '<label class="fld"><span>تغطية الكرتونة (م²) - عدّلها من العبوة</span><input type="number" id="pc-box" value="1.44" min="0.1" step="any"></label></div>' +
    '<button type="button" class="btn primary big" id="pc-tgo">احسب السيراميك</button></div></div>' +
    '<div id="pc-result"></div>', 'tools');
}
function runPaintCalc() {
  const walls = num($('#pc-walls').value), ceil = num($('#pc-ceil').value);
  const coats = num($('#pc-coats').value, 2), cov = Math.max(1, num($('#pc-cov').value, 10));
  const bucket = num($('#pc-bucket').value, 4);
  const area = walls + ceil;
  const liters = area * coats / cov * 1.1; /* 10% waste */
  const buckets = Math.ceil(liters / bucket);
  $('#pc-result').innerHTML = '<div class="card welcome"><div class="stats">' +
    '<div class="stat"><small>المساحة الكلية</small><b>' + fmt(area) + ' م²</b><em>حوائط + أسقف</em></div>' +
    '<div class="stat"><small>اللترات المطلوبة</small><b>' + liters.toFixed(1) + ' لتر</b><em>' + coats + ' وجه + هالك 10%</em></div>' +
    '<div class="stat warn"><small>عدد العبوات</small><b>' + buckets + '</b><em>× ' + bucket + ' لتر</em></div></div>' +
    '<small>حساب استرشادي: التغطية الفعلية تختلف حسب المنتج ونعومة المحارة. مطابق لبطاقة المنتج قبل الشراء.</small></div>';
}
function runTileCalc() {
  const floor = num($('#pc-floor').value), waste = num($('#pc-waste').value, 10);
  const box = Math.max(0.1, num($('#pc-box').value, 1.44));
  const withWaste = floor * (1 + waste / 100);
  const boxes = Math.ceil(withWaste / box);
  $('#pc-result').innerHTML = '<div class="card welcome"><div class="stats">' +
    '<div class="stat"><small>الصافي</small><b>' + fmt(floor) + ' م²</b><em>قبل الهالك</em></div>' +
    '<div class="stat"><small>مع الهالك ' + waste + '%</small><b>' + withWaste.toFixed(1) + ' م²</b><em>للقص والكسر</em></div>' +
    '<div class="stat warn"><small>عدد الكراتين</small><b>' + boxes + '</b><em>كرتونة ' + box + ' م²</em></div></div>' +
    '<small>حساب استرشادي: زد نسبة الهالك للفرز المعقد أو التركيب القُطري. تحقق من تغطية الكرتونة على العبوة.</small></div>';
}

/* ---------- 5) electrical loads ---------- */
const LOAD_DEVICES = [
  ['تكييف 1.5 حصان', 1300], ['تكييف 2.25 حصان', 2000], ['تكييف 3 حصان', 2600],
  ['سخان كهرباء', 2000], ['سخان غاز (شعلة إلكترونية)', 40], ['غسالة ملابس', 500], ['غسالة أطباق', 1200],
  ['ثلاجة', 200], ['ديب فريزر', 250], ['ميكروويف', 1200], ['فرن كهربائي', 2000], ['غلاية كهربائية', 1500],
  ['مكواة', 1000], ['مكنسة كهربائية', 1600], ['سشوار', 1800], ['تليفزيون', 150],
  ['ريسيفر + راوتر', 50], ['كمبيوتر', 300], ['إضاءة شقة (LED كاملة)', 200], ['مروحة سقف', 75], ['شفاط', 150], ['موتور مياه 1 حصان', 750]
];
function cableFor(amps) {
  if (amps <= 16) return ['16 أمبير', '1.5 مم²'];
  if (amps <= 20) return ['20 أمبير', '2.5 مم²'];
  if (amps <= 25) return ['25 أمبير', '4 مم²'];
  if (amps <= 32) return ['32 أمبير', '6 مم²'];
  if (amps <= 40) return ['40 أمبير', '10 مم²'];
  if (amps <= 50) return ['50 أمبير', '16 مم²'];
  return ['63 أمبير', '25 مم²'];
}
function viewLoads() {
  const rows = LOAD_DEVICES.map((d, i) =>
    '<div class="crow"><span>' + esc(d[0]) + ' <small class="muted">(' + d[1] + ' واط)</small></span>' +
    '<input type="number" class="ld-qty" data-w="' + d[1] + '" min="0" max="20" value="0" placeholder="0" inputmode="numeric"></div>').join('');
  return shell(
    '<div class="page-h"><a class="btn ghost small" href="#/tools">' + icon('back', 'ic tiny') + ' الأدوات</a><h1>حاسبة الأحمال الكهربائية</h1></div>' +
    '<p class="muted">حدد عدد كل جهاز لمعرفة إجمالي الحمل وقاطع وسلك مناسبين <b>استرشاديًا</b>.</p>' +
    '<div class="card"><div class="card-h"><h3>الأجهزة</h3></div><div class="form">' + rows + '</div>' +
    '<button type="button" class="btn primary big" id="ld-go">احسب الحمل</button></div>' +
    '<div id="ld-result"></div>' +
    '<div class="card"><small class="muted">تنبيه مهم: هذه القيم استرشادية على جهد 220 فولت ولا تغني عن تصميم فني كهرباء مرخص. أحمال التكييفات والسخانات توزع على دوائر مستقلة.</small></div>', 'tools');
}
function runLoads() {
  let watts = 0, count = 0;
  document.querySelectorAll('.ld-qty').forEach(q => { const n = num(q.value); if (n > 0) { watts += n * num(q.dataset.w); count += n; } });
  if (!watts) { toast('أدخل عدد جهاز واحد على الأقل'); return; }
  const amps = watts / 220;
  const margin = amps * 1.25; /* 25% safety margin */
  const c = cableFor(margin);
  $('#ld-result').innerHTML = '<div class="card welcome"><div class="stats">' +
    '<div class="stat"><small>إجمالي الحمل</small><b>' + fmt(watts) + ' واط</b><em>' + count + ' جهاز</em></div>' +
    '<div class="stat"><small>التيار الكلي</small><b>' + amps.toFixed(1) + ' أمبير</b><em>على 220 فولت</em></div>' +
    '<div class="stat warn"><small>قاطع مقترح</small><b>' + c[0] + '</b><em>بهامش أمان 25%</em></div>' +
    '<div class="stat warn"><small>مقطع السلك</small><b>' + c[1] + '</b><em>نحاس استرشادي</em></div></div>' +
    '<small>افتراض عمل كل الأجهزة معًا، وهو نادر عمليًا. القاطع الرئيسي وتوزيع الدوائر قرار فني الكهرباء.</small></div>';
}

/* ---------- 13) duration estimate by area ---------- */
const DUR_RATES = [
  ['المعاينة والاتفاق', 0, 2, 'ثابتة'],
  ['التأسيسات (سباكة وكهرباء)', 12, 0, 'م²/يوم'],
  ['المحارة', 35, 0, 'م² حوائط/يوم (≈2.5× الأرضية)'],
  ['الأرضيات والسيراميك', 18, 0, 'م²/يوم'],
  ['النجارة والألوميتال', 0, 7, 'ثابتة تقريبًا'],
  ['الدهانات', 55, 0, 'م² حوائط/يوم (≈2.5× الأرضية)'],
  ['التشطيبات النهائية والمعاينة', 0, 4, 'ثابتة']
];
function viewDuration() {
  return shell(
    '<div class="page-h"><a class="btn ghost small" href="#/tools">' + icon('back', 'ic tiny') + ' الأدوات</a><h1>تقدير مدة التشطيب</h1></div>' +
    '<p class="muted">مدة تقريبية لكل مرحلة حسب مساحة الوحدة وطاقم عمل نموذجي.</p>' +
    '<div class="card"><div class="form"><div class="two">' +
    '<label class="fld"><span>مساحة الوحدة (م²)</span><input type="number" id="du-area" value="120" min="10"></label>' +
    '<label class="fld"><span>حجم الطاقم</span><select id="du-crew" class="sel"><option value="1">عادي (صنايعي + مساعد)</option><option value="1.4">مضاعف (طاقمان)</option><option value="0.7">صغير / عمل متقطع</option></select></label></div>' +
    '<button type="button" class="btn primary big" id="du-go">قدّر المدة</button></div></div>' +
    '<div id="du-result"></div>', 'tools');
}
function runDuration() {
  const area = Math.max(10, num($('#du-area').value, 120));
  const crew = num($('#du-crew').value, 1);
  let total = 0;
  const rows = DUR_RATES.map(r => {
    let days = r[1] ? Math.ceil((r[2] ? area : (r[0].includes('محارة') || r[0].includes('دهانات') ? area * 2.5 : area)) / r[1] / crew) : Math.ceil(r[2] / Math.sqrt(crew));
    if (r[1]) days = Math.ceil((r[0].includes('محارة') || r[0].includes('دهانات') ? area * 2.5 : area) / r[1] / crew);
    else days = Math.ceil(r[2] / Math.sqrt(crew));
    total += days;
    return '<div class="mrow"><span>' + esc(r[0]) + ' <small class="muted">' + esc(r[3]) + '</small></span><b>' + days + ' يوم</b></div>';
  }).join('');
  $('#du-result').innerHTML = '<div class="card welcome"><div class="card-h"><h3>المدة التقديرية</h3></div>' + rows +
    '<div class="stats" style="margin-top:10px"><div class="stat warn"><small>الإجمالي</small><b>' + total + ' يوم عمل</b><em>≈ ' + (total / 26).toFixed(1) + ' شهر تقريبًا</em></div></div>' +
    '<small>تقدير استرشادي بافتراض عمل متواصل وتوريد خامات في موعدها. التأخيرات المعتادة (توريد، قرارات تغيير، أعطال) قد تضيف 20-40%.</small></div>';
}

/* ---------- 29) did you forget? ---------- */
const FORGET = [
  ['التأسيسات', ['نقاط كهرباء خلف التليفزيون والراوتر', 'مخرج سخان ومبرد في الحمام', 'تمديدة بوتاجاز بلت-إن', 'مكان عداد الكهرباء وعلب التوزيع', 'خرطوم صرف غسالة الأطباق', 'نقطة إنترنت/تليفون', 'تأسيس دش مخفي أو عادي', 'مجرى تكييف كونسيلد إن وجد']],
  ['المحارة', ['كرانيش السقف قبل المحارة أم بعدها', 'معالجة الشروخ القديمة', 'ميول أرضيات الحمام والمطبخ', 'بوكس الستائر', 'أماكن الشفاطات وسمك السيراميك']],
  ['الأرضيات', ['فرز السيراميك (اتجاه/باركيه/قُطري)', 'عتب الأبواب وعتبة الحمام', 'وزرات مطابقة أو بديلة', 'فواصل تمدد للباركيه أو SPC', 'بلاطات سلم ومدخل إن وجدت']],
  ['النجارة والألوميتال', ['مقاسات الشبابيك بعد المحارة وليس قبلها', 'أماكن مفصلات أبواب الغرف (يمين/شمال)', 'خزائن المطبخ: مقاس البوتاجاز والحوض', 'سلّم للأسقف المعلقة إن وجدت', 'شيش حصيرة أو شبابيك عادية']],
  ['الدهانات', ['كود اللون النهائي معتمد من عينة على الحائط', 'معجون وسيلر قبل الوجه الأول', 'حماية الأرضيات والمفاتيح بالمشمع', 'كمية إضافية 10% للمسات مستقبلًا', 'تهوية جيدة أثناء الدهان']],
  ['التشطيبات النهائية', ['مفاتيح وبرايز بأماكنها الصحيحة', 'سليكون حول الأحواض والبانيو', 'اكسسوارات الحمام (فواطة، مرآة، علاقات)', 'لمبات كشافات خارجية', 'تنظيف عميق قبل التسليم', 'تجربة كل نقطة مياه وكهرباء']]
];
const FORGET_KEY = 'nf-forget-v1';
function forgetGet() { try { return JSON.parse(localStorage.getItem(FORGET_KEY)) || {}; } catch (e) { return {}; } }
function viewForget() {
  const st = forgetGet();
  const secs = FORGET.map((ph, pi) => {
    const items = ph[1].map((it, ii) => {
      const k = pi + '-' + ii;
      return '<label class="crow"><input type="checkbox" data-fg="' + k + '"' + (st[k] ? ' checked' : '') + '><span>' + esc(it) + '</span></label>';
    }).join('');
    const done = ph[1].filter((it, ii) => st[pi + '-' + ii]).length;
    return '<div class="card"><div class="card-h"><h3>' + esc(ph[0]) + '</h3><small class="muted">' + done + '/' + ph[1].length + '</small></div><div class="form">' + items + '</div></div>';
  }).join('');
  return shell(
    '<div class="page-h"><a class="btn ghost small" href="#/tools">' + icon('back', 'ic tiny') + ' الأدوات</a><h1>هل نسيت شيئًا؟</h1></div>' +
    '<p class="muted">أكثر البنود نسيانًا في كل مرحلة. علّم ما جهزته - تُحفظ على جهازك.</p>' + secs, 'tools');
}

/* ---------- router hook ---------- */
function route14(h) {
  const app = $('#app');
  if (h === 'paintcalc') { app.innerHTML = viewPaintCalc(); return true; }
  if (h === 'loads') { app.innerHTML = viewLoads(); return true; }
  if (h === 'duration') { app.innerHTML = viewDuration(); return true; }
  if (h === 'forget') { app.innerHTML = viewForget(); return true; }
  return false;
}

/* ---------- actions ---------- */
document.addEventListener('click', e => {
  if (e.target && e.target.id === 'pc-go') runPaintCalc();
  else if (e.target && e.target.id === 'pc-tgo') runTileCalc();
  else if (e.target && e.target.id === 'ld-go') runLoads();
  else if (e.target && e.target.id === 'du-go') runDuration();
});
document.addEventListener('change', e => {
  if (e.target && e.target.id === 'pc-tile') { $('#pc-box').value = e.target.value; return; }
  if (e.target && e.target.dataset && e.target.dataset.fg !== undefined) {
    const st = forgetGet();
    if (e.target.checked) st[e.target.dataset.fg] = 1; else delete st[e.target.dataset.fg];
    try { localStorage.setItem(FORGET_KEY, JSON.stringify(st)); } catch (err) {}
    $('#app').innerHTML = viewForget();
  }
});
