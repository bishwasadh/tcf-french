// A right answer always counts: what sounds the same is right when you type from the sound, numbers and times may be written in every usual way,
// and two linking words that both fit never stand in one question.
import fs from 'node:fs'; import { boot, state, ROOT } from './kit.mjs';
let bad = 0; const ok = (x, what) => { if (!x) bad++; console.log(x ? 'ok ' : 'BAD', what); };
const src = f => fs.readFileSync(`${ROOT}/js/${f}.js`, 'utf8'), J = f => JSON.parse(fs.readFileSync(`${ROOT}/data/v2/${f}.json`));
const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error('not found: ' + a); return s.slice(i, j).replace(/export /g, ''); };
const say = src('say'), P = J('phon'), phon = w => P.w[w] || null;
const norm = new Function(cut(src('speech'), 'export function norm(s)', 'export function similarity') + '; return norm;')();
const fit = new Function('phon', 'norm', cut(say, 'export const U =', 'const nep = ') + cut(say, 'const tokens = fr', 'export function wordByWord') + cut(say, 'const said = ', '// The panel: record yourself') + '; return typedFit;')(phon, norm);

// 1. Typed, right, and what it should be
const CASES = [
  ['la mère', 'la mer', 'sound'], ['elles parlent', 'elle parle', 'sound'], ['Ils mangent une pomme', 'il mange une pomme', 'sound'], ['je suis fatiguée', 'je suis fatigué', 'sound'],
  ['un verre vert', 'un vert verre', 'sound'], ['mon amie', 'mon ami', 'sound'], ['les ami', 'les amis', 'sound'], ['30 dollars', 'trente dollars', 'sound'],
  ['ma soeur', 'ma sœur', 'same'], ['des oeufs', 'des œufs', 'same'], ['ete', 'été', 'same'], ['weekend', 'week-end', 'same'], ['s’il vous plait', "s'il vous plaît", 'same'], ['cest combien', "c'est combien ?", 'same'], ['rendez vous', 'rendez-vous', 'same'],
  ['une amie', 'un ami', ''], ['il ont', 'ils ont', ''], ['le pain', 'le vin', ''], ['bonsoir', 'bonjour', ''], ['', 'oui', ''], ['?', 'oui', ''], ['je vais', 'je veux', ''], ['il est', 'il a', ''], ['deux heures', 'douze heures', ''], ['le lait', 'les', ''], ['je parle', 'je parlais', ''], ['xyz', 'oui', ''],
  // Not the same sound, though the English sound line writes them alike or nearly alike
  ['bon journée', 'bonne journée', ''], ['bonne', 'bon', ''], ['bon appétit', 'bonne appétit', 'sound'], ['petite ami', 'petit ami', 'sound'], ['un', 'une', ''], ['un petit fille', 'une petite fille', ''], ['petit', 'petite', ''], ['grand', 'grande', ''], ['premier', 'première', ''], ['don', 'donne', ''], ['il son', 'il sonne', ''], ['patron', 'patronne', ''],
  ['de', 'deux', ''], ["j'ai de billets", "j'ai deux billets", ''], ['je', 'jeu', ''], ['que', 'queue', ''], ['ce', 'ceux', ''], ['la faite', 'la fête', ''], ['mettre', 'maître', ''], ['la patte', 'la pâte', ''], ['le notre', 'le nôtre', 'same'], ['cet', 'ces', ''], ['mon', 'ma', ''], ['content', 'contente', ''], ['américain', 'américaine', ''], ['canadien', 'canadienne', ''],
  // The same sound
  ['cet femme', 'cette femme', 'sound'], ['ils parles', 'ils parlent', 'sound'], ['je vous aimer', 'je vous aimé', 'sound'], ['bonnes journées', 'bonne journée', 'sound'], ['il ce lève', 'il se lève', 'sound'], ['sa va', 'ça va', 'sound'], ['jeudi soirs', 'jeudi soir', 'sound'], ['quel heure', 'quelle heure', 'sound'],
];
for (const [a, b, want] of CASES) if (fit(a, b) !== want) ok(false, `${a} for ${b}: "${fit(a, b)}", should be "${want}"`);
ok(true, `${CASES.length} typed answers looked at`);

