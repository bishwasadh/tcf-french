// Long recordings: all of them step by step, some like in the exam, a wrong answer that goes to the mistake notebook, the proof, the words, the pages that lead there.
import { boot, state, ROOT } from './kit.mjs';
import fs from 'node:fs';
let bad = 0;
const ok = (x, what) => { if (!x) bad++; console.log(x ? 'ok ' : 'BAD', what); };
const flat = s => String(s ?? '').replace(/\s+/g, ' ').trim();
const T = JSON.parse(fs.readFileSync(ROOT + '/data/v2/recordings.json')).items, local = { 'tcf-french-hello': '1' };
const st = () => state(46, { settings: { teacher: 'device', theme: 'auto', rate: .9 } });
const until = async (f, ms = 9000) => { for (let i = 0; i < ms / 20; i++) { if (f()) return true; await new Promise(r => setTimeout(r, 20)); } return false; };

async function hear(p, t, exam, miss) {
  const { $, $$ } = p, click = s => p.click(s), b = []; await p.go('#/recordings/' + t.id);
  if ($$('[data-r]').length !== 6 || !flat(p.text()).includes(flat(t.title)) || !$('[data-pace]')) b.push('the first page');
  click(exam ? '#once' : '#nx');
  if (exam) { if ($('.choice') || $('[data-pace]') || t.q.some(q => flat(p.text()).includes(flat(q.q)))) b.push('the exam way shows too much'); click('#play'); if (!$('#play').disabled) b.push('it can be pressed twice'); if (!await until(() => $('.choice'))) { b.push('no question after the recording'); return b; } }
  for (const [k, q] of t.q.entries()) {
    if (!exam && k < 2) {
      if (!flat(p.text()).includes(flat(q.q)) || !$('.air') || !$('[data-pace]') || !$('#prev') || !$('#nextL')) b.push('listening page ' + (k + 1));
      if (t.lines.some(l => flat(p.text()).includes(flat(l[1])))) b.push('the words are shown too early');
      if (!k) { click('#play'); await until(() => $('.air.playing'), 1000); if (!$('.air.playing')) b.push('it does not play'); click('#play'); if ($('.air.playing')) b.push('it does not stop'); }
      click('#nx'); if (!$('#bk')) b.push('no way back to the recording');
    }
    if (!exam && k === 2) { if (flat(p.text()).includes(flat(q.q))) b.push('the third question is shown before the recording'); click('#play'); if (!await until(() => $('.choice'))) { b.push('no third question'); return b; } }
    const ch = $$('[data-i]'); if (ch.length !== 4 || flat($('.zq').firstChild.textContent) !== flat(q.q)) { b.push('answers ' + (k + 1)); return b; }
    const wrong = miss && k === 1; ch[wrong ? (q.a + 1) % 4 : q.a].click();
    if (!$('.fbar.' + (wrong ? 'badf' : 'good')) || $$('.choice.right').length !== 1 || $$('.why').length !== 4) b.push('after answer ' + (k + 1));
    if ($$('.chat [data-l]').length !== q.ev.length || q.ev.some(e => !flat($('.chat').textContent).includes(flat(t.lines[e][1])))) b.push('the proof ' + (k + 1));
    click('#next');
  }
  if ($$('.chat [data-l]').length !== t.lines.length || t.en.some(e => !flat(p.text()).includes(flat(e)))) b.push('the words of it'); click('#nx');
  const z = p.store().zero[t.id] || {}; if (z.right !== (miss ? 2 : 3) || z.of !== 3 || !!z.exam !== exam) b.push('saved: ' + JSON.stringify(z));
  if (miss && !Object.values(p.store().mistakes || {}).some(m => m.itemId === t.id + '-2')) b.push('the mistake is not in the notebook');
  if (/undefined|\[object|NaN/.test(p.text())) b.push('undefined'); return b;
}
// Four phones at the same time, so that the pauses between the sentences are waited for together.
const P = await Promise.all([0, 1, 2, 3].map(() => boot({ st: st(), local })));
await Promise.all(P.map(async (p, g) => { for (const [i, t] of T.entries()) if (i % 4 === g) { const exam = i % 8 === 3 || i % 8 === 6, b = await hear(p, t, exam, i === 2); ok(!b.length, `${t.id} ${t.lvl} ${exam ? 'exam ' : ''}${t.title_en} ${b.slice(0, 3).join('; ')}`); } }));
const p = P[2], { $, $$ } = p;
await p.go('#/recordings'); ok(p.text().includes(`${T.length / 4} of ${T.length} done`) && $('.startbtn').getAttribute('href') === '#/recordings/lh01' && $$(".zrow").length === T.length, 'the list goes on with the first one that is open');
await p.go('#/mistakes'); ok(!/undefined/.test(p.text()) && $$('#view a, #view button').length > 1, 'the mistake notebook knows the question');
ok(P.every(x => !x.errs.length), 'no errors ' + (P.flatMap(x => x.errs)[0] || '')); P.forEach(x => x.close());

const q = await boot({ st: st(), local }); await q.go('#/recordings');
ok(q.$('.startbtn')?.getAttribute('href') === '#/recordings/lh01' && q.$$('a[href^="#/recordings/lh"]').length === T.length + 1, 'a new list: start with the first, all open');
await q.go('#/practice'); ok(q.$('#view a[href="#/recordings"]'), 'the Library leads there');
await q.go('#/search'); q.$('#sq').value = 'tomatoes on the roof'; q.$('#sq').dispatchEvent(new q.W.Event('input', { bubbles: true }));
ok(await q.until('#view a[href="#/recordings/lh08"]', 4000).catch(() => null), 'the search finds one'); ok(!q.errs.length, 'no errors ' + (q.errs[0] || '')); q.close();
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
