// node back.mjs   Every screen of a lesson has a way back, on every kind of step, and going back never counts an answer twice.
// Owner, 2026-12-25: "I should be able to like go forward or back. Based on what I like."
import { boot, state } from './kit.mjs';
let bad = 0, n = 0; const ok = (c, w, x = '') => { n++; if (!c) { bad++; console.log('BAD', w, x); } };
const local = { 'tcf-french-hello': '1' };
const run = async (hash, L) => {
  const was = state(L).zero[hash.split('/')[2]], p = await boot({ st: state(L), local }), { $ } = p, at = () => +$('.zbar')?.getAttribute('aria-valuenow'), kinds = new Set(); await p.go(hash);
  const kind = () => ($('.guess .bits') ? 'guess' : $('.onetip') ? 'tip' : $('#ty') ? 'type' : $('.tiles') ? 'tiles' : $('.choice') ? 'question' : $('.chat') ? 'talk' : $('.mtext') ? 'text' : $('#sp') ? 'try' : 'card');
  for (let k = 0; k < 160 && $('.zbar'); k++) {
    const i = at(), here = kind(), pv = $('#pv'); kinds.add(here); ok(pv && (i === 1 || !pv.disabled), `${hash} step ${i}, ${here}: a way back`, $('#view').textContent.slice(0, 80));
    if (i > 1 && pv && k % 3 === 0) {
      pv.click(); await p.wait(3); ok(at() === i - 1 || (here === 'try' && at() === i), `${hash} step ${i}, ${here}: back is the step before`, at());
      for (let j = 0; j < 6 && at() < i; j++) { ($('#skq') || $('#nx')).click(); await p.wait(2); } ok(at() === i, 'and on again', at());
    }
    ($('#skq') || $('#nx')).click(); await p.wait(2);
  }
  ok($('.fin'), hash + ' comes to its end'); const z = p.store().zero[hash.split('/')[2]]; ok(z && z.right === (was?.right || 0), was ? 'nothing was answered, so the result from before stays' : 'nothing was answered, so nothing counts as right', JSON.stringify(z)); await p.go('#/today'); await p.go(hash); ok(!/You stopped at step/.test(p.text()), hash + ': a finished lesson starts at its beginning', p.text().slice(0, 90));
  ok(!p.errs.length, 'no errors', p.errs[0]); p.close(); return [...kinds];
};
const seen = new Set([...(await run('#/zero/z05', 6)), ...(await run('#/zero/z13', 13)), ...(await run('#/zero/z24', 24)), ...(await run('#/middle/m01', 41))]);
{ // The first answer is the one that counts.
  const p = await boot({ st: state(6), local }), { $, $$ } = p; await p.go('#/zero/z06'); let again = 0;
  for (let k = 0; k < 240 && !$('.fin'); k++) {
    if ($('.choice') && !$('.guess .bits')) {
      $$('.choice')[0].click(); await p.wait(3); $('#next').click(); await p.wait(3);
      if (k % 2 && $('#pv') && !$('#pv').disabled) { $('#pv').click(); await p.wait(3); if ($('.choice') && !$('.guess .bits')) { again++; $$('.choice').at(-1).click(); await p.wait(3); $('#next')?.click(); await p.wait(3); } }
      continue;
    }
    ($('#nx') || $('#skq')).click(); await p.wait(3);
  }
  const z = p.store().zero.z06; ok(z && z.right <= z.of, 'never more right answers than questions', JSON.stringify(z)); ok(again > 2, 'questions were answered twice', again); ok(!p.errs.length, 'no errors', p.errs[0]); p.close();
}
for (const k of 'card tip guess question'.split(' ')) ok(seen.has(k), 'met: ' + k, [...seen]);
console.log(`${n} checks, kinds: ${[...seen].join(' ')}: ${bad ? bad + ' BAD' : 'PASS'}`); process.exit(bad ? 1 : 0);
