// Words in order: a time, "ici" or "s'il vous plaît" may stand in another place. Everything else has one order.
import { boot, state, ROOT } from './kit.mjs';
import fs from 'node:fs';
let bad = 0;
const ok = (x, what) => { if (!x) bad++; console.log(x ? 'ok ' : 'BAD', what); };
const { sameOrder } = await import(ROOT + '/js/order.js'), t = (a, b) => sameOrder(a.split(' '), b.split(' '));
const YES = [['demain je ne travaille pas', 'je ne travaille pas demain'], ['le samedi Nous travaillons', 'Nous travaillons le samedi'], ["aujourd'hui Il fait froid", "Il fait froid aujourd'hui"], ["J'ai travaillé pendant trois ans dans un hôtel", "J'ai travaillé dans un hôtel pendant trois ans"],
  ['Je suis arrivé en mars au Canada', 'Je suis arrivé au Canada en mars'], ["s'il vous plaît Fermez la porte", "Fermez la porte s'il vous plaît"], ["Hier j'ai travaillé", "j'ai travaillé hier"], ['Quand est-ce que vous commencez', 'Quand est-ce que vous commencez'], ["depuis deux ans J'habite ici", "J'habite ici depuis deux ans"], ['ce soir on mange chez eux', 'on mange chez eux ce soir']];
const NO = [['je demain ne travaille pas', 'je ne travaille pas demain'], ['je ne demain travaille pas', 'je ne travaille pas demain'], ['pas je ne travaille demain', 'je ne travaille pas demain'], ['Nous le travaillons samedi', 'Nous travaillons le samedi'], ['Il froid fait aujourd\'hui', "Il fait froid aujourd'hui"],
  ['Il fait aujourd\'hui', "Il fait froid aujourd'hui"], ["J'ai pendant trois ans travaillé dans un hôtel", "J'ai travaillé dans un hôtel pendant trois ans"], ['Je au vais marché', 'Je vais au marché'], ['au marché Je vais', 'Je vais au marché'], ['Je suis au Canada arrivé en mars', 'Je suis arrivé au Canada en mars'], ['Je vais demain à le', 'Je vais à le demain'], ['vous plaît la porte Fermez s\'il', "Fermez la porte s'il vous plaît"]];
for (const [a, b] of YES) if (!t(a, b)) ok(false, `right, but refused: ${a}`); for (const [a, b] of NO) if (t(a, b)) ok(false, `wrong, but accepted: ${a}`);
ok(true, `${YES.length} right and ${NO.length} wrong orders looked at`);
// A time moves as one piece, and never into another part or out of its own sentence (found by the check of 5.75.0)
const PIECE = [['samedi Nous travaillons le', 'Nous travaillons le samedi'], ['dimanche On se repose le', 'On se repose le dimanche'], ['Je voudrais un billet demain pour', 'Je voudrais un billet pour demain'], ['demain Je voudrais un billet pour', 'Je voudrais un billet pour demain'], ["lundi J'ai mal à la gorge depuis", "J'ai mal à la gorge depuis lundi"],
  ['lundi Je suis disponible dès', 'Je suis disponible dès lundi'], ['La réunion est reportée jeudi à', 'La réunion est reportée à jeudi'], ['Je vous appellerai matin demain', 'Je vous appellerai demain matin'], ['demain Je vous appellerai matin', 'Je vous appellerai demain matin'], ["J'ai une entrevue matin demain", "J'ai une entrevue demain matin"],
  ['soir, Hier je suis rentré très tard', 'Hier soir, je suis rentré très tard'], ["Demain, Hier, j'ai travaillé. je vais me reposer", "Hier, j'ai travaillé. Demain, je vais me reposer"], ["Maintenant, Avant, je prenais l'autobus. j'ai une voiture", "Avant, je prenais l'autobus. Maintenant, j'ai une voiture"], ['est très froid Cet hiver', 'Cet hiver est très froid'],
  ['ici Je reste parce que je suis malade', 'Je reste ici parce que je suis malade'], ['Je reste parce que je suis malade ici', 'Je reste ici parce que je suis malade'], ['ici Parce que je veux vivre', 'Parce que je veux vivre ici'], ['Moi, samedi je travaille le', 'Moi, je travaille le samedi'], ["S'il neige, ici je vais rester", "S'il neige, je vais rester ici"]];
