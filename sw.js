const CACHE_NAME = 'cindy-timer-pwa-v44.2';
const MEDIA_CACHE = 'cindy-media-v2';
const MEDIA_HOSTS = ['cdn.jsdelivr.net', 'exercise-dataset.com', 'previews.movekit.com'];
const ASSETS = [
  './',
  './index.html','./anatomy.js','./studio.css','./core.js','./training.js','./diary.js','./coach.js','./progress.js','./storage.js','./motion.js','./foods.js','./studio.js','./model.js','./three.core.js','./three.module.js',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './icon.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => (key.startsWith('cindy-timer-pwa-') || key.startsWith('cindy-media-')) && key !== CACHE_NAME && key !== MEDIA_CACHE).map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if(url.pathname.includes('/api/') || event.request.headers.has('Authorization')) return;
  if (url.origin !== self.location.origin) {
    // Exercise GIFs/images and the exercise index: cache-first so they keep working offline after one visit.
    // (Videos are not cached: browsers request them in byte ranges, which the cache cannot store.)
    if (MEDIA_HOSTS.includes(url.hostname) && (event.request.destination === 'image' || event.request.destination === 'empty')) {
      event.respondWith(
        caches.open(MEDIA_CACHE).then((cache) =>
          cache.match(event.request).then((hit) => {
            if (hit) return hit;
            return fetch(event.request).then((res) => {
              if (res && (res.ok || res.type === 'opaque')) cache.put(event.request, res.clone());
              return res;
            }).catch(() => hit);
          })
        )
      );
    }
    return;
  }
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((response) => {
          if (!response || response.status !== 200 || response.type !== 'basic') {
            return response;
          }
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          return response;
        })
        .catch(() => event.request.mode==='navigate'?caches.match('./index.html'):Response.error());
    })
  );
});
