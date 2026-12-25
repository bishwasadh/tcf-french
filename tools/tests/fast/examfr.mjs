// The French of the exam: every lesson to its end. The lines have a sound line, English and Nepali; every question has one right answer and a reason. Then where to find it.
import { boot, state, ROOT } from './kit.mjs';
import fs from 'node:fs';
const L = JSON.parse(fs.readFileSync(ROOT + '/data/v2/examfr.json')).lessons; let bad = 0;
const ok = (x, what, more = '') => { if (!x) { bad++; console.log('BAD', what, more); } else if (!/^xf\d /.test(what)) console.log('ok ', what); }, flat = s => String(s ?? '').replace(/[\s\u00a0\u202f]+/g, ' ').trim();

let p = await boot({ st: state(41) }); const { $, $$ } = p;
for (const [n, l] of L.entries()) {
  await p.go('#/examfr/' + l.id); let k = 0;
  for (const part of l.parts) {
    ok($$('.crow').length === 10 && part.rows.every(([fr, en, ne], i) => { const t = flat($$('.crow')[i].textContent); return t.includes(flat(fr)) && t.includes(flat(en)) && t.includes(ne); }) && $('[data-pace]'), l.id + ' ten lines with English and Nepali');
    ok($$('.crow .pron').every(x => x.querySelector('span:not([lang])')?.textContent.trim() && x.querySelector('[lang=ne]')?.textContent.trim()), l.id + ' every line says how it sounds', $$('.crow').filter(x => !x.querySelector('.pron span:not([lang])')).map(x => flat(x.textContent)));
    p.W.__p.length = p.W.__said.length = 0; $$('.crow')[3].click(); await p.wait(15); ok(p.W.__p.length + p.W.__said.length === 1, l.id + ' a tap says it'); $('#nx').click();
    for (const q of part.ask) {
      const t = flat(p.text()), C = $$('[data-c]'), i = C.findIndex(b => flat(b.textContent) === flat(q.ch[0])); ok(t.includes(flat(q.q)) && t.includes(flat(q.fr || q.note)) && C.length === 3 && i >= 0, l.id + ' ' + q.q, t); ok(!t.includes(flat(q.why)), l.id + ' the reason comes after');
      const wrong = n === 1 && k === 2; C[wrong ? (i + 1) % 3 : i].click(); ok($$('.choice.right').length === 1 && $$('.choice.wrong').length === +wrong && flat($('.fbit').textContent) === flat(q.why), l.id + ' marked, with the reason'); k++; $('#next').click();
    }
  }
  ok($('.fin') && $$('.xfm').length === +(n === 1), l.id + ' has an end, with what was missed');
}
const st = p.store(); ok(L.every((l, n) => st.zero[l.id]?.of === 8 && st.zero[l.id].right === (n === 1 ? 7 : 8)), 'all are saved'); await p.go('#/examfr'); ok(p.text().includes('4 of 4 done'), 'the list shows it'); ok(!p.errs.length, 'no errors', p.errs[0]); p.close();

p = await boot({ st: state(41, { settings: { mean: 'en' } }) }); await p.go('#/examfr/xf3'); ok(!p.$('.nemean'), 'without Nepali when it is turned off'); p.close();
p = await boot({ st: state(3) }); for (const h of ['#/exam', '#/reads', '#/write']) { await p.go(h); ok(p.$('a[href="#/examfr"]'), 'a line on ' + h); }
await p.go('#/search'); { const f = p.$('#view input'); f.value = 'consignes'; f.dispatchEvent(new p.W.Event('input', { bubbles: true })); await p.wait(400); ok(p.$('a[href="#/examfr"]'), 'the search finds it', p.text().slice(0, 200)); } p.close();
const Z = JSON.parse(fs.readFileSync(ROOT + '/data/v2/zero.json')).lessons.map(l => l.id);
p = await boot({ st: state([...Z, 'rd01']) }); await p.go('#/today'); ok(p.$('a[href="#/examfr/xf1"]'), 'in the plan after a reading step', p.$$('#view a[href]').map(x => x.getAttribute('href')).join(' ')); p.close();
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
