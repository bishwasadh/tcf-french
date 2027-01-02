// Compares what the speech checker heard with what the learner wanted to say, sound by sound.
// Words that sound the same (ces / c'est, allé / aller) are the same here: only the sound counts, never the spelling.
// One sign for each sound, see tools/build_heard.py: A = an, O = on, I = in, x = eu / e, y = u, u = ou, c = ch, j = j, Y = y in "yes".
let dict = null;
export function setHeardWords(j) { dict = new Map(); const a = (j?.w || '').split(' '); for (let i = 0; i + 1 < a.length; i += 2) dict.set(a[i], a[i + 1]); }
export const hasHeardWords = () => !!dict?.size;

const ONE = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize'];
const TEN = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante', 'soixante', 'quatre vingt', 'quatre vingt'];
export function numberWords(n) {
  if (n < 17) return ONE[n]; if (n < 20) return 'dix ' + ONE[n - 10];
  if (n < 100) { const t = Math.floor(n / 10), r = n % 10, big = t === 7 || t === 9; const u = big ? r + 10 : r; return TEN[t] + (u ? (r === 1 && t < 8 ? ' et ' : ' ') + numberWords(u) : ''); }
  if (n < 1000) return (n < 200 ? '' : ONE[Math.floor(n / 100)] + ' ') + 'cent' + (n % 100 ? ' ' + numberWords(n % 100) : '');
  if (n < 1e6) return (n < 2000 ? '' : numberWords(Math.floor(n / 1000)) + ' ') + 'mille' + (n % 1000 ? ' ' + numberWords(n % 1000) : '');
  return String(n).split('').map(d => ONE[d]).join(' ');
}
// The checker writes like a newspaper: 19:30, 7,50 $, 1er, 10 %, and the letter T for "thé". Here it becomes what was said. Some signs can be said in two ways
// (3:30 = trois heures trente, trois heures et demie; 0:45 = une heure moins le quart), so there can be more than one answer, the usual one first.
const NAMES = { B: 'bé', C: 'cé', D: 'dé', F: 'effe', G: 'gé', H: 'ache', J: 'ji', K: 'ka', L: 'elle', M: 'emme', N: 'enne', P: 'pé', Q: 'cu', R: 'erre', S: 'esse', T: 'té', V: 'vé', W: 'double vé', X: 'ixe', Z: 'zède' };
const MONEY = { $: 'dollars', '€': 'euros', '£': 'livres' }, hour = h => `${h} heure${+h > 1 ? 's' : ''}`;
const ABBR = { h: 'heures', Mme: 'madame', Mlle: 'mademoiselle' };      // as the lessons write them: 18 h 30, M. Roy
const nth = n => { const w = numberWords(n).replace(/vingts$/, 'vingt'); return n === 1 ? 'premier' : w.replace(/neuf$/, 'neuv').replace(/cinq$/, 'cinqu').replace(/e$/, '') + 'ième'; };
export function aloud(text) {
  const t = String(text).normalize('NFC').replace(/[\u00a0\u202f]/g, ' ').replace(/(\d) (?=\d{3}(?!\d))/g, '$1')
    .replace(/(\d+)(?:,(\d{1,2}))? ?([$€£])/g, (_, a, b, m) => `${a} ${MONEY[m]}${b && +b ? ' ' + (b.length < 2 ? b + '0' : +b) : ''}`).replace(/([$€£]) ?(\d+)/g, (_, m, a) => `${a} ${MONEY[m]}`)
    .replace(/\b(\d+) ?m ?(\d{2})\b/g, '$1 mètre $2').replace(/(?<![\p{L}'’])M\. (?=\p{Lu})/gu, 'monsieur ').replace(/(?<![\p{L}'’])(Mme|Mlle)(?!\p{L})/gu, (_, m) => (m === 'Mme' ? 'madame' : 'mademoiselle'))
    .replace(/(?<!\p{L})(\p{Lu})-(?=\p{Lu}(?!\p{L}))/gu, '$1 ')
    .replace(/(\d) ?%/g, '$1 pour cent').replace(/(\d) ?°C?/g, '$1 degrés').replace(/\b1(?:ère|re)\b/g, 'première').replace(/\b(\d{1,4})(?:er|ième|ème|e)(?!\p{L})/gu, (_, n) => nth(+n))
    .replace(/(?<![\p{L}'’.-])([B-DF-HJ-NP-TV-XZ])(?![\p{L}'’-]|\.(?!\s*$))/gu, (_, c) => NAMES[c]).replace(/\b(\d{1,2}) ?h ?(?=\d{2}\b)/g, '$1:').replace(/\b(\d{1,2}) ?h\b/g, '$1:00');
  const LESS = { 35: 'vingt-cinq', 40: 'vingt', 45: 'le quart', 50: 'dix', 55: 'cinq' }, noon = h => (+h % 24 === 0 ? 'minuit' : +h === 12 ? 'midi' : hour(h));
  const say = (half, quarter, une, comma, clock) => t.replace(/\b(\d{1,2}):(\d{2})\b/g, (_, h, m) => (clock && LESS[+m] ? `${noon(+h === 12 ? 1 : +h + 1)} moins ${LESS[+m]}` : (clock ? noon(h) : hour(h)) + (+m === 30 && half ? ' et demie' : +m === 15 && quarter ? ' et quart' : +m ? ' ' + (une && /^[02-5]1$/.test(m) ? numberWords(+m).replace(/un$/, 'une') : +m) : '')))
    .replace(/(dollars|euros) 50\b/g, comma ? '$1 et demi' : '$&').replace(/(\d+),(\d+)/g, (_, a, b) => (b === '5' && comma ? `${a} et demi` : `${a} virgule ${b}`)).replace(/\b(\d*[2-6]?1)(?= (?:heure|minute|personne|année|semaine))/g, (_, n) => (une ? numberWords(+n).replace(/un$/, 'une') : n));
  return [...new Set([say(0, 0, 1, 0), say(1, 1, 1, 1), say(0, 0, 0, 0), say(0, 0, 1, 0, 1), say(1, 1, 1, 1, 1)])];
}
// The words as the learner sees them. "j'ai" stays one word, "est-ce que" is est-ce + que.
export function wordsOf(text) {
  return String(text).normalize('NFC').replace(/[’`]/g, "'").replace(/(\d) (?=\d{3}\b)/g, '$1').match(/\d+|\p{L}+(?:['-]\p{L}+)*'?/gu) || [];
}
const SHORT = { c: 's', d: 'd', j: 'j', l: 'l', m: 'm', n: 'n', s: 's', t: 't', qu: 'k', jusqu: 'jysk', lorsqu: 'lorsk', puisqu: 'pwisk', quelqu: 'kelk', presqu: 'presk', chu: 'cy' };
// Rules for the words the list does not have.
const RULES = [[/^(monsieur)$/, 'mxsYx'], [/eaux?$/, 'o'], [/(ent|e|es)$/, ''], [/(er|ez)$/, 'e'], [/[tdpsxz]+$/, ''], [/eau/g, 'o'], [/ain|ein|aim|yn(?![aeiouy])|ym(?![aeiouy])|in(?![aeiouyéèêhn])|im(?![aeiouyéèêhm])|un(?![aeiouyéèêhn])/g, 'I'], [/ien(?![aeiouyéèên])/g, 'YI'], [/oin/g, 'wI'],
  [/(an|am|en|em)(?![aeiouyéèêàhnm])/g, 'A'], [/(on|om)(?![aeiouyéèêàhnm])/g, 'O'], [/oi/g, 'wa'], [/ou|oû/g, 'U'], [/œu|eu|oe/g, 'x'], [/au/g, 'o'], [/ai|ei|[éèêë]/g, 'E'], [/ill/g, 'iY'], [/ch|sch|sh/g, 'C'], [/ph/g, 'f'], [/gn/g, 'N'], [/qu|q/g, 'k'], [/g(?=[eéèêiyE])e?/g, 'J'], [/gu(?=[eiE])/g, 'g'], [/c(?=[eiyE])|ç/g, 's'], [/c/g, 'k'],
  [/(?<=[aeiouyEUxAOI])s(?=[aeiouyEUxAOI])/g, 'z'], [/u(?=[iE])/g, 'w'], [/[uù]/g, 'Q'], [/[ûü]/g, 'Q'], [/h/g, ''], [/e/g, 'x'], [/[îïy]/g, 'i'], [/ô/g, 'o'], [/[àâä]/g, 'a'], [/j/g, 'J'], [/([a-zA-Z])\1+/g, '$1'], [/i(?=[aoxEAO])/g, 'Y'], [/E/g, 'e'], [/U/g, 'u'], [/Q/g, 'y'], [/C/g, 'c'], [/J/g, 'j']];
const byRule = w => { let s = w; for (const [a, b] of RULES) s = s.replace(a, b); return s.replace(/[^a-zA-Z]/g, ''); };
const cache = new Map();
export function signs(word) {
  const w = word.toLowerCase(); let s = cache.get(w); if (s != null) return s;
  if (/^\d+$/.test(w)) s = numberWords(+w).split(' ').map(signs).join('');
  else if (dict?.has(w)) s = dict.get(w);
  else {
    const m = /^(\p{L}+)'(.*)$/u.exec(w);
    if (m) s = (SHORT[m[1]] ?? signs(m[1])) + (m[2] ? signs(m[2]) : ''); else if (w.includes('-')) s = w.split('-').map(signs).join(''); else s = byRule(w);
  }
  if (dict) cache.set(w, s); return s;
}

const VOWEL = /[aeiouyxAOI]/;
const NEAR = { 'iY': .3, 'uw': .3, 'yw': .3, 'IA': .8, 'AO': .8, 'ea': .9, 'ex': .8, 'sz': .7, 'cj': .7, 'fv': .7, 'pb': .7, 'td': .7, 'kg': .7, 'NY': .5, 'Gn': .4 };
const swap = (a, b) => (a === b ? 0 : NEAR[a + b] ?? NEAR[b + a] ?? 1);
const lost = c => (c === 'x' ? .15 : 1);                             // the e of "petit" often disappears
// Lines up two texts (line() one way of reading the numbers, compare() the best). Returns the wanted words, each with: err (how much was different), heard (the words heard at that place), diffs [wanted sound, heard sound].
export function compare(wanted, heard) {
  const cost = L => L.reduce((a, w) => a + w.err, 0), H = aloud(typeof heard === 'string' ? heard : heard.map(x => x.w).join(' ')).map(h => line(wanted, h)); return H.reduce((a, b) => (cost(b) < cost(a) - .01 ? b : a));
}
function line(wanted, heard) {
  const W = wordsOf(wanted).map((w, i, L) => ({ w, s: signs(w === 'M' ? /^\p{Lu}\p{Ll}/u.test(L[i + 1] || '') && L[i - 1]?.length !== 1 ? 'monsieur' : 'emme' : ABBR[w] || NAMES[w] || w), err: 0, diffs: [], at: new Set() })), H = wordsOf(heard);
  const a = [], b = []; W.forEach((x, k) => [...x.s].forEach((c, i) => a.push({ c, k, end: i === x.s.length - 1, start: !i }))); H.forEach((w, k) => { const s = signs(w); [...s].forEach((c, i) => b.push({ c, k, end: i === s.length - 1, start: !i })); });
  // A liaison (z, t, n before a vowel) or a repeated schwa is no mistake.
  const extra = j => { const c = b[j].c; return c === 'x' ? .15 : 'ztn'.includes(c) && (b[j].end || b[j].start) && b[j + 1] && VOWEL.test(b[j + 1].c) ? .3 : 1; };
  const n = a.length, m = b.length, D = Array.from({ length: n + 1 }, () => new Float32Array(m + 1));
  for (let i = 1; i <= n; i++) D[i][0] = D[i - 1][0] + lost(a[i - 1].c); for (let j = 1; j <= m; j++) D[0][j] = D[0][j - 1] + extra(j - 1);
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) D[i][j] = Math.min(D[i - 1][j - 1] + swap(a[i - 1].c, b[j - 1].c), D[i - 1][j] + lost(a[i - 1].c), D[i][j - 1] + extra(j - 1));
  let i = n, j = m; const put = (k, e, d) => { W[k].err += e; if (e >= .5) W[k].diffs.unshift(d); };
  while (i > 0 || j > 0) {
    const c = D[i][j], near = (x, y) => Math.abs(x - y) < 1e-4;
    if (i && j && near(c, D[i - 1][j - 1] + swap(a[i - 1].c, b[j - 1].c))) { put(a[i - 1].k, swap(a[i - 1].c, b[j - 1].c), [a[i - 1].c, b[j - 1].c]); W[a[i - 1].k].at.add(b[j - 1].k); i--; j--; }
    else if (i && near(c, D[i - 1][j] + lost(a[i - 1].c))) { put(a[i - 1].k, lost(a[i - 1].c), [a[i - 1].c, '']); i--; }
    else { const e = extra(j - 1); if (i && i < n && a[i - 1].k === a[i].k) { put(a[i - 1].k, e, ['', b[j - 1].c]); W[a[i - 1].k].at.add(b[j - 1].k); } else if (i && b[j - 1].k === [...W[a[i - 1].k].at][0]) put(a[i - 1].k, e, ['', b[j - 1].c]); j--; }
  }
  for (const x of W) { const L = Math.max(2, x.s.length); x.heard = [...x.at].sort((p, q) => p - q).map(k => H[k]).join(' '); x.ok = x.err < .5 ? 'yes' : x.err <= 1 && x.err / L <= .5 && x.at.size ? 'near' : 'no'; delete x.at; }
  return W;
}
