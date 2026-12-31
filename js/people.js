// Real-looking people who talk. A picture made of layers (data/pic/live/, list in data/v2/live.json): the place, each person's body, head, eyes and eleven mouths.
// While a voice clip plays, the mouth takes the shape of the sound that is heard now (data/v2/mouths.json: one letter for every 40 ms of a clip, made by tools/mouths/mouths.py).
// Without the picture files (offline, never opened before) the drawing that was there before stays.
import { C } from './content.js';
import { photo, alone } from './photos.js';
import { voiceNow } from './speech.js';
import { around } from './around.js';

const SHAPES = 'PFSTJKAEIOU', STILL = matchMedia('(prefers-reduced-motion:reduce)');
let mouths = null, asked = null;
const OPEN = { A: 1, O: .9, E: .85, I: .7, U: .65, J: .55, K: .5, T: .42, S: .4, F: .35, P: .12 };      // how loud a sound is, roughly, told by the mouth
export const loud = c => OPEN[c] || 0;
export const loadMouths = () => (asked ||= fetch('data/v2/mouths.json').then(r => (r.ok ? r.json() : null)).then(m => { mouths = m; }).catch(() => { asked = null; }));
const W0 = 960, H0 = 720;      // every layer is a part of a picture of this size
const place = id => C.v2.live?.places?.[id], folk = p => p.who.map(n => C.v2.live.people[n]);
const at = f => C.v2.live.dir + f;
export const sexOf = (id, k) => folk(place(id))[k]?.sex;
export const faceOf = (id, k, drawn = '') => (place(id)?.who[k] ? photo(at(folk(place(id))[k].face), drawn) : drawn);
// Goes over the drawing (or alone) in a .wpic. focus: the camera goes near one person (0 or 1). quiet: no sound of the place, as in a test.
export const liveHtml = (id, { focus = -1, quiet = false } = {}) => (place(id) ? `<canvas class="acts" data-live="${id}"${quiet ? ' data-quiet' : ''} data-focus="${focus}" aria-hidden="true"></canvas>` : '');

// Does this one speak? In a recording the one whose circle is open, elsewhere everybody but the learner.
const speaking = c => { const s = c.closest('.spk'); return s ? s.classList.contains('on') : !c.closest('.mine, .me'); };

const store = new Map();
function images(id) {
  if (store.has(id)) return store.get(id);
  const one = f => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.decoding = 'async'; i.src = at(f); });
  const p = place(id), Q = p ? folk(p) : [C.v2.live.solo[id]];
  const all = Promise.all([p && one(p.bg), ...Q.map(q => Promise.all(['body', 'head', 'mouth', 'eyes', 'moods'].map(k => q[k] && one(q[k][0]))))]);
  store.set(id, all); all.catch(() => store.delete(id)); if (store.size > 8) store.delete(store.keys().next().value);
  return all;
}
const exam = () => document.body.dataset.mode === 'exam';
const speakers = new Map();      // who speaks in a picture, when the voice alone does not tell it
export const speaks = (id, k) => speakers.set(id, k);

// Which mouth is right now? '_' = closed. The player tells its time only a few times a second on some phones, so the time between is counted here.
const clock = { src: '', t: -1, at: 0 };
const BABBLE = 'TAKEPOSITUJE';
export function sound(now) {
  const v = voiceNow(); if (!v.on) { clock.src = ''; return null; }
  if (!v.src) return { kind: '', c: BABBLE[Math.floor(now / 95) % 12 * 7 % 12] };      // the phone's own voice: the mouth moves, but it can't know the sounds
  if (v.src !== clock.src || v.t !== clock.t) { clock.src = v.src; clock.t = v.t; clock.at = now; }
  const t = v.t + Math.min(.3, (now - clock.at) / 1000) * v.rate, m = v.src.match(/voice\/(\w+)\/([\w-]+)\.mp3/), line = m && mouths?.[m[1]]?.[m[2]];
  return { kind: m?.[1] || '', c: line ? line[Math.floor(t * 1000 / mouths.step)] || '_' : mouths || !m ? BABBLE[Math.floor(t * 10) % 12 * 7 % 12] : '_' };
}

