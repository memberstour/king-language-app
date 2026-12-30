/* 킹성경 서비스 워커 — 앱 껍데기·사전·병음표를 미리 캐시하고, 책별 본문은 읽을 때 캐시합니다.
 * GitHub Pages의 /king-language-app/bible/ 하위 경로에서도 동작하도록 모두 상대 경로를 씁니다.
 */
var CACHE_NAME = "kingbible-v1";
var ASSETS = [
  "./",
  "./index.html",
  "./css/styles.css",
  "./js/featured.js",
  "./js/app.js",
  "./manifest.json",
  "./data/index.json",
  "./data/dict-en.json",
  "./data/dict-zh.json",
  "./data/pinyin.json",
  "./icon-180.png",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      // 브라우저 HTTP 캐시에 남은 예전 파일을 쓰지 않도록 새로 받아 둡니다.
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
        if (key === CACHE_NAME) return null;
        // 킹성경 캐시만 지웁니다 (다른 앱 캐시는 건드리지 않음)
        if (key.indexOf("kingbible-") === 0) return caches.delete(key);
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
  if (url.pathname.indexOf("/bible/") < 0) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).then(function (response) {
        var copy = response.clone();
        caches.open(CACHE_NAME).then(function (cache) { cache.put("./index.html", copy); });
        return response;
      }).catch(function () {
        return caches.match("./index.html").then(function (hit) { return hit || caches.match("./"); });
      })
    );
    return;
  }

  // 정적 자산·본문 JSON 모두 캐시 우선, 뒤에서 새 파일을 받아 둡니다.
  event.respondWith(
    caches.match(request).then(function (hit) {
      var network = fetch(request, { cache: "no-cache" }).then(function (response) {
        if (response && response.ok) {
          var copy = response.clone();
          caches.open(CACHE_NAME).then(function (cache) { cache.put(request, copy); });
        }
        return response;
      }).catch(function () { return hit; });
      return hit || network;
    })
  );
});
