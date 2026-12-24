// Offline support. Network first (so updates always arrive), saved copy when offline.
// Bump CACHE when files change.
const CACHE = 'tcf-french-v4.1.0';
// Voice clips stay saved when the app updates. A changed clip gets a new file name.
const VOICE = 'tcf-voice';
async function voiceFile(e) {
  const c = await caches.open(VOICE); const u = e.request.url.split('?')[0]; let r = await c.match(u);
  if (!r) { r = await fetch(u); if (r.status !== 200) return r; await c.put(u, r.clone()); }
  const m = /^bytes=(\d+)-(\d*)$/.exec(e.request.headers.get('range') || ''); if (!m) return r;
  const b = await r.arrayBuffer(); const a = +m[1], z = Math.min(m[2] ? +m[2] : b.byteLength - 1, b.byteLength - 1);   // iPhones ask for parts of a file
  if (a > z) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${b.byteLength}` } });
  return new Response(b.slice(a, z + 1), { status: 206, headers: { 'Content-Type': 'audio/mpeg', 'Content-Length': String(z - a + 1), 'Content-Range': `bytes ${a}-${z}/${b.byteLength}`, 'Accept-Ranges': 'bytes' } });
}
const CORE = ['./', 'index.html', 'styles.css', 'look.css', 'manifest.webmanifest', 'firebase-config.js',
  'js/app.js', 'js/store.js', 'js/content.js', 'js/speech.js', 'js/scoring.js', 'js/ui.js', 'js/motion.js', 'js/art.js', 'js/tap.js', 'js/v2.js', 'js/drills.js', 'js/recorder.js', 'js/help.js', 'js/path.js', 'js/zero.js', 'js/icons.js', 'js/say.js', 'js/learn.js', 'js/build.js', 'js/scenes.js', 'js/ear.js', 'js/feed.js', 'js/practice.js', 'js/recbox.js',
  'fonts/atkinson-hyperlegible-next-latin-wght-normal.woff2', 'fonts/atkinson-hyperlegible-next-latin-ext-wght-normal.woff2',
  'fonts/gabarito-latin-wght-normal.woff2', 'fonts/gabarito-latin-ext-wght-normal.woff2',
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
    for (const k of await caches.keys()) if (k !== CACHE && k !== VOICE) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // Firebase etc. go straight to the network
  if (url.pathname.includes('/data/voice/')) { e.respondWith(voiceFile(e).catch(() => Response.error())); return; }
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
