// The path: the home screen. Everything in the app has one place on it, from the first sound to the exam.
// A lesson is a stop; the sentences, scenes and texts that use it are the stops right after it (their "after" in the data).
// Home shows circles for the parts, one big post for the next stop, and what follows. After the beginner course the stops are
// today's plan. The city (Progress, and after a lesson) has one window for every word of the course, lit when it was learned.
import { state, today, dayRec, save, daysBetween } from './store.js';
import { C } from './content.js';
import { $, esc, render, setCourse } from './ui.js';
import { icon } from './icons.js';
import { stopPicture, stopSpec, deckPicture } from './art.js';
import { art, stopPic, mark, ring } from './social.js';
import { speak, stop } from './speech.js';
import { zeroLessons, fromZero, stage } from './path.js';
import { lessonDone, roundsOf, wordLessons } from './learn.js';
import { leftHalfway } from './zero.js';
import { swipes } from './motion.js';
import { trickyDone } from './tricky.js';
import { middleLessons, middleParts } from './middle.js';
import { inHours, USUAL } from './dayplan.js';

export const DAY = 3;                                     // stops that keep the row of days
// Stops for today. With everything around it (hearing it again, words to review) a stop takes about ten minutes, so the time chosen in Profile decides: half an hour is 3 stops, two hours are 12.
export const goal = () => Math.max(DAY, Math.round((state.settings.dayMin || USUAL) / 10));
const KIND = { lesson: ['letters', 'Lesson, about 8 min'], words: ['cards', 'Your words, about 5 min'], build: ['pieces', 'Build sentences, 6 min'], scene: ['talk', 'A real scene, 6 min'], text: ['pen', 'Your own text, 5 min'], about: ['person', 'Your own answer, 10 min'], pairs: ['ear', 'Hear the difference, 3 min'], chart: ['sound', 'Hear a letter, tap it, 4 min'], tricky: ['loop', 'Daily drill, about 2 min'], listen: ['head', 'Listen in three steps, 5 min'], firstear: ['ear', 'First exam questions, 8 min'], reads: ['target', 'Read like in the exam, 6 min'], grammar: ['rule', 'Grammar, 6 min'], ask: ['mic', 'Ask out loud, 4 min'], almost: ['key', 'Words that look like English, 5 min'] };
const UNIT = l => l.unit.replace(/^\d+\. /, '');

