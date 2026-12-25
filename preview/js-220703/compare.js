// A short text cut into sentences, each with its English, and a sentence you typed laid beside the one of the example. Nothing here touches the page.
// Used by js/writeback.js, tested by tools/tests/fast/writeback.mjs.
import { sameOrder } from './order.js';

// ---- The sentences ----
const FR = /(?<=[.!?])\s+(?=[«\p{Lu}\d])/u, EN = [/(?<=[.!?])(?<!\bMrs?\.)\s+(?=["“\p{Lu}\d])/u, /(?<=[.!?])(?<!\bMrs?\.)(?<!\b[ap]\.m\.)\s+(?=["“\p{Lu}\d])/u];      // "Mr. Roy" is no end of a sentence, "2 p.m." only sometimes
export function sentences(x) {
  const out = [];
  x.fr.forEach((p, i) => {
    const f = p.split(FR), e = EN.map(r => x.en[i].split(r)).find(a => a.length === f.length); if (!e) { out.push({ fr: p, en: x.en[i], ask: false, para: i }); return; }
    f.forEach((s, k) => out.push({ fr: s, en: e[k], ask: s !== e[k] && s.split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length >= 3, para: i }));      // a greeting or a name is only shown
  });
  return out;
}
// Parts of about five sentences to write. A greeting goes with what follows, a goodbye with what stands before it.
export function partsOf(S) {
  const n = S.filter(s => s.ask).length, k = Math.max(1, Math.round(n / 5.5)), out = []; let cut = [], got = 0, all = 0;
  S.forEach((s, i) => { cut.push(s); if (s.ask) { got++; all++; } if (got && out.length < k - 1 && all >= Math.round(n * (out.length + 1) / k) && S.slice(i + 1).some(r => r.ask)) { out.push(cut); cut = []; got = 0; } });
  out.push(cut); return out;
}

// ---- Your sentence beside the example ----
export const clean = s => s.toLowerCase().replace(/[’`´]/g, "'").replace(/œ/g, 'oe').replace(/æ/g, 'ae'), plain = w => w.normalize('NFD').replace(/[\u0300-\u036f']/g, '');
const words = s => clean(s).replace(/'/g, "' ").replace(/-/g, ' ').split(/\s+/).map(w => w.replace(/[^\p{L}\p{N}']/gu, '')).filter(w => w && w !== "'");
const oneOff = (a, b) => { if (Math.min(a.length, b.length) < 4 || Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++; let j = 0; while (j < Math.min(a.length, b.length) - i && a.at(-1 - j) === b.at(-1 - j)) j++; return Math.max(a.length, b.length) - i - j <= 1; };
const fit = (a, b) => (a === b ? 1 : plain(a) === plain(b) ? .9 : oneOff(plain(a), plain(b)) ? .8 : 0);
// { W: [{ t: a word of the example as it is written, k: 'same' | 'near' | 'other' }], share: 0 to 1, same: word for word, order: the same words in another good order }
export function compare(typed, model, spelled = s => s) {
  const show = model.split(/\s+/).reduce((A, w) => { if (/^[?!:;.»]+$/.test(w) && A.length) A[A.length - 1] += '\u00a0' + w; else if (A.length && A.at(-1) === '«') A[A.length - 1] = '«\u00a0' + w; else A.push(w); return A; }, []);
  const M = [], from = []; show.forEach((w, i) => words(spelled(w)).forEach(x => { M.push(x); from.push(i); }));      // "s'appelle" is one word on the screen and two for the count
  const T = words(spelled(typed)), m = M.length, n = T.length, D = Array.from({ length: m + 1 }, () => new Float32Array(n + 1));
  for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) { const f = fit(M[i], T[j]); D[i][j] = Math.max(D[i + 1][j], D[i][j + 1], f ? f + D[i + 1][j + 1] : 0); }
  const hit = new Array(m).fill(0); for (let i = 0, j = 0; i < m && j < n;) { const f = fit(M[i], T[j]); if (f && D[i][j] <= f + D[i + 1][j + 1] + 1e-4) { hit[i] = f; i++; j++; } else if (D[i + 1][j] >= D[i][j + 1]) i++; else j++; }
  const same = m === n && hit.every(h => h === 1), order = !same && n === m && sameOrder(typed.replace(/[.!?…]+\s*$/, '').trim().split(/\s+/), model.replace(/[.!?…]+\s*$/, '').trim().split(/\s+/));
  const W = show.map((t, i) => { const H = hit.filter((_, x) => from[x] === i); return { t, k: !H.length || same || order || H.every(h => h === 1) ? 'same' : H.every(h => h > 0) ? 'near' : 'other' }; });
  return { W, same, order, share: same || order ? 1 : hit.filter(h => h > 0).length / Math.max(m, 1), hits: same || order ? m : hit.filter(h => h > 0).length, of: m };
}
