// What went well, what to fix and how: the screens for checked texts and checked recordings.
// Writing: js/marking.js (LanguageTool and our own rules). Speaking: js/hear.js (runs on the device) and js/sounds-like.js.
// Rules of the house: every result says what it is based on, and there is never a made-up score.
import { C } from './content.js';
import { speak, stop } from './speech.js';
import { $, esc, toast } from './ui.js';
import { markText, changes, goodThings, linksIn, syllables, textWords, LV } from './marking.js';
import { aloud, compare, wordsOf, setHeardWords, hasHeardWords } from './sounds-like.js';
import { barSpeed } from './say.js';
import { canHear, hearReady, hearLoading, getHear, dropHear, hear, hadOld, HEAR_MB, SURE } from './hear.js';

const need = async () => { if (!hasHeardWords()) try { setHeardWords(await (await fetch('data/v2/heard.json')).json()); } catch { } };
const lessonLink = id => { const g = id && C.v2.grammar?.lessons?.find(l => l.id === id); return g ? `<a class="fb-more" href="#/lesson/${id}">Lesson: <span lang="fr">${esc(g.title)}</span></a>` : ''; };
const RANGE = { A1: '1', A2: '2 to 5', B1: '6 to 9', B2: '10 to 13' };
const levelText = L => (L.length > 1 ? `${L[0]} to ${L[1]}` : L[0]);
const markRange = L => (L.length > 1 ? `${RANGE[L[0]].split(' ')[0]} to ${RANGE[L[1]].split(' ').pop()}` : RANGE[L[0]]);
const levelBox = (L, mark, extra, why) => `<section class="fb-level"><span class="fb-tag">Rough level</span><b class="fb-big">${levelText(L)}</b><p>${extra || `About ${markRange(L)} out of 20 in the exam. ${mark < 6 ? 'NCLC 5 starts at 6.' : mark < 10 ? 'That is NCLC 5 or 6. NCLC 7 starts at 10.' : 'NCLC 7 starts at 10.'}`}</p><details class="small"><summary>Where does this come from?</summary>${why}</details></section>`;

// ================= Writing =================
let lastMark = null;                                                 // the first check of a text gives its level, not the corrected version
export const newDraft = () => { lastMark = null; };
export const draftMark = () => lastMark || {};
const WHY_W = l => `<p>The free checker LanguageTool found ${l.per100 ? `about ${l.per100} thing${l.per100 > 1 ? 's' : ''} for every 100 words` : 'almost nothing'}. In a study of 6,569 texts from the real TCF, nothing followed the examiners' level more closely than this number: A2 texts had about 29, B1 texts 20, B2 texts 13. The app also counts how many different words you use, how long they are, and which kinds of sentences you write.</p>${l.held ? '<p>You make few mistakes. The level is held back because the sentences are still simple: longer sentences with reasons, the past and linking words bring it up.</p>' : ''}<p>It can be one level off. A machine cannot judge your ideas, or if you answered the question. It never says more than B2. Study: Wilkens and others, TCFLE-8, 2023.</p>`;
const missHtml = (m, i) => `<li data-m="${i}"><div class="fb-fix"><s lang="fr">${esc(m.bad.trim())}</s> <span aria-hidden="true">→</span><span class="vh"> becomes </span> <b lang="fr">${esc(m.good || '?')}</b></div><p><b>${esc(m.title)}.</b> ${esc(m.why)}</p>${lessonLink(m.lesson)}${m.tm ? `<a class="fb-more" href="#/repair/${m.tm}">Practise this mistake</a>` : ''}</li>`;
function marked(text, M) { let s = '', p = 0; M.forEach((m, i) => { s += esc(text.slice(p, m.at)) + `<mark class="${m.small ? 'fb-small' : 'fb-bad'}" data-to="${i}">${esc(text.slice(m.at, m.at + m.len))}</mark>`; p = m.at + m.len; }); return s + esc(text.slice(p)); }

