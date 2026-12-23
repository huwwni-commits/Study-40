/** 40일 과학 탐구_김우리 서비스 워커: 오프라인에서도 홈 화면 앱처럼 열립니다. */
const CACHE = 'woori-science40-v1';
const CORE = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
  "./apple-touch-icon.png",
  "./assets/react_smile.webp",
  "./assets/react_frown.webp",
  "./assets/illus/sci_u1a.webp",
  "./assets/illus/sci_u1b.webp",
  "./assets/illus/sci_u2a.webp",
  "./assets/illus/sci_u2b.webp",
  "./assets/illus/sci_u3a.webp",
  "./assets/illus/sci_u3b.webp",
  "./assets/illus/sci_u4a.webp",
  "./assets/illus/sci_u4b.webp"
];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('woori-science40-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(function (res) {
      const copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put('./index.html', copy); });
      return res;
    }).catch(function () { return caches.match('./index.html'); }));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(function (cached) {
    const fresh = fetch(req).then(function (res) {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
      return res;
    }).catch(function () { return cached; });
    return cached || fresh;
  }));
});
