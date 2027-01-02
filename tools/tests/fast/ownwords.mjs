// The exam's rules about a text: the length, copied parts (from the task or from the example), tu and vous, greeting and goodbye, both sides and an opinion.
// None of the app's 164 examples may be flagged as copied from its own task, and an honest text never gets a red line.
import { boot, state, ROOT } from './kit.mjs';
import fs from 'node:fs';
let bad = 0; const ok = (x, what) => { if (!x) bad++; console.log(x ? 'ok ' : 'BAD', what); }; const flat = s => String(s ?? '').replace(/\s+/g, ' ').trim();
const J = n => JSON.parse(fs.readFileSync(`${ROOT}/data/${n}.json`)), W = J('writing'), X = J('v2/writing-examples').examples, S = J('v2/writing-simple').texts, local = { 'tcf-french-hello': '1' }, settings = { teacher: 'device', theme: 'auto', rate: .9 };
const st = more => state(46, { settings, ...more });
const p = await boot({ st: st(), local }); const put = (el, v) => { el.value = v; el.dispatchEvent(new p.W.Event('input')); }, box = () => p.$('.exrules'), lines = c => p.$$('.exrules li.' + c).map(x => flat(x.textContent));

// 1. A good text of one's own: length, own words, greeting and goodbye, so three rules and nothing red.
const T1 = W.tasks[0].prompts[0], mine = "Bonjour Marc,\nJe ne peux pas venir au travail jeudi, parce que ma fille est malade et je dois rester avec elle à la maison. Est-ce que tu peux ouvrir le magasin à huit heures ? Les clés sont dans mon bureau, dans le premier tiroir. Il y a aussi un client qui passe à dix heures pour prendre ses livres. Tout est prêt sur la table.\nMerci beaucoup, et à vendredi !\nAnita";
await p.go(`#/writing/t1/${T1.id}`); await p.until('#txt'); put(p.$('#txt'), mine); ok(p.$('#owncopy').hidden, 'an honest text: no note while writing'); p.click('#save'); await p.until('.exrules');
ok(lines('ok').length === 2 && !lines('no').length && !lines('idea').length, 'an honest text: ' + lines('ok').join(' / ') + lines('no').join(' / ') + lines('idea').join(' / '));

// 2. Copied from the task: a note while writing, a red line with exactly the copied words, after saving.
const long = 'pour lui dire que vous serez absent(e) demain'; ok(T1.fr.includes(long), 'the words come from the task');
await p.go('#/today'); await p.go(`#/writing/t1/${T1.id}`); await p.until('#txt'); put(p.$('#txt'), `Bonjour, je vous écris ${long}. Merci.`); ok(!p.$('#owncopy').hidden && flat(p.text('#owncopy')).includes('in the task'), 'copied from the task: a note while writing');
put(p.$('#txt'), 'Bonjour, je suis malade. Merci.'); ok(p.$('#owncopy').hidden, 'the note goes when the words are changed'); put(p.$('#txt'), `Bonjour, je vous écris ${long}. Merci à tous.`); p.click('#save'); await p.until('.exrules');
ok(lines('no').length === 2 && /60 at least/.test(lines('no')[0]) && flat(p.$('.exrules q').textContent).startsWith(flat(long).slice(0, 12)), 'after saving: too short, and the copied words are named: ' + flat(p.$('.exrules q')?.textContent));

// 3. The example learned by heart.
const T2 = W.tasks[1].prompts[0]; await p.go(`#/writing/t2/${T2.id}`); await p.until('#txt'); put(p.$('#txt'), X[T2.id].text); ok(!p.$('#owncopy').hidden && /in the example/.test(p.text('#owncopy')), 'the example taken over: a note');
p.click('#save'); await p.until('.exrules'); ok(lines('no').some(x => /learned by heart/.test(x)), 'and a red line'); p.close();

