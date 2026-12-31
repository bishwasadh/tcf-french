// Short practice with what you already know: listen and answer, type what you hear, sound pairs, words you miss,
// first texts, and a short timed test. Everything draws from finished lessons (learn.js), so nothing new shows up here.
import { state, save, today, dayRec, bump, daysBetween, keepText, put } from './store.js';
import { C } from './content.js';
import { speak, speakSound, stop, playLines, preloadLines, norm, quizClip, speakQuiz, SLOW } from './speech.js';
import { $, esc, render, onLeave, shuffle, fmtTime, toast, wc, copy, accentBar, SKIP, onSkip, onBack } from './ui.js';
import { sayText } from './tap.js';
import { pronHtml, neHtml, speedHtml, typedFit } from './say.js';
import { lessonDone, practiceItems, markMissed, markKnown, missedOpen, missedNow, saveRound, roundsOf } from './learn.js';
import { zeroLessons, stage } from './path.js';
import { ding, hush, fanfare } from './ding.js';
import { owlHtml } from './owl.js';
import { writingHelpHtml, wireWritingHelp } from './v2.js';
import { stopPic, mark, voiceMsg, fin, art, wordBar, fillBar } from './social.js';
import { wordPicture, wordThumb } from './art.js';

const view = () => $('#view'); const opt = { back: '#/practice', tab: 'practice' };
const textOf = it => it.say || sayText(it.fr);
const say = (it, slow) => { stop(); return speak(textOf(it), { rate: slow ? SLOW : Math.min(state.settings.rate, .85) }); };
// A question by ear: said once, then a short word once more slowly, until something is tapped or typed.
const ask = (it, who) => { stop(); let open = true; const shut = () => { open = false; }; for (const e of ['click', 'input']) view().addEventListener(e, shut, { once: true, capture: true }); return speakQuiz(textOf(it), Math.min(state.settings.rate, .85), () => open && !!$('#hear'), who); };

// ---------- The tools, and what to do next ----------
const FIRST = 'z01';   // the first lesson with whole words
export const TOOLS = [
  { id: 'answer', ico: '🎧', name: 'Listen and answer', sub: 'Hear something you know, then answer one question', k: 'listening', after: FIRST },
  { id: 'pairs', ico: '👂', name: 'Sound pairs', sub: 'Tell two close sounds apart', k: 'listening', after: 'n01' },
  { id: 'dictation', ico: '✍️', name: 'Type what you hear', sub: 'One word or a short sentence at a time', k: 'writing', after: FIRST },
  { id: 'firsttext', ico: '📝', name: 'Your first texts', sub: 'Small messages, with sentences to help you', k: 'writing', after: 'z09' },
  { id: 'repeat', ico: '🔁', name: 'Repeat after me', sub: 'Record yourself and compare. You can always skip it', k: 'speaking', after: FIRST },
];
// One short round a day in the plan. It changes every day.
export function dailyTool() {
  const open = TOOLS.filter(t => ['answer', 'pairs', 'dictation'].includes(t.id) && lessonDone(t.after));
  return open[Math.abs(daysBetween(state.createdAt, today())) % (open.length || 1)] || null;
}

