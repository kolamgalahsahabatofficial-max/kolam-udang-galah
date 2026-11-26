const CACHE_NAME = 'udang-sahabat-v22'; // Naikkan version
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './style.css',       // Pastikan nama fail ni .css
  './app.js',
  './inventori.js',
  './resit.js',
  './gaji.js',
  './excel.js',
  './invoice.js',
  './firebase-config.js',
  './847a8651-252b-49c7-a5d9-71d8ee8d3ffa.jpeg' // Gambar logo
];

// Install: Simpan fail-fail ke dalam phone
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

// Activate: Buang cache lama
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

// Fetch: Network First
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, clone);
        });
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
