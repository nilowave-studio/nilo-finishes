/* Nilo Finishes wet paint: a paint roller follows the finger or cursor and leaves wet brush
   strokes that dry and fade away. Navy/gold palette plus a few paint swatch tones.
   Two 2D canvas layers, no libraries.
   Guards: prefers-reduced-motion, ?paint=off / ?fx=off, weak devices (2 cores or 2 GB or less),
   no canvas support, a battery at 20% or less that is not charging, and an fps watchdog that
   thins the brush then removes the layer. */
(function () {
  'use strict';
  try {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (/[?&](paint|liquid|fx)=off/.test(location.search)) return;
    var force = /[?&]paint=force/.test(location.search);
    var hc = navigator.hardwareConcurrency || 4, dm = navigator.deviceMemory || 4;
    if (!force && (hc <= 2 || dm <= 2)) return;
  } catch (e) { return; }

  var canvas = document.getElementById('nilo-paint');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  if (!ctx) return;

  var DPR = Math.min(window.devicePixelRatio || 1, 1.5);
  var GOLD = '201,162,75', GOLD2 = '224,191,114', TEAL = '63,125,140',
      CLAY = '178,107,76', SAGE = '138,155,110', PLASTER = '227,218,198';
  var TONES = [GOLD, GOLD, GOLD, GOLD2, TEAL, CLAY, SAGE, PLASTER];
  var FADE = 0.011;                 // per frame: how fast the wet paint dries
  var BRUSH = 15;                   // brush width in CSS px
  var CONTACT_X = 23, CONTACT_Y = 48;

  /* the dried paint, and the wet stroke currently being laid */
  var layer = document.createElement('canvas'), lctx = layer.getContext('2d');
  var wet = document.createElement('canvas'), wctx = wet.getContext('2d');

  var stroke = GOLD, strokeW = 1, bris = [], brisW2 = [];
  var pts = [], last = null, moved = 0;
  var dirtyUntil = 0, running = false, dead = false, thin = false, W = 1, H = 1;

  /* ---------- the roller ---------- */
  var roller = document.createElement('div');
  roller.id = 'nilo-roller';
  roller.setAttribute('aria-hidden', 'true');
  roller.innerHTML =
    '<svg viewBox="0 0 64 64" width="64" height="64">' +
      '<defs><linearGradient id="nr-sleeve" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#ffffff" stop-opacity=".42"/>' +
        '<stop offset=".3" stop-color="var(--nr-tone,#c9a24b)"/>' +
        '<stop offset="1" stop-color="#000000" stop-opacity=".42"/>' +
      '</linearGradient></defs>' +
      '<path d="M24 35 L45 14" stroke="#B9C1D0" stroke-width="4" stroke-linecap="round" fill="none"/>' +
      '<path d="M24 35 L45 14" stroke="#6E7789" stroke-width="1.2" stroke-linecap="round" fill="none"/>' +
      '<rect x="43" y="4" width="17" height="9" rx="4" transform="rotate(38 51.5 8.5)" fill="#16213a" stroke="#c9a24b" stroke-width="2"/>' +
      '<rect x="5" y="32" width="37" height="17" rx="8" fill="url(#nr-sleeve)" stroke="#0b1220" stroke-opacity=".5" stroke-width="1.5"/>' +
      '<rect x="8.5" y="35.5" width="30" height="3.4" rx="1.7" fill="#ffffff" opacity=".32"/>' +
      '<rect x="8.5" y="42" width="30" height="1.6" rx="0.8" fill="#0b1220" opacity=".18"/>' +
    '</svg>';
  document.body.appendChild(roller);

  var rx = 0, ry = 0, tx = 0, ty = 0, angle = 0, targetAngle = 0, shown = false, animating = false, hideTimer = 0;

  function place () {
    roller.style.transform = 'translate3d(' + (rx - CONTACT_X) + 'px,' + (ry - CONTACT_Y) + 'px,0) rotate(' + angle.toFixed(2) + 'deg)';
  }
  function animate () {
    var dx = tx - rx, dy = ty - ry, da = targetAngle - angle;
    rx += dx * 0.42; ry += dy * 0.42; angle += da * 0.2;
    place();
    if (Math.abs(dx) > 0.4 || Math.abs(dy) > 0.4 || Math.abs(da) > 0.3) {
      requestAnimationFrame(animate);
    } else { rx = tx; ry = ty; angle = targetAngle; place(); animating = false; }
  }
  function moveTo (x, y) {
    var vx = x - tx;
    tx = x; ty = y;
    targetAngle = Math.max(-16, Math.min(16, vx * 1.1));
    if (!shown) { shown = true; rx = x; ry = y; document.documentElement.classList.add('roller-live'); place(); }
    if (!animating) { animating = true; requestAnimationFrame(animate); }
  }
  function showRoller () {
    clearTimeout(hideTimer);
    if (shown) return;
    shown = true;
    rx = tx; ry = ty;
    document.documentElement.classList.add('roller-live');
    place();
  }
  function hideRoller (delay) {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(function () {
      shown = false;
      document.documentElement.classList.remove('roller-live');
    }, delay || 0);
  }

  /* ---------- canvas sizing ---------- */
  function size () {
    W = canvas.clientWidth || window.innerWidth;
    H = canvas.clientHeight || window.innerHeight;
    [canvas, layer, wet].forEach(function (c) {
      c.width = Math.max(1, Math.round(W * DPR));
      c.height = Math.max(1, Math.round(H * DPR));
    });
    [ctx, lctx, wctx].forEach(function (c) { c.setTransform(DPR, 0, 0, DPR, 0, 0); });
    ctx.clearRect(0, 0, W, H);
    lctx.clearRect(0, 0, W, H);
    wctx.clearRect(0, 0, W, H);
  }
  size();
  window.addEventListener('resize', size, { passive: true });
  window.addEventListener('orientationchange', size, { passive: true });

  function pickTone () {
    return TONES[Math.floor(Math.random() * TONES.length)];
  }

  /* ---------- painting ---------- */
  function pathFor (list) {
    wctx.beginPath();
    wctx.moveTo(list[0].x, list[0].y);
    for (var i = 1; i < list.length; i++) wctx.lineTo(list[i].x, list[i].y);
    if (list.length === 1) wctx.lineTo(list[0].x + 0.01, list[0].y + 0.01);
  }

  function offsetPath (list, off) {
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var a = list[Math.max(0, i - 1)], b = list[Math.min(list.length - 1, i + 1)];
      var dx = b.x - a.x, dy = b.y - a.y;
      var L = Math.sqrt(dx * dx + dy * dy) || 1;
      out.push({ x: list[i].x - (dy / L) * off, y: list[i].y + (dx / L) * off });
    }
    return out;
  }

  function drawWet () {
    var w = BRUSH * strokeW * (thin ? 0.6 : 1);
    wctx.clearRect(0, 0, W, H);
    if (!pts.length) return;
    wctx.lineCap = 'round';
    wctx.lineJoin = 'round';

    /* soft outer edge, then the body of the stroke */
    wctx.strokeStyle = 'rgba(' + stroke + ',0.13)';
    wctx.lineWidth = w * 1.3;
    pathFor(pts); wctx.stroke();

    wctx.strokeStyle = 'rgba(' + stroke + ',0.42)';
    wctx.lineWidth = w;
    pathFor(pts); wctx.stroke();

    /* bristle streaks: fixed offsets for the whole stroke */
    for (var i = 0; i < bris.length; i++) {
      wctx.strokeStyle = 'rgba(' + stroke + ',' + (0.12 + brisW2[i] * 1.4).toFixed(3) + ')';
      wctx.lineWidth = Math.max(0.7, w * brisW2[i] * 1.6);
      pathFor(offsetPath(pts, bris[i] * w * 0.5)); wctx.stroke();
    }

    /* wet sheen along the top edge, the part that dries first */
    wctx.strokeStyle = 'rgba(255,255,255,0.07)';
    wctx.lineWidth = Math.max(1, w * 0.2);
    pathFor(offsetPath(pts, -w * 0.22)); wctx.stroke();
  }

  function render () {
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(layer, 0, 0, W, H);
    ctx.drawImage(wet, 0, 0, W, H);
  }

  function loop () {
    if (dead) return;
    lctx.save();
    lctx.setTransform(1, 0, 0, 1, 0, 0);
    lctx.globalCompositeOperation = 'destination-out';
    lctx.fillStyle = 'rgba(0,0,0,' + FADE + ')';
    lctx.fillRect(0, 0, layer.width, layer.height);
    lctx.restore();
    render();
    if (Date.now() < dirtyUntil || pts.length) {
      requestAnimationFrame(loop);
    } else {
      running = false;
      lctx.save(); lctx.setTransform(1, 0, 0, 1, 0, 0);
      lctx.clearRect(0, 0, layer.width, layer.height); lctx.restore();
      ctx.clearRect(0, 0, W, H);
    }
  }

  function kick () {
    dirtyUntil = Date.now() + 9000;
    if (!running) { running = true; requestAnimationFrame(loop); }
  }

  function holdSelection (on) {
    try { document.documentElement.classList[on ? 'add' : 'remove']('paint-on'); } catch (e) {}
  }

  function startStroke (x, y) {
    stroke = pickTone();
    roller.style.setProperty('--nr-tone', 'rgb(' + stroke + ')');
    strokeW = 0.85 + Math.random() * 0.3;
    bris = []; brisW2 = [];
    for (var i = 0; i < 4; i++) { bris.push((Math.random() - 0.5) * 1.5); brisW2.push(0.04 + Math.random() * 0.05); }
    holdSelection(true);
    pts = [{ x: x, y: y }];
    last = { x: x, y: y, t: Date.now() };
    tx = x; ty = y;
    showRoller();
    moved = 0;
    drawWet();
    kick();
  }

  function addPoint (p) {
    moveTo(p.x, p.y);
    if (!last) { last = p; return; }
    moved += Math.abs(p.x - last.x) + Math.abs(p.y - last.y);
    if (moved < 1.2) { last = p; return; }
    moved = 0;
    pts.push({ x: p.x, y: p.y });
    if (pts.length > 400) pts.shift();      // keep the live path short on very long strokes
    last = p;
    drawWet();
    kick();
  }

  function endStroke (delay) {
    if (pts.length) {
      lctx.save();
      lctx.setTransform(1, 0, 0, 1, 0, 0);
      lctx.drawImage(wet, 0, 0);
      lctx.restore();
      pts = [];
      wctx.clearRect(0, 0, W, H);
    }
    last = null;
    holdSelection(false);
    hideRoller(delay || 0);
    kick();
  }

  /* Mouse and pen go through pointer events. */
  window.addEventListener('pointerdown', function (e) {
    if (dead || e.pointerType === 'touch') return;
    try { document.documentElement.classList.add('roller-mouse'); } catch (err) {}
    startStroke(e.clientX, e.clientY);
  }, { passive: true });

  window.addEventListener('pointermove', function (e) {
    if (dead || e.pointerType === 'touch') return;
    try { document.documentElement.classList.add('roller-mouse'); } catch (err) {}
    addPoint({ x: e.clientX, y: e.clientY, t: Date.now() });
  }, { passive: true });

  window.addEventListener('pointerup', function (e) {
    if (e.pointerType === 'touch') return;
    endStroke(0);
  }, { passive: true });

  window.addEventListener('pointercancel', function () { endStroke(0); }, { passive: true });

  /* Touch goes through touch events: pointermove stops once the browser starts scrolling,
     and painting while the page scrolls is the whole point here. */
  window.addEventListener('touchstart', function (e) {
    if (dead) return;
    var t = e.touches[0];
    if (!t) return;
    startStroke(t.clientX, t.clientY);
  }, { passive: true });

  window.addEventListener('touchmove', function (e) {
    if (dead) return;
    var t = e.touches[0];
    if (!t) return;
    addPoint({ x: t.clientX, y: t.clientY, t: Date.now() });
  }, { passive: true });

  window.addEventListener('touchend', function () { endStroke(700); }, { passive: true });
  window.addEventListener('touchcancel', function () { endStroke(200); }, { passive: true });

  window.addEventListener('blur', function () { endStroke(0); });
  document.addEventListener('pointerleave', function () { hideRoller(0); });

  /* fps watchdog: thin the brush, then remove the layer if the device is struggling */
  var frames = 0, start = Date.now();
  (function watch () {
    if (dead) return;
    if (!running) { frames = 0; start = Date.now(); }
    else {
      frames++;
      if (Date.now() - start > 5000) {
        var fps = frames / ((Date.now() - start) / 1000);
        frames = 0; start = Date.now();
        if (!force && fps < 24) {
          if (!thin) { thin = true; FADE = 0.02; }
          else { dead = true; canvas.remove(); roller.remove(); document.documentElement.classList.remove('roller-live'); return; }
        }
      }
    }
    setTimeout(watch, 5000);
  })();

  try {
    if (navigator.getBattery) navigator.getBattery().then(function (b) {
      if (!force && !b.charging && b.level <= 0.2) { dead = true; canvas.remove(); roller.remove(); document.documentElement.classList.remove('roller-live'); }
    });
  } catch (e) {}
})();