const FINPIC = { answer: 'listening', dictation: 'text' };        // the picture on the last page of a round
// ---------- A round: some questions, one at a time. A wrong one comes back once at the end. ----------
function round({ kind, title, back, steps, draw, again, more, before }) {      // before: what Back on the first question shows
  let i = 0, right = 0, skipped = 0; const of = steps.length; const o = { ...opt, back };
  const top = () => `<div class="zbar" role="progressbar" aria-label="Progress" aria-valuenow="${Math.min(i + 1, steps.length)}" aria-valuemax="${steps.length}"><i style="width:${Math.round((i + 1) / steps.length * 100)}%"></i></div>`;
  const next = () => { hush(); stop(); i++; if (i < steps.length) draw(steps[i], api); else finish(); };
  const show = html => { render(title, top() + html, o); onSkip(() => { const s = steps[i]; if (!s.again && !s.met && !s.gone) { skipped++; s.gone = true; } next(); }); onBack(i ? () => { hush(); stop(); i--; draw(steps[i], api); } : before && (() => { hush(); stop(); before(); })); };
  const result = (ok, { msg = '', body = '', then }) => {
    ding(ok, then);
    const s = steps[i]; if (s.gone) { skipped--; s.gone = false; } if (ok && !s.again && !s.met) right++; if (!ok && !s.again && !s.met) steps.push({ ...s, again: true }); s.met = true;
    const bar = document.createElement('div'); bar.className = 'fbar ' + (ok ? 'good' : 'badf'); bar.setAttribute('role', 'status');
    bar.innerHTML = `<div class="in"><div class="msg">${msg || (ok ? 'Correct' : 'Not quite')}</div><div class="fbit">${body}</div><div class="row"><button class="primary" id="next">${ok ? 'Next' : 'Got it, next'}</button></div></div>`;
    document.body.appendChild(bar); document.body.classList.add('hasbar'); $('#next').onclick = next; $('#next').focus({ preventScroll: true }); save();
    return bar;
  };
  const finish = () => {
    const old = roundsOf(kind).filter(x => x.g === more?.g).pop(), did = of - skipped; saveRound(kind, right, of, { ...more, skipped }); dayRec(); bump('prac'); save(); const m = missedNow().length;
    render(title, `${fin({ stop: { kind: FINPIC[kind] || kind }, right, of, skipped, title: `${right} of ${of} right`, text: `${right === of ? 'All of them. Well done!' : right >= did * .6 ? 'Good work.' : 'These were hard ones. They get easier each time you hear them.'}${old ? ` Last time: ${old.r} of ${old.of}.` : ''}` })}
      <button class="primary wide startbtn" id="again">Another round</button>${m ? `<a class="btn wide" style="margin-top:8px" href="#/missed">Practise the words you missed (${m})</a>` : ''}<a class="btn wide" style="margin-top:8px" href="#/today">Back to your path</a>`, o);
    $('#again').onclick = again;
  };
  const api = { show, next, result };
  onLeave(stop); draw(steps[0], api);
}
const wireHear = play => { $('#hear').onclick = () => play(false); $('#slow').onclick = () => play(true); };
const lineHtml = it => { const p = wordThumb(it); return `${p ? `<span class="thumb">${p}</span>` : ''}<div><b lang="fr">${esc(it.fr)}</b> = ${esc(it.en)}${neHtml(it.fr, true)}${pronHtml(it.fr, it.pron)}</div>`; };
// Missed ones first, then sentences, then single words. Some luck, so rounds differ.
const choose = (pool, n) => shuffle(pool).map(it => ({ it, w: Math.random() + (state.missed[it.fr] && !state.missed[it.fr].done ? 1.5 : 0) + (it.n > 1 ? .5 : 0) })).sort((a, b) => b.w - a.w).slice(0, n).map(x => x.it);

// ================= 1. Listen and answer =================
const key = en => en.replace(/\(.*?\)/g, '').split(/[,/]/)[0].replace(/[.!?\s]+$/, '').trim().toLowerCase();
const senses = en => en.replace(/\(.*?\)/g, '').split(/[,/]/).map(s => s.replace(/[.!?\s]+$/, '').trim().toLowerCase()).filter(Boolean);
export function listenQ(it, pool) {
  if (it.piece && Math.random() < .6) return { it, q: 'Listen. Which words are missing?', hint: it.ask.replace('{}', '…'), right: it.piece, ch: shuffle([it.piece, ...shuffle(it.pieces.filter(p => p !== it.piece)).slice(0, 3)]) };
  const seen = new Set([key(it.en)]), short = x => x.n < 3, twin = x => short(x) && short(it) && senses(x.en).some(s => senses(it.en).includes(s)); const out = [];      // "then" stands in two cards: never both in one question
  const close = shuffle(pool).sort((a, b) => ((a.n > 1) === (it.n > 1) ? 0 : 1) - ((b.n > 1) === (it.n > 1) ? 0 : 1));
  for (const x of close) { if (seen.has(key(x.en)) || twin(x)) continue; seen.add(key(x.en)); out.push(x.en); if (out.length === 3) break; }
  return { it, q: 'Listen. What does it mean?', right: it.en, ch: shuffle([it.en, ...out]) };
}
export function screenAnswer() {
  const pool = practiceItems(it => !!quizClip(textOf(it)));
  round({ kind: 'answer', title: 'Listen and answer', steps: choose(pool, 8).map(it => listenQ(it, pool)), again: screenAnswer, back: '#/practice',
    draw: (s, r) => {
      r.show(`<h2 class="zq">${s.q}</h2>${s.hint ? `<div class="zen askline">${esc(s.hint)}</div>` : ''}${voiceMsg()}${speedHtml()}<div class="choices">${s.ch.map((c, k) => `<button class="choice" data-c="${k}">${esc(c)}</button>`).join('')}</div>${SKIP}`);
      wireHear(slow => say(s.it, slow)); ask(s.it);
      view().querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
        const ok = s.ch[+b.dataset.c] === s.right;
        view().querySelectorAll('[data-c]').forEach((x, k) => { x.disabled = true; if (s.ch[k] === s.right) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
        if (!ok) markMissed(s.it); r.result(ok, { body: lineHtml(s.it), then: ok ? null : () => say(s.it, true) });
      });
    } });
}