// ---------- The order ----------
export function allStops() {
  const out = []; const add = (kind, id, title, href, date, l) => out.push({ kind, id, title, href, date: date || '', done: !!date, after: l.id, unit: UNIT(l) });
  const texts = Object.fromEntries(state.writings.filter(w => w.task === 'first').map(w => [w.prompt, w.date]));
  for (const l of zeroLessons()) {
    add('lesson', l.id, l.title, '#/zero/' + l.id, state.zero[l.id]?.date, l);
    if (l.id === 'n01') add('pairs', 'first', 'Which sound was it?', '#/pairs/first', roundsOf('pairs').filter(r => r.g === 'first').pop()?.date, l);
    if (l.id === 'z04' && C.v2.human) add('chart', 'alphabet', 'Find the letter', '#/charts/alphabet', roundsOf('chart').pop()?.date, l);
    for (const b of C.v2.blocks?.blocks || []) if (b.after === l.id) add('build', b.id, b.title, '#/build/' + b.id, state.build[b.id]?.date, l);
    for (const a of C.v2.almost?.lessons || []) if (a.after === l.id) add('almost', a.id, a.title, '#/almost/' + a.id, state.zero[a.id]?.date, l);
    for (const g of C.v2.grammar?.lessons || []) if (g.after === l.id) add('grammar', g.id, g.title_en, '#/lesson/' + g.id, state.grammar[g.id]?.date, l);
    for (const c of C.v2.ladder?.climbs || []) if (c.after === l.id) add('listen', c.id, c.title, '#/ladder/' + c.id, state.zero[c.id]?.date, l);
    for (const f of C.v2.firstear?.sets || []) if (f.after === l.id) add('firstear', f.id, f.title, '#/firstear/' + f.id, state.zero[f.id]?.date, l);
    for (const r of C.v2.readsteps?.steps || []) if (r.after === l.id) add('reads', r.id, r.title, '#/reads/' + r.id, state.zero[r.id]?.date, l);
    for (const s of C.v2.scenes?.scenes || []) if (s.after === l.id) add('scene', s.id, s.title, '#/scene/' + s.id, state.scenes[s.id]?.date, l);
    for (const a of C.v2.ask?.sets || []) if (a.after === l.id) add('ask', a.id, a.title, '#/ask/' + a.id, roundsOf('ask').filter(r => r.id === a.id).pop()?.date, l);
    for (const a of C.v2.about?.topics || []) if (a.after === l.id) add('about', a.id, a.title_en, '#/about/' + a.id, state.zero[a.id]?.date, l);
    for (const t of C.v2['first-texts']?.texts || []) if (t.after === l.id) add('text', t.id, t.title, '#/firsttext/' + t.id, texts[t.id], l);
  }
  return out;
}
// The next stop is the first one after the last finished one. It is only a suggestion: every stop opens at any time. Older stops that were skipped don't pull you back.
const skipKey = s => s.kind + '-' + s.id, skipped = s => !!state.skips?.[skipKey(s)];
export function nextStop(all = allStops()) {
  const last = all.reduce((a, s, i) => (s.done || skipped(s) ? i : a), -1);
  return all.slice(last + 1).find(s => !s.done) || all.find(s => !s.done) || null;
}
let waiting = () => 0, waitingWords = () => [];          // how many word cards wait today, and which (app.js knows)
export const countWords = (fn, list) => { waiting = fn; waitingWords = list; };
// What to do now, and what follows. First something new, then the daily things (words, the letter drill), then on along the road.
function ahead(all) {
  const s = nextStop(all), rest = all.slice(all.indexOf(s) + 1).filter(x => !x.done); if (!s) return { cur: null, next: [], at: null };
  const daily = [];
  if (!wordsDone(waiting())) daily.push({ kind: 'words', title: 'Words to review', sub: `${waiting()} waiting`, href: '#/words' });
  if (lessonDone('z04') && C.v2.human && !trickyDone()) daily.push({ kind: 'tricky', title: 'Tricky letters', href: '#/tricky' });
  const again = goal() >= 6 && !heardAgain() && againNow(); if (again) daily.push({ kind: 'ear', id: again.id, title: again.title, sub: 'Hear this lesson again, without looking, 5 min', href: '#/ear/' + again.id });
  return daily.length && stopsToday(all) ? { cur: daily[0], next: [s, ...daily.slice(1), ...rest], at: s } : { cur: s, next: [...daily, ...rest], at: s };
}
// Once a day a lesson from before today comes back for the ears only (js/ear.js), the oldest one first.
const againNow = () => wordLessons().find(l => state.zero[l.id] && state.zero[l.id].date < today() && !state.ear[l.id]), heardAgain = (day = today()) => Object.values(state.ear).some(e => e.date === day);
const wordsDone = left => !left || (dayRec().counts.words || 0) >= 10;
export const stopsOn = (day, all = allStops()) => all.filter(s => s.date === day).length + ((state.days[day]?.counts.words || 0) >= 10 ? 1 : 0) + (trickyDone(day) ? 1 : 0) + (heardAgain(day) ? 1 : 0);
export const stopsToday = all => stopsOn(today(), all);

// ---------- Lights: one for every word ----------
export function lights() {
  const seen = new Set(), on = new Set();
  for (const l of zeroLessons()) for (const it of l.kind === 'letter' ? l.phrases || [] : l.kind === 'dialog' ? [] : l.items) { seen.add(it.fr); if (state.zero[l.id]) on.add(it.fr); }
  if (!fromZero()) for (const w of C.words) if (state.cards[w.id] && seen.has(w.fr)) on.add(w.fr);
  return { on: on.size, all: seen.size };
}

