// Two-way talks: every model question typed by hand finds its answer, questions a learner would really type are understood, the round like in the exam (notes, clock, no help), the ways to ask.
import { boot, state, ROOT } from './kit.mjs';
import fs from 'node:fs';
let bad = 0;
const ok = (x, what, more = '') => { if (!x) bad++; console.log(x ? 'ok ' : 'BAD', what, x ? '' : more); };
const flat = s => String(s ?? '').replace(/\s+/g, ' ').trim();
const T = JSON.parse(fs.readFileSync(ROOT + '/data/v2/talks.json')).talks, st = state(46);
const { match, hear, waysIn, manner, saysTu, saysVous } = await import(ROOT + '/js/asked.js');

// Short, simple, sometimes with a mistake: which of the six things (0 to 5) is it?
const SAID = {
  r11: [['c est combien ?', 1], ['le manger est inclus ?', 2], ['quel pays est bon en hiver ?', 0], ['le vol est long ?', 3], ['je dois avoir un visa ?', 4], ['et si je suis malade ?', 5]],
  r12: [['c est ou ?', 0], ['il y a quels groupes ?', 1], ['le billet coute combien ?', 2], ['tu as dormi à l\'hotel ?', 3], ['tu étais seul ?', 4], ['je dois acheter quand ?', 5]],
  r13: [['pourquoi tu as changé de ville ?', 0], ['un appartement coute combien ?', 1], ['les voisins sont gentils ?', 2], ['il y a des autobus ?', 3], ['tu fais quoi le samedi ? il y a des activités ?', 4], ['il y a du travail ?', 5]],
  r14: [['le loyer est cher ?', 0], ['vous êtes combien de personnes ?', 1], ['il y a un lit ?', 2], ['c est pres du metro ?', 3], ['je peux avoir un animal ?', 4], ['je peux venir quand ?', 5]],
  r15: [['c est quel soir ?', 0], ['on fait quelles recettes ?', 1], ['c est cher ?', 2], ['je dois acheter les ingrédients ?', 3], ['il y a combien de personnes ?', 4], ['je veux m\'inscrire', 5]],
  r16: [['vous avez déjà gardé des enfants ?', 0], ['vous êtes libre le lundi ?', 1], ['c est quel tarif ?', 2], ['vous jouez avec elle ?', 3], ['et si elle est malade ?', 4], ['vous avez une référence ?', 5]],
  r17: [['je voudrais une carte', 0], ['je peux prendre combien de livres ?', 1], ['c est pour combien de temps ?', 2], ['vous avez des livres faciles en français ?', 3], ['il y a internet ?', 4], ['c est ouvert le dimanche ?', 5]],
  r18: [['c est combien par jour ?', 0], ['et l\'assurance ?', 1], ['quel permis il faut ?', 2], ['je peux faire combien de kilomètres ?', 3], ['je rends la voiture où ?', 4], ['vous avez un siège pour mon bébé ?', 5]],
  r19: [['vous prenez des nouveaux patients ?', 0], ['vous avez un rendez-vous cette semaine ?', 1], ['le nettoyage coûte combien ?', 2], ['l\'assurance paie ?', 3], ['vous parlez anglais ?', 4], ['quelle est l\'adresse ?', 5]],
  r20: [['c est long ? combien de jours ?', 0], ['c est cher ?', 1], ['tu avais un lit ?', 2], ['il y a un restaurant ?', 3], ['quel endroit tu as préféré ?', 4], ['tu as un conseil ?', 5]],
  r21: [['il a quel âge ?', 0], ['il est gentil ?', 1], ['il a ses vaccins ?', 2], ['qu\'est-ce qu\'il mange ?', 3], ['c est combien ?', 4], ['j\'ai deux enfants, ça va ?', 5]],
  r22: [['c est à quelle heure ?', 0], ['c est où ?', 1], ['je peux cuisiner un plat ?', 2], ['tu as besoin d\'aide ?', 3], ['il y a des jeux ?', 4], ['et s\'il y a de la pluie ?', 5]],
  r23: [['c est quel programme ?', 0], ['c est cher ?', 1], ['il faut un test de français ?', 2], ['combien d\'heures par semaine ?', 3], ['tu as un emploi aussi ?', 4], ['la date limite est quand ?', 5]],
  r24: [['ils font quoi toute la journée ?', 0], ['ça commence à quelle heure ?', 1], ['c est combien ?', 2], ['ils mangent à midi au camp ?', 3], ['combien d\'enfants dans le groupe ?', 4], ['il a besoin d\'un maillot ?', 5]],
  r25: [['il dort ou ?', 0], ['c est combien ?', 1], ['vous marchez avec lui ?', 2], ['vous avez combien de chiens ?', 3], ['je dois apporter quoi ?', 4], ['et si mon chien est malade ?', 5]],
  r26: [['c est quel prix ?', 0], ['il y a une garantie ?', 1], ['la batterie est bonne ?', 2], ['mon téléphone est cassé, vous pouvez m\'aider ?', 3], ['je veux garder mes photos', 4], ['vous recyclez ?', 5]],
  r27: [['tu as fait quoi ?', 0], ['c est ou le cours ?', 1], ['c est cher ?', 2], ['c est dur ?', 3], ['ça prend combien de temps ?', 4], ['tu dors bien ?', 5]],
  r28: [['tu es allé en bus ? c est loin ?', 0], ['c est quand le mieux ?', 1], ['le bateau coute combien ?', 2], ['il fait froid ?', 3], ['c est dangereux pour les baleines ?', 4], ['tu as dormi ou ?', 5]],
  r29: [['tu es partie pourquoi ?', 0], ['tu parlais comment avec les gens ?', 1], ['c était dur ?', 2], ['tu as fait un cours ?', 3], ['ça prend combien de temps ?', 4], ['tu avais des amis ?', 5]],
};
let n = 0; const wrong = [];
// 460 more, in other words than ours (asked.txt): each must be understood, whether everything is still open or only this
{ let k = 0; const off = []; for (const l of fs.readFileSync(ROOT + '/tools/tests/fast/asked.txt', 'utf8').split('\n')) { const m = /^(r\d+) (\d): (.*)/.exec(l); if (!m) continue; const t = T.find(x => x.id === m[1]), at = m[2] - 1; for (const q of m[3].split(' | ')) { k++; if (match(t, q, new Set([0, 1, 2, 3, 4, 5])) !== at || match(t, q, new Set([at])) !== at) off.push(`${m[1]} ${q}`); } } ok(k > 440 && !off.length, `${k} questions in other words are understood`, off.slice(0, 5)); }
for (const [id, L] of Object.entries(SAID)) { const t = T.find(x => x.id === id), all = new Set([0, 1, 2, 3, 4, 5]); for (const [s, k] of L) { n++; const m = match(t, s, all); if (m !== k) wrong.push(`${id} "${s}" gives ${m < 0 ? 'nothing' : t.goals[m].want}`); } }
// "Combien de ..." counts something. It must never bring the price, in any talk, and "combien" alone still must
const MONEY = /^(prix|coute|tarif|loyer|salaire)$/, all = new Set([0, 1, 2, 3, 4, 5]), dear = [];
for (const t of T) { const g = t.goals.findIndex(g => g.keys.some(a => MONEY.test(a[0]))); if (g < 0) continue;
  for (const s of ['Il y a combien d\'enfants ?', 'Il y a combien de personnes ?', 'Combien de temps est-ce que ça prend ?', 'Vous avez combien de chambres ?', 'C\'est combien de jours ?', 'Combien d\'heures par jour ?', 'Combien de choses ?']) { const m = match(t, s, all); if (m === g && !/heure|jour/.test(String(t.goals[g].keys.filter(a => !a.includes('combien'))))) dear.push(`${t.id} "${s}"`); } }
