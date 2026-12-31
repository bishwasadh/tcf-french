// The full mock test: strict clock for each part, results as NCLC levels, a review that plays the missed clips again,
// and timed practice of one writing or speaking task. Texts and recordings can be checked (js/feedback.js): mistakes, unclear words and a rough level.
// Times: listening 35 min, reading 60 min (39 questions each), writing 60 min, speaking 2 + 5:30 (2 to prepare) + 4:30 = 12 min.
import { thumb, topicPicture } from './art.js';
import { airHtml, airLine, airOn } from './onair.js';
import { host, examiner } from './host.js';
import { state, save, today, daysBetween, addDays, dayRec, bump, keepText, put } from './store.js';
import { C } from './content.js';
import { speak, stop, playLines, preloadLines, unlock } from './speech.js';
import { nclc, nclcLabel, nextLevel, levelPlace, MAX, LEVELS, mockScore } from './scoring.js';
import { $, esc, onLeave, toast, copy, render, fmtTime, niceDay, wc, pick } from './ui.js';
import { stage } from './path.js';
import { TASK1, monthThreeGoal, keepFlow, exampleHtml, simpleHtml, wireSimple, rulesFor, answerHtml, wireAnswers } from './v2.js';
import { owlHtml } from './owl.js';
import { fanfare } from './ding.js';
import * as REC from './recorder.js';
import { writingPanel, answerPanel } from './feedback.js';
import { speedHtml } from './say.js';
import { askEn } from './themes.js';
import { mockFirst, firstItem, firstBody, firstPicture, hear, playFirst } from './firstear.js';

const view = () => $('#view');
const each = (s, f) => view().querySelectorAll(s).forEach(f);
const NOBACK = { back: null }, HUB = { back: '#/mock' };
const ORDER = ['listening', 'reading', 'writing', 'speaking'];
const PART = {
  listening: { name: 'Listening', pic: ['head', 'sun'], ico: '🎧', mins: 35, what: '39 questions' },
  reading: { name: 'Reading', pic: ['news', 'sand'], ico: '📖', mins: 60, what: '39 questions' },
  writing: { name: 'Writing', pic: ['pen', 'blue'], ico: '✍️', mins: 60, what: '3 texts' },
  speaking: { name: 'Speaking', pic: ['mic', 'pink'], ico: '🗣️', mins: 12, what: '3 tasks' },
};
const ANSWER_SECS = 30;   // time to answer after each recording. 39 recordings + 39 x 30 s stay inside the 35 minutes.
const FIRST_SECS = 8;     // after a question whose answers are only heard: you can already answer while you listen
const secsFor = (mock, it) => (it?.first ? FIRST_SECS : mock.answer?.[it?.lvl] || ANSWER_SECS);      // a test with long recordings has its own times: short after an easy one, longer after a hard one
const secsText = mock => (mock.answer ? `${Math.min(...Object.values(mock.answer))} to ${Math.max(...Object.values(mock.answer))}` : ANSWER_SECS);
const mockOf = m => C.mocks.find(x => x.id === m?.mockId);
// A test starts with four questions whose answers are only heard, like the exam (firstear.js); m.first keeps which ones. A test from before 5.62.0 keeps its own four.
const listenItems = (m, mock) => { const F = (m?.first || []).map(firstItem); return F.length && F.every(Boolean) ? [...F, ...mock.listening.slice(F.length)] : mock.listening; };
const itemsOf = (m, mock, sec) => (sec === 'listening' ? listenItems(m, mock) : mock[sec]);
const isDone = (m, k) => (k === 'writing' ? !!m.wDone : k === 'speaking' ? !!m.sDone : m[k] != null);
const nextPart = m => ORDER.find(k => !isDone(m, k)) || null;
let recordAnswer = () => { };
export const initMock = o => { recordAnswer = o.recordAnswer; };

// The screen stays on during a test: a phone that goes dark would stop the sound and the recording.
function keepAwake() {
  let lock = null, gone = false;
  const ask = async () => { try { const l = await navigator.wakeLock?.request('screen'); if (gone) l?.release(); else lock = l; } catch { } };
  const back = () => { if (document.visibilityState === 'visible') ask(); };
  ask(); document.addEventListener('visibilitychange', back);
  onLeave(() => { gone = true; document.removeEventListener('visibilitychange', back); lock?.release?.().catch(() => { }); });
}
// A clock that ends by the time of day, so it goes on when the app is closed. end() gives the end time, or 0 for "no clock now".
// The number is always there; the ring around the dot shrinks with it. total() is the full time in seconds.
function clock(sel, end, total, low, onEnd) {
  const t = () => { const e = end(); if (!e) return; const left = (e - Date.now()) / 1000, el = $(sel);
    if (el) { el.lastChild.textContent = fmtTime(left); el.classList.toggle('low', left < low); el.querySelector('.go').style.strokeDashoffset = 100 - Math.max(0, Math.min(100, left / total() * 100)); }
    if (left <= 0) onEnd(); };
  const id = setInterval(t, 500); onLeave(() => clearInterval(id)); return { now: t, off: () => clearInterval(id) };
}
const timer = id => `<span class="timer" id="${id}" role="timer" aria-label="Time left"><svg class="ring" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15"/><circle class="go" cx="18" cy="18" r="15" pathLength="100"/></svg><span></span></span>`;
const head = left => `<div class="examhead"><span>${left}</span>${timer('timer')}</div>`;

// ================= The mock page =================
const openNow = m => mockOf(m) && nextPart(m) && daysBetween(m.date, today()) < 7, since = m => m.at || Date.parse(m.date);      // at: the moment it was opened last
function currentAttempt() {
  return Object.entries(state.mocks).filter(([, m]) => openNow(m)).sort((a, b) => since(b[1]) - since(a[1]))[0]?.[0] || null;
}
const began = m => ORDER.some(k => isDone(m, k));
function pickMock() {
  const taken = new Set(Object.values(state.mocks).filter(began).map(m => m.mockId)); const fresh = C.mocks.find(m => !taken.has(m.id));
  if (fresh) return { mock: fresh, repeat: false };
  const last = id => Object.values(state.mocks).filter(m => m.mockId === id).map(m => m.date).sort().pop() || '';
  return { mock: C.mocks.slice().sort((a, b) => (last(a.id) < last(b.id) ? -1 : 1))[0], repeat: true };
}
const level = (m, k) => (m[k] != null ? nclc(k, m[k]) : null);
const nc = n => (n < 4 ? 'below NCLC 4' : `NCLC ${nclcLabel(n)}`);
const levelText = (m, k) => (m[k] != null ? (level(m, k) < 4 ? 'Below 4' : nc(level(m, k))) : isDone(m, k) ? 'No mark yet' : 'Not done');
const partHref = (aid, m, k) => (!isDone(m, k) ? `#/mockstart/${aid}/${k}` : k === 'listening' || k === 'reading' ? `#/mockreview/${aid}/${k}` : `#/mockscore/${aid}/${k}`);
function partRows(aid, m) {
  return `<ul class="rows list">${ORDER.map(k => { const p = PART[k], d = isDone(m, k);
    const sub = !d ? `${p.what}, ${p.mins} minutes` : m[k] != null ? `${m[k]} of ${MAX[k]}` : 'Finished. Look at it and add a mark';
    return `<li data-k="${k}"><a class="zrow" data-sec="${k}" href="${partHref(aid, m, k)}"><span class="thumb">${thumb(...p.pic)}</span><span class="grow">${p.name}<span class="small muted sub">${sub}</span></span><b class="lv ${d ? '' : 'todo'}">${d ? levelText(m, k) : 'Start'}</b></a></li>`; }).join('')}</ul>`;
}
// Every test can be opened, in any order.
const testList = cur => `<details class="later" id="tests"><summary><span>Choose another test</span></summary><ul class="rows list">${C.mocks.map((m, i) => { const did = Object.values(state.mocks).some(x => x.mockId === m.id && began(x));
  return `<li data-k="mock"><button class="zrow plain" data-mock="${m.id}"><span class="thumb ${did ? 'ok' : ''}">${thumb('num', ['sun', 'teal', 'pink', 'leaf', 'blue'][i % 5], { n: String(i + 1) })}</span><span class="grow">${esc(m.name)}<span class="small muted sub">${m.id === cur ? 'This one is open now' : did ? 'Taken before' : 'Not taken yet'}${m.note ? '. Longer texts and recordings, as in the exam' : ''}</span></span></button></li>`; }).join('')}</ul></details>`;
