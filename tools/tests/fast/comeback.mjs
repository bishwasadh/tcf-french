// Grammar lessons come back: a done lesson returns with one question after 2, 7, 21 and 60 days, at the start of another lesson, and never changes a result.
import { boot, state, day, ROOT } from './kit.mjs';
import fs from 'node:fs';
let bad = 0; const ok = (x, what, more = '') => { if (!x) bad++; console.log(x ? 'ok ' : 'BAD', what, x ? '' : more); };
const L = JSON.parse(fs.readFileSync(ROOT + '/data/v2/grammar.json')).lessons, by = Object.fromEntries(L.map(l => [l.id, l])), flat = s => String(s ?? '').replace(/\s+/g, ' ').trim();
const start = async (grammar, zero = {}) => { const S = state(41, { path: 'some' }); Object.assign(S.zero, zero); return boot({ st: { ...S, grammar: Object.fromEntries(Object.entries(grammar).map(([k, d]) => [k, { date: day(-d), right: 4, of: 5 }])) } }); };
const old = p => /earlier lesson/.test(flat(p.$('#view .small.muted')?.textContent));
// Which lesson is asked, and its right answer
const which = p => { const q = flat(p.$('.zq').textContent), C = p.$$('[data-c]').map(b => flat(b.textContent)).sort().join('|'); return L.flatMap(l => l.check.map(c => ({ l, c }))).filter(({ c }) => flat(c.q) === q && c.ch.map(flat).sort().join('|') === C); };
const answer = (p, right) => { const w = which(p), want = flat(w[0].c.ch[w[0].c.a]); p.$$('[data-c]').find(b => (flat(b.textContent) === want) === right).click(); };
// Goes to the end of a lesson: answers right, and tiles as they come
const finish = async p => { for (let n = 0; n < 60 && !p.$('.fin'); n++) { if (p.$('#next')) p.click('#next'); else if (p.$('[data-c]')) p.click('[data-c]'); else if (p.$('.tiles')) { p.$$('[data-t]').forEach(b => b.click()); p.click('#ck'); } else p.click('#nx'); await p.wait(2); } };

let p = await start({ g01: 1, g02: 1 }); await p.go('#/lesson/g05'); ok(!old(p) && p.$('.gwhy'), 'one day later nothing comes back'); p.close();
p = await start({}); await p.go('#/lesson/g01'); ok(p.$('.gwhy'), 'the first lesson opens as always'); p.close();

p = await start({ g01: 3, g02: 30, g03: 10, g04: 5, g05: 2 }); await p.go('#/lesson/g06'); const seen = [];
for (let n = 0; n < 3; n++) { ok(old(p), `question ${n + 1} is from an earlier lesson`, p.text().slice(0, 90)); const w = which(p); seen.push(w[0].l.id); ok(!p.text().includes(w[0].l.title_en), 'it does not say which rule it is'); if (n === 1) { p.click('#pv'); ok(which(p)[0].l.id === seen[0], 'Back shows the question before'); answer(p, false); p.click('#next'); await p.wait(2); } answer(p, n !== 1); ok(flat(p.$('.fbar').textContent).includes('From the lesson: ' + flat(w[0].l.title_en)), 'the answer says which lesson it was', flat(p.$('.fbar').textContent)); p.click('#next'); await p.wait(2); }
ok(seen.join() === 'g02,g03,g04', 'the ones that wait longest first', seen.join()); ok(p.$('.gwhy'), 'then the lesson begins');
let Z = p.store().zero; ok(Z['gr-g02'].s === 1 && Z['gr-g03'].s === 0 && Z['gr-g04'].s === 1 && Z['gr-g02'].date === day(0) && !Z['gr-g01'], 'right: the gap grows. Wrong: it starts again', JSON.stringify(Z['gr-g03']));
ok(Object.entries(p.store().drills.wrong || {}).some(([k, n]) => k.startsWith('m:g03:') && n === 1), 'the wrong one waits in "Mixed grammar", too'); ok(p.store().grammar.g03.right === 4 && p.store().grammar.g03.date === day(-10), 'the result of the old lesson stays');
await finish(p); const g = p.store().grammar.g06; ok(p.$('.fin') && g.date === day(0) && g.of > by.g06.check.length && g.of <= by.g06.check.length + 3 && g.right <= g.of, 'the end counts only the new lesson', JSON.stringify(g));
await p.go('#/grammar'); await p.go('#/lesson/g07'); ok(p.$('.gwhy'), 'once a day is enough'); ok(!p.errs.length, 'no errors', p.errs[0]); p.close();

p = await start({ g01: 30, g02: 30, g03: 30 }, { 'gr-g01': { date: day(-6), s: 1 }, 'gr-g02': { date: day(-7), s: 1 }, 'gr-g03': { date: day(-59), s: 3 } }); await p.go('#/lesson/g06'); ok(old(p) && which(p).some(w => w.l.id === 'g02') && /1 of 1/.test(p.text()), 'each gap is kept: 6 of 7 days and 59 of 60 are too early', p.text().slice(0, 90)); p.close();
p = await start({ g01: 9, g02: 9 }); await p.go('#/lesson/g06'); for (let n = 0; n < 2; n++) { p.click('#skq'); await p.wait(2); } ok(p.$('.gwhy') && !Object.keys(p.store().zero).some(k => k.startsWith('gr-')), 'skipped: nothing is written, it waits'); await finish(p); ok(!/skipped/.test(p.text()), 'skipping them takes nothing from the lesson', p.text().slice(0, 120)); p.close();
// A lesson asks four questions at a time: first the first four, later any four, so another time brings others.
ok(L.every(l => l.check.length >= 4), 'every lesson has four questions or more', L.filter(l => l.check.length < 4).map(l => l.id).join());
{ const asked = async p => { const got = new Set(); await p.go('#/today'); await p.go('#/lesson/g06'); for (let n = 0; n < 60 && !p.$('.fin'); n++) { if (p.$('#next')) p.click('#next'); else if (p.$('[data-c]')) { const w = which(p); if (w.length && w[0].l.id === 'g06') got.add(by.g06.check.indexOf(w[0].c)); p.click('[data-c]'); } else if (p.$('.tiles')) { p.$$('[data-t]').forEach(b => b.click()); p.click('#ck'); } else p.click('#nx'); await p.wait(2); } return [...got].sort(); };
  const p = await start({}), one = await asked(p), all = new Set(); for (let i = 0; i < 12; i++) { const r = await asked(p); if (r.length !== 4) all.add('x'); r.forEach(k => all.add(k)); }
  ok(one.join() === '0,1,2,3', 'the first time: the first four', one.join()); ok(all.size === by.g06.check.length && !all.has('x'), 'again: four of all of them', [...all].join()); p.close(); }
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
