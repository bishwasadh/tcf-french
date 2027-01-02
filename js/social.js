// Small pieces of the Social look that several screens use: round pictures, rings, the voice message, the finished page.
import { state } from './store.js';
import { icon } from './icons.js';
import { thumb, stopThumb, wordThumb } from './art.js';
import { esc } from './ui.js';
import { speak, stop } from './speech.js';
import { hop } from './motion.js';

// A small picture. mark: 'ok' puts a tick on it.
export const pic = (svg, cls = '') => `<span class="thumb ${cls}">${svg}</span>`;
export const art = (name, tint, cls = '', o) => pic(thumb(name, tint, o), cls);
export const stopPic = (s, cls = '') => pic(stopThumb(s), cls);
export const mark = done => (done ? 'ok' : '');

// The ring: one piece for each stop. More than 14 stops share pieces, so they never get too thin to see.
export function ring(done, of, fresh = false) {
  const n = Math.max(1, Math.min(14, of)), C = 2 * Math.PI * 34, seg = C / n, gap = n > 1 ? 5.5 : 0, full = done / Math.max(1, of) * n; let s = '';
  for (let i = 0; i < n; i++) {
    const len = seg - gap, k = Math.max(0, Math.min(1, full - i)), at = (-seg * i).toFixed(2);
    s += `<circle class="a" cx="38" cy="38" r="34" stroke-dasharray="${len.toFixed(2)} ${(C - len).toFixed(2)}" stroke-dashoffset="${at}"/>`;
    if (k > .04) s += `<circle class="b ${fresh && i === Math.ceil(full) - 1 ? 'fresh' : ''}" cx="38" cy="38" r="34" stroke-dasharray="${(len * k).toFixed(2)} ${(C - len * k).toFixed(2)}" stroke-dashoffset="${at}"/>`;
  }
  return `<svg viewBox="0 0 76 76" aria-hidden="true">${s}</svg>`;
}

// A question by ear looks like a voice message from the person who speaks. The ids are the ones every screen already uses.
const BARS = [8, 16, 24, 30, 20, 12, 18, 28, 22, 14, 26, 16, 8];
export const waves = () => `<span class="wv" aria-hidden="true">${BARS.map((h, k) => `<i style="--h:${h};--k:${k}"></i>`).join('')}</span>`;
export const voiceMsg = () => `<div class="row hearrow vmsg">${art(state.settings.teacher === 'm' ? 'p7' : 'p2', state.settings.teacher === 'm' ? 'sun' : 'red')}<div class="bubble"><button class="primary" id="hear" aria-label="Listen again"><span class="play">${icon('play')}</span>${waves()}</button><button id="slow">Slower</button></div></div>`;

// The top of a finished page: the picture in a ring that fills up to your score. "2 of 8 right" gets no flying paper (celebrate() in js/motion.js): that would feel like a joke.
export function finTop({ picture = '', right = 1, of = 1, title, text = '', quiet = false }) {
  const C = 2 * Math.PI * 66, p = of ? right / of : 1;
  return `<div class="finring"${quiet || p < .5 && /of \d+ right/.test(title) ? ' data-quiet' : ''}><svg viewBox="0 0 148 148" aria-hidden="true"><circle class="a" cx="74" cy="74" r="66"/><circle class="b" cx="74" cy="74" r="66" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - p)).toFixed(1)}" style="--c:${C.toFixed(1)}"/></svg>${picture}<div class="bigicon">${icon('check')}</div></div><h2>${title}</h2>${text ? `<p class="muted">${text}</p>` : ''}`;
}
export const nums = L => `<div class="nums">${L.map(([n, t, href]) => `<${href ? `a href="${href}"` : 'span'}><b>${n}</b>${t}</${href ? 'a' : 'span'}>`).join('')}</div>`;
// Words as a wall of pictures. Tap one to hear it: wireWall(view) after render().
export const wordWall = list => `<div class="wgrid" lang="fr">${list.map(it => { const a = wordThumb(it); return `<button data-hearw="${esc(it.fr)}">${a ? `${a}<span class="w">${esc(it.fr)}</span>` : `<span class="noart">${esc(it.fr)}</span>`}</button>`; }).join('')}</div>`;
export const wireWall = root => root.querySelectorAll('[data-hearw]').forEach(b => b.onclick = () => { stop(); hop(b.firstElementChild); speak(b.dataset.hearw, { rate: .85 }); });
// Long lists of words draw their small pictures only when they come near the screen. Returns a function that stops the watching.
export function lazyArt(root) {
  const L = root.querySelectorAll('[data-art]'), put = s => { s.innerHTML = wordThumb({ fr: s.dataset.art, en: s.dataset.en }); };
  if (!('IntersectionObserver' in window)) { L.forEach(put); return () => { }; }
  const o = new IntersectionObserver(E => E.forEach(e => { if (e.isIntersecting) { put(e.target); o.unobserve(e.target); } }), { rootMargin: '400px' }); L.forEach(s => o.observe(s)); return () => o.disconnect();
}
// Under a text you write: a line that fills up to the right length. It turns green between min and max.
export const wordBar = (min, max) => { const top = max * 1.12; return `<div class="wline" aria-hidden="true" data-min="${min}" data-max="${max}" style="--a:${(min / top * 100).toFixed(1)}%;--b:${(max / top * 100).toFixed(1)}%"><i></i></div>`; };
export function fillBar(n) { const b = document.querySelector('#view .wline'); if (!b) return; const min = +b.dataset.min, max = +b.dataset.max; b.style.setProperty('--p', Math.min(1, n / (max * 1.12)).toFixed(3)); b.classList.toggle('good', n >= min && n <= max); b.classList.toggle('over', n > max); }
// A finished page: fin({ stop: { kind, id }, right, of, title, text, n: [[number, label, href]], skipped: how many questions were passed }), then what comes next.
export const fin = ({ stop: s, right = 1, of = 1, title, text = '', n = [], skipped = 0 }) => { const quiet = !right && skipped >= of; if (quiet) { title = 'You skipped these questions'; text = 'Nothing was marked, and a result from before stays. Come back to them whenever you like.'; } const N = skipped ? [...n, [skipped, 'skipped']] : n; return `<section class="fin">${finTop({ picture: stopPic(s), right, of, title, text, quiet })}${N.length ? nums(N) : ''}</section>`; };
