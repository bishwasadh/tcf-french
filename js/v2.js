// Version 2 screens and helpers: grammar, Real French + shadowing, repeat-after-me, question bank,
// weekly recording, writing help (templates, tu/vous, LanguageTool), plan helpers, Copy for Claude, credits.
import { ding } from './ding.js';
import { state, save, today, addDays, daysBetween, dayRec, bump } from './store.js';
import { C } from './content.js';
import { speak, stop, isStandalone, isIOS, safariUrl } from './speech.js';
import { nclc, nclcLabel, TARGET } from './scoring.js';
import { $, esc, render, toast, copy, onLeave, fmtTime, pick, shuffle, block } from './ui.js';
import * as REC from './recorder.js';
import { recordBox } from './recbox.js';
import { pronHtml, wordByWord, wireWords, speakPanel, speedHtml } from './say.js';
import { knownItems } from './learn.js';
import { planStart, stage } from './path.js';

const SKILLS = ['listening', 'reading', 'writing', 'speaking'];
const view = () => $('#view');
const rate = () => state.settings.rate;
const wireSay = (root = view()) => root.querySelectorAll('[data-say]').forEach(b => b.onclick = () => speak(b.dataset.say, { accent: b.dataset.acc || 'main', rate: rate() }));

// ================= Plan helpers (C8) =================
export function latest(skill) {
  const ms = Object.values(state.mocks).filter(m => m[skill] != null).sort((a, b) => ((a[skill + 'Date'] || a.date) < (b[skill + 'Date'] || b.date) ? 1 : -1));
  if (ms.length) return { score: ms[0][skill], src: `mock, ${ms[0][skill + 'Date'] || ms[0].date}` };
  if (state.placement) return { score: state.placement[skill], src: 'placement estimate' };
  return null;
}
const fullMock = m => SKILLS.every(k => m[k] != null);
// Month-3 checkpoint: the first full mock taken after week 12 decides the goal.
export function checkpoint() {
  const age = daysBetween(planStart(), today());
  const from = addDays(planStart(), 84);
  if (age < 84) return { status: 'wait', daysLeft: 84 - age };
  const m = Object.values(state.mocks).filter(x => x.date >= from && fullMock(x)).sort((a, b) => (a.date < b.date ? -1 : 1))[0];
  if (!m) return { status: 'due' };
  const levels = Object.fromEntries(SKILLS.map(k => [k, nclc(k, m[k])]));
  const all5 = SKILLS.every(k => levels[k] >= 5);
  if (!state.checkpoint) { state.checkpoint = { date: today(), mockDate: m.date, all5 }; save(); }
  return { status: 'done', all5, levels, mock: m };
}
export function monthThreeGoal() { const c = checkpoint(); return c.status === 'done' && c.all5; }

// Weakest skill = lowest score compared with the current goal line.
export function weakestSkill() {
  const goal = monthThreeGoal() ? 7 : 5;
  let best = null;
  for (const k of SKILLS) { const l = latest(k); if (!l) continue; const r = l.score / TARGET[k][goal]; if (!best || r < best.r) best = { k, r }; }
  return best?.k || null;
}
// Missed weekdays in the last 3 days. Each missed day adds a third of its work to each of the next 3 days.
export function missedDays() {
  const out = [];
  for (let k = 1; k <= 3; k++) {
    const day = addDays(today(), -k);
    if (day < state.createdAt) continue;
    const dow = new Date(day + 'T12:00').getDay();
    if (dow === 0 || dow === 6) continue;
    const d = state.days[day];
    if (!d || Object.values(d.blocks).filter(Boolean).length < 2) out.push(day);
  }
  return out;
}
export const EXTRA = { listening: 2, reading: 1, speaking: 3 }; // a third of a normal weekday

// ================= Copy for Claude (C8) =================
export function forClaudeText() {
  const t = today();
  const ms = Object.values(state.mistakes).filter(m => m.date === t || m.fixedDate === t).map(m => C.byId[m.itemId] && { m, it: C.byId[m.itemId] }).filter(Boolean);
  const L = [`My TCF French study today (${t}). Goal: NCLC ${monthThreeGoal() ? 7 : 5}.`];
  const lesson = Object.entries(state.grammar).find(([, g]) => g.date === t);
  if (lesson) { const g = (C.v2.grammar?.lessons || []).find(x => x.id === lesson[0]); if (g) L.push(`Grammar lesson: ${g.title} (${lesson[1].right}/${lesson[1].of} right).`); }
  const w = state.writings.filter(x => x.date === t).pop();
  if (w) L.push(`\nMy writing today (${w.task}, ${w.words} words):\n${w.text}`);
  if (ms.length) {
    L.push(`\nMistakes today (${ms.length}):`);
    ms.forEach(({ m, it }, i) => L.push(`${i + 1}. [${it.skill}, ${m.type}${m.fixed ? ', fixed later' : ''}] ${it.q} — right answer: ${it.ch[it.a]}${it.skill === 'reading' && it.ev ? ` (evidence: "${it.ev}")` : ''}${it.skill === 'listening' ? `\n   Script: ${it.lines.map(l => l[1]).join(' ')}` : ''}`));
  } else L.push('\nNo listening/reading mistakes today.');
  const dw = Object.entries(state.drills.wrong || {}).sort((x, y) => y[1] - x[1]).slice(0, 10).map(([k]) => drillLabel(k)).filter(Boolean);
  if (dw.length) L.push(`\nDrill items I keep missing: ${dw.join('; ')}`);
  L.push('\nPlease explain each mistake in simple English, then give me 3 short practice questions on my weakest point.');
  return L.join('\n');
}

