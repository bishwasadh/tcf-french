// Word cards the other way round: a word known for a week or more asks for the French every second time.   node tools/tests/fast/turned.mjs
import { boot, state } from './kit.mjs';
let bad = 0, n = 0; const ok = (c, m, x = '') => { n++; if (!c) { bad++; console.log('BAD', m, x); } };
const words = JSON.parse((await import('node:fs')).readFileSync(new URL('../../../data/words.json', import.meta.url))), L = (words.words || words).filter(w => w.en && w.fr).slice(0, 1), w = L[0];
const card = (stability, reps) => ({ due: '2026-01-01T00:00:00.000Z', stability, difficulty: 5, elapsed_days: 0, scheduled_days: 8, learning_steps: 0, reps, lapses: 0, state: 2, last_review: '2025-12-24T00:00:00.000Z' });
for (const [s, r, turned] of [[20, 5, true], [20, 6, false], [3, 5, false]]) {
  const st = state(20); st.cards = { [w.id]: card(s, r) }; const p = await boot({ st, hash: '#/words' }), big = () => p.$('.flash .big'), t = `stability ${s}, seen ${r} times: `;
  ok(big()?.lang === (turned ? 'en' : 'fr') && big().textContent === (turned ? w.en : w.fr), t + 'the right side is up', big()?.outerHTML);
  ok(!!p.$('#turned') === turned && !!p.$('#hear') !== turned, t + 'no Listen button while it would give the answer away');
  if (turned) ok(!p.$('.flash').textContent.includes(w.fr), t + 'the French is nowhere on the card');
  p.click('#show'); await p.wait(20); ok(big()?.lang === 'fr' && big().textContent === w.fr && p.text().includes(w.en) && !!p.$('#hear'), t + 'the answer shows both'); ok(!p.$('#turned'), t + 'the task is gone');
  p.click('[data-rate="3"]'); await p.wait(20); ok(p.store().cards[w.id].reps === r + 1, t + 'the answer counts'); p.click('#undo'); await p.wait(20); ok(p.store().cards[w.id].reps === r, t + 'undo'); ok(!p.errs.length, 'no errors', p.errs.join()); p.close();
}
// Two French words with one meaning: the card names the other one, too, and not the same word with another article.
const fs = await import('node:fs'), ALL = ['core-words', 'exam-words'].flatMap(f => { const j = JSON.parse(fs.readFileSync(new URL(`../../../data/v2/${f}.json`, import.meta.url))); return j.words || j; }), fault = ALL.find(w => w.fr === 'une faute') || ALL.find(w => w.fr === 'une erreur');
{ const st = state(20); st.cards = { [fault.id]: card(20, 5) }; const p = await boot({ st, hash: '#/words' }); ok(!p.$('#also'), 'no other word before the answer'); p.click('#show'); await p.wait(20); ok(/erreur|faute/.test(p.$('#also')?.textContent) && !p.$('#also').textContent.includes(fault.fr), 'the other right word is named', p.$('#also')?.outerHTML); ok(!p.errs.length, 'no errors', p.errs.join()); p.close(); }
console.log(`${n} checks: ${bad ? bad + ' BAD' : 'PASS'}`); process.exit(bad ? 1 : 0);
