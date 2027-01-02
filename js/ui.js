// Small UI helpers shared by app.js and the Version 2 screens.
import { animateRender, moveTab, makeRoom } from './motion.js';
import { pageCover } from './art.js';
export const $ = s => document.querySelector(s);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let cleanup = [];
export const onLeave = fn => cleanup.push(fn);
export function runCleanup() { cleanup.forEach(fn => { try { fn(); } catch { } }); cleanup = []; }

export function toast(msg) { const t = $('#toast'); t.textContent = msg; t._at = performance.now(); t.classList.add('show'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('show'), 2600); }
export async function copy(text, msg = 'Copied. Paste it into your Claude chat.') {
  try { await navigator.clipboard.writeText(text); toast(msg); }
  catch { const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); toast(ok ? msg : 'This could not be copied. Try once more.'); }
}
// Screens where one lesson or talk fills the phone: the tab bar is hidden (see body.focus in look.css).
const FOCUS = /^#\/(mockrun|(zero|middle|story|ladder|firstear|examfr|almost|repair|join|writeback|reads|theme|long|recordings|write|typing|about|opinion|ask|talk|timed|build|lesson|scene|ear|pairs|firsttext|dictation|mockstart)\/.|(answer|missed|repeat|tricky)\b|sets\/\w+\/\d|case\/.)/;
// The addresses with their own place in the tabs. Path, Library and Feed stand side by side under Practice.
export const ROOTS = { '#/today': 'today', '#/practice': 'today', '#/feed': 'today', '#/game': 'game', '#/tests': 'tests', '#/progress': 'progress', '#/settings': 'settings' };
const EXAM = /^#\/(mock\w*|timed|quicktest|exam|examfr|repair|join|writeback|mytexts|cando|placement|listening|reading|writing|write|questions|speaking|record|recordings|talk|theme|opinion|long|mistakes|fix)\b/;      // opened directly, these belong to Tests
let courseBar = () => '';                                  // js/road.js knows the steps
export const setCourse = fn => { courseBar = fn; };
let here = '', small = false, root = '';       // the screen now, whether it is a full-screen lesson, and the last main page
// The way here, for Back (owner, 2026-12-29: Back must return to the page you came from). It begins at a main page. Full-screen lessons are not on it, so Back
// after three lessons in a row leads to the page where you started them. A page that is on it already cuts it there, so Back never goes round in a circle.
// side = pages that stand beside each other (Next: days, Next: articles). They take each other's place, so Back leaves them with one tap. null = every page counts.
let trail = [];
let shown = () => { }, soon = 0;                           // what follows a moment after each new page (js/app.js: its voices are fetched)
export const setShown = fn => { shown = fn; };
function walk(now, { main, focus, back, side }) {
  const i = trail.findIndex(t => t.h === now), top = trail.at(-1);
  if (main) trail = [{ h: now }];
  else if (i >= 0) trail.length = i + 1;
  else if (small && here && /^#\/(search|dictionary)$/.test(now)) trail.push({ h: here }, { h: now });      // the search was opened in the middle of a lesson
  else if (!focus) { if (top && side && top.side === side && top.back === back) trail.pop(); trail.push({ h: now, side, back }); }
}
const before = now => { const i = trail.findIndex(t => t.h === now); return (i < 0 ? trail.at(-1) : trail[i - 1])?.h; };
// A finger that taps twice by accident: the first tap brings the next screen (or the answer bar), the second one would press whatever stands there now, so a word is
// passed unseen or an answer is chosen by mistake. Such a second tap, in the same place and at once, does nothing. A mouse and a keyboard are not touched.
const TWICE = 320; let drawn = 0, tapAt = -1e4, tapX = 0, tapY = 0, finger = false;
document.addEventListener('pointerdown', e => { finger = e.pointerType === 'touch'; }, true);
document.addEventListener('click', e => {
  if (!finger || !e.isTrusted || !e.detail) return; const now = performance.now();
  if (now - tapAt < TWICE && drawn >= tapAt && Math.hypot(e.clientX - tapX, e.clientY - tapY) < 40) { e.preventDefault(); e.stopImmediatePropagation(); return; }
  tapAt = now; tapX = e.clientX; tapY = e.clientY;
}, true);
export function render(title, html, { back = null, tab = null, side = location.hash.split('/')[1] } = {}) {
  drawn = performance.now(); document.querySelector('.fbar')?.remove(); document.body.classList.remove('hasbar');
  $('#title').textContent = title;
  const now = location.hash || '#/today', main = !back && ROOTS[now]; if (main) root = now;
  const b = $('#backBtn'); b.hidden = !back; const focus = FOCUS.test(location.hash) || (location.hash === '#/quicktest' && document.body.dataset.mode === 'exam');
  if (now !== here) { walk(now, { main, focus, back, side }); here = now; small = focus; }
  // Back: to the page before this one. Without one (the app was opened right here): to the main page or the list the screen belongs to.
  const up = back && ROOTS[back] ? root || (EXAM.test(now) ? '#/tests' : back) : back, to = back && (before(now) || up);
  b.onclick = () => { if (!before(now)) trail = []; location.hash = to; };
  document.body.classList.toggle('focus', focus); document.body.classList.toggle('sub', !!back); document.body.dataset.page = main ? now.slice(2) : back ? '' : tab || '';
  const cb = $('#course'), steps0 = cb ? courseBar(now) : ''; if (cb) { if (cb.innerHTML !== steps0) cb.innerHTML = steps0; cb.hidden = !steps0; } document.body.classList.toggle('onstep', !!steps0);
  const subs = $('#subs'); if (subs) subs.hidden = !(main && ROOTS[now] === 'today');
  const pic = back && !focus && /^\s*<section class="lead">/.test(html) && pageCover(now); $('#view').innerHTML = pic ? `<div class="unitcover list">${pic}</div>${html}` : html;
  const zb = $('#view .zbar'), steps = +zb?.getAttribute('aria-valuemax'); if (steps > 0 && steps < 25) zb.style.setProperty('--n', steps);      // the bar on top has one piece for each step
  const lit = main || ROOTS[root] || (/^#\/case\b/.test(now) ? 'game' : EXAM.test(now) ? 'tests' : tab === 'settings' ? 'settings' : 'today');
  document.querySelectorAll('.tabs a').forEach(a => { const on = a.dataset.tab === lit; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  subs?.querySelectorAll('a').forEach(a => { const on = a.getAttribute('href') === now; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  window.scrollTo(0, 0);
  moveTab(); animateRender($('#view'), { back: to || null });
  clearTimeout(soon); soon = setTimeout(shown, 250);
}
// "Skip": every question outside a test can be passed. No mark, no mistake, and it is not asked again. SKIP goes under the question, onSkip(f) after render(); look.css hides it as soon as the answer bar is there.
export const SKIP = '<button class="ghost skipq" id="skq">Skip</button>';
export const onSkip = f => { const b = $('#skq'); if (b) b.onclick = f; };
// "Back": every screen of a lesson can go to the one before it, too. onBack(f) after render() puts the button where the hand is: in the row at the bottom, or beside Skip.
// f = null on the first screen. The answer given first is the one that counts, so going back changes no result.
export function onBack(f) {
  if (!f) return; const v = $('#view'), b = document.createElement('button'), row = [...v.querySelectorAll('.navrow')].at(-1), skip = $('#skq'), next = v.querySelector('.startbtn#nx'); b.id = 'pv'; b.onclick = f; b.setAttribute('aria-label', 'Back to the step before');
  if (row) { b.textContent = '‹'; row.prepend(b); if (skip && row.contains(skip)) row.after(skip); return; }
  const box = document.createElement('div');
  if (skip) { b.className = 'ghost skipq'; b.textContent = 'Back'; box.className = 'pass'; skip.replaceWith(box); box.append(b, skip); return; }
  if (next) { b.textContent = '‹'; box.className = 'navrow'; next.replaceWith(box); next.classList.remove('wide', 'startbtn'); next.classList.add('grow'); box.append(b, next); return; }
  b.className = 'ghost skipq'; b.textContent = 'Back'; box.className = 'pass'; box.append(b); v.append(box);
}
// The answers of one round, for pages where you can go back. The first answer to a question counts; a question that was passed can still get one.
export const tally = () => {
  const M = new Map(), n = v => [...M.values()].filter(x => x === v).length;
  return { pass: q => { if (!M.has(q)) M.set(q, null); }, first: (q, ok) => { if (M.get(q) != null) return false; M.set(q, !!ok); return true; }, any: () => M.size > 0, sum: () => ({ right: n(true), skipped: n(null), asked: M.size }),
    // for a round that is left and goes on later (halfway.js): one sign for each question of the list
    dump: L => L.map(q => (!M.has(q) ? '-' : M.get(q) === null ? 'n' : M.get(q) ? 'y' : 'x')).join(''), load: (L, s) => L.forEach((q, k) => { if (s[k] && s[k] !== '-') M.set(q, s[k] === 'n' ? null : s[k] === 'y'); }) };
};
// The bar at the bottom after an answer: right (true), not (false) or neither (null: no tick, no cross), one reason, and the button that goes on. body = html, already safe.
export function answerBar(ok, msg, body, next) {
  const el = document.createElement('div'); el.className = 'fbar ' + (ok === null ? 'plain' : ok ? 'good' : 'badf'); el.setAttribute('role', 'status');
  el.innerHTML = `<div class="in"><div class="msg">${msg}</div>${body ? `<div class="small fbit">${body}</div>` : ''}<div class="row"><button class="primary" id="next">${ok === null || ok ? 'Next' : 'Got it, next'}</button></div></div>`;
  document.body.appendChild(el); document.body.classList.add('hasbar'); const b = el.querySelector('#next'); b.onclick = next; b.focus({ preventScroll: true });
}
// The bar must not hide the right answer (small phones): whatever page puts the bar there, the page moves up just enough. Pages that show more than that do it themselves before.
if (window.MutationObserver) new window.MutationObserver(L => {
  const bar = L.flatMap(m => [...m.addedNodes]).find(n => n.classList?.contains('fbar')); if (!bar) return; drawn = performance.now();
  let high = 0; const room = () => { high = bar.offsetHeight + (parseFloat(window.getComputedStyle(bar).bottom) || 0); document.body.style.setProperty('--fbar-h', high + 'px'); };      // on some pages it stands on the tabs; look.css leaves this much room under the page
  room();
  const asks = document.querySelector('#view .asks'), see = f => (asks ? f() : requestAnimationFrame(f));      // with a picture that makes room, first measure, then move
  const move = () => {
    const r = bar.isConnected && [...document.querySelectorAll('#view .choice.right, #view .pairbtn.right')].at(-1); if (!r) return;
    const by = r.getBoundingClientRect().bottom - (window.innerHeight - high - 14); if (by > 0) window.scrollBy({ top: by, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }; see(move); if (asks) makeRoom(asks);
  // A font that comes a moment later can make the bar one line higher: then the page moves again.
  if (window.ResizeObserver) { const w = new window.ResizeObserver(() => { if (!bar.isConnected) return w.disconnect(); if (Math.abs(bar.offsetHeight + (parseFloat(window.getComputedStyle(bar).bottom) || 0) - high) > 2) { room(); move(); } }); w.observe(bar); }
}).observe(document.body, { childList: true });
// A date for people: "December 22", with the year only when it is not this one.
// The French letters, for keyboards that don't show them. They go into the field with this id, at the cursor, and the keyboard stays open.
const LETTERS = ['é', 'è', 'ê', 'à', 'ç', 'ô', 'î', 'ù', 'œ'], MARKS = ['â', 'û', 'É', 'À', '« ', ' »'];
export const accentBar = (id, long = false) => `<div class="accents" role="group" aria-label="French letters">${[...LETTERS, ...(long ? MARKS : [])].map(c => `<button type="button" data-into="${id}" data-l="${c}" lang="fr">${c.trim()}</button>`).join('')}</div>`;
document.addEventListener('pointerdown', e => { if (e.target.closest?.('[data-into]')) e.preventDefault(); });
document.addEventListener('click', e => {
  const b = e.target.closest?.('[data-into]'), f = b && document.getElementById(b.dataset.into); if (!f || f.disabled) return;
  f.setRangeText(b.dataset.l, f.selectionStart, f.selectionEnd, 'end'); f.focus({ preventScroll: true }); f.dispatchEvent(new Event('input', { bubbles: true }));
});
export const niceDay = d => { const [y, m, n] = String(d || '').split('-').map(Number); return n ? new Date(y, m - 1, n).toLocaleDateString('en-CA', { month: 'long', day: 'numeric', ...(y === new Date().getFullYear() ? {} : { year: 'numeric' }) }) : String(d || ''); };
export const fmtTime = s => { s = Math.max(0, Math.round(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
export const wc = t => (t.trim().match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) || []).length;
export const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const pick = a => a[Math.floor(Math.random() * a.length)];
// French text the learner can tap for a meaning (see tap.js).
export const fr = (s, tag = 'span', cls = '') => `<${tag} lang="fr" class="tapfr ${cls}">${esc(s)}</${tag}>`;
export const block = (href, ico, name, sub, k = '') => `<a class="block" ${k ? `data-k="${k}"` : ''} href="${href}"><span class="ico">${ico}</span><span class="grow"><b>${esc(name)}</b><span class="small muted">${sub}</span></span>›</a>`;