function drillLabel(k) {
  const [t, id, x] = k.split(':');
  if (t === 'g') { const n = (C.v2.gender?.nouns || []).find(n => n.id === id); return n && `gender of "${n.noun}"`; }
  if (t === 'v') { const v = (C.v2.verbs?.verbs || []).find(v => v.id === id); return v && `${v.inf} (${x.replace('_', ' ')})`; }
  if (t === 's') { const p = (C.v2.sounds?.pairs || []).find(p => p.id === id); return p && `hearing ${p.a} vs ${p.b}`; }
  if (t === 'l') return `linking word "${id}"`;
  return null;
}

// ================= Grammar (C3) =================
const GRAMMAR_WORDS = `<details class="tip"><summary>Grammar words in plain English</summary><p>
  <b>noun</b>: a person, place or thing (table, city) · <b>verb</b>: an action or state (eat, be) · <b>adjective</b>: describes a noun (big, red) ·
  <b>pronoun</b>: stands in for a noun (he, it) · <b>article</b>: a, the, some · <b>singular / plural</b>: one / more than one ·
  <b>masculine / feminine</b>: the two groups of French nouns (un / une) · <b>infinitive</b>: the basic form of a verb (to eat = manger) ·
  <b>past participle</b>: the “eaten” in “I have eaten” · <b>subject</b>: who does the action · <b>direct object</b>: who or what receives it ·
  <b>negative</b>: saying no or not</p></details>`;
export function todaysLesson() {
  const L = C.v2.grammar?.lessons || []; if (!L.length) return null;
  const doneToday = L.find(x => state.grammar[x.id]?.date === today());
  if (doneToday) return doneToday;
  return L.find(x => !state.grammar[x.id]) || L.slice().sort((a, b) => (state.grammar[a.id].right / state.grammar[a.id].of) - (state.grammar[b.id].right / state.grammar[b.id].of) || (state.grammar[a.id].date < state.grammar[b.id].date ? -1 : 1))[0];
}
export function screenGrammar() {
  const L = C.v2.grammar?.lessons || [];
  if (!L.length) { render('Grammar', `<div class="card muted">Grammar lessons are coming soon.</div>`, { back: '#/practice', tab: 'practice' }); return; }
  const t = todaysLesson();
  const lv = [...new Set(L.map(x => x.lvl))];
  render('Grammar', `<section class="now"><p>Today's lesson</p><h2>${esc(t.title_en || t.title)}</h2><a class="btn go" href="#/lesson/${esc(t.id)}">${state.grammar[t.id]?.date === today() ? 'Open again' : 'Start (about 10 min)'}</a></section>
    ${lv.map(l => `<section class="group"><h3>${esc(l)}</h3><ul class="rows list">${L.filter(x => x.lvl === l).map(x => { const g = state.grammar[x.id]; return `<li data-k="grammar"><a class="zrow" href="#/lesson/${esc(x.id)}"><span class="ico">${g ? (g.right === g.of ? '✓' : '🔁') : L.indexOf(x) + 1}</span><span class="grow">${esc(x.title_en || x.title)}${g ? `<span class="small muted sub">${g.right} of ${g.of} right</span>` : ''}</span></a></li>`; }).join('')}</ul></section>`).join('')}`, { back: '#/practice', tab: 'practice' });
}
export function screenLesson(id) {
  const L = C.v2.grammar?.lessons || [];
  const x = id === 'today' ? todaysLesson() : L.find(l => l.id === id);
  if (!x) { location.hash = '#/grammar'; return; }
  const picks = x.check.map(() => null); let checked = false;
  const draw = () => {
    const right = x.check.filter((q, i) => picks[i] === q.a).length;
    render(x.title_en || x.title, `<div class="row" style="margin-bottom:6px"><span class="chip">${esc(x.lvl)}</span><span class="chip">Grammar</span><span class="small muted tapfr" lang="fr">${esc(x.title)}</span></div>
      ${GRAMMAR_WORDS}
      <div class="card"><p style="margin-top:0;white-space:pre-wrap">${esc(x.explain)}</p>
        <ul class="list">${x.examples.map(([f, e]) => `<li><button class="ghost" data-say="${esc(f)}" aria-label="Listen">🔊</button> <span lang="fr" class="tapfr"><b>${esc(f)}</b></span><div class="small muted">${esc(e)}</div></li>`).join('')}</ul>
        ${x.tip_qc ? `<div class="note">🍁 <b>Quebec:</b> ${esc(x.tip_qc)}</div>` : ''}</div>
      <div class="card"><b>Check yourself</b>${x.check.map((q, i) => `<div style="margin-top:10px"><div lang="fr">${i + 1}. ${esc(q.q)}</div><div class="choices">${q.ch.map((c, k) => {
        const cls = checked ? (k === q.a ? 'right' : k === picks[i] ? 'wrong' : '') : k === picks[i] ? 'sel' : '';
        return `<button class="choice ${cls}" data-q="${i}" data-ch="${k}" lang="fr" ${checked ? 'disabled' : ''}>${esc(c)}</button>`;
      }).join('')}</div></div>`).join('')}
      ${checked ? `<div class="${right === x.check.length ? 'goodnote' : 'note'}">${right}/${x.check.length} right.${right < x.check.length ? ' This lesson comes back later.' : ' Bien joué ! (Well done!)'}</div><a class="btn primary wide" href="#/today">Back to the road</a><a class="btn wide" href="#/grammar" style="margin-top:8px">All lessons</a>`
        : `<button class="primary wide" id="ck" ${picks.includes(null) ? 'disabled' : ''}>Check answers</button>`}</div>`, { back: '#/grammar', tab: 'practice' });
    wireSay();
    view().querySelectorAll('[data-q]').forEach(b => b.onclick = () => { picks[b.dataset.q] = Number(b.dataset.ch); draw(); });
    const ck = $('#ck'); if (ck) ck.onclick = () => {
      checked = true; ding(x.check.every((q, i) => picks[i] === q.a));
      state.grammar[x.id] = { date: today(), right: x.check.filter((q, i) => picks[i] === q.a).length, of: x.check.length };
      dayRec().blocks.grammar = true; bump('grammar'); save(); draw();
    };
  };
  draw();
}

