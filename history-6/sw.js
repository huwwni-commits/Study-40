/** 지호의 역사 탐험 서비스 워커: 오프라인에서도 홈 화면 앱처럼 열립니다. */
const CACHE = 'history6-v2';
const CORE = [
  "./",
  "./index.html",
  "./data.js",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./apple-touch-icon.png",
  "./assets/bg/cover.webp",
  "./assets/bg/ep1-cave.webp",
  "./assets/bg/ep1-village.webp",
  "./assets/bg/ep2-bronze.webp",
  "./assets/bg/ep2-dangun.webp",
  "./assets/bg/ep3-baekje.webp",
  "./assets/bg/ep3-goguryeo.webp",
  "./assets/bg/ep3-stele.webp",
  "./assets/bg/ep4-bulguk.webp",
  "./assets/bg/ep4-daewang.webp",
  "./assets/bg/ep4-gyeongju.webp",
  "./assets/bg/ep4-wolji.webp",
  "./assets/bg/ep5-celadon.webp",
  "./assets/bg/ep5-goryeo.webp",
  "./assets/bg/ep5-tripitaka.webp",
  "./assets/bg/ep6-cannon.webp",
  "./assets/bg/ep6-gongmin.webp",
  "./assets/bg/ep10-cheongsanri.webp",
  "./assets/bg/ep10-march.webp",
  "./assets/bg/ep10-provisional.webp",
  "./assets/bg/ep11-armistice.webp",
  "./assets/bg/ep11-gwangbok.webp",
  "./assets/bg/ep11-incheon.webp",
  "./assets/bg/ep12-hangang.webp",
  "./assets/bg/ep12-minjuhwa.webp",
  "./assets/bg/ep12-olympic.webp",
  "./assets/bg/ep7-hanyang.webp",
  "./assets/bg/ep7-hunmin.webp",
  "./assets/bg/ep7-jangyeongsil.webp",
  "./assets/bg/ep8-hwaseong.webp",
  "./assets/bg/ep8-namhansanseong.webp",
  "./assets/bg/ep8-turtle.webp",
  "./assets/bg/ep9-donghak.webp",
  "./assets/bg/ep9-ganghwa.webp",
  "./assets/bg/ep9-hwangje.webp",
  "./assets/cards/ep1.webp",
  "./assets/cards/ep2.webp",
  "./assets/cards/ep3.webp",
  "./assets/cards/ep4.webp",
  "./assets/cards/ep5.webp",
  "./assets/cards/ep6.webp",
  "./assets/cards/ep10.webp",
  "./assets/cards/ep11.webp",
  "./assets/cards/ep12.webp",
  "./assets/cards/ep7.webp",
  "./assets/cards/ep8.webp",
  "./assets/cards/ep9.webp",
  "./assets/ch/duo_cheer.webp",
  "./assets/ch/duo_show.webp",
  "./assets/ch/duo_wow.webp",
  "./assets/ch/react_frown.webp",
  "./assets/ch/react_smile.webp"
];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('history6-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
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
