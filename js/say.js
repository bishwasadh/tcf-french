// How to say it (English style + Devanagari), word-by-word help, and the optional "Try saying it" panel.
import { state, save } from './store.js';
import { C } from './content.js';
import { speak, stop, hasTeachers, listen, srAvailable, isStandalone, isIOS, safariUrl, similarity, norm, setPace, playAside, isSounding, inRow, respeak, lastHeard } from './speech.js';
import { $, esc } from './ui.js';
import * as REC from './recorder.js';
import { sentencePanel } from './feedback.js';
import { canHear, hearReady } from './hear.js';
import { lookup, sayText } from './tap.js';

const phon = w => C.v2.phon?.w?.[w] || null;
// Numbers in words, 0 to 999,999. The drills use them, and a sentence with digits needs them for its sound line.
export const U = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'];
const T = { 2: 'vingt', 3: 'trente', 4: 'quarante', 5: 'cinquante', 6: 'soixante' };
function below100(n) {
  if (n < 20) return U[n];
  const t = Math.floor(n / 10), u = n % 10;
  if (t < 7) return T[t] + (u === 0 ? '' : u === 1 ? ' et un' : '-' + U[u]);
  if (t === 7) return 'soixante' + (u === 1 ? ' et onze' : '-' + U[10 + u]);
  if (t === 8) return u === 0 ? 'quatre-vingts' : 'quatre-vingt-' + U[u];
  return 'quatre-vingt-' + U[10 + u];
}
export function numFr(n) {
  if (n < 100) return below100(n);
  if (n < 1000) {
    const h = Math.floor(n / 100), r = n % 100;
    const head = h === 1 ? 'cent' : U[h] + ' cent' + (r === 0 ? 's' : '');
    return r ? head + ' ' + below100(r) : head;
  }
  const k = Math.floor(n / 1000), r = n % 1000;
  const head = k === 1 ? 'mille' : numFr(k) + ' mille';
  return r ? head + ' ' + numFr(r) : head;
}
// An hour and a minute are feminine: 21 h is "vingt et une heures", 14 h 01 "quatorze heures une".
export const feminine = s => s.replace(/(^|[ -])un$/, '$1une');
// "J'ai 30 ans" sounds like "j'ai trente ans". A long number that the list of sounds does not have is read in two parts.
const inWords = n => numFr(+n).split(' ').map(w => (phon(w) || !w.includes('-') ? w : w.replace(/^(vingt|trente|quarante|cinquante|soixante|quatre-vingt)-/, (_, t) => (t === 'quatre-vingt' ? 'quatre-vingts ' : t + ' ')))).join(' ');
export const spelled = fr => (!/\d/.test(fr) ? fr : fr.replace(/\b1er\b/g, 'premier').replace(/\b(\d{1,2}) ?h(?: ?(\d{2}))?(?!\p{L})/gu, (_, h, m) => `${+h === 1 ? 'une heure' : feminine(inWords(h)) + ' heures'}${+m ? ' ' + feminine(inWords(m)) : ''}`).replace(/(\d) ?\$/g, '$1 dollars').replace(/(\d) ?%/g, '$1 pour cent').replace(/\d+/g, n => (n.length < 7 ? inWords(n) : n)));
const nep = (fr, own) => (/\d/.test(fr) && nepBy(spelled(fr), own)) || C.v2.phon?.t?.[fr] || phon(fr.toLowerCase())?.[1] || nepBy(fr, own);
// "bon" and "bonne" both read BOHN. The n of a nose sound is written small now, a small raised n, and an n that is said stays big. The line in Devanagari knows which is which (ँ or न): both have their n's in the same order.
// Without that line, or when it has another number of them: the last n of "ahn", "ohn", "uhn", "an".
export function nosed(en, ne = '') {
  const at = [...en.replace(/\([^)]*\)/g, m => ' '.repeat(m.length)).matchAll(/n/gi)].map(m => m.index), t = ne.match(/[ँंङनञण]/g) || [], sure = t.length === at.length, small = new Set(at.filter((i, k) => (sure ? /[ँं]/.test(t[k]) : /[A-ZÜ]{2}|-/.test(en) && /(ah|oh|uh|(^|[^aeou])a)$/i.test(en.slice(0, i)) && !/^[aeiouüy]/i.test(en.slice(i + 1)))));
  let out = '', from = 0; for (const i of small) { out += esc(en.slice(from, i)) + `<sup>${en[i]}</sup>`; from = i + 1; } return out + esc(en.slice(from));
}
// One plain line about it, on the first screens that show such an n.
export function noseHint(L) {
  if ((state.settings.pron || 'both') === 'ne' || !L.some(([fr, pron]) => pronHtml(fr, pron).includes('<sup>'))) return ''; let n = 0; try { n = +localStorage.getItem('tcf-french-nose') || 0; if (n < 4) localStorage.setItem('tcf-french-nose', n + 1); } catch { }
  return n < 4 ? '<p class="small muted nosehint">A small raised <b>n</b>: the sound goes through your nose, and you don\'t say the n.</p>' : '';
}
// pron = the hand-written English style, if there is one. Settings: both (default) / en / ne.
// own = the learner wrote a part of it: a word the app does not know, like a name, stays as it is.
// One word, one line, everywhere in the app: the line made from phon.json wins over one that was written by hand (pron), which is only used where a word is missing there and for single letters.
// "le client / la cliente" and "être — je suis" are said in parts; "(m.)" is not said.
export function soundLine(fr, pron = '', own = false) {
  const t = String(fr).replace(/\s+\([^)]*\)/g, ''); if (pron && (/^\p{L}{1,2}$/u.test(t) || /[(…]/.test(t))) return pron;
  const one = s => phon(s.toLowerCase())?.[0] || byWord(spelled(s)), L = t.split(/\s+[/—]\s+/).map(one);
  return L.every(Boolean) ? L.join(' / ') : pron || byWord(spelled(t), own);
}
export function pronHtml(fr, pron, own = false) {
  const m = state.settings.pron || 'both'; const en = own === 'letter' ? pron : soundLine(fr, pron, own); const ne = nep(String(fr), own);
  return `<div class="pron">${m !== 'ne' || !ne ? (en ? `<span>${nosed(en, ne)}</span>` : '') : ''}${m !== 'en' && ne ? `<span lang="ne">${esc(ne)}</span>` : ''}</div>`;
}
// The meaning in Nepali, under the English one, or behind it in a line of text (row). data/v2/nepali.json has every word card (tools/build_nepali.py). Profile > Meanings turns it off.
export function neHtml(fr, row = false, own = '') {      // own = the meaning that a saved word brings along (tap.js)
  const ne = state.settings.mean === 'en' ? '' : C.v2.nepali?.w?.[fr] || own;
  return ne ? `<span class="nemean${row ? ' inrow' : ''}" lang="ne">${esc(ne)}</span>` : '';
}
// In Québec, t and d change before the sounds "ee" and "ü": tu = tsü, midi = mee-DZEE. Shown on the card of a new word, unless the voice is set to France.
export function quebecHtml(fr, pron) {
  if (state.settings.accent === 'fr' || !pron || !/[td][iuyîû]/i.test(fr)) return '';
  pron = soundLine(fr, pron); const qc = pron.replace(/[td](?=ee|ü|y)/gi, c => c + (c === c.toLowerCase() ? (c === 't' ? 's' : 'z') : c === 'T' ? 'S' : 'Z'));
  return qc === pron ? '' : `<p class="small muted qcsay">🍁 In Québec you often hear <b>${nosed(qc, nep(fr))}</b></p>`;
}
// Woman or man. One listener in app.js handles every pair of buttons (data-teacher).
const teacherHtml = open => !hasTeachers() || state.settings.accent === 'fr' ? '' : `<div class="teacher" role="group" aria-label="Voice" ${open ? '' : 'hidden'}>${[['w', 'Woman'], ['m', 'Man']].map(([k, n]) => `<button data-teacher="${k}" aria-pressed="${(state.settings.teacher || 'w') === k}">${n}</button>`).join('')}</div>`;
// "Slow ——o—— Fast", on every screen with sound (owner, 2026-12-25). It is one setting for the whole app: state.settings.pace. The tests have none, so they stay like the exam.
//   voice: false = no button for woman / man · open: true = woman / man always visible · stick: true = stays at the top of a long page
//   replay: what to press when the slider was let go and nothing is playing (without it: #hear, then the last sound of this screen, then "bonjour")
const LOW = .5, HIGH = 1.3, spot = v => ((v - LOW) / (HIGH - LOW)).toFixed(3), paceNow = () => state.settings.pace || 1;
let voiceOpen = false;         // stays open or closed while you go through a lesson
export function speedHtml({ voice = true, open = false, stick = false, replay = '' } = {}) {
  const v = paceNow(), who = voice ? teacherHtml(open || voiceOpen) : '';
  return `<div class="speed ${stick ? 'stick' : ''}" role="group" aria-label="Sound speed"><button type="button" data-step="-0.1" aria-label="Slower sound">Slow</button><span class="slide" style="--p:${spot(v)}"><input type="range" data-pace min="${LOW}" max="${HIGH}" step="0.1" value="${v}" ${replay ? `data-replay="${replay}"` : ''} aria-label="Sound speed" aria-valuetext="${v} times"><output aria-hidden="true">${v}×</output></span><button type="button" data-step="0.1" aria-label="Faster sound">Fast</button>${who && !open ? `<button type="button" class="vbtn" data-voices aria-expanded="${voiceOpen}">Voice</button>` : ''}</div>${who}`;
}
// For the bar with the right answer, when the answer is said out loud and the screen has no slider yet.
export const barSpeed = () => (document.querySelector('#view [data-pace]') ? '' : speedHtml());
export function showPace() { const v = paceNow(); document.querySelectorAll('[data-pace]').forEach(s => { s.value = v; s.setAttribute('aria-valuetext', `${v} times`); s.parentNode.style.setProperty('--p', spot(v)); s.nextElementSibling.textContent = v + '×'; }); }
function setSpeed(v) { state.settings.pace = Math.round(Math.max(LOW, Math.min(HIGH, v)) * 10) / 10; setPace(state.settings.pace); showPace(); }
// Let go of the slider: you always hear the new speed. A clip that is playing changed with it already, a list that plays by itself goes on with it.
const RUNNING = '.playing,.turning,.bub.now,.dturn.on,#fauto[aria-pressed=true]';
function hearSpeed(s) {
  save(); if (isSounding()) return respeak(); if (document.querySelector(RUNNING)) return;
  const b = s.closest('.sheet')?.querySelector('[data-say]') || document.querySelector(s.dataset.replay || '#hear');
  if (b && !b.disabled) return b.click(); if (inRow()) return;
  const again = lastHeard(s); if (again) again(); else speak('bonjour', { rate: .85 });
}
document.addEventListener('input', e => { if (e.target.matches?.('[data-pace]')) setSpeed(Number(e.target.value)); });
document.addEventListener('change', e => { const s = e.target; if (!s.matches?.('[data-pace]')) return; setSpeed(Number(s.value)); if (!s.matches(':focus-visible')) s.blur(); hearSpeed(s); });      // blur: the keys of the page (Space, 1 to 4) work again
document.addEventListener('click', e => {
  const b = e.target.closest?.('[data-step]'); if (b) { const was = paceNow(); setSpeed(was + Number(b.dataset.step)); return hearSpeed(b.parentNode.querySelector('[data-pace]')); }
  const o = e.target.closest?.('[data-voices]'); if (o) { voiceOpen = !voiceOpen; document.querySelectorAll('[data-voices]').forEach(x => { x.setAttribute('aria-expanded', voiceOpen); const t = x.parentNode.nextElementSibling; if (t?.matches('.teacher')) t.hidden = !voiceOpen; }); }
});
const tokens = fr => fr.split(/\s+/).map(w => w.replace(/^[«"(]+|[»".,!?:;)…]+$/g, '')).filter(w => /\p{L}/u.test(w));
const EL = { j: 'zh', n: 'n', d: 'd', l: 'l', qu: 'k', s: 's', m: 'm', t: 't', jusqu: 'zhüs-K', lorsqu: 'lohrs-K', puisqu: 'pü-ees-K' };   // j'habite = zh + habite
const wordEn = w => { const m = /^(j|n|d|l|qu|s|m|t|jusqu|lorsqu|puisqu)['’](.+)$/.exec(w); return phon(w)?.[0] || (m && phon(m[2]) ? EL[m[1]] + phon(m[2])[0] : null); };
// Words that sound different next to some other words: tous les jours = too, en plus = plüs, dix minutes = dee, neuf heures = nuhv, les amis = layz. was, next: the words around it; next is empty after a comma.
// Checked with the Office québécois de la langue française ("Contextes de liaisons obligatoires", "Prononciation de vingt"): petit à petit, tout à coup, quant à, deux heures, vingt et un.
// The last letter is heard in front of a vowel, but never before et, ou, onze, oui or an "aspirated" h. The same lists are in tools/phon_join.py.
const LINK = Object.fromEntries([['t', 'quant tout'], ['z', 'les des aux ces mes tes ses nos vos leurs nous vous ils elles chers deux trois dans sans chez très plus'], ['n', 'un en on mon ton son'], ['t', 'est quand vingt cent grand'], ['z', 'petits grands gros bons beaux nouveaux vieux mauvais premiers derniers prochains anciens plusieurs']].flatMap(([c, L]) => L.split(' ').map(w => [w, c])));
const ALONE = /^(?:(?:et|ou|onze|onzième|oui|huit|huitième|hiérarchie|hasard|haricots?|héros|haut|haute|hauts|hautes|hauteur|hockey|hamburgers?|honte|hors|halls?|halte|hausse|haine|harcèlement|homards?|housse|huées?|hublot|hibou|hâte)$|handicap|hollandais|hongrois|y(?!eux$|vette$|ves$)\p{L})/u;
const APART = /^(?:(?:nous|vous|ils|elles|un|on) (?:à|au|aux|en)|(?:ils|elles) aussi|son est|plus (?:à|au|aux|il|elle|on|un|une))$/;
// Words like petit, bon and premier stand before a noun and are said like petite, bonne and première there: un petit appartement, le premier étage. Grand and the words for many get one more sound. Not before small words: petit à petit, grand et beau.
const SHE = { petit: 'petite', bon: 'bonne', premier: 'première', dernier: 'dernière', prochain: 'prochaine', plein: 'pleine', ancien: 'ancienne' }, NOUN = new Set([...Object.keys(SHE), ...'grand petits grands gros bons beaux nouveaux vieux mauvais premiers derniers prochains anciens plusieurs'.split(' ')]);
const SMALL = /^(?:à|au|aux|en|avec|est|était|étaient|ont|a|ai|as|avait|avaient|aura|il|ils|elle|elles|on|un|une|après|avant|aussi|alors|ici|encore|entre|assez|y|où|août|avril|octobre)$/;
const linked = (w, next) => /^(vingt et|eux autres|petit à)$|^comment allez/.test(`${w} ${next}`) || !(NOUN.has(w) && SMALL.test(next)) && /^[aeiouyhàâéèêëîïôûœ]/.test(next) && !ALONE.test(next) && !APART.test(`${w} ${next}`);
const beside = (w, was, next) => (w === 'tous' && /^(les|ces|mes|tes|ses|nos|vos|leurs)$/.test(next) ? 'too' : w === 'sens' && /^(me|te)$/.test(was) ? 'sahn' : w === 'plus' && was === 'en' ? 'plüs' : /^(dix-)?neuf$/.test(w) && /^(heures|ans)$/.test(next) ? (w === 'neuf' ? 'nuhv' : 'deez-NUHV')
  : (w === 'six' || w === 'dix') && linked(w, next) ? (w === 'six' ? 'seez' : 'deez') : (w === 'six' || w === 'dix') && /^[bcdfgjklmnpqrstvwxz]/.test(next) ? (w === 'six' ? 'see' : 'dee') : '');
const she = (w, next) => (SHE[w] && (next !== 'à' || w === 'petit') && linked(w, next) ? SHE[w] : w);
const tie = w => (/^(?:eux|.+-(?:deux|trois))$/.test(w) ? 'z' : w === 'comment' ? 't' : '') || LINK[w] || LINK[w.replace(/^(?:j|n|d|l|qu|s|m|t|c|jusqu|lorsqu|puisqu)['’]/, '')];     // c'est un, d'un ami, j'en ai
const byWord = (fr, own) => {
  const raw = fr.toLowerCase().replace(/\s+(?=[?!:;»])/g, '').split(/\s+/).filter(w => /\p{L}/u.test(w)); const p = tokens(fr.toLowerCase()).map((w, i, T) => { const next = raw[i].endsWith(w) ? T[i + 1] || '' : ''; const x = beside(w, T[i - 1], next) || wordEn(she(w, next)) || (own ? w : null); return x && (x.includes('-') ? x : x.toLowerCase()) + (tie(w) && !(w === 'plus' && T[i - 1] === 'en') && (w !== 'comment' || next.startsWith('allez')) && linked(w, next) ? tie(w) : ''); });
  return p.length && p.every(Boolean) ? p.join(' ') : '';
};
// The same in Devanagari, for a sentence that has no line of its own. Like tools/phon_join.py.
const SIGN = { 'अ': '', 'आ': 'ा', 'इ': 'ि', 'ई': 'ी', 'उ': 'ु', 'ऊ': 'ू', 'ए': 'े', 'ऐ': 'ै', 'ओ': 'ो', 'औ': 'ौ' }, HALF = '्', FIRST = { j: 'झ़', n: 'न', d: 'द', l: 'ल', qu: 'क', s: 'स', m: 'म', t: 'त', c: 'स', jusqu: 'झ़्युस्क', lorsqu: 'लोर्‍स्क', puisqu: 'प्युइस्क' }, TIE = { z: 'ज़' + HALF, n: 'न' + HALF, t: 'त' + HALF };
const BESIDE = { too: 'तु', sahn: 'साँ', 'plüs': 'प्ल्युस्', nuhv: 'नभ्', 'deez-NUHV': 'दिज़्नभ्', seez: 'सिज़्', deez: 'दिज़्', see: 'सि', dee: 'दि' };
const wordNe = w => { const m = /^(j|n|d|l|qu|s|m|t|c|jusqu|lorsqu|puisqu)['’](.+)$/.exec(w), x = m && phon(m[2])?.[1]; return phon(w)?.[1] || (x ? FIRST[m[1]] + (x[0] in SIGN ? SIGN[x[0]] + x.slice(1) : HALF + x) : ''); };
const nepBy = (fr, own) => (tokens(fr).length < 2 && !/['’]/.test(fr) ? '' : nepLine(fr, own));
function nepLine(fr, own) {
  const raw = fr.toLowerCase().replace(/\s+(?=[?!:;»])/g, '').split(/\s+/).filter(w => /\p{L}/u.test(w)), T = tokens(fr.toLowerCase());
  const p = T.map((w, i) => { const next = raw[i].endsWith(w) ? T[i + 1] || '' : '', x = BESIDE[beside(w, T[i - 1], next)] || wordNe(she(w, next)) || (own ? w : ''); return x && x + (tie(w) && !(w === 'plus' && T[i - 1] === 'en') && (w !== 'comment' || next.startsWith('allez')) && linked(w, next) ? TIE[tie(w)] : ''); });
  return p.every(Boolean) ? p.join(' ') : '';
}
export function wordByWord(fr) {
  const t = tokens(fr); if (t.length < 2) return '';
  return `<details class="wbw"><summary>Word by word</summary><div>${t.map(w => { const L = lookup(w); return `<button data-w="${esc(w)}"><b lang="fr">${esc(w)}</b><span>${esc((L.en || '').split(/[,(;]/)[0].trim() || '–')}</span></button>`; }).join('')}</div></details>`;
}
export const wireWords = root => root.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { stop(); speak(b.dataset.w, { rate: .7 }); });

// Did the phone hear the right thing? Words that sound the same (il / ils) and digits (15 / quinze) count as right.
const soundOf = s => tokens(s.toLowerCase().replace(/’/g, "'")).map(w => phon(w)?.[1] || norm(w)).join('');
export function understood(heard, it) {
  const t = sayText(it.fr);
  return heard.some(h => similarity(h, t) >= .8 || soundOf(h) === soundOf(t) || (it.en && norm(h) === norm(it.en.split('(')[0])));
}

// Typed from the sound alone: "la mère" for "la mer", "elles parlent" for "elle parle". Nobody can hear the difference, so it was heard right. The words next to each other count too: "il ont" is not "ils ont".
// Both sound lines must be the same: the English one writes bon and bonne alike, the Devanagari one does not. Two differences stand in neither of them: the short e of de, je, que beside deux, jeu, queue,
// and in Canada the long vowel of pâte, fête, maître, nôtre beside patte, faite, mettre, notre.
const said = s => spelled(String(s).replace(/’/g, "'")), joined = s => s.toLowerCase().replace(/[\s\u200c\u200d-]/g, ''), engOf = s => joined(byWord(said(s), true));
const SHORT = /(?<![\p{L}'])(?:de|ce|ne|que|je|le|me|te|se)(?![\p{L}'])/giu, LONG_V = /(?<!\p{L})(?:pâte|mâle|fête|maître|nôtre|vôtre|tâche|côte)s?(?!\p{L})/giu, count = (s, re) => (s.match(re) || []).length;
const lineOf = s => { const t = said(s), a = engOf(s), b = joined(nepLine(t, true)); return a && b && `${a}|${b}|${count(t, SHORT)}|${count(t, LONG_V)}`; };
export const soundsSame = (a, b) => { const x = lineOf(a); return !!x && x === lineOf(b); };
// Too close to stand side by side as two answers to choose from: also bon and bonne, de and deux.
// The meanings in an English line: "then, so" is two. Two words that share one never stand in the same question, or both answers would be right.
export const senses = en => en.replace(/\(.*?\)/g, '').split(/[,/]/).map(s => s.replace(/[.!?\s]+$/, '').trim().toLowerCase()).filter(Boolean);
export const sameSense = (a, b) => { const A = senses(a); return senses(b).some(s => A.includes(s)); };
// Stricter: every meaning of one is in the other. "he, it" and "she, it" may stand together, "on" and "on / to the left" may not.
export const insideSense = (a, b) => { const A = senses(a), B = senses(b); return A.every(s => B.includes(s)) || B.every(s => A.includes(s)); };
export const soundsClose = (a, b) => { const x = engOf(a); return !!x && x === engOf(b); };
// How a typed answer fits: 'same' (accents and a missing space are pointed out by the page), 'sound' = heard right but written in another way, '' = not right.
export const typedFit = (v, right) => { const flat = s => norm(s).replace(/ /g, ''); return !flat(v) ? '' : flat(v) === flat(right) ? 'same' : soundsSame(v, right) ? 'sound' : ''; };

// The panel: record yourself, play yourself next to the model, and see which words were clear (js/feedback.js). No score.
// Without the speech checker on the device, the browser's own recognition can say what it hears, where the browser has one.
export function speakPanel(box, it, { slow = .8 } = {}) {
  let rec = null, url = null, blob = null, own = false, busy = '', msg = '', timer; const model = () => speak(it.say || sayText(it.fr), { rate: slow });
  const me = () => playAside(url), both = async () => { if (await me() !== false && box.isConnected) await model(); };      // stopped: the model is not said either
  const micNote = isIOS && isStandalone ? ` <a href="${esc(safariUrl())}">Open in Safari</a> to use the microphone.` : '';
  box.innerHTML = '<div></div><div></div>'; const [ctl, chk] = box.children, can = canHear && !it.say && /\p{L}{2}/u.test(it.fr);
  const check = () => sentencePanel(chk, { blob, target: sayText(it.fr) });
  const draw = () => {
    if (!box.isConnected) return;
    ctl.innerHTML = `<div class="sayit">${REC.canRecord ? `<button id="sRec" class="${rec ? 'live' : ''}">${rec ? '■ Stop' : `🎤 ${url ? 'Record again' : 'Record me'}`}</button>` : ''}
      ${srAvailable && !it.say && !own ? `<button id="sHear" ${rec || busy ? 'disabled' : ''}>${busy === 'hear' ? 'Listening…' : '👂 What does it hear?'}</button>` : ''}
      ${url && !rec ? `<button id="sMe">▶ Me</button><button id="sBoth">▶ Me, then the model</button>${can && !own ? '<button id="sWhich">👂 Which words were clear?</button>' : ''}` : ''}</div>
      ${msg ? `<div class="saymsg" role="status">${msg}</div>` : ''}${!REC.canRecord && !srAvailable ? `<p class="small muted">This browser can't use the microphone here.${micNote} You can still say it out loud.</p>` : ''}`;
    const on = (id, f) => { const b = box.querySelector(id); if (b) b.onclick = f; };
    on('#sRec', async () => {
      if (rec) { clearTimeout(timer); const x = rec; rec = null; const r = await x.stop(); if (!box.isConnected) return; if (url) URL.revokeObjectURL(url); blob = r.blob; url = URL.createObjectURL(blob); msg = ''; draw(); if (can && own) check(); await both(); return; }
      stop(); msg = ''; chk.innerHTML = '';
      if (box.querySelector('#sRec').disabled) return; box.querySelector('#sRec').disabled = true;
      try { const r = await REC.start(null, () => box.querySelector('#sRec')?.click()); if (!box.isConnected) { r.stop(); return; } rec = r; timer = setTimeout(() => box.querySelector('#sRec')?.click(), 7000); } catch (e) { msg = (e.name === 'NotAllowedError' ? 'The microphone is blocked for this site.' : 'The microphone did not start.') + micNote; rec = null; }
      draw();
    });
    on('#sWhich', async () => { stop(); own = true; draw(); await check(); own = await hearReady(); draw(); });
    on('#sMe', () => { stop(); me(); });
    on('#sBoth', async () => { await both(); });
    on('#sHear', async () => {
      busy = 'hear'; msg = ''; draw();
      try { const h = await listen('fr-CA'); msg = understood(h, it) ? `<b class="ok">It understood you.</b> It heard “<span lang="fr">${esc(h[0])}</span>”.` : `It heard “<span lang="fr">${esc(h[0])}</span>”. Listen once more, then try again slowly.`; }
      catch (e) { msg = esc(e.message) + micNote; }
      busy = ''; draw();
    });
  };
  draw(); if (can) hearReady().then(r => { if (r) { own = true; if (!rec && !busy) draw(); } });
  return () => { clearTimeout(timer); if (rec) rec.stop().catch(() => { }); if (url) URL.revokeObjectURL(url); };
}
