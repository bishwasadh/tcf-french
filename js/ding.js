// Two short sounds after an answer: a bright chime for right, a soft low one for wrong. Drawn by the phone itself, no files.
// Off in the mock tests (the real exam has none) and with the switch in Settings.
import { state } from './store.js';
let ctx = null, timer = 0;
// One note: f Hz, starts at t, lasts len seconds.
function note(f, t, len, type, vol) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f; o.connect(g); g.connect(ctx.destination);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.start(t); o.stop(t + len + .02);
}
// then = what comes after the sound, usually saying the word. It is dropped if the learner has already gone on.
export function ding(ok, then) {
  clearTimeout(timer); const on = state.settings.dings !== false;
  if (on) try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== 'running') ctx.resume();
    const t = ctx.currentTime + .01;
    if (ok) { note(784, t, .16, 'sine', .22); note(1175, t + .09, .34, 'sine', .22); } else { note(233, t, .2, 'triangle', .26); note(175, t + .13, .32, 'triangle', .26); }
    (window.__dings ||= []).push(ok); if (window.__dings.length > 50) window.__dings.shift();
  } catch { }
  if (then) timer = setTimeout(then, on ? (ok ? 420 : 520) : 0);
}
export const hush = () => clearTimeout(timer);
