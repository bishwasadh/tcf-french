// Offline cache. Bump CACHE when files change so phones pick up the new version.
const CACHE = 'tcf-french-v1.0.6';
const CORE = ['./', 'index.html', 'styles.css', 'manifest.webmanifest', 'firebase-config.js',
  'js/app.js', 'js/store.js', 'js/content.js', 'js/speech.js', 'js/scoring.js',
  'vendor/ts-fsrs.js', 'vendor/firebase.js', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
  'data/manifest.json', 'data/credits.html'];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(CORE);
    const man = await (await fetch('data/manifest.json', { cache: 'no-store' })).json();
    const files = [man.words, man.placement, man.speaking, man.writing, ...man.listening, ...man.reading, ...man.mocks];
    await c.addAll(files);
    self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // Firebase etc. go straight to the network
  // Content files: network first (to get new batches), cache as fallback. Everything else: cache first.
  if (url.pathname.includes('/data/')) {
    e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request)));
  } else {
    e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
  }
});
