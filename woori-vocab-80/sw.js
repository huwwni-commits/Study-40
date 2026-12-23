/** 40일 영단어 탐험_김우리 서비스 워커: 오프라인에서도 홈 화면 앱처럼 열립니다. */
const CACHE = 'woori-vocab80-v1';
const CORE = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
  "./apple-touch-icon.png",
  "./audio/hello.mp3",
  "./audio/goodbye.mp3",
  "./audio/happy.mp3",
  "./audio/sad.mp3",
  "./audio/angry.mp3",
  "./audio/scared.mp3",
  "./audio/kind.mp3",
  "./audio/funny.mp3",
  "./audio/smile.mp3",
  "./audio/cry.mp3",
  "./audio/teacher.mp3",
  "./audio/student.mp3",
  "./audio/classroom.mp3",
  "./audio/desk.mp3",
  "./audio/pencil.mp3",
  "./audio/book.mp3",
  "./audio/homework.mp3",
  "./audio/test.mp3",
  "./audio/read.mp3",
  "./audio/write.mp3",
  "./audio/family.mp3",
  "./audio/home.mp3",
  "./audio/mother.mp3",
  "./audio/father.mp3",
  "./audio/brother.mp3",
  "./audio/sister.mp3",
  "./audio/kitchen.mp3",
  "./audio/bed.mp3",
  "./audio/wash.mp3",
  "./audio/sleep.mp3",
  "./audio/apple.mp3",
  "./audio/banana.mp3",
  "./audio/bread.mp3",
  "./audio/rice.mp3",
  "./audio/milk.mp3",
  "./audio/water.mp3",
  "./audio/sweet.mp3",
  "./audio/spicy.mp3",
  "./audio/cook.mp3",
  "./audio/eat.mp3",
  "./audio/school.mp3",
  "./audio/park.mp3",
  "./audio/hospital.mp3",
  "./audio/shop.mp3",
  "./audio/street.mp3",
  "./audio/bridge.mp3",
  "./audio/bus.mp3",
  "./audio/subway.mp3",
  "./audio/walk.mp3",
  "./audio/ride.mp3",
  "./audio/sunny.mp3",
  "./audio/rainy.mp3",
  "./audio/snow.mp3",
  "./audio/wind.mp3",
  "./audio/spring.mp3",
  "./audio/summer.mp3",
  "./audio/fall.mp3",
  "./audio/winter.mp3",
  "./audio/tree.mp3",
  "./audio/flower.mp3",
  "./audio/dog.mp3",
  "./audio/cat.mp3",
  "./audio/bird.mp3",
  "./audio/fish.mp3",
  "./audio/rabbit.mp3",
  "./audio/bear.mp3",
  "./audio/soccer.mp3",
  "./audio/game.mp3",
  "./audio/dance.mp3",
  "./audio/sing.mp3",
  "./audio/today.mp3",
  "./audio/tomorrow.mp3",
  "./audio/clock.mp3",
  "./audio/time.mp3",
  "./audio/meet.mp3",
  "./audio/help.mp3",
  "./audio/run.mp3",
  "./audio/jump.mp3",
  "./audio/open.mp3",
  "./audio/close.mp3"
];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('woori-vocab80-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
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
