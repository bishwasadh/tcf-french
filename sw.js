// Offline support. The saved copy is used first, so the app opens at once, also with a weak signal or none.
// New files arrive ONLY when CACHE changes: raise it here and VERSION in js/app.js together (tools/check.py compares them).
const CACHE = 'tcf-french-v5.211.0';
// Voice clips stay saved when the app updates. A changed clip gets a new file name.
const VOICE = 'tcf-voice';
// The speech checker (35 MB) has its own box too. js/hear-worker.js fills it, only when the learner asks for it.
const HEAR = 'tcf-hear-2';
const HEAR_OLD = 'tcf-hear-1';      // stays until the new one has arrived (js/hear.js)
// Real-looking pictures: they stay saved when the app updates, a changed picture gets a new file name. js/people.js asks for them one by one.
const PIC = 'tcf-pic';
// Saves a file without waiting for trouble: when the storage of the phone is full the sound or picture is still used, only not kept.
const store = (c, u, r) => c.put(u, r).catch(() => { });
// A clip that is on its way already (js/speech.js asks for the voices of a page early) is waited for, not loaded twice. After five seconds a new try is better.
const coming = new Map();
function clip(c, u) {
  const p = coming.get(u); if (p && Date.now() - p.at < 5000) return p.r;
  const n = { at: Date.now(), r: fetch(u).then(async r => { if (r.status === 200) await store(c, u, r.clone()); return r; }).finally(() => { if (coming.get(u) === n) coming.delete(u); }) };
  coming.set(u, n); return n.r;
}
async function picFile(e) { const c = await caches.open(PIC), u = e.request.url.split('?')[0], m = await c.match(u); if (m) return m; const r = await fetch(u); if (r.status === 200) await store(c, u, r.clone()); return r; }
async function voiceFile(e) {
  const c = await caches.open(VOICE); const u = e.request.url.split('?')[0]; let r = await c.match(u);
  if (!r) { r = (await clip(c, u)).clone(); if (r.status !== 200) return r; }
  const m = /^bytes=(\d+)-(\d*)$/.exec(e.request.headers.get('range') || ''); if (!m) return r;
  const b = await r.arrayBuffer(); const a = +m[1], z = Math.min(m[2] ? +m[2] : b.byteLength - 1, b.byteLength - 1);   // iPhones ask for parts of a file
  if (a > z) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${b.byteLength}` } });
  return new Response(b.slice(a, z + 1), { status: 206, headers: { 'Content-Type': 'audio/mpeg', 'Content-Length': String(z - a + 1), 'Content-Range': `bytes ${a}-${z}/${b.byteLength}`, 'Accept-Ranges': 'bytes' } });
}
const CORE = ['./', 'index.html', 'styles.css', 'look.css', 'charts.css', 'search.css', 'mock.css', 'feedback.css', 'detective.css', 'manifest.webmanifest', 'firebase-config.js',
  'js/app.js', 'js/tables.js', 'js/halfway.js', 'js/art-talk.js', 'js/art-cards.js', 'js/art-sets.js', 'js/typing.js', 'js/writeback.js', 'js/mytexts.js', 'js/cando.js', 'js/learners.js', 'js/detective.js', 'js/noises.js', 'js/glow.js', 'js/chase.js', 'js/compare.js', 'js/ownwords.js', 'js/topickinds.js', 'js/copies.js', 'js/cast.js', 'js/onair.js', 'js/host.js', 'js/people.js', 'js/around.js', 'js/awake.js', 'js/photos.js', 'js/papers.js', 'js/store.js', 'js/content.js', 'js/speech.js', 'js/scoring.js', 'js/ui.js', 'js/art.js', 'js/social.js', 'js/motion.js', 'js/touch.js', 'js/road.js', 'js/dayplan.js', 'js/ding.js', 'js/wave.js', 'js/owl.js', 'js/tap.js', 'js/pieces.js', 'js/loop.js', 'js/v2.js', 'js/drills.js', 'js/recorder.js', 'js/help.js', 'js/path.js', 'js/zero.js', 'js/middle.js', 'js/hours.js', 'js/stories.js', 'js/talks.js', 'js/exam.js', 'js/ladder.js', 'js/firstear.js', 'js/examfr.js', 'js/repair.js', 'js/join.js', 'js/typical.js', 'js/themes.js', 'js/icons.js', 'js/say.js', 'js/learn.js', 'js/build.js', 'js/scenes.js', 'js/ear.js', 'js/track.js', 'js/feed.js', 'js/practice.js', 'js/recbox.js', 'js/search.js', 'js/charts.js', 'js/tricky.js', 'js/grammar.js', 'js/mock.js', 'js/ask.js', 'js/feedback.js', 'js/marking.js', 'js/sounds-like.js', 'js/hear.js', 'js/hear-worker.js', 'js/long.js', 'js/readsteps.js', 'js/verbs.js', 'js/verbforms.js', 'js/keys.js', 'js/write.js', 'js/about.js', 'js/opinion.js', 'js/aloud.js', 'js/recordings.js', 'js/art-more.js', 'js/sets.js', 'js/order.js', 'js/asked.js', 'js/almost.js',
  'fonts/figtree-latin-wght-normal.woff2', 'fonts/figtree-latin-ext-wght-normal.woff2',
  'vendor/ts-fsrs.js', 'vendor/firebase.js', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
  'data/manifest.json', 'data/credits.html'];
// 'reload' skips the browser's own HTTP cache and ?v= skips old copies on GitHub's servers, so a new version never stores old files.
const load = u => fetch(new Request(`${u}?v=${CACHE}`, { cache: 'reload' }));
// On a weak line one of 200 files often fails. It gets two more tries, or the whole new version would have to wait for the next visit.
async function loadSure(u) {
  for (let n = 1; ; n++) {
    try { const r = await load(u); if (r.ok || r.status === 404 || n > 2) return r; } catch (e) { if (n > 2) throw e; }
    await new Promise(r => setTimeout(r, n * 1500));
  }
}
// data/files.json holds a fingerprint of every file (tools/stamp.py writes it at each release). A file with the same fingerprint as before is taken from the
// saved copy of the version before, so an update loads only what has changed. No list, or the list of another version: everything is loaded, as before 5.71.
async function lists() {
  const L = { now: {}, old: {}, from: null, sure: {} };
  try {
    const r = await loadSure('data/files.json'), j = await r.json(); if (`tcf-french-v${j.v}` !== CACHE) return L; L.now = j.f;
    for (const k of (await caches.keys()).filter(k => k.startsWith('tcf-french-v') && k !== CACHE).reverse()) {
      const c = await caches.open(k), m = await c.match('data/files.json'); if (m) { L.old = (await m.json()).f; L.from = c; break; }
    }
  } catch { }
  return L;
}
const print = async r => [...new Uint8Array(await crypto.subtle.digest('SHA-256', await r.arrayBuffer()))].slice(0, 6).map(x => x.toString(16).padStart(2, '0')).join('');
async function keep(c, u, L) {
  const name = u === './' ? 'index.html' : u, h = L.now[name];
  if (h && L.old[name] === h && u !== 'js/app.js') { const same = await L.from.match(u); if (same) { await c.put(u, same); L.sure[name] = h; return; } }
  // Stored already by a try that was cut off (the app closed, the line gone)? Then it is not loaded a second time.
  const half = h && await c.match(u); if (half) try { if (await print(half.clone()) === h) { L.sure[name] = h; return; } } catch { }
  const r = await loadSure(u); if (!r.ok) throw new Error(`${u}: ${r.status}`);
  if (h) try { if (await print(r.clone()) === h) L.sure[name] = h; } catch { }      // only a file that is really the new one may be used again by the next update
  if (u === 'js/app.js' && !(await r.clone().text()).includes(`VERSION = '${CACHE.replace(/^.*-v/, '')}'`)) throw new Error('The new version is not complete yet');   // stay on the old one, try again next time
  await c.put(u, r);
}
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE), L = await lists();
    await Promise.all(CORE.map(u => keep(c, u, L)));
    const man = await (await c.match('data/manifest.json')).json();
    const files = [man.words, man.placement, man.speaking, man.writing, ...man.listening, ...man.reading, ...man.mocks];
    await Promise.all(files.map(u => keep(c, u, L)));
    // Version 2 files are optional: cache the ones that exist.
    await Promise.allSettled([...Object.values(man.v2 || {}), ...Object.values(man.later || {})].map(u => keep(c, u, L)));
    await c.put('data/files.json', new Response(JSON.stringify({ v: CACHE.replace(/^.*-v/, ''), f: L.sure })));
    self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE && k !== VOICE && k !== HEAR && k !== HEAR_OLD && k !== PIC) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // Firebase etc. go straight to the network
  if (url.pathname.includes('/data/hear2/')) return;
  if (url.pathname.includes('/data/pic/')) { e.respondWith(picFile(e).catch(() => Response.error())); return; }
  if (url.pathname.includes('/data/voice/')) { e.respondWith(voiceFile(e).catch(() => Response.error())); return; }
  e.respondWith((async () => {
    const cache = await caches.open(CACHE); const saved = await cache.match(e.request) || await cache.match(e.request, { ignoreSearch: true });      // the exact address is found faster
    if (saved && !e.request.headers.has('range')) return saved;                     // iPhones want sound files in parts: only the network can do that here
    try { const r = await fetch(e.request); if (r.status === 200) cache.put(e.request, r.clone()); return r; } catch { return saved || Response.error(); }
  })());
});
