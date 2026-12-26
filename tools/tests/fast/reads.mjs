// Reading, step by step: every lesson to its end. The trick is shown, a line has to be tapped before the answers come, the last question has the clock,
// and the proof is marked after every answer. Then the last lesson with five new texts, the road, the plan, the Library and the search.
import { boot, state, ROOT } from './kit.mjs';
import fs from 'node:fs';
const J = f => JSON.parse(fs.readFileSync(ROOT + '/' + f)), L = J('data/v2/readsteps.json').steps, Q = {};
for (const f of fs.readdirSync(ROOT + '/data').filter(f => /^reading-\d+\.json$/.test(f))) for (const x of J('data/' + f).items) Q[x.id] = x;
let bad = 0; const flat = s => s.replace(/[\s\u00a0\u202f]+/g, ' ').trim();
const ok = (x, what, more = '') => { if (!x) { bad++; console.log('BAD', what, more); } else if (!/^rd\d\d /.test(what)) console.log('ok ', what); };

// One question. wrong: answer it wrongly. miss: how many wrong lines to tap first.
function question(p, name, k, { wrong = false, miss = 0 } = {}) {
  const { $, $$ } = p, q = flat($('.ladq').childNodes[0].textContent), it = Object.values(Q).find(x => flat(x.q) === q && flat($('.paper .text').textContent).startsWith(flat(x.text.split('\n')[0]).slice(0, 14))); ok(it, name + ' the question is one of ours', q); if (!it) return null;
  ok(flat($('.paper .text').textContent) === flat(it.text), name + ' ' + it.id + ' the whole text is there', $('.paper .text').textContent);
  if (k === 0) {
    const S = $$('[data-g]'), key = b => flat(it.ev).includes(flat(b.textContent)) || flat(b.textContent).includes(flat(it.ev)) || flat(it.ev).split(/(?<=[.!?]) /).some(e => flat(b.textContent).includes(e)); ok(S.length > 2 && $('.choices').hidden, name + ' ' + it.id + ' lines to tap, no answers yet', S.map(b => b.textContent));
    const good = S.filter(key), other = S.filter(b => !key(b)); ok(good.length && other.length, name + ' ' + it.id + ' one of the lines is the right one', it.ev);
    for (let m = 0; m < miss; m++) { other[m % other.length].click(); ok($('.choices').hidden === (m < 1), name + ' a wrong line' + (m ? ', twice: the line is shown' : ''), $('#say').textContent); }
    if (miss < 2) good[0].click(); ok(!$('.choices').hidden && $$('.seg.ok').length === good.length && !$('.seg.miss'), name + ' ' + it.id + ' the line is found, now the answers', [$$('.seg.ok').length, good.length]);
  } else ok(!$('[data-g]') && !$('.choices').hidden, name + ' answers at once');
  ok(!!$('.rclock') === (k === 2), name + ' the clock only at the end'); if (k === 2) ok($('.reads.noen') && $('#enP').hidden, name + ' no English while the clock runs');
  $$('[data-c]')[wrong ? (it.a + 1) % 4 : it.a].click();
  ok($$('.choice.right').length === 1 && $$('.choice.wrong').length === (wrong ? 1 : 0) && $('.paper mark.ev, .paper .ev'), name + ' ' + it.id + ' marked, with the proof'); ok(flat($('.fbit').textContent).includes(flat(it.why[it.a])), name + ' the reason is shown');
  ok($$('.reads .en').length > 1 || it.ch.every(c => /\d/.test(c)), name + ' English is there'); p.click('#next'); return it;
}
async function lesson(p, s, o = {}) {
  const { $, $$ } = p; await p.go('#/reads'); await p.go('#/reads/' + s.id);
  ok($$('[data-r]').length === s.words.length && $$('.crow').every(b => b.querySelector('.pron')?.textContent.trim()) && $('[data-pace]'), s.id + ' every word has its sound line, and there is a slider', $$('.crow').filter(b => !b.querySelector('.pron')?.textContent.trim()).map(b => b.textContent));
  p.click('#nx'); ok(!$('.choice') && !$('mark'), s.id + ' the example starts with the question and the text'); p.click('#nx'); ok($('mark.ev') && $('#more .gne'), s.id + ' then the line is shown'); p.click('#nx'); ok($$('.choice').length === 3 && $$('.choice.right').length === 1, s.id + ' then the answer'); p.click('#nx');
  const got = []; for (const [n, k] of [0, 0, 1, 2].entries()) { ok($('.rungs .on') && $$('.rungs li').findIndex(x => x.classList.contains('on')) === k, s.id + ' step ' + (k + 1)); got.push(question(p, s.id, k, { wrong: o.wrong === n, miss: n < 2 ? o.miss || 0 : 0 })?.id); }
  ok(String(got.slice(0, 3)) === String([...s.find, s.alone]) && s.clock.includes(got[3]), s.id + ' the right questions', got); ok($('.fin'), s.id + ' has an end', p.text().slice(0, 100)); return got;
}