// box = where to draw. text() gives the text. put(text) takes the corrected text back into the text field, if there is one. task = { id, min, max }.
export function writingPanel(box, { text, put, task = {}, spoken = false, onMark, auto = false }) {
  const label = spoken ? '🔎 Check the grammar' : '🔎 Check my writing';
  const start = (msg = '') => { box.innerHTML = `<button class="wide" data-check>${label}</button><p class="small muted fb-where">Your text goes to LanguageTool, a free checker on the internet, when you tap. Nothing else is sent.</p>${msg ? `<div class="note" role="status">${esc(msg)}</div>` : ''}`; box.querySelector('[data-check]').onclick = go; };
  const go = async () => {
    const t = text(); if (textWords(t).length < 3) { toast('Write a bit more first.'); return null; }
    if (!navigator.onLine) { start('You are offline. The check needs internet.'); return null; }
    box.innerHTML = '<p class="fb-wait" role="status">Checking…</p>'; await need(); let r;
    try { r = await markText(t); } catch (e) { start(e.message); return null; }
    if (!box.isConnected) return null; show(t, r); return r;
  };
  const show = (t, r) => {
    const counts = m => !m.small && (!spoken || !['accents', 'spelling'].includes(m.kind)), big = r.mistakes.filter(counts), late = r.later.filter(counts),      // late: found when the corrected text was read again
      tiny = spoken ? [] : r.mistakes.filter(m => m.small), all = r.mistakes, l = spoken ? null : r.level, good = spoken ? [] : goodThings(t, task, all);
    const count = {}, every = [...big, ...late]; every.forEach(m => { count[m.title] = (count[m.title] || 0) + 1; }); const top = Object.entries(count).sort((a, b) => b[1] - a[1])[0], topM = top && every.find(m => m.title === top[0]);
    const n = every.length, same = r.better === t;
    if (!spoken && l && !lastMark && put) lastMark = { mark: l.mark, lvl: levelText(l.level) }; onMark?.(l, r);
    box.innerHTML = `<div class="fb" role="status"><h3 class="fb-h">${n ? `${n} thing${n > 1 ? 's' : ''} to fix` : tiny.length ? 'Only small details to fix' : 'The checker found no mistakes'}</h3>
      ${good.length ? `<ul class="fb-good">${good.map(g => `<li>${esc(g)}</li>`).join('')}</ul>` : ''}
      ${all.length && !spoken ? `<p class="fb-text" lang="fr">${marked(t, all)}</p>` : ''}
      ${n ? `<ol class="fb-list">${big.map(m => missHtml(m, all.indexOf(m))).join('')}${late.map(m => missHtml(m, -1)).join('')}</ol>` : ''}
      ${tiny.length ? `<details class="fb-tiny"><summary>${tiny.length} small detail${tiny.length > 1 ? 's' : ''}</summary><ul class="fb-list">${tiny.map(m => missHtml(m, all.indexOf(m))).join('')}</ul></details>` : ''}
      ${same ? '' : `<h3 class="fb-h">Your text, corrected</h3><p class="fb-text good" lang="fr">${changes(t, r.better).map(x => (x.new ? `<mark class="fb-new">${esc(x.t)}</mark>` : esc(x.t))).join('')}</p><div class="row"><button data-say>🔊 Listen</button>${put ? '<button data-put>Use this version</button>' : ''}</div>${barSpeed()}<p class="small muted">Only the mistakes are changed. Your ideas and your style stay as they are.</p>`}
      ${l ? levelBox(l.level, l.mark, '', WHY_W(l)) : spoken ? '' : '<p class="small muted">Write at least 40 words to see a rough level.</p>'}
      ${topM && top[1] > 1 ? `<section class="fb-next"><b>Work on this first: ${esc(topM.title.charAt(0).toLowerCase() + topM.title.slice(1))}</b><p>It comes up ${top[1]} times in this text.</p>${lessonLink(topM.lesson)}</section>` : ''}
      ${!spoken && l && task.min && linksIn(t).length < 2 ? `<section class="fb-next"><b>Join your sentences</b><p>Try two linking words, for example <span lang="fr">parce que</span>, <span lang="fr">donc</span> or <span lang="fr">ensuite</span>.</p>${lessonLink('g51')}</section>` : ''}
      <button class="wide" data-check>${label} again</button><p class="small muted">Checked by LanguageTool and a few rules of this app. A machine misses things, and sometimes it is wrong.${r.offline ? ' The last step could not be checked again.' : ''}</p></div>`;
    const on = (s, f) => { const b = box.querySelector(s); if (b) b.onclick = f; };
    on('[data-check]', go); on('[data-say]', () => { stop(); speak(r.better, { rate: .8 }); }); on('[data-put]', () => { put(r.better); toast('The corrected text is in the text field.'); });
    box.querySelectorAll('[data-to]').forEach(b => { b.onclick = () => { const li = box.querySelector(`[data-m="${b.dataset.to}"]`); if (!li) return; const d = li.closest('details'); if (d) d.open = true; li.scrollIntoView({ block: 'center', behavior: 'smooth' }); li.classList.add('lit'); setTimeout(() => li.classList.remove('lit'), 1600); }; });
  };
  start(); return auto ? go() : { go };
}

