// The first listening questions: every set to its end. Sentences first, then four pictures and four questions whose answers are only heard.
// Nothing is written before the answer, one person says all four and the other one asks, the letters A to D stand before the right sentences.
// Then "Like in the exam": ten questions, each once, at normal speed and without a slider. Then where to find it.
import { boot, state, ROOT } from './kit.mjs';
import fs from 'node:fs';
const J = f => JSON.parse(fs.readFileSync(ROOT + '/' + f)), D = J('data/v2/firstear.json'), L = D.sets, V = J('data/v2/voices.json');
let bad = 0; const ok = (x, what, more = '') => { if (!x) { bad++; console.log('BAD', what, more); } else if (!/^fe\d\d /.test(what)) console.log('ok ', what); };
const plain = t => t.toLowerCase().replace(/’/g, "'").replace(/\s*[.!…]+\s*$/, '').trim(), LET = ['~a', '~bé', '~cé', '~dé'], file = {};
for (const k of ['w', 'm']) for (const [t, f] of Object.entries(V[k].files)) (file[V[k].dir + f] ||= { k, T: [] }).T.push(t);
const heard = p => p.W.__p.map(([u, r]) => ({ ...file[u.replace(/^.*?data\//, 'data/')], r, u })).filter(x => x.T);
const says = (x, t) => x.T.some(y => plain(y) === plain(t));
const flat = s => s.replace(/[\s\u00a0\u202f]+/g, ' ').trim();

// What was heard: which sentence belongs to which letter, who said it and at what speed.
function listened(p, q, name, real) {
  const H = heard(p), i0 = q.ask ? 1 : 0; ok(H.length === 8 + i0, name + ' everything is said once', H.map(x => x.T[0])); if (H.length < 8 + i0) return null;
  if (q.ask) { ok(says(H[0], q.ask), name + ' the question comes first', H[0].T); ok(H[0].k !== H[1].k, name + ' another person asks'); }
  const S = [0, 1, 2, 3].map(k => { ok(H[i0 + k * 2].T.includes(LET[k]), name + ' letter ' + k, H[i0 + k * 2].T); return H[i0 + k * 2 + 1]; });
  ok(new Set(H.slice(i0).map(x => x.k)).size === 1 && q.who.includes(S[0].k), name + ' one person says all four', S.map(x => x.k)); ok(S.every(x => (real ? Math.abs(x.r - 1) < .01 : x.r > 0)), name + ' speed', S.map(x => x.r));
  const at = S.map(x => q.s.findIndex(s => says(x, s))); ok(String([...at].sort()) === '0,1,2,3', name + ' the four sentences', S.map(x => x.T)); return at;
}
const quietPage = (p, q) => q.s.every(s => !flat(p.text()).includes(flat(s))) && !(q.ask && flat(p.text()).includes(flat(q.ask)));

async function set(p, s, { wrong = -1 } = {}) {
  const { $, $$, W } = p; await p.go('#/firstear/' + s.id);
  for (let n = 0; n < 8; n++) {
    if (n % 4 === 0) {
      ok($$('[data-r]').length >= 4 && $$('.crow').every(b => b.querySelector('.pron span:not([lang])')?.textContent.trim() && b.querySelector('.pron [lang=ne]')?.textContent.trim()) && $('[data-pace]'), s.id + ' first the sentences, with sound line and meaning', $$('.crow').length);
      const T = $$('.crow b').map(x => flat(x.textContent)); ok(n ? s.q.slice(4).every(q => T.includes(q.ask)) : s.q.slice(0, 4).every(q => T.includes(q.s[0])) && T.length >= 6, s.id + ' the ones that come next', T); W.__p.length = 0; $('#nx').click();
    }
    const q = s.q[n], name = `${s.id} ${n}`; ok(!!$('.wpic :is(svg,img.art)') === !!q.pic && !!$('.air') === !!q.ask, name + ' a picture or two people');
    ok($$('.choices .choice[data-c]').length === 4 && $$('[data-c] .abc').map(x => x.textContent).join('') === 'ABCD' && quietPage(p, q), name + ' nothing is written', p.text().slice(0, 200)); ok($('[data-pace]') && $$('[data-h]').length === 4, name + ' slider, and each one alone');
    await p.until(() => heard(p).length >= (q.ask ? 9 : 8) && !$('.arow.now'), 15000, name + ' the sound'); const at = listened(p, q, name); if (!at) return; const a = at.indexOf(0);
    if (n === 1) { W.__p.length = 0; $$('[data-h]')[2].click(); await p.wait(15); ok(heard(p).length === 1 && says(heard(p)[0], q.s[at[2]]), name + ' one alone', heard(p)); }
    if (n === 2) { W.__p.length = 0; $('#play').click(); await p.wait(10); ok(heard(p).length, name + ' play again'); $('#play').click(); await p.wait(30); const c = heard(p).length; await p.wait(60); ok(heard(p).length === c && !$('.arow.now'), name + ' press again: it stops', [c, heard(p).length]); }
    $$('[data-c]')[n === wrong ? (a + 1) % 4 : a].click(); ok($$('.choice.right').length === 1 && $$('.choice').indexOf($('.choice.right')) === a && $$('.choice.wrong').length === (n === wrong ? 1 : 0), name + ' marked');
    ok($$('.arow').every((r, k) => flat(r.querySelector('b').textContent) === flat(q.s[at[k]]) && r.querySelector('.mean').textContent === D.en[q.s[at[k]]] && r.querySelector('.pron').textContent.trim()), name + ' now everything is written, with sound line and meaning');
    ok(flat($('.fbit').textContent).includes(flat(q.why)), name + ' the reason', $('.fbit').textContent); W.__p.length = 0; $('#next').click();
  }
  ok($('.fin'), s.id + ' has an end', p.text().slice(0, 90)); ok($$('[data-r]').length === (wrong < 0 ? 0 : s.q[wrong].ask ? 2 : 1), s.id + ' the missed one again', $$('[data-r]').length);
}

// The pauses between the sentences are for people, not for a test: ten times faster here.
const quick = p => { const T = p.W.setTimeout.bind(p.W); p.W.setTimeout = (f, t, ...a) => T(f, t > 200 && t < 1000 ? t / 40 : t, ...a); return p; };

// 1. Every set, some with a wrong answer
let p = quick(await boot({ st: state(41) })); const B = p.store();
for (const [n, s] of L.entries()) await set(p, s, { wrong: n % 3 ? n % 8 : -1 });
const st = p.store(); ok(L.every((s, n) => st.zero[s.id]?.of === 8 && st.zero[s.id].right === (n % 3 ? 7 : 8)), 'each one is saved', JSON.stringify(st.zero.fe02)); ok(Object.keys(B.zero).every(i => st.zero[i]), 'earlier lessons stay done');
ok(Object.values(st.days || {}).some(d => d.counts?.listening >= 96), 'they count as listening questions of the day', JSON.stringify(Object.values(st.days || {})).slice(0, 200));
await p.go('#/firstear'); ok(p.text().includes(`${L.length} of ${L.length} done`) && p.$('a[href="#/firstear/exam"]'), 'the list shows it');

// 2. Like in the exam, two rounds
const ids = []; await p.go('#/firstear/exam');
for (let r = 0; r < 2; r++) {
  p.W.__p.length = 0; p.$('#go').click(); let right = 0;
  for (let n = 0; n < 10; n++) {
    await p.until(() => p.$$('[data-c]').length === 4 && p.$('#play'), 2000, 'question ' + n); ok(!p.$('[data-pace]') && !p.$('[data-h]') && p.$('#nx').disabled && p.$('#play').disabled, 'fe00 no slider, no second time');
    await p.until(() => heard(p).length >= (p.$('.air') ? 9 : 8) && !p.$('.arow.now'), 15000, 'the sound of ' + n); await p.wait(5);
    const H = heard(p), S = H.filter(x => !x.T.some(t => LET.includes(t))).slice(-4), q = L.flatMap(s => s.q).find(q => !!q.ask === n > 4 && S.every(x => q.s.some(y => says(x, y))) && (!q.ask || says(H[0], q.ask))); ok(q, 'fe00 one of ours', S.map(x => x.T)); ids.push(q);
    const at = listened(p, q, 'fe00 ' + n, true), a = at.indexOf(0); ok(p.$('#play').disabled && quietPage(p, q), 'fe00 it cannot be played again, and nothing is written');
    const mine = n % 5 === 4 ? (a + 2) % 4 : a; p.$$('[data-c]')[(mine + 1) % 4].click(); p.$$('[data-c]')[mine].click(); ok(p.$$('.choice.sel').length === 1 && !p.$('.choice.right') && !p.$('.fbar'), 'fe00 you can change your mind, and you learn the result at the end'); right += mine === a; p.W.__p.length = 0; p.$('#nx').click();
  }
  ok(p.text().includes(`${right} of 10 right`) && p.$$('.ansline').length === 10 && p.$$('.ansline.no').length === 10 - right, 'round ' + (r + 1) + ': the result and all ten answers', p.text().slice(0, 120));
  p.W.__p.length = 0; p.$$('[data-r]')[7].click(); await p.until(() => heard(p).length === 2, 3000, 'question and answer again'); p.$('#again').click(); await p.wait(5);
}
ok(new Set(ids).size === 20, 'twenty different questions in two rounds', new Set(ids).size); ok(Object.values(p.store().rounds).filter(x => x.k === 'firstear').length === 2, 'the rounds are saved'); ok(!p.errs.length, 'no errors', p.errs[0]); p.close();

// 3. The phone's own voice, and the man's voice as teacher
p = quick(await boot({ st: state(41, { settings: { teacher: 'device' } }) })); await p.go('#/firstear/fe01'); p.W.__said.length = 0; p.$('#nx').click(); await p.until(() => p.W.__said.length >= 8 && !p.$('.arow.now'), 15000, 'the phone reads it');
{ const T = p.W.__said.map(x => x[1]); ok(T[0] === 'A' && T[6] === 'D' && L[0].q[0].s.includes(T[1]), 'the phone says the letters too', T); } p.close();
p = quick(await boot({ st: state(41, { settings: { teacher: 'm' } }) })); await p.go('#/firstear/fe02'); p.$('#nx').click(); await p.until(() => heard(p).length >= 8, 15000, 'the sound'); ok(!p.errs.length, 'with the man as teacher', p.errs[0]); p.close();

// 4. Where to find it: open for a new learner, a stop on the road, in the plan, the listening pages, the exam page and the search
p = await boot({ st: state(3) }); await p.go('#/firstear'); ok(L.every(s => p.$(`a[href="#/firstear/${s.id}"]`)), 'all are open from the start');
for (const h of ['#/ladder', '#/listening', '#/exam']) { await p.go(h); ok(p.$('a[href="#/firstear"]'), 'a line on ' + h); } p.close();
const Z = J('data/v2/zero.json').lessons.map(l => l.id), at = Z.indexOf(L[0].after) + 1; p = await boot({ st: state(at) }); await p.go('#/today'); await p.wait(20); ok(p.$$('a[href^="#/firstear"]').length, 'a stop on the road', at); p.close();
p = await boot({ st: state([...Z, 'c01']) }); await p.go('#/today'); ok(p.$('a[href="#/firstear/fe01"]'), 'in the plan after a climb', p.$$('#view a[href]').map(x => x.getAttribute('href')).join(' '));
await p.go('#/search'); { const f = p.$('#view input'); f.value = 'first listening'; f.dispatchEvent(new p.W.Event('input', { bubbles: true })); await p.wait(400); ok(p.$('a[href="#/firstear"]'), 'the search finds it', p.text().slice(0, 200)); } p.close();
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
