// The screens with somebody to talk to (js/host.js): speaking, talks, scenes, Ask out loud. Then the placement test, the mistake notebook, the dictionary, the word list and the length line under a text.
import { boot, state, ROOT } from './kit.mjs';
import fs from 'node:fs';
let bad = 0;
const ok = (x, what, more = '') => { if (!x) bad++; console.log(x ? 'ok ' : 'BAD', what, x ? '' : more); };
const flat = s => String(s ?? '').replace(/\s+/g, ' ').trim();
const J = f => JSON.parse(fs.readFileSync(ROOT + '/' + f));
const st = state(41);
let p = await boot({ st });
const { $, $$ } = p;

// 1. Speaking: the question or phrase stands in the bubble, whole, and the buttons work
for (const [h, face] of [['#/questions', 1], ['#/speaking', 1], ['#/repeat', 1], ['#/record', 1]]) {
  await p.go(h);
  ok($('.host .pface :is(svg,img.art,canvas)') && flat($('.says .zword').textContent).length > 3, h + ' somebody says it');
  if ($('#hear')) { const n = p.W.__said.length + p.W.__p.length; p.click('#hear'); await p.wait(30); ok(p.W.__said.length + p.W.__p.length > n, h + ' it can be heard'); }
}
await p.go('#/speaking'); const first = flat($('.says .zword').textContent); p.click('#ok'); await p.wait(10);
ok(flat($('.says .zword').textContent) !== first, 'Got it brings the next phrase'); ok($$('.host').length === 1 && p.text().includes('Introduce yourself'), 'the task is explained under it');
await p.go('#/questions'); p.click('#tm'); await p.wait(20); ok($('#tl').classList.contains('run') && /Stop/.test($('#tm').textContent), 'the line runs with the timer'); p.click('#tm'); ok(!$('#tl').classList.contains('run'), 'and stops with it');

// 2. All talks from the first line to the end, with the ready questions
for (const t of J('data/v2/talks.json').talks) {
  await p.go('#/talk/' + t.id); const b = [];
  if (!$('.wpic :is(svg,img.art)') || $$('.finds li').length !== 6) b.push('start page');
  p.click('#go'); await p.until('#f', 3000, 'the talk');
  if (flat($('.chat .bub b').textContent) !== flat(t.open[0]) || $$('.ava').length !== 1) b.push('first line');
  for (let k = 0; k < 6; k++) { if (!$('#uq')) p.click('#hp'); p.click('#uq'); await p.wait(3); }
  const faces = $$('.chat .bub:not(.me)'), last = faces.filter(x => !x.nextElementSibling?.matches('.bub:not(.me)'));
  if (last.some(x => !x.querySelector('.ava')) || $$('.ava').length !== last.length) b.push('faces');
  if ($$('.finds .got').length !== 6) b.push('got ' + $$('.finds .got').length);
  await p.until('#skip,#fin', 6000, 'their question'); for (let i = 0; i < 4 && $('#skip'); i++) { p.click('#skip'); await p.wait(5); }
  await p.until('#fin', 4000, 'the end'); p.click('#fin'); if (!$('.fin')) b.push('last page');
  ok(!b.length, 'talk ' + t.id, b.join(', '));
}

// 3. Scenes: the talk, and every line of the role play
const S = J('data/v2/scenes.json').scenes; let lines = 0, wrong = [];
for (const s of S) {
  await p.go('#/scene/' + s.id); if ($$('.bub').length !== s.lines.length || !$('.ava')) wrong.push(s.id + ' talk');
  p.click('#nx'); for (const q of s.quiz) { $$('[data-c]').find(x => flat(x.textContent) === flat(q.ch[0])).click(); p.click('#nx'); }
  for (const l of s.lines) { lines++; if (flat($('.says .zword, .zword.said')?.textContent || '') !== flat(l.fr) || !!$('.host.mine, .said.mine') !== (l.who === 'S')) wrong.push(s.id + ' ' + l.fr); p.click('#nx'); }
  if (!$('.fin')) wrong.push(s.id + ' end');
}
ok(!wrong.length, `${S.length} scenes, ${lines} lines played`, wrong.slice(0, 4));

// 4. The placement test from the first question to the level
await p.go('#/placement'); p.click('#go');
for (let i = 0; i < 40 && !$('#fin'); i++) { if ($('#play') && !$('[data-ch]')) { p.click('#play'); await p.until('[data-ch]', 4000, 'the question after the recording'); } p.click('[data-ch]'); p.click('#nx'); }
ok($('#fin'), 'placement: all questions, then writing and speaking'); p.click('#fin'); await p.wait(10); ok(p.store().placement?.listening != null, 'placement saved');
ok(!p.errs.length, 'no errors', p.errs.slice(0, 2)); p.close();

// 5. The mistake notebook, empty and full
p = await boot({ st }); await p.go('#/mistakes'); ok(p.$('.unitcover :is(svg,img.art)') && !p.$('a[href="#/fix/all/all"]'), 'no mistakes: nothing to practise'); p.close();
const M = Object.fromEntries(J('data/listening-1.json').items.slice(0, 4).map((x, i) => [x.id, { itemId: x.id, skill: 'listening', type: x.type || 'detail', date: '2026-12-20', fixed: i === 3 }]));
p = await boot({ st: { ...st, mistakes: M } }); await p.go('#/mistakes');
ok(/3\s*to fix/.test(p.text()) && /1\s*fixed/.test(p.text()) && p.$$('.rows a[href^="#/fix/listening/"]').length >= 1, 'mistakes: what to fix and what is fixed', p.text()); p.$('.startbtn').click(); await p.wait(30); ok(p.$('.choices'), 'the biggest group opens');

// 6. The dictionary has nine pictured words, and each one opens
await p.go('#/dictionary'); await p.until('.wgrid a', 6000, 'the words of the day'); const L = p.$$('.wgrid a').map(a => a.getAttribute('href'));
ok(L.length === 9 && new Set(L).size === 9 && p.$$('.wgrid :is(svg,img.art)').length === 9, 'nine different words with a picture', L.join(' ')); let open = 0;
for (const h of L) { await p.go(h); await p.wait(15); if (p.text().includes(decodeURIComponent(h.split('/').pop()))) open++; } ok(open === 9, 'each opens its word', open);
await p.go('#/wordlist/zero'); await p.wait(60); ok(p.$$('.book .wt :is(svg,img.art)').length > 60, 'the word list draws its pictures', p.$$('.book .wt :is(svg,img.art)').length);

// 7. The line under a text: grows, turns green at the right length, warns after it
await p.go('#/writing/t1'); const ta = p.$('#txt'), type = n => { ta.value = 'mot '.repeat(n); ta.dispatchEvent(new p.W.Event('input')); return p.$('.wline').className; };
ok(!/good|over/.test(type(20)) && /good/.test(type(80)) && /over/.test(type(150)), 'the length line'); ok(+p.$('.wline').style.getPropertyValue('--p') === 1, 'it never leaves its place');
for (const t of J('data/writing.json').tasks) { await p.go('#/writing/' + t.id); if (!p.$('.taskhead .thumb :is(svg,img.art)')) { ok(false, 'picture for ' + t.id); } }
ok(!p.errs.length, 'no errors', p.errs.slice(0, 2)); p.close();
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