// ================= 2. Type what you hear =================
const SAME = new Set(['il', 'ils', 'elle', 'elles', 'on']);   // sound the same as another word, so they can't be typed from sound alone
const typable = it => it.n <= 7 && !SAME.has(it.fr) && !/[,/…(]/.test(it.fr) && !/[.!?].*\p{L}/u.test(it.fr);
const toWords = s => s.replace(/\s*[?!.]+/g, ' ').trim().split(/\s+/);
// Which words of the right answer were typed, in order (longest common part).
export function sameWords(typed, right) {
  const a = toWords(typed).map(norm), b = toWords(right).map(norm);
  const L = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const ok = new Set(); let i = 0, j = 0;
  while (i < a.length && j < b.length) { if (a[i] === b[j]) { ok.add(j); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
  return ok;
}
export function screenDictation(mode) {
  const all = practiceItems(it => typable(it) && !!quizClip(textOf(it))); const short = all.filter(it => it.n === 1), long = all.filter(it => it.n > 1);
  if (mode !== 'words' && mode !== 'sentences') mode = long.length >= 6 && lessonDone('z14') ? 'sentences' : 'words';
  let pool = mode === 'words' ? short : long; if (pool.length < 3) { pool = all; mode = ''; }
  round({ kind: 'dictation', title: 'Type what you hear', steps: choose(pool, 6).map(it => ({ it })), again: () => screenDictation(mode), back: '#/practice',
    draw: (s, r) => {
      const right = textOf(s.it).trim();
      r.show(`${short.length >= 3 && long.length >= 3 ? `<div class="tabs2">${[['words', 'Words'], ['sentences', 'Sentences']].map(([m, n]) => `<button class="${m === mode ? 'on' : ''}" data-m="${m}">${n}</button>`).join('')}</div>` : ''}
        <h2 class="zq">Listen and type what you hear</h2>${voiceMsg()}${speedHtml()}
        <input type="text" id="ty" enterkeyhint="go" lang="fr" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Type what you hear">
        <div class="accents">${[...'éèêàçôîùœ'].map(c => `<button data-ac="${c}">${c}</button>`).join('')}</div>
        <div id="hint"></div><div class="navrow"><button id="hb">Hint</button>${SKIP}<button class="primary grow" id="ck">Check</button></div>`);
      const ty = $('#ty'); wireHear(slow => say(s.it, slow)); ask(s.it);
      view().querySelectorAll('[data-m]').forEach(b => b.onclick = () => { location.hash = '#/dictation/' + b.dataset.m; });
      view().querySelectorAll('[data-ac]').forEach(b => b.onclick = () => { ty.setRangeText(b.dataset.ac, ty.selectionStart, ty.selectionEnd, 'end'); ty.focus(); });
      $('#hb').onclick = () => { $('#hint').innerHTML = `<p class="muted">It means: ${esc(s.it.en)}<br>It starts like this: <b lang="fr">${esc(toWords(right).map(w => w[0] + '…').join(' '))}</b></p>`; ty.focus(); };
      const go = () => {
        const v = ty.value.trim(); if (!v) { toast('Type something first, or ask for a hint.'); return; }
        const fit = typedFit(v, right), ok = !!fit || norm(v) === norm(s.it.en); const got = sameWords(v, right); const flat = x => toWords(x.toLowerCase().replace(/’/g, "'")).join(' ');
        const spelled = ok && flat(v) !== flat(right);
        view().querySelectorAll('button,input').forEach(x => { if (!['hear', 'slow'].includes(x.id) && !x.closest('.speed,.teacher')) x.disabled = true; });
        if (!ok) markMissed(s.it);
        r.result(ok, { then: ok ? null : () => say(s.it, true), msg: ok ? (fit === 'sound' ? 'You heard it right. It is written:' : spelled ? 'Right. Look at how it is written' : 'Correct') : 'Almost. It is written:',
          body: `<div class="dict" lang="fr">${toWords(right).map((w, k) => ((ok && fit !== 'sound') || got.has(k) ? esc(w) : `<mark>${esc(w)}</mark>`)).join(' ')}</div><div>${esc(s.it.en)}</div>${pronHtml(s.it.fr, s.it.pron)}` });
      };
      $('#ck').onclick = go; ty.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); go(); } };
    } });
}

