// The mock tests: any test can be chosen, the long one (number 5) keeps its own times, all 39 texts with their proof, the result and the review.
import { boot, state, day, ROOT } from './kit.mjs';
import fs from 'node:fs';
let bad = 0; const ok = (x, what) => { if (!x) bad++; console.log(x ? 'ok ' : 'BAD', what); }; const flat = s => String(s ?? '').replace(/\s+/g, ' ').trim();
const J = n => JSON.parse(fs.readFileSync(`${ROOT}/data/mock-${n}.json`)), M = J(5), local = { 'tcf-french-hello': '1' }, settings = { teacher: 'device', theme: 'auto', rate: .9 };
const st = more => state(46, { settings, ...more }), today = day(0), long = { mockId: 'mock-5', date: today };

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
ok(left >= 13 && left <= 15 && p.W.__said.length + p.W.__p.filter(([s]) => s.includes("voice/exam")).length >= 2 && !/deux billets/.test(p.text()), `an easy recording: ${left} seconds to answer, the words stay hidden`); p.close();
p = await boot({ st: st({ mocks: { A1: long }, activeMock: { aid: 'A1', section: 'listening', idx: 38, answers: [], start: Date.now(), end: Date.now() + 9e5, played: true, texts: ['', '', ''] } }), local, hash: '#/mockrun' });
await p.until('#nx'); A = p.store().activeMock; ok(Math.round((A.qEnd - Date.now()) / 1000) >= 25 && flat(p.$('.zq').textContent) === M.listening[38].q, 'a hard one: 26 seconds'); p.close();

p = await boot({ st: st({ mocks: { A1: { mockId: 'mock-1', date: today }, A2: { mockId: 'mock-1', date: day(-20) } } }), local }); await p.go('#/mock'); ok(/Mock test 1/.test(flat(p.$('.lead').textContent)), 'a test without a finished part is not used up'); p.close();
p = await boot({ st: st({ mocks: { A0: { mockId: 'mock-1', date: day(-30) } } }), local }); await p.go('#/mock'); p.click('#newMock'); ok(/Mock test 1/.test(p.text('.lead')), 'and comes first the next time'); p.close();