export function screenMock() {
  if (state.activeMock) { location.hash = '#/mockrun'; return; }
  const aid = currentAttempt(), past = Object.entries(state.mocks).filter(([id, m]) => id !== aid && mockOf(m) && ORDER.some(k => isDone(m, k))).sort((a, b) => (a[1].date < b[1].date ? 1 : -1));
  let top;
  if (aid) {
    const m = state.mocks[aid];
    top = `<section class="lead"><h2>${esc(mockOf(m).name)}</h2><p>Finish all four parts by ${niceDay(addDays(m.date, 6))}. Each part has its own clock.</p>${mockOf(m).note ? `<p class="small muted">${esc(mockOf(m).note)}</p>` : ''}</section>${partRows(aid, m)}
      ${ORDER.some(k => isDone(m, k)) ? `<a class="btn wide" href="#/mockresult/${aid}">See my levels so far</a>` : '<button class="wide btn2" id="whole" style="margin-top:10px">The whole test in one go, 2 h 47 min</button>'}${testList(m.mockId)}`;
  } else {
    const { mock, repeat } = pickMock();
    top = `<section class="lead"><h2>Sit a test like the real one</h2><p>Four parts with the times of the TCF Canada: listening 35 minutes, reading 60, writing 60, speaking 12. Your result comes as an NCLC level, the one immigration uses.</p>
      ${stage() === 0 ? '<div class="note">You are still in the beginner course, so most of this will be too hard for now. That is normal. You can look around, or come back later.</div>' : ''}
      ${repeat ? `<div class="note">You have taken every mock in the app, so ${esc(mock.name)} is a repeat. Your score may be a little too high.</div>` : ''}</section>
      <button class="primary wide startbtn" id="newMock">One part at a time</button><button class="wide btn2" id="whole" style="margin-top:10px">The whole test in one go, 2 h 47 min</button>${testList('')}`;
  }
  render('Mock test', `${top}
    <section class="group" style="margin-top:28px"><h3>Practise one task with the clock</h3>${timedRows()}</section>
    ${past.length ? `<section class="group"><h3>Past mocks</h3><ul class="rows list">${past.map(([id, m]) => `<li data-k="mock"><a class="zrow" href="#/mockresult/${id}"><span class="thumb">${thumb('exam', 'red')}</span><span class="grow">${esc(mockOf(m).name)}, ${niceDay(m.date)}<span class="small muted sub">${ORDER.map(k => `${PART[k].name} ${m[k] != null ? nclcLabel(level(m, k)) : 'none'}`).join(', ')}</span></span></a></li>`).join('')}</ul></section>` : ''}`, { back: '#/practice', tab: 'practice' });
  const begin = (whole, mockId = pickMock().mock.id) => { const id = 'A' + Date.now().toString(36); const first = mockFirst(Object.values(state.mocks).flatMap(m => m.first || [])); state.mocks[id] = { mockId, date: today(), at: Date.now(), ...(first.length === 4 ? { first } : {}) }; if (whole) state.mocks[id].whole = true; save(); return id; };
  if ($('#newMock')) $('#newMock').onclick = () => { begin(false); screenMock(); };
  if ($('#whole')) $('#whole').onclick = () => { if (aid) { state.mocks[aid].whole = true; save(); } location.hash = `#/mockstart/${aid || begin(true)}/listening`; };
  each('[data-mock]', b => b.onclick = () => { const m = Object.values(state.mocks).find(x => x.mockId === b.dataset.mock && openNow(x)); if (m) { m.at = Date.now(); save(); } else begin(false, b.dataset.mock); screenMock(); scrollTo(0, 0); });
}

// ================= Before a part =================
const RULES = {
  listening: ['The recordings start by themselves and play once.', 'FIRST', `After that, the question comes after the recording. You then have SECS seconds to answer.`, 'You cannot go back.'],
  reading: ['You choose the order. You can go back and change an answer until the time is up.', 'A wrong answer costs nothing, so answer every question.'],
  writing: ['One clock for all three texts. You decide how to share the time.', 'Stay inside the number of words for each text.', 'When the time is up, your texts are handed in as they are.'],
  speaking: ['Task 1 lasts 2 minutes. Task 2 gives you 2 minutes to prepare and 3 min 30 s to talk. Task 3 lasts 4 min 30 s.', 'Each task starts by itself, and your answers are recorded. The recordings stay on this device.', 'With headphones, the examiner is not in your recording.'],
};
export function screenMockStart(aid, sec) {
  const m = state.mocks[aid], mock = mockOf(m); if (!mock || !PART[sec] || isDone(m, sec)) { location.hash = '#/mock'; return; }
  const p = PART[sec];
  render(p.name, `<section class="lead"><h2>${p.mins} minutes, ${p.what}</h2><ul class="rules">${RULES[sec].map(x => (x === 'FIRST' ? (m.first ? 'The first four have no written answers. You hear A, B, C and D, and you can answer while you listen.' : '') : x.replace('SECS', secsText(mock)))).filter(Boolean).map(x => `<li>${x}</li>`).join('')}<li>The clock does not stop, even if you close the app.</li></ul></section>
    ${sec === 'listening' ? '<button class="wide" id="snd">🔊 Check the sound first</button><p class="small muted center">Take headphones if you can. On an iPhone, turn silent mode off.</p>' : ''}
    ${sec === 'speaking' ? `<button class="wide" id="cp">📋 Do it with Claude instead</button><p class="small muted center">This copies the three tasks. Paste them in a voice chat and Claude plays the examiner.</p>` : ''}
    <button class="primary wide startbtn" id="go">Start the ${p.mins} minutes</button>`, HUB);
  if ($('#snd')) $('#snd').onclick = () => { stop(); speak('Bonjour', { rate: .9, real: true }); };
  if ($('#cp')) $('#cp').onclick = () => { const S = mock.speaking; copy(`TCF Canada speaking mock. Please be my examiner (serious mode) and mark me out of 20 at the end.\n\nTask 1 (2 min, no prep): ${S[0].fr}\nTask 2 (5 min 30 s incl. 2 min prep, role-play): ${S[1].fr}\nTask 3 (4 min 30 s, no prep, opinion): ${S[2].fr}`); };
  $('#go').onclick = async e => {
    e.currentTarget.disabled = true; stop(); unlock(); live = true;
    if (sec === 'speaking') await openMic();      // ask for the microphone before the clock starts
    if (location.hash !== `#/mockstart/${aid}/${sec}`) { closeMic(); return; }
    const now = Date.now();
    state.activeMock = { aid, section: sec, idx: 0, answers: [], start: now, end: now + p.mins * 60000, played: false, texts: ['', '', ''] };
    if (sec === 'speaking') Object.assign(state.activeMock, { ph: 0, phEnd: now + PHASES[0].secs * 1000, recs: [] });
    save(); location.hash = '#/mockrun';
  };
}

