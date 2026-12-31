// What the finger holds: the panel with a word's meaning can be pulled down, a turned word card can be thrown to the right (Good) or to the left (Again),
// and a light tap you can feel on an iPhone. The buttons do the same as before; nothing here is the only way.
// Rules (after the skills "apple-design" and "mobile-native" by Emil Kowalski, MIT): the thing stays under the finger, a quick flick is enough,
// a flick back takes it back, and where there is nothing more it gives way softly.
import { calm, throwCard } from './motion.js';
import { state } from './store.js';

const START = 10;                                                           // so many px before it counts as a pull and not as a tap
const soft = (over, size) => over * size * .55 / (size + .55 * Math.abs(over));
const glide = v => v * .2;                                                  // px/s at the end -> how far it would still slide
const still = el => { const m = new DOMMatrix(getComputedStyle(el).transform); return [m.m41, m.m42]; };
let eat = 0;                                                                // a pull that began on a button is not a tap on it
document.addEventListener('click', e => { if (performance.now() < eat) { eat = 0; e.preventDefault(); e.stopPropagation(); } }, true);

// Follows one finger. along = 'x' or 'y'. move(d) while it is held, end(d, speed) when it lets go, end(d, 0, true) when the phone takes the finger away.
function hold(e, el, along, { begin, move, end }) {
  const at = v => (along === 'x' ? v.clientX : v.clientY), across = v => (along === 'x' ? v.clientY : v.clientX), a = at(e), b = across(e), id = e.pointerId, P = []; let on = false, from = 0;
  const go = v => { if (v.pointerId !== id) return; const d = at(v) - a;
    if (!on) { const o = Math.abs(across(v) - b); if (Math.max(Math.abs(d), o) < START) return; if (o > Math.abs(d)) return off(); on = true; from = Math.sign(d) * START; try { el.setPointerCapture(id); } catch { } begin?.(); }
    P.push([v.timeStamp, d]); while (P.length > 2 && v.timeStamp - P[0][0] > 90) P.shift(); move(d - from); };
  const up = v => { if (v.pointerId !== id) return; off(); if (!on) return; const d = at(v) - a, p = P[0], ms = v.timeStamp - (p?.[0] ?? v.timeStamp), lost = v.type === 'pointercancel';
    eat = 0; end(d - from, ms > 8 ? (d - p[1]) / ms * 1000 : 0, lost); if (!lost) eat = performance.now() + 130; };
  // The page has no part in a pull. Without this Chrome still thinks of a scroll and swallows the next tap.
  const mine = v => { if (on && v.cancelable) v.preventDefault(); }; el.addEventListener('touchmove', mine, { passive: false });
  const off = () => { el.removeEventListener('touchmove', mine); removeEventListener('pointermove', go); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
  addEventListener('pointermove', go); addEventListener('pointerup', up); addEventListener('pointercancel', up);
}
let busy = false;
document.addEventListener('pointerdown', e => {
  if (!e.isPrimary || e.button || busy || !e.target.closest) return;
  const sheet = e.target.closest('.sheet'); if (sheet) { if (!e.target.closest('input,textarea,select,.speed')) pullSheet(e, sheet); return; }
  const deck = e.target.closest('#view .flash .deck'); if (deck && document.querySelector('#view .rate [data-rate="3"]')) throwable(e, deck);
}, { passive: true });

// ---------- The panel from below ----------
function pullSheet(e, el) {
  let y = 0; const put = v => { y = v; el.style.transform = `translate(-50%,${v.toFixed(1)}px)`; };
  hold(e, el, 'y', {
    begin() { busy = true; el.style.animation = 'none'; },
    move: d => put(d > 0 ? d : soft(d, 120)),
    end(d, v, lost) { busy = false;
      if (!lost && v > -50 && y + glide(v) > el.offsetHeight * .4) { el.dataset.y = y; el.dataset.v = v; return el.querySelector('[data-x]')?.click(); }
      el.style.transform = ''; if (!calm()) el.animate?.([{ transform: `translate(-50%,${y}px)` }, { transform: 'translate(-50%,0)' }], { duration: 300, easing: 'cubic-bezier(.32,.72,0,1)' });
    },
  });
}

// ---------- A word card that is open ----------
function throwable(e, deck) {
  const face = deck.querySelector('.face'); if (!face) return; const [x0] = still(face); let x = x0, say = null; const W = Math.max(200, deck.offsetWidth);
  const put = v => { x = v; face.style.transform = `translateX(${v.toFixed(1)}px) rotate(${(v / W * 9).toFixed(2)}deg)`; const k = Math.min(1, Math.abs(v) / (W * .32)); say.textContent = v > 0 ? 'Good' : 'Again'; say.className = 'throw ' + (v > 0 ? 'yes' : 'no'); say.style.opacity = k.toFixed(2); };
  hold(e, deck, 'x', {
    begin() { busy = true; face.getAnimations?.().forEach(a => a.cancel()); say = document.createElement('b'); say.setAttribute('aria-hidden', 'true'); deck.append(say); },
    move: d => put(x0 + d),
    end(d, v, lost) { busy = false; say.remove(); face.style.transform = '';
      const to = x + glide(v), go = !lost && Math.abs(to) > W * .4 && Math.sign(to) === Math.sign(x) && v * x > -50 * Math.abs(x), b = go && document.querySelector(`#view .rate [data-rate="${x > 0 ? 3 : 1}"]`);
      if (b) { throwCard({ x, turn: x / W * 9, v }); b.click(); throwCard(null); return; }
      if (!calm()) face.animate?.([{ transform: `translateX(${x}px) rotate(${x / W * 9}deg)` }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.32,.72,0,1)' });
    },
  });
}

// ---------- A light tap on an iPhone (works on the owner's iPhone since 5.108.0; off until it is switched on in Settings) ----------
// iPhones don't let web pages vibrate, but a real switch gives a small tap when a finger flips it. So an answer gets an unseen switch on top: the finger
// flips it, and the answer is pressed. After "haptics" by howdoiusekeyboard (MIT). Only right under the finger, so it can't tell right from wrong.
export const canBuzz = () => typeof navigator.vibrate !== 'function' && 'switch' in HTMLInputElement.prototype && navigator.maxTouchPoints > 0;
const WHERE = '#view .choice,#view .primary,.fbar .primary,#buzzTry'; let watch = null;
function cover(b) {
  if (b.tagName !== 'BUTTON' || b.querySelector('.buzz')) return; const s = document.createElement('input'); s.type = 'checkbox'; s.setAttribute('switch', ''); s.className = 'buzz'; s.tabIndex = -1; s.setAttribute('aria-hidden', 'true');
  s.addEventListener('click', e => { e.stopPropagation(); if (!b.disabled) b.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: e.clientX, clientY: e.clientY })); });
  if (getComputedStyle(b).position === 'static') b.style.position = 'relative'; b.append(s);
}
export function setBuzz() {
  watch?.disconnect(); watch = null; const on = state.settings.buzz === true && canBuzz(); if (!on) return document.querySelectorAll('.buzz').forEach(s => s.remove());
  const all = () => document.querySelectorAll(WHERE).forEach(cover); all(); watch = new MutationObserver(all); watch.observe(document.body, { childList: true, subtree: true });
}