ok(!dear.length, '"combien de" is never the price', dear.join(' | '));
for (const [id, s, k] of [['r24', 'Il y a combien d\'enfants ?', 4], ['r07', 'Il y a combien d\'enfants ?', 5], ['r14', 'Il y a combien de personnes ?', 1], ['r03', 'Combien de personnes ?', T.find(t => t.id === 'r03').goals.findIndex(g => /students/.test(g.want))], ['r16', 'Vous demandez combien de l\'heure ?', T.find(t => t.id === 'r16').goals.findIndex(g => /asks/.test(g.want))], ['r24', 'C\'est combien ?', 2], ['r24', 'Ça fait combien de dollars ?', 2], ['r14', 'C\'est combien par mois ?', 0]]) { n++; const m = match(T.find(t => t.id === id), s, all); if (m !== k) wrong.push(`${id} "${s}" gives ${m}`); }
// The plainest question of all, in every talk with a price
for (const t of T) { const g = t.goals.findIndex(g => g.keys.some(a => MONEY.test(a[0]))); if (g < 0) continue; for (const s of ['C\'est combien ?', 'Ça fait combien ?', ...(t.id === 'r06' ? [] : ['Combien ça coûte ?', 'Quel est le prix ?', 'Quel est le tarif ?', 'c\'est quoi le prix', 'Bonjour, c\'est combien, s\'il vous plaît ?'])]) { n++; if (match(t, s, all) !== g) wrong.push(`${t.id} "${s}" is not the price`); } }
ok(!wrong.length, `${n} questions as a learner would type them`, wrong.join(' | '));
ok(waysIn(['Où est-ce que tu habites ?', 'C\'est combien ?', 'Qu’est-ce que tu fais ?', 'un café ou un thé ?']).join() === 'combien,où,qu\'est-ce que,est-ce que' && !waysIn(['un café ou un thé ?']).length, 'the ways to ask are counted', waysIn(['Où est-ce que tu habites ?', 'C\'est combien ?', 'Qu’est-ce que tu fais ?']).join());

