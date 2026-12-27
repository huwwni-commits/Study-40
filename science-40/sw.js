/** 40일 과학 탐구 서비스 워커: 오프라인에서도 홈 화면 앱처럼 열립니다. */
const CACHE = 'science40-v6';
const CORE = [
  "./",
  "./index.html",
  "../miri/lock.js",
  "../miri/kids.js",
  "./girl_ask.webp",
  "./girl_wow.webp",
  "./girl_cheer.webp",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./apple-touch-icon.png",
  "./bg_toon_01_strata.webp",
  "./bg_toon_02_sedimentary.webp",
  "./bg_toon_03_fossil_dig.webp",
  "./bg_toon_04_fossil_museum.webp",
  "./bg_toon_05_light_shadow.webp",
  "./bg_toon_06_mirror.webp",
  "./bg_toon_07_refraction_lens.webp",
  "./bg_toon_08_dissolve_lab.webp",
  "./bg_toon_09_dissolve_more.webp",
  "./bg_toon_10_bones_muscles.webp",
  "./bg_toon_11_body_organs.webp",
  "./bg_toon_12_review.webp",
  "./boy_ask.webp",
  "./boy_cheer.webp",
  "./boy_wow.webp",
  "./munchi_cheer.webp",
  "./munchi_explain.webp",
  "./munchi_look.webp",
  "./munchi_show.webp",
  "./munchi_wow.webp",
  "./react_smile.webp",
  "./react_frown.webp"
];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('science40-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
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
