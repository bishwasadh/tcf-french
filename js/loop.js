// "Keep saying it": the sound of this screen again and again, with a pause for the learner to repeat it (owner on the phone, 2026-12-24: "Keep saying it. Don't stop.").
// The button stands beside Listen and Slower. It ends with a tap on it, a tap elsewhere on the page, the next screen, or after 20 times.
import { isSounding, inRow, lastHeard, stop } from './speech.js';
import { onLeave } from './ui.js';
import { icon } from './icons.js';

const face = (i, t) => `${icon(i)}<span>${t}</span>`, wait = ms => new Promise(r => setTimeout(r, ms));
export const loopBtn = () => `<button id="loop" aria-pressed="false" aria-label="Keep saying it">${face('loop', 'Keep saying')}</button>`;
const TIMES = 20; let now = null;      // the button that is on
// The time to repeat: a little longer than the sound itself.
export const gapFor = ms => Math.round(Math.min(7000, Math.max(1300, ms * 1.15 + 500)));

function end(b = now) { if (!b) return; if (now === b) now = null; b.setAttribute('aria-pressed', 'false'); b.classList.remove('gap'); b.innerHTML = face('loop', 'Keep saying'); }
async function run(b) {
  now = b; b.setAttribute('aria-pressed', 'true'); const on = () => now === b && b.isConnected, busy = () => isSounding() || inRow();
  onLeave(() => { if (now === b) { end(b); stop(); } });
  for (let n = 0; n < TIMES && on(); n++) {
    b.classList.remove('gap'); b.innerHTML = face('stop', 'Listen'); const slider = document.querySelector('[data-pace]'), again = n && lastHeard(slider), t0 = performance.now();
    if (!n && busy()) stop();      // begin again inside the tap: on an iPhone only a sound that a tap has started may come back by itself
    if (!busy()) { if (again) again(); else b.parentNode.querySelector('#hear')?.click(); await wait(60); }
    while (on() && busy()) await wait(60);
    const ms = performance.now() - t0; if (!on() || (n && ms < 150)) break;      // the second time silent: this device has no voice
    const gap = gapFor(ms); b.style.setProperty('--ms', gap + 'ms'); b.innerHTML = face('stop', 'Your turn'); b.classList.add('gap'); await wait(gap);
  }
  end(b);
}
document.addEventListener('click', e => {
  const b = e.target.closest?.('#loop');
  if (b) { if (now === b) { end(b); stop(); } else { end(); run(b); } return; }
  if (now && e.isTrusted && !e.target.closest('.hearrow,.speed')) end();      // Slower, the woman, the man and the speed go on with the new sound
}, true);
