// Typical mistakes: every lesson to its end, once right and one of them wrong. The mixed round, the list, your own texts, the plan and the search.
import { boot, state, ROOT } from './kit.mjs';
import fs from 'node:fs';
const R = JSON.parse(fs.readFileSync(ROOT + '/data/v2/repair.json')).groups.flatMap(g => g.items); let bad = 0;
const ok = (x, what, more = '') => { if (!x) { bad++; console.log('BAD', what, more); } else if (!/^tm\d\d /.test(what)) console.log('ok ', what); }, flat = s => String(s ?? '').replace(/[\s\u00a0\u202f]+/g, ' ').trim(), nospace = s => flat(s).replace(/ (?=[?!:;.])/g, '');
const whole = (s, k = 'r') => s.a + ('w' in s ? s[k] + s.z : '');
const find = (x, t) => x.s.find(s => ['r', 'w'].some(k => nospace(t).includes(nospace(whole(s, k)))));

// Answers the question on the screen. wrong = on purpose. Returns the kind.
async function answer(p, x, wrong = false) {
  const { $, $$ } = p, t = flat(p.text()); let kind;
  if ($('#ans')) {
    kind = 'type'; const s = x.s.find(s => 'w' in s && nospace(t).includes(nospace(whole(s, 'w')))); ok(s && t.includes(flat(s.en)), x.id + ' the sentence to write', t); ok(!nospace(t).includes(nospace(whole(s))), x.id + ' does not show the answer');
    $('#ans').value = wrong ? whole(s, 'w') : whole(s).toUpperCase().replace(/[.]$/, ''); $('#check').click();
  } else if ($('.tapline')) {
    kind = 'tap'; const B = $$('.tapline button'), line = nospace(B.map(b => b.textContent).join(' ')), s = x.s.find(s => 'w' in s && nospace(whole(s, 'w')) === line); ok(s && t.includes(flat(s.en)), x.id + ' the sentence to tap', line);
    let at = 0; const from = s.a.length, to = from + s.w.length, full = whole(s, 'w'), hit = B.map(b => { const w = flat(b.textContent).split(' ')[0], i = full.indexOf(w, at); at = i + w.length; return i < to && at > from; }); ok(hit.some(Boolean) && !hit.every(Boolean), x.id + ' something to find');
    B[hit.findIndex(h => h !== wrong)].click(); ok($$('.tapline .here').length === hit.filter(Boolean).length && $$('.tapline .not').length === +wrong, x.id + ' shows where it was');
  } else {
    const C = $$('[data-c]'), L = C.map(b => flat(b.textContent)); ok(C.length === 2, x.id + ' two answers', L.join(' / ')); let right;
    if (/^Yes/.test(L[0])) { kind = 'judge'; const h = nospace($('h2.zq').textContent), s = x.s.find(s => nospace(whole(s)) === h || ('w' in s && nospace(whole(s, 'w')) === h)); ok(s, x.id + ' the sentence to judge', h); right = nospace(whole(s)) === h ? 0 : 1; }
    else { kind = 'pick'; right = L.findIndex(l => x.s.some(s => nospace(whole(s)) === nospace(l))); ok(right >= 0 && x.s.some(s => 'w' in s && nospace(whole(s, 'w')) === nospace(L[1 - right])), x.id + ' right beside wrong', L.join(' / ')); }
    C[wrong ? 1 - right : right].click(); ok($$('.choice.right').length === 1 && $$('.choice.wrong').length === +wrong, x.id + ' marked');
  }
  ok($('.fbar') && $('.fbar').classList.contains(wrong ? 'badf' : 'good'), `${x.id} ${kind} is marked ${wrong ? 'wrong' : 'right'}`, flat($('.fbar')?.textContent)); const f = nospace($('.fbar').textContent);
  ok(x.s.some(s => f.includes(nospace(whole(s)))) && f.includes(nospace(x.why)) === wrong, x.id + ' the bar shows the right sentence', f); $('#next').click(); return kind;
}

