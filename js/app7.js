/* Nilo Finishes - part 7 (v1.9.0): calculators & design - electrical/plumbing
   calculators, AC & lighting, camera measuring (reference-calibrated), tile
   layout patterns, color mood board with real Jotun codes, turnkey
   cost-per-meter by governorate. Everything runs on the device. */
'use strict';

Object.assign(IC, {
  grid: '<rect x="4" y="4" width="16" height="16" rx="1"/><path d="M4 12h16M12 4v16"/>',
  ruler: '<rect x="2" y="9" width="20" height="6" rx="1"/><path d="M6 9v3M10 9v3M14 9v3M18 9v3"/>',
  swatch: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/><path d="M13 4h7v7zM4 13h7v7z"/>',
  ac: '<rect x="3" y="5" width="18" height="8" rx="2"/><path d="M7 17c1-1.5 3-1.5 4 0s3 1.5 4 0 3-1.5 4 0"/>'
});

/* ---------- 18. electrical & plumbing calculators ---------- */
function viewElecPlumb() {
  return pg('حاسبات الكهرباء والسباكة',
    '<p class="muted">أعداد النقاط والأطوال التقديرية لشقتك. النقطة هي مفتاح أو بريزة أو خرطوم إنارة؛ التكييف والسخان الكهربائي نقاط ثقيلة بسلك أسمك.</p>' +
    acc('ep-elec', 'الكهرباء',
      '<div class="three"><label class="fld"><span>المساحة (م²)</span><input id="ep-area" type="number" min="0" inputmode="decimal" value="120"></label>' +
      '<label class="fld"><span>غرف النوم</span><input id="ep-bed" type="number" min="0" inputmode="numeric" value="3"></label>' +
      '<label class="fld"><span>الريسبشن</span><input id="ep-rec" type="number" min="0" inputmode="numeric" value="1"></label></div>' +
      '<div class="three"><label class="fld"><span>المطابخ</span><input id="ep-kit" type="number" min="0" inputmode="numeric" value="1"></label>' +
      '<label class="fld"><span>الحمامات</span><input id="ep-bath" type="number" min="0" inputmode="numeric" value="2"></label>' +
      '<label class="fld"><span>التكييفات</span><input id="ep-ac" type="number" min="0" inputmode="numeric" value="2"></label></div>' +
      '<label class="chk"><input type="checkbox" id="ep-heater" checked><span>سخان كهرباء (نقطة ثقيلة إضافية)</span></label>' +
      '<div style="margin-top:8px"><button type="button" class="btn primary" data-q7="epcalc">احسب الكهرباء</button></div>' +
      '<div id="ep-res" style="margin-top:10px"></div>', true) +
    acc('ep-plumb', 'السباكة',
      '<div class="three"><label class="fld"><span>الحمامات</span><input id="pp-bath" type="number" min="0" inputmode="numeric" value="2"></label>' +
      '<label class="fld"><span>المطابخ</span><input id="pp-kit" type="number" min="0" inputmode="numeric" value="1"></label>' +
      '<label class="fld"><span>غسالة أطباق؟</span><input id="pp-dw" type="number" min="0" max="1" inputmode="numeric" value="0"></label></div>' +
      '<div style="margin-top:8px"><button type="button" class="btn primary" data-q7="ppcalc">احسب السباكة</button></div>' +
      '<div id="pp-res" style="margin-top:10px"></div>' +
      '<small class="note">الأطوال تقديرية لتقريب الكميات قبل المعاينة؛ المقاول يحسب النهائي على الطبيعة.</small>', true));
}
function epCalc() {
  const v = id => num(($('#' + id) || {}).value);
  const area = v('ep-area');
  /* BUG-002: the area is the main driver - a 100 m² flat needs about 70-90 points, as the
     note on this screen says - and rooms and wet areas refine the count. */
  const normal = Math.max(0, Math.round(area * 0.6 + v('ep-bed') * 4 + v('ep-rec') * 5 + v('ep-kit') * 5 + v('ep-bath') * 4));
  const heavy = v('ep-ac') + ($('#ep-heater').checked ? 1 : 0);
  const breakers = Math.max(4, Math.ceil(normal / 8) + heavy);
  const main = area < 100 ? 40 : area < 160 ? 50 : area < 220 ? 63 : 80;
  const wireN = Math.round(normal * 12), wireH = Math.round(heavy * 15);
  const iN = itemOf('elec-point-normal'), iH = itemOf('elec-point-heavy');
  const rows = [
    ['نقاط عادية (إنارة وبرايز ومفاتيح)', normal + ' نقطة'],
    ['نقاط ثقيلة (تكييف وسخان)', heavy + ' نقطة'],
    ['قواطع فرعية في اللوحة', breakers + ' قاطع تقريبًا'],
    ['القاطع الرئيسي المقترح', main + ' أمبير'],
    ['سلك 1.5-2.5مم للنقاط العادية', wireN + ' متر تقريبًا'],
    ['سلك 4مم للنقاط الثقيلة', wireH + ' متر تقريبًا']
  ];
  let cost = '';
  if (iN) cost += '<div class="kv"><span>مصنعية النقاط العادية (' + esc(iN.date) + ')</span><b>' + range(normal * iN.min, normal * iN.max) + '</b></div>';
  if (iH) cost += '<div class="kv"><span>مصنعية النقاط الثقيلة</span><b>' + range(heavy * iH.min, heavy * iH.max) + '</b></div>';
  if (iN && iH) cost += '<div class="kv big"><span>إجمالي المصنعية التقديرية</span><b>' + range(normal * iN.min + heavy * iH.min, normal * iN.max + heavy * iH.max) + '</b></div>';
  $('#ep-res').innerHTML = '<div class="card welcome">' +
    rows.map(r => '<div class="kv"><span>' + r[0] + '</span><b>' + r[1] + '</b></div>').join('') + cost +
    '<small class="note">المصنعية من دليل المصنعيات المنشور، بدون خامات (أسلاك وخراطيم ولوحات). شقة 100م² تحتاج عادة 70-90 نقطة.</small></div>';
}
function ppCalc() {
  const v = id => num(($('#' + id) || {}).value);
  const b = v('pp-bath'), k = v('pp-kit'), dw = v('pp-dw');
  const feed = b * 5 + k * 3 + dw, drain = b * 4 + k * 2 + dw;
  $('#pp-res').innerHTML = '<div class="card welcome">' +
    '<div class="kv"><span>نقاط التغذية (خلاطات ومحابس)</span><b>' + feed + ' نقطة</b></div>' +
    '<div class="kv"><span>نقاط الصرف</span><b>' + drain + ' نقطة</b></div>' +
    '<div class="kv"><span>مواسير تغذية (BR أو بورتكس)</span><b>' + Math.round(feed * 6) + ' متر تقريبًا</b></div>' +
    '<div class="kv"><span>مواسير صرف PVC</span><b>' + Math.round(drain * 4) + ' متر تقريبًا</b></div>' +
    '<div class="kv"><span>عزل أسمنتي للحمامات</span><b>' + (b * 5) + ' م² (أرضية + 30 سم حوائط)</b></div>' +
    '<small class="note">أطقم الأدوات الصحية والعزل بأسعارها من <a href="#/library">المكتبة</a>. العزل يُختبر بالتملئة 48 ساعة قبل الأرضيات.</small></div>';
}

