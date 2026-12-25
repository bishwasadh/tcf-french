// Offline support. The saved copy is used first, so the app opens at once, also with a weak signal or none.
// New files arrive ONLY when CACHE changes: raise it here and VERSION in js/app.js together (tools/check.py compares them).
const CACHE = 'tcf-french-v5.67.0';
// Voice clips stay saved when the app updates. A changed clip gets a new file name.
const VOICE = 'tcf-voice';
// The speech checker (59 MB) has its own box too. js/hear-worker.js fills it, only when the learner asks for it.
const HEAR = 'tcf-hear-1';
async function voiceFile(e) {
  const c = await caches.open(VOICE); const u = e.request.url.split('?')[0]; let r = await c.match(u);
  if (!r) { r = await fetch(u); if (r.status !== 200) return r; await c.put(u, r.clone()); }
  const m = /^bytes=(\d+)-(\d*)$/.exec(e.request.headers.get('range') || ''); if (!m) return r;
  const b = await r.arrayBuffer(); const a = +m[1], z = Math.min(m[2] ? +m[2] : b.byteLength - 1, b.byteLength - 1);   // iPhones ask for parts of a file
  if (a > z) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${b.byteLength}` } });
  return new Response(b.slice(a, z + 1), { status: 206, headers: { 'Content-Type': 'audio/mpeg', 'Content-Length': String(z - a + 1), 'Content-Range': `bytes ${a}-${z}/${b.byteLength}`, 'Accept-Ranges': 'bytes' } });
}
const CORE = ['./', 'index.html', 'styles.css', 'look.css', 'charts.css', 'search.css', 'mock.css', 'feedback.css', 'manifest.webmanifest', 'firebase-config.js',
  'js/app.js', 'js/art-talk.js', 'js/art-cards.js', 'js/typing.js', 'js/ownwords.js', 'js/cast.js', 'js/onair.js', 'js/host.js', 'js/papers.js', 'js/store.js', 'js/content.js', 'js/speech.js', 'js/scoring.js', 'js/ui.js', 'js/art.js', 'js/social.js', 'js/motion.js', 'js/road.js', 'js/dayplan.js', 'js/ding.js', 'js/wave.js', 'js/owl.js', 'js/tap.js', 'js/v2.js', 'js/drills.js', 'js/recorder.js', 'js/help.js', 'js/path.js', 'js/zero.js', 'js/middle.js', 'js/hours.js', 'js/stories.js', 'js/talks.js', 'js/exam.js', 'js/ladder.js', 'js/firstear.js', 'js/examfr.js', 'js/repair.js', 'js/join.js', 'js/typical.js', 'js/themes.js', 'js/icons.js', 'js/say.js', 'js/learn.js', 'js/build.js', 'js/scenes.js', 'js/ear.js', 'js/feed.js', 'js/practice.js', 'js/recbox.js', 'js/search.js', 'js/charts.js', 'js/tricky.js', 'js/grammar.js', 'js/mock.js', 'js/ask.js', 'js/feedback.js', 'js/marking.js', 'js/sounds-like.js', 'js/hear.js', 'js/hear-worker.js', 'js/long.js', 'js/readsteps.js', 'js/verbs.js', 'js/verbforms.js', 'js/keys.js', 'js/write.js', 'js/about.js', 'js/opinion.js', 'js/aloud.js', 'js/recordings.js', 'js/art-more.js', 'js/sets.js', 'js/asked.js',
  'fonts/atkinson-hyperlegible-next-latin-wght-normal.woff2', 'fonts/atkinson-hyperlegible-next-latin-ext-wght-normal.woff2',
  'fonts/figtree-latin-wght-normal.woff2', 'fonts/figtree-latin-ext-wght-normal.woff2',
  'vendor/ts-fsrs.js', 'vendor/firebase.js', 'vendor/ort.wasm.bundle.min.mjs', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
  'data/manifest.json', 'data/credits.html'];
// 'reload' skips the browser's own HTTP cache and ?v= skips old copies on GitHub's servers, so a new version never stores old files.
async function keep(c, u) {
  const r = await fetch(new Request(`${u}?v=${CACHE}`, { cache: 'reload' })); if (!r.ok) throw new Error(`${u}: ${r.status}`);
  if (u === 'js/app.js' && !(await r.clone().text()).includes(`VERSION = '${CACHE.replace(/^.*-v/, '')}'`)) throw new Error('The new version is not complete yet');   // stay on the old one, try again next time
  await c.put(u, r);
}
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.all(CORE.map(u => keep(c, u)));
    const man = await (await c.match('data/manifest.json')).json();
    const files = [man.words, man.placement, man.speaking, man.writing, ...man.listening, ...man.reading, ...man.mocks];
    await Promise.all(files.map(u => keep(c, u)));
    // Version 2 files are optional: cache the ones that exist.
    await Promise.allSettled([...Object.values(man.v2 || {}), ...Object.values(man.later || {})].map(u => keep(c, u)));
    self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE && k !== VOICE && k !== HEAR) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // Firebase etc. go straight to the network
  if (url.pathname.includes('/data/hear/')) return;
  if (url.pathname.includes('/data/voice/')) { e.respondWith(voiceFile(e).catch(() => Response.error())); return; }
  e.respondWith((async () => {
    const cache = await caches.open(CACHE); const saved = await cache.match(e.request) || await cache.match(e.request, { ignoreSearch: true });      // the exact address is found faster
    if (saved && !e.request.headers.has('range')) return saved;                     // iPhones want sound files in parts: only the network can do that here
    try { const r = await fetch(e.request); if (r.status === 200) cache.put(e.request, r.clone()); return r; } catch { return saved || Response.error(); }
  })());
});
