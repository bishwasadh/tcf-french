// A lesson that was left halfway goes on where it stopped, also when the phone closed the app. For grammar lessons ("gr-g06"), word sets ("set-co01-1") and the lessons that use carry();
// the beginner lessons have their own (PLACE in zero.js). Kept on this device only, the newest few. What counts as done is not touched here.
import { $, render } from './ui.js';

const KEY = 'tcf-french-halfway', MOST = 14;
const read = () => { try { const o = JSON.parse(localStorage.getItem(KEY)); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch { return {}; } };
const write = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch { } };
// From the third page on; before that it simply starts. d = { i: the step, of: how many steps, and what the page needs to build itself again }
export const halfway = id => { const p = read()[id]; return p && p.i > 1 && p.i < p.of ? p : null; };
export function keepHalfway(id, d) {
  const o = read(); delete o[id]; const L = Object.entries(o).sort((a, b) => (b[1]?.at || 0) - (a[1]?.at || 0)).slice(0, MOST - 1);
  write({ ...Object.fromEntries(L), [id]: { ...d, at: Date.now() } });
}
export function dropHalfway(id) { const o = read(); if (id in o) { delete o[id]; write(o); } }
export const halfText = p => `You stopped at step ${p.i + 1} of ${p.of}`;
export function askHalfway(title, pic, p, opt, on, again) {
  render(title, `${pic}<section class="unithead"><h2>${halfText(p)}</h2><div class="meter"><i style="width:${(p.i / p.of * 100).toFixed(1)}%"></i></div></section>
    <button class="primary wide startbtn" id="nx">Carry on</button><button class="wide btn2" id="again">Start again</button>`, opt);
  $('#nx').onclick = on; $('#again').onclick = again;
}
// The same for the lessons that go through a list of steps (i) and count their own answers: get() = what to remember besides the step, set(p) = puts it back,
// again() = opens the lesson from the start. keep(i) at every step, end() at the result, start() instead of the first draw().
export function carry(id, of, title, pic, opt, { get, set, draw, again }) {
  const p = halfway(id);
  return {
    keep: i => (i ? keepHalfway(id, { ...get(), i, of }) : dropHalfway(id)), end: () => dropHalfway(id),
    start: () => (p && p.of === of ? askHalfway(title, `<div class="wpic">${pic}</div>`, p, opt, () => { set(p); draw(); }, () => { dropHalfway(id); again(); }) : draw()),
  };
}
