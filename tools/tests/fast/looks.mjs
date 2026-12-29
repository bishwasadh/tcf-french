// Home, Tests and Progress as they are laid out since 5.97.0.
// Home: up to three things to do lie side by side, each with its own name, place and button. Tests: the exam as one line, and one part at a time, with nothing missing. Progress: 14 columns.
import { boot, state } from './kit.mjs';
let n = 0, bad = 0; const ok = (c, t, x = '') => { n++; if (!c) { bad++; console.log('BAD', t, x); } }, flat = s => (s || '').replace(/\s+/g, ' ').trim();
const day = k => new Date(Date.now() - k * 864e5).toISOString().slice(0, 10), days = Object.fromEntries([1, 2, 3, 5, 9].map(k => [day(k), { blocks: { zero: true, words: true }, counts: { zero: 2, words: 12, sec: 600 * k } }]));
for (const L of [0, 1, 6, 20, 40, 46]) {
  const p = await boot({ st: state(L, { days }), local: { 'tcf-french-hello': '1' } }), { $, $$ } = p; await p.go('#/today');
  const S = [...$$('.reel>.post')], links = S.map(s => s.querySelector('.act a').getAttribute('href')); ok(S.length >= 1 && S.length <= 3, `${L} lessons: ${S.length} cards`); ok(new Set(links).size === links.length, 'no card twice', links); ok($$('#goNow').length === 1 && $$('#goPic').length === 1, 'one first button');
  S.forEach((s, i) => { const t = flat(s.querySelector('h2').textContent), who = flat(s.querySelector('.who b').textContent); ok(t && who && s.querySelector('.pic :is(svg,img.art)'), 'a card has a place, a picture and a name'); ok(s.querySelector('.pic').getAttribute('href') === links[i], 'picture and button open the same'); if (L < 46) ok(/#\/(words|tricky|ear\/.*)$/.test(links[i]) === (who === 'Every day'), 'what comes back every day says so', [who, links[i]]); });
  if (L < 46) ok(!/#\/(words|tricky|ear\/.*)$/.test(links[0]), 'the first card goes forward', links);
  ok($$('.dots button').length === (S.length > 1 ? S.length : 0), 'a dot for each card'); const next = [...$$('.home .rows a')].map(a => a.getAttribute('href')); ok(!next.some(h => links.includes(h)), 'the list goes on after the cards', next);
  await p.go('#/tests'); const seen = new Set([...$$('#view a[href]')].map(a => a.getAttribute('href')));
  for (const h of '#/exam #/quicktest #/mock #/timed #/placement #/ladder #/firstear #/listening #/recordings #/reads #/reading #/long #/writing #/typing #/repair #/join #/writeback #/mytexts #/mistakes #/about #/talk #/opinion #/questions #/theme #/speaking #/record'.split(' ')) ok(seen.has(h), `Tests: ${h} is missing`);
  for (const b of [...$$('[data-part]')]) { b.click(); await p.wait(5); const open = [...$$('[data-panel]')].filter(x => !x.hidden); ok(open.length === 1 && open[0].dataset.panel === b.dataset.part && open[0].children.length > 2 && b.getAttribute('aria-pressed') === 'true', 'the button opens its part', b.dataset.part); }
  ok(flat($('.xline').textContent).includes('35 min') && $$('.xline li').length === 4, 'the exam as one line');
  await p.go('#/practice'); await p.go('#/tests'); ok($('[data-panel=speaking]') && !$('[data-panel=speaking]').hidden, 'the part stays open when you come back');
  await p.go('#/progress'); const H = [...$$('.cols i')].map(i => parseFloat(i.style.height)); ok(H.length === 14 && H.every(x => x >= 0 && x <= 100) && H[13 - 9] === 100 && !H[13], 'fourteen columns, the longest day is the highest', H); ok($('.wrow') || !L, 'the newest words in a row');
  ok(!p.errs.length, 'no errors', p.errs[0]); p.close();
}
console.log(`${n} checks: ${bad ? bad + ' BAD' : 'PASS'}`); process.exit(bad ? 1 : 0);
