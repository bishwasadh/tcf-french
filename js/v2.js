// Version 2 screens and helpers: grammar, Real French + shadowing, repeat-after-me, question bank,
// weekly recording, writing help (templates, tu/vous, LanguageTool), plan helpers, Copy for Claude, credits.
import { loopBtn } from './loop.js';
import { ding } from './ding.js';
import { state, save, today, addDays, daysBetween, dayRec, bump } from './store.js';
import { C } from './content.js';
import { speak, speakRow, stop, isStandalone, isIOS, safariUrl } from './speech.js';
import { nclc, nclcLabel, TARGET } from './scoring.js';
import { $, esc, render, toast, copy, onLeave, fmtTime, niceDay, pick, shuffle, block } from './ui.js';
import * as REC from './recorder.js';
import { recordBox } from './recbox.js';
import { pronHtml, wordByWord, wireWords, speakPanel, speedHtml } from './say.js';
import { knownItems, saveRound, roundsOf } from './learn.js';
import { planStart } from './path.js';
import { askEn, hasTheme } from './themes.js';
import { host, examiner } from './host.js';
import { art } from './social.js';
import { writingPanel, answerPanel, newDraft, draftMark } from './feedback.js';
import { rulesHtml, takenOver } from './ownwords.js';
import { typicalHtml } from './repair.js';
import { joinTip } from './join.js';
export { draftMark };

const SKILLS = ['listening', 'reading', 'writing', 'speaking'];
const view = () => $('#view');
const rate = () => state.settings.rate;
const wireSay = (root = view()) => root.querySelectorAll('[data-say]').forEach(b => b.onclick = () => speak(b.dataset.say, { accent: b.dataset.acc || 'main', rate: rate() }));

// ================= Plan helpers (C8) =================
export function latest(skill) {
  const ms = Object.values(state.mocks).filter(m => m[skill] != null).sort((a, b) => ((a[skill + 'Date'] || a.date) < (b[skill + 'Date'] || b.date) ? 1 : -1));
  // Newer than the last mock: the rough levels of the last texts or spoken answers that the app checked (js/feedback.js).
  const since = ms.length ? ms[0][skill + 'Date'] || ms[0].date : '', mine = (skill === 'writing' ? state.writings.filter(w => w.mark && w.date > since).map(w => w.mark) : skill === 'speaking' ? roundsOf('speak').filter(r => r.date > since).map(r => r.r) : []).slice(-3);
  if (mine.length > 1) return { score: Math.round(mine.reduce((a, b) => a + b, 0) / mine.length), src: skill === 'writing' ? `rough, from the last ${mine.length} texts the app checked` : `rough, from how smoothly you talked in ${mine.length} answers` };
  if (ms.length) return { score: ms[0][skill], src: `mock test, ${niceDay(ms[0][skill + 'Date'] || ms[0].date)}${ms[0][skill + 'By'] === 'app' ? ', rough level from the app' : ''}` };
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
  if (t === 'g') { const n = (C.v2.gender?.nouns || []).find(n => n.id === id); return n ? `gender of "${n.noun}"` : C.byId[id] && `gender of "${C.byId[id].fr}"`; }
  if (t === 'v') { const v = (C.v2.verbs?.verbs || []).find(v => v.id === id); return v && `${v.inf} (${x.replace('_', ' ')})`; }
  if (t === 's') { const p = (C.v2.sounds?.pairs || []).find(p => p.id === id); return p && `hearing ${p.a} vs ${p.b}`; }
  if (t === 'm') { const g = (C.v2.grammar?.lessons || []).find(g => g.id === id), q = g?.check[x]; return q && `grammar "${q.q}" (${g.title_en})`; }
  if (t === 'c') { const s = (C.v2.change?.items || []).find(s => s.id === id), c = s?.to.find(c => c[0] === x); return c && `changing "${s.fr}" to "${c[1]}"`; }
  if (t === 'l') return `linking word "${id}"`;
  return null;
}

