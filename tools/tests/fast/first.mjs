// The first minutes: hello page, lesson 1 explains before it asks, two real words at the end of a letter lesson, the Québec sound, the exam page.
import { boot, state, lessons } from './kit.mjs';
let bad = 0; const ok = (x, what) => { if (!x) bad++; console.log(x ? 'ok ' : 'BAD', what); };
const flag = { 'tcf-french-hello': '1' };

let p = await boot({});
ok(p.$('#hiGo') && p.$('.hellopic :is(svg,img.art)') && !p.$('.post'), 'a new device starts with the hello page, with a picture'); p.click('#hiHear'); await p.wait(10);
ok(p.W.__p.some(x => /voice\//.test(x[0])), 'bonjour plays with our own clip'); p.click('#hiGo'); await p.wait(40); await p.until('.onetip').catch(() => 0);
ok(p.$('.onetip'), 'lesson 1 opens with a tip, not with a question');
let seen = '', heard = false, asked = 0;
for (let i = 0; i < 300 && !p.$('.fin'); i++) {
  if (p.$('#next')) { p.click('#next'); continue; }
  if (p.$('.usetoday')) { seen += p.$('.zword').textContent + ' '; await p.wait(5); heard = p.W.__p.slice(-2).some(x => /voice\//.test(x[0])); ok(p.$('.zen') && p.$('.pron').textContent.length > 3, 'card with meaning and sound: ' + p.$('.zword').textContent); }
  if (p.$('[data-g]')) { if (!seen && !asked) asked = i; p.$$('[data-g]')[0].click(); continue; }
  const c = p.$$('.choice:not(:disabled)'); if (c.length) { c[0].click(); continue; }
  if (p.$('#nx')) p.click('#nx');
}
ok(/bonjour/.test(seen) && /merci/.test(seen), 'lesson 1 ends with bonjour and merci'); ok(heard, 'the word plays by itself'); ok(asked > 1, 'the first guess comes after the first card');
ok(p.$('.fin') && /2 new lights/.test(p.text()), 'two new lights after lesson 1'); ok(p.store().zero.n01, 'lesson 1 is saved');
await p.go('#/today'); ok(p.$('.post') && !p.$('#hiGo'), 'then the path, no second hello'); ok(!p.errs.length, 'no errors ' + p.errs[0]); p.close();

p = await boot({}); p.click('#hiRoad'); await p.wait(20); ok(p.$('.post'), 'look around first opens the path'); p.close();
p = await boot({ st: state(3) }); ok(p.$('.post') && !p.$('#hiGo'), 'someone with progress never sees the hello page'); p.close();

const cards = async (id, st) => { const q = await boot({ st, local: flag }); await q.go('#/zero/' + id); const out = {}; for (let i = 0; i < 400 && !q.$('.fin'); i++) { if (q.$('#next')) { q.click('#next'); continue; } if (q.$('.learncard') && !q.$('#sk')) out[q.$('.zword,.zletter').textContent.trim()] = q.$('.qcsay')?.textContent || ''; const c = q.$$('[data-g],.choice:not(:disabled)'); if (c.length) { c[0].click(); continue; } if (q.$('#ty')) { q.click('#dk'); continue; } if (q.$('.tiles')) { q.$$('[data-t]').forEach(b => b.click()); q.click('#ck'); continue; } if (q.$('#sk')) { q.click('#sk'); continue; } q.click('#nx'); } q.close(); return out; };
const a = await cards('z13', state(13)), b = await cards('z13', state(13, { settings: { accent: 'fr', theme: 'auto', rate: .9 } })), c = await cards('z08', state(7));
ok(/TSÜ/.test(a.tu) && !a.il && !a.nous, 'tu shows the Québec sound, il and nous do not: ' + a.tu); ok(!b.tu, 'not with the voice of France'); ok(/puh-TSEE/.test(c.petit), 'petit: ' + c.petit);

p = await boot({ st: state(20) }); await p.go('#/exam'); ok(/369/.test(p.text()) && /453/.test(p.text()) && /20 days/.test(p.text()), 'exam page has the scores and the rules');
await p.go('#/credits'); await p.wait(20); ok(p.text().length > 200, 'licences are there'); await p.go('#/search'); p.$('input').value = 'price'; p.$('input').dispatchEvent(new p.W.Event('input', { bubbles: true })); await p.wait(200); ok(/exam in plain words/.test(p.text()), 'search finds the exam page'); ok(!p.errs.length, 'no errors ' + p.errs[0]); p.close();
ok(lessons().slice(0, 4).every(l => l.phrases?.length === 2), 'two words in each of the first four lessons');
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
