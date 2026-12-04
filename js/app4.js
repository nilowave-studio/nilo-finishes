/* Nilo Finishes - part 4: 2D floor-plan designer. Draw rooms, walls, freehand strokes,
   dimension lines and labels on a metric grid; areas compute live; plans save on device
   and export as PNG. */
'use strict';

const P2_TOOLS = [
  ['room', 'غرفة', 'اسحب لرسم غرفة مستطيلة بالأبعاد والمساحة.'],
  ['wall', 'جدار', 'اسحب لرسم خط جدار بطوله.'],
  ['pen', 'قلم', 'ارسم يدويًا بحرية.'],
  ['dim', 'قياس', 'اسحب بين نقطتين لقياس المسافة.'],
  ['furn', 'أثاث', 'اسحب مستطيل قطعة الأثاث، أو اضغط لوضعها بمقاسها القياسي.'],
  ['text', 'نص', 'اضغط في مكان لكتابة ملاحظة.'],
  ['select', 'تحديد', 'اضغط على عنصر لتحديده أو اسحبه لتحريكه.']
];
const P2_FURN = [
  ['سرير', 1.8, 2.1], ['كنبة', 2.2, 0.95], ['سفرة', 1.6, 1.0], ['دولاب', 1.8, 0.6],
  ['مكتب', 1.2, 0.6], ['ترابيزة', 0.9, 0.9], ['تسريحة', 1.4, 0.5], ['ثلاجة', 0.7, 0.7],
  ['غسالة', 0.6, 0.6], ['بوتاجاز', 0.6, 0.6]
];
const P2_CELL = 26; /* px per grid cell */
let p2 = null;      /* current plan */
let p2Tool = 'room';
let p2Sel = -1;
let p2Undo = [], p2Redo = [];
let p2Drag = null;

function p2NewPlan(name) {
  return { id: uid(), name: name || 'مخطط جديد', cellM: 0.5, items: [] };
}
function p2Snap(v) { return Math.round(v); }
function p2Pos(cv, e) {
  const r = cv.getBoundingClientRect();
  return { x: p2Snap((e.clientX - r.left) / P2_CELL), y: p2Snap((e.clientY - r.top) / P2_CELL) };
}
function p2Fmt(n) { return (Math.round(n * 10) / 10).toLocaleString('ar-EG'); }
function p2Len(a, b) { return Math.hypot(b.x - a.x, b.y - a.y) * p2.cellM; }
function p2RoomArea(it) { return it.w * it.h * p2.cellM * p2.cellM; }

