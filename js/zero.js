// Beginner course. One small thing per screen, always in this order:
//   tip in English → meet 3-4 words (listen, meaning, sound) → quick check → … → mixed quiz → optional "try saying it".
// Nothing asks the learner to speak before the word is understood, and speaking can always be skipped.
// Words from finished lessons become word cards (see content.js: w.zl = lesson id).
import { state, save, today, dayRec, bump } from './store.js';
import { C } from './content.js';
import { speak, stop, voiceStatus, VOICE_HELP, hasClip, norm, speakSound, speakQuiz, quizClip, SLOW } from './speech.js';
import { $, esc, render, onLeave, shuffle } from './ui.js';
import { recording, playRecording, sayText } from './tap.js';
import { pronHtml, wordByWord, wireWords, speakPanel, speedHtml } from './say.js';
import { zeroLessons, zeroDone, nextZero } from './path.js';
import { markMissed } from './learn.js';

const view = () => $('#view');

export function screenZero() {
  const L = zeroLessons(), next = nextZero();
  const units = [...new Set(L.map(l => l.unit))];
  const line = (u, n) => { const M = L.filter(l => l.unit === u); const k = M.filter(l => state.zero[l.id]).length;
    return `<section class="line-map u${n + 1}"><h3><i>${n + 1}</i>${esc(u.replace(/^\d+\. /, ''))}<span class="muted">${k} of ${M.length}</span></h3><ol>${M.map(l => { const d = state.zero[l.id]; const nx = l === next;
      return `<li class="${d ? 'ok' : nx ? 'nx' : ''}"><a href="#/zero/${l.id}" ${nx ? 'aria-current="step"' : ''}><span class="stn"></span><span class="grow">${nx ? `<span class="small">Next, lesson ${L.indexOf(l) + 1}</span><b>${esc(l.title)}</b>` : esc(l.title)}</span>${d ? `<span class="small muted">${d.right} of ${d.of}</span>` : ''}</a></li>`; }).join('')}</ol></section>`; };
  render('Beginner course', `<section class="lead"><h2>${next ? `${zeroDone()} of ${L.length} lessons done` : 'You finished the course'}</h2></section>${units.map(line).join('')}`, { back: '#/practice', tab: 'practice' });
  if (zeroDone()) document.querySelector('.line-map .nx')?.scrollIntoView({ block: 'center' });
}

