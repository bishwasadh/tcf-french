// Ask out loud: all twelve sets to the end, a question that comes back, what is saved, the road, the Library and the search.
import { boot, state, ROOT } from './kit.mjs';
import fs from 'node:fs';
let bad = 0; const ok = (x, what) => { if (!x) bad++; console.log(x ? 'ok ' : 'BAD', what); };
const D = JSON.parse(fs.readFileSync(ROOT + '/data/v2/ask.json')).sets; const local = { 'tcf-french-hello': '1' };
const p = await boot({ st: state(41, { settings: { teacher: 'device', theme: 'auto', rate: .9 } }), local });
const { $, $$, W } = p; const click = s => p.click(s); const last = () => W.__said.at(-1)[1];

async function play(s, { no = -1, wrong = -1 } = {}) {
  await p.go('#/ask/' + s.id); let n = 0; const b = [];
  for (; n < 9 && !$('.bigicon'); n++) {
    const q = s.q.find(x => $('.guess h2')?.textContent === x.sit); if (!q) { b.push('no situation ' + p.text().slice(0, 80)); break; }
    click('#hint'); if (!$('#help').textContent.includes(q.start)) b.push('hint'); click('#nx');
    if ($('.zword').textContent.replace(/\u00a0/g, ' ') !== q.fr || $$('.pron span').length < 2) b.push('card ' + q.fr);
    if (!$('[data-pace]') || !$('#sp')) b.push('slider or recorder');
    await p.wait(4); if (last() !== q.fr) b.push('does not say ' + q.fr);
    $$('[data-alt]').forEach((x, k) => { x.click(); if (last() !== q.alt[k]) b.push('other way ' + q.alt[k]); });
    click(n === no ? '#no' : '#yes'); if (last() !== q.a.fr) b.push('does not answer ' + q.a.fr);
    const ch = $$('[data-i]'); if (ch.length !== 3) b.push('choices'); if ($('#view').textContent.includes(q.a.fr)) b.push('answer is written before the choice');
    ch.find(c => (c.textContent === q.a.ch[0]) === (n !== wrong)).click(); if (!$('.fbar') || !$('.choice.right')) b.push('no bar'); click('#next');
  }
  return { n, b };
}
for (const s of D) { const r = await play(s); ok(!r.b.length && r.n === 3 && /You understood 3 of 3/.test(p.text()), `${s.id} ${s.title} ${r.b.slice(0, 3).join('; ')}`); }
const r = await play(D[0], { no: 0, wrong: 1 });
ok(r.n === 4 && /You understood 2 of 3/.test(p.text()) && /tomorrow/.test(p.text()), 'not yet: the question comes back once, a wrong answer counts');
const R = Object.values(p.store().rounds).filter(x => x.k === 'ask');
ok(R.length === 13 && R.at(-1).said === 2 && R.at(-1).r === 2, 'saved with what was said');
ok(Object.values(p.store().days).at(-1).counts.speaking === 38, 'counts as speaking');
await p.go('#/ask'); ok(/Understood 2 of 3/.test(p.text()) && $('a[href="#/ask/mix"]'), 'list shows results');
await p.go('#/ask/mix'); ok($('.guess h2'), 'three from before'); ok(!p.errs.length, 'no errors ' + (p.errs[0] || '')); p.close();

const q = await boot({ st: state(9), local }); await q.go('#/practice');
ok(!q.$('a[href="#/ask"]') && /Ask out loud/.test(q.text()), 'closed before lesson 10'); await q.go('#/ask/a01'); ok(/Opens after lesson/.test(q.text()), 'closed set shows the list'); q.close();
const t = await boot({ st: state(11), local }); await t.go('#/practice'); ok(t.$('a[href="#/ask"]'), 'open after lesson z10');
await t.go('#/zero'); ok(t.$('.line-map a[href="#/ask/a01"]'), 'a stop on the road');
await t.go('#/exam'); ok(t.$('a[href*="exemples-epreuves-tcf"][target=_blank]'), 'official samples on the exam page'); t.close();
const u = await boot({ st: { v: 1, path: 'some' }, local }); await u.go('#/listening');
ok(u.$('a[href*="exemples-epreuves-tcf"]'), 'and under the listening practice'); ok(!u.errs.length, 'no errors'); u.close();
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(0);
