// node sync.mjs   Progress goes from device to device by itself. Two and three made-up devices share a made-up account (no real one, no internet):
// one old, one offline, one in the middle of a lesson. Nobody presses "Sync now", and nothing that was learned on any of them is lost.
import { boot, state, lessons, ROOT } from './kit.mjs';
import { walk } from './lessons.mjs';
import { createRequire } from 'node:module'; import path from 'node:path'; import fs from 'node:fs';
let bad = 0; const ok = (c, w, x = '') => { if (!c) { bad++; console.log('BAD', w, x); } else console.log('ok ', w); };
const { build } = createRequire(path.join(process.env.KIT, 'x.js'))('esbuild');
// The library of the account, played by a few lines: same names, same behaviour, one document for each person.
const FAKE = `const C = () => window.__cloud; export const initializeApp = () => ({}), getAuth = () => ({}), getFirestore = () => ({}), setPersistence = async () => {}, indexedDBLocalPersistence = 1, browserLocalPersistence = 2;
export const onAuthStateChanged = (a, fn) => { window.__auth = fn; setTimeout(() => fn(window.__user || null)); }, signInWithEmailAndPassword = async (a, email) => { window.__user = { email, uid: 'u1' }; setTimeout(() => window.__auth(window.__user)); }, createUserWithEmailAndPassword = signInWithEmailAndPassword, signOut = async () => window.__auth(null), sendPasswordResetEmail = async () => {};
export const doc = (d, c, id) => id, getDoc = async id => { C().reads++; await new Promise(r => setTimeout(r, C().slow)); if (C().fail) throw new Error('down'); const x = C().docs[id]; return { exists: () => !!x, data: () => JSON.parse(x) }; }, setDoc = async (id, v) => { await new Promise(r => setTimeout(r, C().slow)); if (C().fail) throw new Error('down'); C().writes++; C().docs[id] = JSON.stringify(v); };`;
const code = (await build({ entryPoints: [path.join(ROOT, 'js/app.js')], bundle: true, format: 'iife', write: false, logLevel: 'error', target: 'es2022', plugins: [{ name: 'account', setup(b) { b.onLoad({ filter: /vendor[\\/]firebase\.js$/ }, () => ({ contents: FAKE, loader: 'js' })); } }] })).outputFiles[0].text;
const cloud = () => ({ docs: {}, reads: 0, writes: 0, slow: 3, fail: false }), inside = c => (c.docs.u1 ? JSON.parse(JSON.parse(c.docs.u1).state) : null), ids = s => Object.keys(s?.zero || {}).sort().join(' ');
const local = { 'tcf-french-hello': '1' }, me = { email: 'learner@example.com', uid: 'u1' }, set = { teacher: 'device', rate: .9, newPerDay: 10, theme: 'auto' };
async function device(c, st, { user = me, hash = '', net = true } = {}) {
  const p = await boot({ st, local, hash, code, globals: { __cloud: c, __user: user } }); p.net = net; p.seen = 'visible';
  Object.defineProperty(p.W.navigator, 'onLine', { get: () => p.net, configurable: true }); Object.defineProperty(p.W.document, 'visibilityState', { get: () => p.seen, configurable: true });
  p.look = async v => { p.seen = v; p.W.document.dispatchEvent(new p.W.Event('visibilitychange')); await p.wait(60); }; p.online = async v => { p.net = v; p.W.dispatchEvent(new p.W.Event(v ? 'online' : 'offline')); await p.wait(60); };
  p.later = ms => { const D = p.W.Date, now = D.now; D.now = () => now() + ms; }; await p.wait(120); return p;
}
const L = lessons(), old = (n, at, more = {}) => ({ ...state(n), settings: set, updatedAt: at, ...more }), T0 = Date.now() - 864e5;
{ // 1. Two devices, one of them open all the time
  const c = cloud(), a = await device(c, old(3, T0)); ok(ids(inside(c)) === ids(state(3)), 'the first device puts its progress into the account', ids(inside(c)));
  const b = await device(c, null); ok(ids(b.store()) === ids(state(3)), 'a new device has it after signing in, without a button', ids(b.store())); await b.look('hidden');
  const r = await walk(a, L[3]); ok(!r.bad.length && a.store().zero[L[3].id], 'a lesson is finished on the first device', r.bad[0]); a.look('hidden'); await a.wait(80);
  ok(inside(c).zero[L[3].id], 'the app is closed right after it, and the account has the lesson'); b.later(9000); await b.look('visible'); ok(b.store().zero[L[3].id], 'the other device was open all the time and has it when you come back to it');
  const w = c.writes; for (let i = 0; i < 4; i++) { for (const x of [a, b]) { x.later(9000); await x.look('hidden'); await x.look('visible'); } } ok(c.writes === w, 'coming back without anything new writes nothing', c.writes - w);
  // 2. A device with old progress and a newer clock, with one lesson that nobody else has
  const d = await device(c, old([L[0].id, L[9].id], Date.now() + 5000)); ok(ids(inside(c)) === [...L.slice(0, 4), L[9]].map(l => l.id).sort().join(' ') && ids(d.store()) === ids(inside(c)), 'an old device brings its lesson and takes nothing away', ids(inside(c)));
  // 3. Without internet
  await d.online(false); d.W.localStorage.getItem('x'); await d.go('#/settings'); const npd = d.$('#npd'); npd.value = '5'; npd.dispatchEvent(new d.W.Event('change', { bubbles: true })); await d.look('hidden'); await d.look('visible'); ok(/Offline/.test(d.text('[data-pane="account"]')), 'offline it says so, and that everything is saved here', d.text('[data-pane="account"]').slice(0, 120));
  const r2 = await walk(d, L[5]); ok(!r2.bad.length && !inside(c).zero[L[5].id], 'a lesson without internet stays on the device'); await walk(a, L[4]); await a.look('hidden'); await d.go('#/today'); await d.online(true); await d.wait(80);
  ok(inside(c).zero[L[5].id] && inside(c).zero[L[4].id] && d.store().zero[L[4].id], 'back online, both lessons are in the account and here', ids(inside(c)));
  a.later(9000); await a.go('#/today'); await a.look('visible'); ok(a.store().zero[L[5].id] && ids(a.store()) === ids(inside(c)), 'and on the first device too');
  // 4. In the middle of a lesson, and of a text
  await b.go('#/zero/' + L[6].id); b.$('#nx')?.click(); await b.wait(10); const was = b.$('#view').innerHTML; b.later(9000); await b.look('visible'); ok(b.$('#view').innerHTML === was && !b.store().zero[L[5].id], 'a lesson that is open is not touched'); const r3 = await walk(b, L[6]); ok(!r3.bad.length, 'it can be finished', r3.bad[0]);
  await b.go('#/today'); await b.wait(20); ok(b.store().zero[L[5].id] && b.store().zero[L[6].id], 'then both are here: the lesson and what came from the other device'); await b.look('hidden'); ok(inside(c).zero[L[6].id] && inside(c).zero[L[5].id], 'and in the account');
  await a.go('#/writing/t1/t1-4'); a.$('#txt').value = 'Salut Paul,'; a.$('#txt').dispatchEvent(new a.W.Event('input')); a.later(9000); await a.look('visible'); ok(a.$('#txt')?.value === 'Salut Paul,', 'a text you are writing stays as it is'); await a.go('#/today'); await a.wait(20); ok(a.store().zero[L[6].id], 'the news comes in on the next main page');
  ok(!a.errs.length && !b.errs.length && !d.errs.length, 'no errors', [a, b, d].map(x => x.errs[0]).join(' ')); [a, b, d].forEach(x => x.close());
}
{ // 5. By itself while you work: soon after a change, but not for every answer
  const c = cloud(), a = await device(c, old(2, T0)); const w = c.writes; await a.go('#/settings'); for (const v of ['5', '8', '12']) { a.$('#npd').value = v; a.$('#npd').dispatchEvent(new a.W.Event('change', { bubbles: true })); await a.wait(30); } ok(c.writes === w, 'three quick changes don\'t write three times'); a.later(20000); a.$('#npd').value = '15'; a.$('#npd').dispatchEvent(new a.W.Event('change', { bubbles: true })); await a.wait(2800); ok(c.writes === w + 1 && inside(c).settings.newPerDay === 15, 'a moment later they are in the account, in one go', c.writes - w);
  ok(/syncs by itself/.test(a.text('[data-pane="account"]')) && /Synced ✓ at/.test(a.text('#syncline')) && a.$('#syncNow'), 'the Profile page says so, and the button is still there', a.text('[data-pane="account"]').slice(0, 160)); a.close();
  // 6. An account that can't be read is never written over; a server that is down is asked again later
  const u = cloud(); u.docs.u1 = JSON.stringify({ state: '{"zero":{"z', updatedAt: 1 }); const b = await device(u, old(2, T0)); ok(u.writes === 0 && ids(b.store()) === ids(state(2)), 'unreadable progress in the account is left alone'); b.close();
  const f = cloud(); f.fail = true; const e = await device(f, old(2, T0)); await e.go('#/settings'); ok(/tries again/.test(e.text('#syncline')), 'when the server is down it says that it tries again', e.text('#syncline')); f.fail = false; e.later(9000); await e.look('visible'); ok(ids(inside(f)) === ids(state(2)), 'and it does'); e.close();
}
{ // 7. Signed out, then in
  const c = cloud(); c.docs.u1 = JSON.stringify({ state: JSON.stringify(old(5, T0)), updatedAt: T0 }); const a = await device(c, old([L[0].id, L[8].id], T0 + 1000), { user: null, hash: '#/settings' });
  ok(/only on this device/.test(a.text('[data-pane="account"]')) && /Sign in once on each device/.test(a.text('[data-pane="account"]')) && a.$('[data-pane="account"]').open && c.reads === 0, 'signed out, the Profile page says so plainly', a.text('[data-pane="account"]').slice(0, 200));
  a.$('#em').value = me.email; a.$('#pw').value = 'secret-1'; a.click('#in'); await a.wait(150); ok(ids(a.store()) === [...L.slice(0, 5), L[8]].map(l => l.id).sort().join(' ') && ids(inside(c)) === ids(a.store()), 'after signing in both are joined', ids(a.store())); ok(!a.errs.length, 'no errors', a.errs[0]); a.close();
}
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(0);