// ================= The parts =================
// Always read the running test from state: signing in can replace the whole state object while a test is open.
const run = () => state.activeMock;
let live = false;                       // true once the learner has tapped: only then may a phone start sound by itself
function closePart(sec, fill) {
  const A = run(); if (!A) { location.hash = '#/mock'; return; }
  stop(); const m = state.mocks[A.aid]; const late = Date.now() >= A.end; fill(A, m); m[sec + 'Date'] = today();
  dayRec().blocks[m.listening != null && m.reading != null && (sec === 'listening' || sec === 'reading') ? 'mockLR' : 'mockPart'] = true;
  state.activeMock = null; save(); if (late) toast('Time is up.');
  const nx = m.whole && nextPart(m);
  location.hash = nx ? `#/mockstart/${A.aid}/${nx}` : m.whole ? `#/mockresult/${A.aid}` : sec === 'writing' || sec === 'speaking' ? `#/mockscore/${A.aid}/${sec}` : `#/mockreview/${A.aid}/${sec}`;
}
export function screenMockRun() {
  const A = run(), m = A && state.mocks[A.aid], mock = mockOf(m);
  if (!mock) { state.activeMock = null; save(); location.hash = '#/mock'; return; }
  onLeave(stop); keepAwake();
  ({ listening: runListening, reading: runReading, writing: runWriting, speaking: runSpeaking })[A.section](mock, m);
}
function closeQuestions(sec, items) {
  closePart(sec, (A, m) => {
    const ans = items.map((_, k) => A.answers[k] ?? null);
    m[sec] = mockScore(items, ans); m[sec[0] + 'Ans'] = ans;
    // Wrong mock answers go to the mistake notebook; mock answers don't count as practice.
    items.forEach((it, k) => { if (!it.first && ans[k] != null && ans[k] !== it.a) { const had = state.done[it.id]; recordAnswer(it, false, 'mock'); if (had) state.done[it.id] = had; else delete state.done[it.id]; } });
  });
}
const endLink = '<p class="center small"><button class="ghost small" id="end">End this part now</button></p>';
const choices = (it, sel) => `<div class="choices">${it.ch.map((c, k) => `<button class="choice ${k === sel ? 'sel' : ''}" data-ch="${k}" lang="fr">${'ABCD'[k]}. ${esc(c)}</button>`).join('')}</div>`;

function runListening(mock, m) {
  const items = listenItems(m, mock); let wait = null, over = false;
  const finish = () => { if (over) return; over = true; clearTimeout(wait); T.off(); Q.off(); closeQuestions('listening', items); };
  const adv = () => { const A = run(); if (!A || over) return; stop(); clearTimeout(wait); A.answers[A.idx] = A.pick ?? null; A.pick = null; A.idx++; A.played = false; A.qEnd = 0; save(); draw(); };
  // A phone call or another app stopped the recording: the test waits, and the recording starts again with the round button.
  const cut = n => { const A = run(); if (over || !A || A.idx !== n || !A.played || A.qEnd || !$('#play')) return; A.played = false; live = false; save(); draw(); };
  const draw = () => {
    const A = run(); if (!A) return; if (A.idx >= items.length) return finish();
    const it = items[A.idx], n = A.idx; preloadLines(it); preloadLines(items[n + 1]);
    if (A.played && !A.qEnd) { A.qEnd = Date.now() + secsFor(mock, it) * 1000; save(); }      // the app was closed during the recording
    const h = head(`Question ${n + 1} of 39`);
    if (it.first) return first(it, n, h);
    if (!A.played) {
      render('Listening', `${h}<section id="now">${airHtml(it, { mode: 'once' })}<h2 class="center" id="st">${live ? 'Get ready' : 'The test is waiting'}</h2><p class="muted center">${live ? '' : 'Press the round button to go on. '}The question comes after the recording.</p></section>${endLink}`, NOBACK);
      const go = async () => {
        const B = run(); clearTimeout(wait); if (!B || B.idx !== n || B.played || over) return; live = true; B.played = true; save(); if ($('#st')) { $('#st').textContent = 'Listen'; $('#now').classList.add('on'); $('#play').disabled = true; airOn(it, true); }
        if (await playLines(it, 0, it.lines.length - 1, { rate: 1, real: true, onLine: i => airLine(it, i, 1) }) === false) return cut(n);
        const D = run(); if (!D || D.idx !== n || over || !$('#now')) return; D.qEnd = Date.now() + secsFor(mock, it) * 1000; save(); draw();
      };
      $('#play').onclick = () => { unlock(); go(); }; if (live) wait = setTimeout(go, 1800);
    } else {
      render('Listening', `${h}<h2 class="zq" lang="fr">${esc(it.q)}</h2>${choices(it, A.pick)}
        <div class="navrow"><button class="primary grow" id="nx">${A.pick == null ? 'Go on without an answer' : 'Next question'} ${timer('qt')}</button></div>${endLink}`, NOBACK);
      each('[data-ch]', b => b.onclick = () => { live = true; const B = run(); B.pick = +b.dataset.ch; save(); each('[data-ch]', x => x.classList.toggle('sel', x === b)); $('#nx').firstChild.data = 'Next question '; });
      $('#nx').onclick = () => { live = true; adv(); }; Q.now();
    }
    $('#end').onclick = () => { if (confirm('End this part? Questions without an answer count as wrong.')) finish(); }; T.now();
  };
  // Only heard: the picture or the two people, and four letters. You can pick one while you listen; the short time to answer starts when it is over.
  const first = (it, n, h) => {
    const A = run(), x = it.first;
    render('Listening', `${h}${firstBody(x, A.played, `<h2 class="zq" lang="fr">${x.air ? 'Quelle est la bonne réponse ?' : esc(it.q)}</h2>${live || A.played ? '' : '<p class="muted">The test is waiting. Press the round button to go on.</p>'}`)}<div class="navrow"><button class="primary grow" id="nx" ${A.played ? '' : 'disabled'}><span>${A.pick == null && A.played ? 'Go on without an answer' : 'Next question'}</span> ${A.played ? timer('qt') : ''}</button></div>${endLink}`, NOBACK);
    each('[data-ch]', b => { b.classList.toggle('sel', +b.dataset.ch === A.pick); b.onclick = () => { const B = run(); if (!B) return; live = true; B.pick = +b.dataset.ch; save(); each('[data-ch]', y => y.classList.toggle('sel', y === b)); $('#nx').firstChild.textContent = 'Next question'; }; });
    $('#nx').onclick = () => { live = true; adv(); };
    if (A.played) Q.now(); else {
      const go = async () => {
        const B = run(); clearTimeout(wait); if (!B || B.idx !== n || B.played || over) return; live = true; B.played = true; save(); if (await hear(x, { real: true, once: true }) === false) return cut(n);
        const D = run(); if (!D || D.idx !== n || over) return; D.qEnd = Date.now() + secsFor(mock, it) * 1000; save(); draw();
      };
      $('#play').onclick = () => { unlock(); go(); }; if (live) wait = setTimeout(go, 1500);
    }
    $('#end').onclick = () => { if (confirm('End this part? Questions without an answer count as wrong.')) finish(); }; T.now();
  };
  const T = clock('#timer', () => run()?.end, () => PART.listening.mins * 60, 300, finish), Q = clock('#qt', () => (run()?.played ? run().qEnd : 0), () => secsFor(mock, items[run()?.idx]), 10, adv);
  onLeave(() => { over = true; clearTimeout(wait); }); draw();
}

function runReading(mock) {
  const items = mock.reading; let over = false;
  const finish = () => { if (over) return; over = true; T.off(); closeQuestions('reading', items); };
  const T = clock('#timer', () => run()?.end, () => PART.reading.mins * 60, 300, finish);
  const draw = () => {
    const A = run(); if (!A) return; A.idx = Math.max(0, Math.min(items.length - 1, A.idx)); const it = items[A.idx], n = A.idx, last = n === items.length - 1, has = k => A.answers[k] != null;
    const left = () => items.filter((_, k) => !has(k)).length;
    render('Reading', `${head(`Question ${n + 1} of 39`)}${it.title ? `<h3 style="margin:4px 0">${esc(it.title)}</h3>` : ''}<div class="text" lang="fr">${esc(it.text)}</div>
      <h2 class="zq" lang="fr" style="margin-top:16px">${esc(it.q)}</h2>${choices(it, A.answers[n])}
      <div class="navrow"><button id="pv" ${n ? '' : 'disabled'}>Back</button><button class="primary grow" id="nx">${last ? 'Finish' : 'Next question'}</button></div>
      <details class="later" id="all"><summary><span>All questions, <span id="lf">${left()}</span> without an answer</span></summary><div class="qgrid">${items.map((_, k) => `<button data-go="${k}" class="${has(k) ? 'has' : ''} ${k === n ? 'on' : ''}" aria-label="Question ${k + 1}${has(k) ? ', answered' : ''}">${k + 1}</button>`).join('')}</div></details>${endLink}`, NOBACK);
    const go = k => { run().idx = k; save(); draw(); };
    const ask = () => { const e = left(); if (confirm(e ? `${e} questions have no answer yet. A wrong answer costs nothing. Finish anyway?` : 'Finish the reading part?')) finish(); };
    each('[data-ch]', b => b.onclick = () => { run().answers[n] = +b.dataset.ch; save(); each('[data-ch]', x => x.classList.toggle('sel', x === b)); $(`[data-go="${n}"]`).classList.add('has'); $('#lf').textContent = left(); });
    each('[data-go]', b => b.onclick = () => go(+b.dataset.go));
    $('#pv').onclick = () => go(n - 1); $('#nx').onclick = () => (last ? ask() : go(n + 1)); $('#end').onclick = ask; T.now();
  };
  draw();
}

