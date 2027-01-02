// Movement. One set of rules for the whole app, so everything feels made of the same material:
//   1. A press shows at once, and only the thing you press moves (look.css, :active).
//   2. What you do often is short (under .35 s). What is rare and earned, like finishing a lesson, may take its time.
//   3. Things come in fast and settle softly (OUT), things already here glide (MOVE), things you win have a little spring (SOFT, LIVELY).
//   4. Nothing waits for a movement. render() puts the whole screen in place first; buttons and sound work from the first moment.
//   5. Only position, size, turning and fading are moved, on few elements, so an iPhone stays smooth.
//   6. A phone set to "Reduce Motion" gets a short soft fade instead. The real-exam mode stays still.
import { noise } from './noises.js';
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const OUT = 'cubic-bezier(.22,1,.36,1)', MOVE = 'cubic-bezier(.6,0,.2,1)';
// Two springs, worked out from the physics (how long, how much it swings). Older browsers get a curve that is close.
const lin = !!globalThis.CSS?.supports?.('transition-timing-function', 'linear(0,1)');
const SOFT = lin ? 'linear(0,.063,.201,.361,.515,.649,.756,.839,.899,.941,.969,.987,.997,1.003,1.006,1.006,1.005,1)' : 'cubic-bezier(.25,1.1,.4,1)';
const LIVELY = lin ? 'linear(0,.058,.194,.365,.539,.695,.825,.924,.993,1.037,1.06,1.068,1.065,1.057,1.046,1.034,1.023,1.013,1.006,1.001,.998,.996,.995,1)' : 'cubic-bezier(.3,1.45,.5,1)';
const exam = () => document.body.dataset.mode === 'exam';
const go = (el, frames, ms = 300, delay = 0, easing = OUT) => (el?.animate && !calm() ? el.animate(frames, { duration: ms, easing, delay, fill: 'backwards' }) : null);
const from = (x = 0, y = 0, s = 1, o = 0) => [{ opacity: o, transform: `translate(${x}px,${y}px) scale(${s})` }, { opacity: 1, transform: 'none' }];
const seen = (el, margin = 0) => { const r = el.getBoundingClientRect(); return r.bottom > -margin && r.top < innerHeight + margin && r.width > 0; };
const layer = cls => { const b = document.createElement('div'); b.className = `fx ${cls}`; b.setAttribute('aria-hidden', 'true'); document.body.append(b); return b; };

// ---------- Where the finger is ----------
let tap = { x: 0, y: 0, t: -1e4, el: null };
document.addEventListener('pointerdown', e => { tap = { x: e.clientX, y: e.clientY, t: performance.now(), el: e.target }; }, { capture: true, passive: true });
document.addEventListener('touchstart', () => { }, { passive: true });          // iPhones only show :active when somebody listens for touches
addEventListener('scroll', () => document.body.classList.toggle('scrolled', scrollY > 6), { passive: true });

