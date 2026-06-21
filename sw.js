/**
 * Service Worker — офлайн-кэш статики и страниц.
 */
const CACHE_NAME = 'abz24-v3';
const ASSETS = [
  './',
  './index.html',
  './rules.html',
  './admin.html',
  './css/styles.css',
  './js/storage.js',
  './js/data.js',
  './js/catalog.js',
  './js/forms.js',
  './js/calculator.js',
  './js/telegram.js',
  './js/main.js',
  './js/admin.js',
  './js/sw-register.js',
  './images/ski.svg',
  './images/snowboard.svg',
  './images/boots.svg',
  './images/accessories.svg',
  './images/clothing.svg',
  './images/kit.svg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  if (request.method !== 'GET') return;

  if (request.url.includes('api.telegram.org')) {
    event.respondWith(fetch(request));
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((response) => {
          if (response.ok && request.url.startsWith(self.location.origin)) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(() => cached);

      return cached || networkFetch;
    })
  );
});