// ================= 3. Sound pairs =================
const GROUPS = [
  { id: 'first', title: 'First sounds', after: 'n01', letters: true, hint: 'Each sound plays twice. Listen to one, then the other, until you hear the difference.' },
  { id: 'e', sound: 'é/è', title: 'é and è', after: 'z05' }, { id: 'u', sound: 'u/ou', title: 'u and ou', after: 'z06' }, { id: 'eu', sound: 'eu/ou', title: 'eu and ou', after: 'z06' },
  { id: 'anon', sound: 'an/on', title: 'an and on', after: 'z07' }, { id: 'anin', sound: 'an/in', title: 'an and in', after: 'z07' }, { id: 'onin', sound: 'on/in', title: 'on and in', after: 'z07' },
  { id: 'end', sound: 'final consonant', title: 'Silent or spoken ending', after: 'z08' }, { id: 'rl', sound: 'r/l', title: 'r and l', after: 'z08' },
];
function pairsOf(g) {
  if (!g.letters) return (C.v2.sounds?.pairs || []).filter(p => p.sound === g.sound && quizClip(p.a) && quizClip(p.b));
  const L = (zeroLessons().find(l => l.id === 'n01')?.items || []).filter(it => quizClip('~' + it.say)); const by = f => L.find(it => it.fr === f);
  return [['a', 'é'], ['o', 'ou'], ['a', 'o'], ['é', 'i'], ['é', 'ou'], ['an', 'on'], ['on', 'in'], ['an', 'in']].filter(([a, b]) => by(a) && by(b)).map(([a, b]) => ({ id: 'n-' + a + '-' + b, a, b, aEn: 'sounds like ' + by(a).en, bEn: 'sounds like ' + by(b).en, sayA: by(a).say, sayB: by(b).say, letters: true, hint: g.hint }));
}
const sideEx = g => { const p = pairsOf(g)[0]; return p ? `<span lang="fr">${esc(p.a)}</span> and <span lang="fr">${esc(p.b)}</span>` : ''; };
export function screenPairs(id) {
  const g = GROUPS.find(x => x.id === id); const o = { ...opt };
  if (!g || !pairsOf(g).length) {
    const last = k => roundsOf('pairs').filter(x => x.g === k).pop(); const all = GROUPS.filter(x => pairsOf(x).length);
    render('Sound pairs', `<section class="lead"><h2>Two sounds that are easy to mix up</h2><p>First you compare them as often as you like. Then you hear one and choose. In the test the woman and the man take turns. No speaking needed.</p></section>
      <ul class="rows">${all.map(x => { const l = last(x.id); return `<li><a class="zrow" href="#/pairs/${x.id}">${stopPic({ kind: 'pairs', id: x.id }, mark(l))}<span class="grow">${esc(x.title)}<span class="small muted sub">${sideEx(x)}${l ? `, last time ${l.r} of ${l.of}` : ''}</span></span></a></li>`; }).join('')}</ul>`, o); return;
  }
  const wrong = p => state.drills.wrong?.['s:' + p.id] || 0; const all = shuffle(pairsOf(g)).sort((a, b) => wrong(b) - wrong(a));
  const play = (p, side, slow, who) => { stop(); return p.letters ? speakSound(side ? p.sayB : p.sayA, slow ? SLOW : .85, true) : speak(side ? p.b : p.a, { rate: slow ? SLOW : .85, who }); };
  const cardBtn = (p, side, attr) => `<button class="pairbtn" ${attr}="${side}"><b lang="fr">${esc(side ? p.b : p.a)}</b>${p.letters ? '' : pronHtml(side ? p.b : p.a)}<span>${esc(side ? p.bEn : p.aEn)}</span></button>`;
  const learn = all.slice(0, Math.min(3, all.length)); let k = 0; onLeave(stop); o.back = '#/pairs';
  const compare = () => {
    const p = learn[k];
    render(g.title, `<h2 class="zq">Tap each one and compare</h2><p class="muted">${esc(p.hint)}</p><div class="pairrow">${cardBtn(p, 0, 'data-s')}${cardBtn(p, 1, 'data-s')}</div>${speedHtml()}
      <div class="navrow"><button id="both">🔊 Play both</button><button class="primary grow" id="nx">${k + 1 < learn.length ? 'Next pair' : 'I am ready, test me'}</button></div>`, o);
    view().querySelectorAll('[data-s]').forEach(b => b.onclick = () => play(p, +b.dataset.s));
    let run = 0; $('#both').onclick = async () => { const me = ++run; for (const s of [0, 1]) { if (me !== run || !view().querySelector('.pairrow')) return; if (await play(p, s) === false) return; await new Promise(r => setTimeout(r, 500)); } };
    $('#nx').onclick = () => { run++; stop(); if (++k < learn.length) compare(); else test(); }; onBack(k ? () => { run++; stop(); k--; compare(); } : null);
  };
  const test = () => {
    const steps = shuffle(Array.from({ length: 8 }, (_, n) => ({ p: all[n % Math.min(all.length, 6)], t: Math.random() < .5 ? 0 : 1, who: Math.random() < .5 ? 'w' : 'm' })));      // the woman and the man in turn: an ear that knows two voices knows the sound, not the person
    round({ kind: 'pairs', title: g.title, back: '#/pairs', steps, more: { g: g.id }, again: () => screenPairs(g.id), before: () => { k = learn.length - 1; compare(); },
      draw: (s, r) => {
        const chosen = state.settings.teacher, who = () => (state.settings.teacher === chosen ? s.who : undefined);      // a tap on Woman or Man counts from then on
        r.show(`<h2 class="zq">Which one do you hear?</h2>${voiceMsg()}${speedHtml()}<div class="pairrow">${cardBtn(s.p, 0, 'data-c')}${cardBtn(s.p, 1, 'data-c')}</div>${SKIP}`);
        const go = slow => play(s.p, s.t, slow, who()); wireHear(go); if (s.p.letters) go(); else ask({ say: s.t ? s.p.b : s.p.a }, who());
        view().querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
          const ok = +b.dataset.c === s.t; const w = state.drills.wrong ||= {}, id = 's:' + s.p.id; const d = state.drills.sounds ||= { n: 0, ok: 0 }; d.n++; d.date = today();
          if (ok) { d.ok++; if (w[id] && !--w[id]) delete w[id]; } else w[id] = (w[id] || 0) + 1;
          view().querySelectorAll('[data-c]').forEach(x => { x.disabled = true; if (+x.dataset.c === s.t) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
          const name = side => `<b lang="fr">${esc(side ? s.p.b : s.p.a)}</b>`;
          const bar = r.result(ok, { msg: ok ? 'Correct' : 'It was the other one', body: `You heard ${name(s.t)}. Compare: <div class="row" style="margin-top:8px"><button data-h="0">🔊 ${name(0)}</button><button data-h="1">🔊 ${name(1)}</button></div>` });
          bar.querySelectorAll('[data-h]').forEach(x => x.onclick = () => play(s.p, +x.dataset.h, false, who()));
        });
      } });
  };
  compare();
}

