// Walks every lesson of the beginner course and the everyday lessons to the end, first with a wrong answer.
import { boot, lessons, ROOT } from './kit.mjs';
import fs from 'node:fs';
const Z = lessons(), M = JSON.parse(fs.readFileSync(ROOT + '/data/v2/middle.json')).lessons;
export async function walk(p, l, base = '#/zero/') {
  await p.go(base + l.id); if (p.$('#again')) p.$('#again').click();
  let wrong = true, order = ''; const bad = [], st = {}; const { $, $$, W } = p; const n = k => { st[k] = (st[k] || 0) + 1; };
  for (let g = 0; g < 3000; g++) {
    if ($('.bigicon')) break;
    const nx = $('#next'); if (nx) { nx.click(); continue; }
    if ($('[data-g]')) { n('guess'); order += 'G'; $$('[data-g]')[0].click(); if (!$('.fbar') || !$('.choice.right')) bad.push('guess stuck'); continue; }
    if ($('.onetip')) { n('tip'); order += 'P'; $('#nx').click(); continue; }
    if ($('#sk')) { n('try'); order += 'T'; (st.try > 1 ? $('#sk') : $('#nx')).click(); continue; }
    if ($('.learncard')) { n('learn'); order += $('.usetoday') ? 'S' : 'L'; if (!$('.pron')?.textContent.trim()) bad.push('no sound line: ' + $('.zword,.zletter')?.textContent); $('#nx').click(); continue; }
    if ($('#ty')) { n('type'); order += 'Q'; const h = W.__said.at(-1)?.[1] || ''; $('#ty').value = wrong ? 'zzz' : h; wrong = false; $('#ck').click(); if (!$('.fbar')) bad.push('type stuck'); continue; }
    if ($('.tiles')) { n('tiles'); order += 'Q'; while ($$('[data-t]').some(b => !b.disabled)) $$('[data-t]').find(b => !b.disabled).click(); $('#ck').click(); if (!$('.fbar')) bad.push('tiles stuck'); continue; }
    const ch = $$('.choice:not(:disabled)');
    if (ch.length) { n('q'); order += 'Q'; const q = $('.zq')?.textContent; if (new Set(ch.map(c => c.textContent)).size !== ch.length) bad.push('same choices: ' + q); ch[0].click(); if (!$('.choice.right') && !$('.fbar')) bad.push('no right answer: ' + q); continue; }
    if ($('#nx')) { n('other'); order += 'o'; $('#nx').click(); continue; }
    if ($('#play')) { $('#play').click(); await p.wait(20); order += 'p'; continue; }
    bad.push('stuck: ' + p.text().slice(0, 160)); break;
  }
  if (!$('.bigicon')) bad.push('never ended');
  return { st, order, bad };
}
if (process.argv[1].endsWith('lessons.mjs')) {
  const p = await boot({ st: { v: 1, settings: { teacher: 'device', rate: .9, newPerDay: 10, theme: 'auto' } } }); const tot = {}; let fails = 0;
  for (const l of Z) {
    const r = await walk(p, l); if (r.bad.length) { fails++; console.log(l.id, r.bad.slice(0, 3)); }
    if (['n01', 'z02', 'z01', 'z13'].includes(l.id)) console.log(l.id, r.order);
    for (const k in r.st) tot[k] = (tot[k] || 0) + r.st[k];
  }
  for (const l of M) { const r = await walk(p, l, '#/middle/'); if (r.bad.length) { fails++; console.log(l.id, r.bad.slice(0, 3)); } }
  console.log(JSON.stringify(tot), 'saved', Object.keys(p.store().zero).length, 'of', Z.length + M.length, p.errs.slice(0, 3));
  console.log(fails || p.errs.length ? 'BAD' : 'PASS'); process.exit(0);
}