// The other way round: hello, thank you, "I don't understand" and questions about something else get no answer that belongs to another question (not-asked.txt)
{ let k = 0; const off = []; for (const l of fs.readFileSync(ROOT + '/tools/tests/fast/not-asked.txt', 'utf8').split('\n')) { const m = /^(\*|r\d+) (.*)/.exec(l); if (!m) continue; for (const t of T) if (m[1] === '*' || m[1] === t.id) { k++; const h = hear(t, m[2], all); if (h.k >= 0) off.push(`${t.id} "${m[2]}" -> ${t.goals[h.k].want}`); } } ok(k > 900 && !off.length, `${k} sentences that ask for something else or for nothing`, off.slice(0, 6).join(' | ')); }
{ const r18 = T.find(t => t.id === 'r18'), is = (s, w) => { const h = hear(r18, s, all); return h[w] === true || (w === 'maybe' && h.maybe === 4 && h.k < 0); };
  ok(is('Je ne comprends pas.', 'again') && is('Pardon ?', 'again') && is('Pouvez-vous parler plus lentement ?', 'again') && is('Merci, bonne journée !', 'bye') && is('Au revoir', 'bye') && is('Merci, à samedi !', 'bye') && is('Bonjour, je voudrais des renseignements.', 'chat') && is('Merci beaucoup.', 'chat') && !is('Merci beaucoup.', 'bye') && is('Est-ce que je dois laisser une caution ?', 'maybe') && match(r18, 'Pouvez-vous répéter le prix ?', all) === 0, 'again, goodbye, thank you and "not sure" are told apart'); }

