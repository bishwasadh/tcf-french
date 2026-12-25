// Write it back: all 82 texts cut into sentences with their English, what the comparison says about a typed sentence, three texts to the end, the plan, the lists, the search.
import fs from 'node:fs'; import path from 'node:path'; import { boot, state, ROOT } from './kit.mjs';
const { sentences, partsOf, compare } = await import(path.join(ROOT, 'js/compare.js')); const T = JSON.parse(fs.readFileSync(ROOT + '/data/v2/writing-simple.json')).texts; let bad = 0;
const ok = (x, what, more = '') => { if (!x) bad++; console.log(x ? 'ok ' : 'BAD', what, x ? '' : more); }, flat = s => String(s ?? '').replace(/[\s\u00a0]+/g, ' ').trim();

// 1. The sentences
const off = [], size = []; let all = 0;
for (const [id, x] of Object.entries(T)) {
  const S = sentences(x), P = partsOf(S), n = P.map(p => p.filter(s => s.ask).length); all += S.filter(s => s.ask).length;
  if (S.map(s => s.fr).join(' ') !== x.fr.join(' ') || S.map(s => s.en).join(' ') !== x.en.join(' ') || P.flat().length !== S.length || S.some(s => !s.ask && s.fr.split(' ').length > 4)) off.push(id);
  if (n.some(k => k < 4 || k > 8)) size.push(id + ' ' + n);
}
ok(all > 780 && !off.length, `${all} sentences to write, each with its own English, nothing left out`, off.join()); ok(!size.length, 'every part has four to eight of them', size.join(' / '));

// 2. The comparison: what is marked. "near" stands with ~, another word with !
const say = (a, b) => { const r = compare(a, b); return `${r.same ? 'same' : r.order ? 'order' : `${r.hits}/${r.of}`} ${r.W.map(w => ({ same: '', near: '~', other: '!' })[w.k] + flat(w.t).replace(/ /g, '_')).join(' ')}`; };
for (const [a, b, want] of [
  ['est ce que tu peux m’aider', "Est-ce que tu peux m'aider ?", "same Est-ce que tu peux m'aider_?"], ['tu peux m aider', "Est-ce que tu peux m'aider ?", "4/7 !Est-ce !que tu peux ~m'aider_?"],
  ['Demain je ne travaille pas.', 'Je ne travaille pas demain.', 'order Je ne travaille pas demain.'], ['Je suis arrivée au Canada', 'Je suis arrivé au Canada.', '5/5 Je suis ~arrivé au Canada.'],
  ['la mere est malade', 'La mère est très malade !', '4/5 La ~mère est !très malade_!'], ['xyz', 'La mère est malade !', '0/4 !La !mère !est !malade_!'], ['il dit "bonjour"', 'Il dit : « Bonjour ! »', 'same Il dit_: «_Bonjour_!_»'],
  ["J'ai une grande maison", "J'ai une petite maison.", "4/5 J'ai une !petite maison."], ['ma soeur', 'Ma sœur', 'same Ma sœur'],
]) ok(say(a, b) === want, `"${a}" beside "${b}"`, say(a, b));
ok(Object.values(T).flatMap(sentences).every(s => compare(s.fr, s.fr).same && compare(s.fr.toUpperCase().replace(/[.!?]/g, ''), s.fr).same), 'every sentence is the same as itself');