const words = (n, t) => `${n} words, ${n < t.min ? `${t.min - n} more needed` : n > t.max ? `${n - t.max} too many` : 'good length'}`;
const wordCls = (n, t) => 'counter ' + (n < t.min ? 'low' : n > t.max ? 'high' : 'okc');
const ACCENTS = ['é', 'è', 'ê', 'à', 'â', 'ç', 'î', 'ô', 'û', 'ù', 'œ', '« ', ' »'];
const accentBar = () => `<div class="accents">${ACCENTS.map(a => `<button data-ac="${a}" lang="fr">${a.trim()}</button>`).join('')}</div>`;
// The accent keys write into the text box that was used last.
function wireAccents() {
  let box = view().querySelector('textarea'); each('textarea', t => t.addEventListener('focus', () => { box = t; }));
  each('[data-ac]', b => { b.onpointerdown = e => e.preventDefault(); b.onclick = () => { box.setRangeText(b.dataset.ac, box.selectionStart, box.selectionEnd, 'end'); box.focus(); box.dispatchEvent(new Event('input')); }; });
}
function runWriting(mock) {
  const W = mock.writing; let over = false, t = null;
  const finish = () => { if (over) return; over = true; T.off(); clearTimeout(t);
    closePart('writing', (A, m) => { m.wTexts = A.texts.slice(); m.wDone = true; const at = Date.now().toString(36);
      state.writings.push(...A.texts.map((x, k) => ({ id: at + k, date: today(), task: W[k].task, prompt: 'mock', text: x, words: wc(x) })).filter(x => x.words)); }); };
  render('Writing', `${head('Three texts, one clock')}${accentBar()}${W.map((x, k) => `<section class="card"><b>Task ${k + 1}</b> <span class="chip">${x.min} to ${x.max} words</span><p style="margin:6px 0" lang="fr">${esc(x.fr)}</p>
    <textarea data-t="${k}" lang="fr" spellcheck="false" autocorrect="off" autocomplete="off" aria-label="Your text for task ${k + 1}">${esc(run().texts[k])}</textarea><div class="counter" data-cn="${k}"></div></section>`).join('')}
    <button class="primary wide" id="fin">Hand in my texts</button>`, NOBACK);
  const T = clock('#timer', () => run()?.end, () => PART.writing.mins * 60, 300, finish);
  each('[data-t]', ta => { const k = +ta.dataset.t, upd = () => { const n = wc(ta.value), c = view().querySelector(`[data-cn="${k}"]`); c.textContent = words(n, W[k]); c.className = wordCls(n, W[k]); }; upd();
    ta.oninput = () => { if (!run()) return; run().texts[k] = ta.value; upd(); clearTimeout(t); t = setTimeout(save, 1000); }; });
  onLeave(() => { over = true; clearTimeout(t); }); wireAccents(); T.now();
  $('#fin').onclick = () => { if (confirm('Hand in your three texts?')) finish(); };
}

// ================= Speaking =================
const PHASES = [
  { task: 0, secs: 120, name: 'Task 1, talk about yourself', tip: 'Talk until the clock ends. Ask for the next question when you have nothing more to say.' },
  { task: 1, secs: 120, prep: true, name: 'Task 2, prepare', tip: 'Think of 8 to 10 questions with “vous”. You may take notes on paper.' },
  { task: 1, secs: 210, name: 'Task 2, ask your questions', tip: 'You lead the talk. After each question, wait a moment as if the person answers.' },
  { task: 2, secs: 270, name: 'Task 3, give your opinion', tip: 'Say what you think, give two reasons with an example, then end with one clear sentence.' },
];
let mic = null, micErr = '';
async function openMic() { micErr = ''; if (!REC.canRecord) { micErr = 'This browser cannot record.'; return; } try { mic = await REC.openMic(); } catch (e) { mic = null; micErr = e.name === 'NotAllowedError' ? 'The microphone is blocked, so nothing is recorded. You can still answer out loud.' : 'The microphone did not start, so nothing is recorded. You can still answer out loud.'; } }
function closeMic() { mic?.getTracks().forEach(t => t.stop()); mic = null; }

// Runs the given phases one after the other. pos() gives { ph, phEnd }, move(p) saves it, saved(task, id) notes a recording, done() ends.
function speakRun({ title, phases, tasks, kind, english, more = false, pos, move, saved, done, foot }) {
  let rec = null, recPh = -1, over = false, q1 = 0, jobs = [];
  const endRec = keep => { const r = rec, ph = recPh; rec = null; if (!r) return;
    jobs.push(r.stop().then(async x => { if (!keep || x.secs < 2) return; const k = phases[ph].task, id = kind + Date.now().toString(36) + k;
      await REC.putRec({ id, kind, date: today(), week: 0, prompt: tasks[k].fr, blob: x.blob, mime: x.mime, secs: x.secs }); saved(k, id); }).catch(() => toast('Could not save the recording.'))); };
  const finish = async () => { if (over) return; over = true; T.off(); stop(); endRec(true); await Promise.all(jobs); closeMic(); done(); };
  const next = () => { if (over) return; const p = pos(); if (!p) { over = true; endRec(false); closeMic(); location.hash = '#/mock'; return; }
    endRec(true); stop(); let ph = p.ph + 1, end = Math.min(p.phEnd, Date.now()) + (phases[ph]?.secs || 0) * 1000;
    while (phases[ph] && end <= Date.now()) { ph++; end += (phases[ph]?.secs || 0) * 1000; }      // the app was closed for a while
    if (!phases[ph]) return finish(); move({ ph, phEnd: end }); draw(); };
  const T = clock('#timer', () => pos()?.phEnd ?? 1, () => phases[pos()?.ph]?.secs || 1, 20, next);
  const draw = async () => {
    const ph = pos().ph, P = phases[ph], t = tasks[P.task];
    render(title, `${head(P.name)}<section class="learncard"><p class="muted" style="margin:0 0 8px">${P.tip}</p><p class="spq" lang="fr" id="spq">${esc(t.fr)}</p>
        ${english && t.en ? `<details class="small"><summary>What does it mean?</summary><p>${esc(t.en)}</p></details>` : ''}
        <div class="row hearrow"><button id="hear">🔊 Hear it</button>${more && P.task === 0 && !P.prep ? '<button id="more">Next question</button>' : ''}</div>${english ? speedHtml() : ''}<p class="small muted" id="rs" role="status"></p></section>
      <button class="primary wide startbtn" id="nx">${P.prep ? 'I am ready to talk' : ph === phases.length - 1 ? 'I have finished' : 'Go to the next task'}</button>${foot}`, NOBACK);
    let cur = t.fr;
    $('#hear').onclick = () => { stop(); speak(cur, { rate: .9, real: !english }); };      // the mock test plays at exam speed, one practised task follows the slider
    if ($('#more')) $('#more').onclick = () => { cur = TASK1[1 + q1++ % (TASK1.length - 1)][0]; $('#spq').textContent = cur; stop(); speak(cur, { rate: .9, real: !english }); };
    $('#nx').onclick = next; if ($('#end')) $('#end').onclick = () => { if (confirm('End the speaking part now?')) finish(); };
    if ($('#quit')) $('#quit').onclick = () => { over = true; endRec(false); closeMic(); location.hash = '#/mock'; };
    T.now(); if (over || pos()?.ph !== ph) return;
    if (P.prep) { $('#rs').textContent = 'Not recorded yet.'; return; }
    if (!mic && !micErr) await openMic();
    if (over || pos()?.ph !== ph) { if (over) closeMic(); return; }
    if (mic) try { rec = await REC.start(mic); recPh = ph; } catch { micErr = 'The recording did not start. You can still answer out loud.'; }
    const s = $('#rs'); if (s) { s.textContent = rec ? 'Recording' : micErr; s.classList.toggle('reclive', !!rec); }
  };
  keepAwake(); onLeave(() => { stop(); if (!over) { over = true; endRec(false); closeMic(); } });
  if (pos().phEnd <= Date.now()) next(); else draw();
}
function runSpeaking(mock) {
  const A0 = run(); if (A0.ph == null) Object.assign(A0, { ph: 0, phEnd: Date.now() + PHASES[0].secs * 1000, recs: [] });      // a test begun in an older version
  speakRun({ title: 'Speaking', phases: PHASES, tasks: mock.speaking, kind: 'mock', english: false, more: true, foot: endLink,
    pos: () => run(), move: p => { Object.assign(run(), p); save(); }, saved: (k, id) => { const A = run(); if (A) { (A.recs ||= [])[k] = id; save(); } },
    done: () => closePart('speaking', (A, m) => { m.sRecs = [0, 1, 2].map(k => A.recs?.[k] || null); m.sDone = true; }) });
}