let p = await boot({ st: state(41) }); const { $, $$ } = p, seen = {};
await p.go('#/repair'); ok($$('a[href^="#/repair/tm"]').length === R.length + 1 && p.text().includes('Repair them before the exam'), 'the list has all of them, and a start');
for (const [n, x] of R.entries()) {
  await p.go('#/repair/' + x.id); const t = flat(p.text()); ok([x.title, x.wrong, x.right, x.en, x.why, x.ne].filter(Boolean).every(y => nospace(t).includes(nospace(y))), x.id + ' shows the mistake, the right sentence and why', t);
  ok($('.mok .pron') && $('[data-pace]') && $('#view :is(svg,img.art)'), x.id + ' sound line, speed and a picture'); p.W.__p.length = p.W.__said.length = 0; $('#hear').click(); await p.wait(10); ok(p.W.__p.length + p.W.__said.length === 1, x.id + ' a tap says it');
  $('#nx').click(); let trap = 0; for (let k = 0; k < 6; k++) { ok($('.zbar').getAttribute('aria-valuemax') === '6', x.id + ' six questions'); if (/^Yes/.test(flat($('[data-c]')?.textContent))) trap++; const kind = await answer(p, x, n === 2 && k === 2); seen[kind] = (seen[kind] || 0) + 1; }
  ok(trap === 2, x.id + ' two to judge'); ok($('.fin') && flat(p.text()).includes(n === 2 ? '5 of 6 right' : '6 of 6 right'), x.id + ' has an end', flat(p.text()).slice(0, 90));
  ok($(`.ends .startbtn`)?.getAttribute('href') === (R[n + 1] ? '#/repair/' + R[n + 1].id : '#/repair/mix'), x.id + ' leads to the next one'); ok(!x.g || $(`.ends a[href="#/lesson/${x.g}"]`), x.id + ' leads to its grammar lesson');
}
ok(seen.tap >= 45 && seen.type === R.length && seen.judge === 60, 'the kinds: ' + JSON.stringify(seen));
{ const st = p.store(); ok(R.every((x, n) => st.zero[x.id]?.of === 6 && st.zero[x.id].right === (n === 2 ? 5 : 6)), 'all are saved'); }
await p.go('#/repair'); ok(flat(p.text()).includes(`${R.length} of ${R.length} done`), 'the list counts them');
// The mixed round
for (let r = 0; r < 4; r++) {
  await p.go('#/repair'); await p.go('#/repair/mix'); const K = [], S = [];
  for (let k = 0; k < 10; k++) { const t = $('.tapline') ? $$('.tapline button').map(b => b.textContent).join(' ') : p.text(), x = R.find(y => y.s.some(s => ['r', 'w'].some(z => nospace(t).includes(nospace(whole(s, z)))))); ok(x, 'tm00 a question of the round', t); S.push(x.id); K.push(await answer(p, x, r === 1 && k < 3)); }
  ok($('.fin') && flat(p.text()).includes(`${r === 1 ? 7 : 10} of 10 right`) && ['tap', 'type', 'judge'].every(k => K.includes(k)) && new Set(S).size === 10, `mixed round ${r + 1}: ten different ones, all kinds`, K + ' ' + S); if (r === 1) ok($$('.group a[href^="#/repair/tm"]').length === 3, 'and what was missed'); }
ok(p.store().zero.tmmix?.of === 10 && !p.errs.length, 'the round is saved, no errors', p.errs[0]); p.close();

// Writing it right: what is accepted. Each time the last question of a lesson, with something typed
p = await boot({ st: state(41) });
for (const [id, typed, want, note] of [['tm27', "hier  je suis allée au marché", true], ['tm27', "Hier, j\u2019ai allé au marché.", false], ['tm27', 'Hier, je suis alle au marche.', true, 'Watch the accents'], ['tm01', "j\u2019ai vingt huit ans", true], ['tm23', 'La rue est bruyante', true], ['tm26', 'Tu veux du thé ou du café ?', true], ['tm26', 'tu veux du thé où du café?', false], ['tm26', 'Tu veux du the ou du cafe', false]]) {
  const x = R.find(y => y.id === id); await p.go('#/repair'); await p.go('#/repair/' + id); p.$('#nx').click(); for (let k = 0; k < 5; k++) await answer(p, x);
  p.$('#ans').value = typed; p.$('#check').click(); ok(p.$('.fbar').classList.contains(want ? 'good' : 'badf') && (!note || p.$('.fbar').textContent.includes(note)), `${id} ${want ? 'takes' : 'does not take'} "${typed}"`, flat(p.$('.fbar').textContent)); }
ok(!p.errs.length, 'typed answers: right, wrong and nearly right', p.errs[0]); p.close();

// Your own texts: the list and the page after a text
const mine = "Bonjour Paul,\nJe suis 32 ans et j'habite en Toronto. Hier, j'ai allé au parc avec ma amie. Je suis faim. À bientôt";
p = await boot({ st: state(41, { writings: [{ id: 'a1', date: '2026-12-20', task: 't1', prompt: 't1-1', text: mine, words: 24 }] }) }); await p.go('#/repair');
ok(p.$$('.group')[0].querySelector('h3').textContent === 'In your own texts' && ['tm01', 'tm16', 'tm27', 'tm17', 'tm02'].every(i => p.$$('.group')[0].querySelector(`a[href="#/repair/${i}"]`)), 'what stands in your texts comes first', flat(p.$$('.group')[0].textContent));
await p.go('#/today'); ok(p.$$('#view a[href^="#/repair/tm"]').length === 1, 'one a day in the plan', p.$$('#view a[href]').map(x => x.getAttribute('href')).join(' '));
await p.go('#/writing/t1/t1-1'); { const f = p.$('#txt'); f.value = mine; f.dispatchEvent(new p.W.Event('input', { bubbles: true })); p.$('#save').click(); await p.wait(60); const b = p.$('.typical'); ok(b && b.querySelectorAll('li').length === 5 && flat(b.textContent).includes("Je suis 32 ans") && flat(b.textContent).includes("J'ai 32 ans") && b.querySelector('a[href="#/repair/tm01"]'), 'after a text: its typical mistakes, each with its lesson', flat(b?.textContent)); }
p.close();
p = await boot({ st: state(41, { settings: { mean: 'en' } }) }); await p.go('#/repair/tm01'); ok(!p.$('.gne'), 'without Nepali when it is turned off');
for (const h of ['#/write', '#/practice', '#/tests']) { await p.go(h); ok(p.$('a[href="#/repair"]'), 'a line on ' + h); }
await p.go('#/search'); { const f = p.$('#view input'); f.value = 'je suis ans'; f.dispatchEvent(new p.W.Event('input', { bubbles: true })); await p.wait(400); ok(p.$('a[href^="#/repair"]'), 'the search finds it', p.text().slice(0, 200)); } p.close();
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