// ================= 4. Words you miss =================
export function screenMissed() {
  const list = missedNow().slice(0, 12), all = missedOpen(); let i = 0, shown = false, knew = 0;
  onLeave(stop);
  const draw = () => {
    const m = list[i];
    if (!m) {
      if (i) { dayRec(); bump('prac'); save(); } const more = missedNow().length;
      render('Words you miss', `${i ? fin({ stop: { kind: 'words' }, right: knew, of: i, title: `You knew ${knew} of ${i}`, text: 'A word leaves this list when you know it on two different days.' }) : `<section class="lead center">${art('cards', 'sun', 'huge')}<h2>${all.length ? 'Done for today' : 'Nothing here right now'}</h2><p>${all.length ? 'A word leaves this list when you know it on two different days.' : 'When you get a word wrong in a lesson or in practice, it comes here, so you can meet it again.'}</p></section>`}
        ${more && i ? '<button class="primary wide startbtn" id="again">Go through the rest</button>' : ''}<a class="btn wide" style="margin-top:8px" href="#/practice">Back to practice</a>
        ${all.length ? `<section class="group" style="margin-top:20px"><h3>On your list <span class="muted">${all.length}</span></h3>${speedHtml()}<ul class="rows">${all.slice(0, 40).map(x => `<li><div class="zrow"><span class="grow"><b lang="fr">${esc(x.fr)}</b><span class="small muted sub">${esc(x.en)}${x.ok ? ', known once' : ''}</span></span><button class="ghost" data-h="${esc(x.fr)}" aria-label="Listen">🔊</button></div></li>`).join('')}</ul></section>` : ''}`, opt);
      if ($('#again')) $('#again').onclick = screenMissed; view().querySelectorAll('[data-h]').forEach(b => b.onclick = () => say(state.missed[b.dataset.h])); return;
    }
    const back = m.ok > 0;   // second time: from English to French
    render('Words you miss', `<div class="zbar"><i style="width:${Math.round((i + 1) / list.length * 100)}%"></i></div><h2 class="zq">${back ? 'How do you say this in French?' : 'Do you remember this one?'}</h2>
      <section class="learncard center">${shown || back ? (p => (p ? `<div class="wpic low">${p}</div>` : ''))(wordPicture(m, null, { foot: true })) : ''}<div class="zword" ${back && !shown ? '' : 'lang="fr"'}>${esc(back && !shown ? m.en : m.fr)}</div>${shown ? `<div class="zen">${esc(m.en)}</div>${pronHtml(m.fr, m.pron)}` : '<p class="muted">Think first, then look.</p>'}
        ${back && !shown ? '' : `<div class="row hearrow"><button class="${shown ? '' : 'primary'}" id="hear">🔊 Listen</button><button id="slow">🐢 Slower</button></div>${speedHtml()}`}</section>
      <div class="navrow">${shown ? '<button class="grow" id="no">Not yet</button><button class="primary grow" id="yes">I knew it</button>' : '<button class="primary grow" id="sh">Show the answer</button>'}</div>`, opt);
    if ($('#hear')) { wireHear(slow => say(m, slow)); say(m); }
    if ($('#sh')) $('#sh').onclick = () => { shown = true; draw(); };
    const go = ok => { stop(); if (ok) { knew++; markKnown(m.fr); } else markMissed(m); save(); i++; shown = false; draw(); };
    if (shown) { $('#yes').onclick = () => go(true); $('#no').onclick = () => go(false); }
  };
  draw();
}

