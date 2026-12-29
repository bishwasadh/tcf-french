// The tables to look things up (#/charts/numbers, days, articles ...) and the list of all charts (#/charts), in one order.
// Every table is laid out the same: French with its sound line, English, a short tip. Tap a line to hear it, or Play for the whole table with time to repeat.
// Source: tools/tables-src.txt, then tools/build_tables.py. The alphabet and the vowels have their own page in js/charts.js.
import { C } from './content.js';
import { $, esc, render, onLeave } from './ui.js';
import { icon } from './icons.js';
import { pageThumb } from './art.js';
import { pronHtml, speedHtml } from './say.js';
import { zeroLessons } from './path.js';
import { sound, halt, wait } from './charts.js';

export const tables = () => C.v2.tables?.pages || [];
// [heading, [address, name, what is inside]]: null = name and line come from the table itself
const ORDER = [
  ['Letters and sounds', [['alphabet', 'The alphabet', '26 letters, each with a word'], ['vowels', 'The vowels', '6 letters you write, 16 sounds you say'], ['spelling'], ['#/tricky', 'Tricky letters', 'G and J, H, R, U, Q. Two minutes a day']]],
  ['Numbers and time', [['numbers'], ['days']]],
  ['Small words', [['articles'], ['pronouns'], ['mine'], ['questions'], ['small']]],
  ['Describing words and verbs', [['describing'], ['verbs'], ['#/verbs', 'All verbs', '65 verbs, seven times each']]],
];
const list = () => ORDER.map(([h, L]) => [h, L.map(([id, name, sub]) => { const t = tables().find(x => x.id === id); return { id, href: id[0] === '#' ? id : '#/charts/' + id, name: name || t?.name, sub: sub || t?.sub }; }).filter(x => x.name)]);
const line = x => `<li><a class="zrow" href="${x.href}"><span class="thumb">${pageThumb(x.href)}</span><span class="grow">${esc(x.name)}<span class="small muted sub">${esc(x.sub)}</span></span></a></li>`;
export function screenList() {
  render('Charts', `<section class="lead"><h2>Look it up, tap it, say it</h2><p>Everything basic in one place. The order is the order to learn it in, but you can open any page.</p></section>
    ${list().map(([h, L]) => `<section class="group"><h3>${h}</h3><ul class="rows list">${L.map(line).join('')}</ul></section>`).join('')}`, { back: '#/practice', tab: 'practice' });
}

// The letters the line is about, coloured: at the end of the word when they are there, else the first place in the last word.
const french = r => { if (!r.k) return esc(r.fr); const n = r.k.length, at = r.fr.endsWith(r.k) ? r.fr.length - n : r.fr.indexOf(r.k, r.fr.lastIndexOf(' ') + 1); return `${esc(r.fr.slice(0, at))}<mark>${esc(r.k)}</mark>${esc(r.fr.slice(at + n))}`; };
const turnOf = ms => Math.max(1400, Math.min(3400, ms * 1.2 + 500));
const lessonLink = id => { const n = zeroLessons().findIndex(l => l.id === id), z = zeroLessons()[n], g = !z && C.v2.grammar?.lessons.find(l => l.id === id); return z ? `<li><a href="#/zero/${id}">Lesson ${n + 1}: ${esc(z.title)}</a></li>` : g ? `<li><a href="#/lesson/${id}">Grammar: ${esc(g.title_en)}</a></li>` : ''; };

export function screenTable(id) {
  const g = tables().find(x => x.id === id); if (!g) return screenList();
  const own = list().flatMap(([, L]) => L).filter(x => x.href.startsWith('#/charts/')), at = own.findIndex(x => x.id === id), next = own[at + 1];
  let playing = null, run = 0;
  render(g.name, `<section class="lead"><h2>${esc(g.sub)}</h2><p>Tap a line to hear it. Play says a whole table and leaves you time to repeat.</p></section>${speedHtml()}
    ${g.tables.length > 2 ? `<nav class="chips tjump" aria-label="Tables on this page">${g.tables.map(t => `<button data-jump="${t.id}">${esc(t.name)}</button>`).join('')}</nav>` : ''}
    ${g.tables.map(t => `<section class="ctable" data-t="${t.id}"><div class="chead"><h3>${esc(t.name)}</h3><button class="cplay" data-play="${t.id}" aria-label="Play: ${esc(t.name)}"></button></div>${t.intro ? `<p class="muted">${esc(t.intro)}</p>` : ''}
      <div class="crows">${t.rows.map((r, i) => `<button class="crow" data-r="${i}"><span class="cfr"><b lang="fr">${french(r)}</b>${pronHtml(r.fr)}</span><span class="cen">${esc(r.en)}${r.tip ? `<small>${esc(r.tip)}</small>` : ''}</span></button>`).join('')}</div></section>`).join('')}
    <section class="group"><h3>Learn it step by step</h3><ul class="tlearn">${g.learn.map(lessonLink).join('')}${id === 'verbs' ? '<li><a href="#/verbs">All 65 verbs, seven times each</a></li>' : ''}</ul></section>
    ${next ? `<a class="btn wide" href="${next.href}">Next: ${esc(next.name)}</a>` : ''}<p class="small muted cnote">Most lines are said by our computer voices, some by a real person or by the voice of your device.</p>`, { back: '#/charts', tab: 'practice' });
  const rows = t => [...document.querySelectorAll(`[data-t="${t}"] .crow`)];
  const off = () => document.querySelectorAll('.crow.on,.ctable.playing').forEach(e => e.classList.remove('on', 'turning', 'playing'));
  const labels = () => document.querySelectorAll('[data-play]').forEach(b => { b.innerHTML = playing === b.dataset.play ? `${icon('stop')} Stop` : `${icon('play')} Play`; });
  const reset = () => { run++; halt(); off(); playing = null; labels(); };
  labels();
  document.querySelectorAll('[data-jump]').forEach(b => b.onclick = () => document.querySelector(`[data-t="${b.dataset.jump}"]`).scrollIntoView({ block: 'start', behavior: 'smooth' }));
  g.tables.forEach(t => rows(t.id).forEach((b, i) => b.onclick = async () => { reset(); const me = run; b.classList.add('on'); await sound(t.rows[i].fr); if (me === run) off(); }));
  document.querySelectorAll('[data-play]').forEach(b => b.onclick = async () => {
    const t = g.tables.find(x => x.id === b.dataset.play), same = playing === t.id; reset(); if (same) return;
    const me = run, els = rows(t.id); playing = t.id; labels(); els[0].closest('.ctable').classList.add('playing');
    for (let i = 0; i < els.length; i++) {
      els.forEach(e => e.classList.remove('on', 'turning')); els[i].classList.add('on'); els[i].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      const t0 = performance.now(); await sound(t.rows[i].fr); if (me !== run) return;
      const ms = turnOf(performance.now() - t0); els[i].style.setProperty('--ms', ms + 'ms'); els[i].classList.add('turning'); await wait(ms); if (me !== run) return;
    }
    reset();
  });
  onLeave(() => { run++; halt(); });
}