// ---------- Questions ----------
// Wrong choices never look or sound the same as the right one (il / ils, elle / elles).
function others(pool, it, field, n = 3) {
  const seen = new Set([it[field]]); const out = [];
  for (const x of shuffle(pool)) if (x !== it && !seen.has(x[field]) && (!it.pron || x.pron !== it.pron) && x.en !== it.en) { seen.add(x[field]); out.push(x[field]); if (out.length === n) break; }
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
  const S = []; const n = l.items.length; const size = n <= 5 ? n : n % 4 === 1 || n % 4 === 2 ? 3 : 4; const letter = l.kind === 'letter';
  const alt = t => ({ hearFr: 'enFr', hearEn: 'frEn', type: 'enFr' }[t] || t);
  const q = (it, t, pool) => { const x = makeQ(l, it, canHear(it) ? t : alt(t), pool); if (x.type || x.ch.length > 1) S.push({ t: 'q', q: x }); };
  for (let i = 0; i < n; i += size) {
    const part = l.items.slice(i, i + size); part.forEach(it => S.push({ t: 'learn', it }));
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
  if (!letter) S.push({ t: 'try', items: mix.slice(0, 3) });
  return S;
}

// ---------- One lesson ----------
const PLACE = 'tcf-french-place';                       // where a lesson was left, on this device only
const place = id => { try { const p = JSON.parse(localStorage.getItem(PLACE)); return p?.id === id && p.i > 0 && p.S?.[p.i]?.t ? p : null; } catch { return null; } };
export const leftHalfway = id => !!place(id);
export function screenZeroLesson(id) {
  const L = zeroLessons(); const l = L.find(x => x.id === id);
  if (!l) { screenZero(); return; }
  const letter = l.kind === 'letter'; const no = L.indexOf(l) + 1; const tts = () => voiceStatus() !== 'none';
  const canHear = it => tts() || hasClip(it.say || sayText(it.fr)) || (letter && hasClip('~' + it.say)) || (!letter && !!recording(it.fr));
  const showWords = no > 14;                            // sentences are explained word by word from "I, you, he, she" on
  const quizHear = it => canHear(it) && quizClip(letter ? '~' + it.say : it.say || sayText(it.fr));   // questions by ear only with a checked clip
  let S = buildSteps(l, quizHear), first = S.filter(s => s.t === 'q').length;
  let i = -1, right = 0, picked = null, ti = 0, off = null;
  const opt = { back: '#/zero', tab: 'practice' };
  const say = (it, slow) => { stop(); if (letter) return speakSound(it.say, slow ? SLOW : 0.85); const t = it.say || sayText(it.fr); const r = !tts() && !hasClip(t) && !letter && recording(it.fr); if (r) { playRecording(r); return; } return speak(t, { rate: slow ? SLOW : Math.min(state.settings.rate, 0.85) }); };
  const top = () => `<div class="zbar" role="progressbar" aria-label="Lesson progress" aria-valuenow="${i + 1}" aria-valuemax="${S.length}"><i style="width:${Math.round((i + 1) / S.length * 100)}%"></i></div>`;
  const next = () => { stop(); if (off) { off(); off = null; } picked = null; ti = 0; i++; keepPlace(); draw(); };
  const keepPlace = () => { try { if (i > 0 && S[i]) localStorage.setItem(PLACE, JSON.stringify({ id: l.id, i, right, first, S })); else if (i > 0) localStorage.removeItem(PLACE); } catch { } };
  const wireHear = it => { const h = $('#hear'), s = $('#slow'); if (h) h.onclick = () => say(it); if (s) s.onclick = () => say(it, true); };

  const drawIntro = () => {
    const p = place(l.id); const inside = l.kind === 'dialog' ? [] : l.items.map(it => it.fr).filter(t => t.length < 15).slice(0, 9);
    render(l.title, `<section class="lead"><p class="small muted">Lesson ${no}, ${esc(l.unit.replace(/^\d+\. /, '').toLowerCase())}</p>${l.intro.map(p => `<p>${esc(p)}</p>`).join('')}
        ${inside.length > 2 ? `<ul class="inside" lang="fr" aria-label="In this lesson">${inside.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
        ${no === 1 && matchMedia('(pointer:coarse)').matches ? '<p class="small muted" style="margin-top:18px">No sound? Turn off silent mode and turn the volume up.</p>' : ''}</section>
      ${tts() ? '' : `<div class="note">This device has no French voice, so you'll hear a backup voice from France. For a Canadian one: ${esc(VOICE_HELP)}</div>`}
      <button class="primary wide startbtn" id="nx">${p ? 'Carry on where you stopped' : 'Start'}</button>${p ? '<button class="wide btn2" id="again">Start again</button>' : ''}`, opt);
    $('#nx').onclick = () => { if (p) { S = p.S; first = p.first; right = p.right; i = p.i - 1; } next(); };
    if (p) $('#again').onclick = next;
  };
  const drawLearn = it => {
    const rec = letter ? null : recording(it.fr);
    render(l.title, `${top()}<section class="learncard">
        <div class="${letter ? 'zletter' : 'zword'}" lang="fr">${esc(it.fr)}${letter && it.fr === it.fr.toUpperCase() ? ` <span>${esc(it.fr.toLowerCase())}</span>` : ''}</div>
        ${letter ? `${pronHtml(it.fr, it.en)}<p>${esc(it.note)}</p>` : `<div class="zen">${esc(it.en)}</div>${pronHtml(it.fr, it.pron)}${it.note ? `<p class="muted">${esc(it.note)}</p>` : ''}`}
        <div class="row hearrow">${canHear(it) ? '<button class="primary" id="hear">🔊 Listen</button><button id="slow">🐢 Slower</button>' : ''}${rec && tts() ? '<button id="real">👤 Real person</button>' : ''}</div>
        ${it.ex ? `<button class="exword" id="ex">🔊 <span><span class="small muted sub">Now hear it inside a whole word</span><b lang="fr">${esc(it.ex[0]).split(it.fr).join(`<mark>${esc(it.fr)}</mark>`)}</b> = ${esc(it.ex[1])}${pronHtml(it.ex[0])}${it.ex[2] ? `<span class="small muted sub">${esc(it.ex[2])}</span>` : ''}</span></button>` : ''}
        ${speedHtml()}${showWords ? wordByWord(it.fr) : ''}</section>
      <div class="navrow"><button id="pv" ${i ? '' : 'disabled'} aria-label="Previous">‹</button><button class="primary grow" id="nx">Next</button></div>`, opt);
    wireHear(it); wireWords(view());
    if ($('#ex')) $('#ex').onclick = () => { stop(); const a = recording(it.ex[0]); const f = () => speak(it.ex[0], { rate: .7 }); if (a) playRecording(a, f); else f(); };
    if ($('#real')) $('#real').onclick = () => { stop(); playRecording(rec, () => say(it)); };
    $('#pv').onclick = () => { stop(); let k = i - 1; while (k >= 0 && S[k].t !== 'learn') k--; if (k >= 0) { i = k; draw(); } }; $('#nx').onclick = next; say(it);
  };
  const answer = (ok, given) => {
    const q = S[i].q; picked = given; if (ok) { if (!q.again) right++; if (q.it && !q.hear) say(q.it); }
    else if (q.it && !letter && !q.again) markMissed(q.it);
    if (!ok) S.splice(Math.min(S.length - (letter ? 0 : 1), i + 4), 0, { t: 'q', q: { ...q, again: true, ch: q.ch && shuffle(q.ch) } });   // comes back a little later
    drawQ(q, ok);
  };
  const drawQ = (q, ok) => {
    const done = picked != null; const it = q.it;
    const hear = q.hear ? `<div class="row hearrow"><button class="primary" id="hear">🔊 Listen again</button><button id="slow">🐢 Slower</button></div>${speedHtml()}` : '';
    let body;
    if (q.type === 'type') body = `<input type="text" id="ty" lang="fr" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Type what you hear" value="${esc(done ? picked : '')}" ${done ? 'disabled' : ''}><div class="accents">${[...'éèêàçôîùœ'].map(c => `<button data-ac="${c}" ${done ? 'disabled' : ''}>${c}</button>`).join('')}</div>${done ? '' : '<div class="navrow"><button id="dk">I don\'t know</button><button class="primary grow" id="ck">Check</button></div>'}`;
    else if (q.type === 'tiles') body = `<div class="answerline" id="al" lang="fr">${done ? esc(picked) : ''}</div><div class="tiles" lang="fr">${done ? '' : q.ch.map((w, k) => `<button data-t="${k}">${esc(w)}</button>`).join('')}</div>${done ? '' : '<div class="navrow"><button id="cl">Clear</button><button class="primary grow" id="ck" disabled>Check</button></div>'}`;
    else body = `<div class="choices">${q.ch.map((c, k) => `<button class="choice ${done ? (c === q.right ? 'right' : c === picked ? 'wrong' : '') : ''}" data-i="${k}" ${q.fr ? 'lang="fr"' : ''} ${done ? 'disabled' : ''}>${esc(c)}</button>`).join('')}</div>`;
    render(l.title, `${top()}<h2 class="zq">${esc(q.q)}</h2>${hear}${q.show ? `<div class="${letter ? 'zletter' : 'zword'}" lang="fr">${esc(q.show)}</div>` : ''}${body}`, opt);
    if (q.hear) { wireHear(it); if (!done) { if (letter) say(it); else { stop(); let open = true; view().addEventListener('click', () => { open = false; }, { once: true, capture: true }); speakQuiz(it.say || sayText(it.fr), Math.min(state.settings.rate, .85), () => open && picked == null && S[i]?.q === q && !!$('#hear')); } } }
    if (!done && q.type === 'type') {
      const ty = $('#ty'); const go = () => { const v = ty.value.trim(); if (v) answer(norm(v) === norm(q.right) || norm(v) === norm(it.en), v); };
      $('#ck').onclick = go; $('#dk').onclick = () => answer(false, '…'); ty.onkeydown = e => { if (e.key === 'Enter') go(); };
      view().querySelectorAll('[data-ac]').forEach(b => b.onclick = () => { ty.setRangeText(b.dataset.ac, ty.selectionStart, ty.selectionEnd, 'end'); ty.focus(); });
    } else if (!done && q.type === 'tiles') {
      const got = []; const upd = () => { $('#al').textContent = got.map(k => q.ch[k]).join(' '); view().querySelectorAll('[data-t]').forEach(b => { b.disabled = got.includes(Number(b.dataset.t)); }); $('#ck').disabled = got.length !== q.ch.length; };
      view().querySelectorAll('[data-t]').forEach(b => b.onclick = () => { got.push(Number(b.dataset.t)); speak(b.textContent, { rate: .8 }); upd(); });
      $('#cl').onclick = () => { got.length = 0; upd(); }; $('#ck').onclick = () => { const v = got.map(k => q.ch[k]).join(' '); answer(v === q.right, v); };
    } else if (!done) view().querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const v = q.ch[Number(b.dataset.i)]; answer(v === q.right, v); });
    if (!done) return;
    const bar = document.createElement('div'); bar.className = 'fbar ' + (ok ? 'good' : 'badf'); bar.setAttribute('role', 'status');
    const acc = ok && q.type === 'type' && picked.toLowerCase() !== q.right.toLowerCase();
    bar.innerHTML = `<div class="in"><div class="msg">${ok ? (acc ? `Right. Written: ${esc(q.right)}` : 'Correct') : `The answer is: ${esc(q.right)}`}</div>${it ? `<div class="small fbit"><b lang="fr">${esc(it.fr)}</b> = ${esc(it.en)}${letter ? '' : pronHtml(it.fr, it.pron)}</div>` : ''}<div class="row"><button class="primary" id="next">${ok ? 'Next' : 'Got it, next'}</button></div></div>`;
    document.body.appendChild(bar); document.body.classList.add('hasbar'); $('#next').onclick = next; $('#next').focus({ preventScroll: true });
  };
  const drawTry = items => {
    const it = items[ti];
    render(l.title, `${top()}<h2 class="zq">Now try saying it, if you want to</h2><p class="muted">You know this one already. Listen once, then say it. Nobody is marking you.</p>
      <section class="learncard"><div class="zword" lang="fr">${esc(it.fr)}</div><div class="zen">${esc(it.en)}</div>${pronHtml(it.fr, it.pron)}
        <div class="row hearrow"><button class="primary" id="hear">🔊 Listen</button><button id="slow">🐢 Slower</button></div><div id="sp"></div></section>
      <div class="navrow"><button id="sk">Skip speaking</button><button class="primary grow" id="nx">${ti + 1 < items.length ? 'Next word' : 'Finish'}</button></div>`, opt);
    wireHear(it); if (off) off(); off = speakPanel($('#sp'), it);
    $('#sk').onclick = finish; $('#nx').onclick = () => { stop(); if (++ti < items.length) drawTry(items); else finish(); };
  };
  const finish = () => {
    stop(); if (off) { off(); off = null; }
    const isNew = !state.zero[l.id]; state.zero[l.id] = { date: today(), right, of: first }; dayRec(); bump('zero'); save();
    const n = C.words.filter(w => w.zl === l.id).length; const nx = nextZero(); const sc = isNew && (C.v2.scenes?.scenes || []).filter(s => s.after === l.id);
    render(l.title, `<section class="lead center"><div class="bigicon">🎉</div><h2>Lesson ${no} done</h2><p>${right} of ${first} right on the first try.</p>${isNew && n ? `<p class="muted">Its words are now in your word cards and in your Feed.</p>` : ''}</section>
      ${sc && sc.length ? `<a class="block" data-k="speaking" href="#/scene/${sc[0].id}"><span class="ico">💬</span><span class="grow"><b>New scene: ${esc(sc[0].title)}</b><span class="small muted">You know enough French for it now</span></span></a>` : ''}
      ${nx ? `<a class="btn primary wide startbtn" href="#/zero/${nx.id}">Next: ${esc(nx.title)}</a>` : `<p>You finished the whole course. Your plan now moves on to real practice, starting with the easiest questions.</p>`}
      <a class="btn wide" style="margin-top:8px" href="#/today">Back to today</a>`, opt);
  };
  const draw = () => { if (i < 0) return drawIntro(); const s = S[i]; if (!s) return finish(); if (s.t === 'learn') drawLearn(s.it); else if (s.t === 'q') drawQ(s.q); else drawTry(s.items); };
  onLeave(() => { stop(); if (off) off(); });
  draw();
}
