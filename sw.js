/* مسار — service worker.
   It only caches the app's own files, so the app opens with no connection when
   it is served over http (GitHub Pages). Opening index.html directly from the
   phone's files also works: every file is local, and the plan lives in
   localStorage. Bump CACHE when the files change. */

const CACHE = "masar-v1";
const FILES = [
  "./",
  "./index.html",
  "./css/app.css",
  "./js/data.js",
  "./js/engine.js",
  "./js/app.js",
  "./manifest.webmanifest"
];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request).then(function (hit) {
      return hit || fetch(e.request).then(function (res) {
        const copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        return res;
      }).catch(function () { return caches.match("./index.html"); });
    })
  );
});
