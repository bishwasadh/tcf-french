// The dictionary: rarer words have a right meaning and a Nepali one, everyday words stay first, and the word page says where a meaning is from.   node tools/tests/fast/dictionary.mjs
import fs from 'node:fs'; import path from 'node:path'; import { boot, state, ROOT } from './kit.mjs';
let bad = 0; const ok = (c, m, x = '') => { if (!c) { bad++; console.log('BAD', m, x); } else console.log('ok ', m); };
const R = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/v2/dict.json'), 'utf8')).rows, by = w => R.find(r => r[0] === w), DEV = /[\u0900-\u097f]/;
const TY = ['m', 'f', 'mf', 'n', 'v', 'adj', 'adv', 'prep', 'conj', 'intj', 'pron', ''];
let e = R.filter(r => r.length !== 7 || !r[0] || !r[1].trim() || !TY.includes(r[3]) || ![0, 1, 2].includes(r[6])); ok(!e.length, 'every word has a meaning, a type and a source', e.slice(0, 3).join(' | '));
e = R.filter(r => DEV.test(r[1]) || (r[2] && !DEV.test(r[2]))); ok(!e.length, 'English in the English place, Nepali in the Nepali place', e.slice(0, 3).join(' | '));
ok(R.filter(r => !r[6] && !r[2]).length === 0, 'every everyday word has Nepali'); const own = R.filter(r => r[6] === 2); ok(own.length > 1400 && own.filter(r => !r[2]).length < 120, 'the rarer words written new have Nepali', own.filter(r => !r[2]).length);
for (const [w, en] of [['aléatoire', /random/], ['fiancée', /fiancée/], ['gendarme', /police/], ['usure', /wear/], ['abonné', /subscriber/], ['préservatif', /condom/], ['postuler', /apply for a job/], ['devis', /estimate/], ['licorne', /unicorn/]]) ok(en.test(by(w)?.[1] || ''), `${w} means ${by(w)?.[1]}`);

const p = await boot({ st: state(3) }); await p.go('#/search'); await p.until('#sq', 3000, 'the box');
const find = async q => { const i = p.$('#sq'); i.value = q; i.dispatchEvent(new p.W.Event('input', { bubbles: true })); await p.wait(40); return p.$$('.words .wfr').map(x => x.textContent.trim()); };
let L = []; for (let i = 0; i < 40 && !L.length; i++) L = await find('water'); ok(L[0] === 'eau', 'water is eau first', L.slice(0, 4).join());
for (const [q, w, top] of [['in', 'dans', 3], ['random', 'aléatoire', 3], ['condom', 'préservatif', 2], ['magnet', 'aimant', 2], ['चुम्बक', 'aimant', 2], ['subscriber', 'abonné', 2], ['to laugh', 'rire', 2], ['bread', 'pain', 1], ['kukur', 'chien', 3]]) { L = await find(q); ok(L.slice(0, top).includes(w), `${q} finds ${w}`, L.slice(0, 5).join()); }
await p.go('#/word/' + encodeURIComponent('usure')); await p.until('.wordcard', 3000, 'the word'); ok(/wear and tear/.test(p.text()) && /घिसाइ/.test(p.text()) && /written by AI/.test(p.text()) && !/Wiktionary/.test(p.text()), 'a word written new says so', p.text().slice(-200));
await p.go('#/word/' + encodeURIComponent('bannière')); await p.until('.wordcard', 3000, 'the word'); ok(/Wiktionary/.test(p.text()) && /The Nepali was written by AI/.test(p.text()), 'a meaning from Wiktionary keeps its credit', p.text().slice(-200));
ok(!p.errs.length, 'no errors', p.errs[0]); p.close(); console.log(bad ? `BAD ${bad}` : 'PASS'); process.exit(bad ? 1 : 0);
