// Give your opinion: all 30 questions on both sides, from the question to the saved talk, a draft that waits, three reasons, the exam round, the pages that lead there.
import { boot, state, ROOT } from './kit.mjs';
import fs from 'node:fs';
let bad = 0;
const ok = (x, what) => { if (!x) bad++; console.log(x ? 'ok ' : 'BAD', what); };
const flat = s => String(s ?? '').replace(/\s+/g, ' ').trim(), bare = s => s.toLowerCase().replace(/[^\p{L}]/gu, '');
const D = JSON.parse(fs.readFileSync(ROOT + '/data/v2/opinion.json')), T = D.topics, local = { 'tcf-french-hello': '1' };
const st = (n = 41) => state(n, { settings: { teacher: 'device', theme: 'auto', rate: .9 } });
const LINK = ["D'abord, ", 'En plus, ', 'Enfin, '], talk = (s, r) => [s.pos[0], ...r.flatMap((k, n) => [LINK[n] + s.r[k][0], s.r[k][2]]), s.but[0], s.end[0]];
const JOB = fr => (/^(D'abord|En plus|Enfin),/.test(fr) ? 'reason' : /^Par exemple/.test(fr) ? 'example' : /^(C'est vrai|Bien sûr)/.test(fr) ? 'side' : 'ends');
const SAYS = { reason: 'gives a reason', example: 'an example', side: 'other side', ends: 'ends the talk' };

