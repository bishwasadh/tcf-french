// Real-looking people who talk. A picture made of layers (data/pic/live/, list in data/v2/live.json): the place, each person's body, head, eyes and eleven mouths.
// While a voice clip plays, the mouth takes the shape of the sound that is heard now (data/v2/mouths.json: one letter for every 40 ms of a clip, made by tools/mouths/mouths.py).
// Without the picture files (offline, never opened before) the drawing that was there before stays.
import { C } from './content.js';
import { voiceNow } from './speech.js';

const SHAPES = 'PFSTJKAEIOU', STILL = matchMedia('(prefers-reduced-motion:reduce)');
let mouths = null, asked = null;
const loadMouths = () => (asked ||= fetch('data/v2/mouths.json').then(r => (r.ok ? r.json() : null)).then(m => { mouths = m; }).catch(() => { asked = null; }));
const W0 = 960, H0 = 720;      // every layer is a part of a picture of this size
const place = id => C.v2.live?.places?.[id], folk = p => p.who.map(n => C.v2.live.people[n]);
const at = f => C.v2.live.dir + f;
export const hasLive = id => !!place(id);
// The same picture without movement, for covers and lists. drawn = what is shown when the file can't be loaded.
const drawings = new Map();
const photo = (src, drawn, cls = '') => { drawings.set(src, drawn); return `<img class="art ${cls}" src="${src}" alt="" decoding="async" data-real>`; };
export const stillOf = (id, drawn) => (place(id) ? photo(at(place(id).still), drawn) : drawn);
export const thumbOf = (id, drawn) => (place(id) ? photo(at(place(id).thumb), drawn, 'mini') : drawn);
// Real photos of things (data/v2/photos.json, made by tools/pictures/words.py), by the name of the drawn thing in art.js.
export const hasPhoto = n => !!C.v2.photos?.of[n];
export const photoSrc = (n, small) => C.v2.photos.dir + C.v2.photos.of[n][small ? 1 : 0];
export const photoOf = (n, drawn, small, cls = '') => (hasPhoto(n) ? photo(photoSrc(n, small), drawn, `thing ${small ? 'mini ' : ''}${cls}`) : drawn);
document.addEventListener('error', e => { const i = e.target; if (i.matches?.('img[data-real]')) i.outerHTML = drawings.get(i.getAttribute('src')) || ''; }, true);
// All pictures are saved for later, one by one, when the app has been open for a while: then they are there without internet too.
export async function savePictures() {
  if (!navigator.serviceWorker?.controller || navigator.connection?.saveData || !C.v2.live) return;
  const box = await caches.open('tcf-pic'), have = new Set((await box.keys()).map(r => new URL(r.url).pathname.split('/').pop()));
  const L = [...Object.values(C.v2.live.places).flatMap(p => [p.thumb, p.still, p.bg]), ...Object.values(C.v2.live.people).flatMap(q => [q.face, q.body[0], q.head[0], q.mouth[0], q.eyes[0]])].filter(f => f && !have.has(f));
  const T = Object.values(C.v2.photos?.of || {}), things = [...T.map(x => x[1]), ...T.map(x => x[0])].filter(f => !have.has(f)).map(f => C.v2.photos.dir + f);
  for (const f of [...L.map(at), ...things]) { try { await fetch(f); } catch { return; } await new Promise(r => setTimeout(r, 250)); }
}
export const sexOf = (id, k) => folk(place(id))[k]?.sex;
export const faceOf = (id, k) => (place(id)?.who[k] ? `<img class="art" src="${at(folk(place(id))[k].face)}" alt="">` : '');
// Goes over the drawing (or alone) in a .wpic. focus: the camera goes near one person (0 or 1).
export const liveHtml = (id, { focus = -1 } = {}) => (place(id) ? `<canvas class="live" data-live="${id}" data-focus="${focus}" aria-hidden="true"></canvas>` : '');

const store = new Map();
function images(id) {
  if (store.has(id)) return store.get(id);
  const p = place(id), one = f => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.decoding = 'async'; i.src = at(f); });
  const all = Promise.all([one(p.bg), ...folk(p).map(q => Promise.all(['body', 'head', 'mouth', 'eyes'].map(k => one(q[k][0]))))]);
  store.set(id, all); all.catch(() => store.delete(id)); if (store.size > 4) store.delete(store.keys().next().value);
  return all;
}
const speakers = new Map();      // who speaks in a picture, when the voice alone does not tell it
export const speaks = (id, k) => speakers.set(id, k);

// Which mouth is right now? '_' = closed. The player tells its time only a few times a second on some phones, so the time between is counted here.
const clock = { src: '', t: -1, at: 0 };
const BABBLE = 'TAKEPOSITUJE';
function sound(now) {
  const v = voiceNow(); if (!v.on) { clock.src = ''; return null; }
  if (!v.src) return { kind: '', c: BABBLE[Math.floor(now / 95) % 12 * 7 % 12] };      // the phone's own voice: the mouth moves, but it can't know the sounds
  if (v.src !== clock.src || v.t !== clock.t) { clock.src = v.src; clock.t = v.t; clock.at = now; }
  const t = v.t + Math.min(.3, (now - clock.at) / 1000) * v.rate, m = v.src.match(/voice\/(\w+)\/([\w-]+)\.mp3/), line = m && mouths?.[m[1]]?.[m[2]];
  return { kind: m?.[1] || '', c: line ? line[Math.floor(t * 1000 / mouths.step)] || '_' : mouths || !m ? BABBLE[Math.floor(t * 10) % 12 * 7 % 12] : '_' };
}

