/* Offline cache: app shell only. No data ever leaves the device. */
const CACHE = 'nilo-finishes-v1.25.13';
const FILES = ['./', 'index.html', 'manifest.webmanifest',
  'css/app.css', 'css/theme.css', 'css/finishes.css',
  'js/data.js', 'js/data2.js', 'js/data3.js', 'js/data4.js', 'js/app3.js', 'js/home.js', 'js/app.js', 'js/app2.js', 'js/app4.js', 'js/app5.js', 'js/app6.js', 'js/app7.js', 'js/app8.js', 'js/app9.js', 'js/app10.js', 'js/app11.js', 'js/app12.js', 'js/app13.js', 'js/app14.js', 'js/app15.js', 'js/app16.js', 'js/app17.js', 'js/app18.js', 'js/app19.js', 'js/app20.js', 'js/app21.js', 'js/app22.js', 'js/vendor-qrcode.js', 'js/shell.js', 'js/paint.js',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable.svg', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png',
    'fonts/cormorant-garamond-latin-600-italic.woff2',
  'fonts/cormorant-garamond-latin-600-normal.woff2',
  'fonts/cormorant-garamond-latin-ext-600-italic.woff2',
  'fonts/cormorant-garamond-latin-ext-600-normal.woff2',
  'fonts/inter-latin-300-normal.woff2',
  'fonts/inter-latin-400-normal.woff2',
  'fonts/inter-latin-500-normal.woff2',
  'fonts/inter-latin-600-normal.woff2',
  'fonts/inter-latin-ext-300-normal.woff2',
  'fonts/inter-latin-ext-400-normal.woff2',
  'fonts/inter-latin-ext-500-normal.woff2',
  'fonts/inter-latin-ext-600-normal.woff2',
  'fonts/noto-sans-arabic-arabic-400-normal.woff2',
  'fonts/noto-sans-arabic-arabic-700-normal.woff2',
  'fonts/noto-sans-arabic-latin-400-normal.woff2',
  'fonts/noto-sans-arabic-latin-700-normal.woff2',
  'fonts/noto-sans-arabic-latin-ext-400-normal.woff2',
  'fonts/noto-sans-arabic-latin-ext-700-normal.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('message', e => { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r => r || fetch(e.request)));
});
