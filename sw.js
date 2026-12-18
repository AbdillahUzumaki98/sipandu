/* sw.js — Service worker SIPANDU: aset statis cache-dulu + segarkan di latar; navigasi jaringan-dulu dengan cadangan offline.
   API Google Apps Script TIDAK PERNAH di-cache. Naikkan VERSI setiap rilis. */
var VERSI = 'sipandu-v1.0.29';
var ASET = ['./', './index.html', './css/app.css', './js/config.js', './js/ikon.js', './js/inti.js', './js/hal-umum.js', './js/hal-desk.js', './js/hal-hadir.js', './js/hal-geo.js', './js/hal-aspirasi.js', './js/hal-epss.js', './js/hal-ttd.js', './js/qr.js', './js/hal-data.js',
  './js/hal-ba.js', './js/hal-admin.js', './js/logika.js', './js/xlsx.js', './manifest.webmanifest', './img/favicon.svg', './img/icon-192.png', './img/icon-512.png', './img/lambang-kediri.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSI).then(function (c) { return c.addAll(ASET.map(function (u) { return new Request(u, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== VERSI; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  if (/(^|\.)script\.google(usercontent)?\.com$/.test(url.hostname)) return;              // API Apps Script: selalu jaringan, tidak pernah di-cache
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(function (r) { var salin = r.clone(); caches.open(VERSI).then(function (c) { c.put('./index.html', salin); }); return r; })
      .catch(function () { return caches.match('./index.html'); }));
    return;
  }
  var font = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (url.origin !== location.origin && !font) return;
  e.respondWith(caches.open(VERSI).then(function (c) {
    // cocokkan alamat persis (termasuk ?v=): berkas versi baru tidak pernah dilayani dari cache versi lama
    return c.match(req).then(function (ada) {
      var jaringan = fetch(req).then(function (r) { if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone()); return r; })
        .catch(function () { return ada || (font ? undefined : c.match(req, { ignoreSearch: true })); });   // luring: pakai salinan apa pun yang ada
      return ada || jaringan;
    });
  }));
});