// ================= Real French + shadowing (C5) =================
const SECTIONS = { listening: '🎧 Listening', reading: '📖 Reading', speaking: '🗣️ Speaking', writing: '✍️ Writing', tests: '📝 Tests', words: '🃏 Words' };
export function screenReal() {
  const K = C.v2.links?.links || [];
  let html = `<p class="small muted">Free real French from other sites. These are links only: nothing is copied into the app, and they need internet.</p>`;
  if (C.v2.shadowing) html += block('#/shadow', '🗣️', "Today's shadowing", '20–30 min with a real clip and its transcript');
  if (!K.length) html += `<div class="card muted">The link list is coming soon.</div>`;
  for (const [s, name] of Object.entries(SECTIONS)) {
    const list = K.filter(k => k.section === s); if (!list.length) continue;
    html += `<div class="card"><h2>${name}</h2><ul class="list">${list.map(k => `<li><a href="${esc(k.url)}" target="_blank" rel="noopener"><b>${esc(k.name)}</b></a> ${k.free === false ? '<span class="chip">paid</span>' : '<span class="chip">free</span>'}${k.canada_only ? '<span class="chip">🇨🇦 Canada only</span>' : ''}<div class="small muted">${esc(k.what)}</div></li>`).join('')}</ul></div>`;
  }
  const dates = K.map(k => k.checked).filter(Boolean).sort();
  if (dates.length) html += `<p class="small muted center">Links last checked ${esc(dates[0])}${dates[0] !== dates[dates.length - 1] ? `–${esc(dates[dates.length - 1])}` : ''}.</p>`;
  render('Real French', html, { back: '#/practice', tab: 'practice' });
}
export function shadowItem() {
  const S = C.v2.shadowing?.items || []; if (!S.length) return null;
  const done = state.shadow[today()]; if (done) return S.find(x => x.id === done.id) || S[0];
  // Rotate through accents (France, Quebec, Africa) and prefer clips not done yet.
  const used = new Set(Object.values(state.shadow).map(x => x.id));
  const groups = ['fr', 'qc', 'af'].map(a => S.filter(x => x.accent === a)).filter(g => g.length);
  const n = Math.max(0, daysBetween(state.createdAt, today()));
  const g = groups[n % groups.length] || S;
  return g.find(x => !used.has(x.id)) || g[Math.floor(n / groups.length) % g.length];
}
const STEPS = ['Listen once without the text. What is it about?', 'Listen again with the transcript. Look up 3 new words (tap them).', 'Shadow sentence by sentence: pause, say it with the same rhythm.', 'Shadow the whole part without stopping, just behind the speaker.', 'Say 3 sentences about it in your own words.'];
export function screenShadow() {
  const it = shadowItem();
  if (!it) { render('Shadowing', `<div class="card muted">Shadowing clips are coming soon.</div>`, { back: '#/real' }); return; }
  const key = 'shadow-run-' + today();
  const run = JSON.parse(localStorage.getItem(key) || 'null') || { id: it.id, secs: 0, steps: [], at: null };
  const target = 20 * 60;
  let tick;
  const secs = () => run.secs + (run.at ? (Date.now() - run.at) / 1000 : 0);
  const persist = () => localStorage.setItem(key, JSON.stringify(run));
  const draw = () => {
    const done = state.shadow[today()];
    render('Shadowing', `<div class="card"><div class="row"><span class="chip">${esc(it.source)}</span><span class="chip">${{ fr: '🇫🇷 France', qc: '🍁 Quebec', af: '🌍 Africa' }[it.accent] || esc(it.accent)}</span><span class="chip">clip ${esc(it.minutes)} min</span></div>
        <h3 style="margin:8px 0">${esc(it.title)}</h3>
        <a class="btn primary wide" href="${esc(it.url)}" target="_blank" rel="noopener">Open the episode ↗</a>
        <p class="small muted">Opens on the broadcaster's site (needs internet). Use its transcript there. Come back here to tick the steps.</p></div>
      <div class="card center"><div class="big" id="clock">${fmtTime(secs())}</div><div class="small muted">aim for 20–30 min</div>
        <div class="row" style="justify-content:center;margin-top:8px"><button id="tm" class="${run.at ? '' : 'primary'}">${run.at ? '⏸ Pause' : secs() ? '▶ Continue' : '▶ Start timer'}</button></div></div>
      <div class="card"><b>Steps</b>${STEPS.map((s, i) => `<label class="check"><input type="checkbox" data-st="${i}" ${run.steps[i] ? 'checked' : ''}> <span>${esc(s)}</span></label>`).join('')}</div>
      ${done ? `<div class="goodnote">Done for today: ${done.mins} min ✓</div>` : `<button class="primary wide" id="fin">Finish shadowing</button>`}`, { back: '#/real', tab: 'practice' });
    $('#tm').onclick = () => { if (run.at) { run.secs = secs(); run.at = null; } else run.at = Date.now(); persist(); draw(); };
    view().querySelectorAll('[data-st]').forEach(c => c.onchange = () => { run.steps[c.dataset.st] = c.checked; persist(); });
    const f = $('#fin'); if (f) f.onclick = () => {
      const mins = Math.round(secs() / 60);
      if (mins < 10 && !confirm(`Only ${mins} min so far. Finish anyway?`)) return;
      run.secs = secs(); run.at = null; persist();
      state.shadow[today()] = { id: it.id, mins, date: today() };
      if (mins >= 15) dayRec().blocks.shadowing = true;
      bump('shadowing'); save(); toast('Saved ✓'); draw();
    };
    clearInterval(tick); tick = setInterval(() => { const c = $('#clock'); if (c) c.textContent = fmtTime(secs()); if (secs() >= target && run.at && !run.beeped) { run.beeped = true; persist(); toast('20 minutes done. Keep going to 30 if you can.'); } }, 1000);
  };
  onLeave(() => { clearInterval(tick); });
  draw();
}