/* ---------- 25. AC & lighting calculators ---------- */
function viewAcLight() {
  return pg('حاسبة التكييف والإضاءة',
    acc('al-ac', 'قدرة التكييف المناسبة',
      '<div class="three"><label class="fld"><span>الطول (م)</span><input id="ac-l" type="number" min="0" inputmode="decimal" value="5"></label>' +
      '<label class="fld"><span>العرض (م)</span><input id="ac-w" type="number" min="0" inputmode="decimal" value="4"></label>' +
      '<label class="fld"><span>الارتفاع (م)</span><input id="ac-h" type="number" min="0" inputmode="decimal" value="3"></label></div>' +
      '<div class="row wrap"><label class="chk"><input type="checkbox" id="ac-top"><span>طابق أخير</span></label>' +
      '<label class="chk"><input type="checkbox" id="ac-sun"><span>شبابيك كبيرة أو واجهة غربية</span></label>' +
      '<label class="chk"><input type="checkbox" id="ac-kit"><span>مطبخ مفتوح</span></label></div>' +
      '<div style="margin-top:8px"><button type="button" class="btn primary" data-q7="accalc">احسب القدرة</button></div>' +
      '<div id="ac-res" style="margin-top:10px"></div>', true) +
    acc('al-light', 'الإضاءة',
      '<div class="two"><label class="fld"><span>نوع الغرفة</span><select id="lt-type" class="sel">' +
      '<option value="300">معيشة / ريسبشن (300 لومن/م²)</option><option value="200">نوم (200)</option><option value="400">مطبخ (400)</option><option value="250">حمام (250)</option><option value="500">مكتب وقراءة (500)</option><option value="150">ممر وطرقة (150)</option></select></label>' +
      '<label class="fld"><span>المساحة (م²)</span><input id="lt-area" type="number" min="0" inputmode="decimal" value="16"></label></div>' +
      '<div style="margin-top:8px"><button type="button" class="btn primary" data-q7="ltcalc">احسب الإضاءة</button></div>' +
      '<div id="lt-res" style="margin-top:10px"></div>', true));
}
function acCalc() {
  const v = id => num(($('#' + id) || {}).value);
  const area = v('ac-l') * v('ac-w');
  let btu = area * 650 * (v('ac-h') / 3);
  if ($('#ac-top').checked) btu *= 1.2;
  if ($('#ac-sun').checked) btu *= 1.15;
  if ($('#ac-kit').checked) btu += 4000;
  btu = Math.round(btu / 100) * 100;
  const sizes = [[12000, '1.5 حصان'], [18000, '2.25 حصان'], [24000, '3 حصان'], [30000, '4 حصان'], [36000, '5 حصان']];
  let rec = sizes[sizes.length - 1];
  for (const s of sizes) if (btu <= s[0]) { rec = s; break; }
  const kw = rec[0] / 12000 * 1.3;
  const kwh = Math.round(kw * 8 * 30);
  $('#ac-res').innerHTML = '<div class="card welcome">' +
    '<div class="kv"><span>المساحة</span><b>' + area.toFixed(1) + ' م²</b></div>' +
    '<div class="kv"><span>الحمول الحراري التقديري</span><b>' + fmt(btu) + ' BTU</b></div>' +
    '<div class="kv big"><span>القدرة المقترحة</span><b class="gold-t">' + rec[1] + '</b></div>' +
    '<div class="kv"><span>استهلاك شهري تقديري (8 س/يوم)</span><b>' + kwh + ' ك.و.س ≈ ' + money(kwh * 2) + '</b></div>' +
    '<small class="note">القاعدة 650 BTU لكل م² بارتفاع 3م مع معاملات الأخير والواجهة والمطبخ. التكييف يحتاج نقطة كهرباء ثقيلة 4مم. قارن أسعار التكييفات في <a href="#/appliances">الأجهزة والفاتورة</a>.</small></div>';
}
function ltCalc() {
  const per = num(($('#lt-type') || {}).value), area = num(($('#lt-area') || {}).value);
  const lum = per * area, spots = Math.max(1, Math.ceil(lum / 550));
  const i = itemOf('light-spot');
  $('#lt-res').innerHTML = '<div class="card welcome">' +
    '<div class="kv"><span>الإضاءة المطلوبة</span><b>' + fmt(lum) + ' لومن</b></div>' +
    '<div class="kv big"><span>عدد السبوتات (LED 7و ≈ 550 لومن)</span><b class="gold-t">' + spots + '</b></div>' +
    '<div class="kv"><span>القدرة الكلية</span><b>' + (spots * 7) + ' واط</b></div>' +
    (i ? '<div class="kv"><span>تكلفة السبوتات (' + esc(i.date) + ')</span><b>' + range(spots * i.min, spots * i.max) + '</b></div>' : '') +
    '<small class="note">وزّع السبوتات على شبكة متساوية وأبعدها 50-60 سم عن الحوائط. الإضاءة المخفية في الجبس بورد تُحسب مترًا طوليًا.</small></div>';
}

