// Movement between screens and between steps of a lesson. render() in ui.js calls this after it has put the new
// screen in place, so nothing waits for an animation: buttons work from the first moment and sound is not delayed.
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const EASE = 'cubic-bezier(.22,.9,.3,1)';
const go = (el, frames, ms = 320, delay = 0) => { if (el?.animate && !calm()) el.animate(frames, { duration: ms, easing: EASE, delay, fill: 'backwards' }); };
const slide = (x, y = 0) => [{ opacity: 0, transform: `translate(${x}px,${y}px)` }, { opacity: 1, transform: 'none' }];

let last = null;          // what was on the screen before: { hash, back, sig, bar }
// Two screens with the same address and the same signature are one screen being redrawn (an answer marked, a switch
// flipped). Those must stay still.
const signature = v => ['h2', '.say', '.zword', '.zletter', '.big', '.askline'].map(s => v.querySelector(s)?.textContent || '').join('|');
const barWidth = v => parseFloat(v.querySelector('.zbar i')?.style.width) || 0;

export function animateRender(v, { back }) {
  const now = { hash: location.hash || '#/today', back, sig: signature(v), bar: barWidth(v) }; const was = last; last = now;
  v.getAnimations?.().forEach(a => a.cancel());      // a quick second tap must not leave the new screen half moved
  if (!was || document.body.classList.contains('infeed')) { stops(v); return; }
  if (was.hash === now.hash) {
    const i = v.querySelector('.zbar i');
    if (i && was.bar !== now.bar) go(i, [{ width: was.bar + '%' }, { width: now.bar + '%' }], 520);
    if (was.sig === now.sig) return;
    if (v.querySelector('.bigicon') && !v.querySelector('.earbtns')) requestAnimationFrame(() => confetti(v));      // the icon is drawn a moment after the text
    [...v.children].filter(c => !c.matches('.zbar,.navrow,.examhead')).forEach(c => go(c, slide(26), 300));
    return;
  }
  if (now.hash === was.back) go(v, slide(-34));           // going back
  else if (back) go(v, slide(34));                        // going deeper
  else go(v, slide(0, 10), 260);                          // from tab to tab
  stops(v);
}
// Today and Practice come to life: the tiles pop up one after another, the word count counts up, the train drives in.
const POP = [{ opacity: 0, transform: 'translateY(26px) scale(.94)' }, { opacity: 1, transform: 'none' }];
function stops(v) {
  if (!['today', 'practice'].includes(document.body.dataset.page) || calm()) return;
  [...v.querySelectorAll('.rows:not(.list) > li')].slice(0, 8).forEach((li, i) => {
    go(li, POP, 460, 90 + i * 65);
    go(li.querySelector('.ico'), [{ transform: 'rotate(-16deg) scale(.7)' }, { transform: 'rotate(9deg) scale(1.1)', offset: .6 }, { transform: 'none' }], 620, 260 + i * 65);
    li.querySelectorAll('.talk span').forEach((b, k) => go(b, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1.05)', offset: .7 }, { opacity: 1, transform: 'none' }], 420, 520 + i * 65 + k * 480));
  });
  v.querySelectorAll('.stop').forEach(s => { const i = +s.style.getPropertyValue('--i'); go(s.querySelector('.dot'), [{ transform: 'scale(0)' }, { transform: 'scale(1.14)', offset: .7 }, { transform: 'none' }], 480, 80 + i * 90); go(s.querySelector('.lab'), [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], 360, 200 + i * 90); });
  const c = v.querySelector('.count'), n = Number(c?.textContent), t0 = performance.now();
  if (n) { const step = t => { const k = Math.min(1, Math.max(0, (t - t0 - 200) / 800)); c.textContent = Math.round(n * (1 - (1 - k) ** 3)); if (k < 1 && c.isConnected) requestAnimationFrame(step); }; requestAnimationFrame(step); }
}
// A handful of paper bits when something is finished.
function confetti(v) {
  const at = v.querySelector('.bigicon .i'); if (!at || calm() || !document.body.animate) return;
  const r = at.getBoundingClientRect(), box = document.createElement('div'); box.className = 'confetti'; box.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 28; i++) {
    const p = document.createElement('i'), a = Math.PI * (1.1 + .8 * Math.random()), d = 110 + Math.random() * 150; p.style.cssText = `left:${r.x + r.width / 2}px;top:${r.y + r.height / 2}px;background:${['#ff8f35', '#ffc93d', '#9c7bf0', '#69dba0', '#ff9fca'][i % 5]}`;
    box.append(p); const x = Math.cos(a) * d, y = Math.sin(a) * d;
    p.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${x}px,${y}px) rotate(200deg)`, opacity: 1, offset: .35, easing: 'ease-in' }, { transform: `translate(${x * 1.25}px,${y + 420}px) rotate(700deg)`, opacity: 0 }], { duration: 1500 + Math.random() * 700, delay: 250, easing: 'cubic-bezier(.1,.8,.3,1)', fill: 'both' });
  }
  document.body.append(box); setTimeout(() => box.remove(), 2700);
}
// The soft shape behind the open tab glides to the new tab.
export function moveTab() {
  const bar = document.querySelector('.tabs'), on = bar.querySelector('a.on'); let p = bar.querySelector('.pill');
  if (!p) { p = document.createElement('span'); p.className = 'pill'; bar.prepend(p); }
  if (!on || !on.offsetWidth) { if (!on) p.style.opacity = 0; return; }
  const first = !p.style.transform; if (first) p.style.transition = 'none';
  p.style.opacity = 1; p.style.transform = `translateX(${on.offsetLeft + on.offsetWidth / 2 - 28}px)`;
  if (first) { p.offsetWidth; p.style.transition = ''; }
}
addEventListener('resize', () => { if (document.querySelector('.tabs .pill')) moveTab(); });
