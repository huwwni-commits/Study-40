/** 40일 국어 탐험 서비스 워커: 오프라인에서도 홈 화면 앱처럼 열립니다. */
const CACHE = 'korean40-v6';
const CORE = [
  "./",
  "./index.html",
  "../miri/lock.js",
  "../miri/kids.js",
  "./assets/ch/face_naeun.png",
  "./toon.js",
  "./data.js",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./apple-touch-icon.png",
  "./assets/bg/computer.jpg",
  "./assets/bg/desk.jpg",
  "./assets/bg/library.jpg",
  "./assets/bg/museum.jpg",
  "./assets/bg/night.jpg",
  "./assets/bg/park.jpg",
  "./assets/bg/stage.jpg",
  "./assets/bg/table.jpg",
  "./assets/ch/buddy_base.png",
  "./assets/ch/cheer.png",
  "./assets/ch/face_buddy.png",
  "./assets/ch/face_jiho.png",
  "./assets/ch/jiho_base.png",
  "./assets/ch/jiho_cheer.png",
  "./assets/ch/jiho_think.png",
  "./assets/ch/jiho_wow.png",
  "./assets/ch/look.png",
  "./assets/ch/map.png",
  "./assets/ch/point.png",
  "./assets/ch/pray.png",
  "./assets/ch/react_frown.png",
  "./assets/ch/react_smile.png",
  "./assets/ch/show.png",
  "./assets/ch/wow.png"
];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('korean40-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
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