// ---------- From screen to screen ----------
// Path, Library and Feed lie side by side; the four tabs change in place; everything else is one step deeper, and slides in over the page
// you came from. The picture you tapped grows into the picture of the next screen, and shrinks back when you return.
const SUBS = ['#/today', '#/practice', '#/feed'], MAIN = ['#/today', '#/practice', '#/feed', '#/game', '#/tests', '#/progress', '#/settings'];
let last = null, turning = false; const places = new Map();          // the screen before, a view transition is running, how far each page was scrolled
const heroIn = a => (a?.matches('.pic') ? a : a?.querySelector('.thumb,.cover')) || null;
function setHero(el) { document.querySelectorAll('.pic,.unitcover,.wpic').forEach(x => { x.style.viewTransitionName = 'none'; }); el.style.viewTransitionName = 'hero'; }
export function turnPage(show) {
  const to = location.hash || '#/today', was = last, a = SUBS.indexOf(was?.hash), b = SUBS.indexOf(to), main = MAIN.includes(to);
  const turn = a >= 0 && b >= 0 ? (b > a ? 'right' : 'left') : main && MAIN.includes(was?.hash) ? 'fade' : to === was?.back || main ? 'back' : 'deeper';
  document.querySelectorAll('.fx').forEach(x => x.remove()); const say = document.getElementById('toast'); if (performance.now() - say?._at > 400) say.classList.remove('show');      // a hint for the page before; "Saved" on the way to this one stays
  if (was) places.set(was.hash, { y: scrollY, open: [...document.querySelectorAll('#view details[open]>summary')].map(x => x.textContent.trim()) });
  // The course opens at the next lesson (js/road.js). Somebody who was looking at another part of it comes back to that part.
  const away = y => { const n = document.querySelector('.line-map .nx'); return !n || Math.abs(n.getBoundingClientRect().top + scrollY - y - innerHeight / 2) > innerHeight; };
  const put = () => {
    show(); const { y = 0, open = [] } = (turn === 'back' && to !== '#/today' && places.get(to)) || {};
    if (open.length) document.querySelectorAll('#view details:not([open])>summary').forEach(x => { if (open.includes(x.textContent.trim())) x.parentNode.open = true; });      // the folds that were open
    if (y && (to !== '#/zero' || away(y))) scrollTo(0, y);
  };
  if (!document.startViewTransition || !was || was.hash === to || document.activeElement?.matches('input,textarea') || calm() || document.hidden || exam()) return put();
  document.documentElement.dataset.turn = turn;
  const link = performance.now() - tap.t < 1200 && turn === 'deeper' ? heroIn(tap.el?.closest?.('a[href]')) : null; if (link && link.isConnected) setHero(link);
  const t = document.startViewTransition(() => { turning = true; try { put(); } finally { turning = false; }
    if (turn === 'back') { const p = heroIn([...document.querySelectorAll('#view a[href]')].find(x => x.getAttribute('href') === was.hash)); if (p && seen(p)) setHero(p); } });
  t.ready.catch(() => { }); t.finished.catch(() => { });
}
// The whole app in another colour (day or evening): one soft change instead of a flash.
export function swapLook(change) {
  if (!document.startViewTransition || calm() || document.hidden) return change();
  document.documentElement.dataset.turn = 'look'; const t = document.startViewTransition(change); t.ready.catch(() => { }); t.finished.catch(() => { });
}

// ---------- After every render() ----------
// Two screens with the same address and the same signature are one screen being redrawn (an answer marked, a switch flipped). Those stay still.
const signature = v => ['h2', '.say', '.zword', '.zletter', '.big', '.askline'].map(s => v.querySelector(s)?.textContent || '').join('|');
const barWidth = v => parseFloat(v.querySelector('.zbar i')?.style.width) || 0;
export function animateRender(v, { back }) {
  const now = { hash: location.hash || '#/today', back, sig: signature(v), bar: barWidth(v), card: v.querySelector('.flash'), open: !!v.querySelector('.flash~.rate,.flash .zen,[data-r]'), pic: v.querySelector('.wpic')?.innerHTML }, was = last; last = now;
  // A question asked by somebody (.asks): how high the picture was before the answer, so that it can make room for the bar without a jump.
  now.from = was?.hash === now.hash ? was.band : 0; if (v.querySelector('.asks')) requestAnimationFrame(() => { const a = v.querySelector('.asks'); if (a && last === now && !document.body.classList.contains('hasbar')) now.band = a.offsetHeight; });
  document.querySelectorAll('.fx.ghost').forEach(x => x.remove()); if (!v.animate) return;
  const same = was?.hash === now.hash; if (same && was.sig === now.sig && was.open === now.open) return fillBar(v, was, now);
  if (calm() || exam()) { if (was && !turning) v.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 140, easing: 'ease-out' }); return; }
  if (document.body.classList.contains('infeed')) return;
  if (same) {
    fillBar(v, was, now);
    if (now.card && was.card && was.sig === now.sig) return turnCard(was.card, now.card);
    if (v.querySelector('.finring,.bigicon') && !v.querySelector('.earbtns,#play')) return celebrate(v);
    if (now.card && was.card) return nextCard(was.card, now.card);
    return arrive(v, now.bar < was.bar ? -1 : 1, now.pic !== was.pic);
  }
  if (!turning && was) go(v, now.hash === was.back ? from(-28) : back ? from(28) : from(0, 8), 280);       // browsers that can't slide the old screen out
  if (v.querySelector('.finring')) return celebrate(v);
  if (now.card && !was?.card) return dealIn(now.card);
  if (v.querySelector('.home')) return enterHome(v, !was);
  if (was && document.documentElement.dataset.turn === 'back' && turning) return;
  enterPage(v);
}
// The answer bar comes up: the picture above gets lower at the same speed, and the answers slide up with it.
export function makeRoom(a) {
  const from = last?.from, to = a.offsetHeight; if (!from || Math.abs(from - to) < 6 || calm() || !a.animate) return;
  a.animate([{ minHeight: from + 'px', maxHeight: from + 'px' }, { minHeight: to + 'px', maxHeight: to + 'px' }], { duration: 340, easing: OUT });
}
// The piece of the lesson bar you just finished fills from left to right, with a short shine.
function fillBar(v, was, now) { const i = v.querySelector('.zbar i'); if (!i || !was || was.bar === now.bar || calm()) return; go(i, [{ width: was.bar + '%' }, { width: now.bar + '%' }], 460, 0, MOVE); }