// ---------- After a lesson, scene or text: what was won, and where the path goes ----------
export function finishHtml(newWords = 0) {
  const all = allStops(), n = stopsToday(all), A = stage() === 0 && ahead(all), i = placeOf(location.hash, all), after = i >= 0 && all.slice(i + 1).find(x => !x.done), s = A && (after && A.cur === A.at ? after : A.cur), of = goal(), full = n === of;
  const go = s ? `<a class="btn wide ${full ? '' : 'primary startbtn'}" href="${s.href}">${full ? 'One more: ' : 'Next: '}${esc(s.title)}</a>` : '';
  const home = `<a class="btn wide ${full || !s ? 'primary startbtn' : ''}" href="#/today">Back to your path</a>`;
  return `${newWords ? cityHtml({ fresh: newWords }) : ''}<p class="won">${newWords ? `<span class="lit"><i></i>${newWords} new lights in your city</span>` : ''}<span>${full ? `That was stop ${of} of ${of}. Your day is complete.` : n < of ? `Stop ${n} of ${of} today${n === DAY ? '. This day already counts for your row of days.' : ''}` : `${n} stops today`}</span></p><div class="ends">${full ? home + go : go + home}</div>`;
}

// ---------- The city: one window for every word ----------
const TOWN = [[34, .42], [30, .7, 1], [40, .56], [28, .86], [46, .8, 2], [32, 1, 3], [38, .6], [30, .74, 1], [36, .48], [42, .66, 2], [28, .9], [34, .54]];   // width, height (share), roof: 1 snow, 2 pointed, 3 mast
const WALL = ['#173b52', '#0f5b63', '#1d4c66', '#7a3a34', '#125a4a'];
function city(W, base, max, all, on, fresh) {
  const B = []; let x = 4; for (let i = 0; x < W - 14; i++) { const [w, h, r] = TOWN[i % TOWN.length]; const ww = Math.min(w, W - 4 - x); B.push({ x, w: ww, h: Math.round(max * h), r, i }); x += ww + 3; }
  const slots = p => B.flatMap(b => { const c = Math.floor((b.w - 5) / p), rows = Math.floor((b.h - 8) / (p * 1.3)); const m = (b.w - c * p + p * .4) / 2; return Array.from({ length: Math.max(0, c * rows) }, (_, k) => [b.x + m + (k % c) * p, base - 5 - p * .8 - Math.floor(k / c) * p * 1.3]); });
  let p = 16, S; do { p -= .25; S = slots(p); } while (S.length < all && p > 3.5);
  S = S.length > all ? S.filter((_, k) => Math.floor(k * all / S.length) !== Math.floor((k - 1) * all / S.length)).slice(0, all) : S;     // exactly one window for every word
  const w = (p * .58).toFixed(1), h = (p * .78).toFixed(1); const d = a => a.map(([x, y]) => `M${x.toFixed(1)} ${y.toFixed(1)}h${w}v${h}h-${w}z`).join('');
  const old = Math.max(0, on - fresh);
  return B.map(b => { const t = base - b.h, f = WALL[b.i % WALL.length];
    return `<path fill="${f}" d="M${b.x} ${t}h${b.w}V${base + 6}h-${b.w}z${b.r === 2 ? `M${b.x - 1} ${t}l${b.w / 2 + 1}-${b.w * .5}l${b.w / 2 + 1} ${b.w * .5}z` : ''}"/>${b.r === 2 ? `<path fill="none" stroke="#fff" stroke-width="3.500" stroke-linejoin="round" d="M${b.x - 2} ${t}l${b.w / 2 + 2}-${b.w * .5}l${b.w / 2 + 2} ${b.w * .5}"/>` : b.r ? `<path fill="#fff" d="M${b.x - 1} ${t - 3}h${b.w + 2}v4h-${b.w + 2}z"/>` : ''}${b.r === 3 ? `<path stroke="${f}" stroke-width="2.500" d="M${b.x + b.w / 2} ${t}v-16"/><circle cx="${b.x + b.w / 2}" cy="${t - 16}" r="2.600" fill="#ef5b3c"/>` : ''}`; }).join('')
    + `<path fill="#fff" fill-opacity=".2" d="${d(S.slice(on))}"/><path fill="#ffd34d" d="${d(S.slice(0, old))}"/>${S.slice(old, on).map((q, k) => `<path class="new" style="--n:${Math.min(k, 30)}" fill="#ffd34d" d="${d([q])}"/>`).join('')}`;
}
// The real-looking city (data/v2/city.json, made by tools/pictures/city.py): the same evening twice, every window dark and every window lit. The lit picture shows only through the windows of the words you know; the river below gets as bright as the city.
const RIVER = 548; let order = null;
function realCity(C, L, fresh, sweep) {
  const n = C.win.length / 4, key = i => (Math.imul(i + 1, 2654435761) >>> 0); order ||= Array.from({ length: n }, (_, i) => i).sort((a, b) => key(a) - key(b));      // here and there, always in the same order
  const all = L.on >= L.all, at = k => Math.floor(k * n / L.all), d = (a, b) => order.slice(a, b).map(i => { const [x, y, w, h] = C.win.slice(i * 4, i * 4 + 4); return `M${x} ${y}h${w}v${h}h-${w}z`; }).join('');
  const BANDS = 7, band = k => { const a = C.w / BANDS * k, b = C.w / BANDS * (k + 1); return all ? `M${a} 0h${C.w / BANDS + 1}v${RIVER}h-${C.w / BANDS + 1}z` : order.slice(0, at(L.on)).filter(i => C.win[i * 4] >= a && C.win[i * 4] < b).map(i => { const [x, y, w, h] = C.win.slice(i * 4, i * 4 + 4); return `M${x} ${y}h${w}v${h}h-${w}z`; }).join(''); };
  const old = Math.max(0, L.on - fresh), pic = (f, more) => `<image href="data/pic/live/${f}" width="${C.w}" height="${C.h}" ${more}/>`;
  if (sweep && L.on) { const B = Array.from({ length: BANDS }, (_, k) => band(k)); return `<defs>${B.map((p, k) => `<clipPath id="litB${k}"><path d="${p}"/></clipPath>`).join('')}<clipPath id="litRiver"><path d="M0 ${RIVER}h${C.w}v${C.h}H0z"/></clipPath></defs>${pic(C.off, 'data-city')}${pic(C.on, `clip-path="url(#litRiver)" opacity="${(L.on / L.all).toFixed(3)}"`)}${B.map((p, k) => (p ? `<g class="litband" style="--i:${k}">${pic(C.on, `clip-path="url(#litB${k})"`)}</g>` : '')).join('')}`; }      // Progress: the windows light up from left to right
  return `<defs><clipPath id="litOld"><path d="${d(0, at(old))}"/></clipPath><clipPath id="litNew"><path d="${d(at(old), at(L.on))}"/></clipPath><clipPath id="litRiver"><path d="M0 ${RIVER}h${C.w}v${C.h}H0z"/></clipPath></defs>${pic(C.off, 'data-city')}${all && !fresh ? pic(C.on, '') : `${pic(C.on, `clip-path="url(#litRiver)" opacity="${(L.on / L.all).toFixed(3)}"`)}${pic(C.on, 'clip-path="url(#litOld)"')}${fresh ? `<g class="litnew">${pic(C.on, 'clip-path="url(#litNew)"')}</g>` : ''}`}`;
}
// Not there (offline, never loaded before): the drawn city.
globalThis.document?.addEventListener('error', e => { const i = e.target; if (!i.matches?.('image[data-city]')) return; C.v2.city = null; const b = i.closest('.citybox'); if (b) b.outerHTML = cityHtml({ tall: true }); }, true);
// The picture of your city. fresh = how many windows light up now.
export function cityHtml({ fresh = 0, tall = false, sweep = false } = {}) {
  const wide = innerWidth >= 700, W = wide ? 640 : innerWidth, H = tall ? Math.round(Math.min(230, W * .5)) : 150, L = lights(), base = H - 18, R = C.v2.city, label = `role="img" aria-label="Your city: ${L.on} of ${L.all} words learned, every word lights windows"`;
  if (R) return `<div class="citybox real" ${label}><svg viewBox="0 0 ${R.w} ${R.h}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${realCity(R, L, Math.min(fresh, L.on), sweep)}</svg></div>`;
  return `<div class="citybox" style="height:${H}px" ${label}><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path fill="var(--a-sky)" d="M0 0h${W}v${H}H0z"/><circle cx="${W * .8}" cy="${H * .24}" r="${H * .13}" fill="var(--a-sun)"/><path fill="var(--a-far)" d="M0 ${base}v-${H * .3}c${W * .2}-30 ${W * .34}-16 ${W * .5}-6s${W * .3}-16 ${W * .5}-8v${H * .4}z"/>${city(W, base, H * .66, L.all, L.on, Math.min(fresh, L.on))}<path fill="var(--bg)" d="M0 ${base + 2}q${W * .25}-9 ${W * .5}-2t${W * .5}-3V${H}H0z"/></svg></div>`;
}

