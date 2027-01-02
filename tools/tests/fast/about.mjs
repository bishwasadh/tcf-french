// Talk about yourself: all 12 topics from the first question to the saved answer, own words, a sentence left out, a draft that waits, all answers, the interview, the pages that lead there.
import { boot, state, ROOT } from './kit.mjs';
import fs from 'node:fs';
let bad = 0;
const ok = (x, what) => { if (!x) bad++; console.log(x ? 'ok ' : 'BAD', what); };
const flat = s => String(s ?? '').replace(/\s+/g, ' ').trim();
const bare = s => s.toLowerCase().replace(/[^\p{L}]/gu, '');      // the voice gets the sentence without some spaces
const D = JSON.parse(fs.readFileSync(ROOT + '/data/v2/about.json')), T = D.topics, local = { 'tcf-french-hello': '1' };
const st = (n = 46) => state(n, { settings: { teacher: 'device', theme: 'auto', rate: .9 } });
const fill = (x, p = []) => x.fr.replace(/\{(\d)\}/g, (_, n) => (Array.isArray(p[n - 1]) ? p[n - 1][0] : x.s[n - 1][p[n - 1] || 0][0]));
const p = await boot({ st: st(), local }); const { $, $$ } = p, click = s => p.click(s);
const put = (el, v) => { el.value = v; el.dispatchEvent(new p.W.Event('input')); };

