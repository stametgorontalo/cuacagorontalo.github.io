/* Service worker Portal Cuaca Gorontalo: dashboard bisa dibuka saat sinyal hilang.
   Halaman & data selalu diambil baru dulu dari internet; salinan terakhir dipakai hanya bila offline. */
var CACHE = 'pcg-v1';
var SHELL = ['./', 'index.html', 'manifest.webmanifest?v=3', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'favicon-32.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET') return;
  var u = new URL(r.url);
  if (u.origin !== self.location.origin) return; /* data BMKG, peta, media sosial: langsung ke internet */
  e.respondWith(fetch(r).then(function (res) {
    if (res && res.ok && !/\.mp4$/i.test(u.pathname)) { var cp = res.clone(); caches.open(CACHE).then(function (c) { c.put(r, cp); }); }
    return res;
  }).catch(function () {
    return caches.match(r, { ignoreSearch: true }).then(function (m) { return m || (r.mode === 'navigate' ? caches.match('index.html') : undefined); });
  }));
});