// ---------- Home ----------
const SHORT = { 'Alphabet and sounds': 'Alphabet' }, FACE = [['aa', 'teal'], ['p2', 'red'], ['family', 'sun'], ['mug', 'leaf']];
const snowfall = () => `<div class="snow">${Array.from({ length: 10 }, (_, i) => { const a = k => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); }; return `<i style="left:${Math.round(a(5) * 100)}%;--d:${(9 + a(2) * 7).toFixed(1)}s;--w:-${(a(9) * 16).toFixed(1)}s;--s:${i % 3 ? 4 : 6}px"></i>`; }).join('')}</div>`;
const OUTSIDE = new Set(['hills', 'street', 'night']);
// The first word of a lesson, to read on its picture and to hear.
const wordOf = s => { const l = s.kind === 'lesson' && zeroLessons().find(x => x.id === s.id); if (!l || l.kind === 'letter') return ''; const w = l.items.find(it => it.fr.length < 15 && !/[/,(]/.test(it.fr)); return w?.fr || ''; };
const units = () => { const m = new Map(); allStops().forEach(s => { if (!m.has(s.unit)) m.set(s.unit, []); m.get(s.unit).push(s); }); return [...m].map(([name, stops], i) => ({ name, stops, n: i + 1, done: stops.filter(s => s.done).length, face: FACE[i % 4] })); };
export const unitOf = id => units().find(u => u.stops.some(s => s.id === id));

function stories(now, today, fresh) {
  const U = units(), M = middleLessons(), st = stage(); const one = (href, r, face, label, on = false) => `<a class="stry ${on ? 'on' : ''}" href="${href}"><span class="rg">${r}${face}</span>${esc(label)}</a>`;
  return `<nav class="stories" aria-label="The parts of your path"><a class="stry day" href="#/progress" aria-label="${today[0]} of ${today[1]} today"><span class="rg">${ring(Math.min(today[0], today[1]), today[1], fresh)}<span class="n">${today[0]}<small>of ${today[1]}</small></span></span>Today</a>
    ${U.map(u => one('#/unit/' + u.n, ring(u.done, u.stops.length, fresh && u.name === now), art(...u.face), SHORT[u.name] || u.name, u.name === now)).join('')}
    ${M.length ? one('#/middle', ring(M.filter(l => state.zero[l.id]).length, M.length, fresh && st === 1), art('city', 'blue'), 'Everyday', st === 1) : ''}${C.v2.stories ? one('#/story', ring(C.v2.stories.chapters.filter(c => state.zero[c.id]).length, C.v2.stories.chapters.length), art('book', 'pink'), 'Stories') : ''}${one('#/tests', ring(0, 4), art('exam', 'sand'), 'The exam', st === 2)}</nav>`;
}
// Where a thing belongs: its part of the path, or "Every day" for the words and letters that come back. It stands over its own picture.
const DAYFACE = { words: ['cards', 'sun', 'The words you have met', '#/wordlist'], tricky: ['lips', 'pink', 'Sounds that are hard at first', '#/charts'], ear: ['head', 'teal', 'An older lesson, for your ears', '#/ear'] };
function whereOf(s) {
  const D = DAYFACE[s.kind]; if (D) return { face: art(D[0], D[1]), name: 'Every day', sub: D[2], href: D[3] };
  const U = units().find(u => u.name === s.unit), k = U ? U.stops.findIndex(x => x.id === s.id && x.kind === s.kind) : -1; return U ? { face: art(...U.face), name: U.name, sub: `Stop ${k + 1} of ${U.stops.length}`, href: '#/unit/' + U.n } : { face: art('road', 'leaf'), name: 'Your path', sub: '', href: '#/zero' };
}
// One of the things to do now: where it belongs, its picture, its name, one button. Up to three of them lie side by side and are swiped like pictures in a post.
function slide(c, i, n, at, extra) {
  const word = wordOf(c), half = c.kind === 'lesson' && leftHalfway(c.id), small = half ? 'Carry on where you stopped' : c.sub || KIND[c.kind]?.[1] || '';
  return `<article class="post" ${n > 1 ? `aria-label="${i + 1} of ${n}"` : ''}><div class="who"><a class="thumb" href="${at.href}" aria-label="${esc(at.name)}">${at.face.replace(/^<span class="thumb ">|<\/span>$/g, '')}</a><div><b>${esc(at.name)}</b><small>${esc(at.sub)}</small></div><a class="more" href="${at.href}">See all</a></div>
      <a class="pic" ${i ? '' : 'id="goPic"'} href="${c.href}" aria-label="${esc(c.title)}">${(c.kind === 'words' && deckPicture(waitingWords(), { foot: true })) || stopPicture(c, { foot: true })}${OUTSIDE.has(stopSpec(c)[0]) ? snowfall() : ''}${n > 1 ? `<span class="ofall" aria-hidden="true">${i + 1}/${n}</span>` : ''}</a>
      <div class="txt">${word ? `<b class="pword ${word.length > 12 ? 'long' : ''}" lang="fr">${esc(word)}</b>` : ''}<h2>${esc(c.title)}</h2><p>${esc(small)}</p></div>
      <div class="act"><a class="btn primary" ${i ? '' : 'id="goNow"'} href="${c.href}">${half ? 'Carry on' : c.kind === 'feed' ? 'Open the Feed' : 'Start'}</a>${word ? `<button ${i ? '' : 'id="hearWord"'} data-hearword="${esc(word)}" aria-label="Listen to ${esc(word)}">${icon('sound')}</button>` : ''}</div>${extra}</article>`;
}
// The first three days of a new part: what is different now, and what to do with it.
function newPart(st) {
  if (!st || !fromZero()) return ''; const from = st === 1 ? zeroLessons().map(l => state.zero[l.id]?.date || '').sort().at(-1) : state.stage2At; if (!from || daysBetween(from, today()) > 2) return '';
  return `<div class="note newpart"><b>${st === 1 ? 'You finished the beginner course' : 'First practice is done'}</b><p>${st === 1 ? 'From now on your day is a list: one everyday lesson, your words, and a little of every part of the exam.' : 'Now the full training begins: longer texts, writing and speaking, and a full mock test every fourth weekend.'} Start at the top. When your time is over, stop. What is left comes back tomorrow.</p></div>`;
}
// plan = today's plan (only used after the beginner course), as [{ title, sub, icon, href, done, kind, id }].
// A thing with more = true did not fit into the time of the day (dayplan.js); it waits under "If you have more time" and counts like any other when it is done.
export function screenHome({ plan, length, firstTime, onKnow, notice }) {
  const st = stage(); let cur, next, where, reel, today, key, more = [], minutes = 0, left3 = false;
  if (st === 0) {
    const all = allStops(), n = stopsToday(all), A = ahead(all); cur = A.cur; const U = units().find(u => u.name === A.at.unit);
    where = whereOf({ unit: U.name, id: A.at.id, kind: A.at.kind });
    // The next new thing is always the first card, so you see how to go forward. What comes back every day stands beside it.
    const line = [...new Set([A.at, cur, ...A.next])]; today = [n, goal()]; reel = line.slice(0, 3); next = line.slice(3, 9); key = all.filter(s => s.done).length;
  } else {
    const need = plan.filter(b => !b.more).length, ready = Math.min(need, plan.filter(b => b.done).length), full = ready >= need, left = full ? [] : plan.filter(b => !b.done && !b.more); cur = left[0] || { title: 'Done for today', sub: 'Relax with the Feed', kind: 'feed', href: '#/feed' }; reel = left.length ? left.slice(0, 3) : [cur]; left3 = left.length > 3;
    where = { face: art(st === 1 ? 'city' : 'exam', st === 1 ? 'blue' : 'sand'), name: st === 1 ? 'First real practice' : 'The exam', sub: `${ready} of ${need} done today${left.length ? `, about ${inHours(left.reduce((a, b) => a + (b.min || 0), 0))}` : ''}`, href: st === 1 ? '#/middle' : '#/tests' };
    today = [ready, need]; next = [...left.slice(3), ...plan.filter(b => b.done)]; more = plan.filter(b => !b.done && (full || b.more)); minutes = left.slice(3).reduce((a, b) => a + (b.min || 0), 0); key = today[0] + '-' + Object.keys(state.zero).length;
  }
  // Was something finished since you were last here? Then the new piece of the ring is drawn.
  let was = null; try { was = localStorage.getItem('tcf-french-ring'); localStorage.setItem('tcf-french-ring', key); } catch { }
  const full = st === 0 ? today[0] >= today[1] : false;
  const item = s => `<li><a class="zrow ${s.done ? 'did' : ''}" href="${s.href}">${stopPic(s, mark(s.done))}<span class="grow">${esc(s.title)}<span class="small muted sub">${esc(s.done ? 'Done' : s.sub || KIND[s.kind]?.[1] || '')}</span></span></a></li>`;
  render('TCF French', `<div class="home">${stories(where.name, today, was !== null && was !== String(key))}${newPart(st)}
    <div class="lane"><div class="reel" ${reel.length > 1 ? 'tabindex="0" role="group" aria-label="What you can do now. Swipe for the next one"' : ''}>${reel.map((c, i) => slide(c, i, reel.length, st && !DAYFACE[c.kind] ? where : whereOf(c), i ? '' : `${firstTime ? '<p class="txt small"><a href="#" id="notZero">I already know some French</a></p>' : ''}${notice || ''}`)).join('')}</div>${reel.length > 1 ? `<div class="dots">${reel.map((c, i) => `<button data-slide="${i}" class="${i ? '' : 'on'}" aria-label="Show number ${i + 1}: ${esc(c.title)}"><i></i></button>`).join('')}</div>` : ''}</div>
    <section class="group">${full ? `<div class="daydone">${art('medal', 'sun')}<span><b>Your ${today[1]} stops for today are done</b>You can stop here, or do one more.</span></div>` : ''}${next.length ? `<h3>${st ? `${left3 ? 'After that' : 'Today'}${minutes ? ` <span class="muted">about ${inHours(minutes)}</span>` : ''}` : 'After that'}</h3><ul class="rows">${next.map(item).join('')}</ul>` : ''}${more.length ? `<h3>If you have more time</h3><ul class="rows" id="moreTime">${more.map(item).join('')}</ul><p class="small muted">Your day is set to ${esc(length || '2 hours')}. <a href="#/settings/time">Change it</a></p>` : ''}${st === 0 && !full ? `<p class="small muted">Your day is set to ${esc(length || '2 hours')}: ${today[1]} stops. <a href="#/settings/time">Change it</a></p>` : ''}<a class="btn wide" href="#/zero">See the whole path</a></section></div>`, { tab: 'today' });
  document.querySelectorAll('[data-hearword]').forEach(b => b.onclick = () => { stop(); speak(b.dataset.hearword, { rate: .85 }); }); swipes($('.reel'), $('.dots'));
  if ($('#notZero')) $('#notZero').onclick = e => { e.preventDefault(); onKnow(); };
}

// ---------- One part, and the whole path as a list ----------
const stopRow = (s, next) => { const nx = s === next, lesson = s.kind === 'lesson', d = lesson && state.zero[s.id];
  return `<li class="${s.done ? 'ok' : nx ? 'nx' : ''} ${lesson ? '' : 'mini'}"><a href="${s.href}" ${nx ? 'aria-current="step"' : ''}>${stopPic(s, mark(s.done))}<span class="grow">${esc(s.title)}<span class="small muted sub">${nx ? 'Your next stop' : d ? `${d.right} of ${d.of} right` : KIND[s.kind][1]}</span></span></a></li>`; };
export function screenUnit(n) {
  const U = units(), u = U[n - 1]; if (!u) { screenWholeRoad(); return; } const all = allStops(), nx = stage() === 0 ? nextStop(all) : null, next = nx && u.stops.find(s => s.id === nx.id && s.kind === nx.kind);
  const lead = next || u.stops.find(s => s.kind === 'lesson');
  render(u.name, `<div class="unitcover">${stopPicture(u.stops.filter(s => s.kind === 'lesson')[Math.min(4, u.stops.length - 1)] || lead, { foot: true })}</div><section class="unithead"><h2>${esc(u.name)}</h2><p>${u.done} of ${u.stops.length} stops done</p><div class="meter"><i style="width:${(u.done / u.stops.length * 100).toFixed(1)}%"></i></div>${next ? `<a class="btn primary wide startbtn" href="${next.href}">${u.done ? 'Next' : 'Start'}: ${esc(next.title)}</a>` : ''}</section>
    <section class="line-map"><ol>${u.stops.map(s => stopRow(s, next)).join('')}</ol></section><a class="btn wide" href="#/zero">See the whole path</a>`, { back: '#/today', tab: 'today' });
}
export function screenWholeRoad() {
  const all = allStops(), next = stage() === 0 ? nextStop(all) : null, U = units(), L = zeroLessons();
  const nx = next && all.find(s => s === next), same = s => (nx && s.id === nx.id && s.kind === nx.kind ? s : null);
  const part = u => `<section class="line-map"><h3>${esc(u.name)}<span class="muted">${u.done} of ${u.stops.length}</span></h3><ol>${u.stops.map(s => stopRow(s, same(s))).join('')}</ol></section>`;
  const st = stage();
  render('The whole path', `<section class="lead"><h2>${next ? `${L.filter(l => state.zero[l.id]).length} of ${L.length} lessons done` : 'You finished the course'}</h2></section>${U.map(part).join('')}${middleParts(U.length + 1)}
    <section class="line-map"><h3>The exam</h3><ol><li class="${st > 1 ? 'ok' : st === 1 ? 'nx' : ''}"><a href="#/road">${art('city', 'blue', mark(st > 1))}<span class="grow">First real practice</span></a></li><li class="${st > 1 ? 'nx' : ''}"><a href="#/road">${art('exam', 'sand')}<span class="grow">Full training and mock tests</span></a></li></ol></section>`, { back: '#/today', tab: 'today' });
  if (all.some(s => s.done)) document.querySelector('.line-map .nx')?.scrollIntoView({ block: 'center' });
}

// ---------- Forward and back, on every step of the course ----------
// Owner, 2026-12-25: "do not lock anything. I should be able to go forward or back, based on what I like." So the line under the header is there from the
// first second of a step, not only after its end. A step you go past stays open and is not counted as done; the path then suggests the one after it.
// Going back takes that note away again, so the path suggests the step you went back to.
const DAILY = h => h === '#/words' || h === '#/tricky' || h.startsWith('#/ear/');
const placeOf = (hash, all) => all.findIndex(s => hash === s.href || hash.startsWith(s.href + '/'));
function courseBar(hash) {
  if (!C.v2?.zero || stage() !== 0) return '';
  const all = allStops(), i = placeOf(hash, all), daily = DAILY(hash); if (i < 0 && !daily) return '';
  const u = i < 0 ? [] : all.filter(s => s.unit === all[i].unit), chev = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  // ‹ 16 of 32 › in the header, in the place of the flame. The number opens the list of this part, to jump anywhere. "Step back" and "Next step" stand beside the arrows where there is room.
  return `${i > 0 ? `<button data-course="back" aria-label="Back to the step before: ${esc(all[i - 1].title)}" title="Step back">${chev('M14.5 6.5 9 12l5.5 5.5')}<span class="w">Step back</span></button>` : ''}
    ${daily ? '<b class="n">Every day</b>' : `<a class="n" href="#/unit/${units().findIndex(x => x.name === all[i].unit) + 1}" title="All steps of this part"><span class="w">Step </span>${u.indexOf(all[i]) + 1} of ${u.length}</a>`}
    ${i === all.length - 1 ? '' : `<button data-course="on" aria-label="${daily ? 'On to the next step' : `On to the next step: ${esc(all[i + 1].title)}`}" title="Next step"><span class="w">Next step</span>${chev('M9.5 6.5 15 12l-5.5 5.5')}</button>`}`;
}
setCourse(courseBar);
document.addEventListener('click', e => {
  const b = e.target.closest?.('[data-course]'); if (!b) return; e.preventDefault(); stop();
  const all = allStops(), i = placeOf(location.hash, all), s = all[i], way = b.dataset.course; state.skips ||= {};
  if (way === 'path') { location.hash = '#/today'; return; }
  if (way === 'back') { const t = all[i - 1]; delete state.skips[skipKey(t)]; if (s) delete state.skips[skipKey(s)]; save(); location.hash = t.href; return; }
  if (!s) { location.hash = (nextStop(all) || { href: '#/today' }).href; return; }
  if (!s.done) state.skips[skipKey(s)] = { date: today() }; save(); location.hash = all[i + 1].href;
});