/* ---------- 19. camera measuring (reference-calibrated) ---------- */
let cm = null;
function viewCamMeasure() {
  return pg('القياس بالكاميرا',
    '<p class="muted">صوّر الحائط أو الأرضية، حدّد شيئًا تعرف مقاسه (باب 90 سم، بلاطة 60 سم، ورقة A4)، ثم قِس أي بعد على الصورة بنفس المقياس. كل شيء على جهازك.</p>' +
    '<div class="card"><input type="file" id="cm-file" accept="image/*" capture="environment" class="input"></div>' +
    '<div class="card" id="cm-card" hidden>' +
    '<div class="p2-bar"><select id="cm-ref" class="input"><option value="90">مرجع: باب 90 سم</option><option value="60">مرجع: بلاطة 60 سم</option><option value="80">مرجع: بلاطة 80 سم</option><option value="29.7">مرجع: ورقة A4 (29.7 سم)</option><option value="custom">مرجع بمقاس أدخله</option></select>' +
    '<input id="cm-refv" class="input" type="number" min="1" inputmode="decimal" value="90" style="max-width:110px" hidden>' +
    '<button class="btn ghost sm" data-q7="cmmode:ref">١) حدّد المرجع</button>' +
    '<button class="btn primary sm" data-q7="cmmode:meas">٢) قِس</button>' +
    '<button class="btn ghost sm" data-q7="cmundo">تراجع</button></div>' +
    '<div class="p2-wrap"><canvas id="cm-cv" style="touch-action:none"></canvas></div>' +
    '<div id="cm-list" style="margin-top:10px"></div></div>');
}
function cmInit() {
  cm = { img: null, refLine: null, refCm: 90, lines: [], mode: 'ref', scale: 1 };
}
function cmLoad(file) {
  if (!file) return;
  const url = URL.createObjectURL(file), img = new Image();
  img.onload = () => {
    $('#cm-card').hidden = false;
    const cv = $('#cm-cv'), wrap = cv.parentElement;
    const W = Math.min(wrap.clientWidth, 1000), sc = W / img.naturalWidth, H = Math.round(img.naturalHeight * sc);
    const dpr = window.devicePixelRatio || 1;
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    const ctx = cv.getContext('2d'); ctx.scale(dpr, dpr);
    cm.img = img; cm.W = W; cm.H = H; cm.lines = []; cm.refLine = null;
    URL.revokeObjectURL(url);
    cmDraw();
    cmBind();
  };
  img.onerror = () => toast('تعذّر فتح الصورة');
  img.src = url;
}
function cmDraw() {
  const cv = $('#cm-cv'); if (!cv || !cm.img) return;
  const ctx = cv.getContext('2d');
  ctx.drawImage(cm.img, 0, 0, cm.W, cm.H);
  const line = (a, b, col, lbl) => {
    ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    ctx.fillStyle = col; ctx.font = 'bold 13px "Noto Sans Arabic", sans-serif'; ctx.textAlign = 'center';
    if (lbl) ctx.fillText(lbl, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 6);
  };
  if (cm.refLine) line(cm.refLine[0], cm.refLine[1], '#e74c3c', 'المرجع ' + cm.refCm + ' سم');
  cm.lines.forEach(l => line(l[0], l[1], '#C9A24B', cmLabel(l)));
}
function cmLabel(l) {
  if (!cm.refLine) return '...';
  const refPx = Math.hypot(cm.refLine[1][0] - cm.refLine[0][0], cm.refLine[1][1] - cm.refLine[0][1]);
  const px = Math.hypot(l[1][0] - l[0][0], l[1][1] - l[0][1]);
  return (px * cm.refCm / refPx).toFixed(1) + ' سم';
}
function cmList() {
  const el = $('#cm-list'); if (!el) return;
  el.innerHTML = cm.lines.length ?
    '<div class="card">' + cm.lines.map((l, ix) => '<div class="kv"><span>قياس ' + (ix + 1) + '</span><b>' + cmLabel(l) + '</b></div>').join('') + '</div>' : '';
}
function cmBind() {
  const cv = $('#cm-cv');
  let start = null;
  const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.onpointerdown = e => { start = pos(e); cv.setPointerCapture(e.pointerId); };
  cv.onpointerup = e => {
    if (!start) return;
    const end = pos(e);
    if (Math.hypot(end[0] - start[0], end[1] - start[1]) > 8) {
      if (cm.mode === 'ref') { cm.refLine = [start, end]; toast('سُجل المرجع - الآن قِس'); }
      else cm.lines.push([start, end]);
    }
    start = null; cmDraw(); cmList();
  };
}

