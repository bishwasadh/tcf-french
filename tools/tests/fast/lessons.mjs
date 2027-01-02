// node lessons.mjs [1/3] walks a third of them, so three can run side by side.
// Walks every lesson of the beginner course and the everyday lessons to the end, first with a wrong answer.
import { boot, lessons, ROOT } from './kit.mjs';
import fs from 'node:fs';
const Z = lessons(), M = JSON.parse(fs.readFileSync(ROOT + '/data/v2/middle.json')).lessons;
export async function walk(p, l, base = '#/zero/') {
  await p.go(base + l.id); if (p.$('#again')) p.$('#again').click();
  let wrong = true, order = ''; const bad = [], st = {}, met = new Set(), known = {}; const { $, $$, W } = p; const n = k => { st[k] = (st[k] || 0) + 1; };
  for (let g = 0; g < 3000; g++) {
    if ($('.fin')) break;
    const nx = $('#next'); if (nx) { nx.click(); continue; }
    if ($('[data-g]')) { n('guess'); order += 'G'; if (!$('.guess .gface :is(svg,img.art)') || $('.guess .says')) bad.push('guess without its face'); $$('[data-g]')[0].click(); if (!$('.fbar') || !$('.choice.right')) bad.push('guess stuck'); const w = ($('.fbar .fbit b')?.textContent || '').replace(/\s+/g, ' '); if (!met.has(w)) bad.push('asked before it was taught: ' + w); continue; }
    if ($('.onetip')) { n('tip'); order += 'P'; for (const b of $$('[data-tw]')) { n('heard'); const k = W.__said.length + W.__p.length; b.click(); await p.wait(3); if (!b.querySelector('.pron')?.textContent.trim() || W.__said.length + W.__p.length === k) bad.push('a word of a tip without its sound: ' + b.textContent); } if ($('[data-tw]') && !$('[data-pace]')) bad.push('a tip with sound needs the slider'); $('#nx').click(); continue; }
    if ($('#sk')) { n('try'); order += 'T'; (st.try > 1 ? $('#sk') : $('#nx')).click(); continue; }
    if ($('.learncard')) { n('learn'); const w = $('.zword') ? $('.zword').textContent : $('.zletter').firstChild.textContent; met.add(w.trim().replace(/\s+/g, ' ')); order += $('.usetoday') ? 'S' : 'L'; if (!$('.pron')?.textContent.trim()) bad.push('no sound line: ' + $('.zword,.zletter')?.textContent); $('#nx').click(); continue; }
    if ($('#ty')) { n('type'); order += 'Q'; const h = W.__said.at(-1)?.[1] || ''; $('#ty').value = wrong ? 'zzz' : h; wrong = false; $('#ck').click(); if (!$('.fbar')) bad.push('type stuck'); continue; }
    if ($('.tiles')) { n('tiles'); order += 'Q'; const tq = $('.zq').dataset.q || $('.zq').textContent, want = (known[tq] || '').split(' '); while ($$('[data-t]').some(b => !b.disabled)) { const free = $$('[data-t]').filter(b => !b.disabled); (free.find(b => b.textContent === want[0]) || free[0]).click(); want.shift(); } $('#ck').click(); if (!$('.fbar')) bad.push('tiles stuck'); const m = ($('.fbar .msg')?.textContent || '').match(/^The answer is: (.*)$/); if (m) known[tq] = m[1]; continue; }
    const ch = $$('.choice:not(:disabled)');
    if (ch.length) { n('q'); order += 'Q'; const q = $('.zq')?.dataset.q || $('.zq')?.textContent; if (new Set(ch.map(c => c.textContent)).size !== ch.length) bad.push('same choices: ' + q); ch[0].click(); if (!$('.choice.right') && !$('.fbar')) bad.push('no right answer: ' + q); continue; }
    if ($('#nx')) { n('other'); order += 'o'; $('#nx').click(); continue; }
    if ($('#play')) { $('#play').click(); await p.wait(20); order += 'p'; continue; }
    bad.push('stuck: ' + p.text().slice(0, 160)); break;
  }
  if (!$('.fin')) bad.push('never ended'); else if (!$('.finring') || !$('.ends a')) bad.push('no way on from the last page');
  return { st, order, bad };
}
if (process.argv[1].endsWith('lessons.mjs')) {
  { const V = JSON.parse(fs.readFileSync(ROOT + '/data/v2/voices.json')), no = [...Z, ...M].flatMap(l => Object.entries(l.hear || {}).flatMap(([i, L]) => L.filter(([f]) => !V.w.files[f] || !V.m.files[f] || !l.intro[i]).map(([f]) => l.id + ' ' + f))); if (no.length) { console.log('BAD words of the tips without a clip of both voices', no); process.exit(1); } }
  const p = await boot({ st: { v: 1, settings: { teacher: 'device', rate: .9, newPerDay: 10, theme: 'auto' } } }); const tot = {}; let fails = 0; const [a, b] = (process.argv[2] || '1/1').split('/').map(Number), mine = (_, i) => i % b === a - 1; let done = 0;
  for (const l of Z.filter(mine)) { done++;
    const r = await walk(p, l); if (r.bad.length) { fails++; console.log(l.id, r.bad.slice(0, 3)); }
    if (['n01', 'z02', 'z01', 'z13'].includes(l.id)) console.log(l.id, r.order);
    if (!(l === Z[0] ? /^P+L/ : /^LP+L/).test(r.order)) { fails++; console.log(l.id, 'opens wrong', r.order.slice(0, 9)); }
    for (const k in r.st) tot[k] = (tot[k] || 0) + r.st[k];
  }
  for (const l of M.filter(mine)) { done++; const r = await walk(p, l, '#/middle/'); if (r.bad.length) { fails++; console.log(l.id, r.bad.slice(0, 3)); } }
  console.log(JSON.stringify(tot), 'saved', Object.keys(p.store().zero).length, 'of', done, p.errs.slice(0, 3));
  console.log(fails || p.errs.length ? 'BAD' : 'PASS'); process.exit(fails || p.errs.length ? 1 : 0);
}