// 2. Every line of the first lessons fits itself, and never a line that sounds different
const items = J('zero').lessons.filter(l => l.kind !== 'letter').flatMap(l => l.items), lines = items.map(i => i.fr).filter(s => !/[,/(…]/.test(s));
const off = lines.filter(s => fit(s, s) !== 'same' || fit(s.toUpperCase(), s) !== 'same');
ok(lines.length > 250 && !off.length, `${lines.length} lines fit themselves ${off.slice(0, 5)}`);
const flat = s => s.toLowerCase().replace(/[\s-]/g, ''), pron = new Map(items.map(i => [i.fr, i.pron])), L = lines.filter(s => pron.get(s)), odd = [];
for (const a of L) for (const b of L) if (a < b && fit(a, b) === 'sound' && flat(pron.get(a)) !== flat(pron.get(b))) odd.push(`${a} / ${b}`);
ok(!odd.length, `no two lines with a different sound count for each other ${odd.slice(0, 6).join(', ')}`);

// Every pair of the app's words that counts as the same sound, beside the sounds of a French dictionary (data/v2/heard.json)
{ const H = new Map(J('heard').w.split(' ').reduce((A, x, i) => { if (i % 2) A.at(-1).push(x); else A.push([x]); return A; }, [])), by = {}; for (const [w, v] of Object.entries(P.w)) if (H.has(w)) (by[v[0].toLowerCase().replace(/[\s-]/g, '')] ||= []).push(w);
  const slips = 'accompagne consigne enseigne gagne joue jouent ligne loue loup loups louent montagne souligne éloigne tous œufs eux août as'.split(' ');      // there the dictionary itself is wrong
  const no = [], lost = []; let n = 0; for (const L of Object.values(by)) for (const a of L) for (const b of L) if (a < b) { const same = fit(a, b) !== '', real = H.get(a) === H.get(b); if (same) n++; if (same && !real && !slips.includes(a) && !slips.includes(b)) no.push(a + '/' + b); if (!same && real && P.w[a][1] !== P.w[b][1]) lost.push(a + '/' + b); }
  ok(n > 1500 && !no.length, `${n} pairs count as the same sound, and a dictionary says so too ${no.slice(0, 12)}`); ok(!lost.length, `none that really sound the same is refused ${lost.slice(0, 12)}`); }

// 3. Numbers by ear: every usual way to write them
const dr = src('drills'), U = 'zéro un deux trois quatre cinq six sept huit neuf'.split(' '), MONTHS = 'janvier février mars avril mai juin juillet août septembre octobre novembre décembre'.split(' '), p2 = x => String(x).padStart(2, '0'), no = [];
const numberQ = new Function('feminine', 'U', 'numFr', 'pick', 'rnd', 'p2', 'norm', 'MONTHS', 'DAYS_IN', cut(dr, 'const digits = s', '// ---------- Rounds:') + '; return numberQ;')(x => x, U, String, X => X[Math.floor(Math.random() * X.length)], (a, b) => a + Math.floor(Math.random() * (b - a + 1)), p2, norm, MONTHS, [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]);
for (let k = 0; k < 4000; k++) {
  const q = numberQ(), yes = [q.show], wrong = []; let m;
  if (q.kind === 'Time') { m = /(\d+) h (\d+)/.exec(q.show); yes.push(`${m[1]}h${m[2]}`, `${m[1]}:${m[2]}`, `${m[1]} h ${+m[2] || ''}`, `${p2(m[1])}:${m[2]}`); wrong.push(`${+m[1] + 1}:${m[2]}`, `${m[1]}:${p2((+m[2] + 10) % 60)}`); }
  if (q.kind === 'Price') { m = /(\d+),(\d\d)/.exec(q.show); yes.push(`${m[1]}.${m[2]}`, `$${m[1]}.${m[2]}`, m[2] === '00' ? m[1] : `${m[1]}.${m[2].replace(/0$/, '')}`); wrong.push(`${+m[1] + 1},${m[2]}`, `${m[1]},${p2((+m[2] + 11) % 100)}`); }
  if (q.kind === 'Date') { m = /le (\d+) (\S+)/.exec(q.show); yes.push(`${m[1]} ${norm(m[2])}`, `${m[1]}/${MONTHS.indexOf(m[2]) + 1}`); wrong.push(`${+m[1] + 1} ${m[2]}`); }
  for (const a of yes) if (!q.ok(a)) no.push(`refused ${a} for ${q.show}`);
  for (const a of wrong) if (q.ok(a)) no.push(`took ${a} for ${q.show}`);
}
ok(!no.length, `4000 numbers, prices, times and dates ${no.slice(0, 4).join(' / ')}`);

// 4. Linking words: which wrong choices may stand beside the right one
const swaps = new Function(cut(dr, 'const SWAP =', 'function linkingRound') + '; return swaps;')(), W = J('linking').words, w = f => W.find(x => x.fr.replace(/’/g, "'") === f);
for (const [a, b] of [['donc', 'alors'], ['donc', 'ainsi'], ["c'est pourquoi", 'donc'], ['car', 'parce que'], ['puisque', 'car'], ['pourtant', 'cependant'], ['mais', 'par contre'], ['en plus', 'de plus'], ['alors', 'ensuite'], ['puisque', 'depuis que'], ['enfin bref', 'en conclusion'], ['même si', 'malgré']]) if (!swaps(w(a), w(b)) || !swaps(w(b), w(a))) ok(false, `${a} and ${b} can stand in one question`);
ok(W.every(x => W.filter(y => y !== x && !swaps(x, y)).length > 11), 'enough other linking words are left');
ok(!W.some(x => W.some(y => y !== x && x.en === y.en && !swaps(x, y))), 'no two with the same meaning');

// 5. On the page: a word that sounds the same counts, and the bar shows how this one is written
const G = {}, twin = new Map(); for (const [k, v] of Object.entries(P.w)) (G[v.join('|')] ||= []).push(k);
for (const X of Object.values(G)) for (const a of X) { const b = X.find(x => norm(x) !== norm(a) && fit(x, a) === 'sound'); if (b) twin.set(a, b); }
const p = await boot({ st: state(46, { settings: { teacher: 'w', theme: 'auto', rate: .9 } }), local: { 'tcf-french-hello': '1' } }), { $, W: win } = p; let seen = false;
for (let k = 0; k < 40 && !seen; k++) {
  await p.go('#/today'); await p.go('#/dictation/words'); await p.wait(8); if (!$('#hb')) continue;
  $('#hb').click(); const en = /It means: (.*?)It starts/.exec($('#hint').textContent)?.[1], same = items.filter(i => i.en === en), it = same[0]; if (same.length !== 1 || !twin.has(it.fr)) continue;
  const t = twin.get(it.fr); $('#ty').value = t; $('#ck').click(); await p.wait(8); const bar = win.document.querySelector('.fbar'); seen = true;
  ok(bar?.classList.contains('good') && /heard it right/.test(bar.textContent) && bar.textContent.includes(it.fr), `typed "${t}" for "${it.fr}": ${bar?.querySelector('.msg')?.textContent}`);
}
ok(seen, 'a word that sounds the same was typed in the dictation'); ok(!p.errs.length, 'no errors ' + (p.errs[0] || ''));
p.close(); console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