// ================= Results =================
// The level as a half circle with one step for each NCLC level. It fills up and the score counts with it.
const ARC = 'M20 100A80 80 0 0 1 180 100';
function gauge(k, score, small = false) {
  const at = (f, r) => { const a = Math.PI * (1 - f); return `${(100 + r * Math.cos(a)).toFixed(1)} ${(100 - r * Math.sin(a)).toFixed(1)}`; };
  const cuts = [1, 2, 3, 4, 5, 6, 7].map(i => `<path class="cut" d="M${at(i / 8, 70)}L${at(i / 8, 90)}"/>`).join('');
  const goals = [5, 7].map(l => { const [x, y] = at((l - 3) / 8, 99).split(' '); return `<text x="${x}" y="${y}">${l}</text>`; }).join('');
  return `<figure class="gauge ${small ? 'mini' : ''}" data-k="${k}" data-score="${score}" role="img" aria-label="${PART[k].name}: NCLC ${nclcLabel(nclc(k, score))}, ${score} of ${MAX[k]}"><svg viewBox="0 0 200 108"><path class="bg" d="${ARC}"/><path class="fill" d="${ARC}" pathLength="100"/>${cuts}${goals}</svg>
    <div class="gtxt" aria-hidden="true"><span>NCLC</span><b></b></div><figcaption aria-hidden="true">${small ? PART[k].name + ', ' : ''}<span class="gs"></span> of ${MAX[k]}</figcaption></figure>`;
}
function fillGauges() {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  each('.gauge', (g, i) => {
    const k = g.dataset.k, score = +g.dataset.score, set = v => { const x = Math.round(v); g.querySelector('.fill').style.strokeDashoffset = 100 - levelPlace(k, v) * 100; g.querySelector('.gs').textContent = x; g.querySelector('.gtxt b').textContent = nclcLabel(nclc(k, x)); g.classList.toggle('under', nclc(k, x) < 4); };
    if (calm) return set(score); set(0); const t0 = performance.now() + 250 + i * 150, ms = 1400;
    const step = t => { if (!g.isConnected) return; const p = Math.min(1, Math.max(0, (t - t0) / ms)); if (p >= 1) return set(score); set(score * (1 - (1 - p) ** 3)); requestAnimationFrame(step); }; requestAnimationFrame(step);
    setTimeout(() => { if (g.isConnected) set(score); }, 250 + i * 150 + ms + 100);      // also right when the screen was not visible
  });
}
export function screenMockResult(aid) {
  const m = state.mocks[aid]; if (!mockOf(m)) { location.hash = '#/mock'; return; }
  const got = ORDER.filter(k => m[k] != null).sort((a, b) => level(m, a) - level(m, b)), low = got[0];
  const won = got.length === 4 && level(m, low) >= (monthThreeGoal() ? 7 : 5); if (won) fanfare();      // all four skills at the goal: the owl is happy
  render('My levels', `<section class="lead">${won ? owlHtml() : ''}<h2>${low ? `Your lowest level is ${nc(level(m, low))}, in ${PART[low].name.toLowerCase()}` : 'No level yet'}</h2>
    <p>${low ? 'Immigration looks at each skill by itself, so the lowest one is the one to work on.' : 'Add a mark for writing or speaking, or do the listening and reading parts.'}${got.length < 4 ? ` ${4 - got.length} of 4 skills have no level yet.` : ''}</p></section>
    ${got.length ? `<div class="gauges">${ORDER.filter(k => m[k] != null).map(k => gauge(k, m[k], true)).join('')}</div>` : ''}${partRows(aid, m)}<p class="small muted">These levels are an estimate. The real exam does not say how many points each question gives.</p><a class="btn wide" href="#/mock">Back to the mock test</a>`, HUB); fillGauges();
}

