// Listening, step by step: every climb to its end. Slow, normal and once only play at the right speed; the last one plays once and hides its question first.
// Then the locks, the road, the search, and the same three speeds in Listening questions. A number as argument: only the first few climbs.
import { boot, state, ROOT } from './kit.mjs';
import fs from 'node:fs';
const J = f => JSON.parse(fs.readFileSync(ROOT + '/' + f)), L = J('data/v2/ladder.json').climbs, V = J('data/v2/exam-voices.json'), Q = {};
for (let k = 1; k < 9; k++) for (const x of J(`data/listening-${k}.json`).items) Q[x.id] = x;
let bad = 0; const some = +process.argv[2] || 0;
const ok = (x, what, more = '') => { if (!x) { bad++; console.log('BAD', what, more); } else if (!/^c\d\d /.test(what)) console.log('ok ', what); };
const clips = p => p.W.__p.filter(x => /exam/.test(x[0])); const flat = s => s.replace(/[\s\u00a0\u202f]+/g, ' ').trim();

// wrong: the recording to answer wrongly (0, 1 or 2)
async function climb(p, c, wrong = -1) {
  const { $, $$, W } = p, out = { rates: [] }, step = ['Slow', 'Normal', 'Once only'];
  await p.go('#/ladder/' + c.id);
  ok($$('[data-r]').length === c.words.length && $$('.crow').every(b => b.querySelector('.pron')?.textContent.trim()), c.id + ' every word has its sound line');
  ok($('[data-pace]'), c.id + ' slider next to the words'); $('#nx').click();
  for (let k = 0; k < 2; k++) {
    ok(new Set($$('[data-c]').map(b => b.textContent)).size === 3, c.id + ' the check has three different answers', $$('[data-c]').map(b => b.textContent));
    $$('[data-c]')[0].click(); ok($$('.choice.right').length === 1, c.id + ' the check is answered'); p.click('#next');
  }
  for (let k = 0; k < 3; k++) {
    ok($('.rungs .on')?.textContent === step[k], c.id + ' step ' + step[k], p.text().slice(0, 90)); stopAll(p);
    if (k === 2) {
      ok(!$('.choice') && !$('[data-pace]') && !$('#en'), c.id + ' once only: no question, no English and no slider before it is heard');
      $('#play').click(); ok($('#play').disabled, c.id + ' the button cannot be pressed twice'); await p.until('.choice', 9000, 'the question of ' + c.id); ok(!$('#play'), c.id + ' no second play');
    } else { press(p); ok($('.air .spk'), c.id + ' the people are on the screen'); ok($('[data-pace]'), c.id + ' slider'); await p.until(() => clips(p).length, 4000, 'the sound of ' + c.id); }
    const [url, rate] = clips(p)[0], it = [c.slow, c.normal, ...c.once].map(i => Q[i]).find(x => JSON.stringify(V.items[x.id]).includes(url.split('/').pop())); out.rates.push(rate);
    ok(it && flat($('.ladq').childNodes[0].textContent) === flat(it.q), c.id + ' the question belongs to the recording', url); if (!it) return out; if (k === 2) { out.last = it.id; ok(clips(p).length === it.lines.length, c.id + ' the whole recording plays, once', clips(p).length); }
    $$('[data-c]')[k === wrong ? (it.a + 1) % 4 : it.a].click(); ok($$('.choice.right').length === 1 && $$('.choice.wrong').length === (k === wrong ? 1 : 0), c.id + ' the answer is marked'); ok(flat($('.fbit').textContent) === flat(it.why[it.a]), c.id + ' the reason is shown'); p.click('#next');
    ok($$('[data-l]').length === it.lines.length && $$('[data-l]>span:not(.ava)').length === it.lines.length && $$('.ava').length > 0, c.id + ' what they said, with English'); ok($('[data-pace]'), c.id + ' slider next to what they said'); $('#nx').click();
  }
  ok($('.fin'), c.id + ' has an end', p.text().slice(0, 120)); return out;
}
const stopAll = p => { p.W.__p.length = 0; };
// The button stops a recording that is playing, so it is pressed twice then.
const press = p => { const b = p.$('#play'); if (b.getAttribute('aria-label') === 'Stop') b.click(); p.$('#play').click(); };

