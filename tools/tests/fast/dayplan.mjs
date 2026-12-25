// The plan of a day fits the time the learner has and brings every part of the exam back; a new word card shows the word before it asks.   node tools/tests/fast/dayplan.mjs
import path from 'node:path'; import { boot, state, day, ROOT } from './kit.mjs';
const { fitDay, inHours, LENGTHS } = await import(path.join(ROOT, 'js/dayplan.js'));
let bad = 0; const ok = (c, m, x = '') => { if (!c) { bad++; console.log('BAD', m, x); } else console.log('ok ', m); };

// 1. Fourteen days in a row, for every length of a day
const ALL = [['middle', 15], ['story', 8], ['words', 10], ['listening', 12], ['reading', 12], ['theme', 8], ['speaking', 12], ['talk', 8], ['writing', 15], ['grammar', 10], ['verb', 4], ['shadowing', 15]];
for (const [limit] of LENGTHS) {
  const last = {}, count = {}; let most = 0, least = 999, order = true;
  for (let d = 1; d <= 14; d++) {
    const B = fitDay(ALL.map(([id, min]) => ({ id, min, done: false })), limit, id => (last[id] ? d - last[id] : 9)), T = B.filter(b => !b.more), sum = T.reduce((a, b) => a + b.min, 0);
    most = Math.max(most, sum); least = Math.min(least, sum); order &&= B.map(b => b.id).join() === ALL.map(a => a[0]).join() && T.some(b => b.id === 'words'); T.forEach(b => { last[b.id] = d; count[b.id] = (count[b.id] || 0) + 1; });
  }
  ok(most <= limit + 5 && least >= Math.min(limit, 125) - 16 && order, `${limit} minutes: a day has ${least} to ${most}`); ok(ALL.every(([id]) => count[id] >= (limit < 60 ? 1 : 3)), `${limit} minutes: every part comes back`, JSON.stringify(count));
}
{ const a = () => ALL.map(([id, min]) => ({ id, min, done: false })), one = fitDay(a(), 60), two = fitDay(a().map(b => (b.id === 'words' || b.id === 'listening' ? { ...b, min: b.min + 9, done: true } : b)), 60); ok(one.map(b => b.more).join() === two.map(b => b.more).join(), 'the list stays the same while you work'); }
ok(fitDay([{ id: 'words', min: 10 }, { id: 'mockLR', min: 95 }, { id: 'speaking', min: 10 }], 30).filter(b => !b.more).map(b => b.id).join() === 'words,mockLR', 'the weekly mock test is never left out'); ok(inHours(50) === '50 min' && inHours(120) === '2 h' && inHours(95) === '1 h 35 min', 'minutes as words');

// 2. On the home screen
const full = more => state(41, { stage2At: day(-30), placement: { date: day(-30), listening: 200, reading: 200, writing: 4, speaking: 4 }, settings: { theme: 'auto', rate: .9, newPerDay: 10, ...more } });
let p = await boot({ st: full({}) }); await p.go('#/today'); const dow = new Date(p.W.Date.now()).getDay(), mins = () => [...p.$$('.home .group')].map(g => g.querySelector('ul')?.textContent || '').join(' ');
if (dow > 0 && dow < 6) {
  ok(/0 of \d+ done today, about \d/.test(p.text()) && p.$('a[href^="#/talk/r"]'), 'the plan says how long it takes and brings speaking task 2', p.text().slice(0, 300)); ok(p.$('a[href="#/verb/etre/present"]'), 'and one verb a day'); p.close();
  p = await boot({ st: full({ dayMin: 60 }) }); await p.go('#/today'); const n = p.$$('#moreTime a').length, all = p.text(); ok(n >= 3 && /If you have more time/.test(all) && /Your day is set to 1 hour\. Change it/.test(all), 'one hour: the rest waits below', n + ' ' + all.slice(-200));
  const total = +/0 of (\d+) done today/.exec(all)[1]; ok(total >= 3 && total <= 6, 'one hour has a few things', total); p.close();
  p = await boot({ st: full({ dayMin: 180 }) }); await p.go('#/today'); ok(!p.$('#moreTime'), 'three hours: everything is today'); p.close();
  const S = full({ dayMin: 60 }), d = {}; for (const b of ['words', 'middle', 'listening', 'story', 'reading', 'theme', 'speaking', 'talk', 'writing']) d[b] = true; S.days = { [day(0)]: { counts: {}, blocks: d } }; p = await boot({ st: S }); await p.go('#/today'); ok(/Done for today/.test(p.text()) && p.$('#moreTime'), 'any things count for the day, and the rest can still be done', p.text().slice(0, 200));
}
await p.go('#/settings'); ok(p.$('#dayMin').options.length === 5, 'the time can be chosen in Profile'); p.$('#dayMin').value = '90'; p.$('#dayMin').dispatchEvent(new p.W.Event('change')); ok(p.store().settings.dayMin === 90, 'and is kept'); ok(!p.errs.length, 'no errors', p.errs[0]); p.close();

// 3. A word you never met is shown first, with its sound, and asked a few cards later
p = await boot({ st: { ...full({}), zero: {}, path: 'some' } }); await p.go('#/words'); ok(p.$('#got') && !p.$('#show') && !p.$('.rate') && p.$('.flash .zen') && p.$('.flash .pron'), 'a new word shows its meaning and its sound', p.text().slice(0, 200)); await p.wait(20); ok(p.W.__said.length + p.W.__p.length > 0, 'and it is said');
const word = () => p.$('.flash .big').textContent, met = []; for (let n = 0; n < 12 && p.$('#got'); n++) { met.push(word()); p.click('#got'); } ok(met.length === 4 && new Set(met).size === 4, 'four new words, then the questions', met.join());
ok(p.$('#show') && word() === met[0] && !p.$('.flash .zen'), 'the first one is asked first, without its meaning', word()); ok(!Object.keys(p.store().cards || {}).length, 'nothing is saved before you answer'); p.click('#show'); p.click('[data-rate="3"]'); ok(Object.keys(p.store().cards).length === 1 && Object.values(p.store().newIntro)[0] === 1, 'then it is a card');
let n = 0; while (!/All caught up/.test(p.text()) && n++ < 80) { if (p.$('#got')) p.click('#got'); else if (p.$('#show')) p.click('#show'); else p.click('[data-rate="4"]'); } ok(n < 80 && Object.keys(p.store().cards).length === 10, 'all ten are learned', n + ' ' + Object.keys(p.store().cards).length); ok(!p.errs.length, 'no errors', p.errs[0]); p.close();
{ const q = await boot({ st: state(6) }); await q.go('#/words'); ok(q.$('#show') && !q.$('#got'), 'words of a lesson you did are asked at once', q.text().slice(0, 120)); q.close(); }
console.log(bad ? `BAD ${bad}` : 'PASS'); process.exit(bad ? 1 : 0);