async function topic(t, how) {
  const b = [], want = []; await p.go('#/about/' + t.id);
  if ($$('[data-r]').length !== 3 || t.ask.some(a => !flat(p.text()).includes(flat(a[0]))) || !$('[data-pace]')) b.push('the three questions');
  click('#nx');
  for (let k = 0; k < 2; k++) {
    await new Promise(r => setTimeout(r, 30)); const fr = $('.zword')?.textContent || p.W.__said.at(-1)?.[1] || '', of = T.find(x => x.ask.some(a => bare(a[0]) === bare(fr))), ch = $$('[data-c]');
    if (!of || ch.length !== 3) { b.push('question ' + k + ' ' + fr); break; }
    const right = ch.findIndex(c => flat(c.textContent).toLowerCase() === of.want.toLowerCase()), miss = how === 'miss' && !k;
    ch[miss ? (right + 1) % 3 : right].click();
    if (!$('.fbar.' + (miss ? 'badf' : 'good')) || $$('.choice.right').length !== 1) b.push('after question');
    click('#next');
  }
  for (const [i, x] of t.lines.entries()) {
    if (flat($('.zq').textContent) !== x.goal || flat($('.mysay b').textContent) !== flat(fill(x)) || !$('[data-pace]')) b.push('line ' + i + ': ' + flat($('.mysay b')?.textContent));
    if ($$('.pickchips').length !== x.s.length || $$('[data-o]').length !== x.s.flat().length) b.push('choices ' + i);
    if (/\{\d\}|undefined|\[object/.test(p.text())) b.push('gap ' + i);
    if (!$('.mysay .pron')?.textContent.trim()) b.push('no sound line: ' + fill(x));
    if (how === 'out' && i === 1) { click('#no'); continue; }
    if (how === 'own' && i === 0) {
      $$('[data-own]')[0].click(); put($('#own'), 'Zoubida'); click('#use');
      if (!flat($('.mysay b').textContent).includes('Zoubida')) b.push('own word is not there');
      if (!/zoubida/i.test($('.mysay .pron').textContent)) b.push('own word has no place in the sound line');
      want.push(fill(x, [['Zoubida']])); click('#nx'); continue;
    }
    const last = x.s.map(s => s.length - 1); x.s.forEach((s, k) => $(`[data-s="${k}"][data-o="${last[k]}"]`).click());
    if (flat($('.mysay b').textContent) !== flat(fill(x, last)) || $$('[data-o][aria-pressed=true]').length !== x.s.length) b.push('the choice is not taken ' + i);
    want.push(fill(x, last)); click('#nx');
  }
  const got = $$('.mines [data-r] b').map(e => flat(e.textContent));
  if (JSON.stringify(got) !== JSON.stringify(want.map(flat))) b.push('the answer: ' + got.join(' / ').slice(0, 200));
  if ((how === 'out') !== /Left out/.test(p.text())) b.push('left out');
  click('#nx');
  for (let k = 0, no = how === 'miss'; k < want.length + (how === 'miss' ? 1 : 0); k++) {
    if ($('.mysay')) b.push('it shows the French too early');
    click('#show'); if (!$('.mysay')) b.push('no answer to look at');
    click(no ? '#no' : '#yes'); no = false;
  }
  for (let k = 0; k < 3; k++) {
    if (!$('#hear') || !$('#rb') || !new RegExp('Question ' + (k + 1) + ' of 3').test(p.text()) || $('#q').open) b.push('the examiner ' + k);
    if (k && !flat(p.text()).includes(flat(t.more[k - 1][2]))) b.push('no possible answer');
    click('#nx');
  }
  const z = p.store().zero[t.id] || {};
  if (z.n !== want.length || !z.say || z.of !== 2 + want.length || z.right !== z.of - (how === 'miss' ? 2 : 0)) b.push('saved: ' + JSON.stringify(z).slice(0, 160));
  if (p.W.localStorage.getItem('draft-' + t.id)) b.push('the draft is still there');
  return b;
}
for (const [i, t] of T.entries()) { const b = await topic(t, ['own', 'out', 'miss'][i] || ''); ok(!b.length, `${t.id} ${t.title_en} ${b.slice(0, 3).join('; ')}`); }
await p.go('#/about');
ok(/12 of 12 answers ready/.test(p.text()) && !$('.startbtn') && $('a[href="#/about/interview"]') && $('a[href="#/about/mine"]'), 'the list when all are ready');
await p.go('#/about/mine'); const n = $$('[data-r]').length;
ok(n === 12 * 7 - 1 && /Zoubida/.test(p.text()) && $$('a[href^="#/about/ab"]').length === 12, 'all my answers: ' + n);
await p.go('#/about/ab01'); click('#bk');
ok($$('.mines .minerow').length === 7 && /Zoubida/.test(p.text()), 'an old answer can be opened and changed');
$$('[data-e]')[1].click(); $$('[data-o]')[0].click(); click('#nx');
ok($$('.mines .minerow').length === 7 && flat(p.text()).includes(flat(fill(T[0].lines[1], [0]))), 'one sentence changed, back at the answer');
await p.go('#/about/interview'); click('#nx'); const box = $('#rb'); let k = 0;
for (; $('#qq') && k < 9; k++) { if ($('#rb') !== box || !$('#qq #hear') || $('#qq details').open) break; click('#nx'); }
ok(k === 5 && /5 questions answered/.test(p.text()) && Object.values(p.store().rounds).some(r => r.k === 'about'), 'the interview: five questions, one recording ' + k);
await p.go('#/about/help'); ok($$('[data-r]').length === 6, 'six sentences that help');
ok(!p.errs.length, 'no errors ' + (p.errs[0] || '')); p.close();

const q = await boot({ st: st(), local }); await q.go('#/about');
ok(q.$('.startbtn')?.getAttribute('href') === '#/about/ab01' && !q.$('a[href="#/about/interview"]') && q.$$('a[href^="#/about/ab"]').length === 13, 'a new list: start with the first, all twelve open');
await q.go('#/about/ab03'); q.click('#nx');
for (let i = 0; i < 2; i++) { q.$$('[data-c]')[0].click(); q.click('#next'); }
q.$$('[data-o]')[2].click(); await q.go('#/today'); await q.go('#/about/ab03'); q.click('#bk');
ok(flat(q.text()).includes(flat(fill(T[2].lines[0], [2]))), 'the draft waits');
q.$$('[data-e]')[1].click(); q.$$('[data-own]')[0].click();
const inp = q.$('#own'); inp.value = 'work'; inp.dispatchEvent(new q.W.Event('input'));
ok(q.$$('[data-h]').length > 0 && /travail/.test(q.$('#hits').textContent), 'an English word finds French words: ' + flat(q.$('#hits').textContent).slice(0, 80));
q.$$('[data-h]')[0].click(); ok(q.$$('[data-own]')[0].getAttribute('aria-pressed') === 'true', 'and a tap takes it');
await q.go('#/questions'); ok(q.$('#view a[href^="#/about/ab"]'), 'speaking questions, task 1, lead there');
await q.go('#/practice'); ok(q.$('#view a[href="#/about"]'), 'the Library leads there');
await q.go('#/search'); q.$('#sq').value = 'normal day'; q.$('#sq').dispatchEvent(new q.W.Event('input', { bubbles: true }));
ok(await q.until('#view a[href="#/about/ab05"]', 4000).catch(() => null), 'the search finds one');
await q.go('#/today'); ok(q.$$('#view a[href^="#/about/ab"]').length > 0, 'it is in the plan of the day after the beginner course');
ok(!q.errs.length, 'no errors ' + (q.errs[0] || '')); q.close();
const r = await boot({ st: st(18), local }); await r.go('#/zero'); ok(r.$('#view a[href="#/about/ab01"]'), 'and on the whole path'); r.close();
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