const WHOLE = [['le samedi Moi, je travaille', 'Moi, je travaille le samedi'], ['demain matin Je vous appellerai', 'Je vous appellerai demain matin'], ["depuis lundi J'ai mal à la gorge", "J'ai mal à la gorge depuis lundi"], ['je suis rentré très tard Hier soir,', 'Hier soir, je suis rentré très tard'], ["hier Qu'est-ce que tu as fait", "Qu'est-ce que tu as fait hier"], ["J'habite depuis deux ans ici", "J'habite ici depuis deux ans"]];
for (const [a, b] of PIECE) if (t(a, b)) ok(false, `wrong, but accepted: ${a}`); for (const [a, b] of WHOLE) if (!t(a, b)) ok(false, `right, but refused: ${a}`);
ok(true, `${PIECE.length} broken pieces and ${WHOLE.length} whole ones looked at`);
// Every sentence that is put in order in the app: its own order is right, turned around it is not
const J = f => JSON.parse(fs.readFileSync(`${ROOT}/data/v2/${f}.json`)), words = s => s.replace(/\s*[.!?]+\s*$/, '').split(/\s+/); let n = 0, off = [];
const G = J('grammar'), S = [...(G.lessons || G.items || Object.values(G).flat()).flatMap(l => (l.examples || []).map(e => e[0])), ...['zero', 'middle'].flatMap(f => { const z = J(f); return (z.lessons || z.stages.flatMap(s => s.lessons)).flatMap(l => (l.items || []).map(i => i.fr)); })];
for (const s of S) { const W = words(s); if (W.length < 3 || W.length > 8) continue; n++; if (!sameOrder(W, W)) off.push(s); const R = [...W].reverse(); if (R.join(' ') !== W.join(' ') && sameOrder(R, W)) off.push('turned: ' + s); }
// Every other place that is accepted, for every sentence: nothing hangs at the end, and "matin" stays behind "demain"
for (const s of S) { const W = words(s); if (W.length < 3 || W.length > 8) continue; for (let l = 1; l < W.length; l++) for (let i = 0; i + l <= W.length; i++) { const p = W.slice(i, i + l), r = [...W.slice(0, i), ...W.slice(i + l)]; for (let k = 0; k <= r.length; k++) { const X = [...r.slice(0, k), ...p, ...r.slice(k)], x = X.join(' ').toLowerCase(); if (x !== W.join(' ').toLowerCase() && sameOrder(X, W) && (/(?:^| )(?:le|la|les|un|une|de|du|à|au|en|pour|dès|depuis|dans|chez|et|ou|ce|cet|cette|je|ne)$/.test(x) || /(?:matin|soir) (?:hier|demain)/.test(x) || /[.?!] /.test(x))) off.push('accepted: ' + x); } } }
ok(n > 300 && !off.length, `${n} sentences of the app ${off.slice(0, 3).join(' / ')}`);
// In a lesson: the other order counts, and the bar shows the usual one
const p = await boot({ st: state(41, { settings: { teacher: 'device', theme: 'auto', rate: .9 } }), local: { 'tcf-french-hello': '1' } }), { $, $$, W } = p;
let seen = false;
for (let k = 0; k < 6 && !seen; k++) {
  await p.go('#/today'); await p.go('#/lesson/g11'); let i = 0;
  while (i++ < 40 && !seen) {
    const T = $$('.tiles [data-t]').map(b => b.textContent), line = $('.askline')?.textContent || '';
    if (T.length && /work on Saturday/.test(line)) { for (const w of ['le', 'samedi', ...['Nous', 'travaillons']]) { $$('.tiles [data-t]').find(b => b.textContent === w && !b.disabled).click(); await p.wait(2); } $('#ck').click(); await p.wait(10); const bar = W.document.querySelector('.fbar'); ok(bar?.classList.contains('good') && /usual order/.test(bar.textContent), 'the bar says: ' + bar?.textContent.replace(/\s+/g, ' ').slice(0, 90)); seen = true; break; }
    if (T.length) { $$('.tiles [data-t]').forEach(b => b.click()); $('#ck').click(); await p.wait(5); } else if ($('[data-c]:not([disabled])')) { $('[data-c]').click(); await p.wait(5); }
    const b = W.document.querySelector('.fbar .primary') || $('#nx') || $('.startbtn'); if (!b) break; b.click(); await p.wait(5);
  }
}
ok(seen, 'a sentence with a day was put in order in a grammar lesson'); ok(!p.errs.length, 'no errors ' + (p.errs[0] || ''));
p.close(); console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