// ================= Speaking =================
const TIP = {
  u: 'ou is “oo” as in food.', y: 'u: say “ee”, keep your tongue there, and round your lips as if to whistle.', A: 'an, en: mouth open, let the air go through your nose. Do not say the n.', O: 'on: round lips, air through your nose. Do not say the n.',
  I: 'in, ain, un: smile, air through your nose. Do not say the n.', r: 'r comes from the back of the throat, like a soft gargle.', j: 'j is the soft sound in “measure”, never “dj”.', c: 'ch is “sh”, never “tch”.', x: 'e, eu: say “uh” with round lips.', e: 'é, è: like “ay” in day or “e” in bed, short and clean.',
  N: 'gn is like “ny” in canyon.', a: 'a is “ah”, mouth open.', o: 'o, au, eau: “oh” with round lips, short.', i: 'i is “ee”, smiling.', Y: 'This one glides like “y” in yes.', w: 'This one glides like “w” in we.',
};
const tipFor = w => { const d = w.diffs.find(([a]) => TIP[a]); if (d) return TIP[d[0]]; if (w.diffs.some(([a, b]) => !a && 'tdpszn'.includes(b))) return 'You can hear a letter here that stays silent in French.'; return ''; };
const NOTE = '<details class="small"><summary>What can this check, and what not?</summary><p>A small speech program on this device listens like a French speaker who tries to understand you. In our tests it understood about 97 of 100 words in the clear sentences of the app, and about 92 of 100 from many people with their own microphones. A word it does not understand is worth practising.</p><p>It is kind: it finds only some of the small accent mistakes. So also listen to yourself and to the model. Noise and a far microphone make it worse. Your recording is not sent anywhere.</p></details>';
const wordRow = (w, i) => { const tip = w.heard ? tipFor(w) : ''; return `<li><div class="fb-word"><b lang="fr">${esc(w.w)}</b><button class="small" data-hear="${i}" aria-label="Listen to ${esc(w.w)}">🔊</button></div><p>${w.heard ? `It heard “<span lang="fr">${esc(w.heard)}</span>”.` : 'It did not hear this word.'}${tip ? ' ' + tip : ''}</p></li>`; };
const lit = W => W.map(w => `<span class="fb-w ${w.ok}" title="${w.ok === 'yes' ? 'clear' : w.ok === 'near' ? 'almost' : 'not understood'}">${esc(w.w)}</span>`).join(' ');

// The part before the first use: what it is, how big, and a button. then() runs when everything is here.
async function getReady(box, then, again) {
  if (!canHear) { box.innerHTML = '<p class="small muted">This browser is too old to check speech. Update it, or use the app on another device.</p>'; return; }
  if (await hearReady()) return then();
  const old = await hadOld(); if (!box.isConnected) return; let busy = false;
  box.innerHTML = `<section class="fb-get"><b>${old ? 'There is a better speech checker' : 'Find out which words were clear'}</b><p>${old ? `It makes about a quarter fewer mistakes and takes less space. It loads once, ${HEAR_MB} MB, and then the old one goes.` : `The app can listen to your recording and show the words it did not understand. For this it needs a speech checker: ${HEAR_MB} MB, one time only.`} Use Wi-Fi if you can. After that it works without internet, and your recordings stay on this device.</p><button class="wide" data-get>⬇ Get the speech checker</button><div class="fb-bar" hidden><i></i></div><p class="small muted" data-st role="status"></p></section>`;
  const b = box.querySelector('[data-get]'), bar = box.querySelector('.fb-bar'), st = box.querySelector('[data-st]');
  b.onclick = async () => {
    if (busy) return; busy = true; b.disabled = true; bar.hidden = false; st.textContent = 'Loading. Keep the app open.';
    try { await getHear(p => { bar.firstChild.style.width = Math.round(p * 100) + '%'; st.textContent = `Loading, ${Math.round(p * 100)}%. Keep the app open.`; }); if (box.isConnected) then(); else again?.(); }
    catch { busy = false; b.disabled = false; b.textContent = 'Go on loading'; st.textContent = navigator.onLine ? 'The download stopped. Tap to go on where it stopped.' : 'You are offline. Connect, then tap to go on.'; }
  };
  if (hearLoading()) b.onclick();
}
const listenTo = async (box, blob) => {
  box.innerHTML = '<div class="fb-bar"><i></i></div><p class="fb-wait" role="status">Listening to your recording…</p>'; const i = box.querySelector('.fb-bar i');
  await need(); return hear(blob, p => { i.style.width = Math.round(p * 100) + '%'; });
};
const soft = '<div class="note">The recording is very quiet, so nothing could be checked. Hold the phone closer and speak a little louder.</div>';

