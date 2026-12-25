// The speech checker, in its own thread so that the screen never freezes. Everything runs on this device: no sound leaves it.
// Sound (16,000 values a second) -> 80 bands of loudness every 10 ms -> encoder -> letters (greedy transducer search).
import * as ort from '../../vendor/ort.wasm.bundle.min.mjs';
const BOX = 'tcf-preview-hear-1';                                            // own box in the browser's storage, so an app update does not load it again (see sw.js)
const at = f => new URL('../data/hear/' + f, import.meta.url).href;
let M = null, enc, dec, joi, busy = null;

// Every file comes in pieces of 3 MB: a weak signal loses little, and the bar moves. A server that knows no pieces sends the whole file, that works too.
const STEP = 3e6, cuts = size => Array.from({ length: Math.ceil(size / STEP) }, (_, i) => [i * STEP, Math.min(size, (i + 1) * STEP)]);
const wait = ms => new Promise(r => setTimeout(r, ms));
async function piece(f, size, from, to, tries = 3) {
  const c = await caches.open(BOX), key = n => `${at(f)}?from=${n}`; const have = await c.match(key(from)); if (have) return have.blob();
  for (let k = 1; ; k++) try {
    const r = await fetch(at(f), { cache: 'no-store', headers: { Range: `bytes=${from}-${to - 1}` } }); if (!r.ok) throw new Error('download ' + r.status); const b = await r.blob();
    if (r.status === 206 ? b.size !== to - from : b.size !== size) throw new Error('download is not complete');
    if (r.status !== 206) for (const [x, y] of cuts(size)) await c.put(key(x), new Response(b.slice(x, y)));
    else await c.put(key(from), new Response(b));
    return r.status === 206 ? b : b.slice(from, to);
  } catch (e) { if (k >= tries) throw e; await wait(800 * k); }
}
const file = async (f, size) => { const old = await (await caches.open(BOX)).match(at(f)); return old ? [await old.blob()] : Promise.all(cuts(size).map(([x, y]) => piece(f, size, x, y))); };      // old: loaded whole by version 5.23
async function model() {
  if (M) return M; const c = await caches.open(BOX); let r = await c.match(at('model.json'));
  if (!r) { r = await fetch(at('model.json'), { cache: 'no-store' }); if (!r.ok) throw new Error('download ' + r.status); await c.put(at('model.json'), r.clone()); }
  return M = await r.json();
}
async function unpack(parts) {
  const all = (await Promise.all(parts.map(([f, size]) => file(f, size)))).flat();
  return new Uint8Array(await new Response(new Blob(all).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
}
// Loads what is missing, one part after the other: a broken download goes on where it stopped.
async function download() {
  const m = await model(); let done = 0; const c = await caches.open(BOX);
  for (const [f, size] of Object.values(m.files).flat()) { const old = await c.match(at(f)); for (const [x, y] of cuts(size)) { if (!old) await piece(f, size, x, y); done += y - x; postMessage({ part: done / m.bytes }); } }
  await c.put(at('ready'), new Response('ok'));
}
async function start() {
  if (enc) return; const m = await model();
  ort.env.wasm.numThreads = 1; ort.env.wasm.wasmBinary = (await unpack(m.files.wasm)).buffer;
  const o = { executionProviders: ['wasm'], graphOptimizationLevel: 'all' };
  dec = await ort.InferenceSession.create(await unpack(m.files.decoder), o); joi = await ort.InferenceSession.create(await unpack(m.files.joiner), o); enc = await ort.InferenceSession.create(await unpack(m.files.encoder), o);
}

// ---------- Loudness in 80 bands, the way the model was trained (Kaldi fbank) ----------
const N = 512, LEN = 400, HOP = 160, BINS = 80;
const WIN = Float64Array.from({ length: LEN }, (_, i) => (.5 - .5 * Math.cos(2 * Math.PI * i / (LEN - 1))) ** .85);
const mel = f => 1127 * Math.log(1 + f / 700);
const BANDS = (() => { const lo = mel(20), d = (mel(7600) - lo) / (BINS + 1); return Array.from({ length: BINS }, (_, b) => { const l = lo + b * d, c = l + d, r = c + d, w = []; let first = -1; for (let i = 0; i < N / 2; i++) { const x = mel(i * 16000 / N); if (x > l && x < r) { if (first < 0) first = i; w.push(x <= c ? (x - l) / (c - l) : (r - x) / (r - c)); } } return [first, w]; }); })();
const COS = Float64Array.from({ length: N / 2 }, (_, i) => Math.cos(2 * Math.PI * i / N)), SIN = Float64Array.from({ length: N / 2 }, (_, i) => -Math.sin(2 * Math.PI * i / N));
function fft(re, im) {
  for (let i = 1, j = 0; i < N; i++) { let b = N >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let s = 2; s <= N; s <<= 1) for (let i = 0, h = s >> 1, k = N / s; i < N; i += s) for (let j = 0; j < h; j++) { const c = COS[j * k], q = SIN[j * k], a = i + j, b = a + h, x = re[b] * c - im[b] * q, y = re[b] * q + im[b] * c; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; }
}
export function bands(x) {
  const n = x.length, frames = Math.floor((n + HOP / 2) / HOP), out = new Float32Array(frames * BINS), re = new Float64Array(N), im = new Float64Array(N);
  for (let f = 0; f < frames; f++) {
    re.fill(0); im.fill(0); let sum = 0; const s = f * HOP + HOP / 2 - LEN / 2;
    for (let i = 0; i < LEN; i++) { let k = s + i; while (k < 0 || k >= n) k = k < 0 ? -k - 1 : 2 * n - 1 - k; sum += re[i] = x[k]; }
    sum /= LEN; for (let i = 0; i < LEN; i++) re[i] -= sum; for (let i = LEN - 1; i > 0; i--) re[i] -= .97 * re[i - 1]; re[0] -= .97 * re[0]; for (let i = 0; i < LEN; i++) re[i] *= WIN[i];
    fft(re, im); for (let b = 0; b < BINS; b++) { const [i0, w] = BANDS[b]; let e = 0; for (let i = 0; i < w.length; i++) e += w[i] * (re[i0 + i] ** 2 + im[i0 + i] ** 2); out[f * BINS + b] = Math.log(Math.max(e, 1.1920929e-7)); }
  }
  return out;
}

// ---------- Sound to words ----------
async function hear(sound, id) {
  await start(); const { T, step, tokens, states } = M; const pad = 4800, x = new Float32Array(pad + sound.length + 25600); x.set(sound, pad);     // a little silence before and after, or the last word gets lost
  const F = bands(x), frames = F.length / BINS, chunks = Math.max(1, Math.ceil((frames - (T - step)) / step)); const st = {};
  for (const [n, dims, type] of states) { const size = dims.reduce((a, b) => a * b, 1); st[n] = new ort.Tensor(type, type === 'int64' ? new BigInt64Array(size) : new Float32Array(size), dims); }
  const memo = new Map(), out = []; let a = 0, b = 0, t = 0;
  const said = async () => { const k = a * 1000 + b; let d = memo.get(k); if (!d) { d = (await dec.run({ y: new ort.Tensor('int64', BigInt64Array.of(BigInt(a), BigInt(b)), [1, 2]) })).decoder_out; memo.set(k, d); } return d; };
  for (let c = 0; c < chunks; c++) {
    const X = new Float32Array(T * BINS); for (let f = 0; f < T; f++) { const g = Math.min(c * step + f, frames - 1); X.set(F.subarray(g * BINS, (g + 1) * BINS), f * BINS); }
    const r = await enc.run({ x: new ort.Tensor('float32', X, [1, T, BINS]), ...st }); const E = r.encoder_out, [, L, W] = E.dims;
    for (const [n] of states) { st[n].dispose?.(); st[n] = r['new_' + n]; }
    for (let f = 0; f < L; f++, t++) {
      const e = new ort.Tensor('float32', E.data.slice(f * W, (f + 1) * W), [1, W]);
      for (let k = 0; k < 3; k++) {
        const z = (await joi.run({ encoder_out: e, decoder_out: await said() })).logit.data; let m = 0; for (let i = 1; i < z.length; i++) if (z[i] > z[m]) m = i;
        if (m === 0 || m === 4) break; let s = 0; for (let i = 0; i < z.length; i++) s += Math.exp(z[i] - z[m]);
        out.push([tokens[m], t * .04 - pad / 16000, -Math.log(s)]); a = b; b = m;
      }
    }
    postMessage({ id, part: (c + 1) / chunks });
  }
  // Letters to words: { w: the word, t: when (seconds), p: how sure (1 = certain) }
  const words = []; for (const [s, when, p] of out) { if (s[0] === '▁' || !words.length) words.push({ w: '', t: Math.max(0, when), end: when, ps: [] }); const o = words[words.length - 1]; o.w += s.replace('▁', ''); if (/[\p{L}\p{N}]/u.test(s)) { o.ps.push(p); o.end = when; } }
  return words.filter(o => o.w).map(({ w, t, end, ps }) => ({ w: w.replace(/’/g, "'"), t: +t.toFixed(2), end: +end.toFixed(2), p: ps.length ? +Math.exp(ps.reduce((x, y) => x + y, 0) / ps.length).toFixed(3) : 1 }));
}

if (typeof DedicatedWorkerGlobalScope !== 'undefined') onmessage = e => {
  const { id, job, sound } = e.data;
  busy = (busy || Promise.resolve()).then(async () => {
    try { if (job === 'download') { await download(); postMessage({ id, done: true }); } else if (job === 'start') { await start(); postMessage({ id, done: true }); } else postMessage({ id, done: true, words: await hear(sound, id) }); }
    catch (err) { postMessage({ id, error: String(err?.message || err) }); }
  });
};
