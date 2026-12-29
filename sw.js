// Service Worker for UPSIConnect+ Online & Offline Hybrid PWA (iOS & Desktop Edition)
const CACHE_NAME = 'upsiconnect-ios-v12';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './js/app.js',
  './js/state.js',
  './js/audio.js',
  './js/data/initialData.js',
  './js/data/i18n.js',
  './js/data/quizBank.js',
  './manifest.json'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((k) => {
          if (k !== CACHE_NAME) return caches.delete(k);
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Network-First strategy for online freshness (Option 3 Tunnel & Vite Hosting) with offline fallback
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);

  // Never intercept dynamic backend API requests or HTML5 audio byte-range streams
  if (url.pathname.startsWith('/api/') || e.request.headers.has('range')) {
    return;
  }

  if (e.request.method !== 'GET') {
    return;
  }

  e.respondWith(
    fetch(e.request)
      .then((networkRes) => {
        if (networkRes && networkRes.status === 200 && url.origin === self.location.origin) {
          const clone = networkRes.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(e.request, clone));
        }
        return networkRes;
      })
      .catch(() => caches.match(e.request).then((cached) => cached || caches.match('./index.html')))
  );
});