// ================= 5. Your first texts =================
export function screenFirstText(id) {
  const all = C.v2['first-texts']?.texts || []; const t = all.find(x => x.id === id); const done = x => state.writings.filter(w => w.task === 'first' && w.prompt === x.id);
  if (!t) {
    render('Your first texts', `<section class="lead"><h2>Write small, real messages</h2><p>You get a task and some sentences to help you. The last ones look like task 1 of the exam.</p></section>
      <ul class="rows">${all.map(x => { const d = done(x).length; return `<li><a class="zrow" href="#/firsttext/${x.id}">${stopPic({ kind: 'text', id: x.id }, mark(d))}<span class="grow">${esc(x.title)}<span class="small muted sub">About ${x.min} words</span></span></a></li>`; }).join('')}</ul>`, opt); return;
  }
  const dk = 'draft-first-' + t.id; const o = { ...opt, back: '#/firsttext' }; onLeave(stop);
  render(t.title, `<section class="lead"><h2>${esc(t.title)}</h2><p>${esc(t.en)}</p><p class="small muted" lang="fr">${esc(t.fr)}</p></section>
    <textarea id="txt" lang="fr" autocorrect="off" spellcheck="false" autocapitalize="sentences" placeholder="Écrivez ici…" aria-label="Your text">${esc(localStorage.getItem(dk) || '')}</textarea>${wordBar(t.min, Math.round(t.min * 2.5))}<div class="counter" id="cnt"></div>
    <div class="accents">${[...'éèêàçôîùœ'].map(c => `<button data-ac="${c}">${c}</button>`).join('')}</div>
    <section class="group"><h3>Tap a sentence to use it</h3>${speedHtml()}<ul class="rows">${t.use.map(([f, e]) => `<li><div class="zrow"><button class="ghost" data-h="${esc(f)}" aria-label="Listen">🔊</button><button class="zrow plain" data-ins="${esc(f)}"><span class="grow"><b lang="fr">${esc(f)}</b><span class="small muted sub">${esc(e)}</span></span></button></div></li>`).join('')}</ul></section>
    <button class="primary wide startbtn" id="save">I am done, compare with an example</button>`, o);
  const ta = $('#txt'); const upd = () => { const n = wc(ta.value); fillBar(n); $('#cnt').textContent = `${n} words, aim for about ${t.min}`; $('#cnt').className = 'counter ' + (n >= t.min ? 'okc' : ''); put(dk, ta.value); };
  const ins = x => { const p = ta.selectionStart; const gap = p && !/\s$/.test(ta.value.slice(0, p)) && x.length > 1 ? ' ' : ''; ta.setRangeText(gap + x, p, ta.selectionEnd, 'end'); upd(); };
  ta.oninput = upd; upd();
  view().querySelectorAll('[data-ac]').forEach(b => b.onclick = () => { ins(b.dataset.ac); ta.focus(); });
  view().querySelectorAll('[data-ins]').forEach(b => b.onclick = () => { ins(b.dataset.ins); toast('Added to your text'); });
  view().querySelectorAll('[data-h]').forEach(b => b.onclick = () => { stop(); speak(b.dataset.h.replace('…', ''), { rate: .75 }); });
  $('#save').onclick = () => {
    const text = ta.value.trim(), n = wc(text); if (n < 3) { toast('Write a few words first. The sentences below can help.'); return; }
    const w = keepText({ task: 'first', prompt: t.id, text, words: n });
    bump('writing'); bump('prac'); if (save()) localStorage.removeItem(dk);
    render(t.title, `<section class="lead"><h2>Your text is saved</h2><p>${n} words. Now check it yourself, one point at a time.</p></section>
      <div class="card">${t.check.map(c => `<label class="check"><input type="checkbox"> <span>${esc(c)}</span></label>`).join('')}</div>
      <section class="group"><h3>Your text</h3>${accentBar('mine', true)}<textarea id="mine" lang="fr" autocorrect="off" spellcheck="false" style="min-height:110px" aria-label="Your text">${esc(text)}</textarea>${writingHelpHtml('first')}</section>
      <section class="group"><h3>One way to write it</h3><div class="card"><p lang="fr" class="tapfr" style="margin-top:0">${esc(t.model)}</p><p class="small muted">${esc(t.modelEn)}</p><button id="hear">🔊 Listen</button>${speedHtml()}</div></section>
      <button class="wide" id="cp">📋 Copy it, to ask Claude for corrections</button><a class="btn primary wide startbtn" href="#/firsttext">Done</a>`, o);
    let later = 0; const mine = $('#mine'), keepMine = () => { clearTimeout(later); if (mine.value.trim() && mine.value !== w.text) { w.text = mine.value; w.words = wc(mine.value); save(); } }; mine.addEventListener('input', () => { clearTimeout(later); later = setTimeout(keepMine, 800); }); onLeave(keepMine);      // what you repair here is kept too
    wireWritingHelp(mine, 'first'); $('#hear').onclick = () => { stop(); speak(t.model, { rate: .75 }); };
    $('#cp').onclick = () => copy(`I am a beginner in French. Please correct my text in simple English. Show each mistake, the right form and one short reason.\n\nTask: ${t.en}\n\nMy text:\n${$('#mine').value}`);
  };
}

