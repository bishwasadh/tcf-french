// "Change the sentence": all sentences of the three levels, look and say if it was right, Skip, what was hard comes back, the plan and the search.
import { boot, state, ROOT } from './kit.mjs';
import fs from 'node:fs';
let bad = 0; const ok = (x, what, more = '') => { if (!x) bad++; console.log(x ? 'ok ' : 'BAD', what, x ? '' : more); }, flat = s => String(s ?? '').replace(/[\s\u00a0\u202f]+/g, ' ').trim(), tight = s => flat(s).replace(/ (?=[?!:;.»])/g, '');
const S = JSON.parse(fs.readFileSync(ROOT + '/data/v2/change.json')).items; const has = (t, s) => tight(t).includes(tight(s));
let p = await boot({ st: state(41, { path: 'some' }) }); const { $, $$ } = p, seen = new Set();
const find = () => { const t = p.text(), T = flat($('h2.zq').textContent); return S.filter(x => has($('.says').textContent, x.fr)).flatMap(x => x.to.map(c => ({ x, c }))).filter(({ c }) => has(t, c[2]) && (!c[3] || T.includes(c[3]))); };
for (const lvl of ['A1', 'A2', 'B1']) { const all = S.filter(x => x.lvl === lvl).flatMap(x => x.to.map(c => x.id + c[0]));
  for (let r = 0; r < 60 && !all.every(k => seen.has(k)); r++) { await p.go('#/today'); await p.go('#/drill/change/' + lvl); if (!$(`[data-lvl="${lvl}"].on`)) ok(false, "level " + lvl);
    for (let n = 0; n < 10; n++) { const f = find(); if (f.length !== 1 || has(p.text(), f[0].c[1])) { ok(false, 'one task, and it does not show the answer', p.text()); break; } const { x, c } = f[0]; seen.add(x.id + c[0]); p.W.__said.length = 0; p.click('#show'); if (!has($('.mysay').textContent, c[1]) || !$('.mysay .pron')?.textContent.trim() || !$('a[href^="#/lesson/g"]') || !$('[data-pace]')) ok(false, x.id + ' ' + c[0] + ' shows the sentence, its sound, the rule and the speed', p.text()); p.click('#yes'); }
    if (!$('.fin') || !p.text().includes('All right')) { ok(false, 'the round ends', p.text()); break; } }
  ok(all.every(k => seen.has(k)), `${lvl}: all ${all.length} changes were asked`, all.filter(k => !seen.has(k)).join()); }
{ const d = p.store().drills.change; ok(d.n === d.ok && d.n % 10 === 0 && Object.values(p.store().days).some(x => x.blocks.change), 'counted, and done for the plan', JSON.stringify(d)); }
await p.go('#/today'); await p.go('#/drill/change/A1'); const miss = []; for (let n = 0; n < 10; n++) { const { x, c } = find()[0]; if (n < 3) { miss.push(`c:${x.id}:${c[0]}`); p.click('#show'); p.click('#no'); } else p.click('#skq'); }
ok(miss.every(k => p.store().drills.wrong[k] === 1) && /7/.test($('.fin').textContent) && /skipped/.test($('.fin').textContent), 'Not yet is kept, Skip changes nothing', p.text()); p.click('#again'); const next = []; for (let n = 0; n < 10; n++) { const { x, c } = find()[0]; next.push(`c:${x.id}:${c[0]}`); p.click('#show'); p.click('#yes'); } ok(miss.every(k => next.includes(k)) && !miss.some(k => p.store().drills.wrong[k]), 'what was hard comes back in the next round', [miss, next].join(' / '));
for (const h of ['#/drills', '#/grammar']) { await p.go(h); ok($('a[href="#/drill/change"]'), 'a line on ' + h); }
await p.go('#/search'); { const f = $('#view input'); f.value = 'change the sentence'; f.dispatchEvent(new p.W.Event('input', { bubbles: true })); await p.wait(400); ok($('a[href="#/drill/change"]'), 'the search finds it'); }
ok(!p.errs.length, 'no errors', p.errs[0]); p.close();
let plan = 0; for (let d = 0; d < 7; d++) { p = await boot({ st: state(41, { path: 'some', settings: { dayMin: 180 } }), days: d }); await p.go('#/today'); if (p.$('#view a[href="#/drill/change"]')) plan++; p.close(); } ok(plan === 2, 'in the plan on two days of the week', plan);
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
