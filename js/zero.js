// Beginner course. One small thing per screen, always in this order:
//   tip in English → meet 3-4 words (listen, meaning, sound) → quick check → … → mixed quiz → optional "try saying it".
// Nothing asks the learner to speak before the word is understood, and speaking can always be skipped.
// Words from finished lessons become word cards (see content.js: w.zl = lesson id).
import { loopBtn } from './loop.js';
import { state, save, today, dayRec, bump, keepBest } from './store.js';
import { C } from './content.js';
import { speak, stop, voiceStatus, VOICE_HELP, hasClip, norm, speakSound, speakQuiz, quizClip, warm, SLOW } from './speech.js';
import { $, esc, render, onLeave, shuffle, SKIP } from './ui.js';
import { recording, playRecording, sayText } from './tap.js';
import { piecesHtml } from './pieces.js';
import { pronHtml, noseHint, neHtml, quebecHtml, wordByWord, wireWords, speakPanel, speedHtml, barSpeed, typedFit, soundsClose, insideSense } from './say.js';
import { zeroLessons } from './path.js';
import { markMissed } from './learn.js';
import { screenWholeRoad, finishHtml, lights } from './road.js';
import { stopPicture, letterPicture, wordPicture, wordArt, wordThumb } from './art.js';
import { voiceMsg, fin, wordWall, art } from './social.js';
import { askScene, sayBubble, splitAsk } from './host.js';
import { layWords, hop } from './motion.js';
import { sameOrder } from './order.js';
import { ding, hush } from './ding.js';
import { middleLessons, middleSteps, drawTalk, drawText, aboveQ, wireAbove, middleEnd } from './middle.js';

const view = () => $('#view');

export const screenZero = screenWholeRoad;                 // the list of lessons is now the whole path (road.js)

