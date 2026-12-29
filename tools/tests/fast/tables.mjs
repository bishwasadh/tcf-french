// The tables to look things up: one order on the Charts page, every page laid out alike, every line with its sound line, every link to a lesson that exists, Play goes line by line.   node tools/tests/fast/tables.mjs
import fs from 'node:fs'; import { boot, state, ROOT } from './kit.mjs';
const J = f => JSON.parse(fs.readFileSync(`${ROOT}/data/v2/${f}.json`)), P = J('tables').pages; let bad = 0; const ok = (c, m, x = '') => { if (!c) { bad++; console.log('BAD', m, x); } else console.log('ok ', m); };
const p = await boot({ st: state(20) }), $ = s => p.W.document.querySelector(s), $$ = s => [...p.W.document.querySelectorAll(s)];
await p.go('#/charts'); const L = $$('#view a.zrow').map(a => a.getAttribute('href'));
ok(L.join(' ') === '#/charts/alphabet #/charts/vowels #/charts/spelling #/tricky #/charts/numbers #/charts/days #/charts/articles #/charts/pronouns #/charts/mine #/charts/questions #/charts/small #/charts/describing #/charts/verbs #/verbs', 'the Charts page has every page once, in the order to learn', L.join(' '));
ok(P.every(g => L.includes('#/charts/' + g.id)), 'every table page is on the list'); ok($$('#view a.zrow').every(a => a.querySelector('.sub').textContent.length > 5 && a.querySelector('img,svg')), 'every line has a picture and says what is inside');
await p.go('#/charts/grammar'); ok($$('#view a.zrow').length === L.length, 'the old address of the small tables opens the list');
const wrong = [];
for (const g of P) {
  await p.go('#/charts/' + g.id); const rows = $$('.crow');
  if (rows.length !== g.tables.reduce((n, t) => n + t.rows.length, 0)) wrong.push(g.id + ': lines');
  rows.forEach(r => { const s = [...r.querySelectorAll('.pron span')].map(x => x.textContent.trim()); if (s.length < 2 || s.some(x => !x) || !r.querySelector('.cen').textContent.trim()) wrong.push(`${g.id}: ${r.textContent}`); });
  if ($$('.ctable').some(t => !t.querySelector('h3') || !t.querySelector('[data-play]'))) wrong.push(g.id + ': title or Play');
  const hrefs = $$('.tlearn a').map(a => a.getAttribute('href')); if (hrefs.length < g.learn.length) wrong.push(`${g.id}: a lesson is missing, ${g.learn}`);
}
ok(!wrong.length, 'every table: French, two sound lines, English, a title, Play and its lessons', wrong.slice(0, 5).join(' | '));
// The parts a beginner needs, all there
const all = id => P.find(g => g.id === id).tables.flatMap(t => t.rows.map(r => r.fr)), has = (id, w) => w.split(',').filter(x => !all(id).includes(x));
for (const [id, w] of [['days', "lundi,mardi,mercredi,jeudi,vendredi,samedi,dimanche,janvier,février,mars,avril,mai,juin,juillet,août,septembre,octobre,novembre,décembre,le printemps,l'été,l'automne,l'hiver"], ['numbers', 'zéro,un,deux,trois,quatre,cinq,six,sept,huit,neuf,dix,onze,douze,treize,quatorze,quinze,seize,dix-sept,dix-huit,dix-neuf,vingt,trente,quarante,cinquante,soixante,soixante-dix,quatre-vingts,quatre-vingt-dix,cent,mille'], ['pronouns', 'je,tu,il,elle,on,nous,vous,ils,elles,moi,toi,lui,eux'], ['questions', 'qui,quoi,où,quand,comment,pourquoi,combien,quel,quelle']]) ok(!has(id, w).length, id + ' is complete', has(id, w).join());
// The verbs say the same as the page of the 65 verbs
const V = J('verbs').verbs, F = await import(ROOT + '/js/verbforms.js'), PERSON = { j: 0, je: 0, tu: 1, il: 2, elle: 2, on: 2, nous: 3, vous: 4, ils: 5, elles: 5 }, off = [];
for (const t of P.find(g => g.id === 'verbs').tables) {
  const v = V.find(x => x.inf === t.name.split(': ')[1]); if (!v) { off.push(t.id + ' not found'); continue; }
  for (const r of t.rows) { const [w, f] = r.fr.split(/[ ']/); if (!F.spell(v, 'present', PERSON[w]).includes(f)) off.push(r.fr); }
}
ok(!off.length, 'the verb tables and the 65 verbs agree', off.join());
await p.go('#/charts/numbers'); p.click('[data-play="n10"]'); await p.wait(30); ok($$('.crow.on').length === 1 && /Stop/.test($('[data-play="n10"]').textContent), 'Play lights the first line');
p.click('[data-play="n10"]'); await p.wait(30); ok(!$('.crow.on') && /Play/.test($('[data-play="n10"]').textContent), 'a second tap stops it');
ok(!p.errs?.length, 'no errors', String(p.errs)); console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
