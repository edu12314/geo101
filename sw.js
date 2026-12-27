const CACHE = 'geo101-v1';
const CORE = ['./', 'index.html', 'assets/style.css', 'assets/app.js', 'assets/quiz.js',
              'data/units.js', 'data/quiz.js', 'data/glossary.js', 'data/predicted.js', 'data/sheet.js',
              'manifest.json',
              'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
              'icons/favicon-32.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(
    ks.filter(k => k !== CACHE).map(k => caches.delete(k))
  )).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html')))
  );
});
