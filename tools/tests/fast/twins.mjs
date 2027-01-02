// Never two right answers in one question: 400 questions of "Listen and answer", and every quiz card and every lesson question looked at.   node tools/tests/fast/twins.mjs
import { boot, bundle, lessons, state } from './kit.mjs';
let bad = 0, n = 0; const ok = (c, m, x = '') => { n++; if (!c) { bad++; if (bad < 12) console.log('BAD', m, x); } };
const sen = en => en.replace(/\(.*?\)/g, '').split(/[,/]/).map(s => s.replace(/[.!?\s]+$/, '').trim().toLowerCase()).filter(Boolean), inside = (a, b) => { const A = sen(a), B = sen(b); return A.every(s => B.includes(s)) || B.every(s => A.includes(s)); };
const p = await boot({ st: state(46), hash: '#/feed' }); let quiz = 0;
for (let k = 0; k < 60; k++) {
  for (const c of p.$$('.fcard')) { const b = [...c.querySelectorAll('.fch button')]; if (!b.length || c.seen) continue; c.seen = 1; quiz++; const r = b.find(x => x.dataset.a === '1'); ok(b.length === 3, 'three answers in the Feed', b.map(x => x.textContent).join(' | ')); for (const x of b) if (x !== r) ok(!inside(x.textContent, r.textContent), 'the Feed', `${c.querySelector('.ffr').textContent}: ${r.textContent} | ${x.textContent}`); }
  await p.go('#/today'); await p.go('#/feed');
}
ok(quiz > 20, 'enough quiz cards seen', quiz);
const code = (await bundle()).replace('function makeQ(', 'window.__mq = makeQ; function makeQ('), z = await boot({ st: state(5), hash: '#/today', code }), makeQ = z.W.__mq, L = lessons().filter(l => l.kind !== 'letter'), all = L.flatMap(l => l.items); await z.go('#/zero/z05');
for (const l of L) for (const it of l.items) for (const pool of [l.items, all]) { const q = makeQ(l, it, 'hearEn', pool); if (q.type) continue; for (const c of q.ch) if (c !== q.right) ok(!inside(c, q.right) || (/friend|polite|several|male|men|formal|everyday/.test(c) && /\(/.test(q.right)), l.id, `${it.fr}: ${q.right} | ${c}`); ok(q.ch.length > 1, l.id + ' has a choice', it.fr); }
for (const [a, b] of [['de rien', 'bienvenue'], ['une voiture', 'un char'], ['sur', 'à gauche']]) { const f = x => all.find(i => i.fr === x), q = makeQ(L[0], f(a), 'hearEn', [f(a), f(b), f('oui')]); ok(q.ch.length === 2, `${a} and ${b} never together`, q.ch.join(' | ')); }
ok(!p.errs.length, 'no errors', p.errs.join()); console.log(`${quiz} quiz cards, ${n} checks: ${bad ? bad + ' BAD' : 'PASS'}`); process.exit(bad ? 1 : 0);