// ---------- One step of a lesson ----------
// It comes in piece by piece from the side you are going to: first what you read, then what you tap. The things in the picture jump up last.
function arrive(v, dir = 1, fresh = true) {
  const parts = [...v.children].filter(c => !c.matches('.zbar,.navrow,.examhead,.startbtn,.wpic')).flatMap(c => (c.matches('.choices,.guess,.pairrow') ? [...c.children].flatMap(x => (x.matches('.bits') ? [...x.children] : [x])) : c.matches('.learncard') ? [...c.children].filter(x => !x.matches('.wpic')) : [c])).slice(0, 10);
  parts.forEach((c, i) => go(c, c.matches('.choice') ? from(0, 14, .985) : from(18 * dir), 300, i * 30));
  const p = fresh && v.querySelector('.wpic'); if (p) {      // the same picture as before stays where it is
    go(p.querySelector('.art'), [{ opacity: 0, transform: 'scale(1.06)' }, { opacity: 1, transform: 'none' }], 420); standUp(p, 90); }
  letters(v.querySelector('.zword'), 40);
}
// Everything that stands in a picture jumps up from the ground, one after another.
function standUp(box, wait = 0) { [...(box?.querySelectorAll('.pop') || [])].slice(0, 7).forEach((g, i) => go(g, [{ opacity: 0, transform: 'translateY(16%) scale(.72)' }, { opacity: 1, offset: .3 }, { opacity: 1, transform: 'none' }], 560, wait + i * 60, LIVELY)); }
// A new French word rises letter by letter. The spans are taken away again, so the text stays plain text.
function letters(el, wait) {
  if (!el || el.children.length || el.textContent.length > 22) return; const text = el.textContent; el.innerHTML = ''; let i = 0, end = null;
  text.split(/(\s+)/).forEach(w => { if (!w.trim()) return el.append(w); const box = document.createElement('span'); box.style.whiteSpace = 'nowrap'; for (const c of w) { const s = document.createElement('span'); s.textContent = c; s.style.display = 'inline-block'; box.append(s); end = go(s, [{ opacity: 0, transform: 'translateY(.5em)' }, { opacity: 1, transform: 'none' }], 340, wait + i++ * 18, SOFT); } el.append(box); });
  if (end) end.onfinish = () => { if (el.isConnected) el.textContent = text; };
}
// A tile you tap flies to its place in the sentence. parts = the words that are laid so far, tile = the button that was tapped.
export function layWords(line, parts, tile) {
  const r = tile?.getBoundingClientRect?.(); line.textContent = ''; parts.forEach((w, i) => { if (i) line.append(' '); const s = document.createElement('span'); s.textContent = w; line.append(s); });
  const s = tile && line.lastElementChild; if (!s || !r?.width || calm() || !s.animate) return; s.style.display = 'inline-block'; const q = s.getBoundingClientRect();
  go(s, [{ transform: `translate(${r.x + r.width / 2 - q.x - q.width / 2}px,${r.y + r.height / 2 - q.y - q.height / 2}px) scale(.74)` }, { transform: 'none' }], 341, 0, SOFT);
}

// ---------- Dealt cards ----------
// A card flies in face down from (x, y), turns over half way and lands where it belongs. Used on the wall of the Game (js/detective.js) and for the word cards.
// x, y = where it comes from, seen from its own place · s = how big it is there · r, end = how it is turned there and at the end. The back is only there while it flies.
export function dealt(el, { x = 0, y = 0, s = 1, r = 0, end = 0, arc = 40, ms = 520, delay = 0, cls = '' } = {}) {
  if (!el?.animate || calm()) return null; const back = document.createElement('span'), T = (x, y, r, s, turn) => `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) perspective(900px) rotate(${r}deg) scale(${s}) rotateY(${turn}deg)`, o = { duration: ms, delay, fill: 'backwards' };
  back.className = `cardback ${cls}`; back.setAttribute('aria-hidden', 'true'); el.append(back);
  const a = el.animate([{ opacity: 0, transform: T(x, y, r, s, 180), easing: 'step-start' }, { opacity: 1, transform: T(x, y, r, s, 180), offset: .001, easing: 'cubic-bezier(.4,0,.8,.7)' }, { opacity: 1, transform: T(x * .4, y * .4 - arc, (r + end) / 2, (s + 1) / 2 * 1.06, 90), offset: .42, easing: OUT }, { opacity: 1, transform: T(0, 0, end, 1, 0) }], o);
  back.animate([{ opacity: 1 }, { opacity: 1, offset: .42 }, { opacity: 0, offset: .421 }, { opacity: 0 }], { ...o, fill: 'both' }); a.onfinish = a.oncancel = () => back.remove(); return a;
}

