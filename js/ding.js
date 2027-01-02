// Two short sounds after an answer: a bright chime for right, a soft low one for wrong. Drawn by the phone itself, no files.
// Off in the mock tests (the real exam has none) and with the switch in Settings.
import { state } from './store.js';
// After the phone was locked or another app was open, an iPhone can say "running" while the sound sleeps (seen on iOS 27). The first tap after coming back puts it to sleep for real and wakes it.
let back = 0; document.addEventListener('visibilitychange', () => { if (!document.hidden) back++; });
export function keepAwake(get) { let done = 0; document.addEventListener('click', () => { if (done === back) return; done = back; const c = get(); if (c?.state === 'running') c.suspend().then(() => c.resume()).catch(() => { }); }, true); }
keepAwake(() => ctx);
let ctx = null, timer = 0, run = 0;                    // run = right answers in a row; the chime climbs a little with each
addEventListener('hashchange', () => { run = 0; });
// One note: f Hz, starts at t, lasts len seconds.
function note(f, t, len, type, vol) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f; o.connect(g); g.connect(ctx.destination);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.start(t); o.stop(t + len + .02);
}
// then = what comes after the sound, usually saying the word. It is dropped if the learner has already gone on.
export function ding(ok, then) {
  clearTimeout(timer); run = ok ? run + 1 : 0; document.dispatchEvent(new CustomEvent('answered', { detail: { ok, run } })); const up = 2 ** ([0, 0, 2, 4, 7, 9][Math.min(5, run)] / 12), on = state.settings.dings !== false;
  if (on) try { navigator.vibrate?.(ok ? 15 : [35, 45, 35]); } catch { }          // Android only: iPhones don't let web apps vibrate (for them: setBuzz in js/touch.js)
  if (on) try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== 'running') ctx.resume();
    const t = ctx.currentTime + .01;
    if (ok) { note(784 * up, t, .16, 'sine', .22); note(1175 * up, t + .09, .34, 'sine', .22); } else { note(233, t, .2, 'triangle', .26); note(175, t + .13, .32, 'triangle', .26); }
    (window.__dings ||= []).push(ok); if (window.__dings.length > 50) window.__dings.shift();
  } catch { }
  if (then) timer = setTimeout(then, on ? (ok ? 420 : 520) : 0);
}
export const hush = () => clearTimeout(timer);
// Four notes up, for a passed test.
export function fanfare() {
  if (state.settings.dings === false) return;
  try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== 'running') ctx.resume(); const t = ctx.currentTime + .05; [523, 659, 784, 1047].forEach((f, i) => note(f, t + i * .13, i === 3 ? .7 : .22, 'sine', .2)); } catch { }
}
