// The Game: every case can be solved with right answers and with wrong ones, the pause stops the clock and shows every word with its sound, and nothing is lost.
import { boot, state, ROOT } from './kit.mjs';
import fs from 'node:fs';
const J = f => JSON.parse(fs.readFileSync(`${ROOT}/data/v2/${f}.json`)), D = J('cases'), M = J('case-media'); let n = 0, bad = 0; const ok = (x, what) => { n++; if (!x) { bad++; console.log('FAIL', what); } };
const T = { 'tcf-french-hello': '1' };
// The story itself
const file = f => fs.existsSync(`${ROOT}/${M.pics.dir}${f}`);
for (const c of D.cases) {
  const out = c.steps.filter(s => s.t === 'board').flatMap(s => s.out), end = c.steps.find(s => s.t === 'catch'), duo = c.steps.find(s => s.t === 'duo'), rest = c.board.filter(x => !out.includes(x));
  ok(new Set(out).size === out.length && rest.length === 2 && rest.includes(end.who), `${c.id}: two people stay, one is the thief`); ok(duo.who[duo.right] === end.who && duo.who.every(w => rest.includes(w)), `${c.id}: the last two are the ones who speak`);
  for (const s of c.steps) { for (const w of [].concat(s.who || [])) ok(D.people[w] && M.pics.who[w + '.night'], `${c.id}: picture of ${w}`); if (s.t === 'chase') ok(s.turns.every(t => 'LSR'.includes(t[2])), 'turns'); }
}
for (const q of Object.values(M.pics.who)) ok(file(q.img) && file(q.mouth[0]) && file(q.eyes[0]), 'file of ' + q.img);
for (const k of ['shade', 'mug', 'wide', 'bg']) for (const f of Object.values(M.pics[k])) ok(file(f), 'file ' + f);
for (const f of Object.values(M.voice?.files || {})) ok(fs.existsSync(`${ROOT}/${M.voice.dir}${f}`), 'clip ' + f);
for (const f in M.mouths || {}) ok(/^[PFSTJKAEIOU_]+$/.test(M.mouths[f]), 'lips of ' + f);
// The whole story, tapped through
for (const wrong of [false, true]) for (const c of D.cases) {
  const p = await boot({ st: state(3), local: T }), name = `${c.id} ${wrong ? 'wrong' : 'right'}`; await p.go('#/game'); await p.until('.cposter', 4000, 'the cases'); ok(p.$$('.cposter').length === D.cases.length && !/lock/i.test(p.text()), 'every case is open');
  await p.go('#/case/' + c.id); await p.until('.dstage #cnext', 4000, name); ok(p.$('#cpause'), 'pause on the cover'); p.click('.dstage #cnext');
  const see = () => {
    p.click('#cpause'); ok(p.$('.csheet'), 'the paused screen');
    for (const b of p.$$('.dctile')) { const w = b.dataset.cp; ok(b.querySelectorAll('.pron span').length === 2, `${c.id}: "${w}" has no sound line in English and Nepali`); ok(D.w[w.toLowerCase()], `${c.id}: "${w}" has no meaning`); }
    p.click('#cplay'); ok(!p.$('.csheet'), 'play');
  };
  const opt = async good => { const b = await p.until(() => p.$$('.copt:not([disabled])').find(x => (x.dataset.o === '0') === good), 4000, 'an answer'); b.click(); }, next = async () => { (await p.until('.dstage #cnext', 6000, `${name}: go on`)).click(); await p.wait(5); };
  for (const s of c.steps) {
    see(); ok(p.$('.dstage [data-pace]'), `${name} ${s.t}: speed slider`);
    if (s.t === 'talk' || s.t === 'ask') { await opt(!wrong); await next(); }
    if (s.t === 'board') { if (wrong) p.$$('.cpol:not(.out)').find(b => !s.out.includes(b.dataset.n)).click(); for (const x of s.out) p.click(`[data-n="${x}"]`); await next(); }
    if (s.t === 'note') for (const _ of s.qs) { await opt(!wrong); await next(); }
    if (s.t === 'tiles') { const L = s.fr.replace(/\.$/, '').split(' '); if (wrong) L.reverse(); for (const w of L) p.click(p.$$('.cbag button:not([disabled])').find(b => b.textContent.toLowerCase() === w.toLowerCase())); await next(); }
    if (s.t === 'duo') { p.click(`[data-one="${wrong ? 1 - s.right : s.right}"]`); await next(); }
    if (s.t === 'chase') {
      await next();
      for (let k = 0; k < s.turns.length; k++) { const d = s.turns[k][2]; await p.until(() => p.text('.crow1').includes(`${k + 1} of`), 6000, `turn ${k + 1}`); p.click(`[data-d="${wrong ? (d === 'L' ? 'R' : 'L') : d}"]`); if (wrong) await next(); }
      await p.until('.chit', 6000, 'stopped'); await next();
    }
    if (s.t === 'catch') { await opt(!wrong); await next(); await next(); }
  }
  await p.until('#cagain', 4000, name + ': the end'); const S = p.store(), r = S.cases?.[c.id];
  ok(r && r.of > 10 && r.right === (wrong ? 0 : r.of), `${name}: result ${JSON.stringify(r)}`); ok(Object.keys(S.missed || {}).length > 0 === wrong, name + ': the notebook'); ok(Object.keys(S.zero || {}).length === 3, 'lesson progress stays');
  ok(!p.W.localStorage.getItem('tcf-french-case-' + c.id), 'nothing half done is left'); await p.go('#/game'); ok(/Solved/.test(p.text()), 'solved'); if (wrong) ok(p.$('[data-note]'), 'notes on the Game page'); ok(!p.errs.length, name + ': ' + p.errs.slice(0, 2)); p.close();
}
// Pause: the clock stands still. Skip and Back work, and a case that was left goes on.
{
  const p = await boot({ st: state(3), local: T, hash: '#/case/c1' }); await p.until('.dstage #cnext'); p.click('.dstage #cnext'); const t = () => p.$('#cclock b').textContent;
  await p.wait(1300); p.click('#cpause'); const a = t(); await p.wait(1500); ok(t() === a && a !== '5:00', `the clock stops: ${a} ${t()}`); p.click('#cplay'); await p.wait(1200); ok(t() !== a, 'the clock goes on');
  p.click('#cskip'); ok(p.$('.s-ask'), 'skip'); p.click('#cback'); ok(p.$('.s-talk'), 'back'); p.click('#cskip'); p.click('#cskip'); ok(p.$('.s-board'), 'the wall');
  await p.go('#/game'); ok(/Go on with the case/.test(p.text()), 'half done'); await p.go('#/case/c1'); await p.until('.s-board', 3000, 'goes on where it was left');
  p.click('[data-cw]'); ok(p.$('.csheet') && p.$('.dctile.on') && p.$('#ckeep'), 'a tap on a word'); p.click('#ckeep'); ok(Object.keys(p.store().missed || {}).length === 1, 'kept in the notebook'); ok(!p.errs.length, 'errors ' + p.errs.slice(0, 2)); p.close();
}
console.log(`${n} checks: ${bad ? bad + ' FAIL' : 'PASS'}`); process.exit(bad ? 1 : 0);