// A new test starts with four questions whose answers are only heard (firstear.js): two pictures, then two questions. A test from before keeps its own four.
{
  const plain = t => t.toLowerCase().replace(/’/g, "'").replace(/\s*[.!…]+\s*$/, '').trim(), F = JSON.parse(fs.readFileSync(ROOT + '/data/v2/firstear.json')), right = c => { const [i, r] = c.split(':'), [s, k] = i.split('-'); return { q: F.sets.find(x => x.id === s).q[k], a: r.indexOf('0') }; };
  p = await boot({ st: st(), local }); const T = p.W.setTimeout.bind(p.W); p.W.setTimeout = (f, t, ...a) => T(f, t >= 250 && t < 1000 ? 5 : t === 1500 ? 60 : t, ...a);
  await p.go('#/mock'); p.click('#newMock'); const id = Object.keys(p.store().mocks)[0], C4 = p.store().mocks[id].first; ok(C4?.length === 4 && C4.every(c => /^fe\d\d-\d:[0-3]{4}[wm]$/.test(c)) && C4.slice(0, 2).every(c => right(c).q.pic) && C4.slice(2).every(c => right(c).q.ask), 'four heard questions, two with a picture: ' + C4);
  await p.go(`#/mockstart/${id}/listening`); ok(/The first four have no written answers/.test(p.text()), 'the rules say so'); p.click('#go'); await p.until('.examhead'); const picks = [];
  for (let k = 0; k < 4; k++) {
    const { q, a } = right(C4[k]); await p.until(() => p.text('.examhead').includes(`Question ${k + 1} of 39`), 4000, 'question ' + (k + 1)); ok(!!p.$('.wpic') === !!q.pic && p.$$('[data-ch]').length === 4 && p.$('#nx').disabled && q.s.every(s => !flat(p.text()).includes(flat(s))) && (!q.ask || !flat(p.text()).includes(flat(q.ask))), `question ${k + 1}: nothing to read`);
    const mine = k === 1 ? (a + 1) % 4 : k === 3 ? null : a; picks.push(mine); if (k === 0) p.$$('[data-ch]')[mine].click(); await p.until(() => !p.$('#nx').disabled && p.$('#qt'), 9000, 'the end of the sound'); const left = (p.store().activeMock.qEnd - Date.now()) / 1000; ok(left > 5 && left <= 8 && p.$('#play').disabled, `then ${Math.round(left)} seconds, and no second time`);
    if (k === 0) ok(p.$$('.choice.sel').length === 1, 'an answer given while listening stays'); else if (mine != null) p.$$('[data-ch]')[mine].click(); const said = p.W.__said.map(x => plain(x[1])); ok(q.s.every(s => said.includes(plain(s))) && ['a', 'b', 'c', 'd'].every(x => said.includes(x)), 'all four are said, with their letters'); p.W.__said.length = 0; p.click('#nx');
  }
  await p.until(() => /Question 5 of 39/.test(p.text('.examhead')), 4000, 'question 5'); ok(p.$('#now .air.once') && !p.$('.arow'), 'question 5 is a recording, with the people who speak'); p.click('#play'); await p.wait(5); ok(p.$('.air.playing') && p.$('#play').disabled && p.text('#st') === 'Listen' && p.$$('.bars i.run').length === 1, 'the bar of the first sentence runs'); p.click('#end'); await p.until(() => /mockreview/.test(p.W.location.hash)); await p.wait(20); const R = p.store(), m = R.mocks[id];
  ok(String(m.lAns.slice(0, 5)) === String([...picks, null]) && m.listening === 6 && !Object.keys(R.mistakes || {}).length, `two of four right: ${m.listening} points, nothing wrong in the notebook`);
  p.click('[data-all="1"]'); await p.wait(5); const c = k => p.$(`[data-card="${k}"]`); ok(p.$$('[data-card]').length === 39 && !!c(0).querySelector('.rvpic :is(svg,img.art)') && c(0).querySelectorAll('.lines .line').length === 4 && !c(1).querySelector('.lines'), 'the review shows the picture, and the words only when it was right');
  p.W.__said.length = 0; c(1).querySelector('[data-play]').click(); await p.until(() => p.W.__said.length === 4, 4000, 'the review'); ok(right(C4[1]).q.s.every(s => p.W.__said.some(x => plain(x[1]) === plain(s))), 'and it can be heard again'); c(3).querySelector('[data-open]').click(); ok(c(3).querySelectorAll('.lines .line').length === 5 && flat(c(3).textContent).includes(flat(right(C4[3]).q.why)), 'with the question and the reason');
  await p.go('#/mock'); await p.wait(5); p.click('[data-mock="mock-3"]'); const N = Object.values(p.store().mocks).find(x => x.mockId === 'mock-3').first; ok(N.every(x => !C4.some(y => y.split(':')[0] === x.split(':')[0])), 'the next test has four others'); ok(!p.errs.length, 'no errors ' + (p.errs[0] || '')); p.close();
  // Closed and opened again in the middle of the sound: the letters are there, the clock runs, no second time.
  const half = more => st({ mocks: { A1: { mockId: 'mock-2', date: today, first: C4 } }, activeMock: { aid: 'A1', section: 'listening', idx: 0, answers: [], start: Date.now(), end: Date.now() + 9e5, played: true, texts: ['', '', ''], ...more } });
  p = await boot({ st: half(), local, hash: '#/mockrun' }); await p.until('#qt'); ok(p.$$('[data-ch]').length === 4 && p.$('#play').disabled && !p.$('#nx').disabled, 'after a break in the middle: answer, but not again'); p.close();
  p = await boot({ st: half({ idx: 2, answers: [0, 0], played: false }), local, hash: '#/mockrun' }); await p.until('.arow'); ok(/Press the round button/.test(p.text()) && !p.$('#play').disabled, 'after a break before the sound: it waits for a tap'); p.close();
}

// Lengths: the long test really is longer, level by level.
const n = s => s.split(/\s+/).length, mean = (T, l, f) => { const I = T.filter(x => x.lvl === l); return Math.round(I.reduce((a, x) => a + n(f(x)), 0) / I.length); }, old = J(4);
for (const [part, f] of [['reading', x => x.text], ['listening', x => x.lines.map(l => l[1]).join(' ')]]) for (const l of ['B1', 'B2', 'C1', 'C2']) { const a = mean(old[part], l, f), z = mean(M[part], l, f); ok(z >= a * 2, `${part} ${l}: ${z} words, ${a} in test 4`); }
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