/* ---------- 26. tile pattern layout ---------- */
const TILE_SIZES = [['60×60', 60, 60], ['80×80', 80, 80], ['60×120', 60, 120], ['40×40', 40, 40], ['20×120 (باركيه)', 20, 120]];
const TILE_PATTERNS = [['straight', 'مستقيم (شبكة)', 7], ['diag', 'قطري 45°', 15], ['offset', 'نصف فاصلة (طوبة)', 10], ['herring', 'متعرج فرنسي (باركيه)', 18]];
function viewTiles() {
  return pg('شكل تركيب الأرضيات',
    '<p class="muted">شاهد توزيع البلاط في غرفتك قبل الشراء: البلاط الكامل والمقصوص ونسبة الهادر حسب شكل التركيب.</p>' +
    '<div class="card"><div class="three">' +
    '<label class="fld"><span>طول الغرفة (م)</span><input id="tl-l" type="number" min="0" inputmode="decimal" value="4"></label>' +
    '<label class="fld"><span>العرض (م)</span><input id="tl-w" type="number" min="0" inputmode="decimal" value="3.5"></label>' +
    '<label class="fld"><span>فاصلة الترويبة (مم)</span><input id="tl-gap" type="number" min="0" max="10" inputmode="numeric" value="2"></label></div>' +
    '<div class="two"><label class="fld"><span>مقاس البلاطة (سم)</span><select id="tl-size" class="sel">' + TILE_SIZES.map((s, i) => '<option value="' + i + '">' + s[0] + '</option>').join('') + '</select></label>' +
    '<label class="fld"><span>شكل التركيب</span><select id="tl-pat" class="sel">' + TILE_PATTERNS.map((p, i) => '<option value="' + i + '">' + p[1] + '</option>').join('') + '</select></label></div>' +
    '<button type="button" class="btn primary" data-q7="tlgo">اعرض التوزيع</button></div>' +
    '<div class="card" id="tl-card" hidden><div class="p2-wrap"><canvas id="tl-cv"></canvas></div><div id="tl-res" style="margin-top:10px"></div></div>');
}
function tlGo() {
  const L = num($('#tl-l').value, 4) * 100, W = num($('#tl-w').value, 3.5) * 100; // cm
  const gap = num($('#tl-gap').value, 2) / 10; // cm
  const sz = TILE_SIZES[+$('#tl-size').value], pat = TILE_PATTERNS[+$('#tl-pat').value];
  const tw = sz[1], th = sz[2];
  const cv = $('#tl-cv'), wrap = cv.parentElement;
  const Wpx = Math.min(wrap.clientWidth, 1000);
  const sc = Wpx / W, Hpx = Math.round(L * sc);
  const dpr = window.devicePixelRatio || 1;
  cv.width = Wpx * dpr; cv.height = Hpx * dpr; cv.style.width = Wpx + 'px'; cv.style.height = Hpx + 'px';
  const ctx = cv.getContext('2d'); ctx.scale(dpr, dpr);
  ctx.fillStyle = '#0B1220'; ctx.fillRect(0, 0, Wpx, Hpx);
  let full = 0, cut = 0;
  const stepX = tw + gap, stepY = th + gap;
  const tile = (x, y, w, h, isCut, rot) => {
    ctx.save();
    if (rot) { ctx.translate(x * sc, y * sc); ctx.rotate(-Math.PI / 4); x = 0; y = 0; }
    else { x *= sc; y *= sc; }
    ctx.fillStyle = isCut ? '#3d4a6b' : '#C9A24B';
    ctx.fillRect(x, y, w * sc, h * sc);
    ctx.strokeStyle = '#0B1220'; ctx.lineWidth = 1; ctx.strokeRect(x, y, w * sc, h * sc);
    ctx.restore();
  };
  if (pat[0] === 'herring') {
    // simple 90° herringbone approximation: alternating orientation planks
    for (let r = 0, y = 0; y < L; r++, y += tw + gap) {
      for (let x = 0; x < W; x += th + gap) {
        const rot = (r + Math.floor(x / (th + gap))) % 2 === 0;
        const w = rot ? th : tw, h = rot ? tw : th;
        const isCut = x + w > W || y + h > L;
        if (isCut) cut++; else full++;
        tile(x, y, Math.min(w, W - x), Math.min(h, L - y), isCut, false);
      }
    }
  } else {
    for (let y = 0; y < L; y += stepY) {
      const rowIx = Math.round(y / stepY);
      const off = pat[0] === 'offset' && rowIx % 2 ? -stepX / 2 : 0;
      for (let x = off; x < W; x += stepX) {
        const cw = Math.min(tw, W - x), ch = Math.min(th, L - y);
        const isCut = x < 0 || cw < tw || ch < th;
        if (isCut) cut++; else full++;
        if (pat[0] === 'diag') {
          const cxm = (x + tw / 2) * sc, cym = (y + th / 2) * sc;
          ctx.save(); ctx.translate(cxm, cym); ctx.rotate(Math.PI / 4);
          ctx.fillStyle = isCut ? '#3d4a6b' : '#C9A24B';
          const s = tw * sc / Math.SQRT2 * 0.92;
          ctx.fillRect(-s / 2, -s / 2, s, s);
          ctx.strokeStyle = '#0B1220'; ctx.strokeRect(-s / 2, -s / 2, s, s);
          ctx.restore();
        } else tile(Math.max(0, x), y, cw, ch, isCut, false);
      }
    }
  }
  const area = L * W / 10000;
  const waste = pat[2];
  const buy = area * (1 + waste / 100);
  $('#tl-card').hidden = false;
  $('#tl-res').innerHTML =
    '<div class="kv"><span>المساحة</span><b>' + area.toFixed(2) + ' م²</b></div>' +
    '<div class="kv"><span>بلاط كامل / مقصوص</span><b>' + full + ' / ' + cut + ' بلاطة</b></div>' +
    '<div class="kv big"><span>اشتري بهادر ' + waste + '% (' + pat[1] + ')</span><b class="gold-t">' + buy.toFixed(2) + ' م²</b></div>' +
    '<small class="note">الذهبي بلاط كامل والأزرق مقصوص. ابدأ التركيب من منتصف الغرفة لتوزيع القص على الجانبين بالتساوي.</small>';
}

