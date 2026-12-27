/** 40일 영단어 탐험 (지호) 서비스 워커: 오프라인에서도 홈 화면 앱처럼 열립니다. */
const CACHE = 'jiho-vocab80-v4';
const CORE = [
  "./",
  "./index.html",
  "../miri/lock.js",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
  "./apple-touch-icon.png",
  "./audio/lesson.mp3",
  "./audio/grade.mp3",
  "./audio/uniform.mp3",
  "./audio/gym.mp3",
  "./audio/lunch.mp3",
  "./audio/group.mp3",
  "./audio/project.mp3",
  "./audio/presentation.mp3",
  "./audio/report.mp3",
  "./audio/rule.mp3",
  "./audio/calm.mp3",
  "./audio/worried.mp3",
  "./audio/surprised.mp3",
  "./audio/interested.mp3",
  "./audio/confident.mp3",
  "./audio/careful.mp3",
  "./audio/curious.mp3",
  "./audio/creative.mp3",
  "./audio/responsible.mp3",
  "./audio/patient.mp3",
  "./audio/tidy.mp3",
  "./audio/chore.mp3",
  "./audio/laundry.mp3",
  "./audio/dish.mp3",
  "./audio/trash.mp3",
  "./audio/recycle.mp3",
  "./audio/invite.mp3",
  "./audio/visit.mp3",
  "./audio/neighbor.mp3",
  "./audio/apartment.mp3",
  "./audio/city.mp3",
  "./audio/town.mp3",
  "./audio/country.mp3",
  "./audio/valley.mp3",
  "./audio/lake.mp3",
  "./audio/waterfall.mp3",
  "./audio/field.mp3",
  "./audio/beach.mp3",
  "./audio/cave.mp3",
  "./audio/planet.mp3",
  "./audio/energy.mp3",
  "./audio/electricity.mp3",
  "./audio/magnet.mp3",
  "./audio/gravity.mp3",
  "./audio/temperature.mp3",
  "./audio/liquid.mp3",
  "./audio/gas.mp3",
  "./audio/experiment.mp3",
  "./audio/microscope.mp3",
  "./audio/telescope.mp3",
  "./audio/insect.mp3",
  "./audio/butterfly.mp3",
  "./audio/ant.mp3",
  "./audio/bee.mp3",
  "./audio/seed.mp3",
  "./audio/root.mp3",
  "./audio/leaf.mp3",
  "./audio/branch.mp3",
  "./audio/nest.mp3",
  "./audio/feather.mp3",
  "./audio/breakfast.mp3",
  "./audio/dinner.mp3",
  "./audio/snack.mp3",
  "./audio/soup.mp3",
  "./audio/noodle.mp3",
  "./audio/vegetable.mp3",
  "./audio/fruit.mp3",
  "./audio/salt.mp3",
  "./audio/sugar.mp3",
  "./audio/bake.mp3",
  "./audio/travel.mp3",
  "./audio/airplane.mp3",
  "./audio/train.mp3",
  "./audio/ticket.mp3",
  "./audio/map.mp3",
  "./audio/compass.mp3",
  "./audio/hotel.mp3",
  "./audio/airport.mp3",
  "./audio/harbor.mp3",
  "./audio/direction.mp3"
];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('jiho-vocab80-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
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
