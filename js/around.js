// The quiet sound of a place (data/pic/sound/, made by tools/sounds/places.sh): a café, a bus, a street. Only while people talk in a scene or a talk with a real picture, far below the voice.
// Never in a test, never while the microphone listens, and not when it is switched off in Settings. A place without a sound here is quiet in real life too.
import { state } from './store.js';
import { keepAwake } from './ding.js';
const OF = {
  s02: 'street', s03: 'talk', s06: 'talk', s07: 'hall', s08: 'wind', s09: 'bus', s11: 'kitchen', s14: 'hall', s15: 'hall', s16: 'park',
  r02: 'hall', r04: 'park', r05: 'street', r08: 'talk', r10: 'talk', r12: 'hall', r13: 'street', r15: 'kitchen', r17: 'talk', r18: 'street', r20: 'metro', r22: 'park', r23: 'park', r24: 'park', r25: 'park', r27: 'talk', r28: 'sea', r29: 'talk',
};
const LOUD = .55, files = new Map();
keepAwake(() => ctx);
let ctx = null, now = null, last = 0, timer = 0;
export const placeSound = id => OF[id] || '';
// The sound begins at the first and ends at the last sample that is not silence: an mp3 has a short gap at both ends, and the loop would limp.
function edges(b) { const d = b.getChannelData(0); let i = 0, j = d.length - 1; while (i < j && Math.abs(d[i]) < 1e-4) i++; while (j > i && Math.abs(d[j]) < 1e-4) j--; return [i / b.sampleRate, (j + 1) / b.sampleRate]; }
const load = n => { if (!files.has(n)) { const p = fetch(`data/pic/sound/${n}.mp3`).then(r => (r.ok ? r.arrayBuffer() : Promise.reject())).then(a => new Promise((ok, no) => ctx.decodeAudioData(a, ok, no))); files.set(n, p); p.catch(() => files.delete(n)); } return files.get(n); };
function end(len) {
  const x = now; now = null; clearInterval(timer); if (!x) return; const t = ctx.currentTime;
  try { x.gain.gain.cancelScheduledValues(t); x.gain.gain.setTargetAtTime(0, t, len / 4); x.src?.stop(t + len); } catch { }
}
// Called again and again while somebody speaks in the picture of this place (js/people.js). Half a second after the last call the sound fades away.
export function around(id) {
  const n = OF[id]; if (!n || state.settings.around === false) return end(.3);
  last = Date.now(); if (now?.n === n) return; end(.6);
  try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== 'running') ctx.resume()?.catch?.(() => { }); } catch { return; }
  const me = now = { n, gain: ctx.createGain(), src: null }; me.gain.gain.value = 0; me.gain.connect(ctx.destination);
  timer = setInterval(() => { if (Date.now() - last > 700) end(1.2); }, 200);
  load(n).then(b => {
    if (now !== me) return; const s = me.src = ctx.createBufferSource(), [a, z] = edges(b); s.buffer = b; s.loop = true; s.loopStart = a; s.loopEnd = z; s.connect(me.gain); s.start(0, a + Math.random() * (z - a) * .8);
    me.gain.gain.setTargetAtTime(LOUD, ctx.currentTime, .35); (window.__around ||= []).push(n);
  }).catch(() => { });
}
// Every tap ends the sound at once (the microphone may be next); it comes back when the voice goes on. A phone lets a page make sound only from a tap: the player of the place is made ready in the tap that starts the talk.
addEventListener('click', () => { end(.3); if (ctx && ctx.state !== 'running') ctx.resume()?.catch?.(() => { }); else if (!ctx && document.querySelector('canvas[data-live]')) try { ctx = new (window.AudioContext || window.webkitAudioContext)(); ctx.resume()?.catch?.(() => { }); } catch { } }, true);
