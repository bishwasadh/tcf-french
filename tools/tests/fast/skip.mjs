// "Skip" in the lessons: every question can be passed. It is not marked, does not come back and is no mistake; the last page and a lesson left halfway know how many.
import { boot, lessons, ROOT } from './kit.mjs';
import fs from 'node:fs';
const M = JSON.parse(fs.readFileSync(ROOT + '/data/v2/middle.json')).lessons; let bad = 0; const ok = (x, what, more = '') => { if (!x) bad++; console.log(x ? 'ok ' : 'BAD', what, x ? '' : more); };
const asked = $ => $('.tiles') || $('#ty') || $('.choices');
const kind = $ => ($('[data-g]') ? 'guess' : $('.tiles') ? 'tiles' : $('#ty') ? 'type' : 'choice');
function wrong({ $, $$ }) {
  if ($('#dk')) return $('#dk').click();
  if (!$('.tiles')) return $$('.choice').at(-1).click();
  for (let b; (b = $$('[data-t]').filter(x => !x.disabled).at(-1));) b.click();
  $('#ck').click();
}
// Goes to the end of a lesson. pass: every question is skipped, else every one gets an answer. stopAt: leave the lesson at this question.
async function walk(p, url, pass, stopAt = Infinity) {
  const { $ } = p, seen = { q: 0, faults: [], kinds: new Set() }; await p.go(url);
  for (let g = 0; g < 900 && !$('.fin'); g++) {
    if ($('#next')) { $('#next').click(); continue; }
    if ($('#sk')) { $('#sk').click(); continue; }
    if (asked($)) {
      if (seen.q === stopAt) return seen;
      seen.q++; seen.kinds.add(kind($)); const s = $('#skq'); if (!s) seen.faults.push('no Skip');
      if (pass && s) { s.click(); if ($('.fbar')) seen.faults.push('a mark after Skip'); continue; }
      wrong(p); if ($('#skq') && !$('#skq').hidden) seen.faults.push('Skip after the answer'); continue;
    }
    ($('#nx') || $('#play'))?.click();
  }
  return seen;
}
const passed = p => parseInt((p.text('.fin').match(/(\d+)\s*skipped/) || [])[1] || 0);
{ // 1. Every lesson, every question passed
  const p = await boot({ st: { v: 1 } }), all = new Set();
  for (const u of [...lessons().map(l => '#/zero/' + l.id), ...M.map(l => '#/middle/' + l.id)]) {
    const r = await walk(p, u, true); r.kinds.forEach(k => all.add(k));
    if (r.faults.length || !p.$('.fin') || !r.q || !passed(p)) ok(false, u, `${r.faults.slice(0, 2)} ${r.q} questions, ${passed(p)} skipped: ${p.text().slice(0, 120)}`);
  }
  const s = p.store(); ok(all.size === 4, `all kinds of questions can be passed: ${[...all].join(', ')}`); ok(!Object.keys(s.missed || {}).length, 'nothing passed is a mistake', JSON.stringify(s.missed).slice(0, 200));
  ok(Object.values(s.zero).every(z => z.right === 0 && z.of > 0), 'and nothing passed counts as right'); ok(!p.errs.length, 'no errors', p.errs[0]); p.close();
}
{ // 2. Left halfway
  const p = await boot({ st: { v: 1 } }), u = '#/zero/' + lessons()[20].id; await walk(p, u, true, 5); const kept = JSON.parse(p.W.localStorage.getItem('tcf-french-place'))?.skipped;
  ok(kept > 0, 'a lesson left halfway remembers how many', String(kept)); await p.go('#/today'); await walk(p, u, false); ok(passed(p) === kept, 'and the last page says the same number', `${passed(p)} and ${kept}`); p.close();
}
{ // 3. Nothing passed
  const p = await boot({ st: { v: 1 } }); await walk(p, '#/zero/' + lessons()[20].id, false); ok(p.$('.fin') && !passed(p), 'nothing passed: the last page does not speak of it'); p.close();
}
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(0);
