// node linked.mjs [list]   The sounds that are heard between two words, in the line "how to say it": un petit appartement = puh-TEET, le premier étage = pruh-MYEHR, but grand et petit = no sound between. The fixed phrase petit à petit is linked: puh-TEET ah puh-TEE.
// list = every such pair in the texts of the app, with its two lines, to read.
import { ROOT } from './kit.mjs'; import fs from 'node:fs';
let bad = 0; const ok = (c, w, x = '') => { if (!c) { bad++; console.log('BAD', w, x); } else console.log('ok ', w); };
const P = JSON.parse(fs.readFileSync(ROOT + '/data/v2/phon.json')), src = fs.readFileSync(ROOT + '/js/say.js', 'utf8'), from = src.indexOf('const tokens = fr'), to = src.indexOf('export function wordByWord');
const { en, ne } = new Function('phon', src.slice(from, to) + '; return { en: byWord, ne: nepLine };')(w => P.w[w] || null);
const T = { 'un petit appartement': ['puh-TEET ah-', 'पतित् आ'], 'mon petit ami': ['puh-TEET ah-MEE', 'पतित् आमि'], 'un bon hôtel': ['bohn oh-TEHL', 'बोन् ओतेल्'], 'un bon exemple': ['bohn ', 'बोन् '], 'un grand appartement': ['grahnt ah-', 'ग्राँत् आ'], 'le premier étage': ['pruh-MYEHR ay-', 'प्रम्येर् ए'], 'le dernier autobus': ['NYEHR oh-', 'न्येर् ओ'], 'le prochain arrêt': ['proh-SHEHN ah-', 'प्रोशेन् आ'], 'en plein air': ['plehn ehr', 'प्लेन् एर्'], 'de petits enfants': ['puh-TEEz ahn-', 'पतिज़् आँ'], 'de nouveaux amis': ['noo-VOHz ah-MEE', 'नुभोज़् आमि'], 'les amis': ['layz ah-MEE', 'लेज़् आमि'],
  // not joined
  'petit à petit': ['puh-TEET ah puh-TEE', 'पतित् आ पति'], 'grand et petit': ['grahn ay', 'ग्राँ ए'], 'bon en maths': ['bohn ahn', 'बोँ आँ'], 'un petit hasard': ['puh-TEE ', 'पति '], 'un bon café': ['bohn kah-', 'बोँ का'], 'il est petit, un peu': ['puh-TEE uhn', 'पति अँ'], 'le premier avril': ['pruh-MYAY ah-VREEL', 'प्रम्ये आभ्रिल्'], 'un petit garçon': ['puh-TEE gahr', 'पति गार्'] };
for (const [fr, [a, b]] of Object.entries(T)) ok(en(fr).includes(a) && ne(fr).includes(b), fr, [en(fr), ne(fr)]);
// The lines that were made before say it the same way.
const ready = Object.entries(P.t).filter(([k]) => /(^|[^\p{L}])(petit|bon|premier|dernier|prochain|plein) (?!à |au |en |et |ou |a |est |ont |un )[aeiouyàâéèêëîïôûœ]/iu.test(k)); ok(ready.length > 5 && ready.every(([, v]) => /(पतित्|बोन्|प्रम्येर्|प्लेन्|प्रोशेन्|न्येर्) /.test(v)), 'ready lines, too', ready.find(([, v]) => !/(पतित्|बोन्|प्रम्येर्|प्लेन्|प्रोशेन्|न्येर्) /.test(v)));
if (process.argv[2] === 'list') {
  const seen = new Set(), rx = /(?<![\p{L}])(petit|bon|premier|dernier|prochain|plein|ancien|grand|petits|grands|gros|bons|beaux|nouveaux|vieux|mauvais|premiers|derniers|prochains|anciens|plusieurs)\s+[aeiouyhàâéèêëîïôûœ][\p{L}'’]*/giu;
  const walk = o => { if (typeof o === 'string') { for (const m of o.matchAll(rx)) seen.add(m[0].toLowerCase()); } else if (o && typeof o === 'object') Object.values(o).forEach(walk); };
  for (const d of ['data', 'data/v2']) for (const f of fs.readdirSync(`${ROOT}/${d}`)) if (/\.json$/.test(f) && !/phon|voices|glossary|dict|files|heard/.test(f)) walk(JSON.parse(fs.readFileSync(`${ROOT}/${d}/${f}`, 'utf8')));
  for (const s of [...seen].sort()) console.log(s, '=>', en(s) || '-', ne(s));
}
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