// 4. The module by itself: all examples of the app against their own task, both sizes, and the tips of each task.
const src = fs.readFileSync(ROOT + '/js/ownwords.js', 'utf8').replace(/^import .*$/gm, '') + '\n;const wc = t => (t.trim().match(/[\\p{L}\\p{N}]+(?:[\'’-][\\p{L}\\p{N}]+)*/gu) || []).length, esc = x => x, icon = x => x;';
const { copied, examRules, FROM_TASK } = await import('data:text/javascript,' + encodeURIComponent(src)); const hit = []; let n = 0;
const more = J('v2/writing-examples').topics; for (const t of W.tasks) for (const q of new Map([...t.prompts, ...more.filter(x => x.id.startsWith(t.id))].map(x => [x.id, x])).values()) for (const e of [X[q.id]?.text, S[q.id]?.fr.join('\n')]) if (e) {
  n++; if (copied(e, q.fr, FROM_TASK).length) hit.push(q.id); const R = examRules(e, t, { task: q.fr }), no = R.filter(x => x.ok !== true); if (no.length) hit.push(q.id + ': ' + no.map(x => x.text).join(' / '));
}
ok(n === 164 && !hit.length, `${n} examples keep all the rules ${hit.slice(0, 12).join('\n   ')}`);
const G = J('v2/write').guides.filter(g => examRules(g.parts.map(x => x.fr).join('\n'), { id: g.task }, { task: [g.fr, ...g.docs.map(d => d[0])].join(' . ') }).some(x => x.ok !== true)); ok(!G.length, 'and the twelve guided texts ' + G.map(g => g.id));
ok(copied("J'habite à Oshawa, près du lac", "Dites où vous habitez : j’habite à oshawa près du lac", 5)[0]?.n === 6, 'capital letters, commas and the two kinds of apostrophe make no difference');
ok(!copied('un deux trois quatre', 'un deux trois quatre', 5).length && copied('a b c d e x a b c d e', 'a b c d e', 5).length === 2, 'four words are fine, and two copied parts are both found');
const MA = J('v2/answers').tests, off = []; for (let n = 1; n < 6; n++) J('mock-' + n).writing.forEach((q, k) => { const R = examRules(MA[`m${n} w${k + 1}`].map(x => x[0]).join('\n'), { ...q, id: q.task }, { task: q.fr }).filter(x => x.ok !== true); if (R.length) off.push(`m${n} w${k + 1}: ${R.map(x => x.text).join(' / ')}`); }); ok(!off.length, 'and the possible answers for the mock tests ' + off.join(' | '));
const tips = examRules('Je veux te parler de mon travail. '.repeat(10), W.tasks[0], {}).filter(x => x.ok === null); ok(tips.length === 2, 'a message without hello and goodbye: two tips'); ok(examRules('Le télétravail est bien. '.repeat(35), W.tasks[2], {}).filter(x => x.ok === null).length === 2, 'task 3 without the two sides and an opinion: two tips');
for (const s of ['Pour ma part, je préfère le train.', "À mon sens, c'est une erreur.", 'À mes yeux, les deux ont raison.', "D'après moi, c'est trop cher.", 'En ce qui me concerne, je lis sur papier.', "J'estime que la ville doit payer."]) { const R = examRules(`Le premier document dit oui. Le second document dit non. ${s} ` + 'Le train est rapide et propre. '.repeat(8), W.tasks[2], {}); ok(!R.some(x => x.ok === null), 'an opinion in other words counts: ' + s); }
ok(!examRules('', W.tasks[0]).length, 'nothing written: no box');

// 5. The mock test and the timed task show it too, and say the length only when it is wrong.
{
  const M = J('mock-2'), t = [mine, 'Trop court.', ''], q = await boot({ st: st({ mocks: { A1: { mockId: 'mock-2', date: '2026-12-25', wDone: true, wTexts: t } } }), local }); await q.go('#/mockscore/A1/writing'); await q.until('.exrules');
  const B = q.$$('.exrules'); ok(B.length === 2 && !/words, inside/.test(B[0].textContent) && /120 at least/.test(B[1].textContent), 'mock test: one box for each written text'); ok(!q.errs.length, 'no errors ' + (q.errs[0] || '')); q.close();
}
ok(!p.errs.length, 'no errors ' + (p.errs[0] || '')); console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
