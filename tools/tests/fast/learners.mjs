// How others did it: every person opens, every tip leads to a page that exists, every story has its link and its facts, and the page can be found.   node tools/tests/fast/learners.mjs
import { boot, state } from './kit.mjs';
let bad = 0; const ok = (c, m, x = '') => { if (!c) { bad++; console.log('BAD', m, x); } else console.log('ok ', m); };
const p = await boot({ st: state(0) }), $ = s => p.W.document.querySelector(s), $$ = s => [...p.W.document.querySelectorAll(s)];
for (const h of ['#/practice', '#/road']) { await p.go(h); ok($('#view a[href="#/learners"]'), 'a line on ' + h); }
await p.go('#/search'); { const f = $('#view input'); f.value = 'success'; f.dispatchEvent(new p.W.Event('input', { bubbles: true })); await p.wait(400); ok($('a[href="#/learners"]'), 'the search finds it'); }
await p.go('#/learners'); const people = $$('#view a[href^="#/learners/"]').map(a => a.getAttribute('href')), to = new Set($$('#view .rows a').map(a => a.getAttribute('href')).filter(h => !people.includes(h)));
ok(people.length === 10 && new Set(people).size === 10, 'ten people on the list', people.length); ok($$('#view .off,#view [disabled]').length === 0, 'nothing is locked');
for (const h of people) { await p.go(h); const tips = $$('.ltips li'), out = $('#view a[target=_blank]');
  ok(tips.length === 4 && tips.every(l => l.querySelector('b').textContent && l.querySelector('span').textContent) && /^https:/.test(out?.href || '') && $$('.lfacts dd').every(d => d.textContent.length > 2), h + ': four tips, two facts, the link');
  tips.forEach(l => to.add(l.querySelector('a').getAttribute('href'))); }
const home = (await p.go('#/today'), p.text()); for (const h of to) { await p.go(h); ok(p.text().length > 40 && (h === '#/today' || p.text() !== home), 'opens ' + h); }
ok(!p.errs?.length, 'no errors', String(p.errs)); console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
