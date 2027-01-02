// The speech checker, seen from the screens: get it once, then turn a recording into words. The work is done in hear-worker.js, on this device.
export const HEAR_MB = 35;
export const canHear = typeof Worker !== 'undefined' && typeof WebAssembly !== 'undefined' && typeof DecompressionStream !== 'undefined' && 'caches' in globalThis;
const BOX = 'tcf-hear-2', OLD = 'tcf-hear-1'; let worker = null, n = 0, rest; const open = new Map();
function boss() {
  if (worker) return worker;
  worker = new Worker('js/hear-worker.js', { type: 'module' });
  worker.onmessage = ({ data: d }) => { const o = open.get(d.id ?? [...open.keys()][0]); if (!o) return; if (d.part != null) o.part?.(d.part); if (d.error) { open.delete(d.id); o.bad(new Error(d.error)); } else if (d.done) { open.delete(d.id); o.good(d); } };
  worker.onerror = e => { e.preventDefault?.(); for (const o of open.values()) o.bad(new Error('The speech checker did not start.')); open.clear(); worker = null; };
  return worker;
}
const ask = (msg, part, give = []) => new Promise((good, bad) => { clearTimeout(rest); const id = ++n; open.set(id, { good, bad, part }); boss().postMessage({ ...msg, id }, give); })
  .finally(() => { clearTimeout(rest); rest = setTimeout(() => { if (!open.size) { worker?.terminate(); worker = null; } }, 120000); });      // gives the memory back after two quiet minutes
let ready = null;
export async function hearReady() {
  if (!canHear) return false; if (ready) return true;
  try {
    const c = await caches.open(BOX), m = await c.match(new URL('data/hear2/model.json', document.baseURI).href); if (!m) return false;
    if (await c.match(new URL('data/hear2/ready', document.baseURI).href)) return ready = true;
    const have = new Set((await c.keys()).map(r => r.url.split('/').pop())); return ready = Object.values((await m.json()).files).flat().every(([f]) => have.has(f));
  } catch { return false; }
}
// One download at a time. A screen that opens while it runs follows the same one.
let load = null, at = 0; const watchers = new Set();
// The checker of before 2027 is still here: the screen says that a better one is ready. It goes when the new one has arrived.
export const hadOld = () => (globalThis.caches ? caches.has(OLD).catch(() => false) : Promise.resolve(false));
// A word the model is less sure of than this is shown as unclear. Measured on 3,488 words of real recordings: 41 of 100 wrong words are marked, and 5 or 6 of 100 right ones.
export const SURE = .85;
export const hearLoading = () => !!load;
export async function getHear(part) {
  if (part) { watchers.add(part); if (load) part(at); }
  load ||= ask({ job: 'download' }, p => { at = p; watchers.forEach(f => f(p)); }).then(() => { ready = true; caches.delete(OLD).catch(() => { }); navigator.storage?.persist?.().catch(() => { }); }).finally(() => { load = null; at = 0; watchers.clear(); }); return load;
}
export async function dropHear() { worker?.terminate(); worker = null; open.clear(); ready = load = null; await caches.delete(BOX); await caches.delete(OLD); }

// A recording as 16,000 values a second, one channel.
async function toSound(blob) {
  const b = await blob.arrayBuffer(), O = window.OfflineAudioContext || window.webkitOfflineAudioContext; let a, rate = 16000;
  try { a = await new O(1, 1, 16000).decodeAudioData(b.slice(0)); } catch { a = await new O(1, 1, 44100).decodeAudioData(b); }
  const x = new Float32Array(a.length); for (let c = 0; c < a.numberOfChannels; c++) { const d = a.getChannelData(c); for (let i = 0; i < x.length; i++) x[i] += d[i] / a.numberOfChannels; }
  rate = a.sampleRate; if (rate === 16000) return x;
  const k = rate / 16000, y = new Float32Array(Math.floor(x.length / k)); for (let i = 0; i < y.length; i++) { const p = Math.floor(i * k), q = Math.max(p + 1, Math.floor((i + 1) * k)); let s = 0; for (let j = p; j < q; j++) s += x[j] || 0; y[i] = s / (q - p); } return y;
}
// How loud each 50 ms is, how long the talking lasted, and the silent moments in between.
export function loudness(x) {
  const H = 800, E = []; for (let i = 0; i + H <= x.length; i += H) { let s = 0; for (let j = i; j < i + H; j++) s += x[j] * x[j]; E.push(Math.sqrt(s / H)); }
  const S = [...E].sort((a, b) => a - b), top = S[Math.floor(S.length * .95)] || 0, low = S[Math.floor(S.length * .1)] || 0, line = Math.max(low * 2, top * .12, .0015); const on = E.map(e => e > line);
  const first = on.indexOf(true), last = on.lastIndexOf(true), stops = []; let q = 0; for (let i = first; i <= last && first >= 0; i++) { if (!on[i]) q++; else { if (q >= 14) stops.push(q * .05); q = 0; } }      // 0.7 seconds and longer
  return { top, talk: first < 0 ? 0 : (last - first + 1) * .05, stops };
}
// { words: [{ w, t, end, p }], secs, talk, stops, quiet }
export async function hear(blob, part) {
  let x; try { x = await toSound(blob); } catch { throw new Error('This device could not open the recording. Record it once more.'); }
  const L = loudness(x), secs = x.length / 16000; if (L.top < .004) return { words: [], secs, quiet: true, ...L };
  const gain = Math.min(12, .16 / L.top); if (gain > 1.2) for (let i = 0; i < x.length; i++) x[i] = Math.max(-1, Math.min(1, x[i] * gain));      // a soft voice is made louder
  const { words } = await ask({ sound: x }, part, [x.buffer]); return { words, secs, quiet: false, ...L };
}
