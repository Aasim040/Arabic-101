// Makes the app work offline. Fresh files win when there's a connection; the cache is the fallback.
const CACHE = 'arabic101-v9';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css',
  'fonts/noto-naskh-arabic-arabic-wght-normal.woff2', 'fonts/readex-pro-latin-wght-normal.woff2', 'fonts/readex-pro-latin-ext-wght-normal.woff2',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
  'js/main.js', 'js/views.js', 'js/player.js', 'js/ui.js', 'js/dom.js', 'js/arabic.js', 'js/speech.js', 'js/listen.js', 'js/effects.js', 'js/learn.js', 'js/srs.js', 'js/store.js', 'js/exercises.js',
  'js/content/index.js', 'js/content/letters.js', 'js/content/units-a1.js', 'js/content/units-a2.js', 'js/content/extras.js', 'js/content/guide.js', 'js/content/clips.js',
  'js/vendor/ts-fsrs.mjs',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('arabic101-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  event.respondWith(fetch(request)
    .then((response) => {
      if (response.ok) {
        const copy = response.clone();
        event.waitUntil(caches.open(CACHE).then((cache) => cache.put(request, copy)));
      }
      return response;
    })
    .catch(async () => (await caches.match(request, { ignoreSearch: true })) || Response.error()));
});