const wave = (t, a, b, c) => Math.sin(t * a + c) * .6 + Math.sin(t * b + c * 2.3) * .4, ease = x => x * x * (3 - 2 * x);
function run(canvas) {
  const { live, solo, mood } = canvas.dataset, id = live || solo, p = place(live), Q = p ? folk(p) : [C.v2.live?.solo?.[solo]]; if (!Q[0] || canvas.dataset.on) return; canvas.dataset.on = 1; loadMouths();
  const began = performance.now(); images(id).then(([bg, ...P]) => {
    if (!canvas.isConnected) return;
    const g = canvas.getContext('2d'), S = Q.map((q, k) => ({ c: '_', old: '_', at: 0, talk: 0, blink: 1500 + 1900 * k + Math.random() * 1500, turn: 0 })), focus = +canvas.dataset.focus;
    let W = 0, H = 0, seen = true, last = 0, shown = false;
    const size = () => { const r = canvas.getBoundingClientRect(), d = Math.min(3, devicePixelRatio || 1), w = Math.min(1290, Math.round(r.width * d)); if (!r.width) return; W = canvas.width = w; H = canvas.height = Math.round(w * r.height / r.width); draw(performance.now()); };
    const eye = new IntersectionObserver(e => { seen = e.at(-1).isIntersecting; }); eye.observe(canvas);
    const grow = new ResizeObserver(size); grow.observe(canvas);
    const target = () => {
      if (!p) { const q = Q[0], y = Math.max(0, q.head[2] - q.u * .7), h = Math.min(H0 - y, W0 * H / W), w = Math.max(h * W / H, Math.min(W0, 2 * (q.pivot[0] - q.body[1]) + 6)); return [q.pivot[0] - w / 2, H0 - w * H / W, w]; }      // the part of the picture that is shown: the whole person from one arm to the other
      const r = W / H; let w = Math.min(W0, H0 * r), cx = W0 / 2, cy = Q.reduce((a, q) => a + q.lip[1], 0) / Q.length;
      if (focus >= 0 && Q[focus]) { const q = Q[focus]; w = Math.min(w, q.u * 5.6 * Math.max(1.1, r)); cx = q.pivot[0]; cy = q.lip[1]; }
      let h = w / r; const need = Math.max(...Q.map(q => q.u)) * 5.4, wide = r > 2.4 && h < need; if (wide) { h = need; w = h * r; }      // a phone held sideways: the people get smaller, so that their heads stay whole, and the place behind them is drawn wider
      const top = focus >= 0 ? H0 : Math.min(...Q.map(q => q.lip[1] - q.u * 3.1));      // no hair is cut off
      return [w > W0 ? (W0 - w) / 2 : Math.max(0, Math.min(W0 - w, cx - w / 2)), Math.max(0, Math.min(H0 - h, cy - h * (wide ? .68 : focus >= 0 ? .56 : .44), top)), w];
    };
    // A warm light behind the one who speaks. It follows the voice.
    const halo = (q, a, room) => { const x = q.pivot[0], y = q.pivot[1] - q.u * 1.1, R = q.u * (room ? 4.6 : 2.7) * (.86 + .14 * a), G = g.createRadialGradient(x, y, q.u * .5, x, y, R); G.addColorStop(0, `rgba(255,205,96,${(.95 * a).toFixed(3)})`); G.addColorStop(.45, `rgba(255,170,60,${(.5 * a).toFixed(3)})`); G.addColorStop(1, 'rgba(255,150,40,0)'); g.fillStyle = G; g.fillRect(x - R, y - R, 2 * R, 2 * R); };
    const draw = now => {
      if (!W) return; const still = STILL.matches, t = now / 1000, s = still ? null : sound(now), v = target(), z = W / v[2];
      const who = s ? (!p ? (speaking(canvas) ? 0 : -1) : speakers.has(id) ? speakers.get(id) : Q.length < 2 ? 0 : Math.max(0, Q.findIndex(q => q.sex === s.kind))) : -1;
      g.setTransform(1, 0, 0, 1, 0, 0); if (!bg) g.clearRect(0, 0, W, H); g.setTransform(z, 0, 0, z, -v[0] * z, -v[1] * z); g.imageSmoothingQuality = 'high'; if (bg) { const k = Math.max(1, v[2] / W0); g.drawImage(bg, k > 1 ? v[0] : 0, k > 1 ? v[1] - v[1] * k * .5 : 0, W0 * k, H0 * k); }
      Q.forEach((q, k) => {
        const [body, head, mouth, eyes, moods] = P[k], m = S[k], c = k === who ? s.c : '_', dt = Math.min(.1, (now - last) / 1000);
        if (c !== m.c) { m.old = m.c; m.c = c; m.at = now; }
        m.talk += ((k === who ? 1 : 0) - m.talk) * Math.min(1, dt * 4);
        m.lit = (m.lit || 0) + ((k === who && !exam() ? .3 + .7 * loud(c) : 0) - (m.lit || 0)) * Math.min(1, dt * (k === who ? 13 : 5)); if (m.lit > .02) halo(q, m.lit, !!bg);
        const up = still ? 0 : Math.sin(t * 1.5 + k * 2) * 1.1, a = still ? 0 : (wave(t, .53, .9, k * 3 + 1) * .9 + wave(t, 1.9, 3.1, k * 5) * 1.3 * m.talk) * Math.PI / 180;
        g.drawImage(body, q.body[1], q.body[2] + up);
        g.save(); g.translate(q.pivot[0], q.pivot[1] + up * .8); g.rotate(a); g.translate(-q.pivot[0], -q.pivot[1] + (still ? 0 : wave(t, 2.3, 3.7, k) * .9 * m.talk));
        g.drawImage(head, q.head[1], q.head[2]);
        if (mood && moods) { const [, x, y, w, h] = q.moods; g.globalAlpha = still ? 1 : ease(Math.min(1, (now - began) / 260)); g.drawImage(moods, mood === 'joy' ? 0 : w, 0, w, h, x, y, w, h); g.globalAlpha = 1; }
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
      if (live && canvas.dataset.quiet === undefined && voiceNow().on) around(live);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }).catch(() => { if (solo) canvas.outerHTML = alone.get(solo + mood) || ''; else canvas.remove(); });
}
// Every picture of this kind starts by itself as soon as it is on the page.
new MutationObserver(() => document.querySelectorAll('canvas.acts:not([data-on])').forEach(run)).observe(document.documentElement, { childList: true, subtree: true });