// ---------- Word cards ----------
// The first card of a round: a fan of cards comes up from below, closes to a pile, and the top card turns over.
function dealIn(now) {
  const b = now.querySelector('.face'), r = b?.getBoundingClientRect(); if (!r?.width) return; const box = layer('ghost'), w = r.width * .3, h = w * 1.3, y0 = innerHeight - h * .5 - 84, cx = r.x + r.width / 2, n = 5; noise('deal');
  for (let i = 0; i < n; i++) { const k = i - (n - 1) / 2, c = document.createElement('span'), fan = `translate(${k * w * .4}px,${Math.abs(k) ** 2 * 7}px) rotate(${k * 8}deg)`; c.className = 'cardback'; c.style.cssText = `inset:auto;left:${cx - w / 2}px;top:${y0 - h / 2}px;width:${w}px;height:${h}px`; box.append(c);
    const a = go(c, [{ transform: `translate(0,${h * 1.5}px)`, easing: OUT }, { transform: fan, offset: .4 }, { transform: fan, offset: .5, easing: MOVE }, { transform: 'translate(0,0)', offset: .76, easing: 'ease-in' }, { transform: `translate(0,${h * 1.5}px)` }], 720, 0, 'linear'); if (a) a.onfinish = () => { c.remove(); if (!box.children.length) box.remove(); }; }
  dealt(b, { y: y0 - r.y - r.height / 2, s: .3, arc: 20, ms: 560, delay: 400 }); [...now.querySelectorAll('.deck>i')].forEach((i, k) => go(i, [{ opacity: 0 }, { opacity: 1 }], 200, 880 + k * 60)); under(now, 60);
}
// The card you had is kept for a moment, so it can really turn over, or leave to the side.
const faces = (old, now) => { const a = old.querySelector('.face'), b = now.querySelector('.face'); if (!a || !b) return null;
  const r = b.getBoundingClientRect(), box = layer('ghost'), w = document.createElement('div'); w.className = 'flash'; w.style.cssText = `position:absolute;min-height:0;padding:0;margin:0;left:${r.x}px;top:${r.y}px;width:${r.width}px;height:${r.height}px`; a.style.height = '100%'; w.append(a); box.append(w); return [a, b, box]; };
