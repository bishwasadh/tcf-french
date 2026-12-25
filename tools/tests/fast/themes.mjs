// Words by theme: every theme from the first word to the end of the talk, what is saved, the word cards, and the ways in and out (questions, clock, plan, Library, search).
import { boot, state, ROOT } from './kit.mjs';
import fs from 'node:fs';
const J = f => JSON.parse(fs.readFileSync(ROOT + '/' + f)), T = J('data/v2/themes.json').themes, B = J('data/v2/question-bank.json').topics;
let bad = 0; const ok = (x, what, more = '') => { if (!x) { bad++; console.log('BAD', what, more); } else if (!what.startsWith('- ')) console.log('ok ', what); };
// A check by ear shows no word: find it from the clip that played.
const V = J('data/v2/voices.json'), CLIP = {}; for (const k of ['w', 'm']) for (const [t, f] of Object.entries(V[k].files)) CLIP[f.split("/").pop()] = t; const plain = s => s.toLowerCase().replace(/[^\p{L}\p{N}']+/gu, ' ').trim();
const heard = (p, en) => { const t = CLIP[p.W.__p.at(-1)?.[0].split('/').pop()]; return t && Object.keys(en).find(w => plain(w) === plain(t)); };
const all = t => Object.fromEntries([...t.need, ...t.good, ...t.but]); const flat = s => s.replace(/[\s\u00a0\u202f]+/g, ' ').trim();

// wrong: answers the first check wrongly, it has to come back once
async function theme(p, t, wrong) {
  const { $, $$ } = p, en = all(t); let checks = 0, words = 0, first = wrong; await p.go('#/theme/' + t.id); if ($('#words')) p.click('#words');
  for (let n = 0; n < 20 && !/A talk with these words/.test(p.text()); n++) {
    if ($('[data-r]')) { words += $$('[data-r]').length; ok($$('.crow').every(b => b.querySelector('.pron')?.textContent.trim()), '- sound lines ' + t.id); ok($('[data-pace]'), '- slider ' + t.id); p.click('#nx'); continue; }
    checks++; await p.wait(4); if (!$('.zword')) p.click('#hear'); const fr = $('.zword')?.textContent || heard(p, en), right = fr ? en[fr] : null, C = $$('[data-c]'); ok(C.length === 3 && new Set(C.map(x => x.textContent)).size === 3, '- three answers ' + t.id); ok(right, '- the word of the check is known ' + t.id);
    const b = right ? C.find(x => (x.textContent === right) !== first) : C[0]; b.click(); if (right) ok($('.fbar').classList.contains('good') === !first, '- marked ' + t.id, fr); if (right) first = false; p.click('#next');
  }
  ok(words === 12 && checks === 6 + (wrong ? 1 : 0), '- 12 words and 6 checks ' + t.id, [words, checks]);
  ok($$('.crow').length === 6 && $$('.crow small').length === 6 && $$('.crow').every(b => b.querySelector('.pron')?.textContent.trim()), '- the model talk ' + t.id); p.click('#nx');
  ok($$('[data-w]').length === 12 && $$('#tq option').length === 5 && $('#qen').textContent, '- the talk screen ' + t.id); $('#tq').value = '3'; $('#tq').dispatchEvent(new p.W.Event('change')); ok($('#qen').textContent === t.ask[3][1], '- another question ' + t.id);
  $$('[data-w]')[2].click(); ok(flat($('#mean').textContent) === flat(`${t.need[2][0]} = ${t.need[2][1]}`), '- a word shows its meaning ' + t.id, $('#mean').textContent); p.click('#nx');
  $$('[data-u]').slice(0, 5).forEach(b => b.click()); $$('[data-u]')[0].click(); ok($$('[data-u][aria-pressed=true]').length === 4, '- words can be ticked and unticked ' + t.id); p.click('#nx'); ok(/You used 4 of your 12 words/.test(p.text()), '- the end ' + t.id, p.text().slice(0, 120));
}
let p = await boot({ st: state(41), ms: 0 }); for (const [k, t] of T.entries()) await theme(p, t, k % 2 === 0);
let st = p.store(); ok(T.every(t => st.zero['t-' + t.id]?.used === 4 && st.zero['t-' + t.id].talk), T.length + ' themes from start to end, all saved'); ok(st.zero['t-' + T[0].id].right === 5 && st.zero['t-' + T[1].id].right === 6, 'right answers are counted', st.zero['t-' + T[0].id]); ok(Object.keys(state(41).zero).every(i => st.zero[i]), 'earlier lessons stay done');
await p.go('#/theme'); ok(/15 of 15 themes done/.test(p.text()), 'the list shows it'); await p.go('#/theme/' + T[0].id); ok(p.$('#talk') && p.$('#words'), 'coming back: the talk or the words'); p.click('#talk'); ok(/A talk with these words/.test(p.text()), 'straight to the talk');
ok(/ahn plüs/.test(p.text()) && /too lay zhoor/.test(p.text()) && !/toos lay/.test(p.text()), 'sound lines: en plus, tous les jours');
await p.go('#/theme/' + T[0].id); await p.go('#/today'); ok(!p.$('.fbar') && !p.errs.length, 'no errors', p.errs[0]); p.close();

// The words are kept when the learner leaves before the talk; they become word cards only when their theme is done
p = await boot({ st: state([]), ms: 0 }); const cards = async () => { await p.go('#/words'); return p.text(); }; const mine = [...T[0].need, ...T[0].good, ...T[0].but].map(w => w[0]); const none = await cards(); ok(!mine.some(w => none.includes(w)), 'no theme card before the theme');
await p.go('#/theme/' + T[0].id); for (let n = 0; n < 20 && !p.$('.crow small'); n++) { if (p.$('[data-r]')) p.click('#nx'); else { p.$$('[data-c]')[0].click(); p.click('#next'); } } await p.go('#/today'); const st2 = p.store(); ok(st2.zero['t-' + T[0].id] && !st2.zero['t-' + T[0].id].talk, 'words are saved before the talk'); const now = await cards(); ok(mine.some(w => now.includes(w)), 'after it their cards are there', now.slice(0, 200)); await p.go('#/theme'); ok(/Your talk is next/.test(p.text()), 'the list says what is next'); p.close();

// Ways in
p = await boot({ st: state(41, { stage2At: '2026-12-01', placement: { date: '2026-12-01', listening: 200, reading: 200, writing: 4, speaking: 4 } }), ms: 0 });
await p.go('#/questions/' + T[2].id + '/task3'); ok(p.$(`a[href="#/theme/${T[2].id}"]`), 'link from the speaking questions'); const shown = p.$('.says .zword').textContent; ok(T[2].ask.some(([fr, en]) => flat(fr) === flat(shown) && p.text().includes(flat(en))), 'the question has English', shown);
for (let n = 0; n < 6; n++) { await p.go('#/today'); await p.go('#/timed/s/3/' + T[1].id); ok(B.find(t => t.id === T[1].id).task3.some(q => p.text().includes(flat(q))) || !/\?/.test(p.text()), '- the clock keeps to the theme', p.text().slice(0, 300)); } await p.go('#/timed/s/3'); ok(!p.errs.length && p.text().length > 60, 'the clock without a theme still works', p.errs[0]);
await p.go('#/practice'); ok(p.$('a[href="#/theme"]'), 'in the Library'); await p.go('#/search'); const f = p.$('#view input'); f.value = 'housing'; f.dispatchEvent(new p.W.Event('input', { bubbles: true })); await p.wait(300); ok(p.$('a[href^="#/theme"]'), 'search finds it'); p.close();
ok(T.every((t, k) => t.id === B[k].id && t.ask.every(([fr]) => B[k].task3.includes(fr))), 'same themes and questions as the question bank');
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