export function screenMockReview(aid, sec) {
  const m = state.mocks[aid], mock = mockOf(m); if (!mock || m[sec] == null || !['listening', 'reading'].includes(sec)) { location.hash = '#/mock'; return; }
  const items = itemsOf(m, mock, sec), ans = m[sec[0] + 'Ans'] || [], L = sec === 'listening', score = m[sec], up = nextLevel(sec, score);
  const ok = k => ans[k] === items[k].a, miss = items.map((_, k) => k).filter(k => !ok(k)), nx = nextPart(m);
  const open = new Set(items.map((_, k) => k).filter(ok)), tried = {}, shown = new Set(); let all = !miss.length, playing = -1, chain = false;
  const card = k => {
    const it = items[k], done = open.has(k), mine = ans[k], ev = it.ev;
    const ch = it.ch.map((c, i) => { const right = i === it.a, no = !right && (i === mine || tried[k]?.includes(i));
      return `<button class="choice ${done && right ? 'right' : no ? 'wrong' : ''}" data-try="${k}.${i}" lang="fr" ${done || no ? 'disabled' : ''}><span>${'ABCD'[i]}. ${esc(c)}</span>${i === mine ? '<span class="small mineTag" lang="en">your answer</span>' : ''}</button>${done ? `<div class="why">${esc(it.why[i])}</div>` : ''}`; }).join('');
    const text = L ? (shown.has(k) || done ? `<div class="lines" lang="fr">${it.lines.map((l, i) => `<div class="line tapfr ${done && (ev || []).includes(i) ? 'ev' : ''}" data-ln="${k}.${i}"><button class="ghost" data-one="${k}.${i}" aria-label="Play this line">🔊</button><span class="sp">${esc(l[0])}:</span>${esc(l[1])}</div>`).join('')}</div>` : '')
      : `<div class="text tapfr" lang="fr">${done && ev ? esc(it.text).replace(esc(ev), `<mark class="ev">${esc(ev)}</mark>`) : esc(it.text)}</div>`;
    return `<section class="card rv" data-card="${k}"><div class="spread"><b>Question ${k + 1} ${ok(k) ? '<span class="ok">right</span>' : mine == null ? '<span class="bad">no answer</span>' : '<span class="bad">missed</span>'}</b><span class="chip">${it.lvl}</span></div>
      ${L ? `<div class="row hearrow"><button class="primary" data-play="${k}">${playing === k ? '■ Stop' : '▶ Listen again'}</button><button data-slow="${k}">🐢 Slower</button></div>` : text}
      ${it.first ? firstPicture(it.first) : ''}<p class="rvq" lang="fr"><b>${esc(it.q)}</b></p><div class="choices">${ch}</div>
      ${L ? text : ''}${done ? '' : `<div class="row">${L && !shown.has(k) ? `<button class="small" data-words="${k}">Show the words</button>` : ''}<button class="small" data-open="${k}">Show the answer</button></div>`}</section>`;
  };
  const byLevel = LEVELS.map(l => { const I = items.map((it, k) => [it, k]).filter(([it]) => it.lvl === l); return `<div><b>${I.filter(([, k]) => ok(k)).length}/${I.length}</b><span>${l}</span></div>`; }).join('');
  const redraw = k => { const el = view().querySelector(`[data-card="${k}"]`); if (el) { el.outerHTML = card(k); wire(view().querySelector(`[data-card="${k}"]`)); } };
  const mark = (k, i) => each('[data-ln]', el => el.classList.toggle('now', el.dataset.ln === `${k}.${i}`));
  const label = () => { each('[data-play]', b => { const on = +b.dataset.play === playing; b.textContent = on ? '■ Stop' : '▶ Listen again'; }); const b = $('#chain'); if (b) b.classList.toggle('playing', chain), b.textContent = chain ? '■ Stop' : '▶ Play all the ones I missed'; };
  const play = async (k, rate = 1, from = 0, to = 99) => { playing = k; label(); const z = Math.min(to, items[k].lines.length - 1), o = { rate, onLine: i => mark(k, i) }, r = await (items[k].first ? playFirst(items[k], from, z, o) : playLines(items[k], from, z, o)); if (r !== false) { playing = -1; label(); } return r; };
  const halt = () => { chain = false; stop(); playing = -1; mark(-1, -1); label(); };
  const wire = root => {
    const on = (s, f) => root.querySelectorAll(`[data-${s}]`).forEach(b => b.onclick = () => f(...b.dataset[s].split('.').map(Number)));
    on('play', k => { const was = playing === k; halt(); if (!was) play(k); }); on('slow', k => { halt(); play(k, .7); }); on('one', (k, i) => { halt(); play(k, .85, i, i); });
    on('words', k => { shown.add(k); redraw(k); }); on('open', k => { open.add(k); redraw(k); });
    on('try', (k, i) => { if (i === items[k].a) { open.add(k); toast('Yes, that is it.'); } else (tried[k] ||= []).push(i); redraw(k); });
  };
  const list = () => { $('#cards').innerHTML = (all ? items.map((_, k) => k) : miss).map(card).join(''); wire($('#cards')); each('[data-all]', b => b.classList.toggle('on', (b.dataset.all === '1') === all)); };
  render(`${PART[sec].name} result`, `${gauge(sec, score)}<section class="lead center"><p>${items.length - miss.length} of 39 right.${up ? ` ${up.min - score} more points for NCLC ${up.level}.` : ''}</p></section>
    <div class="bylevel" aria-label="Right answers by level">${byLevel}</div>
    <p class="small muted">The level is an estimate. The real exam does not say how many points each question gives.</p>
    <div class="row">${nx ? `<a class="btn grow" href="#/mockstart/${aid}/${nx}">Next part: ${PART[nx].name}</a>` : ''}<a class="btn grow" href="#/mockresult/${aid}">All my levels</a></div>
    <section class="group" style="margin-top:26px"><h3>${miss.length ? (L ? 'Hear the ones you missed again' : 'Read the ones you missed again') : 'Everything right'}</h3>
      ${miss.length ? `<p class="muted">Try each one again before you look at the answer.</p>${L ? '<button class="wide" id="chain">▶ Play all the ones I missed</button>' : ''}<div class="tabs2" style="margin-top:10px"><button data-all="0">Missed (${miss.length})</button><button data-all="1">All 39</button></div>` : ''}${L ? speedHtml({ voice: false, stick: true }) : ''}<div id="cards"></div></section>`, HUB);
  onLeave(() => { chain = false; stop(); }); fillGauges(); list();
  each('[data-all]', b => b.onclick = () => { halt(); all = b.dataset.all === '1'; list(); });
  if ($('#chain')) $('#chain').onclick = async () => {
    if (chain) return halt(); halt(); if (all) { all = false; list(); } chain = true; const me = {}; screenMockReview.chain = me;
    for (const k of miss) { view().querySelector(`[data-card="${k}"]`)?.scrollIntoView({ block: 'start', behavior: 'smooth' }); if (await play(k) === false || !chain || screenMockReview.chain !== me) return; await new Promise(r => setTimeout(r, 1500)); if (!chain || screenMockReview.chain !== me) return; }
    chain = false; label();
  };
}