// 3. On the page
const st = state(41, { path: 'some' }); let p = await boot({ st }); const { $, $$ } = p;
await p.go('#/writeback'); ok($$('#view .zrow').length === 82 && $('.startbtn').getAttribute('href') === '#/writeback/t1-1', 'the list has 82 texts and begins with the first message', $$('#view .zrow').length);
const part = async (id, P, at, how) => {
  const S = P[at], ask = S.filter(s => s.ask), t = flat(p.text()); ok(S.every(s => t.includes(flat(s.fr)) && t.includes(flat(s.en))) && $('.tapfr') && $('#nx'), `${id} part ${at + 1}: first you read it, with the English`, t.slice(0, 200)); $('#nx').click(); const Q = ask.slice(); let seen = 0;
  for (let i = 0; i < Q.length; i++) {
    const s = Q[i], v = how(s, i, i >= ask.length), q = flat(p.text()); if (!q.includes(flat(s.en)) || q.includes(flat(s.fr)) || !$('#ans') || $$('.accents button').length < 12) ok(false, `${id}: the English is there and the French is not`, q);
    if (i === 0) { $('#word').click(); $('#word').click(); ok(flat($('#hint').textContent) === flat(s.fr).split(' ').slice(0, 2).join(' ') + ' …', 'two words given', $('#hint').textContent); $('#check').click(); ok(!$('.fbar'), 'nothing typed, nothing checked'); }
    $('#ans').value = v; $('#check').click(); const b = flat($('.fbar')?.textContent), r = compare(v, s.fr); if (!b.includes(flat(s.fr)) || !b.includes(r.same ? 'Word for word' : r.order ? 'another order' : `${r.hits} of ${r.of} words`) || !!$('.fbar .wb-other') !== r.W.some(w => w.k === 'other') || /wrong|not quite/i.test(b)) ok(false, `${id}: the example stands beside "${v}"`, b);
    { const c = $('.fbar').className; if (r.share < .6 ? c !== 'fbar plain' : i > 0 && c !== 'fbar good') ok(false, `${id}: a tick only when most words are there, never a cross: "${v}"`, c); }
    if ((r.share < .6 || (i === 0 && flat(s.fr).replace(/ [?!:]/g, '').split(' ').length < 4)) && i < ask.length) { Q.push(s); seen++; } $('#next').click();
  }
  ok($('.fin') && ask.every(s => flat(p.text()).includes(flat(s.fr))), `${id} part ${at + 1}: an end with all sentences, ${seen} came twice`, flat(p.text()).slice(0, 200)); return ask.length;
};
const parts = id => partsOf(sentences(T[id])), z = id => p.store().zero['wb-' + id];
await p.go('#/writeback/t1-1'); await p.until('#nx'); let P = parts('t1-1'); await part('t1-1', P, 0, s => s.fr); ok(z('t1-1').p === 1 && z('t1-1').ps === 2 && z('t1-1').right === z('t1-1').of, 'part 1 is saved', JSON.stringify(z('t1-1')));
await p.go('#/writeback'); ok(/Part 1 of 2 done/.test(p.text()) && /Go on/.test($('.startbtn').textContent) && $('.startbtn').getAttribute('href') === '#/writeback/t1-1', 'the list goes on where you stopped');
await p.go('#/writeback/t1-1'); await p.until('#nx'); await part('t1-1', P, 1, (s, i, again) => (i === 1 && !again ? 'je sais pas' : s.fr)); ok(z('t1-1').p === 2 && z('t1-1').n === 1 && z('t1-1').of === P.flat().filter(s => s.ask).length && $('a[href="#/writing/t1/t1-1"]') && $('.ends a[href="#/writeback/t1-2"]'), 'the whole text is saved, then your own text or the next one', JSON.stringify(z('t1-1')));
{ const was = z('t1-1').of; $('#again').click(); await part('t1-1', P, 1, s => s.fr); ok(z('t1-1').of === was && z('t1-1').p === 2, 'a part done again does not count twice', JSON.stringify(z('t1-1'))); }
P = parts('t2-6'); await p.go('#/writeback/t2-6'); await p.until('#nx'); for (let k = 0; k < P.length; k++) { await part('t2-6', P, k, s => s.fr.split(' ').slice(1).join(' ')); if (k < P.length - 1) $('#go').click(); } ok(z('t2-6').p === P.length, 'a long text in ' + P.length + ' parts, one after the other');
await p.go('#/writeback/t1-3'); await p.until('#nx'); $('#nx').click(); $('#ans').value = 'Je suis 30 ans et j’ai faim.'; $('#check').click(); ok(/J['’]ai 30 ans/.test(flat($('.fbar .fb-fix b')?.textContent)), 'a sure mistake is named', flat($('.fbar').textContent));
await p.go('#/writeback'); ok(/2 of 82 texts done/.test(p.text()), 'two of 82 done'); ok(!p.errs.length, 'no errors', p.errs[0]);

// 4. The ways there
await p.go('#/writing/t1/t1-5'); await p.until('.wbto'); ok($('.wbto').getAttribute('href') === '#/writeback/t1-5', 'a way there under the simple example');
for (const h of ['#/write', '#/practice', '#/tests']) { await p.go(h); ok($('a[href="#/writeback"]'), 'a line on ' + h); }
await p.go('#/search'); { const f = $('#view input'); f.value = 'translate'; f.dispatchEvent(new p.W.Event('input', { bubbles: true })); await p.wait(400); ok($('a[href="#/writeback"]'), 'the search finds it', p.text().slice(0, 200)); } p.close();
for (let d = 0; d < 7; d++) { p = await boot({ st: state(41, { path: 'some' }), days: d }); const w = new p.W.Date().getDay(); await p.go('#/today'); const has = !!p.$('#view a[href="#/writeback/t1-1"]'); if (has !== (w === 2 || w === 4)) ok(false, 'the plan of day ' + w, String(has)); if (w === 2 || w === 4) ok(has && !p.$('#view a[href="#/join/jn01"]'), `in the plan on day ${w}, in the place of the joined sentences`); p.close(); }
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
