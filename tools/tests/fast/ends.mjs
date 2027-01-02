// node ends.mjs   The last page of a round fits what happened: nothing flies when every question was skipped, a sentence start ends in three dots, and a hint does not follow to the next page.
import { boot, state } from './kit.mjs';
let bad = 0; const ok = (c, w, x = '') => { if (c) console.log('ok ', w); else { bad++; console.log('BAD', w, x); } };
const p = await boot({ st: state(46), local: { 'tcf-french-hello': '1' } }), { $ } = p;
await p.go('#/build/b05'); $('#nx').click(); await p.wait(4);
ok($('.zbar')?.getAttribute('role') === 'progressbar' && +$('.zbar').getAttribute('aria-valuemax') > 5, 'the line on top says how many steps there are');
for (let k = 0; k < 60 && !$('.fin'); k++) { ($('#skq') || $('#nx') || $('#next'))?.click(); await p.wait(4); }
ok(/You skipped/.test(p.text()) && $('.finring[data-quiet]'), 'everything skipped: a quiet end', p.text().slice(0, 80));
ok(p.text().includes('Je suis …') && !p.text().includes('….'), 'the start of a sentence ends in three dots');
const hint = ago => { const t = p.W.document.getElementById('toast'); t.classList.add('show'); t._at = p.W.performance.now() - ago; return t; };
const old = hint(1500); await p.go('#/practice'); ok(!old.classList.contains('show'), 'a hint of the page before is gone');
const now = hint(0); await p.go('#/today'); ok(now.classList.contains('show'), '"Saved" on the way to a page stays');
ok(!p.errs.length, 'no errors', p.errs[0]); p.close(); console.log(bad ? bad + ' BAD' : 'PASS'); process.exit(bad ? 1 : 0);