// Writing and speaking: look at your own work, check it yourself, and add a mark somebody else gave you.
const SPEAK_CHECK = [['I talked for most of the 2 minutes', 'I spoke about family, work and free time', 'I used full sentences'], ['I said “vous” all the time (“tu” if the examiner played a friend)', 'I asked at least 8 questions', 'I asked them in different ways (est-ce que, combien, à quelle heure…)'], ['I said clearly what I think', 'I gave at least 2 reasons and an example', 'I used linking words: d\'abord, ensuite, mais, donc', 'I ended with a short conclusion']];
const AFTER = 'Short and simple on purpose. Take what you like, and say it your own way next time.';
const checks = L => L.map(c => `<label class="check"><input type="checkbox"> <span>${esc(c)}</span></label>`).join('');
async function fillRecordings(max = [], onMark = keepFlow) {
  const urls = []; onLeave(() => urls.forEach(u => URL.revokeObjectURL(u))); const boxes = [...view().querySelectorAll('[data-rec]')]; if (!boxes.length) return;
  let R = []; try { R = await REC.allRecs(); } catch { }
  for (const [k, b] of boxes.entries()) {
    if (!b.isConnected) return; const r = R.find(x => x.id === b.dataset.rec);
    if (!r) { b.innerHTML = `<p class="small muted">${b.dataset.rec ? 'This recording is not on this device.' : 'Nothing was recorded.'}</p>`; continue; }
    const u = URL.createObjectURL(r.blob); urls.push(u); b.innerHTML = `<p class="small muted" style="margin:0 0 6px">Your answer, ${fmtTime(r.secs)}</p><audio controls src="${u}"></audio><button class="small" data-del>Delete it</button><div data-chk style="margin-top:12px"></div>`;
    answerPanel(b.querySelector('[data-chk]'), { blob: r.blob, max: max[k] || 0, onMark: f => onMark(f, k) });
    b.querySelector('[data-del]').onclick = async () => { if (!confirm('Delete this recording? It cannot be undone.')) return; await REC.delRec(r.id); b.innerHTML = '<p class="small muted">Deleted.</p>'; };
  }
}
export function screenMockScore(aid, sec) {
  const m = state.mocks[aid], mock = mockOf(m); if (!mock || !['writing', 'speaking'].includes(sec) || !isDone(m, sec)) { location.hash = '#/mock'; return; }
  const W = sec === 'writing', T = mock[sec], nx = nextPart(m), texts = m.wTexts || ['', '', ''];
  render(`${PART[sec].name} result`, `<section class="lead"><h2>${W ? 'Read your texts again' : 'Listen to yourself'}</h2><p>${W ? 'The app can show your mistakes, a corrected version and a rough level.' : 'The app can show which words were unclear, and a rough level for how smoothly you talk.'} For a real mark, ask a teacher or Claude.</p>${W ? '' : speedHtml({ voice: false })}</section>
    ${T.map((t, k) => `<section class="card"><b>Task ${k + 1}</b>${W ? ` <span class="chip">${t.min} to ${t.max} words</span>` : ''}<p style="margin:6px 0" class="tapfr" lang="fr">${esc(t.fr)}</p><p class="small muted">${esc(t.en)}</p>
      ${W ? `<div class="text tapfr" lang="fr" style="white-space:pre-wrap">${esc(texts[k]) || '<span lang="en" class="muted">You wrote nothing here.</span>'}</div><div class="${wordCls(wc(texts[k]), t)}">${words(wc(texts[k]), t)}</div>${texts[k] ? rulesFor(texts[k], { ...t, id: t.task }, { fr: t.fr }, { counted: true }) : ''}<div data-w="${k}" style="margin-top:10px"></div>` : `<div data-rec="${esc(m.sRecs?.[k] || '')}"></div>`}
      <details class="small" style="margin-top:8px"><summary>Check it yourself</summary>${checks(W ? C.writing.checklist[t.task] : SPEAK_CHECK[k])}</details>${answerHtml(`m${/\d+$/.exec(mock.id)} ${W ? 'w' : 's'}${k + 1}`, AFTER)}</section>`).join('')}
    ${W ? '<button class="wide" id="cp">📋 Copy my texts for Claude</button>' : ''}
    <section class="card" style="margin-top:12px"><div id="rough"></div><label>Mark out of 20, from a teacher or Claude<input type="number" id="sc" min="0" max="20" step="1" inputmode="numeric" value="${m[sec] ?? ''}"></label>
      <p class="small muted">NCLC 5 needs 6, NCLC 7 needs 10.${W ? '' : ' Claude can only mark your speaking if you do the tasks in a voice chat.'}</p><button class="primary wide" id="sv">Save the mark</button></section>
    <div class="row">${nx ? `<a class="btn grow" href="#/mockstart/${aid}/${nx}">Next part: ${PART[nx].name}</a>` : ''}<a class="btn grow" href="#/mockresult/${aid}">All my levels</a></div>`, HUB);
  wireAnswers();
  if (W) $('#cp').onclick = () => copy(`Please mark my TCF Canada writing mock out of 20 (TCF criteria) and list my main mistakes in simple English.\n\n` + T.map((t, k) => `TASK ${k + 1} (${t.min}-${t.max} words): ${t.fr}\nMY ANSWER (${wc(texts[k])} words):\n${texts[k]}`).join('\n\n'));
  // The rough levels of the three answers together: a suggestion, which the learner may put in the box.
  const marks = []; let app = null; const suggest = (v, k) => { if (!v) return; marks[k] = v; const L = marks.filter(Boolean), avg = Math.round(L.reduce((a, b) => a + b, 0) / L.length), box = $('#rough'); if (!box) return;
    box.innerHTML = `<div class="fb-next" style="margin-top:0"><b>Rough mark from the app: ${avg} of 20, ${nc(nclc(sec, avg))}</b><p>From ${L.length} of 3 ${W ? 'texts' : 'answers. It only knows how smoothly you talk, so it never gives more than 9'}. A teacher's mark is better.</p><button class="small" style="margin-top:8px">Put ${avg} in the box</button></div>`; box.querySelector('button').onclick = () => { $('#sc').value = avg; app = avg; }; };
  if (W) each('[data-w]', b => { const k = +b.dataset.w; if (wc(texts[k]) > 2) writingPanel(b, { text: () => texts[k], task: { id: T[k].task, min: T[k].min, max: T[k].max }, onMark: l => suggest(l?.mark, k) }); });
  else fillRecordings([120, 210, 270], (f, k) => { keepFlow(f); suggest(f.mark, k); });
  $('#sv').onclick = () => {
    const v = Number($('#sc').value); if ($('#sc').value === '' || isNaN(v) || v < 0 || v > 20) { toast('Enter a number from 0 to 20.'); return; }
    m[sec] = Math.round(v); m[sec + 'By'] = app === m[sec] ? 'app' : ''; if (m.wDone && m.sDone) dayRec().blocks.mockWS = true;
    save(); toast(`Saved: ${nc(nclc(sec, m[sec]))}`); location.hash = `#/mockresult/${aid}`;
  };
}

