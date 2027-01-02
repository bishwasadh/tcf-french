// The sounds of the detective game (js/detective.js), made by the phone itself, no files: a low note under the night, a deep hit, a pin in the wall, a pen, the clock, a siren far away.
// Off with the switch for sounds in Profile. hold(true) stops everything in the middle, hold(false) goes on at the same place.
import { state } from './store.js';
import { keepAwake } from './ding.js';
keepAwake(() => (held ? null : ctx));
let ctx = null, out = null, low = null, bed = null, held = false;
const on = () => state.settings.dings !== false;
function wake() { if (!on()) return false; try { if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createGain(); out.gain.value = .8; out.connect(ctx.destination); } if (!held && ctx.state !== 'running') ctx.resume(); return true; } catch { return false; } }
function tone(f, len, vol, { type = 'sine', to = f, at = 0 } = {}) {
  const t = ctx.currentTime + at + .01, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + Math.min(len, .25)); o.connect(g); g.connect(out);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0006, t + len); o.start(t); o.stop(t + len + .02);
}
let grain = null;
function hiss(len, vol, f, at = 0) {
  if (!grain) { grain = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = grain.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = ctx.currentTime + at + .01, s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = grain; s.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = .8; s.connect(b); b.connect(g); g.connect(out);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + len * .3); g.gain.linearRampToValueAtTime(0, t + len); s.start(t, Math.random() * .5); s.stop(t + len + .02);
}
const N = {
  boom() { tone(120, 1.3, .55, { to: 42 }); hiss(.25, .12, 300); }, pin() { tone(190, .16, .3, { to: 80 }); hiss(.05, .12, 2200); }, pen() { hiss(.13, .16, 3200); hiss(.13, .16, 2700, .16); },
  tick() { tone(1700, .05, .06); }, tap() { tone(900, .06, .08, { to: 600 }); }, slide() { hiss(.35, .08, 900); }, turn() { hiss(.9, .16, 1100); tone(75, 1, .16, { type: 'triangle', to: 95 }); }, paper() { hiss(.4, .1, 4200); },
  deal() { hiss(.17, .11, 1900); }, snap() { hiss(.04, .16, 3000); tone(240, .07, .12, { to: 130 }); },
  siren() { for (let i = 0; i < 3; i++) { tone(560, .8, .035, { type: 'triangle', to: 760, at: i * 1.2 }); tone(760, .8, .03, { type: 'triangle', to: 560, at: i * 1.2 + .6 }); } },
};
export const noise = n => { if (wake()) try { N[n](); } catch { } };
// The low note. quiet = somebody speaks.
export function under(play, notes = [55, 82.4, 110, 130.8]) {
  try { if (bed) { const b = bed; bed = null; low.gain.linearRampToValueAtTime(0, ctx.currentTime + .5); b.forEach(o => o.stop(ctx.currentTime + .6)); } } catch { }
  if (!play || !wake()) return; try { low = ctx.createGain(); low.gain.value = 0; low.gain.linearRampToValueAtTime(.03, ctx.currentTime + 1.5); low.connect(out); bed = notes.map((f, i) => { const o = ctx.createOscillator(); o.frequency.value = f; o.detune.value = i * 3 - 4; o.connect(low); o.start(); return o; }); } catch { }
}
export function quiet(yes) { try { if (bed) low.gain.setTargetAtTime(yes ? .01 : .03, ctx.currentTime, .15); } catch { } }
export function hold(yes) { held = yes; try { if (ctx) yes ? ctx.suspend() : ctx.resume(); } catch { } }
