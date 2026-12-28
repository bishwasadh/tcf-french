// Better sentences: every lesson to its end, once right and one of them wrong. What is accepted when you write the sentence yourself, the mixed round, the plan, the tip under a text.
import { boot, state, ROOT } from './kit.mjs';
import fs from 'node:fs';
const P = JSON.parse(fs.readFileSync(ROOT + '/data/v2/join.json')).parts, J = P.flatMap(p => p.items); let bad = 0;
const ok = (x, what, more = '') => { if (!x) { bad++; console.log('BAD', what, more); } else if (!/^(jn|sy)\d\d /.test(what)) console.log('ok ', what); }, flat = s => String(s ?? '').replace(/[\s\u00a0\u202f]+/g, ' ').trim(), tight = s => flat(s).replace(/ (?=[?!:;.»])|(?<=«) /g, ''), plain = s => s.replace(/\*/g, ''), has = (t, s) => tight(t).includes(tight(s));

async function answer(p, x, q, wrong = false) {
  const { $, $$ } = p, t = flat(p.text()); ok(q.two.every(s => has(t, s)) && has(t, q.en), `${x.id} ${q.t} shows what to join and what it means`, t); ok(!has(t, plain(q.one)) || q.t === 'pick' || q.t === 'same', `${x.id} ${q.t} does not show the answer`, t);
  if (q.t === 'order') { const T = $$('.tiles button'), L = q.p.map(w => T.find(b => flat(b.textContent) === flat(w))); ok(T.length === q.p.length && L.every(Boolean) && $('#ck').disabled, x.id + ' pieces'); if (wrong) L.reverse(); L.forEach(b => b.click()); ok(!$('#ck').disabled, x.id + ' can be checked'); $('#ck').click(); }
  else if (q.t === 'write') { ok(/Use [\p{L}']{2}/u.test(flat($('#view .small.muted').textContent)), x.id + ' says which word to use', $('#view .small.muted').textContent); $('#ans').value = wrong ? q.two.join(' ') : plain(q.one); $('#check').click(); }
  else { const C = $$('[data-c]'), want = q.t === 'gap' ? q.one.match(/\*(.+?)\*/)[1] : plain(q.one), r = C.findIndex(b => tight(b.textContent) === tight(want)); ok(r >= 0 && C.length === q.no.length + 1, `${x.id} ${q.t} choices`, C.map(b => b.textContent).join(' / ')); C[wrong ? (r + 1) % C.length : r].click(); ok($$('.choice.right').length === 1 && $$('.choice.wrong').length === +wrong, x.id + ' marked'); }
  ok($('.fbar')?.classList.contains(wrong ? 'badf' : 'good') && has($('.fbar').textContent, plain(q.one)) && has($('.fbar').textContent, x.why) === wrong, `${x.id} ${q.t} is marked ${wrong ? 'wrong, with the reason' : 'right'}`, flat($('.fbar')?.textContent)); $('#next').click();
}

let p = await boot({ st: state(41) }); const { $, $$ } = p;
await p.go('#/join'); ok($$('.ladlist, .group').length >= 2 && $$('a[href^="#/join/jn"],a[href^="#/join/sy"]').length === J.length + 1, 'the list has both parts and a start');
for (const [n, x] of J.entries()) {
  await p.go('#/join/' + x.id); const t = p.text(); ok([x.title, ...x.two, plain(x.one), x.en, x.why].every(y => has(t, y)) && $('.mok .pron') && $('[data-pace]') && $('.wpic :is(svg,img.art)'), x.id + ' shows two, one, why, the sound and a picture', flat(t));
  $('#nx').click(); for (const [k, q] of x.q.entries()) await answer(p, x, q, n % 5 === k);
  ok($('.fin') && has(p.text(), '4 of 5 right'), x.id + ' has an end', flat(p.text()).slice(0, 90)); ok(!x.g || $(`.ends a[href="#/lesson/${x.g}"]`), x.id + ' leads to its grammar lesson');
}
{ const st = p.store(); ok(J.every(x => st.zero[x.id]?.of === 5 && st.zero[x.id].right === 4), 'all are saved'); } await p.go('#/join'); ok(has(p.text(), '30 of 30 done'), 'the list counts them');
for (let r = 0; r < 3; r++) { await p.go('#/join'); await p.go('#/join/mix'); const K = [];
  for (let k = 0; k < 10; k++) { const t = p.text(), o = J.flatMap(x => x.q.map(q => ({ x, q }))).find(({ q }) => q.two.every(s => has(t, s)) && has(t, q.en)); ok(o, 'jn00 a question of the round', flat(t)); K.push(o.q.t); await answer(p, o.x, o.q); }
  ok($('.fin') && has(p.text(), '10 of 10 right') && ['order', 'write'].every(t => K.includes(t)), 'mixed round ' + (r + 1), K.join()); }
ok(p.store().zero.jnmix?.of === 10 && !p.errs.length, 'the round is saved, no errors', p.errs[0]);
// What you write yourself: the last question of a lesson
for (const [id, typed, want, near] of [['jn03', "Il n'a pas de voiture donc il prend le bus", true], ['jn03', "Il n'a pas de voiture, alors il prend le bus.", true], ['jn03', "Il n'a pas de voiture. Il prend le bus.", false], ['jn05', "C'est un sport que je aime.", false], ['jn09', "S’il pleut, on reste à la maison.", false], ['jn09', "s'il pleut nous resterons a la maison", true], ['jn11', 'Je travaille pendant que le bébé dort.', true, true], ['jn13', "Il est riche, pourtant il n'est pas heureux.", true], ['jn14', "J'aime le thé, alors que mon mari préfère du café.", true, true], ['jn19', 'Je me détends en lire.', false]]) {
  const x = J.find(y => y.id === id); await p.go('#/join'); await p.go('#/join/' + id); $('#nx').click(); for (const q of x.q.slice(0, 4)) await answer(p, x, q);
  $('#ans').value = typed; $('#check').click(); ok($('.fbar').classList.contains(want ? 'good' : 'badf') && (!near || has($('.fbar').textContent, 'Nearly the same')), `${id} ${want ? 'takes' : 'does not take'} "${typed}"`, flat($('.fbar').textContent)); }
ok(!p.errs.length, 'sentences you write: right, nearly right and wrong', p.errs[0]); p.close();

// In the plan, in the lists, in the search, and the tip under a text of short sentences
p = await boot({ st: state(41, { path: 'some' }) }); await p.go('#/today'); ok(p.$('a[href="#/join/jn01"]') || [0, 2, 4, 6].includes(new p.W.Date().getDay()), 'in the plan on Monday, Wednesday and Friday', p.$$('#view a[href]').map(x => x.getAttribute('href')).join(' '));
for (const h of ['#/write', '#/practice', '#/tests']) { await p.go(h); ok(p.$('a[href="#/join"]'), 'a line on ' + h); }
await p.go('#/search'); { const f = p.$('#view input'); f.value = 'connecteurs'; f.dispatchEvent(new p.W.Event('input', { bubbles: true })); await p.wait(400); ok(p.$('a[href="#/join"]'), 'the search finds it', p.text().slice(0, 200)); }
const save = async t => { await p.go('#/today'); await p.go('#/writing/t1/t1-1'); const f = p.$('#txt'); f.value = t; f.dispatchEvent(new p.W.Event('input', { bubbles: true })); p.$('#save').click(); await p.wait(60); return p.text(); };
ok(has(await save('Bonjour Marie. Je suis malade. Je reste à la maison. Je ne vais pas au travail. Il fait froid. Je bois du thé. Ma fille est à l’école. Mon mari travaille. Tu peux venir demain ? Je voudrais te voir. Merci. À bientôt. Bonne journée.'), 'Join two of your sentences'), 'short sentences bring the tip');
ok(!has(await save('Bonjour Marie, je ne peux pas venir ce soir parce que je suis malade et que ma fille a de la fièvre. Je reste à la maison, mais tu peux passer demain si tu veux. Merci pour ton message, et à bientôt, quand je serai guérie. Bonne journée à toi et à ta famille.'), 'Join two of your sentences'), 'joined sentences do not'); p.close();
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