// ================= 6. Short timed test =================
// 12 questions in 15 minutes: the same time per question as the real listening (35 min for 39) and reading (60 min for 39).
const QK = 'quicktest-run', MIN = 15;
const PLAN = () => (stage() < 2 ? ['A1', 'A1', 'A1', 'A2', 'A2', 'B1'] : ['A1', 'A2', 'A2', 'B1', 'B1', 'B2']);
function pickTest() {
  const one = skill => { const used = new Set(); return PLAN().map(lv => { const L = shuffle(C[skill].filter(x => x.lvl === lv && !used.has(x.id))).sort((a, b) => (state.done[a.id] ? 1 : 0) - (state.done[b.id] ? 1 : 0)); used.add(L[0].id); return L[0].id; }); };
  return [...one('listening'), ...one('reading')];
}
export function screenQuickTest() {
  let run = null; try { run = JSON.parse(localStorage.getItem(QK)); } catch { } if (run && !run.ids?.every(id => C.byId[id])) run = null;
  const keep = () => localStorage.setItem(QK, JSON.stringify(run)); let tick; onLeave(() => { clearInterval(tick); stop(); document.body.dataset.mode = ''; });
  const intro = () => {
    const last = roundsOf('test').pop();
    render('Short timed test', `<section class="lead"><h2>A small taste of the exam</h2><p>6 listening and 6 reading questions in ${MIN} minutes. That is about the same time per question as the real TCF Canada.</p><p>Like the real one, it is all in French and each recording plays once. This short test always goes forward. In the real reading part you can go back and change an answer.</p>
      ${stage() === 0 ? '<div class="note">You are still in the beginner course, so most of it will be too hard for now. That is normal. Try it to see what the exam looks like, or come back after your lessons.</div>' : ''}${last ? `<p class="muted">Last time: ${last.r} of ${last.of} right.</p>` : ''}</section>
      <button class="primary wide startbtn" id="go">Start the ${MIN} minutes</button><a class="btn wide" style="margin-top:8px" href="#/mock">See the full mock test</a>`, opt);
    $('#go').onclick = () => { run = { ids: pickTest(), ans: [], end: Date.now() + MIN * 60e3, played: false }; keep(); start(); };
  };
  const start = () => { document.body.dataset.mode = 'exam'; const t = () => { const left = (run.end - Date.now()) / 1000, el = $('#timer'); if (el) { el.textContent = fmtTime(left); el.classList.toggle('low', left < 120); } if (left <= 0) finish(); }; tick = setInterval(t, 1000); draw(); if (run) t(); };
  const draw = () => {
    const n = run.ans.length; if (n >= run.ids.length) return finish(); const it = C.byId[run.ids[n]], L = it.skill === 'listening', wait = L && !run.played; let picked = null; preloadLines(it); preloadLines(C.byId[run.ids[n + 1]]);
    render(`Question ${n + 1} of ${run.ids.length}`, `<div class="spread" style="margin-bottom:10px"><span class="chip">${L ? 'Listening' : 'Reading'}</span><span class="timer" id="timer" aria-label="Time left"></span></div>
      ${L ? `<button class="primary wide startbtn" id="play" ${run.played ? 'disabled' : ''}>${run.played ? 'Played once' : '▶ Play, once only'}</button>` : `<div class="text" lang="fr">${esc(it.text)}</div>`}
      ${wait ? '<p class="center muted" id="after" style="margin-top:16px">The question comes after the recording, like in the computer exam.</p>' : ''}
      <div id="ask" ${wait ? 'hidden' : ''}><h2 class="zq" lang="fr" style="margin-top:16px">${esc(it.q)}</h2><div class="choices">${it.ch.map((c, k) => `<button class="choice" data-c="${k}" lang="fr">${esc(c)}</button>`).join('')}</div></div>
      <div class="navrow"><button id="skip">Skip</button><button class="primary grow" id="nx" disabled>Next question</button></div><p class="center small"><button class="ghost small" id="quit">Stop the test</button></p>`, { tab: 'practice' });
    if (L) $('#play').onclick = async e => { run.played = true; keep(); const b = e.currentTarget; b.disabled = true; b.textContent = 'Playing…'; const whole = await playLines(it, 0, it.lines.length - 1, { rate: 1, real: true }); if (b.isConnected && whole === false) { run.played = false; keep(); b.disabled = false; b.textContent = 'Play again'; } else if (b.isConnected) { b.textContent = 'Played once'; $('#after').hidden = true; $('#ask').hidden = false; } };
    view().querySelectorAll('[data-c]').forEach(b => b.onclick = () => { picked = +b.dataset.c; view().querySelectorAll('[data-c]').forEach(x => x.classList.toggle('sel', x === b)); $('#nx').disabled = false; });
    const adv = v => { stop(); run.ans.push(v); run.played = false; keep(); draw(); const el = $('#timer'); if (el) el.textContent = fmtTime((run.end - Date.now()) / 1000); };
    $('#nx').onclick = () => adv(picked); $('#skip').onclick = () => adv(null);
    $('#quit').onclick = () => { if (confirm('Stop the test? This try is not saved.')) { clearInterval(tick); stop(); localStorage.removeItem(QK); document.body.dataset.mode = ''; run = null; intro(); } };
  };
  const finish = () => {
    clearInterval(tick); stop(); document.body.dataset.mode = ''; localStorage.removeItem(QK); const items = run.ids.map(id => C.byId[id]), ok = items.map((it, k) => run.ans[k] === it.a);
    const part = s => { const I = items.map((it, k) => [it, ok[k]]).filter(([it]) => it.skill === s); return [I.filter(x => x[1]).length, I.length]; }; const l = part('listening'), r = part('reading'); const right = l[0] + r[0];
    saveRound('test', right, items.length, { l: l[0], re: r[0] }); dayRec(); bump('prac');
    if (stage() > 0) items.forEach((it, k) => { if (!ok[k] && run.ans[k] != null) { const m = state.mistakes[it.id]; if (m && !m.fixed) m.n = (m.n || 1) + 1; else state.mistakes[it.id] = { key: it.id, skill: it.skill, itemId: it.id, src: 'test', type: it.tag || 'detail', date: today(), fixed: false, n: 1 }; } });
    save();
    const ans = run.ans; const old = roundsOf('test').slice(-2, -1)[0];
    const passed = right >= items.length * .7; if (passed) fanfare();
    render('Test result', `<section class="lead center">${passed ? owlHtml() : ''}<h2 class="big">${right} of ${items.length} right</h2><p>Listening ${l[0]} of ${l[1]}, reading ${r[0]} of ${r[1]}.${old ? ` Last time: ${old.r} of ${old.of}.` : ''}</p><p class="small muted">This test is too short to tell your NCLC level. The full mock test does that.</p></section>
      <section class="group"><h3>Look at the answers</h3>${items.map((it, k) => `<details class="card"><summary><span class="${ok[k] ? 'ok' : 'bad'}">${ok[k] ? '✓' : '✗'}</span> <span lang="fr">${esc(it.q)}</span>${it.en?.q ? `<span class="small muted sub">${esc(it.en.q)}</span>` : ''}</summary>
        <p>Your answer: ${ans[k] == null ? 'none' : `<span lang="fr">${esc(it.ch[ans[k]])}</span>`}<br>Right answer: <b lang="fr">${esc(it.ch[it.a])}</b>${it.en?.ch?.[it.a] ? ` (${esc(it.en.ch[it.a])})` : ''}</p><p class="small">${esc(it.why[it.a])}</p>
        ${it.lines ? it.lines.map((x, j) => `<p class="small" lang="fr">${esc(x[1])}${it.en?.lines?.[j] ? `<span class="en" lang="en">${esc(it.en.lines[j])}</span>` : ''}</p>`).join('') : `<div class="text tapfr" lang="fr">${esc(it.text)}</div>`}</details>`).join('')}</section>
      <a class="btn primary wide startbtn" href="#/practice">Back to practice</a>`, opt);
    run = null;
  };
  // The time ran out while the app was closed: what was answered still counts.
  if (run && run.end > Date.now()) start(); else if (run?.ans.some(a => a != null)) finish(); else { localStorage.removeItem(QK); intro(); }
}
