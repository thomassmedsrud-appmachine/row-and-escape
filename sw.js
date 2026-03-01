// Row & Escape – Service Worker
const CACHE_NAME = 'row-escape-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/styles.css',
  '/manifest.json',
  '/icons/icon-192.svg',
  '/icons/icon-512.svg',
  '/js/main.js',
  '/js/config.js',
  '/js/storage.js',
  '/js/audio.js',
  '/js/input.js',
  '/js/particles.js',
  '/js/entities.js',
  '/js/skills.js',
  '/js/levels.js',
  '/js/renderer.js',
  '/js/game.js',
  '/js/ui.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  e.respondWith(
    caches.match(e.request).then((cached) => cached || fetch(e.request))
  );
});