// ================= Speaking extras (C6) =================
export function speakTabs(on) {
  const t = [['speaking', 'Phrases'], ['repeat', 'Repeat'], ['questions', 'Questions'], ['record', 'Record']];
  return `<div class="tabs2">${t.map(([h, n]) => `<button class="${h === on ? 'on' : ''}" data-go="#/${h}">${n}</button>`).join('')}</div>`;
}
export function wireTabs() { view().querySelectorAll('[data-go]').forEach(b => b.onclick = () => { location.hash = b.dataset.go; }); }

// Repeat after me: hear it, say it, then hear yourself next to the model. No score.
const MINE = 'mine';   // sentences from the learner's own lessons
export function screenRepeat(lvl) {
  const S = C.v2.repeat?.sentences || []; const opt = { back: '#/practice', tab: 'practice' };
  const mine = knownItems().filter(x => !/[,/(…]/.test(x.fr)).map(x => ({ id: 'k:' + x.fr, lvl: MINE, fr: x.fr, en: x.en, pron: x.pron, n: x.n }));
  const beginner = stage() === 0; const lvls = [...(mine.length ? [MINE] : []), ...(beginner ? [] : [...new Set(S.map(s => s.lvl))])];
  if (!lvls.length) { render('Repeat after me', `<section class="lead"><h2>Not yet</h2><p>This opens when you finish “Your first French words”. You hear and understand a word first. Saying it comes after.</p><a class="btn primary wide startbtn" href="#/today">Back to the road</a></section>`, opt); return; }
  const saved = state.settings.repeatLvl;
  lvl = lvls.includes(lvl) ? lvl : lvls.includes(saved) ? saved : lvls[0];
  const date = s => state.repeat[s.id]?.date || '';
  const pool = shuffle(lvl === MINE ? mine : S.filter(s => s.lvl === lvl)).sort((a, b) => (date(a) < date(b) ? -1 : date(a) > date(b) ? 1 : 0)).sort((a, b) => (lvl === MINE && !date(a) && !date(b) ? (b.n > 1) - (a.n > 1) : 0));
  let i = 0, off = null, said = 0;
  const draw = () => {
    const s = pool[i % pool.length]; if (off) off();
    render('Repeat after me', `${beginner ? '' : speakTabs('repeat')}
      ${lvls.length > 1 ? `<div class="tabs2">${lvls.map(l => `<button class="${l === lvl ? 'on' : ''}" data-lvl="${l}">${l === MINE ? 'My lessons' : l}</button>`).join('')}</div>` : ''}
      <h2 class="zq">Listen, then say it the same way</h2>
      <section class="learncard"><div class="zword tapfr" lang="fr">${esc(s.fr)}</div><div class="zen">${esc(s.en)}</div>${pronHtml(s.fr, s.pron)}
        <div class="row hearrow"><button class="primary" id="hear">🔊 Listen</button><button id="slow">🐢 Slower</button></div>${speedHtml()}<div id="sp"></div>${wordByWord(s.fr)}</section>
      <p class="small muted">After you record, you hear yourself first and then the model. Nobody is marking you.</p>
      <div class="navrow"><button id="sk">Skip</button><button class="primary grow" id="nx">I said it, next</button></div>${said ? `<p class="center small muted">${said} said today in this round</p>` : ''}`, opt);
    wireTabs(); wireWords(view()); off = speakPanel($('#sp'), s);
    const say = r => { stop(); return speak(s.fr, { rate: r }); };
    $('#hear').onclick = () => say(Math.min(rate(), .85)); $('#slow').onclick = () => say(.6); say(Math.min(rate(), .85));
    view().querySelectorAll('[data-lvl]').forEach(b => b.onclick = () => { state.settings.repeatLvl = b.dataset.lvl; save(); location.hash = '#/repeat/' + b.dataset.lvl; });
    const go = ok => { stop(); if (ok) { said++; state.repeat[s.id] = { ...state.repeat[s.id], n: (state.repeat[s.id]?.n || 0) + 1, date: today() }; dayRec(); bump('speaking'); save(); } i++; draw(); };
    $('#nx').onclick = () => go(true); $('#sk').onclick = () => go(false);
  };
  onLeave(() => { stop(); if (off) off(); });
  draw();
}

// Questions like the ones in the exam. Task 1 comes with English, because it is the first one a beginner can do.
export const TASK1 = [['Présentez-vous.', 'Introduce yourself.'], ['Parlez-moi de votre famille.', 'Tell me about your family.'], ['Que faites-vous dans la vie ?', 'What do you do for a living?'], ['Où habitez-vous ? Aimez-vous votre quartier ?', 'Where do you live? Do you like your neighbourhood?'],
  ['Qu\'est-ce que vous aimez faire la fin de semaine ?', 'What do you like to do on the weekend?'], ['Pourquoi apprenez-vous le français ?', 'Why are you learning French?'], ['Racontez une journée normale.', 'Describe a normal day.'], ['Quels sont vos projets au Canada ?', 'What are your plans in Canada?']];
export function screenQuestions(topicId, task) {
  const T = C.v2['question-bank']?.topics || [];
  if (!T.length) { render('Speaking questions', speakTabs('questions') + `<div class="card muted">Questions are coming soon.</div>`, { back: '#/practice', tab: 'practice' }); wireTabs(); return; }
  const topic = T.find(t => t.id === topicId) || T[0];
  task = ['task1', 'task2', 'task3'].includes(task) ? task : 'task1';
  const order = task === 'task1' ? TASK1 : shuffle(topic[task]).map(q => [q, '']); let i = 0, tick, end = 0, off = null;
  const limit = { task1: 120, task2: 210, task3: 270 }[task];
  const INFO = { task1: ['Talk about yourself. Short sentences are fine.', '2 minutes (TCF task 1)'], task2: ['Role-play: ask the examiner questions like this one, with vous.', '3 min 30 s to talk (TCF task 2, after 2 min to prepare)'], task3: ['Give your opinion, your reasons and an example.', '4 min 30 s (TCF task 3)'] }[task];
  const draw = () => {
    const [q, en] = order[i % order.length]; if (off) off();
    render('Speaking questions', `${speakTabs('questions')}
      <div class="tabs2"><button class="${task === 'task1' ? 'on' : ''}" data-task="task1">1. About you</button><button class="${task === 'task2' ? 'on' : ''}" data-task="task2">2. Ask</button><button class="${task === 'task3' ? 'on' : ''}" data-task="task3">3. Opinion</button></div>
      ${task === 'task1' ? '' : `<label class="small muted">Topic<select id="tp">${T.map(t => `<option value="${esc(t.id)}" ${t.id === topic.id ? 'selected' : ''}>${esc(t.topic)} · ${esc(t.en)}</option>`).join('')}</select></label>`}
      <section class="learncard" style="margin-top:12px"><p class="muted" style="margin:0 0 8px">${INFO[0]}</p><div class="zen tapfr" lang="fr"><b>${esc(q)}</b></div>${en ? `<p class="muted" style="margin:4px 0 0">${esc(en)}</p>` : ''}
        <div class="row hearrow"><button id="hear">🔊 Listen</button><button id="tm">${end ? '■ Stop the timer' : '▶ Start the timer'}</button></div>
        <p class="small muted"><span class="timer" id="clock">${fmtTime(end ? (end - Date.now()) / 1000 : limit)}</span> ${INFO[1]}</p><div id="rb"></div></section>${task === 'task2' && C.v2.talks ? '<a class="btn wide" href="#/talk">Practise with answers: you ask, the app replies</a>' : ''}
      <div class="navrow"><button id="cp" aria-label="Copy for a Claude voice call">📋 For Claude</button><button class="primary grow" id="nx">Next question</button></div>`, { back: '#/practice', tab: 'practice' });
    wireTabs(); off = recordBox($('#rb'), { kind: 'ask', prompt: q, max: limit, onSaved: () => { dayRec(); bump('speaking'); save(); } });
    $('#hear').onclick = () => { stop(); speak(q, { rate: rate() }); };
    if ($('#tp')) $('#tp').onchange = e => { location.hash = `#/questions/${e.target.value}/${task}`; };
    view().querySelectorAll('[data-task]').forEach(b => b.onclick = () => { location.hash = `#/questions/${topic.id}/${b.dataset.task}`; });
    const label = () => { const b = $('#tm'); if (b) b.textContent = end ? '■ Stop the timer' : '▶ Start the timer'; const c = $('#clock'); if (c) c.textContent = fmtTime(end ? (end - Date.now()) / 1000 : limit); };
    $('#tm').onclick = () => { clearInterval(tick); if (end) { end = 0; label(); return; } end = Date.now() + limit * 1000; label(); tick = setInterval(() => { if (end - Date.now() <= 0) { clearInterval(tick); end = 0; toast('Time is up.'); } label(); }, 500); };
    const about = { task1: 'task 1 (I talk about myself)', task2: `task 2 (role-play: I ask you questions, use vous) on the topic "${topic.topic}"`, task3: `task 3 (I give my opinion) on the topic "${topic.topic}"` }[task];
    $('#cp').onclick = () => copy(`Let's practise TCF Canada speaking ${about}. Play the examiner. Questions to use:\n- ${order.slice(0, 5).map(x => x[0]).join('\n- ')}\nAt the end, mark me out of 20 and list my 3 main mistakes.`);
    $('#nx').onclick = () => { stop(); i++; end = 0; clearInterval(tick); draw(); };
  };
  onLeave(() => { clearInterval(tick); stop(); if (off) off(); });
  draw();
}

const isoWeek = d => { const x = new Date(d + 'T12:00'); x.setDate(x.getDate() + 3 - ((x.getDay() + 6) % 7)); const w1 = new Date(x.getFullYear(), 0, 4); return x.getFullYear() * 100 + 1 + Math.round(((x - w1) / 86400000 - 3 + ((w1.getDay() + 6) % 7)) / 7); };
function weekPrompt() {
  const all = (C.v2['question-bank']?.topics || []).flatMap(t => t.task3.map(q => ({ q, topic: t.topic })));
  const base = [{ q: 'Présentez-vous : votre travail, votre famille, vos loisirs et vos projets au Canada.', topic: 'Moi' }];
  const list = all.length ? all : base;
  const wk = Math.max(0, Math.floor(daysBetween(state.createdAt, today()) / 7));
  return wk === 0 || wk === 12 ? base[0] : list[wk % list.length]; // weeks 1 and 13 use the same prompt, to compare
}
export async function screenRecord() {
  const urls = []; onLeave(() => urls.forEach(u => URL.revokeObjectURL(u)));
  let recs = [], recorder = null, t0 = 0, tick, err = '';
  const p = weekPrompt(); const wk = isoWeek(today());
  const url = r => { const u = URL.createObjectURL(r.blob); urls.push(u); return u; };
  const load = async () => { try { recs = (await REC.allRecs()).filter(r => !r.kind); } catch { recs = []; } };
  const draw = () => {
    const mine = recs.filter(r => r.week === wk);
    const first = recs[0], last = recs[recs.length - 1];
    const weeksApart = first && last ? Math.round(daysBetween(first.date, last.date) / 7) : 0;
    render('Weekly recording', `${speakTabs('record')}
      <div class="card"><b>This week</b><p style="margin:6px 0" lang="fr" class="tapfr">${esc(p.q)}</p><p class="small muted" style="margin:0">Speak for 2–4 minutes, like TCF task 3. Record once a week and hear yourself improve.</p></div>
      <div class="card center">${!REC.canRecord ? `<div class="note">Recording isn't available in this browser.${isIOS && isStandalone ? ` <a href="${esc(safariUrl())}">Open in Safari</a> and try there.` : ''}</div>` :
        recorder ? `<div class="big bad" id="clock">● 0:00</div><button class="primary wide" id="stopr" style="margin-top:8px">■ Stop and save</button>` :
        `<button class="primary wide" id="rec">● Record ${mine.length ? 'again' : 'this week'}</button>`}
        ${err ? `<div class="note">${esc(err)}${isIOS && isStandalone ? ` <a href="${esc(safariUrl())}">Open in Safari</a> to use the mic there.` : ''}</div>` : ''}</div>
      ${recs.length >= 2 ? `<div class="card"><b>Then and now</b>${weeksApart >= 8 ? ' <span class="chip">month 1 vs month 3</span>' : ` <span class="small muted">(after 3 months this compares month 1 with month 3)</span>`}
        <div class="small muted" style="margin-top:6px">First · ${esc(first.date)} · ${fmtTime(first.secs)}</div><audio controls preload="none" src="${url(first)}"></audio>
        <div class="small muted">Latest · ${esc(last.date)} · ${fmtTime(last.secs)}</div><audio controls preload="none" src="${url(last)}"></audio></div>` : ''}
      ${recs.length ? `<div class="card"><b>All recordings (${recs.length})</b><ul class="list">${recs.slice().reverse().map(r => `<li><div class="spread small"><span>${esc(r.date)} · ${fmtTime(r.secs)}</span><button class="ghost" data-del="${esc(r.id)}" aria-label="Delete">🗑</button></div><div class="small muted" lang="fr">${esc(r.prompt)}</div><audio controls preload="none" src="${url(r)}"></audio></li>`).join('')}</ul></div>` : ''}
      <p class="small muted">🔒 Recordings stay on this device only. They are not synced to your other devices and are not in backups.</p>`, { back: '#/practice', tab: 'practice' });
    wireTabs();
    const rb = $('#rec'); if (rb) rb.onclick = async () => {
      err = '';
      try { recorder = await REC.start(); t0 = Date.now(); draw(); tick = setInterval(() => { const c = $('#clock'); if (c) c.textContent = '● ' + fmtTime((Date.now() - t0) / 1000); }, 500); }
      catch (e) { err = e.name === 'NotAllowedError' ? 'Microphone permission was refused.' : 'Could not start recording: ' + e.message; recorder = null; draw(); }
    };
    const sb = $('#stopr'); if (sb) sb.onclick = async () => {
      clearInterval(tick); const r = await recorder.stop(); recorder = null;
      if (r.secs < 3) { toast('Too short, not saved.'); draw(); return; }
      try { await REC.putRec({ id: 'r' + Date.now().toString(36), date: today(), week: wk, prompt: p.q, blob: r.blob, mime: r.mime, secs: r.secs }); toast('Saved on this device ✓'); }
      catch (e) { toast('Could not save: ' + e.message); }
      bump('speaking'); save(); await load(); draw();
    };
    view().querySelectorAll('[data-del]').forEach(b => b.onclick = async () => { if (!confirm('Delete this recording? It cannot be undone.')) return; await REC.delRec(b.dataset.del); await load(); draw(); });
  };
  onLeave(async () => { clearInterval(tick); if (recorder) { try { await recorder.stop(); } catch { } } });
  await load(); draw();
}

// ================= Writing help (C7) =================
// A plan and a good example for every topic (data/v2/writing-examples.json).
const example = id => C.v2['writing-examples']?.examples?.[id];
export const planHtml = id => { const x = example(id); return x ? `<details class="card" style="margin-top:10px"><summary>A plan for this topic</summary><ol class="small">${x.plan.map(s => `<li>${esc(s)}</li>`).join('')}</ol></details>` : ''; };
export const exampleHtml = id => { const x = example(id); return x ? `<div class="mtext" lang="fr">${x.text.split('\n').map(p => `<p class="tapfr">${esc(p)}</p>`).join('')}</div><b>Worth copying</b><ul class="small looks">${x.look.map(([f, e]) => `<li><b lang="fr">${esc(f)}</b><br>${esc(e)}</li>`).join('')}</ul>` : ''; };
export function writingHelpHtml(taskId) {
  const T = (C.v2['writing-templates']?.templates || []).filter(t => t.task === taskId);
  return `<div class="note" id="tuvous" hidden></div>
    <button class="wide" id="lt" style="margin-top:8px">🔎 Check my writing (LanguageTool, needs internet)</button>
    <div id="ltOut"></div>
    ${T.length ? `<div class="card" style="margin-top:10px"><b>Templates & useful phrases</b>${T.map(t => `<details style="margin-top:8px"><summary>${esc(t.title)}</summary>
      <ol class="small">${t.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
      <ul class="list">${t.phrases.map(([f, e]) => `<li class="spread"><span><span lang="fr" class="tapfr">${esc(f)}</span><div class="small muted">${esc(e)}</div></span><button class="ghost" data-ins="${esc(f)}" aria-label="Insert">＋</button></li>`).join('')}</ul>
      ${t.model ? `<details><summary class="small">Model text</summary><p lang="fr" class="tapfr small" style="white-space:pre-wrap">${esc(t.model)}</p></details>` : ''}</details>`).join('')}</div>` : ''}`;
}
// tu/vous: flags a text that uses both (pick one register per text).
export function tuVous(text) {
  const t = ' ' + text.toLowerCase().replace(/’/g, "'") + ' ';
  const count = re => (t.match(re) || []).length;
  const tu = count(/(?<![\p{L}-])(?:tu|te|toi|ton|ta|tes|t'(?=\p{L}))(?![\p{L}])/gu) + count(/-tu(?![\p{L}])/gu);
  const vous = count(/(?<![\p{L}])(?:vous|votre|vos|vôtre)(?![\p{L}])/gu);
  return { tu, vous, mixed: tu > 0 && vous > 0 };
}
const ltTimes = [];
export function wireWritingHelp(ta) {
  const flag = () => {
    const r = tuVous(ta.value), el = $('#tuvous'); if (!el) return;
    el.hidden = !r.mixed;
    el.textContent = r.mixed ? `⚠️ You mix tu (${r.tu}×) and vous (${r.vous}×). Pick one for this text (vous is fine if you write to several people).` : '';
  };
  ta.addEventListener('input', flag); flag();
  view().querySelectorAll('[data-ins]').forEach(b => b.onclick = () => {
    const s = ta.selectionStart ?? ta.value.length, e = ta.selectionEnd ?? s, add = b.dataset.ins;
    const pre = ta.value.slice(0, s), sp = pre && !/\s$/.test(pre) ? ' ' : '';
    ta.value = pre + sp + add + ' ' + ta.value.slice(e); ta.focus(); const p = s + sp.length + add.length + 1; ta.setSelectionRange(p, p);
    ta.dispatchEvent(new Event('input'));
  });
  $('#lt').onclick = async () => {
    const out = $('#ltOut'); const text = ta.value;
    if (text.trim().length < 10) { toast('Write a bit more first.'); return; }
    if (!navigator.onLine) { out.innerHTML = `<div class="note">You're offline. The check needs internet.</div>`; return; }
    const now = Date.now(); while (ltTimes.length && now - ltTimes[0] > 60000) ltTimes.shift();
    if (ltTimes.length >= 20) { out.innerHTML = `<div class="note">Too many checks in one minute. Wait a little and try again.</div>`; return; }
    ltTimes.push(now);
    $('#lt').disabled = true; out.innerHTML = `<p class="small muted">Checking…</p>`;
    try {
      const r = await fetch('https://api.languagetool.org/v2/check', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ text, language: 'fr' }) });
      if (!r.ok) throw new Error(r.status === 429 ? 'The free checker is busy. Try again in a minute.' : 'Checker error ' + r.status);
      const d = await r.json(); const M = d.matches || [];
      out.innerHTML = !M.length ? `<div class="goodnote">No problems found. (A machine check can miss things: still use the self-check list.)</div>`
        : `<div class="card"><b>${M.length} thing${M.length > 1 ? 's' : ''} to look at</b><ul class="list">${M.map((m, i) => {
          const c = m.context; const before = c.text.slice(0, c.offset), bad = c.text.slice(c.offset, c.offset + c.length), after = c.text.slice(c.offset + c.length);
          return `<li class="small"><div lang="fr">…${esc(before)}<mark class="ltbad">${esc(bad)}</mark>${esc(after)}…</div><div>${esc(m.message)}</div>${m.replacements?.length ? `<div class="row" style="margin-top:4px">${m.replacements.slice(0, 3).map(x => `<button class="small" data-fix="${i}" data-val="${esc(x.value)}" lang="fr">${esc(x.value || '(remove)')}</button>`).join('')}</div>` : ''}</li>`;
        }).join('')}</ul><p class="small muted">Checked by LanguageTool (languagetool.org, free public service). Your text is sent to it only when you tap Check.</p></div>`;
      out.querySelectorAll('[data-fix]').forEach(b => b.onclick = () => {
        const m = M[b.dataset.fix];
        if (ta.value !== text) { toast('The text changed since the check. Check again first.'); return; }
        ta.value = text.slice(0, m.offset) + b.dataset.val + text.slice(m.offset + m.length);
        ta.dispatchEvent(new Event('input')); $('#lt').click();
      });
    } catch (e) { out.innerHTML = `<div class="note">${esc(e.message === 'Failed to fetch' ? 'Could not reach the checker. Check your internet.' : e.message)}</div>`; }
    finally { const b = $('#lt'); if (b) b.disabled = false; }
  };
}

