// "le or la?": half of a round comes from the learner's own word cards, no word is asked that can be both (un or une collègue), every answer is the one on the card, and the hint about the end of a word is never wrong.
import { boot, state, ROOT } from './kit.mjs';
import fs from 'node:fs';
let bad = 0; const ok = (x, what, more = '') => { if (!x) bad++; console.log(x ? 'ok ' : 'BAD', what, x ? '' : more); }, J = f => JSON.parse(fs.readFileSync(`${ROOT}/data/${f}.json`));
const list = J('v2/gender').nouns, W = [...J('words').words, ...J('v2/exam-words').words, ...J('v2/core-words').words], due = { due: '2030-01-01T00:00:00Z', stability: 5, difficulty: 5, elapsed_days: 0, scheduled_days: 5, reps: 1, lapses: 0, state: 2, last_review: '2026-01-01T00:00:00Z' };
const both = n => new Set(list.filter(x => x.noun === n).map(x => x.g)).size > 1, cards = Object.fromEntries(W.map(w => [w.id, due])), noun = w => /^(une?|le|la) ([\p{L}'’-]+)$/u.exec(w.fr), G = {};
for (const n of list) G[n.noun] = n.g; for (const w of W) { const m = noun(w); if (m) G[m[2]] ??= /^(une|la)$/.test(m[1]) ? 'f' : 'm'; }
const round = async p => { await p.go('#/today'); await p.go('#/drill/gender'); const out = []; for (let i = 0; i < 10; i++) { const n = p.$('.zword').textContent.trim(), f = G[n] === 'f'; p.$$('.choice')[f ? 1 : 0].click(); out.push([n, !p.$('.choice.wrong'), p.$('.dans').textContent]); p.click('#next'); } return out; };
let p = await boot({ st: state(41, { path: 'some', cards }) }); const got = []; for (let i = 0; i < 40; i++) got.push(await round(p)); const all = got.flat(), named = new Set(list.map(n => n.noun));
ok(all.every(x => x[1]), 'the answer is always the one on the card', all.filter(x => !x[1]).map(x => x[0]).join()); ok(!all.some(([n]) => both(n) || /^(cycliste|journaliste|touriste|élève|dentiste|propriétaire)$/.test(n)), 'no word that can be both');
ok(got.every(r => new Set(r.map(x => x[0])).size === 10), 'no word twice in a round'); ok(got.every(r => r.filter(x => !named.has(x[0])).length === 5), 'five of ten from the own cards');
ok(all.every(([n, , t]) => { const m = /(nearly always|most nouns ending in .* are) (masculine|feminine)/.exec(t); return !m || (m[2][0] === G[n]) === /nearly/.test(m[1]); }), 'the hint fits the word');
ok(!p.errs.length, 'no errors', p.errs[0]); p.close();
p = await boot({ st: state(5, { cards: {} }) }); const few = await round(p); ok(few.every(x => named.has(x[0])), 'without cards: only the list'); p.close();
console.log(bad ? 'FAIL' : 'PASS'); process.exit(bad ? 1 : 0);
