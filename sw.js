const CACHE_NAME = 'focus-music';

const APP_FILES = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './favicon.svg',
  './hero.jpg',
  './mixer.jpg',
  './og.jpg',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_FILES))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);

  if (request.method !== 'GET' || url.origin !== self.location.origin) {
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);

    try {
      const response = await fetch(request, { cache: 'no-cache' });

      if (response.ok && response.type === 'basic') {
        await cache.put(request, response.clone());
      }

      return response;
    } catch (error) {
      const cached = await cache.match(request);

      if (cached) {
        return cached;
      }

      if (request.mode === 'navigate') {
        return (await cache.match('./index.html')) || Response.error();
      }

      return Response.error();
    }
  })());
});