const under = (now, wait) => [...now.children].filter(c => !c.matches('.deck')).slice(0, 8).forEach((c, i) => go(c, from(0, 12), 300, wait + i * 28));
function turnCard(old, now) {      // the coloured card turns over, the meaning comes in below it
  const f = faces(old, now); if (!f) return; const [a, b, box] = f, p = 'perspective(1000px) ';
  a.animate([{ transform: p + 'none' }, { transform: p + 'scale(1.03) rotateY(-90deg)' }], { duration: 150, easing: 'cubic-bezier(.5,0,.9,.5)', fill: 'forwards' }).onfinish = () => box.remove(); setTimeout(() => box.remove(), 420);
  go(b, [{ transform: p + 'scale(1.03) rotateY(90deg)' }, { transform: p + 'none' }], 440, 150, SOFT); standUp(b, 280); under(now, 200);
}
// A card the finger has thrown (js/touch.js) goes on from where it was let go, as fast as it was going.
let thrown = null; export const throwCard = t => { thrown = t; };
function nextCard(old, now) {      // "Again" goes left, back into the pile; a word you knew goes right. The next one, face down on the pile, comes up and turns over.
  const f = faces(old, now); if (!f) return; const [a, b, box] = f, T = thrown, again = T ? T.x < 0 : !!tap.el?.closest?.('[data-r="1"],[data-rate="1"],.rate>:first-child'), d = again ? -1 : 1, far = Math.min(420, innerWidth);
  a.animate([{ transform: T ? `translate(${T.x}px,0) rotate(${T.turn}deg)` : 'none', opacity: 1 }, { transform: `translate(${d * far}px,${again ? 24 : -18}px) rotate(${d * 9}deg)`, opacity: .3 }], { duration: T ? Math.max(120, Math.min(280, (far - Math.abs(T.x)) / Math.max(1, Math.abs(T.v)) * 1000)) : 320, easing: T ? 'cubic-bezier(.3,.5,.6,1)' : 'cubic-bezier(.4,0,.7,.6)', fill: 'forwards' }).onfinish = () => box.remove(); setTimeout(() => box.remove(), 640);
  dealt(b, { y: -9, s: .91, arc: 14, ms: 440 }); const i = now.querySelector('.deck>i'); if (i) go(i, [{ opacity: 0, transform: 'translateY(9px)' }, { opacity: 1, transform: 'none' }], 300, 180); under(now, 80);
}
// A letter card turns over when it is tapped: its other side is teal and big, and stays up while the letter sounds.
export function flip(el, open) {
  if (!el?.animate || calm()) return; const p = 'perspective(420px) ', c = getComputedStyle(document.documentElement), v = n => c.getPropertyValue(n).trim(), day = [v('--chip'), v('--text')], up = [v('--brand'), v('--brand-ink')], a = open ? day : up, b = open ? up : day, s = open ? 1.26 : 1, m = 1.13;
  el.animate([{ transform: `${p}scale(${open ? 1 : 1.26}) rotateY(0deg)`, backgroundColor: a[0], color: a[1] }, { transform: `${p}scale(${m}) rotateY(${open ? 90 : -90}deg)`, backgroundColor: a[0], color: a[1], offset: .4, easing: 'steps(1,jump-start)' }, { transform: `${p}scale(${m}) rotateY(${open ? -90 : 90}deg)`, backgroundColor: b[0], color: b[1], offset: .405, easing: OUT }, { transform: `${p}scale(${s}) rotateY(0deg)`, backgroundColor: b[0], color: b[1] }], { duration: open ? 400 : 320, easing: 'ease-in' });
}

