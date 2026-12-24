// Offline support. Network first (so updates always arrive), saved copy when offline.
// Bump CACHE when files change.
const CACHE = 'tcf-french-v4.0.3';
const CORE = ['./', 'index.html', 'styles.css', 'manifest.webmanifest', 'firebase-config.js',
  'js/app.js', 'js/store.js', 'js/content.js', 'js/speech.js', 'js/scoring.js', 'js/ui.js', 'js/tap.js', 'js/v2.js', 'js/drills.js', 'js/recorder.js', 'js/help.js', 'js/path.js', 'js/zero.js', 'js/icons.js', 'js/say.js', 'js/learn.js', 'js/build.js', 'js/scenes.js', 'js/ear.js', 'js/feed.js',
  'fonts/atkinson-hyperlegible-next-latin-wght-normal.woff2', 'fonts/atkinson-hyperlegible-next-latin-ext-wght-normal.woff2',
  'vendor/ts-fsrs.js', 'vendor/firebase.js', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
  'data/manifest.json', 'data/credits.html'];
// 'reload' skips the browser's own HTTP cache, so a new version never stores old files.
const fresh = u => new Request(u, { cache: 'reload' });

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(CORE.map(fresh));
    const man = await (await fetch('data/manifest.json', { cache: 'no-store' })).json();
    const files = [man.words, man.placement, man.speaking, man.writing, ...man.listening, ...man.reading, ...man.mocks];
    await c.addAll(files.map(fresh));
    // Version 2 files are optional: cache the ones that exist.
    await Promise.allSettled(Object.values(man.v2 || {}).map(f => c.add(fresh(f))));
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
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 4000);
      const r = await fetch(e.request, { cache: 'no-cache', signal: ctrl.signal });
      clearTimeout(t);
      if (r.status === 200) cache.put(e.request, r.clone());
      return r;
    } catch {
      return (await cache.match(e.request, { ignoreSearch: true })) || Response.error();
    }
  })());
});
