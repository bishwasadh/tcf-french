// The mock tests: any test can be chosen, the long one (number 5) keeps its own times, all 39 texts with their proof, the result and the review.
import { boot, state, day, ROOT } from './kit.mjs';
import fs from 'node:fs';
let bad = 0; const ok = (x, what) => { if (!x) bad++; console.log(x ? 'ok ' : 'BAD', what); }; const flat = s => String(s ?? '').replace(/\s+/g, ' ').trim();
const J = n => JSON.parse(fs.readFileSync(`${ROOT}/data/mock-${n}.json`)), M = J(5), local = { 'tcf-french-hello': '1' }, settings = { teacher: 'device', theme: 'auto', rate: .9 };
const st = more => state(41, { settings, ...more }), today = day(0), long = { mockId: 'mock-5', date: today };

let p = await boot({ st: st(), local }); await p.go('#/mock');
ok(p.$$('[data-mock]').length === 5 && p.$('#newMock') && p.$('#whole'), 'five tests to choose from'); ok(!/undefined/.test(p.text()), 'no undefined');
p.click('[data-mock="mock-5"]'); let S = p.store(); ok(Object.values(S.mocks).length === 1 && Object.values(S.mocks)[0].mockId === 'mock-5', 'the long test opens first, nothing is locked');
ok(/Mock test 5, full length/.test(p.text()) && /longer here than in tests 1 to 4/.test(p.text()) && p.$$('[data-sec]').length === 4, 'its four parts and the note');
p.click('[data-mock="mock-5"]'); ok(Object.keys(p.store().mocks).length === 1, 'the test that is open is not started twice');
await p.wait(5); p.click('[data-mock="mock-2"]'); ok(/Mock test 2/.test(flat(p.$('.lead').textContent)), 'another one can be opened at any time'); await p.wait(5); p.click('[data-mock="mock-5"]'); await p.wait(5);
ok(Object.keys(p.store().mocks).length === 2 && /Mock test 5/.test(flat(p.$('.lead').textContent)), 'going back opens the same one again');
const aid = Object.entries(p.store().mocks).filter(([, m]) => m.mockId === 'mock-5').pop()[0];
await p.go(`#/mockstart/${aid}/listening`); ok(/15 to 26 seconds to answer/.test(p.text()), 'says how long you have'); await p.go(`#/mockstart/${aid}/reading`); p.click('#go'); await p.until('.examhead');
const b = [];
for (const [k, it] of M.reading.entries()) {
  if (flat(p.$('.text')?.textContent) !== flat(it.text) || flat(p.$('.zq').textContent) !== flat(it.q)) b.push('text ' + (k + 1)); p.$$('[data-ch]')[k === 38 ? (it.a + 1) % 4 : it.a].click(); p.click('#nx'); await p.wait(2);
}
await p.until(() => /mockreview/.test(p.W.location.hash)); await p.wait(20); S = p.store().mocks[aid]; ok(!b.length && S.reading === 666, `39 long texts, 38 right: ${S.reading} points ${b.join(', ')}`);
ok(p.$$('[data-card]').length === 1 && p.$('.text').textContent.includes('trahir'), 'the missed one is shown again'); p.click('[data-all="1"]'); await p.wait(5);
ok(p.$$('[data-card]').length === 39 && p.$$('mark.ev').length === 38, `the proof is marked in each text you had right: ${p.$$('mark.ev').length}`); ok(!p.errs.length, 'no errors ' + (p.errs[0] || '')); p.close();

p = await boot({ st: st({ mocks: { A1: long } }), local }); await p.go('#/mock'); p.click('#whole'); await p.until(() => /mockstart\/A1\/listening/.test(p.W.location.hash)); ok(p.store().mocks.A1.whole, 'a chosen test can also be taken in one go');
await p.wait(25); p.click('#go'); await p.until('#nx', 9000, 'question 1'); let A = p.store().activeMock; const left = Math.round((A.qEnd - Date.now()) / 1000);
ok(left >= 13 && left <= 15 && p.W.__said.length >= 2 && !/deux billets/.test(p.text()), `an easy recording: ${left} seconds to answer, the words stay hidden`); p.close();
p = await boot({ st: st({ mocks: { A1: long }, activeMock: { aid: 'A1', section: 'listening', idx: 38, answers: [], start: Date.now(), end: Date.now() + 9e5, played: true, texts: ['', '', ''] } }), local, hash: '#/mockrun' });
await p.until('#nx'); A = p.store().activeMock; ok(Math.round((A.qEnd - Date.now()) / 1000) >= 25 && flat(p.$('.zq').textContent) === M.listening[38].q, 'a hard one: 26 seconds'); p.close();

p = await boot({ st: st({ mocks: { A1: { mockId: 'mock-1', date: today }, A2: { mockId: 'mock-1', date: day(-20) } } }), local }); await p.go('#/mock'); ok(/Mock test 1/.test(flat(p.$('.lead').textContent)), 'a test without a finished part is not used up'); p.close();
p = await boot({ st: st({ mocks: { A0: { mockId: 'mock-1', date: day(-30) } } }), local }); await p.go('#/mock'); p.click('#newMock'); ok(/Mock test 1/.test(p.text('.lead')), 'and comes first the next time'); p.close();

// Lengths: the long test really is longer, level by level.
const n = s => s.split(/\s+/).length, mean = (T, l, f) => { const I = T.filter(x => x.lvl === l); return Math.round(I.reduce((a, x) => a + n(f(x)), 0) / I.length); }, old = J(4);
for (const [part, f] of [['reading', x => x.text], ['listening', x => x.lines.map(l => l[1]).join(' ')]]) for (const l of ['B1', 'B2', 'C1', 'C2']) { const a = mean(old[part], l, f), z = mean(M[part], l, f); ok(z >= a * 2, `${part} ${l}: ${z} words, ${a} in test 4`); }
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(0);