function viewPlan2D() {
  storeInit();
  const plans = (store.plans || []);
  const opts = plans.map(p => '<option value="' + p.id + '">' + esc(p.name) + '</option>').join('');
  const tools = P2_TOOLS.map((t, i) =>
    '<button class="btn ghost sm p2-t' + (i === 0 ? ' active' : '') + '" data-p2tool="' + t[0] + '">' + t[1] + '</button>').join('');
  return pg('مصمم المخطط 2D',
    '<div class="card">' +
      '<div class="p2-bar">' +
        '<button class="btn primary sm" id="p2-undo" title="Ctrl+Z">↩ تراجع</button>' +
        '<button class="btn ghost sm" id="p2-redo" title="Ctrl+Y">إعادة ↪</button>' +
        '<span class="grow"></span>' +
        '<input id="p2-name" class="input" placeholder="اسم المخطط">' +
        '<select id="p2-plans" class="input"><option value="">+ مخطط جديد</option>' + opts + '</select>' +
        '<select id="p2-scale" class="input">' +
          '<option value="0.25">الخلية = ٢٥ سم</option><option value="0.5" selected>الخلية = ٥٠ سم</option><option value="1">الخلية = ١ متر</option>' +
        '</select>' +
      '</div>' +
      '<div class="p2-tools" id="p2-tools">' + tools + '</div>' +
      '<div id="p2-fkind-wrap" hidden style="margin-top:6px"><label class="fld"><span>نوع الأثاث</span><select id="p2-fkind" class="sel">' + P2_FURN.map((f, ix) => '<option value="' + ix + '">' + f[0] + ' (' + f[1] + '×' + f[2] + ' م)</option>').join('') + '</select></label></div>' +
      '<p class="muted" id="p2-hint" style="margin:6px 0 10px">' + P2_TOOLS[0][2] + '</p>' +
      '<div class="p2-wrap"><canvas id="p2-cv"></canvas></div>' +
      '<div class="p2-bar" style="margin-top:10px">' +
        '<button class="btn ghost sm" id="p2-del" disabled>حذف المحدد</button>' +
        '<button class="btn ghost sm" id="p2-clear">مسح الكل</button>' +
        '<span class="grow"></span>' +
        '<button class="btn ghost sm" id="p2-png">PNG</button>' +
        '<button class="btn ghost sm" id="p2-dxf">DXF</button>' +
        '<button class="btn ghost sm" id="p2-pdf">PDF</button>' +
        '<button class="btn ghost sm" id="p2-share">مشاركة QR</button>' +
        '<button class="btn primary sm" id="p2-save">حفظ</button>' +
      '</div>' +
    '</div>' +
    '<div class="card"><div class="card-h"><h3>المساحات</h3></div><div id="p2-rooms"><p class="muted">ارسم غرفة ليظهر حسابها هنا.</p></div></div>' +
    '<div class="card"><div class="card-h"><h3>الكميات التلقائية</h3></div>' +
      '<div class="p2-bar">' +
        '<label class="muted">نسبة الهالك <input id="p2-waste" class="input" type="number" min="0" max="50" value="10" style="width:70px"> %</label>' +
        '<label class="muted">ارتفاع الحوائط <input id="p2-height" class="input" type="number" min="2" max="6" step="0.1" value="3" style="width:70px"> م</label>' +
        '<button class="btn ghost sm" id="p2-3d">عرض 3D مبسط</button>' +
      '</div>' +
      '<div id="p2-qty"><p class="muted">ارسم غرفًا لتُحسب الكميات تلقائيًا.</p></div>' +
    '</div>' +
    '<div class="card" id="p2-share-card" hidden><div class="card-h"><h3>مشاركة المخطط</h3><button class="btn ghost sm" id="p2-share-close">إغلاق</button></div>' +
      '<p class="muted">امسح الرمز أو افتح الرابط على أي جهاز - المخطط كله داخل الرابط، لا يُرفع شيء.</p>' +
      '<div id="p2-qr" style="text-align:center;margin:10px 0"></div>' +
      '<div class="p2-bar"><input id="p2-link" class="input" readonly dir="ltr"><button class="btn primary sm" id="p2-copy">نسخ الرابط</button></div>' +
    '</div>');
}

