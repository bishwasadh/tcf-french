// Movement between screens and between steps of a lesson. render() in ui.js calls this after it has put the new
// screen in place, so nothing waits for an animation: buttons work from the first moment and sound is not delayed.
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const EASE = 'cubic-bezier(.22,.9,.3,1)';
const go = (el, frames, ms = 320, delay = 0) => { if (el?.animate && !calm()) el.animate(frames, { duration: ms, easing: EASE, delay, fill: 'backwards' }); };
const slide = (x, y = 0) => [{ opacity: 0, transform: `translate(${x}px,${y}px)` }, { opacity: 1, transform: 'none' }];

let last = null;          // what was on the screen before: { hash, back, sig, bar }
// Two screens with the same address and the same signature are one screen being redrawn (an answer marked, a switch
// flipped). Those must stay still.
const signature = v => ['h2', '.zword', '.zletter', '.big', '.askline'].map(s => v.querySelector(s)?.textContent || '').join('|');
const barWidth = v => parseFloat(v.querySelector('.zbar i')?.style.width) || 0;

export function animateRender(v, { back }) {
  const now = { hash: location.hash || '#/today', back, sig: signature(v), bar: barWidth(v) }; const was = last; last = now;
  v.getAnimations?.().forEach(a => a.cancel());      // a quick second tap must not leave the new screen half moved
  if (!was || document.body.classList.contains('infeed')) { stops(v); return; }
  if (was.hash === now.hash) {
    const i = v.querySelector('.zbar i');
    if (i && was.bar !== now.bar) go(i, [{ width: was.bar + '%' }, { width: now.bar + '%' }], 520);
    if (was.sig === now.sig) return;
    [...v.children].filter(c => !c.matches('.zbar,.navrow')).forEach(c => go(c, slide(26), 300));
    return;
  }
  if (now.hash === was.back) go(v, slide(-34));           // going back
  else if (back) go(v, slide(34));                        // going deeper
  else go(v, slide(0, 10), 260);                          // from tab to tab
  stops(v);
}
// The line on Today fills up to the next stop.
function stops(v) {
  const s = v.querySelector('.stops'); if (!s?.animate || calm()) return;
  s.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 1300, delay: 100, easing: EASE, fill: 'backwards', pseudoElement: '::after' });
  go(s.querySelector('.train'), [{ transform: 'translateX(-320px)' }, { transform: 'none' }], 1400, 100);
  go(s.querySelector('.nx'), [{ transform: 'scale(.4)' }, { transform: 'scale(1.12)', offset: .7 }, { transform: 'none' }], 480, 1000);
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
