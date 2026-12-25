// An update loads only what has changed (sw.js with data/files.json), and never keeps an old file: first install, a small update, a list of another version, no list,
// an old copy that comes from the server, a file that is missing in the saved copy. The real sw.js runs here with a pretend network and pretend caches.
import { ROOT } from './kit.mjs';
import fs from 'node:fs'; import vm from 'node:vm'; import { createHash } from 'node:crypto';
let bad = 0;
const ok = (x, what) => { if (!x) bad++; console.log(x ? 'ok ' : 'BAD', what); };
const SW = fs.readFileSync(ROOT + '/sw.js', 'utf8'), BASE = 'https://example.org/app/', stamp = s => createHash('sha256').update(s).digest('hex').slice(0, 12);
const rel = u => { const p = new URL(typeof u === 'string' ? u : u.url, BASE).href.split('?')[0].replace(BASE, ''); return p || './'; };
const core = [...SW.slice(SW.indexOf('const CORE = ['), SW.indexOf('];', SW.indexOf('const CORE = ['))).matchAll(/'([^']+)'/g)].map(m => m[1]), man = JSON.parse(fs.readFileSync(ROOT + '/data/manifest.json'));
const data = [man.words, man.placement, man.speaking, man.writing, ...man.listening, ...man.reading, ...man.mocks, ...Object.values(man.v2), ...Object.values(man.later)], ALL = [...core.filter(f => f !== './'), ...data];

// a pretend server: every file has a text; version() makes the next release
const site = v => { const f = Object.fromEntries(ALL.map(u => [u, 'text of ' + u])); f['data/manifest.json'] = JSON.stringify(man); f['js/app.js'] = `const VERSION = '${v}';`; return f; };
const list = (v, f) => JSON.stringify({ v, f: Object.fromEntries(Object.keys(f).map(u => [u, stamp(f[u])])) });
const boxes = new Map();
const caches = {
  open: async k => { if (!boxes.has(k)) boxes.set(k, new Map()); const m = boxes.get(k); return { match: async u => m.get(rel(u))?.clone(), put: async (u, r) => { m.set(rel(u), new Response(await r.arrayBuffer())); } }; },
  keys: async () => [...boxes.keys()], delete: async k => boxes.delete(k),
};
async function install(v, f, files = list(v, f)) {
  const asked = [], on = {}, S = { caches, Response, crypto: globalThis.crypto, URL, Uint8Array, JSON, Promise, Set, Map, Object, Error, console, location: { origin: 'https://example.org' }, clients: { claim: async () => { } }, skipWaiting() { }, addEventListener: (n, fn) => { on[n] = fn; } };
  S.Request = class { constructor(u) { this.url = new URL(u, BASE).href; } };
  S.fetch = async r => { const u = rel(r); asked.push(u); const t = u === 'data/files.json' ? files : u === './' ? f['index.html'] : f[u]; return t === undefined || t === null ? new Response('', { status: 404 }) : new Response(t); };
  S.self = S; vm.runInNewContext(SW.replace(/tcf-french-v[\d.]+/, 'tcf-french-v' + v), S);
  const run = async n => { let p; on[n]({ waitUntil: x => { p = x; } }); await p; };
  let err = null; try { await run('install'); await run('activate'); } catch (e) { err = e; }
  const m = boxes.get('tcf-french-v' + v) || new Map(), has = {}; for (const [u, r] of m) has[u] = await r.clone().text();
  return { asked: asked.filter(u => u !== 'data/files.json'), has, err };
}
const same = (r, f) => !r.err && ALL.every(u => r.has[u] === f[u]) && r.has['./'] === f['index.html'];
const N = new Set([...ALL, './']).size;

const a = site('1.0.0'), A = await install('1.0.0', a); ok(same(A, a) && A.asked.length >= N, `the first time everything is loaded (${A.asked.length} files)`);
const b = { ...site('1.1.0'), 'js/ui.js': 'new text', 'data/v2/zero.json': 'new lessons' }, B = await install('1.1.0', b);
ok(same(B, b), 'after an update every file is the new one'); ok(new Set(B.asked).size === 3 && ['js/app.js', 'js/ui.js', 'data/v2/zero.json'].every(u => B.asked.includes(u)), 'and only the three that changed were loaded: ' + B.asked.slice(0, 5)); ok([...boxes.keys()].join() === 'tcf-french-v1.1.0', 'the version before is gone');
const c = { ...site('1.2.0'), 'index.html': 'another page' }, C = await install('1.2.0', c); ok(same(C, c) && C.asked.includes('./') && C.asked.includes('index.html'), 'the start page counts for both of its addresses');
const d = { ...site('1.3.0'), 'js/ui.js': 'again' }, D = await install('1.3.0', d, list('1.2.0', c)); ok(same(D, d) && D.asked.length >= N, 'a list of another version: everything is loaded');
const e = site('1.4.0'), E = await install('1.4.0', e, null); ok(same(E, e) && E.asked.length >= N, 'no list: everything is loaded');
const g = site('1.5.0'), G = await install('1.5.0', g); ok(same(G, g) && G.asked.length >= N, 'nothing sure is known about the version before: everything is loaded');
// the server still sends an old file for one address: it is kept for now, as before, but the next update loads it again
const h = { ...site('1.6.0'), 'look.css': 'new colours' }, H = await install('1.6.0', { ...h, 'look.css': 'old colours' }, list('1.6.0', h)); ok(!H.err && H.has['look.css'] === 'old colours', 'an old copy from the server');
const i = { ...h, 'js/app.js': "const VERSION = '1.7.0';" }, I = await install('1.7.0', i); ok(same(I, i) && I.asked.includes('look.css') && new Set(I.asked).size === 2, 'the next update loads that file again');
boxes.get('tcf-french-v1.7.0').delete('js/ui.js'); const j = { ...i, 'js/app.js': "const VERSION = '1.8.0';" }, K = await install('1.8.0', j); ok(same(K, j) && K.asked.includes('js/ui.js'), 'a file that is missing in the saved copy is loaded');
const l = { ...j, 'js/app.js': "const VERSION = '1.8.0';" }, M = await install('1.9.0', l, list('1.9.0', l)); ok(M.err && boxes.has('tcf-french-v1.8.0'), 'a version that is not complete yet is refused, and the one before stays');
const o = { ...l, 'js/app.js': "const VERSION = '1.9.1';" }, P = await install('1.9.1', { ...o, 'js/app.js': l['js/app.js'] }, list('1.9.1', o)); ok(P.err && boxes.has('tcf-french-v1.8.0'), 'also when only the list is new');
// the list in the repository fits the files
const F = JSON.parse(fs.readFileSync(ROOT + '/data/files.json')); ok(SW.includes(`tcf-french-v${F.v}'`) && ALL.every(u => F.f[u] === stamp(fs.readFileSync(`${ROOT}/${u}`))), 'data/files.json fits the files (python3 tools/stamp.py)');
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
