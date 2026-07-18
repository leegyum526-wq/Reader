// 무드리더 서비스 워커 — 오프라인에서도 앱이 열리도록 핵심 파일을 캐시합니다.
// (file:// 로 직접 열었을 때는 브라우저 제약으로 등록되지 않는 게 정상입니다.
//  실제 https 주소로 호스팅했을 때만 동작합니다.)

const CACHE_NAME = 'mood-reader-cache-v1';
const CORE_ASSETS = [
  './',
  './mood-reader-app.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .catch(() => {}) // 일부 자산이 없어도 설치 자체는 실패하지 않도록
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        // 같은 출처의 성공 응답만 캐시에 추가로 저장 (안전하게)
        if (response && response.status === 200 && response.type === 'basic') {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      }).catch(() => cached);
    })
  );
});