function initPlan2D() {
  const cv = $('#p2-cv');
  const wrap = cv.parentElement;
  const W = Math.min(wrap.clientWidth, 1000), H = 560;
  const dpr = window.devicePixelRatio || 1;
  cv.width = W * dpr; cv.height = H * dpr;
  cv.style.width = W + 'px'; cv.style.height = H + 'px';
  const ctx = cv.getContext('2d');
  ctx.scale(dpr, dpr);

  storeInit();
  if (!store.plans) store.plans = [];
  p2 = p2NewPlan();
  p2Sel = -1; p2Tool = 'room'; p2Undo = []; p2Redo = [];
  $('#p2-name').value = p2.name;

  function loadPlan(id) {
    const p = store.plans.find(x => x.id === id);
    p2 = p ? JSON.parse(JSON.stringify(p)) : p2NewPlan();
    p2Sel = -1; p2Undo = []; p2Redo = [];
    $('#p2-name').value = p2.name;
    $('#p2-scale').value = String(p2.cellM);
    draw(); summary();
  }

  function pushUndo() {
    p2Undo.push(JSON.stringify(p2.items));
    if (p2Undo.length > 50) p2Undo.shift();
    p2Redo = [];
  }
  function doUndo() {
    if (!p2Undo.length) { toast('لا يوجد ما يُراجع'); return; }
    p2Redo.push(JSON.stringify(p2.items));
    p2.items = JSON.parse(p2Undo.pop());
    p2Sel = -1; $('#p2-del').disabled = true;
    draw(); summary();
  }
  function doRedo() {
    if (!p2Redo.length) { toast('لا يوجد ما يُعاد'); return; }
    p2Undo.push(JSON.stringify(p2.items));
    p2.items = JSON.parse(p2Redo.pop());
    p2Sel = -1; $('#p2-del').disabled = true;
    draw(); summary();
  }

  function draw() {
    if (p23d) { draw3d(); return; }
    ctx.fillStyle = '#0B1220';
    ctx.fillRect(0, 0, W, H);
    const cols = Math.ceil(W / P2_CELL), rows = Math.ceil(H / P2_CELL);
    ctx.strokeStyle = '#1a2440'; ctx.lineWidth = 1;
    for (let i = 0; i <= cols; i++) { ctx.beginPath(); ctx.moveTo(i * P2_CELL, 0); ctx.lineTo(i * P2_CELL, H); ctx.stroke(); }
    for (let j = 0; j <= rows; j++) { ctx.beginPath(); ctx.moveTo(0, j * P2_CELL); ctx.lineTo(W, j * P2_CELL); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(201,162,75,.25)';
    for (let i = 0; i <= cols; i += 4) { ctx.beginPath(); ctx.moveTo(i * P2_CELL, 0); ctx.lineTo(i * P2_CELL, H); ctx.stroke(); }
    for (let j = 0; j <= rows; j += 4) { ctx.beginPath(); ctx.moveTo(0, j * P2_CELL); ctx.lineTo(W, j * P2_CELL); ctx.stroke(); }
    p2.items.forEach((it, ix) => drawItem(it, ix === p2Sel));
    if (p2Drag && p2Drag.cur) drawPreview();
  }

  function dimLabel(a, b) { return p2Fmt(p2Len(a, b)) + ' م'; }

  function drawItem(it, selected) {
    const gold = '#C9A24B', selC = '#D4AE56';
    ctx.save();
    if (selected) { ctx.shadowColor = 'rgba(201,162,75,.9)'; ctx.shadowBlur = 10; }
    if (it.t === 'room') {
      ctx.fillStyle = 'rgba(201,162,75,.16)';
      ctx.strokeStyle = selected ? selC : gold; ctx.lineWidth = 2;
      const x = it.x * P2_CELL, y = it.y * P2_CELL, w = it.w * P2_CELL, h = it.h * P2_CELL;
      ctx.fillRect(x, y, w, h); ctx.strokeRect(x, y, w, h);
      ctx.fillStyle = '#F4F1E8'; ctx.textAlign = 'center';
      ctx.font = '700 13px 'Noto Sans Arabic', sans-serif';
      ctx.fillText(it.label || '', x + w / 2, y + h / 2 - 14);
      ctx.font = '12px 'Noto Sans Arabic', sans-serif'; ctx.fillStyle = '#93A1B8';
      ctx.fillText(p2Fmt(it.w * p2.cellM) + ' × ' + p2Fmt(it.h * p2.cellM) + ' م', x + w / 2, y + h / 2 + 4);
      ctx.fillStyle = gold; ctx.font = '700 12px 'Noto Sans Arabic', sans-serif';
      ctx.fillText(p2Fmt(p2RoomArea(it)) + ' م²', x + w / 2, y + h / 2 + 22);
    } else if (it.t === 'wall' || it.t === 'dim') {
      const a = { x: it.x1 * P2_CELL, y: it.y1 * P2_CELL }, b = { x: it.x2 * P2_CELL, y: it.y2 * P2_CELL };
      ctx.strokeStyle = it.t === 'wall' ? '#F4F1E8' : gold;
      ctx.lineWidth = it.t === 'wall' ? 4 : 1.5;
      if (selected) ctx.strokeStyle = selC;
      if (it.t === 'dim') ctx.setLineDash([6, 4]);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.setLineDash([]);
      if (it.t === 'dim') {
        [a, b].forEach(p => { ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, 7); ctx.fillStyle = gold; ctx.fill(); });
      }
      ctx.fillStyle = it.t === 'wall' ? '#F4F1E8' : gold;
      ctx.font = '700 12px 'Noto Sans Arabic', sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(dimLabel({ x: it.x1, y: it.y1 }, { x: it.x2, y: it.y2 }), (a.x + b.x) / 2, (a.y + b.y) / 2 - 8);
    } else if (it.t === 'furn') {
      const x = it.x * P2_CELL, y = it.y * P2_CELL, w = it.w * P2_CELL, h = it.h * P2_CELL;
      ctx.fillStyle = 'rgba(234,230,218,.13)';
      ctx.strokeStyle = selected ? selC : '#F4F1E8'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 3]);
      ctx.fillRect(x, y, w, h); ctx.strokeRect(x, y, w, h); ctx.setLineDash([]);
      ctx.fillStyle = '#F4F1E8'; ctx.textAlign = 'center'; ctx.font = '700 12px 'Noto Sans Arabic', sans-serif';
      ctx.fillText(it.label || '', x + w / 2, y + h / 2 - 2);
      ctx.font = '11px 'Noto Sans Arabic', sans-serif'; ctx.fillStyle = '#93A1B8';
      ctx.fillText(p2Fmt(it.w * p2.cellM) + ' × ' + p2Fmt(it.h * p2.cellM) + ' م', x + w / 2, y + h / 2 + 14);
    } else if (it.t === 'pen') {
      ctx.strokeStyle = selected ? selC : '#F4F1E8'; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      ctx.beginPath();
      it.pts.forEach((p, i) => { const px = p[0] * P2_CELL, py = p[1] * P2_CELL; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
      ctx.stroke();
    } else if (it.t === 'text') {
      ctx.fillStyle = selected ? selC : gold;
      ctx.font = '700 14px 'Noto Sans Arabic', sans-serif'; ctx.textAlign = 'right';
      ctx.fillText(it.txt, it.x * P2_CELL, it.y * P2_CELL);
    }
    ctx.restore();
  }

  function drawPreview() {
    const d = p2Drag, s = d.start, c = d.cur;
    ctx.save(); ctx.strokeStyle = '#D4AE56'; ctx.setLineDash([5, 4]); ctx.lineWidth = 2;
    if (p2Tool === 'room' || p2Tool === 'furn') {
      const x = Math.min(s.x, c.x), y = Math.min(s.y, c.y), w = Math.abs(c.x - s.x), h = Math.abs(c.y - s.y);
      ctx.strokeRect(x * P2_CELL, y * P2_CELL, w * P2_CELL, h * P2_CELL);
      ctx.setLineDash([]); ctx.fillStyle = '#D4AE56'; ctx.font = '700 13px 'Noto Sans Arabic', sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(p2Fmt(w * p2.cellM) + ' × ' + p2Fmt(h * p2.cellM) + ' م', (x + w / 2) * P2_CELL, (y - 0.4) * P2_CELL);
    } else if (p2Tool === 'wall' || p2Tool === 'dim') {
      ctx.beginPath(); ctx.moveTo(s.x * P2_CELL, s.y * P2_CELL); ctx.lineTo(c.x * P2_CELL, c.y * P2_CELL); ctx.stroke();
      ctx.setLineDash([]); ctx.fillStyle = '#D4AE56'; ctx.font = '700 12px 'Noto Sans Arabic', sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(dimLabel(s, c), (s.x + c.x) / 2 * P2_CELL, (s.y + c.y) / 2 * P2_CELL - 8);
    }
    ctx.restore();
  }

  function hit(pos) {
    for (let i = p2.items.length - 1; i >= 0; i--) {
      const it = p2.items[i];
      if (it.t === 'room') {
        if (pos.x >= it.x && pos.x <= it.x + it.w && pos.y >= it.y && pos.y <= it.y + it.h) return i;
      } else if (it.t === 'wall' || it.t === 'dim') {
        const dx = it.x2 - it.x1, dy = it.y2 - it.y1, L2 = dx * dx + dy * dy || 1;
        let u = ((pos.x - it.x1) * dx + (pos.y - it.y1) * dy) / L2;
        u = Math.max(0, Math.min(1, u));
        if (Math.hypot(pos.x - (it.x1 + u * dx), pos.y - (it.y1 + u * dy)) < 0.35) return i;
      } else if (it.t === 'pen') {
        if (it.pts.some(p => Math.hypot(p[0] - pos.x, p[1] - pos.y) < 0.5)) return i;
      } else if (it.t === 'text') {
        if (Math.abs(pos.x - it.x) < 3 && Math.abs(pos.y - it.y) < 1) return i;
      }
    }
    return -1;
  }

  function moveItem(it, dx, dy) {
    if (it.t === 'room' || it.t === 'text') { it.x += dx; it.y += dy; }
    else if (it.t === 'wall' || it.t === 'dim') { it.x1 += dx; it.y1 += dy; it.x2 += dx; it.y2 += dy; }
    else if (it.t === 'pen') it.pts = it.pts.map(p => [p[0] + dx, p[1] + dy]);
  }

  function summary() {
    const box = $('#p2-rooms');
    const rooms = p2.items.filter(i => i.t === 'room');
    if (!rooms.length) { box.innerHTML = '<p class="muted">ارسم غرفة ليظهر حسابها هنا.</p>'; return; }
    const total = rooms.reduce((s, r) => s + p2RoomArea(r), 0);
    box.innerHTML = rooms.map((r, i) => {
      const ix = p2.items.indexOf(r);
      return '<div class="kv p2-room-row" data-p2room="' + ix + '"><span>' + esc(r.label || ('غرفة ' + (i + 1))) + ' <small>' + p2Fmt(r.w * p2.cellM) + ' × ' + p2Fmt(r.h * p2.cellM) + ' م</small></span><b>' + p2Fmt(p2RoomArea(r)) + ' م²</b></div>';
    }).join('') + '<div class="kv" style="border-top:1px solid var(--line);padding-top:8px"><span>إجمالي مساحة الغرف</span><b style="color:var(--gold)">' + p2Fmt(total) + ' م²</b></div>';
    box.querySelectorAll('[data-p2room]').forEach(row => row.onclick = () => { p2Sel = +row.dataset.p2room; draw(); $('#p2-del').disabled = false; });
    qty();
  }

  function qty() {
    const box = $('#p2-qty'); if (!box) return;
    const rooms = p2.items.filter(i => i.t === 'room');
    if (!rooms.length) { box.innerHTML = '<p class="muted">ارسم غرفًا لتُحسب الكميات تلقائيًا.</p>'; return; }
    const waste = Math.max(0, +($('#p2-waste').value || 0)) / 100;
    const height = Math.max(0, +($('#p2-height').value || 3));
    const area = rooms.reduce((t, r) => t + p2RoomArea(r), 0);
    const per = rooms.reduce((t, r) => t + 2 * (r.w + r.h) * p2.cellM, 0);
    const paintWalls = per * height, paintCeil = area;
    const w = v => p2Fmt(v) + ' م²';
    box.innerHTML =
      '<div class="kv"><span>أرضيات (بعد الهالك)</span><b>' + w(area * (1 + waste)) + '</b></div>' +
      '<div class="kv"><span>دهان حوائط (' + p2Fmt(paintWalls) + ' + هالك)</span><b>' + w(paintWalls * (1 + waste)) + '</b></div>' +
      '<div class="kv"><span>دهان أسقف (بعد الهالك)</span><b>' + w(paintCeil * (1 + waste)) + '</b></div>' +
      '<div class="kv"><span>محيط (وزرة/برواز)</span><b>' + p2Fmt(per) + ' م.ط</b></div>' +
      '<small class="muted">الحوائط الداخلية بين الغرف محسوبة من الطرفين. راجع الأبواب والشبابيك قبل الشراء.</small>';
  }

  function p2Dxf() {
    const mm = v => Math.round(v * p2.cellM * 1000 * 100) / 100;
    let out = '0\nSECTION\n2\nENTITIES\n';
    p2.items.forEach(it => {
      if (it.t === 'room') {
        out += '0\nLWPOLYLINE\n8\nROOMS\n90\n4\n70\n1\n' +
          [[it.x, it.y], [it.x + it.w, it.y], [it.x + it.w, it.y + it.h], [it.x, it.y + it.h]]
            .map(pt => '10\n' + mm(pt[0]) + '\n20\n' + mm(pt[1])).join('\n') + '\n';
      } else if (it.t === 'wall' || it.t === 'dim') {
        out += '0\nLINE\n8\n' + (it.t === 'wall' ? 'WALLS' : 'DIMS') + '\n10\n' + mm(it.x1) + '\n20\n' + mm(it.y1) + '\n11\n' + mm(it.x2) + '\n21\n' + mm(it.y2) + '\n';
      } else if (it.t === 'text') {
        out += '0\nTEXT\n8\nNOTES\n10\n' + mm(it.x) + '\n20\n' + mm(it.y) + '\n40\n250\n1\n' + it.txt.replace(/\n/g, ' ') + '\n';
      }
    });
    out += '0\nENDSEC\n0\nEOF\n';
    const a = document.createElement('a');
    a.download = (p2.name || 'مخطط') + '.dxf';
    a.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(out);
    a.click();
    toast('تم تنزيل ملف DXF');
  }

  function p2Pdf() {
    draw();
    const img = cv.toDataURL('image/png');
    const win = window.open('', '_blank');
    if (!win) { toast('اسمح بالنوافذ المنبثقة للطباعة'); return; }
    win.document.write('<html dir="rtl"><head><meta charset="utf-8"><title>' + esc(p2.name) + '</title>' +
      '<style>body{font-family:Cairo,sans-serif;background:#fff;color:#111;padding:24px}h1{font-size:20px}img{max-width:100%;border:1px solid #ccc;border-radius:8px}small{color:#666}</style></head>' +
      '<body><h1>' + esc(p2.name) + ' - Nilo Finishes</h1><img src="' + img + '">' +
      '<p><small>' + new Date().toLocaleDateString('ar-EG') + ' · الخلية = ' + p2Fmt(p2.cellM * 100) + ' سم · nilowave-studio.github.io/nilo-finishes</small></p>' +
      '<script>window.onload=function(){window.print()}<' + '/script></body></html>');
    win.document.close();
  }

  function p2Share() {
    p2.name = $('#p2-name').value.trim() || p2.name;
    p2.cellM = +$('#p2-scale').value;
    const payload = btoa(unescape(encodeURIComponent(JSON.stringify({ n: p2.name, c: p2.cellM, i: p2.items }))));
    const link = location.origin + location.pathname + '#/plan-shared/' + payload;
    const card = $('#p2-share-card');
    card.hidden = !card.hidden;
    if (card.hidden) return;
    $('#p2-link').value = link;
    const q = $('#p2-qr'); q.innerHTML = '';
    if (window.qrcode) {
      try {
        const qr = window.qrcode(0, 'M'); qr.addData(link); qr.make();
        q.innerHTML = '<div style="display:inline-block;background:#fff;padding:10px;border-radius:10px">' + qr.createSvgTag({ cellSize: 4, margin: 0, scalable: false }) + '</div>';
      } catch (e) { q.innerHTML = '<p class="muted">الرابط طويل جدًا للرمز - انسخ الرابط مباشرة.</p>'; }
    }
  }

  /* ---- simple 3D: extrude rooms to isometric boxes ---- */
  let p23d = false;
  function draw3d() {
    ctx.fillStyle = '#0B1220'; ctx.fillRect(0, 0, W, H);
    const height = Math.max(2, +($('#p2-height').value || 3));
    const hz = height / p2.cellM; /* height in cells */
    const gx = p2.items.filter(i => i.t === 'room').reduce((m, r) => Math.max(m, r.x + r.w), 12);
    const gy = p2.items.filter(i => i.t === 'room').reduce((m, r) => Math.max(m, r.y + r.h), 12);
    const fit = Math.min(1, (W - 40) / ((gx + gy) * P2_CELL * 0.866), (H - 110) / ((gx + gy) * P2_CELL * 0.5 + hz * P2_CELL));
    const U = P2_CELL * fit;
    const cx = W / 2, cy = 30 + hz * U;
    const iso = (x, y, z) => [cx + (x - gx / 2 - (y - gy / 2)) * U * 0.866, cy + (x - gx / 2 + y - gy / 2) * U * 0.5 - z * U];
    ctx.strokeStyle = 'rgba(201,162,75,.18)';
    for (let i = 0; i <= gx; i += 2) { const a = iso(i, 0, 0), b = iso(i, gy, 0); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    for (let j = 0; j <= gy; j += 2) { const a = iso(0, j, 0), b = iso(gx, j, 0); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    const poly = pts => { ctx.beginPath(); pts.forEach((pt, i) => { const q = iso(pt[0], pt[1], pt[2]); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.closePath(); };
    const rooms = p2.items.filter(i => i.t === 'room').slice().sort((a, b) => (a.x + a.y) - (b.x + b.y));
    rooms.forEach(r => {
      const P = [[r.x, r.y], [r.x + r.w, r.y], [r.x + r.w, r.y + r.h], [r.x, r.y + r.h]];
      const face = (idx, z1, z2, fill) => { poly([[P[idx[0]][0], P[idx[0]][1], z1], [P[idx[1]][0], P[idx[1]][1], z1], [P[idx[1]][0], P[idx[1]][1], z2], [P[idx[0]][0], P[idx[0]][1], z2]]); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = 'rgba(201,162,75,.55)'; ctx.lineWidth = 1; ctx.stroke(); };
      poly([[P[0][0], P[0][1], 0], [P[1][0], P[1][1], 0], [P[2][0], P[2][1], 0], [P[3][0], P[3][1], 0]]);
      ctx.fillStyle = 'rgba(201,162,75,.14)'; ctx.fill();
      face([0, 3], 0, hz, '#131c31'); /* west */
      face([0, 1], 0, hz, '#0f1728'); /* north */
      face([1, 2], 0, hz, '#1a2440'); /* east */
      face([2, 3], 0, hz, '#22304f'); /* south */
      poly([[P[0][0], P[0][1], hz], [P[1][0], P[1][1], hz], [P[2][0], P[2][1], hz], [P[3][0], P[3][1], hz]]);
      ctx.fillStyle = 'rgba(201,162,75,.28)'; ctx.fill(); ctx.strokeStyle = '#C9A24B'; ctx.lineWidth = 1.5; ctx.stroke();
      const c = iso(r.x + r.w / 2, r.y + r.h / 2, hz);
      ctx.fillStyle = '#F4F1E8'; ctx.font = '700 12px 'Noto Sans Arabic', sans-serif'; ctx.textAlign = 'center';
      ctx.fillText((r.label || '') + ' · ' + p2Fmt(p2RoomArea(r)) + ' م²', c[0], c[1] + 4);
    });
    if (!rooms.length) {
      ctx.fillStyle = '#93A1B8'; ctx.font = '14px 'Noto Sans Arabic', sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('ارسم غرفًا في وضع 2D أولًا', cx, H / 2);
    }
  }

  /* ---- events ---- */
  cv.style.touchAction = 'none';
  cv.addEventListener('pointerdown', e => {
    cv.setPointerCapture(e.pointerId);
    const pos = p2Pos(cv, e);
    if (p2Tool === 'select') {
      const ix = hit(pos);
      p2Sel = ix;
      $('#p2-del').disabled = ix < 0;
      if (ix >= 0) { pushUndo(); p2Drag = { start: pos, cur: pos, moving: true, moved: false }; }
      draw(); return;
    }
    if (p2Tool === 'text') {
      const txt = prompt('النص:', '');
      if (txt) { pushUndo(); p2.items.push({ t: 'text', x: pos.x, y: pos.y, txt }); draw(); summary(); }
      return;
    }
    pushUndo();
    if (p2Tool === 'pen') {
      p2Drag = { start: pos, cur: pos, pts: [[pos.x, pos.y]] };
      p2.items.push({ t: 'pen', pts: p2Drag.pts });
      p2Sel = p2.items.length - 1;
    } else {
      p2Drag = { start: pos, cur: pos };
    }
    draw();
  });
  cv.addEventListener('pointermove', e => {
    if (!p2Drag) return;
    const pos = p2Pos(cv, e);
    if (p2Drag.moving) {
      const dx = pos.x - p2Drag.cur.x, dy = pos.y - p2Drag.cur.y;
      if (dx || dy) { moveItem(p2.items[p2Sel], dx, dy); p2Drag.moved = true; }
      p2Drag.cur = pos;
    } else if (p2Tool === 'pen' && p2Drag.pts) {
      const last = p2Drag.pts[p2Drag.pts.length - 1];
      if (Math.hypot(pos.x - last[0], pos.y - last[1]) >= 0.25) p2Drag.pts.push([pos.x, pos.y]);
    } else {
      p2Drag.cur = pos;
    }
    draw();
  });
  cv.addEventListener('pointerup', e => {
    if (!p2Drag) return;
    const d = p2Drag, pos = p2Pos(cv, e);
    if (!d.moving && p2Tool !== 'pen' && p2Tool !== 'text') {
      const s = d.start;
      const w = Math.abs(pos.x - s.x), h = Math.abs(pos.y - s.y);
      if (p2Tool === 'room') {
        if (w >= 1 && h >= 1) {
          const n = p2.items.filter(i => i.t === 'room').length + 1;
          p2.items.push({ t: 'room', x: Math.min(s.x, pos.x), y: Math.min(s.y, pos.y), w, h, label: 'غرفة ' + n });
          p2Sel = p2.items.length - 1;
        } else p2Undo.pop();
      } else if (p2Tool === 'furn') {
        const fk = P2_FURN[+((document.getElementById('p2-fkind') || {}).value || 0)] || P2_FURN[0];
        let fw = w, fh = h, fx = Math.min(s.x, pos.x), fy = Math.min(s.y, pos.y);
        if (fw < 1 || fh < 1) { fw = Math.max(1, Math.round(fk[1] / p2.cellM)); fh = Math.max(1, Math.round(fk[2] / p2.cellM)); fx = s.x; fy = s.y; }
        p2.items.push({ t: 'furn', x: fx, y: fy, w: fw, h: fh, label: fk[0] });
        p2Sel = p2.items.length - 1;
      } else if (p2Tool === 'wall' || p2Tool === 'dim') {
        if (Math.hypot(pos.x - s.x, pos.y - s.y) >= 1) {
          p2.items.push({ t: p2Tool, x1: s.x, y1: s.y, x2: pos.x, y2: pos.y });
          p2Sel = p2.items.length - 1;
        } else p2Undo.pop();
      }
    }
    p2Drag = null;
    draw(); summary();
  });

  document.querySelectorAll('[data-p2tool]').forEach(b => b.onclick = () => {
    p2Tool = b.dataset.p2tool;
    document.querySelectorAll('[data-p2tool]').forEach(x => x.classList.toggle('active', x === b));
    $('#p2-hint').textContent = P2_TOOLS.find(t => t[0] === p2Tool)[2];
    const fw = document.getElementById('p2-fkind-wrap'); if (fw) fw.hidden = p2Tool !== 'furn';
    if (p2Tool !== 'select') { p2Sel = -1; $('#p2-del').disabled = true; draw(); }
  });
  $('#p2-undo').onclick = doUndo;
  $('#p2-redo').onclick = doRedo;
  if (window.__p2key) document.removeEventListener('keydown', window.__p2key);
  window.__p2key = e => {
    if (!location.hash.startsWith('#/plan2d')) return;
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && (e.key === 'z' || e.key === 'Z')) { e.preventDefault(); doUndo(); }
    else if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || e.key === 'Y' || (e.shiftKey && (e.key === 'z' || e.key === 'Z')))) { e.preventDefault(); doRedo(); }
  };
  document.addEventListener('keydown', window.__p2key);
  $('#p2-del').onclick = () => {
    if (p2Sel < 0) return;
    pushUndo(); p2.items.splice(p2Sel, 1);
    p2Sel = -1; $('#p2-del').disabled = true;
    draw(); summary();
  };
  $('#p2-clear').onclick = () => {
    if (!p2.items.length || !confirm('مسح كل عناصر المخطط؟')) return;
    pushUndo(); p2.items = []; p2Sel = -1;
    draw(); summary();
  };
  $('#p2-save').onclick = () => {
    p2.name = $('#p2-name').value.trim() || p2.name;
    p2.cellM = +$('#p2-scale').value;
    const ix = store.plans.findIndex(x => x.id === p2.id);
    const snap = JSON.parse(JSON.stringify(p2));
    if (ix >= 0) store.plans[ix] = snap; else store.plans.push(snap);
    save(); toast('تم حفظ المخطط على جهازك');
    route();
  };
  $('#p2-plans').onchange = e => { if (e.target.value) loadPlan(e.target.value); else { p2 = p2NewPlan(); p2Sel = -1; p2Undo = []; $('#p2-name').value = p2.name; draw(); summary(); } };
  $('#p2-scale').onchange = e => { p2.cellM = +e.target.value; draw(); summary(); };
  $('#p2-dxf').onclick = p2Dxf;
  $('#p2-pdf').onclick = p2Pdf;
  $('#p2-share').onclick = p2Share;
  $('#p2-share-close').onclick = () => { $('#p2-share-card').hidden = true; };
  $('#p2-copy').onclick = () => {
    const inp = $('#p2-link'); inp.select();
    const done = () => toast('تم نسخ الرابط');
    if (navigator.clipboard) navigator.clipboard.writeText(inp.value).then(done, () => { document.execCommand('copy'); done(); });
    else { document.execCommand('copy'); done(); }
  };
  $('#p2-3d').onclick = () => {
    p23d = !p23d;
    $('#p2-3d').classList.toggle('active', p23d);
    $('#p2-3d').textContent = p23d ? 'رجوع لـ 2D' : 'عرض 3D مبسط';
    $('#p2-hint').textContent = p23d ? 'عرض ثلاثي الأبعاد مبسط للغرف بارتفاع الحوائط المدخل. للتحرير ارجع لـ 2D.' : P2_TOOLS.find(t => t[0] === p2Tool)[2];
    draw();
  };
  $('#p2-waste').onchange = qty;
  $('#p2-height').onchange = () => { qty(); if (p23d) draw(); };
  $('#p2-png').onclick = () => {
    draw();
    const a = document.createElement('a');
    a.download = (p2.name || 'مخطط') + '.png';
    a.href = cv.toDataURL('image/png');
    a.click();
    toast('تم تنزيل الصورة');
  };

  if (window.__p2open) {
    const id = window.__p2open; window.__p2open = null;
    if (store.plans.some(x => x.id === id)) loadPlan(id);
  }

  draw(); summary();
}

/* ---------- shared plan link (data lives inside the link) ---------- */
function viewSharedPlan(payload) {
  try {
    const d = JSON.parse(decodeURIComponent(escape(atob(payload))));
    if (!d || !Array.isArray(d.i)) throw 0;
    storeInit();
    if (!store.plans) store.plans = [];
    const plan = { id: uid(), name: (d.n || 'مخطط مشترك') + ' (مشترك)', cellM: +d.c || 0.5, items: d.i };
    store.plans.push(plan); save();
    window.__p2open = plan.id;
    setTimeout(() => { location.hash = '#/plan2d'; }, 400);
    return pg('مخطط مشترك', '<div class="card"><p>وصلك مخطط «' + esc(plan.name) + '» وحُفظ على جهازك. جارٍ فتحه في المصمم...</p></div>');
  } catch (e) {
    return pg('مخطط مشترك', '<div class="empty">الرابط غير صالح أو تالف.</div>');
  }
}
