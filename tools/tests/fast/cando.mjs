// What NCLC 5 means: both levels, every line with a sentence and a page that opens, ticks that stay and can be taken back, and the ways there.
import { boot, state } from './kit.mjs';
let bad = 0; const ok = (x, what, more = '') => { if (!x) bad++; console.log(x ? 'ok ' : 'BAD', what, x ? '' : more); }, flat = s => String(s ?? '').replace(/[\s\u00a0]+/g, ' ').trim();
let p = await boot({ st: state(5) }); const { $, $$ } = p, links = new Set(), seen = new Set();
for (const lvl of [5, 7]) {
  await p.go('#/cando/' + lvl); const L = $$('.cando li'); ok(L.length === 16 && $$('.cando').length === 4 && L.every(l => l.querySelector('[lang=fr]').textContent.length > 10 && l.querySelector('.sub').textContent.length > 10), `level ${lvl}: four skills, 16 lines, each with a sentence and its English`, L.length);
  L.forEach(l => { links.add(l.querySelector('a').getAttribute('href')); seen.add(l.querySelector('.cdtick').textContent); }); ok($('.tabs2 .on').textContent === 'NCLC ' + lvl && new RegExp(lvl === 5 ? '369 of 699.*6 of 20.*375 of 699.*6 of 20' : '458 of 699.*10 of 20.*453 of 699.*10 of 20').test(flat(p.text())), `level ${lvl}: the numbers of the TCF Canada`, flat(p.text()).slice(0, 300));
}
ok(seen.size === 32, 'no line stands twice');
await p.go('#/cando/5'); const T = () => $$('.cdtick'); T()[0].click(); T()[4].click(); T()[4].click(); T()[9].click(); ok(/2 of 16 already/.test($('#cdn').textContent) && T()[0].getAttribute('aria-checked') === 'true' && T()[4].getAttribute('aria-checked') === 'false', 'ticks go on and off', $('#cdn').textContent);
await p.go('#/today'); await p.go('#/cando'); ok(/2 of 16 already/.test($('#cdn').textContent) && $('.tabs2 .on').textContent === 'NCLC 5' && p.store().zero['cd-l51'].on === true && p.store().zero['cd-s51'].on === false, 'and they stay', $('#cdn').textContent);
await p.go('#/cando/7'); ok(/Tick what/.test($('#cdn').textContent), 'level 7 has its own'); T().forEach(b => b.click()); ok(/You ticked all 16/.test($('#cdn').textContent) && !/ready for the real/.test(p.text()) && !$('#cdmock').hidden && $('#cdmock').getAttribute('href') === '#/mock', 'all ticked: it leads to a mock test and promises nothing');
const home = async () => { await p.go('#/today'); return p.text('#title') + p.text().slice(0, 80); }, H = await home(); for (const h of links) { await home(); await p.go(h); await p.wait(10); ok(p.W.location.hash === h && p.text('#title') + p.text().slice(0, 80) !== H && p.text().length > 60, h + ' opens', p.text().slice(0, 80)); }
for (const h of ['#/exam', '#/progress']) { await p.go(h); ok($('a[href="#/cando"]'), 'a line on ' + h); }
await p.go('#/search'); { const f = $('#view input'); f.value = 'nclc'; f.dispatchEvent(new p.W.Event('input', { bubbles: true })); await p.wait(400); ok($('a[href="#/cando"]'), 'the search finds it', p.text().slice(0, 200)); }
ok(!p.errs.length, 'no errors', p.errs[0]); console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
