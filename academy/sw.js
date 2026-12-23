/* 킹아카데미 서비스 워커 — 앱 껍데기를 캐시해 오프라인에서도 실행
 * GitHub Pages의 /킹-language-app/academy/ 하위 경로에서도 동작하도록 상대 경로를 씁니다.
 */
var CACHE_NAME = "kinglingo-academy-v5";
var ASSETS = [
  "./",
  "./index.html",
  "./css/academy.css",
  "./js/data.js",
  "./js/data-science.js",
  "./js/data-social.js",
  "./js/data-history.js",
  "./js/data-linked.js",
  "./js/data-spots.js",
  "./js/data-reading.js",
  "./js/data-plato.js",
  "./js/data-classday.js",
  "./js/data-v4.js",
  "./js/data-livedu.js",
  "./js/plato.js",
  "./js/classday.js",
  "./js/v4.js",
  "./js/livedu.js",
  "./js/store.js",
  "./js/app.js",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-180.png",
  "./icon-maskable-512.png"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return Promise.all(ASSETS.map(function (url) {
        return fetch(url, { cache: "reload" }).then(function (response) {
          if (response && response.ok) return cache.put(url, response);
          return null;
        }).catch(function () { return null; });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        if (key !== CACHE_NAME && key.indexOf("kinglingo-academy") === 0) return caches.delete(key);
        return null;
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  var request = event.request;
  if (request.method !== "GET") return;
  var url;
  try { url = new URL(request.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(request).then(function (hit) {
      if (hit) {
        // 뒤에서 새 버전을 받아 두고, 다음 실행부터 씁니다.
        fetch(request).then(function (response) {
          if (response && response.ok) caches.open(CACHE_NAME).then(function (c) { c.put(request, response.clone()); });
        }).catch(function () { return null; });
        return hit;
      }
      return fetch(request).then(function (response) {
        if (response && response.ok && response.type === "basic") {
          caches.open(CACHE_NAME).then(function (c) { c.put(request, response.clone()); });
        }
        return response;
      }).catch(function () {
        return caches.match("./index.html");
      });
    })
  );
});
