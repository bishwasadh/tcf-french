// The page with the checked text: the number in the heading is the number of mistakes in the list, also when the second look finds more.
import { boot, state } from './kit.mjs';
let bad = 0; const ok = (x, what) => { if (!x) bad++; console.log(x ? 'ok ' : 'BAD', what); };
const p = await boot({ st: state(46, { settings: { teacher: 'device', theme: 'auto', rate: .9 } }), local: { 'tcf-french-hello': '1' } }), real = p.W.fetch;
let say = () => []; p.W.fetch = async (u, o) => (/languagetool/.test(String(u)) ? { ok: true, status: 200, json: async () => ({ matches: say(new URLSearchParams(o.body).get('text')).map(([w, good, t]) => ({ offset: t.indexOf(w), length: w.length, message: '', replacements: [{ value: good }], rule: { id: 'AGREEMENT', category: { id: 'CAT_GRAMMAIRE' } } })) }) } : real(u, o));
Object.defineProperty(p.W.navigator, 'onLine', { value: true, configurable: true });
async function check(text, f) { say = f; await p.go('#/today'); await p.go('#/writing/t1'); p.$('#txt').value = text; p.$('#txt').dispatchEvent(new p.W.Event('input')); p.click('#ltOut [data-check]'); await p.until('#ltOut .fb'); return [p.$('.fb-h').textContent, p.$$('.fb-list > li').length]; }
let [h, n] = await check('Je mange une pommes rouge avec mes ami.', t => [...(t.includes('une pommes') ? [['pommes', 'pomme', t]] : [['mes ami', 'mes amis', t]].filter(() => !t.includes('mes amis')))]);
ok(h === '2 things to fix' && n === 2, `one mistake at once, one in the second look: "${h}", ${n} in the list`);
[h, n] = await check('Je mange une pomme rouge ce soir.', () => []); ok(h === 'The checker found no mistakes' && !n, 'a right text: ' + h);
ok(!p.errs.length, 'no errors ' + (p.errs[0] || '')); console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