// ---------- Right and wrong ----------
// Right: colour runs out from under your finger, the tick is drawn, a few short rays. Wrong: the answer shakes its head once, then the right
// one fills, so your eyes go there. Neither holds you up: Next works at once.
document.addEventListener('answered', e => requestAnimationFrame(() => {
  const { ok, run } = e.detail; if (calm() || exam()) return; const el = document.querySelector('#view .choice.right,#view .ctile.right,#view .pairbtn.right,#view .right'); if (!el?.animate || !seen(el)) return;
  const r = el.getBoundingClientRect(), near = ok && performance.now() - tap.t < 900 && tap.y > r.y - 8 && tap.y < r.bottom + 8, x = near ? tap.x - r.x : r.width / 2, y = near ? tap.y - r.y : r.height / 2, wait = ok ? 0 : 200;
  if (el.matches('.choice,.pairbtn')) {
    const c = getComputedStyle(el), w = document.createElement('i'); w.className = 'wash'; w.setAttribute('aria-hidden', 'true'); el.prepend(w); const root = getComputedStyle(document.documentElement), card = root.getPropertyValue('--card').trim(), text = root.getPropertyValue('--text').trim();
    go(el, [{ backgroundColor: card, color: text, boxShadow: 'inset 0 0 0 1px ' + root.getPropertyValue('--line').trim() }, { backgroundColor: card, color: c.color, offset: .25 }, { backgroundColor: c.backgroundColor, color: c.color, boxShadow: 'none' }], 300, wait, 'linear');
    go(w, [{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${Math.ceil(Math.hypot(r.width, r.height))}px at ${x}px ${y}px)` }], 420, wait).onfinish = () => w.remove();
  }
  if (!ok) return;
  const box = layer('rays'), cx = el.matches('.choice') ? r.right - 26 : r.x + r.width / 2, cy = el.matches('.choice') ? r.y + r.height / 2 : r.y + 4, n = 9;
  for (let i = 0; i < n; i++) { const p = document.createElement('i'), g = 360 * i / n; p.style.cssText = `left:${cx - 1.5}px;top:${cy - 5}px;background:${['var(--gold)', 'var(--brand)', '#ef5b3c'][i % 3]}`; box.append(p); p.animate([{ transform: `rotate(${g}deg) translateY(-14px) scaleY(.2)`, opacity: 0 }, { transform: `rotate(${g}deg) translateY(-24px) scaleY(1)`, opacity: 1, offset: .35 }, { transform: `rotate(${g}deg) translateY(-34px) scaleY(.1)`, opacity: 0 }], { duration: 460, delay: 130, easing: 'ease-out', fill: 'both' }); }
  if ([3, 5, 8, 12, 16, 20].includes(run)) {      // several in a row: said once, with a dot for each
    const b = document.createElement('b'), n2 = Math.min(run, 8); b.innerHTML = `<span>${'<i></i>'.repeat(n2)}</span>${run} in a row`; box.append(b); b.animate([{ opacity: 0, transform: 'translate(-50%,-26px) scale(.9)' }, { opacity: 1, transform: 'translate(-50%,0)', offset: .18, easing: 'linear' }, { opacity: 1, transform: 'translate(-50%,0)', offset: .82, easing: 'ease-in' }, { opacity: 0, transform: 'translate(-50%,-18px)' }], { duration: 1700, delay: 200, easing: OUT, fill: 'both' });
    b.querySelectorAll('i').forEach((d, i) => go(d, [{ transform: 'scale(0)' }, { transform: 'none' }], 420, 340 + i * 55, LIVELY));
  }
  setTimeout(() => box.remove(), 2100);
}));

// ---------- Finishing something: the one big moment ----------
// Your picture jumps up, the ring runs around it to your score, the tick lands and paper flies, the numbers count, and the words you
// learned drop into their places. About two seconds, and every button works from the start.
function celebrate(v) {
  const ring = v.querySelector('.finring'), badge = v.querySelector('.bigicon .i'), at = ring || v.querySelector('.bigicon'), land = ring ? 820 : 160;
  standUp(ring, 260); if (ring && badge) go(badge, [{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'none' }], 564, land, LIVELY);
  const head = [...v.querySelectorAll('.finring~h2,.finring~p,.finring~.nums,.bigicon~h2,.bigicon~p')]; head.forEach((el, i) => go(el, from(0, 16), 420, 240 + i * 80));
  v.querySelectorAll('.nums b').forEach((b, i) => countUp(b, 700, 420 + i * 90));
  const tiles = [...v.querySelectorAll('.wgrid>*')]; tiles.slice(0, 18).forEach((t, i) => { go(t, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }], 564, 560 + i * 45, LIVELY); });
  if (!at || !seen(at) || at.dataset.quiet !== undefined) return; const r = at.getBoundingClientRect(); setTimeout(() => { if (at.isConnected) confetti(r.x + r.width / 2, r.y + r.height / 2, r.width / 2, ring ? 34 : 22); }, land + 60);
}
const PAPER = ['#00a0a6', '#ffd34d', '#ef5b3c', '#f9b9c9', '#58b368', '#8fc4f2'];
function confetti(x, y, R, n) {
  const box = layer('confetti'), o = document.createElement('i'); o.className = 'halo'; o.style.cssText = `left:${x - R}px;top:${y - R}px;width:${2 * R}px;height:${2 * R}px`; box.append(o); go(o, [{ transform: 'scale(.94)', opacity: .7 }, { transform: 'scale(1.5)', opacity: 0 }], 620);
  for (let i = 0; i < n; i++) {       // thrown up and out from the ring, then it falls like paper: slower and slower sideways, turning
    const p = document.createElement('i'), a = -Math.PI / 2 + (i / (n - 1) - .5) * 2.7 + (Math.random() - .5) * .3, v0 = 250 + Math.random() * 230, vx = Math.cos(a) * v0, vy = Math.sin(a) * v0, spin = (Math.random() - .5) * 900, T = 1.5 + Math.random() * .5, K = [], k = i % 3;
    p.className = 'p' + k; p.style.cssText = `left:${x + Math.cos(a) * R - 4}px;top:${y + Math.sin(a) * R - 6}px;background:${PAPER[i % 6]}`; box.append(p);
    for (let j = 0; j <= 10; j++) { const t = T * j / 10, d = 1 - Math.exp(-1.9 * t); K.push({ transform: `translate(${(vx * d / 1.9 + Math.sin(t * 6 + i) * 7 * t).toFixed(1)}px,${(vy * d / 1.9 + 190 * t * t).toFixed(1)}px) rotate(${(spin * t).toFixed(0)}deg) rotateX(${(t * 400 + i * 40).toFixed(0)}deg)`, opacity: j < 7 ? 1 : (10 - j) / 3 }); }
    p.animate(K, { duration: T * 1000, easing: 'linear', fill: 'both' });
  }
  setTimeout(() => box.remove(), 2300);
}
// A number runs up to its value. The text is the real number again when it is done.
export function countUp(el, ms = 700, wait = 0) {
  const text = el?.textContent || '', m = /^(\d{1,5})(\D*)$/.exec(text); if (!m || calm() || !el.animate || +m[1] < 2) return; const n = +m[1], t0 = performance.now() + wait; el.style.minWidth = el.offsetWidth + 'px';
  const step = t => { if (!el.isConnected) return; const k = Math.min(1, Math.max(0, (t - t0) / ms)); el.textContent = k < 1 ? Math.round(n * (1 - (1 - k) ** 3)) + m[2] : text; if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step);
}
// The day count at the top: the flame flares and the new number rolls in from below.
export function streakUp(el) {
  if (!el?.animate || calm()) return; go(el.querySelector('svg,img.art'), [{ transform: 'none' }, { transform: 'scale(1.45) rotate(-7deg)', offset: .3 }, { transform: 'scale(.94) rotate(4deg)', offset: .62 }, { transform: 'none' }], 760, 200, 'ease-out');
  go(el.querySelector('b'), [{ transform: 'translateY(90%)', opacity: 0 }, { transform: 'none', opacity: 1 }], 564, 260, LIVELY);
}

// ---------- Pages ----------
// Home comes alive once when you open the app: the circles land one by one, the things in the picture stand up. After that only the picture does.
function enterHome(v, first) {
  standUp(v.querySelector('.pic'), first ? 260 : 80);
  if (first) { [...v.querySelectorAll('.stry')].slice(0, 6).forEach((s, i) => go(s, from(0, 0, .7), 564, 60 + i * 55, LIVELY)); [...(v.querySelector('.post')?.querySelectorAll('.txt,.act') || [])].forEach((s, i) => go(s, from(0, 14), 420, 260 + i * 60));
    const R = v.querySelector('.reel'), n = R?.children.length || 0; if (n > 1) [...R.children].slice(0, 2).forEach(c => go(c, [{ transform: 'none' }, { transform: 'translateX(-30px)', offset: .42 }, { transform: 'none' }], 900, 1500, MOVE)); }      // once: the next card looks in from the side
}
// Things side by side that you swipe, like the pictures in a post. The dots follow, and a picture moves a little slower than its card, so it looks deep.
export function swipes(box, dots) {
  if (!box || !dots) return; const D = [...dots.children], cards = [...box.children]; let on = 0, asked = 0;
  const see = () => { asked = 0; const w = box.clientWidth; if (!w) return; const at = box.scrollLeft / w, i = Math.max(0, Math.min(D.length - 1, Math.round(at)));
    if (!calm()) cards.forEach((c, k) => { if (Math.abs(k - at) < 1.2) c.style.setProperty('--dx', (Math.max(-1, Math.min(1, k - at)) * -20).toFixed(1) + 'px'); });
    if (i !== on) { D[on].classList.remove('on'); D[on = i].classList.add('on'); standUp(cards[i].querySelector('.pic')); } };
  box.addEventListener('scroll', () => { asked ||= requestAnimationFrame(see); }, { passive: true });
  const to = i => box.scrollTo({ left: i * box.clientWidth, behavior: calm() ? 'auto' : 'smooth' });
  D.forEach((d, i) => { d.onclick = () => to(i); });
  box.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d && e.target === box) { e.preventDefault(); to(Math.max(0, Math.min(D.length - 1, on + d))); } });
}
// A list or a page: the first rows rise a little, one after another. Bars grow, numbers count, on their own page only.
function enterPage(v) {
  [...v.querySelectorAll('.rows>li,.grid2>li,.line-map li,.wgrid>*')].filter(x => seen(x)).slice(0, 9).forEach((li, i) => go(li, from(0, 12), 320, 40 + i * 28));
  standUp(v.querySelector('.unitcover,.hellopic,.citybox,.now .thumb,.wpic'), 180); growBars(v); whenSeen(v.querySelector('.cols'), box => box.querySelectorAll('i').forEach((b, i) => go(b, [{ transform: 'scaleY(0)' }, { transform: 'none' }], 680, i * 34, LIVELY)));
  whenSeen(v.querySelector('.four'), box => { box.querySelectorAll('.arc').forEach((c, i) => go(c, [{ strokeDashoffset: 100 }, { strokeDashoffset: c.dataset.to }], 1000, i * 110)); box.querySelectorAll('b').forEach((b, i) => countUp(b, 900, i * 110)); });
  if (document.body.dataset.page === 'progress') v.querySelectorAll('.nums b,.tile b,.won .cnt').forEach((b, i) => countUp(b, 650, 120 + i * 50));
}
// Something further down moves when you get there. It is on the page in full before that, so nothing is ever missing.
function whenSeen(el, f) {
  if (!el || calm()) return; if (!window.IntersectionObserver) return;
  const o = new window.IntersectionObserver(L => { if (L.some(x => x.isIntersecting)) { o.disconnect(); f(el); } }, { threshold: .35 }); o.observe(el);
}
const widths = new Map();                                  // a bar grows from where you last saw it
function growBars(v) { v.querySelectorAll('.meter i,.bar i').forEach((b, i) => { const k = location.hash + i, w = parseFloat(b.style.width) || 0, old = widths.get(k) ?? 0; widths.set(k, w); if (w && old !== w && seen(b, 200)) { b.style.transformOrigin = '0 50%'; go(b, [{ transform: `scaleX(${old / w})` }, { transform: 'none' }], 800, 160 + i * 60); } }); }

// ---------- Small things that move by themselves after a tap ----------
// The line under Path, Library, Feed glides to the open one.
export function moveTab() {
  const bar = document.querySelector('.subs'), on = bar?.querySelector('a.on'), line = bar?.querySelector('i'); if (!line || bar.hidden || !on?.offsetWidth) return;
  const first = !line.style.transform; if (first) line.style.transition = 'none'; line.style.transform = `translateX(${on.offsetLeft + on.offsetWidth / 2 - 50}px) scaleX(${Math.min(on.offsetWidth * .56, 64) / 100})`; if (first) { line.offsetWidth; line.style.transition = ''; }
}
addEventListener('resize', moveTab);
document.addEventListener('click', e => {
  const t = e.target.closest?.('.tabs a'); if (t) { t.classList.remove('hit'); t.offsetWidth; t.classList.add('hit'); setTimeout(() => t.classList.remove('hit'), 620); }      // the icon you tap is drawn once more
  // The light part of a switch (Woman | Man, A to Z | By sound) slides to the side you chose.
  const s = e.target.closest?.('.teacher button,.tabs2 button'), box = s?.parentNode, sel = '[aria-pressed=true],.on', old = box?.querySelector(`:scope>:is(${sel})`); if (!old || old === s || calm()) return;
  const r = old.getBoundingClientRect(), i = [...box.children].indexOf(s), c = box.className.split(' ')[0]; requestAnimationFrame(() => { const now = [...document.querySelectorAll('.' + c)].map(b => b.children[i]).find(b => b?.matches(sel) && Math.abs(b.getBoundingClientRect().y - r.y) < 60); const q = now?.getBoundingClientRect(); if (q?.width) try { now.animate([{ transform: `translateX(${r.x - q.x}px) scaleX(${r.width / q.width})` }, { transform: 'none' }], { duration: 341, easing: SOFT, pseudoElement: '::before' }); } catch { } });
}, true);
// A panel from below goes back down before it is gone.
export function dropSheet(el) {
  if (!el) return; const y = +el.dataset.y || 0, v = +el.dataset.v || 0, to = y ? el.offsetHeight + 120 : 48; el.style.transform = '';      // y, v: pulled down by a finger, how far and how fast
  if (!el.animate || calm()) return el.remove(); el.className = 'fx sheetbye'; el.inert = true; el.querySelectorAll('[id]').forEach(x => x.removeAttribute('id'));
  el.animate([{ transform: `translate(-50%,${y}px)`, opacity: 1 }, { transform: `translate(-50%,${to}px)`, opacity: y ? 1 : 0 }], { duration: y ? Math.max(130, Math.min(260, (to - y) / Math.max(1, v) * 1000)) : 180, easing: y ? 'cubic-bezier(.3,.5,.6,1)' : OUT, fill: 'forwards' }).onfinish = () => el.remove(); setTimeout(() => el.remove(), 400);
}
// Lines that appear after a tap rise a little, one after another.
export const rise = L => [...L].slice(0, 9).forEach((li, i) => go(li, from(0, 12), 320, i * 26));
// Saved: the button gives one small jump.
export const hop = el => go(el, [{ transform: 'scale(.9)' }, { transform: 'none' }], 564, 0, LIVELY);