/* ---------- 27. mood board with real Jotun codes ---------- */
/* Codes verified on jotun.com/eg on 2026-12-03. Swatch hexes are screen
   approximations - always confirm on the physical colour card. */
const MOODS = [
  { id: 'calm', name: 'هادئ مودرن', note: 'رمادي متزن مع أزرق عميق للإبراز. يناسب الريسبشن والمكاتب.',
    colors: [
      ['حوائط أساسية', '#b9b3aa', 'جوتن 1142 Concrete'],
      ['حائط إبراز', '#2e4a68', 'جوتن 5549 Underwater Blue'],
      ['سقف وفتحات', '#f4f0e8', 'جوتن 10003 White Tea'],
      ['دفء متبادل', '#c9b795', 'جوتن 12076 Modern Beige']] },
  { id: 'earthy', name: 'دفء ترابي', note: 'بيج ذهبي مع لمسة أخضر يشبه بيوت الصعيد الحديثة. يناسب غرف النوم.',
    colors: [
      ['حوائط أساسية', '#d9c9a8', 'جوتن 1832 Milky Way'],
      ['حائط إبراز', '#5d7a5e', 'جوتن 6315 Jade'],
      ['سقف وفتحات', '#efe6d5', 'جوتن 12075 Soothing Beige'],
      ['إكسسوار دافئ', '#c9a24b', 'جوتن 11202 Mild Ochre']] },
  { id: 'coastal', name: 'ساحلي منعش', note: 'أزرق فاتح وفيروزي لشقق المصايف والمساحات الصغيرة.',
    colors: [
      ['حوائط أساسية', '#aec6d8', 'جوتن 4959 Cotton Blue'],
      ['حائط إبراز', '#3d8a8a', 'جوتن 6396 Marine Turquoise'],
      ['سقف وفتحات', '#f4f0e8', 'جوتن 10003 White Tea'],
      ['إكسسوار', '#d8c3c0', 'جوتن 1108 Lotus']] },
  { id: 'luxe', name: 'فاخر دافئ', note: 'بيج عميق مع نحاسي لشقق الاستقبال الفاخرة.',
    colors: [
      ['حوائط أساسية', '#c9b795', 'جوتن 12076 Modern Beige'],
      ['حائط إبراز', '#8a5a4a', 'جوتن 2573 Rosetta Stone'],
      ['سقف وفتحات', '#e8ddc8', 'جوتن 1140 Sand'],
      ['إكسسوار نحاسي', '#d4a24e', 'جوتن 11218 Balmy Yellow']] }
];
function viewMoodBoard() {
  const boards = MOODS.map(m =>
    acc('mood-' + m.id, m.name,
      '<p class="muted">' + esc(m.note) + '</p>' +
      '<div class="mood-row">' + m.colors.map(c =>
        '<div class="mood-sw"><i style="background:' + c[1] + '"></i><b>' + esc(c[0]) + '</b><small>' + esc(c[2]) + '</small></div>').join('') + '</div>' +
      '<div class="row wrap" style="margin-top:8px"><button type="button" class="btn ghost small" data-q7="moodcopy:' + m.id + '">نسخ الأكواد</button></div>',
      m.id === 'calm', '')).join('');
  return pg('لوحات الألوان (مود بورد)',
    '<p class="muted">أربع لوحات جاهزة بأكواد جوتن الحقيقية من كتالوج مصر. درجة اللون على الشاشة تقريبية - قرارك النهائي من كارت اللون أو عينة على الحائط. الدهانات نفسها وأسعارها في <a href="#/library">المكتبة</a>.</p>' +
    boards);
}

