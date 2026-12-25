// The writing check without the internet: which correction is chosen, what is shown as the reason, names, and the rough level.
// Each list is what LanguageTool answers for that text (rule, place, suggestions), shortened.
import fs from 'node:fs';
const ROOT = new URL('../../..', import.meta.url).pathname; let bad = 0; const ok = (x, what) => { if (!x) bad++; console.log(x ? 'ok ' : 'BAD', what); };
const S = await import(ROOT + 'js/sounds-like.js'), M = await import(ROOT + 'js/marking.js'); S.setHeardWords(JSON.parse(fs.readFileSync(ROOT + 'data/v2/heard.json')));
const spell = 'FR_SPELLING_RULE', E = ['acheté', 'achète', 'acheter', 'achevé'];
// answers = { word: [rule, suggestions] }; a word is reported wherever it stands
const ask = answers => async t => Object.entries(answers).flatMap(([w, [id, good]]) => [...t.matchAll(new RegExp(`(?<!\\p{L})${w}(?!\\p{L})`, 'gu'))].map(m => ({ offset: m.index, length: w.length, message: '', replacements: good.map(value => ({ value })), rule: { id, category: { id: id === spell ? 'TYPOS' : 'GRAMMAR' } } }))).sort((a, b) => a.offset - b.offset);
const mark = (t, a = {}) => M.markText(t, ask(a));

let r = await mark('Enfin, achete un bon manteau. J\'ai achete du pain.', { achete: [spell, E] });
ok(r.better === 'Enfin, achète un bon manteau. J\'ai acheté du pain.', 'achète or acheté: ' + r.better);
r = await mark('Mon sport prefere est le soccer. Je prefere le thé.', { prefere: [spell, ['préfère', 'préféré', 'réfère']] });
ok(r.better === 'Mon sport préféré est le soccer. Je préfère le thé.', 'préféré or préfère: ' + r.better);
r = await mark('Premierement, tu dois venir.\nMerci,\nOlena Kovalenko', { Premierement: [spell, ['Premièrement']], Olena: [spell, ['Elena']], Kovalenko: [spell, ['Kovalevsky']] });
ok(r.better.startsWith('Premièrement,') && r.better.endsWith('Olena Kovalenko'), 'a missing accent is no name, and a name stays: ' + r.better.replace(/\n/g, ' '));
r = await mark('Je suis content que tu veut venir.', { veut: ['ACCORD_R_PERS_VERBE', ['veux']], veux: ['SUBJ_SUBOR', ['veuilles']] });
ok(r.better.includes('tu veuilles') && r.mistakes.length === 1 && r.mistakes[0].good === 'veuilles' && r.mistakes[0].kind === 'subjunctive', 'the list and the corrected text say the same');
r = await mark('Il est tres fatigué et je suis 25 ans.'); ok(r.better.includes('très fatigué') && r.mistakes[0].title === 'Accent', 'très');
r = await mark('Il est très fatigue.', { très: ['TRES', ['vraiment']], fatigue: ['AUX_AVOIR', ['fatigué']] }); ok(r.better === 'Il est très fatigué.', 'très stays');
r = await mark('Les enfants joue au parc. Je travail beaucoup. J\'ai besoin un stylo.'); ok(r.better === 'Les enfants jouent au parc. Je travaille beaucoup. J\'ai besoin d\'un stylo.' && r.mistakes.every(m => m.why), 'our own rules: ' + r.better);
const D = JSON.parse(fs.readFileSync(ROOT + 'data/v2/writing-examples.json')).examples, lv = Object.entries(D).map(([k, x]) => [k, M.writingLevel(x.text, 0)]);
ok(lv.every(([, l]) => l && l.mark <= 12 && !l.level.some(x => /C/.test(x))), 'never above B2'); ok(lv.filter(([, l]) => l.level.at(-1) !== 'A2').length >= 27, 'the good examples are B1 or B2');
ok(M.writingLevel('Bonjour, je vais bien. Merci.', 0) === null, 'no level for a short text');
const weak = 'Bonjour je suis Sam. Je habite a Oshawa. Je travail dans un restaurant. Le matin je mange du pain. Le soir je regarde la télé. Mon ami est gentil. Il aime le soccer. Le samedi nous mange ensemble. Merci beaucoup.';
ok(M.writingLevel(weak, 8).mark <= 5, 'simple sentences with mistakes stay at A2 or below');
console.log(bad ? `PROBLEMS ${bad}` : 'PASS'); process.exit(bad ? 1 : 0);
