// The speech checker, in its own thread so that the screen never freezes. Everything runs on this device: no sound leaves it.
// Sound (16,000 values a second) -> TinyASR, a small French model (tools/tinyasr/README.md) -> words, each with how sure the model is.
const BOX = 'tcf-hear-2';                                            // own box in the browser's storage, so an app update does not load it again (see sw.js)
const at = f => new URL('../data/hear2/' + f, import.meta.url).href;
let M = null, X = null, model = 0, lang = 0, busy = null;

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
const file = (f, size) => Promise.all(cuts(size).map(([x, y]) => piece(f, size, x, y)));
async function list() {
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
  const m = await list(); let done = 0; const c = await caches.open(BOX);
  for (const [f, size] of Object.values(m.files).flat()) for (const [x, y] of cuts(size)) { await piece(f, size, x, y); done += y - x; postMessage({ part: done / m.bytes }); }
  await c.put(at('ready'), new Response('ok'));
}
// The engine keeps its own memory: bytes are put in, and texts end with a zero.
const mem = () => new Uint8Array(X.memory.buffer);
const put = b => { const p = X.tinyasr_alloc(b.length); mem().set(b, p); return p; };
const text = p => { if (!p) return ''; const m = mem(); let e = p; while (m[e]) e++; return new TextDecoder().decode(m.slice(p, e)); };
async function start() {
  if (model) return; const m = await list();
  X = (await WebAssembly.instantiate(await unpack(m.files.engine), { env: { now: () => performance.now() / 1000 } })).instance.exports;
  const a = await unpack(m.files.model), v = await unpack(m.files.vad), pa = put(a), pv = put(v), err = X.tinyasr_alloc(256); mem()[err] = 0;
  const h = X.tinyasr_load(pa, a.length, pv, v.length, err, 256); X.tinyasr_dealloc(pa, a.length); X.tinyasr_dealloc(pv, v.length);
  if (!h) { const why = text(err); X = null; throw new Error(why || 'The speech checker did not start.'); }
  lang = put(new TextEncoder().encode('fr\0')); model = h;
}

// ---------- Sound to words ----------
const BEFORE = 4800, AFTER = 25600, BEAM = 4, FIVE = 80000;             // a little silence before and after, or a short word gets lost
async function hear(sound, id) {
  await start(); const x = new Float32Array(BEFORE + sound.length + AFTER); x.set(sound, BEFORE);
  const err = X.tinyasr_alloc(256); mem()[err] = 0; const f = X.tinyasr_file_new(model, lang, BEAM, err, 256), why = text(err); X.tinyasr_dealloc(err, 256); if (!f) throw new Error(why || 'The speech checker did not start.');
  const words = [], take = () => { for (let r; (r = X.tinyasr_file_next(f));) for (const w of JSON.parse(text(r))) {
    const o = words[words.length - 1]; if (w.join && o) { o.w += w.text; o.end = w.end; o.p = Math.min(o.p, w.p); } else words.push({ w: w.text, t: w.start, end: w.end, p: w.p });
  } };
  try {
    for (let i = 0; i < x.length; i += FIVE) {
      const c = x.subarray(i, i + FIVE), p = X.tinyasr_alloc(c.length * 4); new Float32Array(X.memory.buffer, p, c.length).set(c); X.tinyasr_file_push(f, p, c.length); X.tinyasr_dealloc(p, c.length * 4);
      take(); postMessage({ id, part: Math.max(0, X.tinyasr_file_position(f)) * 16000 / x.length });
    }
    X.tinyasr_file_finish(f); take(); postMessage({ id, part: 1 });
  } finally { X.tinyasr_file_free(f); }
  const back = t => +Math.max(0, t - BEFORE / 16000).toFixed(2);
  return words.filter(o => o.w.trim()).map(({ w, t, end, p }) => ({ w: w.trim().replace(/’/g, "'"), t: back(t), end: back(end), p }));
}

if (typeof DedicatedWorkerGlobalScope !== 'undefined') onmessage = e => {
  const { id, job, sound } = e.data;
  busy = (busy || Promise.resolve()).then(async () => {
    try { if (job === 'download') { await download(); postMessage({ id, done: true }); } else if (job === 'start') { await start(); postMessage({ id, done: true }); } else postMessage({ id, done: true, words: await hear(sound, id) }); }
    catch (err) { postMessage({ id, error: String(err?.message || err) }); }
  });
};
