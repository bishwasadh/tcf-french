// Test copy only: ?s=20 starts with 20 finished lessons, ?s=full with the exam plan, ?theme=dark, ?slow=6 plays movements six times slower.
(() => {
  const up = u => (typeof u === 'string' && u.startsWith('data/') ? '../' + u : u), F = window.fetch, A = window.Audio;
  window.fetch = (u, o) => F.call(window, up(u), o); window.Audio = function (u) { return u === undefined ? new A() : new A(up(u)); };
  const D = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'src'); Object.defineProperty(HTMLMediaElement.prototype, 'src', { ...D, set(v) { D.set.call(this, up(v)); } });
  // every saved key of this copy gets its own name, so nothing here can touch the real app
  const P = Storage.prototype, own = k => (String(k).startsWith('tcf-preview-') ? k : 'tcf-preview-' + k); for (const m of ['getItem', 'setItem', 'removeItem']) { const f = P[m]; P[m] = function (k, ...r) { return f.call(this, own(k), ...r); }; }
  const q = new URLSearchParams(location.search), K = 'tcf-preview-state-v1'; const n = q.get('s'), d = k => new Date(Date.now() - k * 864e5).toISOString().slice(0, 10);
  const ids = 'n01 z02 z03 z04 z01 z05 z06 z07 z08 z09 z10 z11 z12 z13 z14 z15 z16 z17 z18 z19 z20 z21 z22 z23 z24 z25 z26 z27 z28 z29 z30 z31 z32 z33 z34 z35 z36 z37 z38 z39 z40'.split(' ');
  if (q.get('slow')) { const f = Element.prototype.animate, k = +q.get('slow'); Element.prototype.animate = function (a, o) { o = typeof o === 'number' ? { duration: o } : { ...o }; o.duration = (o.duration || 0) * k; o.delay = (o.delay || 0) * k; return f.call(this, a, o); }; const s = setTimeout; window.setTimeout = (fn, t = 0, ...r) => s(fn, t >= 150 && t < 3000 ? t * k : t, ...r); }
  if (n === null) return; Object.keys(localStorage).filter(k => k.startsWith('tcf-preview-')).forEach(k => localStorage.removeItem(k));      // only this copy's own keys
  const s = { v: 1, zero: {}, days: {}, cards: {}, settings: {} };
  if (n === 'full') s.path = 'some'; else ids.slice(0, +n).forEach((id, i) => { s.zero[id] = { date: d(Math.max(1, Math.floor((+n - i) / 2))), right: 8, of: 9 }; });
  for (let k = 1; k < 5; k++) if (+n > 0 || n === 'full') s.days[d(k)] = { blocks: { zero: true, words: true }, counts: { zero: 2, words: 12, sec: 900 } };
  if (q.get('theme')) s.settings = { theme: q.get('theme'), rate: .9, newPerDay: 10 }; else delete s.settings;
  if (+n > 0 || n === 'full') { localStorage.setItem(K, JSON.stringify(s)); localStorage.setItem('tcf-preview-hello', '1'); }
})();
