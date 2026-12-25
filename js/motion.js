// Movement between screens and between steps of a lesson. render() in ui.js calls this after it has put the new
// screen in place, so nothing waits for an animation: buttons work from the first moment and sound is not delayed.
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const EASE = 'cubic-bezier(.22,.9,.3,1)';
const go = (el, frames, ms = 320, delay = 0) => { if (el?.animate && !calm()) el.animate(frames, { duration: ms, easing: EASE, delay, fill: 'backwards' }); };
const slide = (x, y = 0) => [{ opacity: 0, transform: `translate(${x}px,${y}px)` }, { opacity: 1, transform: 'none' }];

let leaving = null;       // set when a stop on the road was tapped: see diveInto()
let last = null;          // what was on the screen before: { hash, back, sig, bar }
// From one screen to another the browser itself slides the old picture out and the new one in (view transitions, iPhone 18 and
// newer). show() puts the new screen in place. Where the browser can't, animateRender() below slides the new screen only.
const TABS = ['#/today', '#/feed', '#/practice', '#/settings']; let turning = false;
export function turnPage(show) {
  const to = location.hash || '#/today', was = last;
  if (!document.startViewTransition || !was || was.hash === to || leaving || document.activeElement?.matches('input,textarea') || calm() || document.hidden || document.body.dataset.mode === 'exam') return show();
  const a = TABS.indexOf(was.hash), b = TABS.indexOf(to); document.documentElement.dataset.turn = a >= 0 && b >= 0 ? (b > a ? 'right' : 'left') : to === was.back || b >= 0 ? 'back' : 'deeper';
  const t = document.startViewTransition(() => { turning = true; try { show(); } finally { turning = false; } }); t.ready.catch(() => { }); t.finished.catch(() => { });
}
// Two screens with the same address and the same signature are one screen being redrawn (an answer marked, a switch
// flipped). Those must stay still.
const signature = v => ['h2', '.say', '.zword', '.zletter', '.big', '.askline'].map(s => v.querySelector(s)?.textContent || '').join('|');
const barWidth = v => parseFloat(v.querySelector('.zbar i')?.style.width) || 0;