// One known sentence: which of its words were clear? Returns a promise with the words, or null.
export async function sentencePanel(box, { blob, target, slow = .7 }) {
  return new Promise(done => getReady(box, async () => {
    let r; try { r = await listenTo(box, blob); } catch (e) { box.innerHTML = `<div class="note">${esc(e.message)}</div>`; return done(null); }
    if (!box.isConnected) return done(null); if (r.quiet || !r.words.length) { box.innerHTML = r.quiet ? soft : '<div class="note">It could not understand any word. Listen to the model once more, then say it slowly.</div>'; return done(null); }
    const W = compare(target, r.words), ok = W.filter(w => w.ok === 'yes').length, bad = W.filter(w => w.ok !== 'yes');
    box.innerHTML = `<div class="fb" role="status"><h3 class="fb-h">${!bad.length ? 'Every word was clear' : ok ? `${ok} of ${W.length} words were clear` : 'It did not understand this yet'}</h3><p class="fb-text" lang="fr">${lit(W)}</p>
      ${!ok ? `<p>It heard “<span lang="fr">${esc(r.words.map(w => w.w).join(' '))}</span>”. Listen to the model once more, then say it slowly.</p>` : bad.length ? `<ul class="fb-list">${bad.slice(0, 4).map(w => wordRow(w, W.indexOf(w))).join('')}</ul>` : ''}${NOTE}</div>`;
    box.querySelectorAll('[data-hear]').forEach(b => { b.onclick = () => { stop(); speak(W[b.dataset.hear].w.replace(/'$/, ''), { rate: slow }); }; }); done(W);
  }));
}

// Speed of talking, compared with a small study. Middle values: A2 73, B1 135, B2 172 syllables a minute, pauses included.
// The mark never goes above 9 of 20: smooth talking alone does not prove a high level.
export function flowOf(r) {
  const W = r.words.filter(w => /\p{L}/u.test(w.w)); const syl = wordsOf(aloud(r.words.map(w => w.w).join(' '))[0]).reduce((a, w) => a + syllables(w), 0), talk = Math.max(r.talk, 1), rate = Math.round(syl / talk * 60), sure = W.filter(w => w.p >= SURE).length / Math.max(1, W.length);
  const L = talk < 25 || syl < 40 || sure < .65 ? null : rate < 104 ? ['A2'] : rate < 154 ? ['B1'] : ['B2']; return { syl, talk, rate, sure, level: L, mark: L && { A2: 4, B1: 7, B2: 9 }[L[0]], stops: r.stops.filter(s => s > 1.5).length };
}
const WHY_S = f => `<p>You said about ${f.rate} syllables a minute, pauses included. In a study of 32 people in a speaking test, those at A2 said about 73, at B1 135, and at B2 172. That test was in English, and the group was small, so take this as a hint.</p><p>This level is only about how smoothly you talk. It does not know your accent, your grammar or your ideas. If you read your answer aloud, it says more about reading. Study: Tavakoli and others, 2020.</p>`;
const mins = s => (s < 60 ? `${Math.round(s)} seconds` : `${Math.floor(s / 60)} min ${Math.round(s % 60)} s`);
// A free answer: what the checker heard, the words it was not sure about, how smoothly it went, and the grammar if the learner wants it.
export function answerPanel(box, { blob, max = 0, onMark }) {
  const go = async () => {
    let r; try { r = await listenTo(box, blob); } catch (e) { start(e.message); return null; }
    if (!box.isConnected) return null; if (r.quiet || !r.words.length) { box.innerHTML = r.quiet ? soft : '<div class="note">It could not understand any French words in this recording. Try one short sentence that you know well.</div>'; return null; }
    const said = r.words.map(w => w.w).join(' ').replace(/ (?=[?!:;])/g, '\u00a0'), f = flowOf(r), un = r.words.filter(w => w.p < SURE && /\p{L}/u.test(w.w)), links = linksIn(said); onMark?.(f, r);
    box.innerHTML = `<div class="fb" role="status"><h3 class="fb-h">What the app heard</h3><p class="fb-text" lang="fr">${r.words.map(w => (w.p < SURE && /\p{L}/u.test(w.w) ? `<span class="fb-w near" title="not sure">${esc(w.w)}</span>` : esc(w.w))).join(' ')}</p>${un.length ? '<p class="small muted">It was not sure about the underlined words.</p>' : ''}
      <details class="fb-mine"><summary>It got a word wrong? Find the words to practise</summary><p>Change the text to what you wanted to say. Then the app shows which words it did not understand.</p><textarea lang="fr" autocorrect="off" spellcheck="false" aria-label="What you wanted to say">${esc(said)}</textarea><button class="wide" data-cmp>Show me the words</button><div data-out></div></details>
      <ul class="fb-facts"><li><b>${mins(r.talk)}</b> of talking${max ? `. This task gives you up to ${mins(max)}` : ''}</li><li><b>${textWords(said).length}</b> words${links.length ? `, with ${links.length} linking word${links.length > 1 ? 's' : ''}: <span lang="fr">${esc(links.slice(0, 5).join(', '))}</span>` : '. Try a linking word, like <span lang="fr">parce que</span> or <span lang="fr">donc</span>'}</li><li>${f.stops ? `<b>${f.stops}</b> long pause${f.stops > 1 ? 's' : ''}. A small word like <span lang="fr">alors</span> or <span lang="fr">euh, bon</span> fills them` : 'No long pauses'}</li></ul>
      ${f.level ? levelBox(f.level, f.mark, `${f.level[0] === 'A2' ? 'A2 or below' : f.level[0] === 'B2' ? 'B2 or above' : 'B1'} for how smoothly you talk. It says nothing about accent or grammar.`, WHY_S(f)) : `<p class="small muted">${f.talk < 25 || f.syl < 40 ? 'Talk for at least 30 seconds to see a rough level.' : 'Too many words were unclear to give a rough level. Speak a little slower and closer to the microphone.'}</p>`}
      <div data-gram></div>${NOTE}</div>`;
    let mine = said; const ta = box.querySelector('.fb-mine textarea'), out = box.querySelector('[data-out]');
    box.querySelector('[data-cmp]').onclick = () => {
      mine = ta.value.trim(); const W = compare(mine, r.words), bad = W.filter(w => w.ok !== 'yes');
      out.innerHTML = `<p class="fb-text" lang="fr">${lit(W)}</p>${bad.length ? `${barSpeed()}<ul class="fb-list">${bad.slice(0, 8).map(w => wordRow(w, W.indexOf(w))).join('')}</ul>` : '<p>Every word was understood. If it is not what you said, change the text first.</p>'}`;
      out.querySelectorAll('[data-hear]').forEach(b => { b.onclick = () => { stop(); speak(W[b.dataset.hear].w.replace(/'$/, ''), { rate: .7 }); }; });
    };
    writingPanel(box.querySelector('[data-gram]'), { text: () => ta.value.trim() || mine, spoken: true }); return f;
  };
  const start = msg => { box.innerHTML = `<button class="wide" data-go>👂 Check my speaking</button>${msg ? `<div class="note" role="status">${esc(msg)}</div>` : ''}`; box.querySelector('[data-go]').onclick = () => getReady(box, go); };
  start(); return { go: () => new Promise(res => getReady(box, async () => res(await go()))) };
}
// For the settings page: how to get the space back.
export async function hearSettings(box) {
  if (!canHear || !box) return; const have = await hearReady(); if (!box.isConnected) return; if (!have) return getReady(box, () => hearSettings(box));
  box.innerHTML = `<p class="small">It is on this device (${HEAR_MB} MB) and works without internet. After you record yourself, it shows which words were clear.</p><div class="row"><button class="small" data-try>Test it</button><button class="small" data-drop>Remove it</button></div><p class="small muted" data-st role="status"></p>`;
  const st = box.querySelector('[data-st]'), b = box.querySelector('[data-try]');
  // The app's own voice says a sentence into the checker, so this works without a microphone.
  b.onclick = async () => {
    const { dir, files } = C.v2.voices?.w || {}, say = Object.keys(files || {}).filter(k => !k.startsWith('~') && k.split(' ').length > 4)[0]; if (!say) return; b.disabled = true; st.textContent = 'Listening to a sentence of the app…';
    try { await need(); const r = await hear(await (await fetch(dir + files[say])).blob()), W = compare(say, r.words), ok = W.filter(w => w.ok === 'yes').length; st.innerHTML = `The app said “<span lang="fr">${esc(say)}</span>” It understood ${ok} of ${W.length} words. ${ok > W.length / 2 ? 'It works on this device.' : 'It does not work well on this device.'}`; }
    catch (e) { st.textContent = e.message || 'It did not work on this device.'; } b.disabled = false;
  };
  box.querySelector('[data-drop]').onclick = async () => { if (!confirm('Remove the speech checker? Your recordings and progress stay. You can get it again later.')) return; await dropHear(); toast('Removed'); hearSettings(box); };
}
