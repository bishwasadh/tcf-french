// All forms of a verb from its stems (data/v2/verbs.json, source tools/verbs-src.txt). tools/build_verbs.py makes the same forms to check the sentences.
// TIMES: key, plain name, French name, the grammar lesson with the rule.
export const TIMES = [['present', 'Now', 'présent', 'g10'], ['passe_compose', 'Past', 'passé composé', 'g33'], ['imparfait', 'Used to', 'imparfait', 'g50'], ['futur_proche', 'Going to', 'futur proche', 'g38'], ['futur', 'Will', 'futur simple', 'g83'], ['conditionnel', 'Would', 'conditionnel', 'g85'], ['subjonctif', 'After que', 'subjonctif', 'g87']];
export const SUBJ = ['je', 'tu', 'il/elle', 'nous', 'vous', 'ils/elles'];
const L = s => s.split(' '), AV = L('ai as a avons avez ont'), ET = L('suis es est sommes êtes sont'), AL = L('vais vas va allons allez vont'), SE = L('me te se nous vous se');
export const ENDS = { imparfait: L('ais ais ait ions iez aient'), futur: L('ai as a ons ez ont'), conditionnel: L('ais ais ait ions iez aient') };
const VOW = /^[aeiouyhàâéèêëîïôûœ]/i, me = (p, f) => (SE[p].length === 2 && VOW.test(f) ? SE[p][0] + "'" : SE[p] + ' ') + f;
const imp = (stem, end) => (end[0] === 'i' ? stem.replace(/ge$/, 'g').replace(/ç$/, 'c') : stem) + end;      // mangeais but mangions
const AGREE = [['', 'e'], ['', 'e'], ['', 'e'], ['s', 'es'], ['', 'e', 's', 'es'], ['s', 'es']], SHOW = ['(e)', '(e)', '(e)', '(e)s', '(e)(s)', '(e)s'];
export const core = v => v.inf.replace(/^(?:se |s')/, '');
// Verbs in -ayer have two right spellings: je paie and je paye, je paierai and je payerai. The first one is shown, both count.
export const twoWays = (v, t) => core(v).endsWith('ayer') && ['present', 'futur', 'conditionnel', 'subjonctif'].includes(t);
// The form for one person without je, tu ...: every right spelling. The first one is for a man, or for men.
export function spell(v, t, p) {
  if (t === 'passe_compose' && v.aux === 'a') return [`${AV[p]} ${v.pp}`];
  if (t === 'futur_proche') return [`${AL[p]} ${v.se ? me(p, core(v)) : v.inf}`];
  const F = t === 'passe_compose' ? AGREE[p].map(e => `${ET[p]} ${v.pp}${e}`) : [t === 'present' ? v.pres[p] : t === 'subjonctif' ? v.subj[p] : t === 'imparfait' ? imp(v.imp, ENDS[t][p]) : v.fut + ENDS[t][p]];
  if (twoWays(v, t) && F[0].includes('aie')) F.push(F[0].replace('aie', 'aye'));
  return v.se ? F.map(f => me(p, f)) : F;
}
// How a table shows it: allé(e), allé(e)s.
export const shown = (v, t, p) => (t === 'passe_compose' && v.aux === 'e' ? spell(v, t, p)[0].replace(/s$/, p === 3 || p === 5 ? '' : 's') + SHOW[p] : spell(v, t, p)[0]);
export const withSubj = (f, p, who = SUBJ[p]) => (who === 'je' && VOW.test(f) ? "j'" : who + ' ') + f;
// For the drill, the dictionary and the mistake list: six whole forms for each time, "il est allé / elle est allée".
export function fill(v) {
  for (const [t] of TIMES) v[t] = SUBJ.map((s, p) => {
    if (t !== 'passe_compose' || v.aux === 'a') return withSubj(spell(v, t, p)[0], p);
    const [m, f] = spell(v, t, p); return p === 2 ? `il ${m} / elle ${f}` : p === 5 ? `ils ${m} / elles ${f}` : p === 3 ? `nous ${m} / nous ${f}` : withSubj(m, p) + (p === 4 ? ' (e)(s)' : ' (e)');
  });
  if (v.aux === 'e') v.note = 'With être, the end follows the person: elle est partie, ils sont partis.';
  return v;
}
const third = w => ({ am: 'is', have: 'has', can: 'can', must: 'must', do: 'does' }[w] || (/(?:[sxo]|ch|sh)$/.test(w) ? w + 'es' : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : w + 's'));
// English for je, il, nous or ils: "I am going to speak", "they used to speak".
export function english(v, t, who = 'I') {
  const e = v.e[TIMES.findIndex(x => x[0] === t)]; if (who === 'I') return e;
  if (who === 'he') return t === 'present' || t === 'subjonctif' ? e.split(',')[0].replace(/\bI (\w+)/, (x, w) => 'he ' + third(w)) : e.replace(/\bI am\b/g, 'he is').replace(/\bI\b/g, 'he');
  if (t === 'present') return `${who} ${v.are || e.split(',')[0].slice(2)}`;
  return e.replace(/\bI am\b/g, who + ' are').replace(/\bI was\b/g, who + ' were').replace(/\bI\b/g, who);
}
