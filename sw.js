/* 미니마작 service worker — 오프라인 캐시.
   이 파일은 index.html과 같은 폴더(사이트 루트)에 있어야 해요.
   HTML은 네트워크 우선이라 업데이트가 바로 반영되고,
   이미지·스크립트 같은 자산은 캐시 우선 + 백그라운드 갱신이에요.
   캐릭터 이미지는 assets/img-*.js 텍스트 파일에 base64로 내장돼 있어
   index.html·sw.js·assets의 텍스트 파일만으로 GitHub 자동 배포가 돼요. */
'use strict';

var CACHE_NAME = 'mini-mahjong-v5';
var CORE_ASSETS = [
  './',
  './index.html',
  './assets/manifest.webmanifest',
  './assets/icon.svg',
  './assets/img-main.js',
  './assets/img-chars-a.js',
  './assets/img-chars-b.js',
  './assets/three.min.js'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      /* 자산이 인라인된 단일 파일 패키징에서도 설치가 실패하지 않게
         파일별로 따로 캐시하고 없는 파일은 건너뛴다 */
      return Promise.all(CORE_ASSETS.map(function (url) {
        return cache.add(url).catch(function () { /* 없는 자산은 무시 */ });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        return key === CACHE_NAME ? null : caches.delete(key);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  var isPage = req.mode === 'navigate' ||
    url.pathname.endsWith('/') || url.pathname.endsWith('.html');

  if (isPage) {
    /* 네트워크 우선 + no-store: HTTP 캐시(GitHub Pages max-age)까지 우회해
       배포 직후에도 항상 최신 index.html, 오프라인이면 캐시 */
    event.respondWith(
      fetch(req, { cache: 'no-store' }).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE_NAME).then(function (cache) { cache.put('./index.html', copy); });
        return res;
      }).catch(function () {
        return caches.match('./index.html', { ignoreSearch: true })
          .then(function (hit) { return hit || caches.match('./', { ignoreSearch: true }); });
      })
    );
    return;
  }

  /* 자산: 캐시 우선으로 바로 보여주고, 뒤에서 최신본으로 갱신 */
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      var network = fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE_NAME).then(function (cache) { cache.put(req, copy); });
        }
        return res;
      }).catch(function () { return hit; });
      return hit || network;
    })
  );
});
