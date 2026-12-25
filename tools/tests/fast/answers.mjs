// One possible answer for every question of speaking task 3: it waits until it is opened, shows five lines, their English on a tap, and is read aloud line by line.
import { boot, state, ROOT } from './kit.mjs';
import fs from 'node:fs';
let bad = 0;
const ok = (x, what) => { if (!x) bad++; console.log(x ? 'ok ' : 'BAD', what); };
const J = f => JSON.parse(fs.readFileSync(`${ROOT}/data/v2/${f}.json`)), Q = J('question-bank').topics, A = J('answers').topics, flat = s => String(s ?? '').replace(/\s+/g, ' ').trim();
const lines = (p, s) => p.$$(s).map(x => flat(x.textContent)).join('|');
ok(Q.every(t => A[t.id]?.length === 5 && t.task3.length === 5 && A[t.id].every(a => a.length === 5)), 'five questions and five answers for each of the 15 topics');
const starts = Object.values(A).flat().map(a => a[0][0]);
ok(starts.length === 75 && new Set(starts).size > 60, 'the answers do not all begin the same way');
const p = await boot({ st: state(41, { settings: { teacher: 'device', theme: 'auto', rate: .9 } }), local: { 'tcf-french-hello': '1' } }), { $, $$, W } = p;
const open = async () => { $('.oneway').open = true; $('.oneway').dispatchEvent(new W.Event('toggle')); await p.until('.oneway .tapfr', 3000, 'the answer'); };
const seen = new Set(), wrong = [];
for (const t of Q) {
  await p.go('#/questions/' + t.id + '/task3');
  for (let i = 0; i < 5; i++) {
    const q = flat($('.zword').textContent), k = t.task3.findIndex(x => flat(x) === q); seen.add(q);
    if (k < 0 || $$('.oneway').length !== 1 || $('.oneway').open || $('.oneway .tapfr')) wrong.push(q + ': closed and empty at first');
    await open();
    if (lines(p, '.oneway .tapfr') !== A[t.id][k].map(x => flat(x[0])).join('|') || lines(p, '.oneway .en') !== A[t.id][k].map(x => flat(x[1])).join('|')) wrong.push(q + ': another answer');
    p.click('#nx'); await p.wait(5);
  }
}
ok(seen.size === 75 && !wrong.length, `every question has its own answer (${seen.size}) ${wrong.slice(0, 3).join(' / ')}`);
await open();
const box = $('.oneway').lastElementChild;
ok(box.classList.contains('noen'), 'the English is hidden first');
p.click('.oneway [data-en]'); ok(!box.classList.contains('noen') && $('.oneway [data-en]').textContent === 'Hide English', 'a tap shows the English');
W.__said.length = 0; p.click('.oneway [data-all]'); await p.wait(60);
ok($('.oneway [data-all]').textContent.includes('Stop') && $$('.oneway .now').length === 1, 'it is read aloud, and the line that is read is marked');
await p.until(() => W.__said.length >= 5, 8000, 'five lines');
ok(W.__said.slice(0, 5).map(x => flat(x[1])).join('|') === lines(p, '.oneway .tapfr'), 'all five lines, in order');
await p.until(() => $('.oneway [data-all]').textContent.includes('Listen'), 4000, 'the end'); ok(!$('.oneway .now'), 'and at the end nothing is marked');
await p.go('#/questions/travel/task1'); ok(!$('.oneway') && $('#view a[href="#/about/ab01"]'), 'task 1: no answer to read, but the way to your own one');
await p.go('#/questions/travel/task2'); ok(!$('.oneway'), 'not for task 2');
const w = await boot({ st: state(41, { createdAt: new Date(Date.now() - 15 * 864e5).toISOString().slice(0, 10) }), local: { 'tcf-french-hello': '1' } });
await w.go('#/record'); await w.until('.oneway', 3000, 'the answer under the question of the week'); ok(true, 'the question of the week has an answer too');
const ch = await boot({ st: state(41, { stage2At: '2026-12-01', placement: { date: '2026-12-01', listening: 200, reading: 200, writing: 4, speaking: 4 } }), local: { 'tcf-french-hello': '1' } });
await ch.go('#/challenge'); await ch.wait(60); ok(ch.$$('.oneway').length === 1 && !ch.errs.length, 'one minute a day: an answer too, when the question is one of the 75'); ch.close();
ok(!w.errs.length && !p.errs.length, 'no errors ' + [...w.errs, ...p.errs].join(' ')); w.close(); p.close();
// The tests: after a mock test every writing and speaking task has its own answer, and so has a role-play with the clock.
{
  const X = J('answers').tests, done = {}; for (let n = 1; n < 6; n++) done['A' + n] = { mockId: 'mock-' + n, date: '2026-12-25', wDone: true, sDone: true, wTexts: ['Bonjour Marc, je suis malade.', '', ''], sRecs: ['', '', ''] };
  const m = await boot({ st: state(41, { mocks: done, settings: { teacher: 'device', theme: 'auto', rate: .9 } }), local: { 'tcf-french-hello': '1' } }), miss = [];
  for (let n = 1; n < 6; n++) for (const [part, c] of [['writing', 'w'], ['speaking', 's']]) {
    await m.go(`#/mockscore/A${n}/${part}`); await m.until('.oneway', 3000, 'the answers of test ' + n);
    const D = m.$$('.oneway'); if (D.length !== 3 || D.some(d => d.open)) miss.push(`test ${n} ${part}: three closed answers`);
    for (const [k, d] of D.entries()) {
      d.open = true; d.dispatchEvent(new m.W.Event('toggle')); await m.until(() => d.querySelector('.tapfr'), 3000, 'an answer');
      if ([...d.querySelectorAll('.tapfr')].map(x => flat(x.textContent)).join('|') !== X[`m${n} ${c}${k + 1}`].map(x => flat(x[0])).join('|')) miss.push(`test ${n} ${part} ${k + 1}: another text`);
      if (!!d.querySelector('[data-all]') !== (c === 's')) miss.push(`test ${n} ${part}: only the spoken ones have "Listen"`);
    }
  }
  ok(!miss.length, 'mock tests: 30 tasks, each with its own answer ' + miss.slice(0, 3).join(' / ')); ok(!m.errs.length, 'no errors ' + m.errs.join(' ')); m.close();
  const src = fs.readFileSync(ROOT + '/js/mock.js', 'utf8'), roles = src.slice(src.indexOf('const ROLE = ['), src.indexOf('const SPK =')).split('\n').filter(l => /^ {2}\[/.test(l)).length; ok(roles === 8 && Object.keys(X).filter(k => k.startsWith('role')).length === 8, 'every role-play with the clock has its questions');
}
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