/* ---------- 11. turnkey cost per meter by governorate ---------- */
function viewGovCost() {
  const rows = GOVS.map((g, ix) =>
    '<tr><td>' + esc(g.name) + '</td><td class="num">' + range(g.superLux[0], g.superLux[1]) + '</td><td class="num">' + range(g.luxury[0], g.luxury[1]) + '</td>' +
    '<td class="num" id="gc-tot-' + ix + '"></td></tr>').join('');
  return pg('تكلفة المتر بالمحافظة',
    '<div class="card"><div class="three">' +
    '<label class="fld"><span>المدينة</span><select id="gc-gov" class="sel">' + GOVS.map((g, ix) => '<option value="' + ix + '">' + esc(g.name) + '</option>').join('') + '</select></label>' +
    '<label class="fld"><span>المستوى</span><select id="gc-lvl" class="sel"><option value="superLux">سوبر لوكس</option><option value="luxury">فاخر</option></select></label>' +
    '<label class="fld"><span>المساحة (م²)</span><input id="gc-area" type="number" min="0" inputmode="decimal" value="120"></label></div>' +
    '<button type="button" class="btn primary" data-q7="gcgo">احسب الإجمالي</button></div>' +
    '<div id="gc-res" style="margin-top:10px"></div>' +
    '<div class="card"><div class="card-h"><h3>مقارنة المدن (للمتر المربع)</h3></div>' +
    '<div class="table-wrap" style="border:0"><table class="tbl"><thead><tr><th>المدينة</th><th class="num">سوبر لوكس</th><th class="num">فاخر</th><th class="num">إجمالي مساحتك</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
    '<small>' + esc(GOV_NOTE) + '</small></div>');
}
function gcGo() {
  const g = GOVS[+$('#gc-gov').value], lvl = $('#gc-lvl').value, area = num($('#gc-area').value, 120);
  const r = g[lvl];
  const lo = r[0] * area, hi = r[1] * area;
  const split = [['التأسيسات (سباكة وكهرباء)', 30], ['المحارة والعزل', 10], ['الأرضيات والحوائط', 25], ['النجارة والألوميتال', 10], ['الدهانات', 15], ['التشطيبات الأخيرة', 10]];
  GOVS.forEach((g2, ix) => {
    const el = $('#gc-tot-' + ix);
    if (el) el.textContent = g2 === g ? '—' : range(g2[lvl][0] * area, g2[lvl][1] * area);
  });
  $('#gc-res').innerHTML = '<div class="card welcome">' +
    '<div class="kv"><span>سعر المتر (' + (lvl === 'luxury' ? 'فاخر' : 'سوبر لوكس') + ')</span><b>' + range(r[0], r[1]) + '</b></div>' +
    '<div class="kv big"><span>إجمالي ' + area + ' م² في ' + esc(g.name) + '</span><b class="gold-t">' + range(lo, hi) + '</b></div>' +
    '<p class="muted" style="margin:8px 0 4px">توزيع استرشادي على المراحل:</p>' +
    split.map(s => '<div class="kv"><span>' + s[0] + '</span><b>' + range(lo * s[1] / 100, hi * s[1] / 100) + '</b></div>').join('') +
    '<small class="note">تشطيب كامل على المفتاح (خامات + مصنعية + إشراف) من مصادر منشورة يناير 2026. السعر النهائي بعد المعاينة والمواصفات.</small></div>';
}

