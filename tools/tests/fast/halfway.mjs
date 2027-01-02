// A grammar lesson or a word set that is left halfway goes on where it stopped, with the same questions and the same result as without the break.
import { boot, state } from './kit.mjs';
let bad = 0; const ok = (x, what, more = '') => { if (!x) bad++; console.log(x ? 'ok ' : 'BAD', what, x ? '' : more); };
const flat = p => p.$('#view').textContent.replace(/\s+/g, ' ').trim(), box = p => JSON.parse(p.W.localStorage.getItem('tcf-french-halfway') || '{}');
// One step on: the first answer, or the next page
const step = async p => { if (p.$('.tiles')) { p.$$('[data-t]').forEach(b => b.click()); p.click('#ck'); } else if (p.$('[data-c]')) p.click('[data-c]'); else if (p.$('.choice[data-i]')) p.click('.choice[data-i]'); else p.click('#nx'); await p.wait(2); if (p.$('#next')) { p.click('#next'); await p.wait(2); } };
const finish = async p => { let n = 0; for (; n < 80 && !p.$('.fin'); n++) await step(p); return n; };
for (const [route, id, list, kept] of [['#/lesson/g06', 'gr-g06', '#/grammar', s => s.grammar.g06], ['#/sets/co02/1', 'set-co02-1', '#/sets/co02', s => s.zero['set-co02-1']]]) {
  const p = await boot({ st: state(46, { path: 'some' }) }); await p.go(route); await step(p); ok(box(p)[id]?.i === 1, `${id}: the place is kept`);
  for (let n = 0; n < 4; n++) await step(p); const at = box(p)[id], here = flat(p);
  await p.go('#/today'); await p.go(list); ok(/You stopped at step 6 of/.test(flat(p)), `${id}: the list says so`);
  await p.go(route); ok(/You stopped at step 6 of/.test(flat(p)) && p.$('#again'), `${id}: it asks`, flat(p).slice(0, 80)); p.click('#nx'); await p.wait(2);
  const q = s => s.replace(/(🔊|Listen).*/, ''); const mixed = s => [...q(s)].sort().join(""); ok(mixed(flat(p)) === mixed(here), `${id}: the same page again`, flat(p).slice(0, 90) + ' / ' + here.slice(0, 90));
  ok(JSON.stringify({ ...box(p)[id], at: 0, S: 0 }) === JSON.stringify({ ...at, at: 0, S: 0 }), `${id}: nothing is counted twice`);
  await finish(p); const r = kept(p.store()); ok(p.$('.fin') && r.of > 4 && r.right <= r.of, `${id}: it ends as always`, JSON.stringify(r)); ok(!box(p)[id], `${id}: a finished one was not left`);
  await p.go('#/today'); await p.go(route); ok(!p.$('#again'), `${id}: the next time it starts new`); await step(p); await step(p); await p.go('#/today'); await p.go(route); p.click('#again'); await p.wait(2); ok(!box(p)[id] && !p.$('#again'), `${id}: "Start again" does`);
  p.W.localStorage.setItem('tcf-french-halfway', '{"' + id + '":5}'); await p.go('#/today'); await p.go(route); ok(!p.$('#again') && p.$('#nx'), `${id}: a damaged note does no harm`); ok(!p.errs.length, `${id}: no errors`, p.errs[0]); p.close();
}
// The lessons that use carry(): leave after some steps, go on, and the result counts every question once
const J = async f => JSON.parse(await (await import('node:fs/promises')).readFile(new URL(`../../../data/v2/${f}.json`, import.meta.url), 'utf8'));
const one = async (f, k) => (await J(f))[k][0].id, rd = (await J('readsteps')).steps, mixId = rd.find(x => x.mix).id;
for (const [route, id, of] of [['almost/' + await one('almost', 'lessons'), 'al', 9], ['examfr/' + await one('examfr', 'lessons'), 'xf', 0], ['firstear/' + await one('firstear', 'sets'), 'fe', 8], ['ladder/' + await one('ladder', 'climbs'), 'ld', 3], ['reads/' + rd[0].id, 'rd', 4], ['reads/' + mixId, 'rd', 5], ['long/' + await one('long', 'texts'), 'lt', 3]]) {
  const key = id + '-' + route.split('/')[1], p = await boot({ st: state(46, { path: 'some' }) }), go = async () => { const g = p.$('.taplines:not(.found) [data-g]'); if (g) { p.$$('[data-g]').forEach(b => b.click()); await p.wait(2); } if (p.$('#skq') && !p.$('.choice:not([disabled])')) { p.click('#skq'); await p.wait(2); } else if (p.$('.choice:not([disabled])')) { p.$('.choice:not([disabled])').click(); await p.wait(2); if (p.$('#next')) p.click('#next'); } else p.click('#nx'); await p.wait(2); };
  const title = () => q0(flat(p)), q0 = s => s.slice(0, 60); await p.go('#/' + route); for (let n = 0; n < 40 && !(box(p)[key]?.i >= 3); n++) await go();
  const was = box(p)[key]; ok(was?.i >= 3, `${route}: the place is kept`, JSON.stringify(was)); await p.go('#/today'); await p.go('#/' + route); ok(/You stopped at step \d+ of/.test(flat(p)) && p.$('#again'), `${route}: it asks`, flat(p).slice(0, 90));
  p.click('#nx'); await p.wait(2); const now = box(p)[key], bare = x => JSON.stringify({ ...x, at: 0 }); ok(bare(now) === bare(was), `${route}: the same step, the same answers`, bare(was) + ' / ' + bare(now));
  for (let n = 0; n < 60 && !p.$('.fin'); n++) await go(); const r = p.store().zero[route.split('/')[1]]; ok(p.$('.fin') && r && (!of || r.of === of) && r.right <= r.of, `${route}: it ends as always`, JSON.stringify(r) + flat(p).slice(0, 120)); ok(!box(p)[key], `${route}: a finished one was not left`);
  await p.go('#/today'); await p.go('#/' + route); ok(!/You stopped/.test(flat(p)), `${route}: the next time it starts new`); for (let n = 0; n < 40 && !(box(p)[key]?.i >= 2); n++) await go(); await p.go('#/today'); await p.go('#/' + route); p.click('#again'); await p.wait(2); ok(!box(p)[key] && !/You stopped/.test(flat(p)), `${route}: "Start again" does`); ok(!p.errs.length, `${route}: no errors`, p.errs[0]); p.close();
}
// The result of a set with a break = the answers before it and after it
{ const p = await boot({ st: state(46, { path: 'some' }) }); await p.go('#/sets/co02/1'); const right = async () => { const h = p.$('.choice[data-i]'); if (!h) return step(p); for (const b of p.$$('.choice[data-i]')) { b.click(); break; } const w = p.$('.choice.right') === p.$$('.choice')[0]; n += w ? 1 : 0; asked++; p.click('#next'); await p.wait(2); }; let n = 0, asked = 0;
  for (let k = 0; k < 7; k++) await right(); await p.go('#/today'); await p.go('#/sets/co02/1'); p.click('#nx'); await p.wait(2); while (!p.$('.fin') && !/Once more/.test(flat(p))) await right(); await finish(p);
  const r = p.store().zero['set-co02-1']; ok(r.right === n && r.of === asked, 'right answers before and after the break are added', JSON.stringify([r, n, asked])); p.close(); }
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