// 1. All of them, some answers wrong
let p = await boot({ st: state(41), ms: 0 }), odd = 0;
for (const [n, c] of L.entries()) { if (some && n >= some) break; const r = await climb(p, c, n % 4 - 1); if (String(r.rates) !== '0.75,1,1') { odd++; console.log(c.id, r.rates); } }
ok(!odd, 'speeds: 0.75, then 1, then 1');
let st = p.store(); ok(L.every((c, n) => (some && n >= some) || st.zero[c.id]?.of === 3), 'each one is saved'); ok(st.zero.c01.right === 3 && st.zero.c02.right === 2, 'right answers are counted', [st.zero.c01, st.zero.c02]);
ok(st.done[L[0].slow]?.ok && st.mistakes[L[1].slow], 'answers also count in Listening questions, and a wrong one goes to the mistake notebook'); ok(Object.keys(state(41).zero).every(i => st.zero[i]), 'earlier lessons stay done');
await p.go('#/ladder'); ok(p.text().includes(`${some || L.length} of ${L.length} done`), 'the list shows it'); ok(!p.errs.length, 'no errors', p.errs[0]); p.close();

// 2. Again brings a new last recording; the slider changes the slow step
p = await boot({ st: state(41), ms: 0 }); const a = await climb(p, L[0]); p.click('#again'); const b = await climb(p, L[0]); ok(a.last === L[0].once[0] && b.last === L[0].once[1], 'again: another last recording', [a.last, b.last]); p.close();
p = await boot({ st: state(41, { settings: { pace: .8 } }), ms: 0 }); await p.go('#/ladder/c01'); p.click('#nx'); for (let k = 0; k < 2; k++) { p.$$('[data-c]')[0].click(); p.click('#next'); } stopAll(p); press(p); await p.wait(20); ok(Math.abs(clips(p)[0]?.[1] - .6) < .001, 'the slider makes the slow step slower', clips(p)[0]); p.close();

// 3. Always open, road, Library, search
const at = J('data/v2/zero.json').lessons.findIndex(l => l.id === L[0].after) + 1;
p = await boot({ st: state(at - 1) }); await p.go('#/ladder'); ok(L.every(l => p.$(`a[href="#/ladder/${l.id}"]`)), 'all open before their lesson'); await p.go('#/ladder/c01'); ok(p.$('[data-r]'), 'and it starts'); p.close();
p = await boot({ st: state(at) }); await p.go('#/ladder'); ok(p.$('a[href="#/ladder/c01"]'), 'open after its lesson'); await p.go('#/today'); await p.wait(20); ok(p.$('a[href="#/ladder/c01"]'), 'a stop on the road', p.$$('#view a').map(x => x.getAttribute('href')).join(' ')); await p.go('#/practice'); ok(p.$('a[href="#/ladder"]'), 'in the Library'); p.close();
p = await boot({ st: state(41) }); await p.go('#/search'); const f = p.$('#view input'); f.value = L[14].title; f.dispatchEvent(new p.W.Event('input', { bubbles: true })); await p.wait(300); ok(p.$(`a[href="#/ladder/${L[14].id}"]`), 'search finds one'); p.close();

// 4. Listening questions: the same three speeds
p = await boot({ st: { v: 1, path: 'some' }, ms: 0 }); await p.go('#/listening'); const hear = k => p.$$('[data-hear]')[k], card = () => p.$('[data-ch]').closest('[hidden]');
const said = async () => { await p.wait(30); stopAll(p); p.click('#play'); await p.wait(500); return clips(p); };
ok(p.$$('[data-hear]').length === 3 && !card(), 'listening questions offer three speeds'); const n1 = await said(); ok(n1[0]?.[1] === 1, 'normal is the real speed', n1[0]); hear(0).click(); const n0 = await said(); ok(n0[0]?.[1] === .75, 'slow', n0[0]);
hear(2).click(); ok(card() && !p.$('[data-pace]'), 'once only hides the question and the slider'); const n2 = await said(); await p.until(() => !card(), 6000, 'the question'); const it = Object.values(Q).find(x => JSON.stringify(V.items[x.id] || '').includes(n2[0][0].split('/').pop()));
ok(n2.length === it.lines.length && n2[0][1] === 1, 'it plays the whole recording once', n2); p.click('#play'); await p.wait(40); ok(clips(p).length === n2.length, 'and not again'); p.$$('[data-ch]')[it.a].click(); if (p.$('#check')) p.click('#check'); ok(p.$('[data-pace]') && !p.$('[data-hear]'), 'after the answer you can play it again, with the slider'); ok(p.store().settings.hear === 'once', 'the choice is kept'); ok(!p.errs.length, 'no errors', p.errs[0]); p.close();
p = await boot({ st: state(41), ms: 0 }); await p.go('#/ladder/c01'); p.click('#nx'); for (let k = 0; k < 2; k++) { p.$$('[data-c]')[0].click(); p.click('#next'); } ok(/B is the second person you hear/.test(p.text()) && !/A is the first/.test(p.text()), 'a question about B says who B is'); p.close();
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
