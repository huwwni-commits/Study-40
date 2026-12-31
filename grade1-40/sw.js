/** 1학년 40일 선행 서비스 워커: 오프라인에서도 홈 화면 앱처럼 열립니다. */
const CACHE = 'grade1-40-v22';
const IMG_CACHE = 'grade1-40-img-v1';
const FONT_CACHE = 'mirissok-fonts-v1';
const CORE = [
  "./",
  "./index.html",
  "./data.js",
  "./toon.js",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./apple-touch-icon.png"
];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('grade1-40-') === 0 && k !== CACHE && k !== IMG_CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // 글꼴(Google Fonts)은 런타임 캐시에 담아 오프라인에서도 보이게 해요.
  // 폰트 파일 자체 호스팅은 텍스트 파일만 올릴 수 있는 현재 배포 방식으로는 어려워요.
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(FONT_CACHE).then(function (c) {
      return c.match(req).then(function (cached) {
        const fresh = fetch(req).then(function (res) {
          if (res && (res.ok || res.type === 'opaque')) c.put(req, res.clone());
          return res;
        }).catch(function () { return cached; });
        return cached || fresh;
      });
    }));
    return;
  }
  if (url.origin !== location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(function (res) {
      const copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put('./index.html', copy); });
      return res;
    }).catch(function () { return caches.match('./index.html'); }));
    return;
  }
  // 웹툰 등 이미지는 런타임 캐시에 담아요(한 번 본 컷은 오프라인에서도 보여요).
  if (req.destination === 'image' || /\.(png|jpe?g|webp|gif|svg)$/i.test(url.pathname)) {
    e.respondWith(caches.open(IMG_CACHE).then(function (c) {
      return c.match(req, { ignoreSearch: true }).then(function (cached) {
        if (cached) return cached;
        return fetch(req).then(function (res) {
          if (res && res.ok) {
            c.put(req, res.clone());
            c.keys().then(function (keys) {
              if (keys.length > 160) keys.slice(0, keys.length - 160).forEach(function (k) { c.delete(k); });
            });
          }
          return res;
        });
      });
    }));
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
