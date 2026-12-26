// node back_counts.mjs   Going back changes no result: every question is answered, then answered the other way round after "Back", and at the end the first answers stand. Two rounds: the second one skips each question first, then goes back and answers it.
import fs from 'node:fs';
import { boot, state, ROOT } from './kit.mjs';
let bad = 0, n = 0; const ok = (c, w, x = '') => { n++; if (!c) { bad++; console.log('BAD', w, x); } };
const J = f => JSON.parse(fs.readFileSync(ROOT + '/data/v2/' + f + '.json', 'utf8')), txt = b => (b.querySelector('span') || b).firstChild.textContent.trim();      // without the English that comes after the answer
const all = { '#/almost/kn01': 0, ['#/examfr/' + J('examfr').lessons[0].id]: 0, '#/sets/co01/1': 0, ['#/verb/' + J('verbs').verbs[0].id + '/present/go']: 0, ['#/join/' + J('join').parts[0].items[0].id]: 0, ['#/repair/' + J('repair').groups[0].items[0].id]: 0, ['#/long/' + (J('long').items || J('long').texts)[0].id]: 0, '#/recordings/lh01': 0 };
for (const hash of Object.keys(all)) for (const round of ['answer', 'skip']) {
  const p = await boot({ st: state(41), local: { 'tcf-french-hello': '1' } }), { $, $$ } = p, before = JSON.stringify(p.store().zero); await p.go(hash);
  const go = async s => { (typeof s === 'string' ? $(s) : s).click(); await p.wait(4); }, sign = () => $('.zbar')?.getAttribute('aria-valuenow') + '|' + [...$$('.zq')].map(x => x.textContent).join('|'), name = () => [$('.zq')?.textContent, $('.twos')?.textContent, ...$$('.choice').map(txt).sort()].join('|'), open = () => $$('.choice:not([disabled])').length > 1;
  // the question again: one or two taps back (a long text or recording shows itself in between), then on
  const again = async was => { for (let j = 0; j < 3 && !(open() && sign() === was); j++) await go($('#pv') || $('#bk')); ok(open() && sign() === was, `${hash} ${round}: the same question is there again`, [was, sign()]); };
  const key = {}; let want = 0, asked = 0, passed = 0;
  for (let k = 0; k < 90 && !$('.fin'); k++) {
    if (!open()) { if ($('#skq')) { passed++; await go('#skq'); } else await go('#nx'); continue; }
    if (/Once more/.test(p.text())) { const w = name(); let b = $$('.choice').find(x => txt(x) === key[w]); await go(b || $$('.choice')[0]); await go('#next'); continue; }
    const was = sign(), q = name(); asked++;
    const answer = async want2 => { const L = $$('.choice'), b = want2 === null ? L[asked % L.length] : L.find(x => (txt(x) === key[q]) === want2); await go(b); const r = $$('.choice').find(x => x.classList.contains('right')); if (r) key[q] = txt(r); return b.isConnected ? b.classList.contains('right') : $$('.choice').every(x => !x.classList.contains('wrong')); };
    if (round === 'skip') { await go('#skq'); if (!$('.fin')) { await again(was); const first = await answer(null); if (first) want++; await go('#next'); if (!$('.fin')) { await again(was); await answer(!first); await go('#next'); } } else passed++; continue; }
    const first = await answer(null); if (first) want++; await go('#next'); if ($('.fin')) continue; await again(was); const second = await answer(!first); ok(second === !first, `${hash}: the second answer is marked as what it is`, q); await go('#next');
  }
  const old = JSON.parse(before), z = Object.entries(p.store().zero).filter(([k, v]) => JSON.stringify(v) !== JSON.stringify(old[k])); ok($('.fin') && z.length === 1, `${hash} ${round}: it comes to its end`, [z, p.text().slice(0, 90)]);
  ok(z[0]?.[1].right === want && z[0][1].of >= asked, `${hash} ${round}: the first answers count`, [z[0], want]); const S = +(/(\d+)\s*skipped/.exec(p.text())?.[1] || 0); ok(S === passed, `${hash} ${round}: and what was passed for good is counted once`, [S, passed]); ok(!p.errs.length, hash + ': no errors', p.errs[0]);
  console.log(hash, round, `${want} of ${asked} right at first, ${passed} passed`); p.close();
}
console.log(`${n} checks: ${bad ? bad + ' BAD' : 'PASS'}`); process.exit(bad ? 1 : 0);