// ================= Credits for Version 2 content (C1) =================
export function creditsV2() {
  const parts = [];
  const LL = Object.values(C.v2.lingualibre?.audio || {});
  if (LL.length) {
    const sp = [...new Set(LL.map(a => a.speaker))].sort();
    parts.push(`<h3>Word recordings</h3><p><b>Lingua Libre</b> (Wikimedia Commons). ${LL.length} recordings, each under its own licence (${[...new Set(LL.map(a => a.license))].join(', ')}). Speakers: ${sp.map(esc).join(', ')}. Each word card links to its file page.</p>`);
  }
  const TB = Object.values(C.v2.tatoeba?.sentences || {});
  if (TB.length) {
    const au = [...new Set(TB.filter(s => s.audio).map(s => s.audio.author))].sort();
    parts.push(`<h3>Example sentences</h3><p><b>Tatoeba</b> (tatoeba.org): ${TB.length} sentence pairs, text CC BY 2.0 FR. Each card links to the sentence page, which names its contributors.${au.length ? ` Audio by ${au.map(esc).join(', ')} (licence shown on each card).` : ''}</p>`);
  }
  if (C.v2.human) parts.push(`<h3>Real people in the charts</h3><p>${esc(C.v2.human.credit)} <a href="data/voice/human/README.txt" target="_blank" rel="noopener">Sources and licence</a></p>`);
  if (C.v2.voices) parts.push(`<h3>The woman and the man</h3><p>${esc(C.v2.voices.credit)}</p>`);
  parts.push(`<h3>Backup voice</h3><p>Recordings for devices without a French voice were made with the Piper voice <b>fr_FR-siwis-medium</b> (CC BY 4.0), trained on the <a href="https://datashare.is.ed.ac.uk/handle/10283/2353" target="_blank" rel="noopener">SIWIS French speech database</a>, University of Edinburgh.</p><h3>Letters and icons</h3><p>Typeface: Atkinson Hyperlegible Next, Braille Institute (SIL Open Font License 1.1). Icons were drawn for this app.</p><h3>How to say it</h3><p>The Nepali spelling of French sounds is made by rules (espeak-ng) and is a guide, not an exact match. The recording is always the best model.</p>`);
  if (C.v2.glossary) parts.push(`<h3>Tap-a-word meanings</h3><p>${esc(C.v2.glossary.source || 'Written for this app')}.</p>`);
  parts.push(`<h3>Dictionary</h3><p>The Nepali meanings were written by AI for this app. No person has checked them yet. The rarer words, and le or la for many words, come from <b>Wiktionary</b> (en.wiktionary.org, CC BY-SA 4.0), read with wiktextract; that part of the word list keeps the same licence. How to say each word was worked out by a program.</p>`);
  if (C.v2.links || C.v2.shadowing) parts.push(`<h3>Real French and shadowing</h3><p>Links only. The episodes and pages belong to their publishers (RFI, Radio-Canada and others) and open on their own sites. Nothing from them is stored in this app.</p>`);
  parts.push(`<h3>Writing check</h3><p><b>LanguageTool</b> public API (languagetool.org). Used only when you tap “Check my writing”; your text is sent to LanguageTool for that check.</p>`);
  const own = ['grammar', 'verbs', 'gender', 'sounds', 'linking', 'repeat', 'question-bank', 'writing-templates'].filter(k => C.v2[k]);
  if (own.length) parts.push(`<h3>Version 2 study content</h3><p>Grammar lessons, verb tables, gender and sound lists, linking words, repeat sentences, speaking questions and writing templates are original, written for this app.</p>`);
  return parts.join('');
}
