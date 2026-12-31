// Word cards: "Undo my last answer" takes a mistaken tap or swipe back, and everything it changed.   node tools/tests/fast/undo.mjs
import { boot, state } from './kit.mjs';
let bad = 0, n = 0; const ok = (c, m, x = '') => { n++; if (!c) { bad++; console.log('BAD', m, x); } };
const part = s => JSON.stringify([s.cards, s.missed, Object.values(s.newIntro).map(x => x || 0), Object.values(s.days).map(d => d.counts.words || 0)]), shown = p => p.$('.flash [lang=fr]').textContent;
for (const r of [1, 4]) {
  const p = await boot({ st: state(5), hash: '#/words' }), rate = async k => { if (p.$('#got')) p.click('#got'); if (p.$('#show')) p.click('#show'); await p.wait(10); p.click(`[data-rate="${k}"]`); await p.wait(20); };
  ok(!p.$('#undo'), 'no Undo before the first answer'); await rate(3); const before = part(p.store()), word = shown(p), place = /\d+ of \d+/.exec(p.text())[0];
  await rate(r); ok(part(p.store()) !== before, 'the answer is saved'); ok(!!p.$('#undo'), 'Undo is there'); p.click('#undo'); await p.wait(20);
  ok(part(p.store()) === before, `after ${r}: everything is as before`, part(p.store()).slice(-120) + ' / ' + before.slice(-120)); ok(shown(p) === word && /\d+ of \d+/.exec(p.text())[0] === place && !!p.$('[data-rate="1"]'), 'the same card, ready for another answer'); ok(!p.$('#undo'), 'only one step back');
  for (let k = 0; k < 200 && (p.$('#show') || p.$('#got') || p.$('[data-rate]')); k++) await rate(4);
  ok(/All caught up/.test(p.text()) && !!p.$('#undo'), 'also after the last card', p.text().slice(0, 80)); p.click('#undo'); await p.wait(20); ok(!!p.$('[data-rate="1"]'), 'the last card comes back'); ok(!p.errs.length, 'no errors', p.errs.join()); p.close();
}
console.log(`${n} checks: ${bad ? bad + ' BAD' : 'PASS'}`); process.exit(bad ? 1 : 0);
