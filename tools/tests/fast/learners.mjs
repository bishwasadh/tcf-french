// How others did it: every person opens, every tip leads to a page that exists, every story has its link and its facts, and the page can be found.   node tools/tests/fast/learners.mjs
import { boot, state } from './kit.mjs';
let bad = 0; const ok = (c, m, x = '') => { if (!c) { bad++; console.log('BAD', m, x); } else console.log('ok ', m); };
const p = await boot({ st: state(0) }), $ = s => p.W.document.querySelector(s), $$ = s => [...p.W.document.querySelectorAll(s)];
for (const h of ['#/practice', '#/road']) { await p.go(h); ok($('#view a[href="#/learners"]'), 'a line on ' + h); }
await p.go('#/search'); { const f = $('#view input'); f.value = 'success'; f.dispatchEvent(new p.W.Event('input', { bubbles: true })); await p.wait(400); ok($('a[href="#/learners"]'), 'the search finds it'); }
await p.go('#/learners'); const all = $$('#view .rows a').map(a => a.getAttribute('href')), tips6 = all.slice(0, 6), people = all.slice(6), to = new Set();
ok(all.every(h => h.startsWith('#/learners/')), 'every line opens a page of its own, none jumps away', all.join(' '));
const back = async () => { p.click('#backBtn'); await p.wait(30); return p.W.location.hash; };
for (const h of tips6) {
  await p.go('#/learners'); await p.go(h); const b = $('#view .btn.primary'), go = b?.getAttribute('href');
  ok($$('#view .rows a').length === 3 && b?.textContent.length > 8 && go !== '#/today', h + ': who did it, and a button', go);
  for (const g of $$('#view .btn').map(x => x.getAttribute('href'))) { to.add(g); await p.go(h); await p.go(g); const at = await back(); ok(at === h, 'Back from ' + g + ' returns to the tip', at); }
  const at = await back(); ok(at === '#/learners', 'and Back again to the list', at);
}
await p.go('#/learners/daily'); await p.go('#/learners/listen'); { const at = await back(); ok(at === '#/learners', 'from the next tip Back goes to the list, never in a circle', at); }
await p.go('#/learners');
ok(people.length === 10 && new Set(people).size === 10, 'ten people on the list', people.length); ok($$('#view .off,#view [disabled]').length === 0, 'nothing is locked');
for (const h of people) { await p.go(h); const tips = $$('.ltips li'), out = $('#view a[target=_blank]');
  ok(tips.length === 4 && tips.every(l => l.querySelector('b').textContent && l.querySelector('span').textContent) && /^https:/.test(out?.href || '') && $$('.lfacts dd').every(d => d.textContent.length > 2), h + ': four tips, two facts, the link');
  tips.forEach(l => to.add(l.querySelector('a').getAttribute('href'))); }
const home = (await p.go('#/today'), p.text()); for (const h of to) { await p.go(h); ok(p.text().length > 40 && (h === '#/today' || p.text() !== home), 'opens ' + h); }
ok(!p.errs?.length, 'no errors', String(p.errs)); console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