// how: miss = one wrong answer and one sentence not known, three = all three reasons, other = the second and the third, else the first two
async function topic(p, t, k, how) {
  const { $, $$ } = p, click = s => p.click(s), b = [], s = t.sides[k]; let want = [0, 1], right = 0, of = 0;
  await p.go('#/opinion'); await p.go('#/opinion/' + t.id); if ($$('[data-r]').length !== 5 || !flat(p.text()).includes(flat(t.q[0])) || !$('[data-pace]') || !$('.wpic :is(svg,img.art)')) b.push('the question and four words');
  click('#nx');
  const answer = (good, wrong) => {
    const ch = $$('[data-c]'), at = ch.findIndex(c => good(flat(c.textContent))); if (ch.length !== 3 || at < 0) return b.push('answers: ' + ch.map(c => c.textContent));
    of++; if (!wrong) right++; ch[wrong ? (at + 1) % 3 : at].click(); if (!$('.fbar.' + (wrong ? 'badf' : 'good')) || $$('.choice.right').length !== 1) b.push('after the answer'); click('#next');
  };
  const shown = async () => { await new Promise(r => setTimeout(r, 15)); return flat($('.zword,.zen')?.textContent || p.W.__said.at(-1)?.[1] || ''); };
  if (bare(await shown()) !== bare(t.q[0])) b.push('question 1');
  answer(x => x.toLowerCase() === t.about.toLowerCase(), how === 'miss');
  for (let i = 0; i < 2; i++) { const fr = await shown(), w = t.words.find(x => bare(x[0]) === bare(fr)); if (!w) { b.push('word: ' + fr); break; } answer(x => x === flat(w[1])); }
  if ($$('[data-side]').length !== 2) b.push('two sides');
  $(`[data-side="${s.k}"]`).click();
  if (flat($('.mysay b').textContent) !== flat(s.pos[0]) || $$('[data-side][aria-pressed=true]').length !== 1 || !$('.mysay .pron').textContent.trim()) b.push('the opinion');
  click('#nx'); if ($$('[data-r]').length !== 3 || $$('[data-r][aria-pressed=true]').length !== 2) b.push('reasons');
  if ($$('.mysay .pron').some(x => !x.textContent.trim())) b.push('a reason has no sound line');
  if (how === 'three') { $$('[data-r]')[2].click(); want = [0, 1, 2]; }
  if (how === 'other') { $$('[data-r]')[0].click(); if (!$('#nx').disabled) b.push('one reason is not enough'); $$('[data-r]')[2].click(); want = [1, 2]; }
  click('#nx'); const W = talk(s, want);
  for (let i = 0; i < 3; i++) { const fr = await shown(); if (!W.some(x => bare(x) === bare(fr))) b.push('not from the talk: ' + fr); answer(x => x.includes(SAYS[JOB(fr)])); }
  const got = $$('[data-r] b').map(e => flat(e.textContent)); if (JSON.stringify(got) !== JSON.stringify(W.map(flat))) b.push('the talk: ' + got.join(' / ').slice(0, 200));
  if ($$('.crow small').length !== W.length || $$('.crow .pron').some(x => !x.textContent.trim())) b.push('labels or sound lines');
  if (/undefined|\[object/.test(p.text())) b.push('undefined');
  click('#nx');
  for (let i = 0, no = how === 'miss'; i < W.length + (how === 'miss' ? 1 : 0); i++) { if ($('.mysay')) b.push('it shows the French too early'); click('#show'); click(no ? '#no' : '#yes'); no = false; }
  of += W.length; right += W.length - (how === 'miss' ? 1 : 0);
  if (!$('#hear') || !$('#rb') || $('#q').open || $$('.themeplan li').length !== W.length || !/…/.test($('.themeplan').textContent)) b.push('the whole talk');
  click('#nx');
  for (const q of s.ask) { if (!$('#hear') || !$('#rb') || !flat(p.text()).includes(flat(q[0])) || !flat(p.text()).includes(flat(q[2]))) b.push('the examiner asks: ' + q[0]); click('#nx'); }
  const z = p.store().zero[t.id] || {}; if (z.side !== s.k || JSON.stringify(z.r) !== JSON.stringify(want) || z.of !== of || z.right !== right || !z.both?.includes(s.k)) b.push(`saved: ${JSON.stringify(z)} ${right} ${of}`);
  if (p.W.localStorage.getItem('draft-' + t.id)) b.push('the draft is still there');
  if (!$('.ends')) b.push('no last page');
  return b;
}
const jobs = T.flatMap((t, i) => [[t, 0, ['', 'miss', 'three', 'other'][i % 4]], [t, 1, ['other', 'three', 'miss', ''][i % 4]]]);
const lanes = 6, each = Math.ceil(jobs.length / lanes);
await Promise.all(Array.from({ length: lanes }, async (_, l) => {
  const p = await boot({ st: st(), local });
  for (const [t, k, how] of jobs.slice(l * each, l * each + each)) { const b = await topic(p, t, k, how).catch(e => [String(e.stack).slice(0, 400)]); ok(!b.length, `${t.id} ${k ? 'no' : 'yes'} ${how} ${b.join(' | ')}`); }
  p.close();
}));

const ready = Object.fromEntries(T.map((t, i) => [t.id, { date: '2026-12-20', right: 9, of: 10, side: i % 2 ? 'no' : 'yes', r: [0, 2], both: i % 2 ? ['no'] : ['yes', 'no'], times: 1 }]));
const p = await boot({ st: { ...st(), zero: { ...st().zero, ...ready } }, local }), { $, $$ } = p, french = () => $$('[data-r] b').map(e => flat(e.textContent)).join();
await p.go('#/opinion'); ok(/30 of 30 talks ready/.test(p.text()) && $$('.group h3').length === 3 && !$('.startbtn') && $('a[href="#/opinion/debate"]') && /Both sides done/.test(p.text()) && /Your side: non/.test(flat(p.text())), 'the list when all are ready');
await p.go('#/opinion/op02'); p.click('#bk'); ok(french() === talk(T[1].sides[1], [0, 2]).map(flat).join(), 'my talk is still there, with the reasons that were chosen');
await p.go('#/opinion/op02/yes'); ok($('[data-side=yes][aria-pressed=true]') && flat($('.mysay b').textContent) === flat(T[1].sides[0].pos[0]), 'the other side opens at the choice');
await p.go('#/opinion/debate'); p.click('#nx'); const box = $('#rb'); let k = 0;
while ($('#qq') && k < 9) { k++; if (!new RegExp(`Question ${k} of 5`).test(p.text())) ok(false, 'exam round ' + k); p.click('#nx'); }
ok(k === 5 && box && /5 questions answered/.test(p.text()) && Object.values(p.store().rounds).some(r => r.k === 'opinion'), 'like in the exam: five questions, one recording');
await p.go('#/opinion/help'); ok($$('[data-r]').length === 8 && $$('.pron').every(x => x.textContent.trim()), 'eight sentences that help'); p.close();

const q = await boot({ st: st(), local }); await q.go('#/opinion');
ok(q.$('.startbtn')?.getAttribute('href') === '#/opinion/op01' && !q.$('a[href="#/opinion/debate"]') && q.$$('a[href^="#/opinion/op"]').length === 31, 'a new list: start with the first, all open');
await q.go('#/opinion/debate'); ok(q.$('.startbtn')?.getAttribute('href') === '#/opinion/op01', 'the exam round without a talk shows the list');
await q.go('#/opinion/op03'); q.click('#nx'); for (let i = 0; i < 3; i++) { q.$$('[data-c]')[0].click(); q.click('#next'); }
q.$('[data-side=no]').click(); q.click('#nx'); q.$$('[data-r]')[2].click(); q.click('#nx'); await q.go('#/today'); await q.go('#/opinion/op03'); q.click('#bk');
ok(q.$$('[data-r]').length === 9 && flat(q.$('[data-r] b').textContent) === flat(T[2].sides[1].pos[0]), 'a talk that was left waits');
for (const [h, n] of [['#/questions/travel/task3', 'speaking questions, task 3'], ['#/practice', 'the Library'], ['#/theme', 'Words by theme']]) { await q.go(h); ok(q.$('#view a[href="#/opinion"]'), n + ' leads there'); }
q.close();
const about = JSON.parse(fs.readFileSync(ROOT + '/data/v2/about.json')).topics, z = Object.fromEntries(about.map(t => [t.id, { date: '2026-12-01', right: 5, of: 5, n: 7, say: {}, times: 1 }]));
const r = await boot({ st: { ...st(), path: 'some', zero: { ...st().zero, ...z } }, local }); await r.go('#/today');
ok(r.$$('#view a[href^="#/opinion/op"]').length > 0 || /Mock test: /.test(r.text()), 'it is in the plan of the exam stage after "Talk about yourself"'); r.close();
console.log(bad ? `FAIL: ${bad}` : 'PASS'); process.exit(bad ? 1 : 0);
