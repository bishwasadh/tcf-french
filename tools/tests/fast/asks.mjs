// node asks.mjs   A question of a lesson is asked by somebody (js/host.js, askScene): a person, and in the speech bubble the voice, the French word or the English meaning.
// The whole question stays readable, the person who is heard is the voice the learner chose, and after the answer the person is glad or sorry.
import { boot, state } from './kit.mjs';
let bad = 0, n = 0; const ok = (c, w, x = '') => { n++; if (!c) { bad++; if (bad < 20) console.log('BAD', w, x); } }, flat = s => (s || '').replace(/\s+/g, ' ').trim();
const kinds = {}, add = k => { kinds[k] = (kinds[k] || 0) + 1; };
for (const [id, L, teacher] of [['z01', 3], ['z05', 6], ['z14', 14, 'm'], ['z24', 24], ['z32', 32]]) {
  const p = await boot({ st: state(L, teacher ? { settings: { teacher } } : {}), local: { 'tcf-french-hello': '1' } }), { $, $$ } = p; await p.go('#/zero/' + id); let turn = 0;
  for (let k = 0; k < 140 && !$('.fin'); k++) {
    if (!$('.zq') || $('.learncard,.guess')) { ($('#nx') || $('#skq')).click(); await p.wait(2); continue; }
    const A = $('.asks'), says = flat($('.asks .says')?.textContent), q = $('.zq'); ok(A && $$('.asks .pp').length === 1 && $$('.asks>.art').length === 1, id + ' somebody asks', flat(q.textContent)); ok($$('.zq').length === 1, id + ' one question on the screen');
    const hear = !!$('#hear'); add(hear ? 'heard' : $('.asks .zq') ? 'spoken' : q.dataset.q !== q.textContent ? 'meaning' : 'word'); ok(hear ? $('#slow') && $('.speed') : says.length > 0, id + ' the bubble says something', q.textContent);
    ok(hear || flat(q.dataset.q || q.textContent).split(/[“”"]/).every(part => flat($('#view').textContent).includes(flat(part).replace(/[:?.]$/, ''))), id + ' nothing of the question is lost', q.dataset.q);
    if ($('.choice')) {
      const C = $$('.choice'), c = C[turn++ % C.length]; c.click(); await p.wait(3); const right = !$('.choice.wrong'); ok($('.asks')?.classList.contains(right ? 'joy' : 'sad'), id + ' glad or sorry', [right, $('.asks')?.className]); add(right ? 'glad' : 'sorry');
      ok($$('.speed').length <= 1, id + ' never two lines for the speed', $$('.speed').length); $('#next').click(); await p.wait(3); continue;
    }
    $('#skq').click(); await p.wait(2);
  }
  ok($('.fin'), id + ' to the end'); ok(!p.errs.length, id + ' no errors', p.errs[0]); p.close();
}
for (const k of ['heard', 'meaning', 'word', 'glad', 'sorry']) ok(kinds[k] > 3, 'met: ' + k, kinds);
console.log(`${n} checks ${JSON.stringify(kinds)}: ${bad ? bad + ' BAD' : 'PASS'}`); process.exit(bad ? 1 : 0);
