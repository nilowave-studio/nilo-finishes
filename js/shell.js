/* Nilo Finishes shell: offline registration, install prompt, in-app updates, motion layer.
   Mirrors the Nilo Freelance v6 shell behavior, Arabic-only. */
(function () {
  'use strict';

  var VERSION = '1.1.0';

  function reducedMotion() {
    try { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }

  /* ---------- service worker: offline + updates ---------- */
  var refreshing = false;

  function showUpdateBanner() {
    if (document.getElementById('upd-banner')) return;
    var b = document.createElement('div');
    b.id = 'upd-banner'; b.className = 'upd-banner';
    b.innerHTML = '<span>يتوفر تحديث جديد للتطبيق.</span><button type="button" class="btn primary small" id="upd-go">حدّث الآن</button>';
    document.body.appendChild(b);
    document.getElementById('upd-go').addEventListener('click', function () {
      navigator.serviceWorker.getRegistration().then(function (reg) {
        if (reg && reg.waiting) { refreshing = true; reg.waiting.postMessage('SKIP_WAITING'); }
        else location.reload();
      });
    });
  }

  function watchReg(reg) {
    if (!reg) return;
    if (reg.waiting) showUpdateBanner();
    reg.addEventListener('updatefound', function () {
      var w = reg.installing; if (!w) return;
      w.addEventListener('statechange', function () {
        if (w.state === 'installed' && navigator.serviceWorker.controller) showUpdateBanner();
      });
    });
  }

  function initSW() {
    if (!('serviceWorker' in navigator) || location.protocol.indexOf('http') !== 0) return;
    navigator.serviceWorker.register('sw.js').then(function (reg) {
      watchReg(reg);
      reg.update().catch(function () {});
    }).catch(function () {});
    navigator.serviceWorker.addEventListener('controllerchange', function () { if (refreshing) location.reload(); });
    setInterval(function () {
      navigator.serviceWorker.getRegistration().then(function (reg) { if (reg) reg.update().catch(function () {}); }).catch(function () {});
    }, 30 * 60 * 1000);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) navigator.serviceWorker.getRegistration().then(function (reg) { if (reg) reg.update().catch(function () {}); }).catch(function () {});
    });
  }

  /* ---------- install prompt ---------- */
  var DISMISS_KEY = 'nf-install-dismissed', INSTALLED_KEY = 'nf-installed';
  var deferred = null;

  function isInstalled() {
    try {
      if (window.matchMedia && matchMedia('(display-mode: standalone)').matches) return true;
      if (window.navigator.standalone === true) return true;
      if (localStorage.getItem(INSTALLED_KEY) === '1') return true;
    } catch (e) {}
    return false;
  }
  function isDismissed() { try { return localStorage.getItem(DISMISS_KEY) === '1'; } catch (e) { return false; } }
  function isIOS() {
    var ua = navigator.userAgent || '';
    return /iPad|iPhone|iPod/.test(ua) || (ua.indexOf('Macintosh') > 0 && 'ontouchend' in document);
  }

  function hideInstallBanner() { var b = document.getElementById('install-banner'); if (b) b.remove(); }

  function showInstallBanner() {
    if (isInstalled() || isDismissed()) return false;
    if (document.getElementById('install-banner')) return true;
    var b = document.createElement('div');
    b.id = 'install-banner'; b.className = 'install-banner'; b.setAttribute('role', 'dialog');
    b.innerHTML =
      '<div class="ib-text"><b>ثبّت Nilo Finishes</b><small>مجانًا، يعمل دون اتصال، ولا يحتاج حسابًا.</small></div>' +
      '<button type="button" class="btn primary small" id="ib-now">تثبيت</button>' +
      '<button type="button" class="ib-x" id="ib-x" aria-label="إغلاق">×</button>';
    document.body.appendChild(b);
    document.getElementById('ib-x').addEventListener('click', function () {
      try { localStorage.setItem(DISMISS_KEY, '1'); } catch (e) {}
      hideInstallBanner();
    });
    document.getElementById('ib-now').addEventListener('click', function () {
      if (deferred) {
        var d = deferred; deferred = null;
        d.prompt();
        if (d.userChoice && d.userChoice.then) d.userChoice.then(function (r) { if (r && r.outcome === 'accepted') hideInstallBanner(); });
        return;
      }
      showHowTo();
    });
    return true;
  }

  function showHowTo() {
    hideInstallBanner();
    var steps = isIOS()
      ? ['افتح قائمة المشاركة في سفاري (زر المربع والسهم).', 'اختر «إضافة إلى الشاشة الرئيسية».', 'اضغط «إضافة».']
      : ['افتح قائمة المتصفح (النقاط الثلاث).', 'اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».', 'اضغط «تثبيت».'];
    var ov = document.createElement('div');
    ov.id = 'ib-howto';
    ov.style.cssText = 'position:fixed;inset:0;z-index:70;background:rgba(4,8,16,.7);display:flex;align-items:center;justify-content:center;padding:18px';
    ov.innerHTML = '<div class="card" style="max-width:420px;width:100%">' +
      '<div class="card-h"><h3>طريقة التثبيت</h3></div>' +
      '<ol class="ib-steps">' + steps.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>' +
      '<div style="margin-top:14px;text-align:left"><button type="button" class="btn primary small" id="ib-ok">فهمت</button></div></div>';
    document.body.appendChild(ov);
    function close() { ov.remove(); }
    document.getElementById('ib-ok').addEventListener('click', close);
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
  }

  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; showInstallBanner(); });
  window.addEventListener('appinstalled', function () {
    deferred = null;
    try { localStorage.setItem(INSTALLED_KEY, '1'); } catch (e) {}
    hideInstallBanner();
  });

  /* ---------- motion: count-up stats + bar fill (skipped under reduced motion) ---------- */
  function animateStats() {
    if (reducedMotion()) return;
    document.querySelectorAll('.content .stat b').forEach(function (el) {
      if (el.dataset.anim) return; el.dataset.anim = '1';
      var text = el.textContent, finals = [], orig = [];
      text.replace(/[\d,]+(\.\d+)?/g, function (m) { orig.push(m); finals.push(parseFloat(m.replace(/,/g, ''))); });
      if (!finals.length) return;
      var start = null, dur = 850;
      function fmtv(v, o) { var d = (o.split('.')[1] || '').length; return v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); }
      function frame(ts) {
        if (!start) start = ts;
        var k = Math.min(1, (ts - start) / dur), e = 1 - Math.pow(1 - k, 3), i = 0;
        el.textContent = text.replace(/[\d,]+(\.\d+)?/g, function () { var v = finals[i] * e; return fmtv(v, orig[i++]); });
        if (k < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    });
    document.querySelectorAll('.content .bar i').forEach(function (el) {
      if (el.dataset.anim) return; el.dataset.anim = '1';
      var w = el.style.width || '0%';
      el.style.transition = 'none'; el.style.width = '0';
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          el.style.transition = 'width .9s cubic-bezier(.2,.7,.2,1)';
          el.style.width = w;
        });
      });
    });
  }

  /* Run motion after every render: observe #app content swaps. */
  var appEl = document.getElementById('app');
  if (appEl && window.MutationObserver) {
    new MutationObserver(function () { animateStats(); }).observe(appEl, { childList: true });
  }

  /* ---------- about view: version + manual update check ---------- */
  function updatesCard() {
    return '<div class="card"><div class="card-h"><h3>التحديثات</h3></div>' +
      '<div class="kv"><span>الإصدار الحالي</span><b>v' + VERSION + '</b></div>' +
      '<p class="muted">يتحقق التطبيق من التحديثات تلقائيًا عند الفتح وكل ٣٠ دقيقة. بياناتك تبقى على جهازك مع كل تحديث.</p>' +
      '<button type="button" class="btn ghost" id="nf-check-updates">التحقق من التحديثات</button></div>';
  }

  function patchAbout() {
    if (typeof viewAbout !== 'function' || viewAbout._nfPatched) return;
    var orig = viewAbout;
    var patched = function () {
      var h = orig();
      var anchor = '<div class="card"><div class="card-h"><h3>من Nilowave Studio</h3></div>';
      return h.indexOf(anchor) >= 0 ? h.replace(anchor, updatesCard() + anchor) : h + updatesCard();
    };
    patched._nfPatched = true;
    viewAbout = patched;
  }

  document.addEventListener('click', function (e) {
    if (e.target && e.target.id === 'nf-check-updates') {
      var say = (typeof toast === 'function') ? toast : function () {};
      if (!('serviceWorker' in navigator)) { say('أنت على أحدث إصدار'); return; }
      say('جارٍ التحقق من التحديثات…');
      navigator.serviceWorker.getRegistration().then(function (reg) {
        if (!reg) { say('أنت على أحدث إصدار'); return; }
        var had = !!reg.waiting;
        reg.update().then(function () {
          setTimeout(function () {
            if (reg.waiting || had) showUpdateBanner(); else say('أنت على أحدث إصدار');
          }, 1500);
        }).catch(function () { say('أنت على أحدث إصدار'); });
      }).catch(function () { say('أنت على أحدث إصدار'); });
    }
  });

  /* ---------- boot ---------- */
  patchAbout();
  initSW();
  animateStats();
  setTimeout(showInstallBanner, 1800);
  /* If the first load landed on #/about before the patch, re-render once. */
  if (location.hash.replace(/^#\/?/, '') === 'about' && typeof route === 'function') route();

  window.NiloShell = {
    version: VERSION,
    showInstall: showInstallBanner,
    hideInstall: hideInstallBanner,
    isInstalled: isInstalled,
    isIOS: isIOS,
    reducedMotion: reducedMotion,
    native: function () { return !!deferred; },
    howTo: showHowTo,
    showUpdate: showUpdateBanner
  };
})();
