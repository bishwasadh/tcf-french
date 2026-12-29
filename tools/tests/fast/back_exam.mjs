// node back_exam.mjs   Single exam questions (listening, reading) and the mistake notebook: back to the question before, which keeps its answer, and on again. Going back marks nothing twice.
import { boot, state } from './kit.mjs';
let bad = 0, n = 0; const ok = (c, w, x = '') => { n++; if (!c) { bad++; console.log('BAD', w, x); } };
for (const hash of ['#/listening', '#/reading', '#/reading/B1']) {
  const p = await boot({ st: state(46), local: { 'tcf-french-hello': '1' } }), { $, $$ } = p; await p.go(hash);
  const q = () => $('.card b[lang=fr]').textContent + '|' + $$('.choice').map(x => x.textContent.slice(0, 30)).join('|'), tap = async s => { $(s).click(); await p.wait(4); };
  const done = () => { const s = p.store(); return JSON.stringify([s.done, s.mistakes, s.days]); };
  ok(!$('#pv'), hash + ': no way back on the first question'); const one = q();
  await tap('[data-ch="1"]'); await tap('#check'); ok($('.fbar') && !$('.fbar #pv'), hash + ': the first answer'); await tap('.fbar #next');
  const two = q(); ok(two !== one, hash + ': another question'); ok($$('#pv').length === 1, hash + ': one way back');
  const before = done(); await tap('#pv'); ok(q() === one, hash + ': back at the first', q()); ok($('.fbar') && $('.choice.right') && !$('#check'), hash + ': with its answer');
  await tap('.fbar #next'); ok(q() === two, hash + ': on to the same second question', q()); ok(!$('.fbar') && $('#check'), hash + ': still open'); ok(done() === before, hash + ': nothing marked twice');
  await tap('#skq'); const three = q(); ok(three !== two && three !== one, hash + ': a third after Skip'); await tap('#pv'); ok(q() === two && $('#check'), hash + ': the skipped one can still be answered');
  await tap('[data-ch="0"]'); await tap('#check'); ok($$('.fbar #pv').length === 1, hash + ': back from an answered one'); await tap('.fbar #pv'); ok(q() === one, hash + ': and to the first');
  await tap('.fbar #next'); await tap('.fbar #next'); ok(q() === three, hash + ': on to the third', q()); ok(!p.errs.length, hash + ': no errors', p.errs[0]); p.close();
}
console.log(`${n} checks: ${bad ? bad + ' BAD' : 'PASS'}`); process.exit(bad ? 1 : 0);