// 1. All of them, with some wrong answers and some wrong lines
let p = await boot({ st: state(41) }); const T = L.filter(s => !s.mix), M = L.find(s => s.mix);
for (const [n, s] of T.entries()) await lesson(p, s, { wrong: n % 5 - 1, miss: n % 3 });
let st = p.store(); ok(T.every(s => st.zero[s.id]?.of === 4), 'each one is saved'); ok(st.zero.rd01.right === 4 && st.zero.rd02.right === 3, 'right answers are counted', [st.zero.rd01, st.zero.rd02]);
ok(st.done['R1-001']?.ok && st.mistakes[T[1].find[0]], 'answers also count in Reading questions, and a wrong one goes to the mistake notebook', Object.keys(st.mistakes)); ok(Object.keys(state(41).zero).every(i => st.zero[i]), 'earlier lessons stay done');

// 2. Again: another last text. The last lesson: five new texts, each time others
const a = await lesson(p, T[0]); ok(a[3] === T[0].clock[1], 'again brings another last text', a[3]);
const own = new Set(T.flatMap(s => [...s.find, s.alone, ...s.clock])), seen = [];
await p.go('#/reads/' + M.id); for (let r = 0; r < 2; r++) { p.click('#nx'); for (const [n, lv] of M.mix.entries()) { ok(p.text().includes(`Text ${n + 1} of 5`), M.id + ' says which one'); const it = question(p, M.id, 2, { wrong: n === 4 }); ok(it?.lvl === lv && !own.has(it.id), M.id + ' a text of ' + lv + ' that is in no lesson'); seen.push(it?.id); } ok(/You needed \d+:\d\d for five texts/.test(p.text()), M.id + ' says how long it took', p.text().slice(0, 200)); if (!r) p.click('#again'); }
ok(new Set(seen).size === 10, 'ten different texts in two rounds', seen); ok(p.store().zero[M.id].right === 4, 'and it is saved');
await p.go('#/reads'); ok(p.text().includes(`${L.length} of ${L.length} done`), 'the list shows it'); ok(!p.errs.length, 'no errors', p.errs[0]); p.close();

// 3. The clock runs out: nothing stops
p = await boot({ st: state(41) }); await p.go('#/reads/' + M.id); p.click('#nx'); const real = p.W.Date.now; p.W.Date.now = () => real() + 40000; await p.until('.rclock.over', 3000, 'the end of the clock'); ok(/Here you can take your time/.test(p.text()) && !p.$('.choice[disabled]'), 'when the time is over you can still answer'); question(p, M.id, 2); ok(p.$('.ladq'), 'and go on'); p.close();

// 4. Where to find it: open for a new learner, a stop on the road, in the plan, the Library and the search
const at = J('data/v2/zero.json').lessons.findIndex(l => l.id === T[0].after) + 1;
p = await boot({ st: state(3) }); await p.go('#/reads'); ok(L.every(s => p.$(`a[href="#/reads/${s.id}"]`)), 'all are open from the start'); await p.go('#/reads/rd14'); ok(p.$('[data-r]'), 'and they start'); await p.go('#/practice'); ok(p.$('a[href="#/reads"]'), 'a line in the Library'); p.close();
p = await boot({ st: state(at) }); await p.go('#/today'); await p.wait(20); ok(p.$('a[href="#/reads/rd01"]'), 'a stop on the road', p.$$('#view a[href]').map(x => x.getAttribute('href')).slice(0, 30)); p.close();
p = await boot({ st: state(41), days: new Date().getDay() % 2 }); await p.go('#/today'); ok(p.$('a[href="#/reads/rd01"]'), 'in the plan of the day', p.$$('#view a[href]').map(x => x.getAttribute('href')).join(' ')); await p.go('#/search'); const f = p.$('#view input'); f.value = 'unknown word'; f.dispatchEvent(new p.W.Event('input', { bubbles: true })); await p.wait(300); ok(p.$('a[href^="#/reads"]'), 'search finds it', p.text().slice(0, 200)); p.close();
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
