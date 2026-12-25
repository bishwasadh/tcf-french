// Study time: counts the seconds you really use the app and shows how far that is on the way to level 7 (B2).
// Counted: the app is on the screen and you touched it, typed or scrolled in the last two minutes. Saved per day in state.days[day].counts.sec.
import { state, today, addDays, addSeconds } from './store.js';
const STEP = 10, IDLE = 120000;
export const GOAL = [500, 600];                       // guided hours to B2 from zero, the usual figure of language schools
let last = Date.now(), open = 0;
const flush = () => { if (open) addSeconds(open); open = 0; };
export function startClock() {
  for (const e of ['pointerdown', 'keydown', 'scroll', 'touchstart', 'input']) addEventListener(e, () => { last = Date.now(); }, { passive: true, capture: true });
  setInterval(() => {
    if (document.visibilityState !== 'visible' || Date.now() - last > IDLE) return;
    if ((open += STEP) >= 30) flush();                // every half minute on this device; it goes to the other devices with the next real save
  }, STEP * 1000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });
}
const sec = d => state.days[d]?.counts?.sec || 0;
export function studyTime() {
  const days = Object.keys(state.days).filter(sec).sort(); const all = days.reduce((a, d) => a + sec(d), 0);
  const week = [...Array(7)].reduce((a, _, k) => a + sec(addDays(today(), -k)), 0);
  const span = days.length ? Math.round((new Date(today() + 'T12:00') - new Date(days[0] + 'T12:00')) / 864e5) + 1 : 0;   // days since the counting began
  return { all, week, span, perWeek: span >= 14 ? all / span * 7 : null };
}
export const hm = s => { const m = Math.round(s / 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`; };
// The minutes of the last 14 days as columns, today on the right. The line is the average of the days with work.
function columns() {
  const D = [...Array(14)].map((_, k) => addDays(today(), k - 13)), M = D.map(d => Math.round(sec(d) / 60)), on = M.filter(Boolean), top = Math.max(20, ...M), avg = on.length > 1 ? on.reduce((a, b) => a + b, 0) / on.length : 0;
  const name = d => new Date(d + 'T12:00').toLocaleDateString('en-CA', { weekday: 'narrow' });
  return `<div class="cols" role="img" aria-label="Minutes in the last 14 days: ${M.join(', ')}">${avg ? `<em style="bottom:${(avg / top * 100).toFixed(1)}%"><span>${Math.round(avg)} min</span></em>` : ''}${D.map((d, k) => `<span class="${k === 13 ? 'now' : ''}"><i style="height:${M[k] ? Math.max(4, M[k] / top * 100).toFixed(1) : 0}%"></i></span>`).join('')}</div>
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
