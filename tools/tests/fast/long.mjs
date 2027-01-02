// Long texts: all of them to the end, wrong answers in the mistake notebook, the English button, the list, the plan, the Library and the search.
import { boot, state, ROOT } from './kit.mjs';
import fs from 'node:fs';
let bad = 0; const ok = (x, what) => { if (!x) bad++; console.log(x ? 'ok ' : 'BAD', what); }; const flat = s => String(s).replace(/\s+/g, ' ').trim();
const D = JSON.parse(fs.readFileSync(ROOT + '/data/v2/long.json')).texts; const local = { 'tcf-french-hello': '1' }, settings = { teacher: 'device', theme: 'auto', rate: .9 };
const p = await boot({ st: state(46, { settings }), local }); const { $, $$ } = p, click = s => p.click(s), text = () => flat(p.text());

async function read(t, wrong = -1) {
  const b = []; await p.go('#/long/' + t.id);
  if ($$('[data-r]').length !== 6 || !$('[data-pace]')) b.push('words or slider'); $$('[data-r]')[1].click(); await p.wait(3); if (p.W.__said.at(-1)[1] !== t.words[1][0]) b.push('does not say ' + t.words[1][0]);
  click('#nx');
  for (let k = 0; k < 3; k++) {
    const q = t.q[k]; const shown = flat($('.longtext')?.textContent); if (!flat($('.zq')?.textContent).startsWith(q.q)) b.push('question ' + k);
    for (const x of t.fr) if (!shown.includes(flat(x))) b.push('paragraph missing'); if (shown.includes(flat(t.en[0]))) b.push('English is there before it was asked for');
    if ($('mark')) b.push('proof before the answer');
    if (!k && $('#enT')) { click('#enT'); if (!flat($('.longtext').textContent).includes(flat(t.en.at(-1)))) b.push('no English'); click('#enT'); }
    click('#nx'); if (k === 1) { click('#bk'); if (!$('.longtext')) b.push('no way back to the text'); click('#nx'); }
    const ch = $$('[data-i]'); if (ch.length !== 4 || $('.why')) b.push('choices'); ch[k === wrong ? (q.a + 1) % 4 : q.a].click();
    if ($$('.why').length !== 4 || flat($('mark')?.textContent) !== flat(q.ev) || $$('.choice.right').length !== 1 || !!$('.choice.wrong') !== (k === wrong) || !$('.fbar.' + (k === wrong ? 'badf' : 'good'))) b.push('after the answer ' + k);
    click('#next');
  }
  if ($$('mark').length !== 3) b.push($$('mark').length + ' proofs at the end'); return b;
}
for (const t of D) { const b = await read(t); ok(!b.length && /3 of 3 right/.test(text()), `${t.id} ${t.lvl} ${t.title} ${b.slice(0, 3).join('; ')}`); }
const b = await read(D[2], 1); let S = p.store(); ok(!b.length && /2 of 3 right/.test(text()), 'a wrong answer ' + b.join('; '));
ok(S.mistakes[D[2].id + '-2']?.type === D[2].q[1].tag && !S.mistakes[D[2].id + '-2'].fixed, 'goes to the mistake notebook'); ok(S.zero[D[2].id].right === 2 && S.zero[D[2].id].n === 2, 'saved');
ok(Object.values(S.days).at(-1).counts.reading === 87, 'counts as reading: ' + Object.values(S.days).at(-1).counts.reading);
await p.go('#/fix/all/all'); ok(flat($('.text').textContent).includes(flat(D[2].fr[1])), 'the notebook shows the whole text again'); $$('[data-ch]')[D[2].q[1].a].click(); click('#check'); ok(p.store().mistakes[D[2].id + '-2'].fixed, 'and it can be fixed there');
await p.go('#/long'); ok(/28 of 28 read/.test(text()) && $$('.zrow').length === 28 && !$('.startbtn'), 'list when all are read'); ok(!p.errs.length, 'no errors ' + (p.errs[0] || '')); p.close();

const q = await boot({ st: { v: 1, path: 'some', settings }, local });
await q.go('#/practice'); ok(q.$('a[href="#/long"]'), 'in the Library'); await q.go('#/long'); ok(q.$('.startbtn').getAttribute('href') === '#/long/lr01', 'starts with the first'); await q.go('#/long/nothing'); ok(q.$$('.zrow').length === 28, 'unknown text shows the list');
ok(!q.errs.length, 'no errors ' + (q.errs[0] || '')); q.close();
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
