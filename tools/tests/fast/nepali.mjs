// The Nepali meaning stands beside the English one: every word card has one, it is on the lesson, the word card and the sets, never in a question, and Profile turns it off.   node tools/tests/fast/nepali.mjs
import fs from 'node:fs'; import path from 'node:path'; import { boot, state, ROOT } from './kit.mjs';
let bad = 0; const ok = (c, m, x = '') => { if (!c) { bad++; console.log('BAD', m, x); } else console.log('ok ', m); };
const J = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8')), N = J('data/v2/nepali.json').w, DEV = /[\u0900-\u097f]/;
const need = new Set(J('data/words.json').words.map(w => w.fr));
for (const f of ['zero', 'middle']) for (const l of J(`data/v2/${f}.json`).lessons) if (!['letter', 'dialog'].includes(l.kind)) l.items.filter(i => !(f === 'middle' && i.s)).forEach(i => need.add(i.fr));
for (const f of ['core-words', 'exam-words']) J(`data/v2/${f}.json`).words.forEach(w => need.add(w.fr));
let e = [...need].filter(w => !N[w]); ok(need.size > 2000 && !e.length, `every one of the ${need.size} word cards has a Nepali meaning`, e.slice(0, 5).join(' | ') + ' (run tools/build_nepali.py)');
e = Object.entries(N).filter(([, v]) => !DEV.test(v) || /^[,\s]|[,\s]$|\(\s*\)|,,/.test(v)); ok(!e.length, 'it is Nepali, and tidy', e.slice(0, 5).join(' | '));
for (const [w, ne] of [['le vol', /^उडान$/], ['voler', /चोर्नु/], ['un livre', /^किताब$/], ['tu es', /तिमी/], ['vous êtes', /तपाईं/], ['se coucher', /सुत्न/], ['prêt', /^तयार$/], ['un prêt', /^ऋण$/]]) ok(ne.test(N[w]), `the sense of the card: ${w}`, N[w]);

const flat = s => String(s ?? '').replace(/\s+/g, ' ').trim();
const p = await boot({ st: state(41, { settings: { theme: 'auto', rate: .9 } }) });
await p.go('#/words/co05'); ok(p.$('#got') && p.$('.zen .nemean')?.lang === 'ne' && Object.values(N).includes(flat(p.$('.nemean').textContent)), 'on a new word card', flat(p.$('.nemean')?.textContent));
for (let i = 0; i < 30 && p.$('#got'); i++) p.click('#got');
ok(p.$('#show') && !p.$('#view .nemean'), 'not before the answer is shown'); p.click('#show'); ok(p.$('.zen .nemean'), 'and with the answer');
await p.go('#/sets/co05/1'); ok(p.$$('.mword').length && p.$$('.mword').every(m => DEV.test(m.querySelector('.mean .nemean')?.textContent || '')), 'on the words of a set');
p.click('#nx'); ok(p.$$('[data-i]').length === 4 && !p.$('#view .nemean'), 'not in its questions'); p.click('[data-i]'); ok(p.$('.fbar .nemean.inrow'), 'and in the answer');
await p.go('#/zero/z09'); let seen = 0, leak = 0;
for (let i = 0; i < 60; i++) {
  if (p.$('.learncard .zen')) { if (p.$('.zen .nemean')) seen++; } else if (p.$('.choice:not(:disabled)')) { if (p.$('#view .nemean')) leak++; p.click('.choice'); }
  const n = p.$('.fbar #next') || p.$('#nx'); if (!n) break; n.click(); await p.wait(2);
}
ok(seen > 1 && !leak, 'in a lesson: with the word, never in a question', `${seen} ${leak}`);
await p.go('#/settings'); const s = p.$('#mean'); ok(s && s.value === 'both', 'Profile has the choice');
s.value = 'en'; s.dispatchEvent(new p.W.Event('change', { bubbles: true })); await p.go('#/words/co05'); ok(p.$('.zen') && !p.$('.nemean'), 'English only: gone'); ok(p.$('.pron [lang="ne"]'), 'and how it sounds in Nepali letters stays');
ok(!p.errs.length, 'no errors', p.errs[0]); p.close();
// A word saved by tapping has no small word ("chien"): it borrows the picture and the Nepali of the card "un chien", but only when both mean the same.
const own = (fr, en) => ({ id: 'my-' + fr, fr, form: fr, en, ex: '', date: '2026-12-20' }), my = [own('chien', 'dog'), own('pomme', 'apple · स्याउ'), own('livre', 'pound'), own('zzz', '')];
const q = await boot({ st: state(41, { settings: { theme: 'auto', rate: .9 }, myWords: Object.fromEntries(my.map(m => [m.id, m])) }) }); await q.go('#/wordlist/mine');
const row = id => q.$(`[data-word="my-${id}"]`)?.closest('li, .book > *') || null, ne = id => flat(row(id)?.querySelector('.nemean')?.textContent), art = id => !!row(id)?.querySelector('[data-art], svg, img.art');
ok(row('chien') && ne('chien') === N['un chien'] && art('chien'), 'a saved word borrows the Nepali and the picture', ne('chien')); ok(ne('pomme') === N['une pomme'] || ne('pomme') === 'स्याउ', 'a word from the dictionary keeps its own', ne('pomme')); ok((flat(row('pomme')?.textContent).match(/स्याउ/g) || []).length === 1, 'and shows it once');
ok(row('livre') && !ne('livre') && !art('livre'), 'a pound is not a book', ne('livre')); ok(/add a meaning/.test(row('zzz')?.textContent || ''), 'a word with no meaning asks for one'); ok(q.store().myWords['my-pomme'].en === 'apple · स्याउ', 'what was saved stays as it was');
ok(!q.errs.length, 'no errors with saved words', q.errs[0]); q.close(); console.log(bad ? `BAD ${bad}` : 'PASS'); process.exit(bad ? 1 : 0);