// Tu or vous: everybody says one of the two all the time, and the questions of the app fit
ok(T.filter(t => manner(t) === 'tu').map(t => t.id).join() === 'r04,r12,r13,r14,r20,r22,r23,r27,r28,r29', 'friends, neighbours and a colleague say tu, all others vous', T.filter(t => manner(t) === 'tu').map(t => t.id).join());
const both = T.flatMap(t => [...t.lines.map(l => l[1]), ...t.goals.map(g => g.q)].filter(manner(t) === 'tu' ? saysVous : saysTu).map(s => t.id + ' ' + s)); ok(!both.length, 'nobody mixes the two', both.join(' | '));
ok(['Tu pars quand ?', 'As-tu le temps ?', 'T\'as un chat ?', 'C\'est pour toi ?', 'Quel est ton prix ?', 's\'il te plaît'].every(saysTu) && !['Vous partez quand ?', 'C\'est-tu loin ?', 'Il y a-tu un métro ?', 'Le tutoriel est où ?', 'Est-ce que c\'est loin ?', 'La route est belle ?', 'Combien t-il ?'].some(saysTu) && ['Avez-vous une place ?', 'Votre prix ?'].every(saysVous) && !saysVous('Tu veux venir ?') && !saysVous('Tu as un rendez-vous ?') && saysVous('Vous avez un rendez-vous ?'), 'tu and vous are heard right, and the Québec -tu is not a tu', ['C\'est-tu loin ?', 'Il y a-tu un métro ?'].filter(saysTu).join());

const type = (p, s) => { const i = p.$('#say'); i.value = s; p.$('#f').dispatchEvent(new p.W.Event('submit', { cancelable: true })); };
await Promise.all([0, 1, 2].map(async lane => {
  const p = await boot({ st });
  for (const t of T.filter((_, i) => i % 3 === lane)) {
    const b = []; await p.go('#/talk/' + t.id); p.click('#go'); await p.until('#f', 3000, 'the talk');
    for (const [k, g] of t.goals.entries()) { type(p, g.q); await p.wait(3); if (!p.$$('.finds li')[k].classList.contains('got')) b.push(g.q); }
    await p.until('#skip,#fin', 6000, 'their question'); for (let i = 0; i < 4 && p.$('#skip'); i++) { p.click('#skip'); await p.wait(5); }
    await p.until('#fin', 4000, 'the end'); p.click('#fin');
    if (!/All with your own questions/.test(p.text()) || !/Your ways to ask/.test(p.text())) b.push('last page');
    ok(!b.length, 'typed talk ' + t.id, b.join(' | '));
  }
  p.close();
}));

// On the page: "thank you" and "I don't understand" find out nothing, an unsure question is asked back, and "Yes, that" gives the answer as the learner's own
{ const p = await boot({ st }), got = () => p.$$('.finds li').filter(x => x.classList.contains('got')).length, last = () => p.$$('#log .bub').at(-1).textContent; await p.go('#/talk/r18'); p.click('#go'); await p.until('#f', 3000, 'the talk');
  type(p, 'Merci beaucoup.'); await p.wait(5); const a = got() === 0 && /Autre chose/.test(last()); type(p, 'Je ne comprends pas.'); await p.wait(5); const b = got() === 0 && /Autre chose/.test(last()) && !p.$('.note');
  type(p, 'Est-ce que je dois laisser une caution ?'); await p.wait(5); const c = got() === 0 && /pas bien compris/.test(last()) && /Did you mean this\?/.test(p.$('.note')?.textContent || ''); p.click('#uq'); await p.wait(5); const d = got() === 1 && /avant dix-huit heures/.test(last()) && !p.$('.note');
  type(p, 'Au revoir !'); await p.until('#skip', 4000, 'their question'); ok(a && b && c && d, 'thank you, not understood, not sure, and yes', [a, b, c, d].join()); ok(!p.errs.length, 'no errors', p.errs[0]); p.close(); }

