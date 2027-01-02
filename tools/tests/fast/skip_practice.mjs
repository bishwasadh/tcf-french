// "Skip" on the practice pages: one page of every kind, every question passed. Done before with a good result, that result stays, and no word counts as learned. Nothing is marked, nothing becomes a mistake, and the last page says how many were passed. The mock test has no such button.
import { boot } from './kit.mjs';
let bad = 0; const ok = (x, what, more = '') => { if (!x) bad++; console.log(x ? 'ok ' : 'BAD', what, x ? '' : more); };
const wait = ms => new Promise(r => setTimeout(r, ms));
const asked = $ => $('.choices:not([hidden]) .choice:not(:disabled)') || $('.pairbtn[data-c]') || $('.tiles') || $('.tapline') || $('#ans') || $('#ty');
const GO = ['#next', '#nx', '#sh', '#yes', '#go', '#sk'];      // what goes on when nothing is asked
// [list, start of the address, does it go on with things to say or write after its questions?, end of the address]
const PAGES = [['#/zero', '#/zero/z0'], ['#/middle', '#/middle/'], ['#/grammar', '#/lesson/'], ['#/repair', '#/repair/'], ['#/join', '#/join/'], ['#/reads', '#/reads/'], ['#/firstear', '#/firstear/'], ['#/examfr', '#/examfr/'], ['#/almost', '#/almost/'], ['#/build', '#/build/'], ['#/ladder', '#/ladder/'], ['#/ask', '#/ask/'], ['#/recordings', '#/recordings/'], ['#/long', '#/long/'], ['#/story', '#/story/'], ['#/scene', '#/scene/'], ['#/pairs', '#/pairs/'], ['#/sets', '#/sets/'],
  '#/repair/mix', '#/join/mix', '#/answer', '#/dictation', ...['change', 'mix', 'gender', 'verbs', 'numbers', 'sounds', 'linking'].map(k => '#/drill/' + k), ['#/theme', '#/theme/', true], ['#/opinion', '#/opinion/', true], ['#/about', '#/about/', true], ['#/write', '#/write/', true], ['#/verbs', '#/verb/', false, '/go']];
for (const P of PAGES) {
  const p = await boot({ st: { v: 1 } }), { $, $$ } = p; let url = P, more = false;
  if (Array.isArray(P)) {
    await p.go(P[0]); more = P[2]; url = $$('#view a').map(a => a.getAttribute('href')).find(h => h?.startsWith(P[1]) && !/mix|help|debate|all$|exam$/.test(h));
    if (!url) { ok(false, P[0], 'no page in the list: ' + p.text().slice(0, 100)); p.close(); continue; }
    if (P[3]) url += (url.split('/').length < 4 ? '/present' : '') + P[3];
  }
  const play = async (p, faults) => {
  const { $ } = p; await p.go(url); let q = 0, idle = 0;
  for (let g = 0; g < 250 && !$('.fin') && idle < 12; g++) {
    const s = $('#skq');
    if (s) { q++; s.click(); if ($('.fbar')) faults.push('a mark after Skip'); await wait(5); continue; }
    if (more && q) break;
    if (asked($)) { faults.push('no Skip: ' + p.text().slice(0, 80)); break; }
    const b = GO.map(x => $(x)).find(x => x && !x.disabled); if (b) b.click(); else idle++; await wait(20);
  }
  return q; };
  const faults = [], q = await play(p, faults);
  const s = p.store() || {}, n = parseInt((p.text('.fin') || '').match(/(\d+)\s*skipped/)?.[1] || 0), wrong = JSON.stringify([s.missed || {}, s.mistakes || {}, s.drills?.wrong || {}]);
  if (!q) faults.push('no question seen'); if (!more && !$('.fin')) faults.push('no last page: ' + p.text().slice(0, 120)); if (!more && !n) faults.push('the last page does not say how many');
  if (wrong !== '[{},{},{}]') faults.push('became a mistake: ' + wrong.slice(0, 120)); if (p.errs.length) faults.push(String(p.errs[0]));
  // The same once more, with a good result from before in every place where this page has written one
  if (!more) {
    const old = { date: '2026-12-20', right: 9, of: 10, r: 9, sec: 77, n: 1, at: 1 }, st = { v: 1 }, places = []; if (Object.keys(s.cards || {}).length) faults.push('a skipped word counts as learned');
    for (const box of ['zero', 'build', 'scenes', 'grammar', 'rounds']) for (const [id, x] of Object.entries(s[box] || {})) { (st[box] ||= {})[id] = { ...x, ...old }; places.push([box, id]); }
    const p2 = await boot({ st }); await play(p2, faults); const s2 = p2.store(), last = Object.values(s2.rounds || {}).sort((a, b) => b.at - a.at)[0];
    for (const [box, id] of places) { const x = box === 'rounds' ? last : s2[box][id]; if ((x.right ?? x.r) !== 9 && x.r !== 9 || x.of !== 10 || x.date === old.date) faults.push(`the old result is gone: ${box} ${id} ${JSON.stringify(x)}`); }
    if (!places.length && !/drill|answer|dictation/.test(url)) faults.push('nothing was written'); if (p2.errs.length) faults.push(String(p2.errs[0])); p2.close();
  }
  ok(!faults.length, `${url}: ${q} passed${more ? '' : `, ${n} on the last page`}`, faults.slice(0, 3).join(' | ')); p.close();
}
// Questions one by one: another one comes, and the first does not come back
for (const skill of ['listening', 'reading']) {
  const p = await boot({ st: { v: 1 } }), seen = new Set(); await p.go('#/' + skill);
  for (let k = 0; k < 12; k++) { seen.add(p.$$('.choice').map(x => x.textContent).join('|')); p.$('#skq')?.click(); await wait(5); }
  ok(seen.size === 12 && !Object.keys(p.store()?.done || {}).length, `${skill}: twelve passed, twelve different questions, none counted`, String(seen.size)); p.close();
}
const p = await boot({ st: { v: 1 } }); await p.go('#/mock'); ok(!p.$('#skq'), 'the mock test has no such button'); p.close();
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
