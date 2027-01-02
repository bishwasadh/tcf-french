// A word card that waits a day or more is there from the morning of its day, also when it was learned late in the evening, and a night counts as one day wherever the learner is.   node tools/tests/fast/morning.mjs
process.env.TZ = process.argv[2] || 'America/Toronto';
import { boot, state } from './kit.mjs';
import fs from 'node:fs';
let bad = 0, n = 0; const ok = (c, m, x = '') => { n++; if (!c) { bad++; console.log('BAD', m, x); } };
const all = JSON.parse(fs.readFileSync(new URL('../../../data/words.json', import.meta.url))), w = (all.words || all).find(x => x.en && x.fr);
const late = k => { const d = new Date(); d.setDate(d.getDate() + k); d.setHours(23, 59, 0, 0); return d.toISOString(); };
const card = (due, seen, days, st = 2) => ({ due, stability: 2.3, difficulty: 5, elapsed_days: 0, scheduled_days: days, learning_steps: 0, reps: 3, lapses: 0, state: st, last_review: seen });
const open = c => { const st = state(20); st.cards = { [w.id]: c }; st.settings = { newPerDay: 0 }; const k = new Date(); st.newIntro = { [`${k.getFullYear()}-${String(k.getMonth() + 1).padStart(2, '0')}-${String(k.getDate()).padStart(2, '0')}`]: 99 }; return boot({ st, hash: '#/words' }); };
{ const p = await open(card(late(0), late(-1), 1)); ok(p.$('.flash'), 'learned late yesterday: there today'); p.click('#show'); await p.wait(20); p.click('[data-rate="3"]'); await p.wait(20);
  const c = p.store().cards[w.id]; ok(c.elapsed_days === 1, 'the night is one day', c.elapsed_days); ok(Math.abs(new Date(c.last_review) - Date.now()) < 60000, 'the time of the answer is right', c.last_review); ok(new Date(c.due) - Date.now() > 864e5 * 2, 'it stays away for days', c.due); ok(!p.errs.length, 'no errors', p.errs.join()); p.close(); }
{ const p = await open(card(late(1), late(-1), 2)); ok(!p.$('.flash'), 'due tomorrow: not today'); p.close(); }
{ const p = await open(card(late(0), new Date(Date.now() - 6e4).toISOString(), 0, 1)); ok(!p.$('.flash'), 'due in some minutes or hours: not before'); p.close(); }
console.log(`${n} checks: ${bad ? bad + ' BAD' : 'PASS'}`); process.exit(bad ? 1 : 0);