/* ---------- router hook ---------- */
function route7(h) {
  const app = $('#app');
  if (h === 'elecplumb') { app.innerHTML = viewElecPlumb(); return true; }
  if (h === 'aclight') { app.innerHTML = viewAcLight(); return true; }
  if (h === 'cammeasure') { cmInit(); app.innerHTML = viewCamMeasure(); return true; }
  if (h === 'tiles') { app.innerHTML = viewTiles(); return true; }
  if (h === 'moodboard') { app.innerHTML = viewMoodBoard(); return true; }
  if (h === 'govcost') { app.innerHTML = viewGovCost(); return true; }
  return false;
}

/* ---------- actions ---------- */
document.addEventListener('click', e => {
  const n = e.target.closest && e.target.closest('[data-q7]');
  if (!n) return;
  const parts = n.dataset.q7.split(':'), act = parts[0];
  if (act === 'epcalc') epCalc();
  else if (act === 'ppcalc') ppCalc();
  else if (act === 'accalc') acCalc();
  else if (act === 'ltcalc') ltCalc();
  else if (act === 'tlgo') tlGo();
  else if (act === 'gcgo') gcGo();
  else if (act === 'cmmode') { cm.mode = parts[1]; toast(cm.mode === 'ref' ? 'اسحب خطًا على الشيء المرجعي' : 'اسحب خطًا على ما تريد قياسه'); }
  else if (act === 'cmundo') { if (cm.lines.length) cm.lines.pop(); else cm.refLine = null; cmDraw(); cmList(); }
  else if (act === 'moodcopy') {
    const m = MOODS.find(x => x.id === parts[1]);
    const txt = 'لوحة «' + m.name + '» - Nilo Finishes:\n' + m.colors.map(c => '• ' + c[0] + ': ' + c[2]).join('\n') + '\nالدرجات على الشاشة تقريبية؛ تأكد من كارت اللون.';
    const done = () => toast('نُسخت الأكواد');
    if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done, () => prompt('انسخ الأكواد:', txt));
    else prompt('انسخ الأكواد:', txt);
  }
});
document.addEventListener('change', e => {
  const f = e.target.closest && e.target.closest('#cm-file');
  if (f && f.files && f.files[0]) cmLoad(f.files[0]);
  const rs = e.target.closest && e.target.closest('#cm-ref');
  if (rs) {
    if (rs.value === 'custom') { $('#cm-refv').hidden = false; cm.refCm = num($('#cm-refv').value, 90); }
    else { $('#cm-refv').hidden = true; cm.refCm = num(rs.value, 90); }
    cmDraw(); cmList();
  }
  const rv = e.target.closest && e.target.closest('#cm-refv');
  if (rv) { cm.refCm = num(rv.value, 90); cmDraw(); cmList(); }
});
