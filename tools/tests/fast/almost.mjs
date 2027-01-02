// node almost.mjs   "Words you almost know": every lesson to its end. Each word has a sound line, English, Nepali and a clip of both voices; the word is heard before it is asked; one right answer with a reason.
import { boot, state, lessons, ROOT } from './kit.mjs'; import fs from 'node:fs';
let bad = 0; const ok = (c, w, x = '') => { if (!c) { bad++; console.log('BAD', w, x); } else console.log('ok ', w); };
const J = f => JSON.parse(fs.readFileSync(`${ROOT}/data/v2/${f}.json`)), A = J('almost').lessons, V = J('voices'), L = lessons().map(l => l.id), local = { 'tcf-french-hello': '1' };
let p = await boot({ st: state(46, { settings: { theme: 'auto', rate: .9, newPerDay: 10 } }), local });
for (const l of A) {
  await p.go('#/almost/' + l.id); const b = []; let n = 0, met = [];
  for (let g = 0; g < 40 && !p.$('.fin'); g++) {
    if (p.$('#next')) { p.click('#next'); continue; }
    if (p.$('[data-r]')) { const R = p.$$('[data-r]'); if (R.length !== 4 || !p.$('[data-pace]')) b.push('four words and the speed'); for (const r of R) { if (!r.querySelector('.pron')?.textContent.trim() || !r.querySelector('.nemean')) b.push('no sound line or Nepali: ' + r.textContent); const k = p.W.__p.length; r.click(); await p.wait(3); if (p.W.__p.length === k) b.push('no voice: ' + r.textContent); met.push(r.querySelector('b').textContent); } p.click('#nx'); continue; }
    const q = l.ask[n], C = p.$$('[data-c]'); if (C.length !== 3) { b.push('stuck'); break; }
    if (q.k === 'h') { if (!met.includes(q.q) || p.text('.zq').includes(q.q) || p.text().includes(q.q)) b.push('the word is written before the answer: ' + q.q); const k = p.W.__p.length; p.click('#hear'); await p.wait(3); if (p.W.__p.length === k) b.push('nothing to hear'); }
    if (q.k === 'n' && (p.text('.ev') !== /\[(.+)\]/.exec(q.q)[1] || met.join(' ').toLowerCase().split(' ').includes(p.text('.ev').toLowerCase()))) b.push('the new word: ' + q.q);
    const right = n !== 4; C.find(c => (c.textContent === q.ch[0]) === right).click(); if (p.text('.choice.right') !== q.ch[0] || !p.$('.fbar .pron')?.textContent.trim() || !p.text('.fbar').includes(q.why)) b.push('the bar: ' + q.q); n++;
  }
  ok(!b.length && n === l.ask.length && p.$('.fin') && p.store().zero[l.id]?.right === n - 1 && p.store().zero[l.id].of === n && p.$$('.xfm').length === 1, `${l.id} ${l.title}`, b.slice(0, 3).join('; ') + ' ' + n);
}
ok(A.every(l => l.words.every(w => V.w.files[w[0]] && V.m.files[w[0]])), 'both voices say every word of the lists'); await p.go('#/almost'); ok(/10 of 10 done/.test(p.text()), 'the list shows it'); ok(!p.errs.length, 'no errors', p.errs[0]); p.close();
// On the path, in the plan, in the lists and in the search
p = await boot({ st: state(L.slice(0, L.indexOf('z15') + 1)), local }); await p.go('#/unit/2'); ok(p.$('a[href="#/almost/kn01"]'), 'a stop of the course'); await p.go('#/almost/kn01'); ok(/Step \d+ of/.test(p.text('#course')) && p.$('[data-course="on"]'), 'with the line for forward and back');
for (let g = 0; g < 40 && !p.$('.fin'); g++) { if (p.$('#next')) p.click('#next'); else if (p.$('#nx')) p.click('#nx'); else p.$$('[data-c]')[0].click(); } ok(/Stop 1 of 12/.test(p.text('.won')) && p.$('.ends .primary')?.getAttribute('href') !== '#/today', 'its end leads on along the path', p.text('.won')); for (const h of ['#/reads', '#/sets']) { await p.go(h); ok(p.$('a[href="#/almost"]'), 'a line on ' + h); }
await p.go('#/search'); { const f = p.$('#view input'); f.value = 'cognates'; f.dispatchEvent(new p.W.Event('input', { bubbles: true })); await p.wait(400); ok(p.$('a[href="#/almost"]'), 'the search finds it', p.text().slice(0, 160)); } ok(!p.errs.length, 'no errors', p.errs[0]); p.close();
const mon = -((new Date().getDay() + 6) % 7); p = await boot({ st: state(46), local, days: mon + 7 }); await p.go('#/today'); ok(p.$('a[href="#/almost/kn01"]'), 'after the course, in the plan of a Monday', p.$$('#view a[href]').map(x => x.getAttribute('href')).join(' ')); p.close();
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