// The last page says it: right all the time, tu to a stranger, vous to a friend, nothing when neither was said
{ const p = await boot({ st }); for (const [id, L, want] of [['r01', ['Vous louez à quel prix ?', 'C\'est libre quand ?'], /You said vous the whole time\. That is right with the owner/], ['r01', ['Tu loues à quel prix ?', 'Tu as un métro près de toi ?'], /You said tu in “Tu loues à quel prix \?” and 1 more\. To the owner of the apartment, say vous\./], ['r12', ['Vous avez dormi où ?'], /You said vous in “Vous avez dormi où \?”\. Your friend says tu to you, so say tu too\./], ['r01', ['Quel est le prix ?'], null]]) {
  await p.go('#/talk'); await p.go('#/talk/' + id); ok(new RegExp('so say ' + manner(T.find(t => t.id === id)) + '\\.').test(flat(p.text())), id + ' the first page says which one'); p.click('#go'); await p.until('#f', 3000, 'the talk'); for (const s of L) { type(p, s); await p.wait(3); }
  const log = []; p.W.scrollTo = (x, y) => { log.push(y ? 'end' : 'top'); }; p.W.HTMLElement.prototype.scrollIntoView = function () { log.push('bubble'); }; Object.defineProperty(p.W.document.body, 'scrollHeight', { value: 900, configurable: true }); p.click('#enough'); await p.until('#skip', 3000, 'their question'); for (let i = 0; i < 4 && p.$('#skip'); i++) { p.click('#skip'); await p.wait(5); } await p.until('#fin', 4000, 'the end'); if (id === 'r12') { ok(log.at(-1) === 'end' && log.at(-2) === 'bubble', id + ' the goodbye stays in view', log.slice(-4).join()); } p.click('#fin'); const m = p.$('#manner'); ok(want ? want.test(flat(m?.textContent || '')) : !m, id + ' tu or vous on the last page: ' + (want ? 'yes' : 'nothing to say'), m && flat(m.textContent)); }
p.close(); }

const p = await boot({ st }), { $, $$ } = p; await p.go('#/talk');
ok($$('a[href^="#/talk/r"]').length === T.length && $$('.group').length === 2, 'the list in two groups');
await p.go('#/talk/r11'); p.click('#ex');
ok(!$('.finds') && $('#nt') && /to prepare/.test(p.text()) && !p.text().includes(T[10].goals[0].want), 'like in the exam: only the situation and room for notes');
$('#nt').value = 'prix\nvol'; p.click('#go'); await p.until('#f', 3000, 'the talk');
ok(!$('.finds') && !$('#hp') && $('#ck') && /3:[23]\d/.test($('#ck').textContent) && /prix\s*vol/.test(p.text()), 'the clock, the notes, no list and no help', $('#ck')?.textContent);
type(p, 'bla bla'); await p.wait(3); type(p, 'encore bla'); await p.wait(3); ok(!$('#uq'), 'no ready question after two misses');
type(p, 'Combien coûte une semaine ?'); await p.wait(3); type(p, 'Quand est-ce que je peux annuler ?'); await p.wait(3); ok(/You found out 2 things/.test(flat(p.text())), 'it says how many things you found out');
p.click('#enough'); await p.until('#skip', 3000, 'their question'); for (let i = 0; i < 4 && $('#skip'); i++) { p.click('#skip'); await p.wait(5); } await p.until('#fin', 4000, 'the end'); p.click('#fin');
ok(/You found out 2 of 6 things/.test(p.text()) && /You could also ask about: which places they recommend/.test(flat(p.text())) && /combien/.test(p.text()) && Object.values(p.store().rounds).some(r => r.k === 'talk' && r.id === 'r11' && r.exam), 'the last page says what was left, and it is saved', flat(p.text()).slice(0, 400));
ok(!p.errs.length, 'no errors', p.errs.slice(0, 2)); p.close();
console.log(bad ? `FAIL: ${bad}` : 'PASS'); process.exit(bad ? 1 : 0);
