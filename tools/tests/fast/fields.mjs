// Fields where French is written: a phone must not change the words into English ones, and the French letters are one tap away.
import { boot, state, ROOT } from './kit.mjs';
import fs from 'node:fs';
let bad = 0;
const ok = (x, what) => { if (!x) bad++; console.log(x ? 'ok ' : 'BAD', what); };
// Every field in the code, also those of pages that this test does not open
const wrong = []; let n = 0;
for (const f of fs.readdirSync(ROOT + '/js').filter(f => f.endsWith('.js'))) for (const m of fs.readFileSync(`${ROOT}/js/${f}`, 'utf8').matchAll(/<(?:input|textarea)\b[^\n]*?lang="fr"[^\n]{0,260}/g)) {
  const tag = m[0].split(/>\$\{|><\/|">/)[0]; if (/^<input type="(?:checkbox|radio|range)/.test(tag)) continue; n++; if (!/autocorrect="off"/.test(tag) || !/spellcheck="false"/.test(tag)) wrong.push(`${f}: ${tag.slice(0, 90)}`);
}
ok(n >= 14 && !wrong.length, `${n} fields for French, none of them corrected by the phone ${wrong.join(' / ')}`);
const p = await boot({ st: state(46, { settings: { teacher: 'device', theme: 'auto', rate: .9 } }), local: { 'tcf-french-hello': '1' } }), { $, $$, W } = p;
const tap = l => { const b = $$('[data-into]').find(x => x.dataset.l === l); const e = new W.Event('pointerdown', { bubbles: true, cancelable: true }); b.dispatchEvent(e); b.click(); return e.defaultPrevented; };
// The writing page: the letter goes in at the cursor, the words are counted and the draft is kept
await p.go('#/writing/t1/t1-1'); let f = $('#txt');
ok($$('[data-into="txt"]').length >= 12 && $('.accents').compareDocumentPosition(f) & 4, 'the letters stand above the text');
f.value = 'Salut Karim, je suis all hier'; f.setSelectionRange(24, 24); ok(tap('é') && f.value === 'Salut Karim, je suis allé hier', 'é goes in at the cursor, and the keyboard stays: ' + f.value);
ok(f.selectionStart === 25 && /6 words/.test($('#cnt').textContent), 'the cursor stands behind it and the words are counted: ' + $('#cnt').textContent);
ok(Object.keys(W.localStorage).some(k => k.startsWith('draft-') && W.localStorage.getItem(k).includes('allé')), 'the draft is kept');
tap('« '); ok(f.value.includes('allé« '), 'quotation marks too');
// The verbs: typed forms
await p.go('#/drill/verbs'); let i = 0; while (!$('#ans') && i++ < 12) { const c = $('[data-ch]'); if (c) c.click(); await p.wait(5); $('#next')?.click(); await p.wait(5); }
f = $('#ans'); ok(f && $$('[data-into="ans"]').length === 9, 'the verb drill has the letters');
if (f) { f.value = ''; tap('ç'); ok(f.value === 'ç', 'and they go into its field'); }
await p.go('#/write/wr01'); ok(!p.errs.length, 'no errors ' + (p.errs[0] || ''));
p.close(); { const q = await boot({ st: state(46), hash: '#/writing/1' }); await q.until('#txt'); const t = q.$('#txt'), w = 'Je suis allé à la fête hier'; t.value = w.normalize('NFD') + ', oui'; t.setSelectionRange(14, 14); t.dispatchEvent(new q.W.Event('input', { bubbles: true })); await q.wait(30);
  ok(t.value === w + ', oui' && t.selectionStart === 13 && /\b8 words/.test(q.text()), 'pasted text with split accents is made whole: ' + t.selectionStart + ' ' + q.text().match(/\d+ words, aim/)); q.close(); }
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