// ---------- Questions ----------
// Wrong choices never look or sound the same as the right one (il / ils, elle / elles).
const FORWHOM = /\(.*(friend|polite|several|male|men|formal|everyday)/;      // tu and vous, un ami and une amie: telling these apart is the lesson
function others(pool, it, field, n = 3) {
  const seen = new Set([it[field]]); const out = [];
  for (const x of shuffle(pool)) if (x !== it && !seen.has(x[field]) && (!it.pron || x.pron !== it.pron) && x.en !== it.en && !(insideSense(x.en, it.en) && !(FORWHOM.test(x.en) && FORWHOM.test(it.en))) && !(field === 'fr' && soundsClose(x.fr, it.fr))) { seen.add(x[field]); out.push(x[field]); if (out.length === n) break; }
  return out;
}
const words = fr => fr.replace(/\s*[?!.]+$/, '').split(/\s+/);
export function makeQ(l, it, type, pool = l.items) {
  const letter = l.kind === 'letter'; const mk = (o, ch) => ({ ...o, it, right: ch[0], ch: shuffle(ch) });
  if (type === 'hearFr') return mk({ hear: true, q: letter ? 'Listen. Which one is it?' : 'Listen. Which word do you hear?', fr: !letter }, [it.fr, ...others(pool, it, 'fr')]);
  if (type === 'hearEn') return mk({ hear: true, q: 'Listen. What does it mean?' }, [it.en, ...others(pool, it, 'en')]);
  if (type === 'frEn') return mk({ show: it.fr, q: letter ? 'How does this sound?' : 'What does this mean?' }, [it.en, ...others(pool, it, 'en')]);
  if (type === 'enFr') return mk({ q: letter ? `Which one sounds like “${it.en}”?` : `Which one means “${it.en}”?`, fr: !letter }, [it.fr, ...others(pool, it, 'fr')]);
  if (type === 'type') return { type: 'type', hear: true, q: 'Listen and type what you hear', it, right: sayText(it.fr) };
  if (type === 'tiles') { const w = words(sayText(it.fr)); return { type: 'tiles', q: `Put the words in order: “${it.en}”`, it, right: w.join(' '), ch: shuffle(w) }; }
}
// The whole lesson as a list of small steps.
export function buildSteps(l, canHear = () => true) {
  // Nothing is asked before it was heard and explained (owner, 2026-12-23): the first word opens the lesson with its sound and meaning,
  // then the tips one by one, then the other words. A guess from small pieces comes after the cards of its words, never before them.
  // Only the very first lesson starts with its tips, because they say what will happen.
  const G = C.v2.guesses?.lessons?.[l.id] || []; const open = l.id === zeroLessons()[0]?.id ? 0 : 1; const S = [...l.items.slice(0, open).map(it => ({ t: 'learn', it })), ...l.intro.map(p => ({ t: 'tip', p }))]; const n = l.items.length; const size = n <= 5 ? n : n % 4 === 1 || n % 4 === 2 ? 3 : 4; const letter = l.kind === 'letter';
  const alt = t => ({ hearFr: 'enFr', hearEn: 'frEn', type: 'enFr' }[t] || t);
  const q = (it, t, pool) => { const x = makeQ(l, it, canHear(it) ? t : alt(t), pool); if (x.type || x.ch.length > 1) S.push({ t: 'q', q: x }); };
  for (let i = 0; i < n; i += size) {
    const part = l.items.slice(i, i + size); part.forEach((it, k) => { if (i + k >= open) S.push({ t: 'learn', it }); }); part.forEach(it => { const g = G.find(x => x.fr === it.fr); if (g) S.push({ t: 'guess', g }); });
    const known = l.items.slice(0, i + size);
    shuffle(part).slice(0, 3).forEach((it, k) => q(it, letter || l.kind === 'sound' ? ['hearFr', 'hearFr', 'frEn'][k] : ['hearEn', 'frEn', 'hearFr'][k], known.length > 2 ? known : l.items));
  }
  const mix = shuffle(l.items);
  mix.slice(0, 4).forEach((it, k) => q(it, letter ? ['enFr', 'hearFr', 'frEn', 'hearFr'][k] : ['enFr', 'hearEn', 'enFr', 'hearFr'][k]));
  if (!letter) {
    const t = mix.filter(it => { const w = words(sayText(it.fr)); return !/[,/]/.test(sayText(it.fr)) && w.length >= 3 && w.length <= 7 && new Set(w).size === w.length && l.items.filter(x => x.en === it.en).length === 1; }).slice(0, 2); t.forEach(it => q(it, 'tiles'));
    mix.filter(it => words(sayText(it.fr)).length === 1 && !/[,/]/.test(sayText(it.fr))).slice(0, 2).forEach(it => q(it, 'type'));
  }
  for (const w of l.quiz) S.push({ t: 'q', q: { q: w.q, right: w.ch[0], ch: shuffle(w.ch) } });
  if (l.talk) S.push(...middleSteps(l));
  // Two real words at the end of a letter lesson, to use the same day. They are taught again in the word lessons.
  const P = l.phrases || []; P.forEach(it => S.push({ t: 'learn', it }));
  P.forEach(it => S.push({ t: 'q', q: { hear: canHear(it), show: canHear(it) ? '' : it.fr, q: canHear(it) ? 'Listen. What does it mean?' : 'What does this mean?', it, right: it.en, ch: shuffle([...P.map(x => x.en), P.some(x => x.en === 'yes') ? 'maybe' : 'good night']) } }));
  if (!letter) S.push({ t: 'try', items: mix.slice(0, 3) });
  return S;
}

// All voices of a lesson, fetched when it opens (speech.js).
export function warmLesson(l) {
  const letter = l.kind === 'letter'; warm(l.items.filter(it => letter && !it.use).map(it => it.say), true);
  warm([...l.items.filter(it => !letter || it.use).map(it => it.say || sayText(it.fr)), ...Object.values(l.hear || {}).flat().map(h => h?.[0]), ...(l.phrases || []).map(it => it.say || sayText(it.fr)), ...l.items.map(it => it.ex?.[0])]);
}

// ---------- One lesson ----------
const PLACE = 'tcf-french-place';                       // where a lesson was left, on this device only
const place = id => { try { const p = JSON.parse(localStorage.getItem(PLACE)); return p?.id === id && p.i > 0 && p.S?.[p.i]?.t && !(state.zero[id] && p.i === p.S.length - 1) ? p : null; } catch { return null; } };
export const leftHalfway = id => !!place(id);
export function screenZeroLesson(id) {
  const mid = !!middleLessons().find(x => x.id === id); const L = mid ? middleLessons() : zeroLessons(); const l = L.find(x => x.id === id);   // the middle lessons (middle.js) use the same steps
  if (!l) { screenZero(); return; }
  const letter = l.kind === 'letter'; const no = L.indexOf(l) + 1; const tts = () => voiceStatus() !== 'none';
  const abc = it => letter && !it.use;                    // a letter or a sound, not one of the real words at the end
  const canHear = it => tts() || hasClip(it.say || sayText(it.fr)) || (abc(it) && hasClip('~' + it.say)) || (!abc(it) && !!recording(it.fr));
  const here = { kind: mid ? 'middle' : 'lesson', id: l.id };          // its picture (art.js)
  // The picture of a word, or of the word it is used in; without one the picture of the lesson.
  const wpic = (it, cls = '') => { const p = abc(it) ? it.ex && wordArt({ fr: it.ex[0], en: it.ex[1] }) && wordPicture({ fr: it.ex[0], en: it.ex[1] }, null, { foot: true }) : wordPicture(it, here, { foot: true }); return p ? `<div class="wpic ${cls || (abc(it) ? 'low' : '')}">${p}</div>` : abc(it) ? `<div class="wpic ltr">${letterPicture(it.fr, l.items.indexOf(it))}</div>` : ''; };
  const showWords = mid || no > 14;                            // sentences are explained word by word from "I, you, he, she" on
  const quizHear = it => canHear(it) && quizClip(abc(it) ? '~' + it.say : it.say || sayText(it.fr));   // questions by ear only with a checked clip
  let S = buildSteps(l, quizHear), first = S.filter(s => s.t === 'q').length;
  let i = -1, right = 0, skipped = 0, picked = null, moved = false, ti = 0, off = null;
  const opt = { back: mid ? '#/middle' : '#/zero', tab: 'practice' };
  const say = (it, slow) => { stop(); if (abc(it)) return speakSound(it.say, slow ? SLOW : 0.85, l.id === 'n01'); const t = it.say || sayText(it.fr); const r = !tts() && !hasClip(t) && recording(it.fr); if (r) { playRecording(r); return; } return speak(t, { rate: slow ? SLOW : Math.min(state.settings.rate, 0.85) }); };
  const top = () => `<div class="zbar" role="progressbar" aria-label="Lesson progress" aria-valuenow="${i + 1}" aria-valuemax="${S.length}"><i style="width:${Math.round((i + 1) / S.length * 100)}%"></i></div>`;
  const next = () => { hush(); stop(); if (off) { off(); off = null; } picked = null; moved = false; ti = 0; i++; keepPlace(); draw(); };
  // Every question can be passed: it is not marked, does not come back and goes to no list of mistakes. The last page says how many there were.
  const wireSkip = q => { $('#skq').onclick = () => { if (q && !q.again && !q.met && !q.gone) { skipped++; q.gone = true; } next(); }; const b = $('#pv'); if (b) b.onclick = goBack; };
  // Back, on every screen: the step before it is asked or shown again. An answer counts only the first time.
  const goBack = () => { if (i < 1) return; hush(); stop(); if (off) { off(); off = null; } document.querySelector('.fbar')?.remove(); picked = null; moved = false; ti = 0; i--; keepPlace(); draw(); };
  const PASS = () => (i > 0 ? `<div class="pass"><button class="ghost skipq" id="pv" aria-label="Back to the step before">Back</button>${SKIP}</div>` : SKIP);
  const keepPlace = () => { try { if (i > 0 && S[i]) localStorage.setItem(PLACE, JSON.stringify({ id: l.id, i, right, skipped, first, S })); else if (i > 0) localStorage.removeItem(PLACE); } catch { } };
  const wireHear = it => { const h = $('#hear'), s = $('#slow'); if (h) h.onclick = () => say(it); if (s) s.onclick = () => say(it, true); };

  // Only when the lesson was left halfway.
  const drawIntro = () => {
    const p = place(l.id);
    render(l.title, `<div class="wpic">${stopPicture({ kind: mid ? 'middle' : 'lesson', id: l.id }, { foot: true })}</div><section class="unithead"><p class="small muted">${mid ? 'Lesson' : `Lesson ${no}`}</p><h2>You stopped at step ${p.i + 1} of ${p.S.length}</h2><div class="meter"><i style="width:${(p.i / p.S.length * 100).toFixed(1)}%"></i></div></section>
      <button class="primary wide startbtn" id="nx">Carry on</button><button class="wide btn2" id="again">Start again</button>`, opt);
    $('#nx').onclick = () => { S = p.S.map(s => (s.it ? { ...s, it: l.items.find(x => x.fr === s.it.fr && x.en === s.it.en) || s.it } : s)); first = p.first; right = p.right; skipped = p.skipped || 0; i = p.i - 1; next(); }; $('#again').onclick = () => { localStorage.removeItem(PLACE); next(); };
  };
  // The small pieces of a word you just met, and what they make together. It is never counted.
  const drawGuess = g => {
    const it = l.items.find(x => x.fr === g.fr), ch = shuffle(g.ch); const long = g.fr.length > 14;
    render(l.title, `${top()}<section class="guess">${art(state.settings.teacher === 'm' ? 'p7' : 'p2', state.settings.teacher === 'm' ? 'sun' : 'red', 'gface')}<p class="bits">${g.p.map(p => (p.txt ? `<span>${esc(p.txt)}</span>` : `<span><b ${/^[a-z]+ is /i.test(p.fr) ? '' : 'lang="fr"'}>${esc(p.fr)}</b> ${p.en ? 'is' : 'sounds like'} ${esc(p.en || p.snd)}</span>`)).join('')}</p>
        <h2 class="${long || g.q?.length > 40 ? 'long' : ''}">${g.q ? esc(g.q) : `So what is <span lang="fr">${esc(g.fr.replace(/\s*\?$/, ''))}</span>?`}</h2></section>
      <div class="choices big ${letter || l.kind === 'sound' ? '' : 'cap'}">${ch.map((c, k) => `<button class="choice" data-g="${k}">${esc(c)}</button>`).join('')}</div>${PASS()}`, opt); wireSkip();
    view().querySelectorAll('[data-g]').forEach(b => b.onclick = () => {
      const c = ch[+b.dataset.g], ok = c === g.ch[0]; ($('.pass') || $('#skq')).hidden = true; view().querySelectorAll('[data-g]').forEach((x, k) => { x.disabled = true; x.classList.add(ch[k] === g.ch[0] ? 'right' : x === b ? 'wrong' : 'rest'); });
      bar(ok, ok ? 'You worked it out' : 'Good try. Look at the pieces again', `<b lang="fr">${esc(g.fr)}</b> = ${esc(it.en === g.ch[0] || letter || /sound/.test(g.q || '') ? g.ch[0] : it.en)}`); ding(ok, () => say(it));
    });
  };
  const drawTip = p => {
    const from = S.findIndex(s => s.t === 'tip'), all = S.filter(s => s.t === 'tip').length, H = (l.hear?.[l.intro.indexOf(p)] || []).filter(([f]) => tts() || hasClip(f));      // the French words of the tip, to tap and hear
    render(l.title, `${top()}<div class="wpic low">${stopPicture(here, { foot: true })}</div><section class="guess onetip"><p class="small muted">${all > 1 ? `Tip ${i - from + 1} of ${all}` : 'One tip'}</p><p class="say ${p.length > 170 ? 'long' : ''}">${esc(p)}</p>${no === 1 && !mid && i === from && matchMedia('(pointer:coarse)').matches ? '<p class="small muted">No sound? Turn off silent mode and turn the volume up.</p>' : ''}
      ${H.map(([f, e], k) => `<button class="exword" data-tw="${k}">🔊 <span><b lang="fr">${esc(f)}</b> = ${esc(e)}${pronHtml(f)}</span></button>`).join('')}${H.length ? speedHtml() : ''}</section>
      ${i === from && !tts() ? `<div class="note">This device has no French voice, so you'll hear a backup voice from France. For a Canadian one: ${esc(VOICE_HELP)}</div>` : ''}
      <div class="navrow"><button id="pv" ${i ? '' : 'disabled'} aria-label="Back to the step before">‹</button><button class="primary grow" id="nx">Next</button></div>`, opt);
    $('#pv').onclick = goBack; $('#nx').onclick = next; view().querySelectorAll('[data-tw]').forEach(b => b.onclick = () => { stop(); speak(H[+b.dataset.tw][0], { rate: Math.min(state.settings.rate, .85) }); });
  };
  const bar = (ok, msg, body, said = true, pic = '') => {      // said: the answer is also spoken
    const el = document.createElement('div'); el.className = 'fbar ' + (ok ? 'good' : 'badf'); el.setAttribute('role', 'status');
    el.innerHTML = `<div class="in"><div class="msg">${msg}</div>${body ? `<div class="small fbit">${pic ? `<span class="thumb">${pic}</span>` : ''}<div>${body}</div></div>` : ''}${said ? barSpeed() : ''}<div class="row"><button class="primary" id="next">${ok ? 'Next' : 'Got it, next'}</button></div></div>`;
    document.body.appendChild(el); document.body.classList.add('hasbar'); $('#next').onclick = next; $('#next').focus({ preventScroll: true });
  };
  const drawLearn = it => {
    const letter = abc(it), rec = letter ? null : recording(it.fr);
    render(l.title, `${top()}<section class="learncard">${wpic(it)}${!i && S[1]?.t === 'tip' ? '<p class="small muted">First, just listen</p>' : ''}${it.use ? '<p class="small muted usetoday">You can use this one today</p>' : ''}
        <div class="${letter ? 'zletter' : 'zword'}" lang="fr">${esc(it.fr)}${letter && it.fr === it.fr.toUpperCase() ? ` <span>${esc(it.fr.toLowerCase())}</span>` : ''}</div>
        ${letter ? `${pronHtml(it.fr, it.en, 'letter')}${noseHint([[it.fr, it.en]])}<p>${esc(it.note)}</p>` : `<div class="zen">${esc(it.en)}${neHtml(it.fr)}</div>${pronHtml(it.fr, it.pron)}${noseHint([[it.fr, it.pron]])}${quebecHtml(it.fr, it.pron)}${it.note ? `<p class="muted">${esc(it.note)}</p>` : ''}${piecesHtml(it.fr)}`}
        <div class="row hearrow">${canHear(it) ? '<button class="primary" id="hear">🔊 Listen</button><button id="slow">🐢 Slower</button>' + loopBtn() : ''}${rec && tts() ? '<button id="real">👤 Real person</button>' : ''}</div>
        ${it.ex ? `<button class="exword" id="ex">🔊 <span><span class="small muted sub">Now hear it inside a whole word</span><b lang="fr">${esc(it.ex[0]).split(it.fr).join(`<mark>${esc(it.fr)}</mark>`)}</b> = ${esc(it.ex[1])}${pronHtml(it.ex[0])}${it.ex[2] ? `<span class="small muted sub">${esc(it.ex[2])}</span>` : ''}</span></button>` : ''}
        ${speedHtml()}${showWords ? wordByWord(it.fr) : ''}</section>
      <div class="navrow"><button id="pv" ${i ? '' : 'disabled'} aria-label="Previous">‹</button><button class="primary grow" id="nx">Next</button></div>`, opt);
    wireHear(it); wireWords(view());
    if ($('#ex')) $('#ex').onclick = () => { stop(); const a = recording(it.ex[0]); const f = () => speak(it.ex[0], { rate: .7 }); if (a) playRecording(a, f); else f(); };
    if ($('#real')) $('#real').onclick = () => { stop(); playRecording(rec, () => say(it)); };
    $('#pv').onclick = goBack; $('#nx').onclick = next; say(it);
  };
  const answer = (ok, given) => {
    const q = S[i].q, met = q.met; q.met = true; if (q.gone) { skipped--; q.gone = false; } picked = given; if (ok && !q.again && !met) right++; ding(ok, () => { if (q.it && !(ok && q.hear)) say(q.it); });
    if (!ok && q.it && !abc(q.it) && !q.again && !met) markMissed(q.it);
    if (!ok && !met) S.splice(Math.min(S.length - (letter ? 0 : 1), i + 4), 0, { t: 'q', q: { ...q, again: true, met: false, ch: q.ch && shuffle(q.ch) } });   // comes back a little later
    drawQ(q, ok);
  };
  const drawQ = (q, ok) => {
    const done = picked != null; const it = q.it, letter = abc(it || {});
    // Who asks, and what stands in the speech bubble. A question about a talk or a text has that above it instead (middle.js).
    const cut = !q.hear && !q.show && splitAsk(q.q), task = cut ? cut.task : q.q, own = !q.hear && !q.show && !cut;
    const scene = q.ctx ? '' : askScene(q.hear ? sayBubble() : q.show ? `<div class="${letter ? 'zletter' : 'zword'}" lang="fr">${esc(q.show)}</div>` : own ? `<h2 class="zq">${esc(q.q)}</h2>` : `<div class="zword">${esc(cut.about)}</div>`, { voice: !!q.hear, key: (it?.fr || '') + q.q, mood: done ? (ok ? 'joy' : 'sad') : '' });
    const hear = q.hear && q.ctx ? voiceMsg() + speedHtml() : q.hear && !done ? speedHtml() : '';
    let body;
    if (q.type === 'type') body = `<input type="text" id="ty" enterkeyhint="go" lang="fr" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Type what you hear" value="${esc(done ? picked : '')}" ${done ? 'disabled' : ''}><div class="accents">${[...'éèêàçôîùœ'].map(c => `<button data-ac="${c}" ${done ? 'disabled' : ''}>${c}</button>`).join('')}</div>${done ? '' : '<div class="navrow"><button id="pv" aria-label="Back to the step before">‹</button><button id="dk">I don\'t know</button><button class="primary grow" id="ck">Check</button></div>' + SKIP}`;
    else if (q.type === 'tiles') body = `<div class="answerline" id="al" lang="fr">${done ? esc(picked) : ''}</div><div class="tiles" lang="fr">${done ? '' : q.ch.map((w, k) => `<button data-t="${k}">${esc(w)}</button>`).join('')}</div>${done ? '' : '<div class="navrow"><button id="pv" aria-label="Back to the step before">‹</button><button id="cl">Clear</button><button class="primary grow" id="ck" disabled>Check</button></div>' + SKIP}${speedHtml()}`;
    else body = `<div class="choices">${q.ch.map((c, k) => `<button class="choice ${done ? (c === q.right ? 'right' : c === picked ? 'wrong' : '') : ''}" data-i="${k}" ${q.fr ? 'lang="fr"' : ''} ${done ? 'disabled' : ''}>${esc(c)}</button>`).join('')}</div>${done ? '' : PASS()}`;
    render(l.title, `${top()}${q.ctx ? aboveQ(l, q) : scene}${!q.ctx && own ? '' : `<h2 class="zq" data-q="${esc(q.q)}">${esc(q.ctx ? q.q : task)}</h2>`}${hear}${body}`, opt);
    if (q.ctx) wireAbove(l, q); if (!done) wireSkip(q);
    if (q.hear) { wireHear(it); if (!done) { if (letter) say(it); else { stop(); let open = true; view().addEventListener('click', () => { open = false; }, { once: true, capture: true }); speakQuiz(it.say || sayText(it.fr), Math.min(state.settings.rate, .85), () => open && picked == null && S[i]?.q === q && !!$('#hear')); } } }
    if (!done && q.type === 'type') {
      const ty = $('#ty'); const go = () => { const v = ty.value.trim(); if (v) answer(!!typedFit(v, q.right) || norm(v) === norm(it.en), v); };
      $('#ck').onclick = go; $('#dk').onclick = () => answer(false, '…'); ty.onkeydown = e => { if (e.key === 'Enter') go(); };
      view().querySelectorAll('[data-ac]').forEach(b => b.onclick = () => { ty.setRangeText(b.dataset.ac, ty.selectionStart, ty.selectionEnd, 'end'); ty.focus(); });
    } else if (!done && q.type === 'tiles') {
      const got = []; const upd = b => { layWords($('#al'), got.map(k => q.ch[k]), b); view().querySelectorAll('[data-t]').forEach(b => { b.disabled = got.includes(Number(b.dataset.t)); }); $('#ck').disabled = got.length !== q.ch.length; };
      view().querySelectorAll('[data-t]').forEach(b => b.onclick = () => { got.push(Number(b.dataset.t)); speak(b.textContent, { rate: .8 }); upd(b); });
      $('#cl').onclick = () => { got.length = 0; upd(); }; $('#ck').onclick = () => { const v = got.map(k => q.ch[k]), ok = sameOrder(v, q.right.split(' ')); moved = ok && v.join(' ') !== q.right; answer(ok, v.join(' ')); };
    } else if (!done) view().querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const v = q.ch[Number(b.dataset.i)]; answer(v === q.right, v); });
    if (!done) return;
    const acc = ok && q.type === 'type' && picked.toLowerCase() !== q.right.toLowerCase();
    bar(ok, ok ? (acc ? `${typedFit(picked, q.right) === 'sound' ? 'You heard it right' : 'Right'}. Written: ${esc(q.right)}` : moved && q.type === 'tiles' ? `Right. Also: ${esc(q.right)}` : 'Correct') : `The answer is: ${esc(q.right)}`, it ? `<b lang="fr">${esc(it.fr)}</b> = ${esc(it.en)}${letter ? '' : neHtml(it.fr, true) + pronHtml(it.fr, it.pron)}` : '', !!it, it && !letter ? wordThumb(it) : '');
  };
  const drawTry = items => {
    const it = items[ti];
    render(l.title, `${top()}<h2 class="zq">Now try saying it, if you want to</h2><p class="muted">You know this one already. Listen once, then say it. Nobody is marking you.</p>
      <section class="learncard">${wpic(it, 'low')}<div class="zword" lang="fr">${esc(it.fr)}</div><div class="zen">${esc(it.en)}${neHtml(it.fr)}</div>${pronHtml(it.fr, it.pron)}
        <div class="row hearrow"><button class="primary" id="hear">🔊 Listen</button><button id="slow">🐢 Slower</button>${loopBtn()}</div>${speedHtml()}<div id="sp"></div></section>
      <div class="navrow"><button id="pv" aria-label="Back to the step before">‹</button><button id="sk">Skip speaking</button><button class="primary grow" id="nx">${ti + 1 < items.length ? 'Next word' : 'Finish'}</button></div>`, opt);
    wireHear(it); if (off) off(); off = speakPanel($('#sp'), it);
    $('#sk').onclick = finish; $('#pv').onclick = () => { if (!ti) return goBack(); stop(); ti--; drawTry(items); }; $('#nx').onclick = () => { stop(); if (++ti < items.length) drawTry(items); else finish(); };
  };
  const finish = () => {
    stop(); if (off) { off(); off = null; } try { localStorage.removeItem(PLACE); } catch { }      // it also ends from the last step (say it aloud), and a finished lesson was not left halfway
    const isNew = !state.zero[l.id], before = lights().on; state.zero[l.id] = { date: today(), ...keepBest(state.zero[l.id], right, first, skipped) }; dayRec(); bump(mid ? 'middle' : 'zero'); save();
    const passed = skipped ? [[skipped, 'skipped']] : [];
    if (mid) return render(l.title, `${fin({ stop: here, right, of: first, title: `Lesson ${no} of ${L.length} done`, text: esc(l.title), n: [[right, `of ${first} right the first time`], ...passed, [l.items.length, 'words and sentences']] })}${wordWall(l.items.slice(0, 9))}${middleEnd(l)}`, opt), wall(l.items);
    const words = isNew ? lights().on - before : 0;
    const got = letter ? [...(l.phrases || []), ...l.items] : l.kind === 'dialog' ? [] : l.items;
    render(l.title, `${fin({ stop: here, right, of: first, title: `Lesson ${no} done`, text: esc(l.title), n: [[right, `of ${first} right the first time`], ...passed, ...(got.length ? [[got.length, letter ? 'sounds and words' : 'words']] : []), [lights().on, 'lights in your city']] })}${got.length ? `<h3 class="wallh">${letter ? 'What you can read now' : 'Your new words'}</h3>${wordWall(got.slice(0, 9))}` : ''}${finishHtml(words)}`, opt); wall(got);
  };
  const wall = items => view().querySelectorAll('[data-hearw]').forEach((b, k) => b.onclick = () => { hop(b.firstElementChild); say(items[k]); });
  const draw = () => { if (i < 0) return place(l.id) ? drawIntro() : next(); const s = S[i]; if (!s) return finish(); if (s.t === 'learn') drawLearn(s.it); else if (s.t === 'guess') drawGuess(s.g); else if (s.t === 'tip') drawTip(s.p); else if (s.t === 'q') drawQ(s.q); else if (s.t === 'talk') drawTalk(l, s, { top: top(), opt, next, back: goBack }); else if (s.t === 'text') drawText(l, { top: top(), opt, next, back: goBack }); else drawTry(s.items); };
  onLeave(() => { hush(); stop(); if (off) off(); });
  draw(); warmLesson(l);
}
