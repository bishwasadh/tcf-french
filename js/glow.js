// The light of a voice. Two kinds:
//   1. Somebody speaks French: a warm light behind the card or the listen button follows the voice. (People in pictures have theirs in js/people.js, the Game in js/detective.js.)
//      The clip is not measured: on iPhones that would send the voice another way, which the silent switch turns off. The list of mouths says when it is loud and when it is quiet.
//   2. You speak: rings round the record button and light at the edges of the screen follow your real voice, and a line says "I hear you". This is not a mark for your French.
// Real-exam mode and phones set to "Reduce Motion" get no light; the line stays, also without movement.
import { sound, loud, loadMouths } from './people.js';
const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches, exam = () => document.body.dataset.mode === 'exam';
const HOSTS = '.flash .deck,.hearrow,.cbig,.dask,.dcard .dmid';
let on = false;
globalThis.addEventListener?.('voice-on', () => {
  if (on || exam() || still()) return; const L = [...document.querySelectorAll(HOSTS)].filter(h => { const r = h.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight; }).map(h => { const s = document.createElement('span'); s.className = 'vlight'; s.setAttribute('aria-hidden', 'true'); h.prepend(s); return s; }); if (!L.length) return;
  on = true; loadMouths(); let v = 0, last = performance.now();
  const step = t => { const dt = Math.min(100, t - last), s = document.body.classList.contains('sounding') ? sound(t) : null; last = t; v += ((s ? .3 + .7 * loud(s.c) : 0) - v) * Math.min(1, dt / (s ? 75 : 160));
    if ((!s && v < .02 && !document.body.classList.contains('sounding')) || !L.some(x => x.isConnected)) { L.forEach(x => x.remove()); on = false; if (document.body.classList.contains('sounding')) dispatchEvent(new Event('voice-on')); return; }
    for (const x of L) { x.style.opacity = (v * .85).toFixed(3); x.style.transform = `scale(${(.95 + .07 * v).toFixed(3)})`; } requestAnimationFrame(step); };
  requestAnimationFrame(step);
});

// The microphone. Gives back a function that switches the light off.
export function micLight(stream) {
  if (exam()) return () => { }; let ctx = null, an = null, buf = null, over = false, v = 0, floor = .02, real = false, heardAt = -1e9, ever = false, said = '', line = null, ring = null; const t0 = performance.now(), calm = still(), edge = calm ? null : document.createElement('div');
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); an = ctx.createAnalyser(); an.fftSize = 1024; buf = new Float32Array(an.fftSize); ctx.createMediaStreamSource(stream).connect(an); if (ctx.state !== 'running') ctx.resume()?.catch?.(() => { }); } catch { an = null; }
  if (edge) { edge.className = 'miclight'; edge.setAttribute('aria-hidden', 'true'); document.body.append(edge); }
  const place = () => { const b = document.querySelector('.recbtn.live, button.live'); if (!b) return; const dot = b.querySelector('.dot'); line?.remove(); line = document.createElement('span'); line.className = 'micsay'; line.setAttribute('role', 'status'); said = ''; (b.closest('.sayit') || b).after(line); if (dot && !calm) { ring = document.createElement('i'); ring.className = 'micring'; dot.append(ring); } };
  const step = t => {
    if (over) return; if (!line?.isConnected) place(); let rms = 0; if (an && ctx.state === 'running') { an.getFloatTimeDomainData(buf); for (const x of buf) rms += x * x; rms = Math.sqrt(rms / buf.length); if (rms > 0) real = true; }
    floor = rms && rms < floor ? rms : Math.min(.03, floor * 1.002); const now = rms ? Math.min(1, Math.max(0, (rms - floor * 1.8 - .004) / .11)) ** .6 : 0; v += (now - v) * (now > v ? .45 : .14); if (v > .22) { heardAt = t; ever = true; }
    const w = !real ? 'Speak now' : t - heardAt < 1500 ? 'I hear you' : ever ? 'Take your time' : t - t0 > 5000 ? 'I can’t hear you yet. Come closer to the phone.' : 'Speak now'; if (line && w !== said) { line.textContent = said = w; line.classList.toggle('yes', w === 'I hear you'); }
    const a = real ? v : .22 + .12 * Math.sin((t - t0) / 420); if (edge) edge.style.opacity = a.toFixed(3); if (ring) ring.style.transform = `scale(${(1 + .3 * a).toFixed(3)})`; requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
  return () => { if (over) return; over = true; edge?.remove(); line?.remove(); ring?.remove(); try { ctx?.close()?.catch?.(() => { }); } catch { } };
}