// ================= Real French + shadowing (C5) =================
const SECTIONS = { listening: '🎧 Listening', reading: '📖 Reading', speaking: '🗣️ Speaking', writing: '✍️ Writing', tests: '📝 Tests', words: '🃏 Words' };
const SEC_ART = { listening: ['head', 'sun'], reading: ['news', 'sand'], speaking: ['mic', 'pink'], writing: ['pen', 'blue'], tests: ['exam', 'teal'], words: ['cards', 'red'] };
export function screenReal() {
  const K = C.v2.links?.links || [];
  let html = `<section class="lead"><h2>French from real life</h2><p>Free radio, videos and articles from other sites. These are links only: nothing is copied into the app, and they need internet.</p></section>`;
  if (C.v2.shadowing) html += `<ul class="rows"><li data-k="speaking"><a class="zrow" href="#/shadow">${art('radio', 'leaf')}<span class="grow">Today's shadowing<span class="small muted sub">20 to 30 minutes with a real clip and its transcript</span></span></a></li></ul>`;
  if (!K.length) html += `<div class="card muted">The link list is coming soon.</div>`;
  for (const [s, name] of Object.entries(SECTIONS)) {
    const list = K.filter(k => k.section === s); if (!list.length) continue;
    html += `<div class="card"><h2 class="picth">${art(...SEC_ART[s])}${name.replace(/^\S+ /, '')}</h2><ul class="list">${list.map(k => `<li><a href="${esc(k.url)}" target="_blank" rel="noopener"><b>${esc(k.name)}</b></a> ${k.free === false ? '<span class="chip">paid</span>' : '<span class="chip">free</span>'}${k.canada_only ? '<span class="chip">🇨🇦 Canada only</span>' : ''}<div class="small muted">${esc(k.what)}</div></li>`).join('')}</ul></div>`;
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
    render('Shadowing', `<section class="lead"><h2>${esc(it.title)}</h2><p>${esc(it.source)}, ${{ fr: 'France', qc: 'Quebec', af: 'Africa' }[it.accent] || esc(it.accent)}. The clip is ${esc(it.minutes)} minutes long.</p>
        <a class="btn primary wide" href="${esc(it.url)}" target="_blank" rel="noopener">Open the episode ↗</a></section>
      <p class="small muted">It opens on the broadcaster's site and needs internet. Use the text there, then come back here to tick the steps.</p>
      <div class="shclock ${run.at ? 'on' : ''}"><span><b id="clock">${fmtTime(secs())}</b><small>Aim for 20 to 30 minutes</small></span><button id="tm" class="${run.at ? '' : 'primary'}">${run.at ? '⏸ Pause' : secs() ? '▶ Continue' : '▶ Start timer'}</button><i id="shbar" style="transform:scaleX(${Math.min(1, secs() / target).toFixed(3)})"></i></div>
      <section class="group"><h3>Steps</h3>${STEPS.map((s, i) => `<label class="check"><input type="checkbox" data-st="${i}" ${run.steps[i] ? 'checked' : ''}> <span>${esc(s)}</span></label>`).join('')}</section>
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
    clearInterval(tick); tick = setInterval(() => { const c = $('#clock'); if (c) { c.textContent = fmtTime(secs()); $('#shbar').style.transform = `scaleX(${Math.min(1, secs() / target).toFixed(3)})`; } if (secs() >= target && run.at && !run.beeped) { run.beeped = true; persist(); toast('20 minutes done. Keep going to 30 if you can.'); } }, 1000);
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
  const lvls = [...(mine.length ? [MINE] : []), ...new Set(S.map(s => s.lvl))];
  const saved = state.settings.repeatLvl;
  lvl = lvls.includes(lvl) ? lvl : lvls.includes(saved) ? saved : lvls[0];
  const date = s => state.repeat[s.id]?.date || '';
  const pool = shuffle(lvl === MINE ? mine : S.filter(s => s.lvl === lvl)).sort((a, b) => (date(a) < date(b) ? -1 : date(a) > date(b) ? 1 : 0)).sort((a, b) => (lvl === MINE && !date(a) && !date(b) ? (b.n > 1) - (a.n > 1) : 0));
  let i = 0, off = null, said = 0;
  const draw = () => {
    const s = pool[i % pool.length]; if (off) off();
    render('Repeat after me', `${speakTabs('repeat')}
      ${lvls.length > 1 ? `<div class="tabs2">${lvls.map(l => `<button class="${l === lvl ? 'on' : ''}" data-lvl="${l}">${l === MINE ? 'My lessons' : l}</button>`).join('')}</div>` : ''}
      ${host(`<div class="zword tapfr" lang="fr">${esc(s.fr)}</div>`, { tint: 'pink', long: s.fr.length > 38 })}
      <section class="learncard"><h2 class="zq">Listen, then say it the same way</h2><div class="zen">${esc(s.en)}</div>${pronHtml(s.fr, s.pron)}
        <div class="row hearrow"><button class="primary" id="hear">🔊 Listen</button><button id="slow">🐢 Slower</button>${loopBtn()}</div>${speedHtml()}<div id="sp"></div>${wordByWord(s.fr)}</section>
      <p class="small muted">After you record, you hear yourself first and then the model. No marks here: “Which words were clear?” only shows you what to say again.</p>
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

// A rough level from a checked answer goes into the practice results (see latest()).
export const keepFlow = f => { if (f.mark) { saveRound('speak', f.mark, 20, { rate: f.rate }); save(); } };
// Questions like the ones in the exam. Task 1 comes with English, because it is the first one a beginner can do.
// The third part is the topic of "Talk about yourself" (about.js) where the learner builds an own answer to the question.
export const TASK1 = [['Présentez-vous.', 'Introduce yourself.', 'ab01'], ['Parlez-moi de votre famille.', 'Tell me about your family.', 'ab02'], ['Que faites-vous dans la vie ?', 'What do you do for a living?', 'ab03'], ['Où habitez-vous ? Aimez-vous votre quartier ?', 'Where do you live? Do you like your neighbourhood?', 'ab08'],
  ['Qu\'est-ce que vous aimez faire la fin de semaine ?', 'What do you like to do on the weekend?', 'ab07'], ['Pourquoi apprenez-vous le français ?', 'Why are you learning French?', 'ab06'], ['Racontez une journée normale.', 'Describe a normal day.', 'ab05'], ['Quels sont vos projets au Canada ?', 'What are your plans in Canada?', 'ab12']];
// Possible answers (data/v2/answers.json, read when somebody opens one). q = a question of speaking task 3 (opinion, two reasons, the other side, the end),
// or a task of the tests: "m1 w1" (mock test 1, writing task 1), "m1 s2", "role 3" (role-play with the clock).
let answers = null;
const PARTS = ['Your opinion', 'A first reason', 'A second reason', 'The other side', 'The end'], TEST = /^(m\d [ws]\d|role \d)$/;
const answerAt = q => { if (TEST.test(q)) return [q]; for (const t of C.v2['question-bank']?.topics || []) { const k = t.task3.indexOf(q); if (k >= 0) return [t.id, k]; } return null; };
export const answerHtml = (q, tip = 'Try it yourself first. Then read this one, and take what you like.') => (answerAt(q) ? `<details class="card oneway" data-q="${esc(q)}"><summary>One possible answer</summary><p class="small muted">${tip}</p><div class="noen"></div></details>` : '');
export const wireAnswers = () => view().querySelectorAll('.oneway').forEach(D => {
  const box = D.lastElementChild, q = D.dataset.q, [t, k] = answerAt(q); let on = false;
  D.ontoggle = async () => {
    if (!D.open || box.children.length) return;
    try { answers ||= await (await fetch('data/v2/answers.json', { signal: AbortSignal.timeout?.(40000) })).json(); } catch { }
    const L = k === undefined ? answers?.tests?.[t] : answers?.topics?.[t]?.[k]; if (!L) { box.innerHTML = '<p class="note">It could not be loaded. Close it and open it again when you are online.</p>'; D.addEventListener('toggle', () => { box.innerHTML = ''; }, { once: true }); return; }
    box.innerHTML = `<div class="mtext">${L.map(([fr, en], i) => `${k === undefined ? '' : `<p class="small muted">${PARTS[i]}</p>`}<p class="tapfr" lang="fr">${esc(fr)}</p>${fr === en ? '' : `<p class="small muted en">${esc(en)}</p>`}`).join('')}</div><div class="row hearrow">${/ w\d$/.test(t) ? '' : '<button data-all>🔊 Listen</button>'}<button data-en aria-pressed="false">Show English</button></div>`;
    const all = box.querySelector('[data-all]'), en = box.querySelector('[data-en]'), P = box.querySelectorAll('.tapfr');
    en.onclick = () => { const off = box.classList.toggle('noen'); en.textContent = off ? 'Show English' : 'Hide English'; en.setAttribute('aria-pressed', !off); };
    if (all) all.onclick = async () => {
      if (on) { stop(); return; }
      on = true; all.textContent = '■ Stop'; await speakRow(L.map(([fr], i) => ({ fr, k: i, gap: 350 })), { rate: rate(), onItem: i => P.forEach((p, n) => p.classList.toggle('now', n === i)) });
      on = false; P.forEach(p => p.classList.remove('now')); if (all.isConnected) all.textContent = '🔊 Listen';
    };
  };
});

export function screenQuestions(topicId, task) {
  const T = C.v2['question-bank']?.topics || [];
  if (!T.length) { render('Speaking questions', speakTabs('questions') + `<div class="card muted">Questions are coming soon.</div>`, { back: '#/practice', tab: 'practice' }); wireTabs(); return; }
  const topic = T.find(t => t.id === topicId) || T[0];
  task = ['task1', 'task2', 'task3'].includes(task) ? task : 'task1';
  const order = task === 'task1' ? TASK1 : shuffle(topic[task]).map(q => [q, askEn(q)]); let i = 0, tick, end = 0, off = null;
  const limit = { task1: 120, task2: 210, task3: 270 }[task];
  const INFO = { task1: ['Talk about yourself. Short sentences are fine.', '2 minutes (TCF task 1)'], task2: ['Role-play: ask the examiner questions like this one, with vous (with tu if they play a friend).', '3 min 30 s to talk (TCF task 2, after 2 min to prepare)'], task3: ['Give your opinion, your reasons and an example.', '4 min 30 s (TCF task 3)'] }[task];
  const draw = () => {
    const [q, en, ab] = order[i % order.length]; if (off) off();
    render('Speaking questions', `${speakTabs('questions')}
      <div class="tabs2"><button class="${task === 'task1' ? 'on' : ''}" data-task="task1">1. About you</button><button class="${task === 'task2' ? 'on' : ''}" data-task="task2">2. Ask</button><button class="${task === 'task3' ? 'on' : ''}" data-task="task3">3. Opinion</button></div>
      ${task === 'task1' ? '' : `<label class="small muted">Topic<select id="tp">${T.map(t => `<option value="${esc(t.id)}" ${t.id === topic.id ? 'selected' : ''}>${esc(t.topic)}, ${esc(t.en)}</option>`).join('')}</select></label>`}
      ${host(`<div class="zword tapfr" lang="fr">${esc(q)}</div>${en ? `<p>${esc(en)}</p>` : ''}`, { who: examiner(), tint: { task1: 'teal', task2: 'sun', task3: 'pink' }[task], long: q.length > 38 })}
      <section class="learncard"><p class="muted">${INFO[0]}</p>
        <div class="row hearrow"><button id="hear">🔊 Listen</button><button id="tm">${end ? '■ Stop the timer' : '▶ Start the timer'}</button></div>${speedHtml()}
        <p class="small muted"><span class="timer" id="clock">${fmtTime(end ? (end - Date.now()) / 1000 : limit)}</span> ${INFO[1]}</p><span class="tline" id="tl" style="--d:${limit}s"><i></i></span><div id="rb"></div></section>${task === 'task3' ? answerHtml(q) : ''}${task === 'task1' && C.v2.about ? `<a class="btn wide" href="#/about/${ab}">${state.zero[ab] ? 'Read your own answer again' : 'Build your own answer, step by step'}</a>` : ''}${task === 'task2' && C.v2.talks ? '<a class="btn wide" href="#/talk">Practise with answers: you ask, the app replies</a>' : ''}${task === 'task3' && C.v2.opinion ? '<a class="btn wide" href="#/opinion">Build a whole talk, step by step</a>' : ''}${task === 'task3' && hasTheme(topic.id) ? `<a class="btn wide" href="#/theme/${esc(topic.id)}">${state.zero['t-' + topic.id] ? 'The words of this theme' : 'First learn 12 words for this theme'}</a>` : ''}
      <div class="navrow"><button id="cp" aria-label="Copy for a Claude voice call">📋 For Claude</button><button class="primary grow" id="nx">Next question</button></div>`, { back: '#/practice', tab: 'practice' });
    wireTabs(); off = recordBox($('#rb'), { kind: 'ask', prompt: q, max: limit, onSaved: () => { dayRec(); bump('speaking'); save(); }, onMark: keepFlow }); wireAnswers();
    $('#hear').onclick = () => { stop(); speak(q, { rate: rate() }); };
    if ($('#tp')) $('#tp').onchange = e => { location.hash = `#/questions/${e.target.value}/${task}`; };
    view().querySelectorAll('[data-task]').forEach(b => b.onclick = () => { location.hash = `#/questions/${topic.id}/${b.dataset.task}`; });
    const label = () => { const b = $('#tm'); if (b) b.textContent = end ? '■ Stop the timer' : '▶ Start the timer'; const c = $('#clock'); if (c) c.textContent = fmtTime(end ? (end - Date.now()) / 1000 : limit); $('#tl')?.classList.toggle('run', !!end); };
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
  let recs = [], recorder = null, t0 = 0, tick, err = '', gone = false;
  const p = weekPrompt(); const wk = isoWeek(today());
  const url = r => { const u = URL.createObjectURL(r.blob); urls.push(u); return u; };
  const load = async () => { try { recs = (await REC.allRecs()).filter(r => !r.kind); } catch { recs = []; } };
  const draw = () => {
    const mine = recs.filter(r => r.week === wk);
    const first = recs[0], last = recs[recs.length - 1];
    const weeksApart = first && last ? Math.round(daysBetween(first.date, last.date) / 7) : 0;
    render('Weekly recording', `${speakTabs('record')}
      ${host(`<b class="small">This week</b><div class="zword tapfr" lang="fr">${esc(p.q)}</div>`, { who: examiner(), tint: 'red', long: p.q.length > 38 })}
      <p class="muted">Speak for 2 to 4 minutes, like TCF task 3. Record once a week and hear yourself improve.</p>${answerHtml(p.q)}
      <div class="card center">${!REC.canRecord ? `<div class="note">Recording isn't available in this browser.${isIOS && isStandalone ? ` <a href="${esc(safariUrl())}">Open in Safari</a> and try there.` : ''}</div>` :
        recorder ? `<button class="recbtn live" id="stopr"><span class="dot"></span><b id="clock">0:00</b>Stop and save</button>` :
        `<button class="recbtn" id="rec"><span class="dot"></span>Record ${mine.length ? 'again' : 'this week'}</button>`}
        ${err ? `<div class="note">${esc(err)}${isIOS && isStandalone ? ` <a href="${esc(safariUrl())}">Open in Safari</a> to use the mic there.` : ''}</div>` : ''}</div>
      ${recs.length ? speedHtml({ voice: false }) : ''}${recs.length >= 2 ? `<div class="card"><b>Then and now</b>${weeksApart >= 8 ? ' <span class="chip">month 1 vs month 3</span>' : ` <span class="small muted">(after 3 months this compares month 1 with month 3)</span>`}
        <div class="small muted" style="margin-top:6px">First: ${niceDay(first.date)}, ${fmtTime(first.secs)}</div><audio controls preload="none" src="${url(first)}"></audio>
        <div class="small muted">Latest: ${niceDay(last.date)}, ${fmtTime(last.secs)}</div><audio controls preload="none" src="${url(last)}"></audio></div>` : ''}
      ${recs.length ? `<div class="card"><b>All recordings (${recs.length})</b><ul class="list">${recs.slice().reverse().map(r => `<li><div class="spread small"><span>${niceDay(r.date)}, ${fmtTime(r.secs)}</span><button class="ghost" data-del="${esc(r.id)}" aria-label="Delete">🗑</button></div><div class="small muted" lang="fr">${esc(r.prompt)}</div><audio controls preload="none" src="${url(r)}"></audio></li>`).join('')}</ul></div>` : ''}
      <p class="small muted">🔒 Recordings stay on this device only. They are not synced to your other devices and are not in backups.</p>`, { back: '#/practice', tab: 'practice' });
    wireTabs(); wireAnswers();
    const rb = $('#rec'); if (rb) rb.onclick = async () => {
      err = '';
      rb.disabled = true;
      try { const r = await REC.start(null, () => end()); if (gone) { r.stop(); return; } recorder = r; t0 = Date.now(); draw(); tick = setInterval(() => { const c = $('#clock'); if (c) c.textContent = fmtTime((Date.now() - t0) / 1000); }, 500); }
      catch (e) { if (gone) return; err = e.name === 'NotAllowedError' ? 'Microphone permission was refused.' : 'Could not start recording: ' + e.message; recorder = null; draw(); }
    };
    const sb = $('#stopr'); if (sb) sb.onclick = () => end();
    view().querySelectorAll('[data-del]').forEach(b => b.onclick = async () => { if (!confirm('Delete this recording? It cannot be undone.')) return; await REC.delRec(b.dataset.del); await load(); draw(); });
  };
  // Also when the page is left or a call comes in the middle: four minutes of talking are not thrown away.
  const end = async () => {
    clearInterval(tick); const x = recorder; if (!x) return; recorder = null; const r = await x.stop();
    if (r.secs < 3) { if (!gone) { toast('Too short, not saved.'); draw(); } return; }
    try { await REC.putRec({ id: 'r' + Date.now().toString(36), date: today(), week: wk, prompt: p.q, blob: r.blob, mime: r.mime, secs: r.secs }); toast('Saved on this device ✓'); }
    catch (e) { toast('Could not save: ' + e.message); }
    bump('speaking'); save(); if (gone) return; await load(); if (!gone) draw();
  };
  onLeave(() => { gone = true; end(); });
  await load(); draw();
}

// ================= Writing help (C7) =================
// A plan and a good example for every topic (data/v2/writing-examples.json).
const example = id => C.v2['writing-examples']?.examples?.[id];
export const topicName = p => example(p.id)?.title || p.en;
export const planHtml = id => { const x = example(id); return x ? `<details class="card" style="margin-top:10px"><summary>A plan for this topic</summary><ol class="small">${x.plan.map(s => `<li>${esc(s)}</li>`).join('')}</ol></details>` : ''; };
export const exampleHtml = id => { const x = example(id); return x ? `<div class="mtext" lang="fr">${x.text.split('\n').map(p => `<p class="tapfr">${esc(p)}</p>`).join('')}</div><b>Worth copying</b><ul class="small looks">${x.look.map(([f, e]) => `<li><b lang="fr">${esc(f)}</b><br>${esc(e)}</li>`).join('')}</ul>` : ''; };
// The same topic in short sentences, with the English under each paragraph (data/v2/writing-simple.json, read when a page needs it).
let simple = null;
export const examplesOf = id => [example(id)?.text, simple?.[id]?.fr.join('\n')].filter(Boolean);
export const simpleHtml = id => `<div class="noen" data-simple="${id}"></div>`;
export async function wireSimple() {
  const box = $('[data-simple]'); if (!box) return;
  try { simple ||= (await (await fetch('data/v2/writing-simple.json', { signal: AbortSignal.timeout?.(40000) })).json()).texts; } catch { }
  const x = simple?.[box.dataset.simple]; if (!x) { (box.closest('details') || box).remove(); return; }
  box.innerHTML = `<div class="mtext">${x.fr.map((p, i) => `<p class="tapfr" lang="fr">${esc(p)}</p>${x.en[i] === p ? '' : `<p class="small muted en">${esc(x.en[i])}</p>`}`).join('')}</div><button class="ghost" aria-pressed="false">Show English</button>${location.hash.startsWith('#/mock') ? '' : `<a class="fb-more wbto" href="#/writeback/${box.dataset.simple}">Write it back from the English</a>`}`;
  const b = box.querySelector('button'); b.onclick = () => { const off = box.classList.toggle('noen'); b.textContent = off ? 'Show English' : 'Hide English'; b.setAttribute('aria-pressed', !off); };
}
export function writingHelpHtml(taskId, best) {      // best: the title of the phrases that fit this topic, they come first
  const T = (C.v2['writing-templates']?.templates || []).filter(t => t.task === taskId).sort((a, b) => (b.title === best) - (a.title === best));
  return `<div class="note" id="tuvous" hidden></div><div class="note" id="owncopy" hidden></div>
    <div id="ltOut" style="margin-top:10px"></div>
    ${T.length ? `<div class="card" style="margin-top:10px"><b>Templates & useful phrases</b>${T.map(t => `<details class="tpl"><summary>${esc(t.title)}${t.title === best ? '<span class="small muted"> fits this topic</span>' : ''}</summary>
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
// The exam's rules about a finished text (ownwords.js), then the typical mistakes in it (repair.js), then a word on joining short sentences (join.js). p = the topic, or { fr } with the text of the task.
export const rulesFor = (text, task, p, more = {}) => rulesHtml(text, task, { task: p?.fr || '', examples: p?.id ? examplesOf(p.id) : [], usesBoth: task.id !== 't3' && tuVous(text).mixed, ...more }) + typicalHtml(text) + joinTip(text);
export function wireWritingHelp(ta, taskId, p = null) {
  newDraft();
  const flag = () => {
    const r = tuVous(ta.value), el = $('#tuvous'); if (!el) return;
    el.hidden = !r.mixed;
    el.textContent = r.mixed ? `⚠️ You mix tu (${r.tu}×) and vous (${r.vous}×). Pick one for this text (vous is fine if you write to several people).` : '';
    const c = p && takenOver(ta.value, { task: p.fr, examples: examplesOf(p.id) }), o = $('#owncopy'); if (!o) return;
    o.hidden = !c; o.innerHTML = c ? `<span lang="fr">« ${esc(c.part)} »</span> stands like this in the ${c.from}. Copied sentences do not count in the exam, so say it another way.` : '';
  };
  ta.addEventListener('input', flag); flag();
  view().querySelectorAll('[data-ins]').forEach(b => b.onclick = () => {
    const s = ta.selectionStart ?? ta.value.length, e = ta.selectionEnd ?? s, add = b.dataset.ins;
    const pre = ta.value.slice(0, s), sp = pre && !/\s$/.test(pre) ? ' ' : '';
    ta.value = pre + sp + add + ' ' + ta.value.slice(e); ta.focus(); const p = s + sp.length + add.length + 1; ta.setSelectionRange(p, p);
    ta.dispatchEvent(new Event('input'));
  });
  writingPanel($('#ltOut'), { text: () => ta.value, put: x => { ta.value = x; ta.dispatchEvent(new Event('input')); }, task: C.writing.tasks.find(t => t.id === taskId) || {} });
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
  if (C.v2.photos) parts.push(`<h3>The pictures</h3><p>The photos of things and places are by many people on Flickr, licence CC BY 2.0, found with Open Images; one café photo is by Luke Chesser (Unsplash, CC0). <a href="data/credits-photos.html" target="_blank" rel="noopener">All photographers</a>. The people who talk are not real: they were drawn by a computer from the <b>Microsoft Rocketbox</b> figures (MIT licence) with Blender. When their mouths move was measured with the model <b>wav2vec2-french-phonemizer</b> by Cnam-LMSSC (MIT licence).</p>`);
  parts.push(`<h3>Sounds of the places</h3><p>The café, the bus, the street, the park and the others are recordings from <a href="https://freesound.org" target="_blank" rel="noopener">Freesound</a>, given to everybody by their makers (CC0): SpliceSound, musicbrain, carroll27, jjjeahh (an avenue in Ottawa), giddster, Selector, hmilleo, Aeonemi.</p>`);
  parts.push(`<h3>Backup voice</h3><p>Recordings for devices without a French voice were made with the Piper voice <b>fr_FR-siwis-medium</b> (CC BY 4.0), trained on the <a href="https://datashare.is.ed.ac.uk/handle/10283/2353" target="_blank" rel="noopener">SIWIS French speech database</a>, University of Edinburgh.</p><h3>Touch</h3><p>Pulling, throwing and the light tap follow ideas from the open-source projects <b>emilkowalski/skills</b> and <b>howdoiusekeyboard/haptics</b> (both MIT licence).</p><h3>Letters and icons</h3><p>Typeface: Figtree by Erik Kennedy (SIL Open Font License 1.1). The pictures, the people and the icons were drawn for this app.</p><h3>How to say it</h3><p>The Nepali spelling of French sounds is made by rules (espeak-ng) and is a guide, not an exact match. The recording is always the best model.</p>`);
  if (C.v2.glossary) parts.push(`<h3>Tap-a-word meanings</h3><p>${esc(C.v2.glossary.source || 'Written for this app')}.</p>`);
  parts.push(`<h3>Dictionary</h3><p>The Nepali meanings were written by AI for this app. No person has checked them yet. The rarer words, and le or la for many words, come from <b>Wiktionary</b> (en.wiktionary.org, CC BY-SA 4.0), read with wiktextract; that part of the word list keeps the same licence. How to say each word was worked out by a program.</p>`);
  if (C.v2.links || C.v2.shadowing) parts.push(`<h3>Real French and shadowing</h3><p>Links only. The episodes and pages belong to their publishers (RFI, Radio-Canada and others) and open on their own sites. Nothing from them is stored in this app.</p>`);
  parts.push(`<h3>Writing check</h3><p><b>LanguageTool</b> public API (languagetool.org). Used only when you tap a check button; your text is sent to LanguageTool for that check. The rough level uses numbers published in “TCFLE-8: a Corpus of Learner Written Productions for French as a Foreign Language” (Wilkens, Pintard, Alfter, Folny, François, EMNLP 2023).</p>`);
  parts.push(`<h3>Speech check</h3><p>Runs on your device. Model and engine: <b>TinyASR</b> (github.com/dkaraush/tinyasr, Apache License 2.0), changed by us so that it says how sure it is of each word. It was trained mostly on YODAS, recordings that people shared on YouTube under CC BY. Finding the silence: Silero VAD (MIT). How words sound: espeak-ng; part of the word list: wordfreq by Robyn Speer (CC BY-SA 4.0). The numbers for smooth talking are from Tavakoli, Nakatsuhara and Hunter, “Aspects of Fluency Across Assessed Levels of Speaking Proficiency” (2020).</p>`);
  const own = ['grammar', 'verbs', 'gender', 'sounds', 'linking', 'repeat', 'question-bank', 'writing-templates'].filter(k => C.v2[k]);
  if (own.length) parts.push(`<h3>Version 2 study content</h3><p>Grammar lessons, verb tables, gender and sound lists, linking words, repeat sentences, speaking questions and writing templates are original, written for this app.</p>`);
  return parts.join('');
}
