// A grammar lesson or a word set that is left halfway goes on where it stopped, with the same questions and the same result as without the break.
import { boot, state } from './kit.mjs';
let bad = 0; const ok = (x, what, more = '') => { if (!x) bad++; console.log(x ? 'ok ' : 'BAD', what, x ? '' : more); };
const flat = p => p.$('#view').textContent.replace(/\s+/g, ' ').trim(), box = p => JSON.parse(p.W.localStorage.getItem('tcf-french-halfway') || '{}');
// One step on: the first answer, or the next page
const step = async p => { if (p.$('.tiles')) { p.$$('[data-t]').forEach(b => b.click()); p.click('#ck'); } else if (p.$('[data-c]')) p.click('[data-c]'); else if (p.$('.choice[data-i]')) p.click('.choice[data-i]'); else p.click('#nx'); await p.wait(2); if (p.$('#next')) { p.click('#next'); await p.wait(2); } };
const finish = async p => { let n = 0; for (; n < 80 && !p.$('.fin'); n++) await step(p); return n; };
for (const [route, id, list, kept] of [['#/lesson/g06', 'gr-g06', '#/grammar', s => s.grammar.g06], ['#/sets/co02/1', 'set-co02-1', '#/sets/co02', s => s.zero['set-co02-1']]]) {
  const p = await boot({ st: state(41, { path: 'some' }) }); await p.go(route); await step(p); ok(box(p)[id]?.i === 1, `${id}: the place is kept`);
  for (let n = 0; n < 4; n++) await step(p); const at = box(p)[id], here = flat(p);
  await p.go('#/today'); await p.go(list); ok(/You stopped at step 6 of/.test(flat(p)), `${id}: the list says so`);
  await p.go(route); ok(/You stopped at step 6 of/.test(flat(p)) && p.$('#again'), `${id}: it asks`, flat(p).slice(0, 80)); p.click('#nx'); await p.wait(2);
  const q = s => s.replace(/(🔊|Listen).*/, ''); const mixed = s => [...q(s)].sort().join(""); ok(mixed(flat(p)) === mixed(here), `${id}: the same page again`, flat(p).slice(0, 90) + ' / ' + here.slice(0, 90));
  ok(JSON.stringify({ ...box(p)[id], at: 0, S: 0 }) === JSON.stringify({ ...at, at: 0, S: 0 }), `${id}: nothing is counted twice`);
  await finish(p); const r = kept(p.store()); ok(p.$('.fin') && r.of > 4 && r.right <= r.of, `${id}: it ends as always`, JSON.stringify(r)); ok(!box(p)[id], `${id}: a finished one was not left`);
  await p.go('#/today'); await p.go(route); ok(!p.$('#again'), `${id}: the next time it starts new`); await step(p); await step(p); await p.go('#/today'); await p.go(route); p.click('#again'); await p.wait(2); ok(!box(p)[id] && !p.$('#again'), `${id}: "Start again" does`);
  p.W.localStorage.setItem('tcf-french-halfway', '{"' + id + '":5}'); await p.go('#/today'); await p.go(route); ok(!p.$('#again') && p.$('#nx'), `${id}: a damaged note does no harm`); ok(!p.errs.length, `${id}: no errors`, p.errs[0]); p.close();
}
// The result of a set with a break = the answers before it and after it
{ const p = await boot({ st: state(41, { path: 'some' }) }); await p.go('#/sets/co02/1'); const right = async () => { const h = p.$('.choice[data-i]'); if (!h) return step(p); for (const b of p.$$('.choice[data-i]')) { b.click(); break; } const w = p.$('.choice.right') === p.$$('.choice')[0]; n += w ? 1 : 0; asked++; p.click('#next'); await p.wait(2); }; let n = 0, asked = 0;
  for (let k = 0; k < 7; k++) await right(); await p.go('#/today'); await p.go('#/sets/co02/1'); p.click('#nx'); await p.wait(2); while (!p.$('.fin') && !/Once more/.test(flat(p))) await right(); await finish(p);
  const r = p.store().zero['set-co02-1']; ok(r.right === n && r.of === asked, 'right answers before and after the break are added', JSON.stringify([r, n, asked])); p.close(); }
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
