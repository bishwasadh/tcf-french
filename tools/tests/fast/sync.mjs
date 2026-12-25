// node sync.mjs [folder of an older version]   Progress goes from device to device by itself. Two and three made-up devices share a made-up account (no real one, no internet):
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
const program = async root => (await build({ entryPoints: [path.join(root, 'js/app.js')], bundle: true, format: 'iife', write: false, logLevel: 'error', target: 'es2022', plugins: [{ name: 'account', setup(b) { b.onLoad({ filter: /vendor[\\/]firebase\.js$/ }, () => ({ contents: FAKE, loader: 'js' })); } }] })).outputFiles[0].text;
const code = await program(ROOT);
const cloud = () => ({ docs: {}, reads: 0, writes: 0, slow: 3, fail: false }), inside = c => (c.docs.u1 ? JSON.parse(JSON.parse(c.docs.u1).state) : null), ids = s => Object.keys(s?.zero || {}).sort().join(' ');
const local = { 'tcf-french-hello': '1' }, me = { email: 'learner@example.com', uid: 'u1' }, set = { teacher: 'device', rate: .9, newPerDay: 10, theme: 'auto' };
async function device(c, st, { user = me, hash = '', net = true, version = code } = {}) {
  const p = await boot({ st, local, hash, code: version, globals: { __cloud: c, __user: user } }); p.net = net; p.seen = 'visible';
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
// What someone does by hand: signs in, meets, saves and takes out a word, chooses a setting
const signIn = async p => { await p.go('#/settings'); p.$('#em').value = me.email; p.$('#pw').value = 'secret-1'; p.click('#in'); await p.wait(150); };
const meet = async (...P) => { for (let i = 0; i < 2; i++) for (const p of P) { await p.go('#/today'); p.later(9000); await p.look('hidden'); await p.look('visible'); await p.wait(30); } };      // each one leaves the app and comes back, twice
const keep = async (p, w) => { await p.go('#/word/' + w); await p.until('#sv', 3000); p.click('#sv'); await p.wait(10); }, drop = async (p, w) => { await p.go('#/today'); await p.go('#/wordlist/mine/list'); p.$(`[data-del="my-${w}"]`).click(); await p.wait(10); };
const pick = async (p, id, v) => { await p.go('#/settings'); p.$(id).value = v; p.$(id).dispatchEvent(new p.W.Event('change', { bubbles: true })); await p.wait(10); }, mine = s => Object.keys(s?.myWords || {}).map(k => k.slice(3)).sort().join(' ');
const word = (fr, date, more = {}) => ({ ['my-' + fr]: { id: 'my-' + fr, fr, form: fr, en: fr, ex: `Voilà ${fr}.`, date, ...more } }), DAY = n => { const d = new Date(Date.now() + n * 864e5), z = x => String(x).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; };
{ // 8. A new device where a lesson is done before signing in: the settings somebody chose win over standard ones nobody touched
  const chosen = { theme: 'dark', rate: .9, newPerDay: 5, pace: .7, teacher: 'm', accent: 'fr' }, is = (s, more = {}) => Object.entries({ ...chosen, ...more }).filter(([k, v]) => s.settings[k] !== v).map(([k]) => k + ' ' + s.settings[k]).join(', ');
  const c = cloud(), a = await device(c, { ...old(3, T0), settings: chosen }); await a.look('hidden'); const n = await device(c, null, { user: null }), r = await walk(n, L[0]); ok(!r.bad.length && n.store().updatedAt > T0 && n.store().settings.theme === 'auto', 'a new device does a lesson before signing in', r.bad[0]);
  await signIn(n); ok(!is(n.store()) && !is(inside(c)), 'then speed, voice, look and words a day are the chosen ones, here and in the account', is(n.store()) + ' / ' + is(inside(c))); await meet(a, n); ok(!is(a.store()), 'and they stay on the first device', is(a.store()));
  await pick(n, '#theme', 'auto'); await meet(n, a); ok(!is(a.store(), { theme: 'auto' }) && !is(n.store(), { theme: 'auto' }), 'a standard value that somebody chooses goes to the other device too', is(a.store(), { theme: 'auto' }));
  const m = await device(c, null, { user: null }); await pick(m, '#npd', '15'); await walk(m, L[1]); await signIn(m); await meet(m, a, n); for (const x of [a, n, m]) ok(!is(x.store(), { theme: 'auto', newPerDay: 15 }), 'a setting chosen on a new device before signing in counts, the others stay', is(x.store(), { theme: 'auto', newPerDay: 15 }));
  const w = c.writes; await meet(a, n, m); ok(c.writes === w, 'and then nothing goes back and forth', c.writes - w); ok(![a, n, m].some(x => x.errs.length), 'no errors', [a, n, m].map(x => x.errs[0]).join(' ')); [a, n, m].forEach(x => x.close());
}
{ // 9. A word that is taken out goes away on every device. A word saved again later stays. No other word gets lost.
  const both = { ...word('chien', '2026-12-20'), ...word('pain', '2026-12-20'), ...word('maison', DAY(0)) }, card = { due: '2026-12-22T10:00:00.000Z', stability: 1, difficulty: 5, reps: 1, lapses: 0, state: 2, last_review: '2026-12-21T10:00:00.000Z' };
  const c = cloud(), st = { ...old(3, T0), myWords: both, cards: { 'my-chien': card, 'my-pain': card } }, a = await device(c, st), b = await device(c, structuredClone(st)); await meet(a, b); ok(mine(a.store()) === 'chien maison pain' && mine(b.store()) === 'chien maison pain', 'two devices have the same three words', mine(a.store()) + ' / ' + mine(b.store()));
  await drop(a, 'chien'); await drop(a, 'maison'); ok(mine(a.store()) === 'pain', 'two of them are taken out on one device'); await meet(a, b); for (const [x, s] of [['there', b.store()], ['here', a.store()], ['in the account', inside(c)]]) ok(mine(s) === 'pain' && !s.cards['my-chien'] && s.cards['my-pain'], 'they are gone ' + x, mine(s));
  await b.online(false); await keep(b, 'chien'); await b.online(true); await meet(b, a); ok(mine(a.store()) === 'chien pain' && mine(b.store()) === 'chien pain', 'saved again on the other device, the word stays on both', mine(a.store()) + ' / ' + mine(b.store()));
  await drop(b, 'chien'); await keep(b, 'chien'); await meet(b, a); ok(mine(a.store()) === 'chien pain' && mine(b.store()) === 'chien pain', 'taken out and saved again at once, too', mine(a.store()));
  await a.online(false); await b.online(false); await drop(a, 'pain'); await keep(b, 'gare'); await b.go('#/today'); await keep(a, 'table'); await a.online(true); await b.online(true); await meet(a, b); ok(mine(a.store()) === 'chien gare table' && mine(b.store()) === 'chien gare table' && mine(inside(c)) === 'chien gare table', 'one offline takes a word out, the other saves one: both arrive', mine(a.store()) + ' / ' + mine(b.store()));
  const n = await device(c, null, { user: null }); n.later(6e5); await keep(n, 'pain');      // (the clocks of the others were put forward by meet)
  await signIn(n); await meet(n, a, b); ok([a, b, n].every(x => mine(x.store()) === 'chien gare pain table'), 'a new device saved the word later, before signing in: it stays', mine(n.store()));
  const w = c.writes; await meet(a, b, n); ok(c.writes === w, 'and then nothing goes back and forth', c.writes - w); ok(![a, b, n].some(x => x.errs.length), 'no errors', [a, b, n].map(x => x.errs[0]).join(' ')); [b, n].forEach(x => x.close());
  // A device with an older version knows nothing of all this: it writes the word back and leaves out the notes. The newer one puts it right again.
  await drop(a, 'gare'); await meet(a); const S = inside(c); delete S.gone; delete S.setAt; Object.assign(S.myWords, word('gare', DAY(-1)), word('lait', DAY(0))); S.updatedAt = Date.now() + 5e6; c.docs.u1 = JSON.stringify({ state: JSON.stringify(S), updatedAt: S.updatedAt });
  await meet(a); ok(mine(a.store()) === 'chien lait pain table' && mine(inside(c)) === 'chien lait pain table', 'an older version brings its new word, and the one that was taken out stays out', mine(a.store())); a.close();
}
if (process.argv[2]) { // 10. The same with a real older version of the app on one device, until it gets the new one
  const version = await program(path.resolve(process.argv[2])), c = cloud(), both = { ...word('chien', '2026-12-20'), ...word('pain', '2026-12-20') }, st = { ...old(3, T0), settings: { ...set, pace: .7, theme: 'dark' }, myWords: both };
  const a = await device(c, st); let o = await device(c, structuredClone(st), { version }); await meet(a, o); await drop(a, 'chien'); await pick(a, '#npd', '5'); await meet(a, o, a); ok(mine(a.store()) === 'pain', 'an older version still has the word, here it stays out', mine(a.store()));
  await keep(o, 'gare'); const r = await walk(o, L[5]); await meet(o, a, o, a); ok(!r.bad.length && mine(a.store()) === 'gare pain' && a.store().zero[L[5].id], 'its new word and its lesson arrive', mine(a.store())); ok(a.store().settings.pace === .7 && a.store().settings.theme === 'dark' && a.store().settings.newPerDay === 5, 'the settings stay', JSON.stringify(a.store().settings));
  const n = await device(c, null, { user: null, version }); await walk(n, L[0]); await signIn(n); await meet(n, a); ok(a.store().settings.pace === .7 && a.store().settings.theme === 'dark' && a.store().settings.newPerDay === 5, 'a new device with an older version does a lesson before signing in: the chosen settings stay here', JSON.stringify(a.store().settings)); n.close();
  const s = o.store(); o.close(); o = await device(c, s); await meet(o, a, o); ok(mine(o.store()) === 'gare pain' && mine(a.store()) === 'gare pain' && mine(inside(c)) === 'gare pain' && ids(o.store()) === ids(a.store()), 'after its update both have the same words and lessons', mine(o.store()) + ' / ' + mine(a.store())); ok(o.store().settings.newPerDay === 5 && o.store().settings.pace === .7, 'and the same settings', JSON.stringify(o.store().settings));
  const w = c.writes; await meet(a, o); ok(c.writes === w && !a.errs.length && !o.errs.length, 'then it is quiet, and no errors', c.writes - w + ' ' + [a, o].map(x => x.errs[0]).join(' ')); [a, o].forEach(x => x.close());
}
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(0);
