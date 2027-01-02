// Safety copies: one a day, seven kept, nothing to see for a new learner, an offer when the progress is gone, and bringing one back only adds.
import { boot, state, day, ROOT } from './kit.mjs';
import { createRequire } from 'node:module'; import path from 'node:path';
const { IDBFactory } = createRequire(path.join(process.env.KIT || path.resolve(ROOT, '../testkit'), 'x.js'))('fake-indexeddb');
let bad = 0; const ok = (x, what, more = '') => { if (!x) bad++; console.log(x ? 'ok ' : 'BAD', what, x ? '' : more); };
const read = idb => new Promise((res, rej) => { const r = idb.open('tcf-copies', 1); r.onupgradeneeded = () => r.result.createObjectStore('days', { keyPath: 'day' }); r.onerror = () => rej(r.error); r.onsuccess = () => { const q = r.result.transaction('days').objectStore('days').getAll(); q.onsuccess = () => { r.result.close(); res(q.result.sort((a, b) => (a.day < b.day ? -1 : 1))); }; }; });
const text = (id, date, t) => ({ id, date, task: 't1', prompt: 't1-1', text: t, words: 3 }), KEY = 'tcf-french-state-v1';

// 1. A new learner: no copy, no offer.
{ const idb = new IDBFactory(), p = await boot({ idb }); await p.wait(60); ok(!(await read(idb)).length && !p.$('#cpbox') && !p.errs.length, 'nothing done yet: no copy and no offer', p.errs[0]); p.close(); }
// 2. A learner with work: a copy of the state at the start of the day, one a day, and the newest seven.
const idb = new IDBFactory(); let st = state(9, { writings: [text('a', '2026-12-20', 'Mon premier texte.')] });
for (let d = 0; d < 9; d++) { const p = await boot({ st, idb, days: d }); await p.wait(40); if (d === 0) { const again = await boot({ st: state(12), idb }); await again.wait(40); again.close(); ok(JSON.parse((await read(idb))[0].json).writings.length === 1 && Object.keys(JSON.parse((await read(idb))[0].json).zero).length === 9, 'the first start of the day makes the copy, a later one leaves it'); } p.close(); }
const L = await read(idb); ok(L.length === 7 && L.at(-1).day === day(8) && L[0].day === day(2), 'seven days stay, the oldest go', L.map(x => x.day).join()); ok(L.every(x => x.work.lessons === 9 && x.work.texts === 1), 'each copy knows how much is in it', JSON.stringify(L[0]?.work));
// 3. The progress is gone: the first screen offers the newest copy, and one tap brings it back.
{ const p = await boot({ idb, days: 9 }); await p.until('#cpback', 3000).catch(() => null); ok(/still on this device/.test(p.text('#cpbox')) && /9 lessons, 1 text/.test(p.text('#cpbox')), 'progress gone: the copy is offered on the first screen', p.text().slice(0, 200)); p.click('#cpback'); await p.wait(80);
  const s = p.store(); ok(Object.keys(s.zero).length === 9 && s.writings.length === 1 && !p.$('#cpbox') && !p.errs.length, 'one tap, and everything is back', p.errs[0]); p.close(); }
// 4. What was saved cannot be read: it is put aside, never overwritten, and the copy is offered.
{ const p = await boot({ idb, days: 9, local: { [KEY]: '{"v":1,"zero":{"n01"', 'tcf-french-hello': '1' } }); await p.until('#cpback', 3000).catch(() => null); ok(p.W.localStorage.getItem(KEY + '-damaged')?.startsWith('{"v":1') && /could not be read/.test(p.text('#cpbox')), 'damaged progress is put aside, and the copy is offered', p.text().slice(0, 200)); p.click('#cpback'); await p.wait(80); ok(Object.keys(p.store().zero).length === 9, 'and comes back'); p.close(); }
// 5. In the settings: bringing back an old day adds what is missing and takes nothing away.
{ const now = state(['n01', 'z02', 'z03'], { writings: [text('b', '2026-12-25', 'Un texte de plus.')], settings: { theme: 'dark', rate: .9, newPerDay: 5 } }); now.zero.n01 = { date: '2026-12-25', right: 2, of: 5 };
  const p = await boot({ st: now, idb, days: 10 }); await p.wait(40); await p.go('#/settings'); await p.until('#copies [data-day]', 3000); const B = p.$$('#copies [data-day]'); ok(B.length === 7 && /Safety copies/.test(p.text('#copies')) && /3 lessons, 1 text/.test(p.text('#copies')), 'the settings list the days', p.text('#copies'));
  B.at(-1).click(); await p.wait(80); const s = p.store(); ok(Object.keys(s.zero).length === 9 && s.zero.n01.right === 2 && s.writings.map(w => w.id).join() === 'a,b' && s.settings.newPerDay === 5, 'the old day adds six lessons and a text, and what is new stays', JSON.stringify([Object.keys(s.zero).length, s.zero.n01, s.writings.map(w => w.id)])); ok(!p.errs.length, 'no errors', p.errs[0]); p.close(); }
// 6. A browser without the second box: the app works as before.
{ const p = await boot({ st: state(9) }); await p.go('#/settings'); await p.wait(40); ok(p.$('#bk') && !p.$('#copies details') && !p.errs.length, 'without the second box nothing breaks', p.errs[0]); p.close(); }
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
