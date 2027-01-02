// A soft wave behind the listen button while a voice is heard. watch() listens to a player (not to the silent clip that wakes it up); wave() is for the phone's own voice.
// It shows that sound is playing. It does not measure the sound: on iPhones that would route the voice through another
// audio path, which the silent switch turns off.
import { voiceOn } from './awake.js';
const HOSTS = '.hearrow,.cbig,.dask,.dcard .dmid,.fcard';
const PATH = (a, n) => { let d = `M0 40`; const w = 800 / n; for (let i = 0; i < n * 2; i++) d += `q${w / 4} ${i % 2 ? a : -a} ${w / 2} 0`; return d; };      // repeats after half its width, so the loop has no seam
const SVG = `<svg viewBox="0 0 400 80" preserveAspectRatio="none" aria-hidden="true">${[[34, 6], [24, 8], [44, 4]].map(([a, n]) => `<path d="${PATH(a, n)}"/>`).join('')}</svg>`;
let off = 0;
export function wave(on) {
  clearTimeout(off); voiceOn(on);
  if (!on) { off = setTimeout(() => document.body.classList.remove('sounding'), 60); return; }
  document.querySelectorAll(HOSTS).forEach(h => { if (h.querySelector(':scope>.wave')) return; const r = h.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight - 40) return; const w = document.createElement('span'); w.className = 'wave'; w.innerHTML = SVG; h.append(w); w.offsetWidth; });
  document.body.classList.add('sounding'); dispatchEvent(new Event('voice-on'));      // js/glow.js: the light that follows the voice
}
export function watch(player) { player.addEventListener('playing', () => { if (!/^data:|^blob:/.test(player.src)) wave(true); }); for (const e of ['pause', 'ended', 'error', 'emptied']) player.addEventListener(e, () => wave(false)); return player; }