export function animateRender(v, { back }) {
  const now = { hash: location.hash || '#/today', back, sig: signature(v), bar: barWidth(v) }; const was = last; last = now;
  const from = leaving; leaving = null; v.getAnimations?.().forEach(a => a.cancel());      // a quick second tap must not leave the new screen half moved
  if (!was || document.body.classList.contains('infeed')) { stops(v); return; }
  if (was.hash === now.hash) {
    const i = v.querySelector('.zbar i');
    if (i && was.bar !== now.bar) go(i, [{ width: was.bar + '%' }, { width: now.bar + '%' }], 520);
    if (was.sig === now.sig) return;
    if (v.querySelector('.bigicon') && !v.querySelector('.earbtns')) requestAnimationFrame(() => confetti(v));      // the icon is drawn a moment after the text
    arrive(v); return;
  }
  if (from && performance.now() - from.t < 1500) { dive(from); arrive(v, 260); return; }
  if (turning) { if (v.querySelector('.roadhome')) go(v.querySelector('.art'), [{ transform: 'scale(1.09)' }, { transform: 'none' }], 620); if (document.body.dataset.page === 'today' || document.documentElement.dataset.turn !== 'back') stops(v); return; }
  if (v.querySelector('.roadhome')) { go(v, [{ opacity: 0 }, { opacity: 1 }], 300); go(v.querySelector('.art'), [{ transform: 'scale(1.09)' }, { transform: 'none' }], 620); }
  else if (now.hash === was.back) go(v, slide(-34));           // going back
  else if (back) go(v, slide(34));                        // going deeper
  else go(v, slide(0, 10), 260);                          // from tab to tab
  stops(v);
}
// One step of a lesson comes in piece by piece: first what you read, then what you tap. All of it is there from the start.
function arrive(v, wait = 0) {
  const parts = [...v.children].filter(c => !c.matches('.zbar,.navrow,.examhead')).flatMap(c => (c.matches('.choices,.guess') ? [...c.children].flatMap(x => (x.matches('.bits') ? [...x.children] : [x])) : [c])).slice(0, 12);
  parts.forEach((c, i) => go(c, c.matches('.choice') ? [{ opacity: 0, transform: 'translateY(22px) scale(.96)' }, { opacity: 1, transform: 'none' }] : slide(22), 340, wait + i * 48));
  letters(v.querySelector('.zword'), wait + 60);
}
// A new French word rises letter by letter. The spans are taken away again, so the text stays plain text.
function letters(el, wait) {
  if (!el || el.children.length || calm() || el.textContent.length > 26) return; const text = el.textContent;
  el.innerHTML = ''; let i = 0, end = null;
  text.split(/(\s+)/).forEach(w => { if (!w.trim()) return el.append(w); const box = document.createElement('span'); box.style.whiteSpace = 'nowrap'; for (const c of w) { const s = document.createElement('span'); s.textContent = c; s.style.display = 'inline-block'; box.append(s); end = s.animate([{ opacity: 0, transform: 'translateY(.55em) rotate(7deg)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: wait + i++ * 28, easing: 'cubic-bezier(.2,1.3,.4,1)', fill: 'backwards' }); } el.append(box); });
  if (end) end.onfinish = () => { if (el.isConnected) el.textContent = text; };
}
// From the road into a lesson: the button you tapped grows until it fills the screen, then the lesson is there.
export function diveInto(el, r, color) { leaving = calm() ? null : { el, r, color, t: performance.now() }; }
function dive({ el, r, color }) {
  const box = document.createElement('div'); box.className = 'dive'; box.setAttribute('aria-hidden', 'true'); box.inert = true; const x = r.x + r.width / 2, y = r.y + r.height / 2;
  const o = document.createElement('i'); o.style.cssText = `left:${x - 50}px;top:${y - 50}px;background:${color}`; box.append(el, o); document.body.append(box);
  const big = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) / 50 + .1; el.style.transformOrigin = `${x}px ${y}px`; el.animate([{ transform: 'none' }, { transform: 'scale(1.35)' }], { duration: 300, easing: 'ease-in', fill: 'forwards' });
  o.animate([{ transform: `scale(${r.width / 100})` }, { transform: `scale(${big})` }], { duration: 300, easing: 'cubic-bezier(.6,0,.7,.4)', fill: 'forwards' }).onfinish = () => { el.remove(); };
  box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, delay: 300, easing: 'ease-out', fill: 'forwards' }); setTimeout(() => box.remove(), 640);
}
// A letter card turns over when it is tapped: its other side is orange and big, and stays up while the letter sounds.
export function flip(el, open) {
  if (!el?.animate || calm()) return; const s = open ? 1.26 : 1, m = open ? 1.14 : 1.12, p = 'perspective(420px) ', c = getComputedStyle(el), front = getComputedStyle(document.body).getPropertyValue('--card');
  const a = open ? [front, c.getPropertyValue('--text')] : ['#ff8f35', '#1b1740'], b = open ? ['#ff8f35', '#1b1740'] : [front, c.getPropertyValue('--text')];
  el.animate([{ transform: `${p}scale(${open ? 1 : 1.26}) rotateY(0deg)`, backgroundColor: a[0], color: a[1] }, { transform: `${p}scale(${m}) rotateY(${open ? 90 : -90}deg)`, backgroundColor: a[0], color: a[1], offset: .42, easing: 'steps(1,jump-start)' }, { transform: `${p}scale(${m}) rotateY(${open ? -90 : 90}deg)`, backgroundColor: b[0], color: b[1], offset: .425, easing: 'cubic-bezier(.2,1.2,.4,1)' }, { transform: `${p}scale(${s}) rotateY(0deg)`, backgroundColor: b[0], color: b[1] }], { duration: open ? 420 : 340, easing: 'ease-in' });
}
// Little lights that fly from one place to others, each in a bow. Used when new words light their windows.
export function sparks(from, to) {
  const box = document.createElement('div'); box.className = 'confetti sparks'; box.setAttribute('aria-hidden', 'true'); const x = from.x + from.width / 2, y = from.y + from.height / 2;
  to.forEach((r, i) => { const p = document.createElement('i'), dx = r.x + r.width / 2 - x, dy = r.y + r.height / 2 - y; p.style.cssText = `left:${x - 4}px;top:${y - 4}px`; box.append(p); const side = (i % 2 ? 1 : -1) * (26 + (i * 17) % 40);
    p.animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: `translate(${dx * .4 + side}px,${dy * .55}px) scale(1.25)`, opacity: 1, offset: .5, easing: 'cubic-bezier(.3,0,.6,1)' }, { transform: `translate(${dx}px,${dy}px) scale(.6)`, opacity: 1, offset: .96 }, { transform: `translate(${dx}px,${dy}px) scale(.2)`, opacity: 0 }], { duration: 760, delay: i * 140, easing: 'cubic-bezier(.2,.6,.5,1)', fill: 'both' }); });
  document.body.append(box); setTimeout(() => box.remove(), 1000 + to.length * 140);
}
// A right answer throws a few sparks from the button; several in a row get a word of their own.
document.addEventListener('answered', e => requestAnimationFrame(() => {
  const { ok, run } = e.detail; if (!ok || calm()) return; const el = document.querySelector('.choice.right,.ctile.right,.right');
  const r = el?.getBoundingClientRect(); if (!r?.width) return;
  const box = document.createElement('div'); box.className = 'confetti bits-of-light'; box.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 14; i++) { const p = document.createElement('i'), a = Math.PI * 2 * i / 14 + .2, w = r.width / 2, h = r.height / 2, cx = r.x + w, cy = r.y + h, sx = Math.cos(a) * w * .92, sy = Math.sin(a) * h * .8; p.style.cssText = `left:${cx + sx}px;top:${cy + sy}px;background:${['#ffd35c', '#69dba0', '#fff'][i % 3]}`;
    box.append(p); p.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(a) * (28 + i % 3 * 12)}px,${Math.sin(a) * (30 + i % 4 * 9)}px) scale(.2)`, opacity: 0 }], { duration: 620, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'both' }); }
  if ([3, 5, 8, 12, 16, 20].includes(run)) { const b = document.createElement('b'); b.textContent = `${run} in a row`; box.append(b); b.animate([{ opacity: 0, transform: 'translate(-50%,14px) scale(.7)' }, { opacity: 1, transform: 'translate(-50%,0) scale(1.06)', offset: .16 }, { opacity: 1, transform: 'translate(-50%,0)', offset: .75 }, { opacity: 0, transform: 'translate(-50%,-16px)' }], { duration: 1500, easing: 'ease-out', fill: 'both' }); }
  document.body.append(box); setTimeout(() => box.remove(), 1600);
}));
// Today and Practice come to life: the tiles pop up one after another, the word count counts up, the train drives in.
const POP = [{ opacity: 0, transform: 'translateY(26px) scale(.94)' }, { opacity: 1, transform: 'none' }];
function stops(v) {
  if (!['today', 'practice'].includes(document.body.dataset.page) || calm()) return;
  [...v.querySelectorAll('.rows:not(.list) > li')].slice(0, 8).forEach((li, i) => {
    go(li, POP, 460, 90 + i * 65);
    go(li.querySelector('.ico'), [{ transform: 'rotate(-16deg) scale(.7)' }, { transform: 'rotate(9deg) scale(1.1)', offset: .6 }, { transform: 'none' }], 620, 260 + i * 65);
    li.querySelectorAll('.talk span').forEach((b, k) => go(b, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1.05)', offset: .7 }, { opacity: 1, transform: 'none' }], 420, 520 + i * 65 + k * 480));
  });
  v.querySelectorAll('.stop').forEach(s => { const i = +s.style.getPropertyValue('--i'); go(s.querySelector('.dot'), [{ transform: 'scale(0)' }, { transform: 'scale(1.14)', offset: .7 }, { transform: 'none' }], 480, 80 + i * 90); go(s.querySelector('.in'), [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], 360, 200 + i * 90); });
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
