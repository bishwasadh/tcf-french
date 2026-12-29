// Back returns to the page you came from, in the whole app (owner, 2026-12-29), keeps the words of the search, and never goes in a circle.   node tools/tests/fast/backway.mjs
import { boot, state } from './kit.mjs';
let bad = 0, n = 0; const ok = (c, m, x = '') => { n++; if (!c) { bad++; console.log('BAD', m, x); } };
const local = { 'tcf-french-hello': '1' }, p = await boot({ st: state(20), local }), $ = s => p.W.document.querySelector(s), $$ = s => [...p.W.document.querySelectorAll(s)];
const back = async () => { p.click('#backBtn'); await p.wait(30); return p.W.location.hash; };
const way = async (steps, want) => { for (const h of steps) await p.go(h); for (const w of want) { const at = await back(); ok(at === w, steps.join(' > ') + ' : Back', `${at}, not ${w}`); } };
// Search, with its words, then a page of every kind
await p.go('#/today'); await p.go('#/search'); { const f = $('#sq'); f.value = 'listen'; f.dispatchEvent(new p.W.Event('input', { bubbles: true })); await p.wait(400); }
const found = [...new Set($$('#sr a[href]').map(a => a.getAttribute('href')))]; ok(found.length > 3, 'the search finds pages', found.length);
for (const h of found) { await p.go(h); if ($('#backBtn').hidden) { await p.go('#/search'); continue; } const at = await back(); ok(at === '#/search' && $('#sq')?.value === 'listen', 'search > ' + h + ' : Back is the search with its words', at + ' ' + $('#sq')?.value); }
ok(await back() === '#/today', 'and Back from the search is home');
await way(['#/today', '#/search', '#/learners', '#/learners/listen', '#/ear'], ['#/learners/listen', '#/learners', '#/search', '#/today']);
await way(['#/practice', '#/learners', '#/learners/daily', '#/zero/z05'], ['#/learners/daily', '#/learners', '#/practice']);
await way(['#/practice', '#/learners', '#/learners/daily', '#/learners/naomi'], ['#/learners/daily', '#/learners']);
await way(['#/practice', '#/learners', '#/learners/naomi', '#/learners/wesley', '#/learners/carina'], ['#/learners', '#/practice']);
await way(['#/practice', '#/charts', '#/charts/numbers', '#/charts/days', '#/charts/articles'], ['#/charts', '#/practice']);
await way(['#/tests', '#/exam', '#/cando', '#/cando/7', '#/cando/5'], ['#/exam', '#/tests']);
await way(['#/tests', '#/writing', '#/write'], ['#/writing', '#/tests']);
await way(['#/today', '#/zero', '#/zero/z03', '#/zero/z04'], ['#/zero', '#/today']);
await way(['#/today', '#/zero/z05', '#/search', '#/word/bonjour'], ['#/search', '#/zero/z05']);
await way(['#/today', '#/search', '#/word/bonjour', '#/word/eau'], ['#/word/bonjour', '#/search', '#/today']);
await way(['#/progress', '#/cando'], ['#/progress']);
p.close();
// Opened right on a page: the list it belongs to. And from every page, Back again and again ends on a main page.
{ const q = await boot({ st: state(20), local, hash: '#/learners/naomi' }); q.click('#backBtn'); await q.wait(30); ok(q.W.location.hash === '#/learners', 'opened on a person: Back is the list', q.W.location.hash); q.click('#backBtn'); await q.wait(30); ok(q.W.location.hash === '#/practice', 'then the Library', q.W.location.hash);
  const all = ['#/learners', '#/charts/verbs', '#/ear', '#/verbs', '#/word/eau', '#/mock', '#/road', '#/search', '#/theme', '#/grammar', '#/dictionary', '#/exam', '#/repeat', '#/real', '#/sets', '#/zero/z09', '#/charts'];
  for (const h of all) await q.go(h); let k = 0; for (; k < 40 && !q.$('#backBtn').hidden; k++) { q.click('#backBtn'); await q.wait(25); } ok(k < 25 && q.$('#backBtn').hidden, 'after many pages Back ends on a main page', k + ' ' + q.W.location.hash); ok(!q.errs.length, 'no errors', String(q.errs)); q.close(); }
console.log(`${n} checks: ${bad ? bad + ' BAD' : 'PASS'}`); process.exit(bad ? 1 : 0);