// ================= One task with the clock =================
// The exam gives 60 minutes for three texts together. 10, 20 and 30 minutes are our own way to share them.
const WRITE_MIN = { t1: 10, t2: 20, t3: 30 };
const ROLE = [   // situations for speaking task 2, so practice does not use up the ones in the mock tests
  ['Vous cherchez un appartement à louer. Vous appelez le propriétaire et vous lui posez des questions (loyer, chauffage, quartier, date…).', 'You are looking for an apartment to rent. Call the owner and ask questions (rent, heating, neighbourhood, date…).'],
  ['Vous voulez inscrire votre enfant à la garderie. Vous posez des questions à la directrice (horaires, prix, repas, activités…).', 'You want to sign your child up for daycare. Ask the director questions (hours, price, meals, activities…).'],
  ['Je suis votre nouveau collègue. Vous me posez des questions sur ma vie (famille, loisirs, travail d\'avant, projets…).', 'I am your new colleague. Ask me about my life (family, hobbies, last job, plans…).'],
  ['Vous voulez passer une fin de semaine à Québec. Vous posez des questions à l\'employé de l\'office de tourisme (transport, hôtel, visites, météo…).', 'You want to spend a weekend in Québec City. Ask the person at the tourist office questions (transport, hotel, visits, weather…).'],
  ['Vous voulez acheter une voiture d\'occasion. Vous posez des questions au vendeur (prix, âge, kilomètres, pneus d\'hiver…).', 'You want to buy a used car. Ask the seller questions (price, age, kilometres, winter tires…).'],
  ['Vous voulez faire du bénévolat dans votre ville. Vous posez des questions à la personne responsable (tâches, horaires, formation, équipe…).', 'You want to volunteer in your town. Ask the person in charge questions (tasks, hours, training, team…).'],
  ['Vous voulez vous abonner à un centre sportif. Vous posez des questions à l\'employé (prix, heures d\'ouverture, cours, piscine…).', 'You want to join a gym. Ask the employee questions (price, opening hours, classes, pool…).'],
  ['Votre ami canadien organise une fête chez lui. Vous lui posez des questions (date, invités, repas, cadeau…). Vous pouvez lui dire « tu ».', 'Your Canadian friend is having a party. Ask questions (date, guests, food, present…). You can say “tu” to a friend.'],
];
const SPK = { 1: ['Talk about yourself', '2 minutes', [PHASES[0]]], 2: ['Ask questions', '2 minutes to prepare, then 3 min 30 s', [PHASES[1], PHASES[2]]], 3: ['Give your opinion', '4 min 30 s', [PHASES[3]]] };
function timedRows() {
  const r = (h, ico, a, b, k) => `<li data-k="${k}"><a class="zrow" href="${h}"><span class="thumb">${thumb(...ico)}</span><span class="grow">${a}<span class="small muted sub">${b}</span></span></a></li>`;
  return `<ul class="rows list">${C.writing.tasks.map((t, i) => r('#/timed/w/' + t.id, ['pen', ['blue', 'teal', 'leaf'][i]], `Writing ${i + 1}, ${['short message', 'article or story', 'two opinions'][i]}`, `${t.min} to ${t.max} words in ${WRITE_MIN[t.id]} minutes`, 'writing')).join('')}${[1, 2, 3].map(n => r('#/timed/s/' + n, ['mic', ['pink', 'red', 'sun'][n - 1]], `Speaking ${n}, ${SPK[n][0].toLowerCase()}`, SPK[n][1], 'speaking')).join('')}</ul>`;
}
const TK = 'timed-writing';
const exam = on => { document.body.dataset.mode = on ? 'exam' : ''; };
export function screenTimed(kind, id, theme) {
  onLeave(() => exam(false));
  if (kind === 'w' && WRITE_MIN[id]) return timedWriting(id);
  if (kind === 's' && SPK[id]) return timedSpeaking(+id, theme);
  render('Practise with the clock', `<section class="lead"><h2>One task, real time</h2><p>Pick one. The clock starts when you say so. After it you can check your answer: mistakes, unclear words and a rough level.</p></section>${timedRows()}`, { back: '#/practice', tab: 'practice' });
}
function timedWriting(id) {
  const task = C.writing.tasks.find(t => t.id === id), mins = WRITE_MIN[id]; let R = null; try { R = JSON.parse(localStorage.getItem(TK)); } catch { }
  if (R?.task !== id || !task.prompts.some(p => p.id === R.prompt)) R = null;
  const used = new Set(state.writings.map(w => w.prompt)); const fresh = task.prompts.filter(p => !used.has(p.id));
  let p = R ? task.prompts.find(x => x.id === R.prompt) : pick(fresh.length ? fresh : task.prompts);
  const keep = () => put(TK, JSON.stringify(R));
  const intro = () => {
    render(task.short, `<div class="wpic low">${topicPicture(p.id)}</div><section class="lead"><h2>${mins} minutes, ${task.min} to ${task.max} words</h2><p>The exam gives 60 minutes for three texts. ${mins} minutes is a good share for this one.</p></section>
      <section class="taskbox"><p class="spq tapfr" lang="fr">${esc(p.fr)}</p><details class="small"><summary>What does it mean?</summary><p>${esc(p.en)}</p></details></section>
      <div class="navrow"><button id="ot">Another topic</button><button class="primary grow" id="go">Start the ${mins} minutes</button></div>`, HUB);
    $('#ot').onclick = () => { const L = task.prompts; p = L[(L.indexOf(p) + 1) % L.length]; intro(); };
    $('#go').onclick = () => { R = { task: id, prompt: p.id, text: '', end: Date.now() + mins * 60000 }; keep(); write(); };
  };
  const write = () => {
    exam(true); let over = false;
    const finish = () => { if (over) return; over = true; T.off(); exam(false); const n = wc(R.text);
      if (n) { keepText({ task: id, prompt: p.id, text: R.text, words: n }); bump('writing'); bump('timed'); } if (save()) localStorage.removeItem(TK); after(R.text, Date.now() >= R.end); };
    render(task.short, `${head(`${task.min} to ${task.max} words`)}<p class="tapfr" lang="fr">${esc(p.fr)}</p>${accentBar()}<textarea id="txt" class="tall" lang="fr" spellcheck="false" autocorrect="off" autocomplete="off" aria-label="Your text">${esc(R.text)}</textarea><div class="counter" id="cnt"></div>
      <div class="navrow"><button id="quit">Stop</button><button class="primary grow" id="fin">I have finished</button></div>`, NOBACK);
    const T = clock('#timer', () => R.end, () => mins * 60, 60, finish), ta = $('#txt'), upd = () => { const n = wc(ta.value); $('#cnt').textContent = words(n, task); $('#cnt').className = wordCls(n, task); };
    ta.oninput = () => { R.text = ta.value; keep(); upd(); }; upd(); wireAccents(); onLeave(() => { over = true; });
    $('#fin').onclick = finish; $('#quit').onclick = () => { if (R.text.trim() && !confirm('Stop? This text is not saved.')) return; over = true; T.off(); localStorage.removeItem(TK); location.hash = '#/mock'; }; T.now();
  };
  const after = (text, late) => {
    const n = wc(text), model = (C.v2['writing-templates']?.templates || []).find(t => t.task === id && t.model);
    render(task.short, `<section class="lead"><h2>${late ? 'Time is up' : 'Done in time'}</h2><p class="${wordCls(n, task)}" style="font-size:1rem">${words(n, task)}</p></section>
      ${n ? `<div class="text tapfr" lang="fr" style="white-space:pre-wrap">${esc(text)}</div>${rulesFor(text, task, p, { counted: true })}` : ''}<div id="chk" style="margin-top:12px"></div><section class="card" style="margin-top:12px"><b>Check it yourself</b>${checks(C.writing.checklist[id])}</section>
      ${exampleHtml(p.id) ? `<details class="card"><summary>A simple example for this topic</summary>${simpleHtml(p.id)}</details><details class="card"><summary>A richer example</summary>${exampleHtml(p.id)}</details>` : ''}
      ${model ? `<details class="card"><summary>See how a text like this can look</summary><p class="tapfr" lang="fr">${esc(model.model)}</p></details>` : ''}
      ${n ? '<button class="wide" id="cp">📋 Copy it for Claude to correct</button>' : ''}<a class="btn primary wide startbtn" href="#/mock" style="margin-top:10px">Finish</a>`, HUB); wireSimple();
    if (n > 2) writingPanel($('#chk'), { text: () => text, task, onMark: l => { const w = state.writings[state.writings.length - 1]; if (l && w?.text === text && !w.mark) { w.mark = l.mark; w.lvl = l.level.join(' to '); save(); } } });
    if ($('#cp')) $('#cp').onclick = () => copy(`Please correct my TCF Canada writing (task ${id[1]}) in simple English. Show each mistake, the right form and one short reason. Then give a mark out of 20.\n\nTask: ${p.fr}\n\nMy text (${n} words, ${mins} minutes):\n${text}`);
  };
  if (R) write(); else intro();
}
function timedSpeaking(n, theme) {          // theme: only the questions of this theme (themes.js)
  const phases = SPK[n][2].map(p => ({ ...p, task: 0 }));
  const bank = n === 1 ? [{ fr: 'Présentez-vous : votre nom, votre pays, votre famille, votre travail et vos loisirs.', en: 'Introduce yourself: name, country, family, work and hobbies.' }]
    : n === 2 ? ROLE.map(([fr, en]) => ({ fr, en })) : (C.v2['question-bank']?.topics || []).filter((t, _, L) => !L.some(x => x.id === theme) || t.id === theme).flatMap(t => t.task3.map(fr => ({ fr, en: askEn(fr) || `The topic is: ${t.en.toLowerCase()}. Tap a word to see its meaning.` })));
  let t = pick(bank), p = null, recId = '';
  const intro = () => {
    render(`Speaking ${n}`, `<section class="lead"><h2>${SPK[n][0]}</h2><p>${SPK[n][1]}. Your answer is recorded and stays on this device.</p></section>
      ${host(`<p class="spq tapfr" lang="fr">${esc(t.fr)}</p>`, { who: examiner(), tint: 'teal' })}<section class="learncard"><details class="small"><summary>What does it mean?</summary><p>${esc(t.en)}</p></details><div class="row hearrow"><button id="hear">🔊 Hear it</button></div>${speedHtml()}</section>
      <div class="navrow">${bank.length > 1 ? '<button id="ot">Another one</button>' : ''}<button class="primary grow" id="go">Start the clock</button></div>`, HUB);
    $('#hear').onclick = () => { stop(); speak(t.fr, { rate: .9 }); }; if ($('#ot')) $('#ot').onclick = () => { stop(); let x; do x = pick(bank); while (x === t); t = x; intro(); };
    const at = location.hash;
    $('#go').onclick = async e => { e.currentTarget.disabled = true; stop(); unlock(); await openMic(); if (location.hash !== at) { closeMic(); return; } exam(true); recId = ''; p = { ph: 0, phEnd: Date.now() + phases[0].secs * 1000 };
      speakRun({ title: `Speaking ${n}`, phases, tasks: [t], kind: 'ask', english: true, more: n === 1, foot: '<p class="center small"><button class="ghost small" id="quit">Stop, do not save</button></p>', pos: () => p, move: x => { p = x; }, saved: (_, id) => { recId = id; }, done: after }); };
  };
  const after = () => {
    exam(false); bump('speaking'); bump('timed'); dayRec(); save();
    render(`Speaking ${n}`, `<section class="lead"><h2>Listen to yourself</h2><p>Listen once. Then check which words were clear.</p></section><section class="card"><p class="tapfr" lang="fr">${esc(t.fr)}</p><div data-rec="${esc(recId)}"></div>${speedHtml({ voice: false })}</section>
      <section class="card"><b>Check it yourself</b>${checks(SPEAK_CHECK[n - 1])}</section>${answerHtml(n === 3 ? t.fr : n === 2 ? `role ${ROLE.findIndex(r => r[0] === t.fr) + 1}` : 'm1 s1', AFTER)}<div class="navrow"><button id="again">Try again</button><a class="btn primary grow" href="#/mock">Finish</a></div>`, HUB);
    fillRecordings([phases[phases.length - 1].secs]); wireAnswers(); $('#again').onclick = intro;
  };
  onLeave(stop); intro();
}
