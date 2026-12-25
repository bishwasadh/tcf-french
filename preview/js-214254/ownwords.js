// The rules of the writing exam that have nothing to do with grammar: the length, your own words, and what every text of this kind needs.
// The exam makers' handbook (September 2026) says that a text which is too short, too long, copied or learned by heart can put the whole writing part below A1.
// Everything here runs on the device: nothing is sent, and it works offline.
import { esc, wc } from './ui.js';
import { icon } from './icons.js';

const WORD = /[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu;
const split = t => [...String(t || '').matchAll(WORD)].map(m => ({ w: m[0].toLowerCase().replace(/’/g, "'"), at: m.index, end: m.index + m[0].length }));
// The longest parts of `text` that stand word for word in `source`, at least `n` words long: [{ at, end, n, part }].
export function copied(text, source, n = 5) {
  const T = split(text), S = split(source).map(x => x.w), out = []; if (T.length < n || S.length < n) return out;
  const where = {}; S.forEach((w, i) => { (where[w] ||= []).push(i); });
  for (let i = 0; i + n <= T.length;) {
    let best = 0; for (const j of where[T[i].w] || []) { let k = 1; while (i + k < T.length && j + k < S.length && T[i + k].w === S[j + k]) k++; best = Math.max(best, k); }
    if (best >= n) { out.push({ at: T[i].at, end: T[i + best - 1].end, n: best, part: text.slice(T[i].at, T[i + best - 1].end) }); i += best; } else i++;
  }
  return out;
}
export const FROM_TASK = 8, FROM_EXAMPLE = 9;      // so many words in a row are not chance any more (the 164 examples of the app stay below: tools/tests/fast/ownwords.mjs)
// Is one part taken over? { from: 'task' | 'example', part } or null
export function takenOver(text, { task = '', examples = [] } = {}) {
  const a = copied(text, task, FROM_TASK).sort((x, y) => y.n - x.n)[0]; if (a) return { from: 'task', part: a.part };
  const b = examples.flatMap(e => copied(text, e, FROM_EXAMPLE)).sort((x, y) => y.n - x.n)[0]; return b ? { from: 'example', part: b.part } : null;
}
const low = t => t.toLowerCase().replace(/’/g, "'").replace(/\s+/g, ' ').trim();
const AD = /annonce|affiche|petit mot/, HELLO = /^(bonjour|bonsoir|salut|cher|chère|chers|chères|coucou|allô|madame|monsieur|à qui)/, BYE = /(à (très )?bientôt|à (très|tout) (vite|de suite)|à tout à l'heure|à ce soir|bonne chance|bon courage|prenez soin|prends soin|amitiés|réponds-moi|écri(s|vez)-moi|viens me voir|à demain|à plus|à la prochaine|cordialement|salutations|merci|bonne (journée|soirée|semaine|fin)|bises?|bisous|je t'embrasse|amicalement|bien à (vous|toi)|au plaisir|tu viens \?|à (lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)|en espérant|dans l'attente|au revoir)/;
const MINE = /(je pense|je crois|je trouve|je dirais|j'estime|je soutiens|je conseille|à mon avis|à mon sens|à mes yeux|selon moi|d'après moi|pour moi|pour ma part|quant à moi|en ce qui me concerne|personnellement|je suis (plutôt |plus |tout à fait )?(d'accord|pour|contre|proche|convaincue?|sûre?|favorable)|je (préf|partage|propose|choisi|reconnais)|me semble|proche d|mon (opinion|avis)|en conclusion|pour conclure|pour finir|en définitive|il faut)/;
const SIDES = [/(d'un côté|d'une part|premier|première|document 1|certaine?s|les uns|une personne|l'un |partisans|beaucoup de (gens|personnes)|les deux)/, /(de l'autre|d'autre part|d'un autre côté|deuxième|second|document 2|d'autres|les autres|l'autre|au contraire|à l'inverse|adversaires|par contre|cependant|les deux)/];
// The lines of the box: [{ ok: true | false | null, text, part }]. null = a tip, not a mistake. usesBoth = tu and vous in one text (v2.js knows how to count that). counted = the page already says that the length is right.
export function examRules(text, { id = '', min = 0, max = 0 } = {}, { task = '', examples = [], usesBoth = false, counted = false } = {}) {
  const n = wc(text), t = low(text), out = []; if (!n) return out;
  if (min) out.push(n < min ? { ok: false, text: `${n} words, and the task asks for ${min} at least. In the exam, one text that is too short can put your whole writing part below A1.` }
    : n > max ? { ok: false, text: `${n} words, and the task allows ${max}. Take out a sentence or two: in the exam, too long can cost you as much as too short.` } : counted ? null : { ok: true, text: `${n} words, inside ${min} to ${max}.` });
  const c = takenOver(text, { task, examples });
  out.push(!c ? { ok: true, text: 'Your own words: no long part comes from the task.' } : c.from === 'task' ? { ok: false, text: 'These words stand in the task like this. In the exam, copied sentences do not count, so say it another way:', part: c.part }
    : { ok: false, text: 'These words stand in the example like this. A text learned by heart does not count in the exam, so change them:', part: c.part });
  if (usesBoth) out.push({ ok: false, text: 'You use both tu and vous. Choose one of them for the whole text.' });
  if (id === 't1' && !AD.test(low(task))) {
    if (!HELLO.test(t)) out.push({ ok: null, text: 'A message starts with a greeting: Bonjour, Salut, Madame, Monsieur.' });
    if (!BYE.test(t.slice(-160))) out.push({ ok: null, text: 'A message ends with a goodbye: Merci, À bientôt, Bonne journée.' });
  }
  if (id === 't3' && n >= 40) {
    if (!SIDES.every(r => r.test(t))) out.push({ ok: null, text: 'Say first what both documents think: Certains pensent que …, d’autres disent que …' });
    if (!MINE.test(t)) out.push({ ok: null, text: 'Then give your own opinion: À mon avis …, je pense que …' });
  }
  return out.filter(Boolean);
}
export function rulesHtml(text, task, more) {
  const L = examRules(text, task, more); if (!L.length) return '';
  return `<section class="exrules"><b>The exam's rules</b><ul>${L.map(x => `<li class="${x.ok === true ? 'ok' : x.ok === false ? 'no' : 'idea'}">${icon(x.ok === true ? 'check' : x.ok === false ? 'cross' : 'bulb')}<span><span class="vh">${x.ok === true ? 'Right: ' : x.ok === false ? 'To repair: ' : 'Tip: '}</span>${esc(x.text)}${x.part ? ` <q lang="fr">${esc(x.part)}</q>` : ''}</span></li>`).join('')}</ul></section>`;
}
