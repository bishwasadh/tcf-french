// node course.mjs   Nothing in the course is locked: every step has a way on and a way back from its first second, finished or not.
// Presses only what is on the screen: Start on the path, then "Next step" to the end of the course, then "Step back" to its beginning.
import { boot, state } from './kit.mjs';
let bad = 0; const ok = (c, w, x = '') => { if (!c) { bad++; console.log('BAD', w, x); } else console.log('ok ', w); };
const local = { 'tcf-french-hello': '1' }, keep = s => JSON.stringify("zero rounds build grammar scenes writings cards ear done".split(" ").map(k => Object.keys(s[k] || {}).length));
{ // 1. From the first step to the last, and back again
  const p = await boot({ st: { v: 1, path: 'zero' }, local }), { $, $$ } = p, B = w => $(`#course [data-course="${w}"]`), seen = [], kinds = new Set(), wrong = [];
  const start = $$('#view a[href^="#/"]').find(a => /start/i.test(a.textContent)) || $('#view a[href="#/zero/n01"]'); ok(start, 'the path has a start'); start.click(); await p.wait(25);
  ok(!$('#course').hidden && !$('#backBtn').hidden && B('on') && /Step 1 of/.test(p.text('#course')), 'the first step has a way on, and a way to the path', p.text('#course')); const before = keep(p.store());
  for (let n = 0; n < 400; n++) {
    const h = p.W.location.hash; seen.push(h); kinds.add(h.split('/')[1]); if ($('#course').hidden || $('#view').textContent.trim().length < 10 || (n && !B('back'))) wrong.push(h);
    if (!B('on')) break; B('on').click(); await p.wait(4); if (p.W.location.hash === h) { wrong.push('stuck at ' + h); break; } await p.until(() => $('#course').innerHTML, 500).catch(() => wrong.push('no line at ' + p.W.location.hash));
  }
  ok(seen.length > 130 && new Set(seen).size === seen.length && !wrong.length, `on through all ${seen.length} steps, ${kinds.size} kinds: ${[...kinds].join(' ')}`, wrong.slice(0, 5));
  { const at = p.W.location.hash, n = $('#course a.n'); ok(/^#\/unit\/[2-9]$/.test(n.getAttribute('href')), 'the number opens the part you are in', n.getAttribute('href')); await p.go(n.getAttribute('href')); ok($(`#view a[href="${at}"]`), 'and this step is in its list', at); await p.go(at); }
  ok(keep(p.store()) === before, 'going past a step counts nothing as done', keep(p.store()) + " " + before); ok(!p.errs.length, 'no errors on the way', p.errs[0]);
  const back = []; for (let n = 0; n < 400 && B('back'); n++) { B('back').click(); await p.wait(3); back.push(p.W.location.hash); }
  ok(back.length === seen.length - 1 && back.reverse().every((h, k) => h === seen[k]), 'and back through all of them', back.length); ok(!Object.keys(p.store().skips).length, 'back at the first step, nothing is marked'); ok(!p.errs.length, 'no errors on the way back', p.errs[0]); p.close();
}
{ // 2. The alphabet: it says what to do, there is a button at the end of the page, and the path goes on after it
  const p = await boot({ st: state(['n01', 'z02', 'z03', 'z04'], { rounds: { a: { k: 'pairs', g: 'first', date: '2026-12-20', at: 1, r: 5, of: 5 } } }), local }), { $, $$ } = p, first = () => $('#view a.primary, #view .startbtn, #view .post a')?.getAttribute('href');
  await p.go('#/charts/alphabet'); ok(/Find it/.test($('.cstep')?.textContent) && $('#view [data-course="on"]') && !$('#course').hidden, 'the alphabet says what to do and has a way on'); $('#view [data-course="on"]').click(); await p.wait(30);
  const next = p.W.location.hash; ok(next !== '#/charts/alphabet' && next.length > 5 && p.store().skips['chart-alphabet'] && !Object.values(p.store().rounds).some(r => r.k === 'chart'), 'Next step goes on, and the game is still open', next);
  await p.go('#/today'); ok(p.text().includes('') && $(`#view a[href="${next}"]`), 'the path now suggests the step after it', next);
  await p.go(next); $('#course [data-course="back"]').click(); await p.wait(30); ok(p.W.location.hash === '#/charts/alphabet' && !p.store().skips['chart-alphabet'], 'Step back opens the alphabet again'); await p.go('#/today'); ok($('#view a[href="#/charts/alphabet"]'), 'and the path suggests it again');
  await p.go('#/charts/alphabet'); p.click('#find'); for (let n = 0; n < 400 && !$('#again'); n++) { const t = $$('#grid [data-l]').filter(b => !b.classList.contains('wrong')); t[n % t.length].click(); await p.wait(2); if (n > 60) break; }
  ok($('#course [data-course="on"]') && $('#course [data-course="back"]'), 'in the middle of the game both ways are open'); ok(!p.errs.length, 'no errors', p.errs[0]); p.close();
}
{ // 3. The daily things, the learner who has finished the course, and pages outside of it
  const p = await boot({ st: state(6), local }), { $ } = p; await p.go('#/tricky'); ok(!$('#backBtn').hidden && $('#course [data-course="on"]'), 'the daily drill has both ways'); $('#course [data-course="on"]').click(); await p.wait(25); ok(!$('#course').hidden && p.W.location.hash !== '#/tricky', 'and goes on to the next step', p.W.location.hash);
  await p.go('#/today'); ok($('#course').hidden, 'no line on the path itself'); await p.go('#/listening'); ok($('#course').hidden, 'none on other pages'); p.close();
  const q = await boot({ st: state(46, { path: 'some' }), local }); await q.go('#/zero/z05'); ok(q.$('#course').hidden, 'none after the course'); ok(!q.errs.length, 'no errors', q.errs[0]); q.close();
}
{ // 4. The page itself must never carry a class that has a layout of its own (5.87.0: body and the new line were both called "course", and the whole page fell apart)
  const fs = await import('node:fs'), { ROOT } = await import('./kit.mjs'), css = ['styles.css', 'look.css', 'mock.css', 'charts.css', 'feedback.css', 'search.css'].map(f => fs.readFileSync(ROOT + '/' + f, 'utf8')).join('\n'), js = fs.readdirSync(ROOT + '/js').map(f => fs.readFileSync(ROOT + '/js/' + f, 'utf8')).join('\n');
  const names = [...new Set([...js.matchAll(/body\.classList\.(?:toggle|add)\('([\w-]+)'/g)].map(m => m[1]))], own = names.filter(n => n !== 'sub' && new RegExp(`(^|[},\\s])\\.${n}(?=[{,\\s:.])[^{}]*\\{[^}]*(display|position|height|grid|flex)`, 'm').test(css.replace(/body(:not\([^)]*\))?\.[\w-]+/g, 'body')));
  // The same for the settings of the styles: one name, one kind of value (5.87.0 used --head, the font of the titles, for a height, and big letters became small).
  const kind = v => (/^#|^rgb|^hsl|^color|^oklch|^transparent/.test(v) ? 'colour' : /^-?[\d.]+(px|rem|em|%|dvh|vh|vw)/.test(v) || /^calc|^max|^min|^clamp|^env/.test(v) ? 'length' : /^[\d.]+m?s/.test(v) ? 'time' : /serif|Figtree|system-ui|monospace/.test(v) ? 'font' : ''), K = {};
  for (const [, n, v] of css.matchAll(/(--[\w-]+)\s*:\s*([^;}]+)/g)) if (kind(v.trim())) (K[n] ||= new Set()).add(kind(v.trim())); for (const [, n, d] of css.matchAll(/var\((--[\w-]+)\s*,\s*([^()]+)\)/g)) if (kind(d.trim())) (K[n] ||= new Set()).add(kind(d.trim()));
  const two = Object.entries(K).filter(([, s]) => s.size > 1); ok(Object.keys(K).length > 15 && !two.length, `the ${Object.keys(K).length} settings of the styles each have one kind of value`, two.map(([n, s]) => n + ' ' + [...s]).join(', '));
  ok(names.length > 3 && !own.length, `the ${names.length} classes of the page have no layout of their own (.sub is only display:block, like the page)`, own); }
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