const wave = (t, a, b, c) => Math.sin(t * a + c) * .6 + Math.sin(t * b + c * 2.3) * .4, ease = x => x * x * (3 - 2 * x);
function run(canvas) {
  const id = canvas.dataset.live, p = place(id); if (!p || canvas.dataset.on) return; const Q = folk(p); canvas.dataset.on = 1; loadMouths();
  const began = performance.now(); images(id).then(([bg, ...P]) => {
    if (!canvas.isConnected) return;
    const g = canvas.getContext('2d'), S = Q.map((q, k) => ({ c: '_', old: '_', at: 0, talk: 0, blink: 1500 + 1900 * k + Math.random() * 1500, turn: 0 })), focus = +canvas.dataset.focus;
    let W = 0, H = 0, seen = true, last = 0, shown = false;
    const size = () => { const r = canvas.getBoundingClientRect(), d = Math.min(3, devicePixelRatio || 1), w = Math.min(1290, Math.round(r.width * d)); if (!r.width) return; W = canvas.width = w; H = canvas.height = Math.round(w * r.height / r.width); draw(performance.now()); };
    const eye = new IntersectionObserver(e => { seen = e.at(-1).isIntersecting; }); eye.observe(canvas);
    const grow = new ResizeObserver(size); grow.observe(canvas);
    const target = () => {      // the part of the picture that is shown: as wide as possible, with the heads a little above the middle
      const r = W / H; let w = Math.min(W0, H0 * r), cx = W0 / 2, cy = Q.reduce((a, q) => a + q.lip[1], 0) / Q.length;
      if (focus >= 0 && Q[focus]) { const q = Q[focus]; w = Math.min(w, q.u * 5.6 * Math.max(1.1, r)); cx = q.pivot[0]; cy = q.lip[1]; }
      const h = w / r; return [Math.max(0, Math.min(W0 - w, cx - w / 2)), Math.max(0, Math.min(H0 - h, cy - h * (focus >= 0 ? .56 : .44))), w];
    };
    const draw = now => {
      if (!W) return; const still = STILL.matches, t = now / 1000, s = still ? null : sound(now), v = target(), z = W / v[2];
      const who = s ? (speakers.has(id) ? speakers.get(id) : Q.length < 2 ? 0 : Math.max(0, Q.findIndex(q => q.sex === s.kind))) : -1;
      g.setTransform(z, 0, 0, z, -v[0] * z, -v[1] * z); g.imageSmoothingQuality = 'high'; g.drawImage(bg, 0, 0);
      Q.forEach((q, k) => {
        const [body, head, mouth, eyes] = P[k], m = S[k], c = k === who ? s.c : '_', dt = Math.min(.1, (now - last) / 1000);
        if (c !== m.c) { m.old = m.c; m.c = c; m.at = now; }
        m.talk += ((k === who ? 1 : 0) - m.talk) * Math.min(1, dt * 4);
        const up = still ? 0 : Math.sin(t * 1.5 + k * 2) * 1.1, a = still ? 0 : (wave(t, .53, .9, k * 3 + 1) * .9 + wave(t, 1.9, 3.1, k * 5) * 1.3 * m.talk) * Math.PI / 180;
        g.drawImage(body, q.body[1], q.body[2] + up);
        g.save(); g.translate(q.pivot[0], q.pivot[1] + up * .8); g.rotate(a); g.translate(-q.pivot[0], -q.pivot[1] + (still ? 0 : wave(t, 2.3, 3.7, k) * .9 * m.talk));
        g.drawImage(head, q.head[1], q.head[2]);
        const lips = (n, o) => { const i = SHAPES.indexOf(n), [, x, y, w, h] = q.mouth; if (i < 0 || o <= 0) return; g.globalAlpha = o; g.drawImage(mouth, i % 4 * w, (i >> 2) * h, w, h, x, y, w, h); g.globalAlpha = 1; };
        const f = ease(Math.min(1, (now - m.at) / 75)); if (m.c === '_') lips(m.old, 1 - f); else { if (f < 1) lips(m.old, 1); lips(m.c, f); }
        if (!still) { if (m.from === undefined) m.from = now; const e = now - m.from - m.blink, i = e < 0 ? -1 : e < 50 ? 0 : e < 120 ? 1 : e < 180 ? 0 : -1; if (e > 180) { m.from = now; m.blink = 1800 + Math.random() * 3800; } if (i >= 0) { const [, x, y, w, h] = q.eyes; g.drawImage(eyes, i * w, 0, w, h, x, y, w, h); } }
        g.restore();
      });
      last = now; if (!shown) { shown = true; if (performance.now() - began < 60) canvas.style.transition = 'none'; canvas.classList.add('in'); }
    };
    size();
    const tick = now => {
      if (!canvas.isConnected) { eye.disconnect(); grow.disconnect(); return; }
      if (seen && !document.hidden && !STILL.matches && now - last > 30) draw(now);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }).catch(() => { canvas.remove(); });
}
// Every picture of this kind starts by itself as soon as it is on the page.
new MutationObserver(() => document.querySelectorAll('canvas.live:not([data-on])').forEach(run)).observe(document.documentElement, { childList: true, subtree: true });
