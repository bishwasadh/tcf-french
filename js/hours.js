// Study time: counts the seconds you really use the app and shows how far that is on the way to level 7 (B2).
// Counted: the app is on the screen and you touched it, typed, scrolled or heard a voice in the last two minutes; and every second of a lesson for the ears, also when the phone is locked. Saved per day in state.days[day].counts.sec.
import { state, today, addDays, addSeconds } from './store.js';
import { C } from './content.js';
const STEP = 10, IDLE = 120000;
export const GOAL = [500, 600];                       // guided hours to B2 from zero, the usual figure of language schools
let last = Date.now(), open = 0;
const flush = () => { const n = Math.round(open); if (n > 0) addSeconds(n); open = 0; };
export function startClock() {
  for (const e of ['pointerdown', 'keydown', 'scroll', 'touchstart', 'input']) addEventListener(e, () => { last = Date.now(); }, { passive: true, capture: true });
  addEventListener('voice-on', () => { last = Date.now(); });      // the Feed without hands, a story, a long recording: nobody touches the phone
  setInterval(() => {
    if (document.visibilityState !== 'visible' || Date.now() - last > IDLE) return;
    if ((open += STEP) >= 30) flush();                // every half minute on this device; it goes to the other devices with the next real save
  }, STEP * 1000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });
}
// A player that goes on when the phone is locked (track.js). A locked phone stops the clock above, so there the seconds that were really played count.
export function countPlayer(p) {
  let at = null, then = 0;
  const step = () => {
    const t = p.currentTime, now = Date.now(), s = at === null ? 0 : Math.min((t - at) / (p.playbackRate || 1), (now - then) / 1000); at = t; then = now;      // a jump in the lesson is not time
    if (!(s > 0)) return; if (document.visibilityState === 'visible') last = now; else if ((open += s) >= 30) flush();
  };
  p.addEventListener('timeupdate', step); for (const e of ['playing', 'seeking', 'emptied']) p.addEventListener(e, () => { at = null; }); p.addEventListener('playing', step); for (const e of ['pause', 'ended']) p.addEventListener(e, () => { step(); at = null; if (document.visibilityState !== 'visible') flush(); });
}
const sec = d => state.days[d]?.counts?.sec || 0;
export function studyTime() {
  const days = Object.keys(state.days).filter(sec).sort(); const all = days.reduce((a, d) => a + sec(d), 0);
  const week = [...Array(7)].reduce((a, _, k) => a + sec(addDays(today(), -k)), 0);
  const span = days.length ? Math.round((new Date(today() + 'T12:00') - new Date(days[0] + 'T12:00')) / 864e5) + 1 : 0;   // days since the counting began
  return { all, week, span, perWeek: span >= 14 ? all / span * 7 : null };
}
export const hm = s => { const m = Math.round(s / 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`; };
const dayLine = (d, m, ago) => `<b>${ago === 0 ? 'Today' : ago === 1 ? 'Yesterday' : new Date(d + 'T12:00').toLocaleDateString('en-CA', ago < 7 ? { weekday: 'long' } : { weekday: 'long', day: 'numeric', month: 'short' })}:</b> ${m ? hm(m * 60) : ago ? 'no practice' : 'nothing yet'}`;
// Tap a bar, or move the finger over them: the line above says which day it was and how long.
export function wireHours(box) {
  const B = box?.querySelector('.cols'), say = box?.querySelector('.colsay'); if (!B) return; const M = B.dataset.m.split(',').map(Number), S = [...B.querySelectorAll(':scope>span')]; let on = 13;
  const show = k => { if (k === on || !(k >= 0 && k < 14)) return; S[on].classList.remove('sel'); S[on = k].classList.add('sel'); say.innerHTML = dayLine(addDays(today(), k - 13), M[k], 13 - k); };
  const at = e => { const r = B.getBoundingClientRect(); if (r.width) show(Math.max(0, Math.min(13, Math.floor((e.clientX - r.x) / r.width * 14)))); };
  B.addEventListener('pointerdown', at); B.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons) at(e); });
}
// The minutes of the last 14 days as columns, today on the right. The line is the average of the days with work.
function columns() {
  const D = [...Array(14)].map((_, k) => addDays(today(), k - 13)), M = D.map(d => Math.round(sec(d) / 60)), on = M.filter(Boolean), top = Math.max(20, ...M), avg = on.length > 1 ? on.reduce((a, b) => a + b, 0) / on.length : 0;
  const name = d => new Date(d + 'T12:00').toLocaleDateString('en-CA', { weekday: 'narrow' });
  return `<p class="colsay" aria-live="polite">${dayLine(D[13], M[13], 0)}</p><div class="cols" role="img" aria-label="Minutes in the last 14 days: ${M.join(', ')}" data-m="${M.join()}">${avg ? `<em style="bottom:${(avg / top * 100).toFixed(1)}%"><span>${Math.round(avg)} min</span></em>` : ''}${D.map((d, k) => `<span class="${k === 13 ? 'now' : ''}"><i style="height:${M[k] ? Math.max(4, M[k] / top * 100).toFixed(1) : 0}%"></i></span>`).join('')}</div>
    <div class="cdays" aria-hidden="true">${D.map((d, k) => `<span class="${k === 13 ? 'now' : ''}">${name(d)}</span>`).join('')}</div>`;
}
export function hoursCard() {
  const t = studyTime(), h = t.all / 3600, left = Math.max(0, GOAL[0] - h);
  const months = t.perWeek ? Math.ceil(left / (t.perWeek / 3600) / 4.35) : null;
  return `<section class="group hours"><h3>Your study time</h3>
    <p class="two"><span><b class="n">${hm(t.week)}</b>in the last 7 days</span><span><b class="n">${hm(t.all)}</b>since you started</span></p>${columns()}
    <details class="small"><summary>How far is that?</summary>
    <div class="bar" role="img" aria-label="${Math.floor(h)} of about ${GOAL[0]} hours"><i style="width:${Math.min(100, h / GOAL[0] * 100).toFixed(1)}%"></i></div>
    <p>Schools usually count ${GOAL[0]} to ${GOAL[1]} hours from zero to level B2, about NCLC 7. ${left ? `${months && months <= 120 ? `At your speed so far (${hm(t.perWeek)} a week), ${GOAL[0]} hours take about ${months} more month${months > 1 ? 's' : ''}.` : months ? 'A little more time each week brings it much closer.' : 'After two weeks this also shows how long it takes at your speed.'}` : 'You are there. Now the mock tests tell you more than the hours.'}</p>
    <p class="muted">Only time in this app is counted, and only since version 5.17. Classes, films and talking to people count too: add them in your head.</p></details></section>`;
}
// The four parts of the exam, as rings: how much of each you practised in the last seven days. It is work done, not a mark. Under listening and reading: how many answers were right.
const PARTS = [['listening', 'Listening', 30, '#/ladder'], ['reading', 'Reading', 20, '#/reads'], ['writing', 'Writing', 3, '#/writing'], ['speaking', 'Speaking', 20, '#/speaking']], HEAR = ['answer', 'pairs', 'dictation'];
export function weekOf(k) {
  const D = [...Array(7)].map((_, i) => addDays(today(), -i)); let n = D.reduce((a, d) => a + (state.days[d]?.counts?.[k] || 0), 0), of = 0, right = 0;
  if (k === 'listening') for (const r of Object.values(state.rounds)) if (HEAR.includes(r.k) && D.includes(r.date)) { n += r.of; of += r.of; right += r.r; }
  if (k === 'listening' || k === 'reading') for (const id in state.done) { const x = state.done[id]; if (C.byId[id]?.skill === k && D.includes(x.date)) { of++; right += x.ok ? 1 : 0; } }
  return { n, right: of >= 5 ? Math.round(right / of * 100) : null };
}
export const fourRings = () => `<section class="group"><h3>The four parts of the exam</h3><div class="four">${PARTS.map(([k, name, full, href]) => { const { n, right } = weekOf(k), p = Math.min(100, Math.round(n / full * 100));
  return `<a href="${href}" aria-label="${name}: ${n} of ${full} this week${right === null ? '' : `, ${right}% right`}. Practise"><span class="fr" style="--c:var(--c-${k})"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="27"/>${p ? `<circle class="arc" cx="32" cy="32" r="27" pathLength="100" data-to="${100 - p}" stroke-dashoffset="${100 - p}"/>` : ''}</svg><b>${p}%</b></span><span>${name}</span><small>${n} of ${full}</small>${right === null ? '' : `<small>${right}% right</small>`}</a>`; }).join('')}</div>
  <p class="small muted">Your practice in the last 7 days. A full ring is a strong week, not an exam score. Tap one to practise it.</p></section>`;
