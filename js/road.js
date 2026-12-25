// The road: the home screen. Everything in the app has one place on it, from the first sound to the exam.
// A lesson is a stop; the sentences, scenes and texts that use it are the stops right after it (their "after" in the data).
// After the beginner course the stops are today's plan. The city at the end has one window for every word of the course,
// and a window is lit when its word was learned.
import { state, today, dayRec } from './store.js';
import { C } from './content.js';
import { $, esc, render, toast } from './ui.js';
import { calm, diveInto, sparks } from './motion.js';
import { icon } from './icons.js';
import { zeroLessons, fromZero, stage } from './path.js';
import { lessonDone, roundsOf } from './learn.js';
import { leftHalfway } from './zero.js';
import { trickyDone } from './tricky.js';
import { middleLessons, middleParts } from './middle.js';

export const DAY = 3;                                     // stops that make a full day
const KIND = { lesson: ['letters', 'Lesson, about 8 min'], words: ['cards', 'Your words, about 5 min'], build: ['pieces', 'Build sentences, 6 min'], scene: ['talk', 'A real scene, 6 min'], text: ['pen', 'Your own text, 5 min'], pairs: ['ear', 'Hear the difference, 3 min'], chart: ['sound', 'Hear a letter, tap it, 4 min'], tricky: ['loop', 'Daily drill, about 2 min'], listen: ['head', 'Listen in three steps, 5 min'], grammar: ['rule', 'Grammar, 6 min'], ask: ['mic', 'Ask out loud, 4 min'] };
const UNIT = l => l.unit.replace(/^\d+\. /, '');

// ---------- The order ----------
export function allStops() {
  const out = []; const add = (kind, id, title, href, date, l) => out.push({ kind, id, title, href, date: date || '', done: !!date, after: l.id, unit: UNIT(l), open: kind === 'lesson' || lessonDone(l.id) });
  const texts = Object.fromEntries(state.writings.filter(w => w.task === 'first').map(w => [w.prompt, w.date]));
  for (const l of zeroLessons()) {
    add('lesson', l.id, l.title, '#/zero/' + l.id, state.zero[l.id]?.date, l);
    if (l.id === 'n01') add('pairs', 'first', 'Which sound was it?', '#/pairs/first', roundsOf('pairs').filter(r => r.g === 'first').pop()?.date, l);
    if (l.id === 'z04' && C.v2.human) add('chart', 'alphabet', 'Find the letter', '#/charts/alphabet', roundsOf('chart').pop()?.date, l);
    for (const b of C.v2.blocks?.blocks || []) if (b.after === l.id) add('build', b.id, b.title, '#/build/' + b.id, state.build[b.id]?.date, l);
    for (const g of C.v2.grammar?.lessons || []) if (g.after === l.id) add('grammar', g.id, g.title_en, '#/lesson/' + g.id, state.grammar[g.id]?.date, l);
    for (const c of C.v2.ladder?.climbs || []) if (c.after === l.id) add('listen', c.id, c.title, '#/ladder/' + c.id, state.zero[c.id]?.date, l);
    for (const s of C.v2.scenes?.scenes || []) if (s.after === l.id) add('scene', s.id, s.title, '#/scene/' + s.id, state.scenes[s.id]?.date, l);
    for (const a of C.v2.ask?.sets || []) if (a.after === l.id) add('ask', a.id, a.title, '#/ask/' + a.id, roundsOf('ask').filter(r => r.id === a.id).pop()?.date, l);
    for (const t of C.v2['first-texts']?.texts || []) if (t.after === l.id) add('text', t.id, t.title, '#/firsttext/' + t.id, texts[t.id], l);
  }
  return out;
}
// The next stop is the first open one after the last finished one. Older stops that were skipped stay open, but don't pull you back.
export function nextStop(all = allStops()) {
  const last = all.reduce((a, s, i) => (s.done ? i : a), -1);
  return all.slice(last + 1).find(s => !s.done) || all.find(s => !s.done) || null;
}
let waiting = () => 0;                                   // how many word cards wait today (app.js knows)
export const countWords = fn => { waiting = fn; };
// What to do now, and what follows. First something new, then the daily things (words, the letter drill), then on along the road.
function ahead(all) {
  const s = nextStop(all), rest = all.slice(all.indexOf(s) + 1).filter(x => !x.done); if (!s) return { cur: null, next: [], at: null };
  const daily = [];
  if (!wordsDone(waiting())) daily.push({ kind: 'words', title: 'Words to review', sub: `${waiting()} waiting`, href: '#/words' });
  if (lessonDone('z04') && C.v2.human && !trickyDone()) daily.push({ kind: 'tricky', title: 'Tricky letters', href: '#/tricky' });
  return daily.length && stopsToday(all) ? { cur: daily[0], next: [...daily.slice(1), s, ...rest], at: s } : { cur: s, next: [...daily, ...rest], at: s };
}
const wordsDone = left => !left || (dayRec().counts.words || 0) >= 10;
export const stopsOn = (day, all = allStops()) => all.filter(s => s.date === day).length + ((state.days[day]?.counts.words || 0) >= 10 ? 1 : 0) + (trickyDone(day) ? 1 : 0);
export const stopsToday = all => stopsOn(today(), all);

// ---------- Lights: one for every word ----------
export function lights() {
  const seen = new Set(), on = new Set();
  for (const l of zeroLessons()) for (const it of l.kind === 'letter' ? l.phrases || [] : l.kind === 'dialog' ? [] : l.items) { seen.add(it.fr); if (state.zero[l.id]) on.add(it.fr); }
  if (!fromZero()) for (const w of C.words) if (state.cards[w.id] && seen.has(w.fr)) on.add(w.fr);
  return { on: on.size, all: seen.size };
}

// ---------- After a lesson, scene or text: what was won, and where the road goes ----------
export function finishHtml(newWords = 0) {
  const all = allStops(), n = stopsToday(all), s = stage() === 0 && ahead(all).cur; const full = n === DAY;
  const go = s ? `<a class="btn wide ${full ? '' : 'primary startbtn'}" href="${s.href}">${full ? 'One more: ' : 'Next: '}${esc(s.title)}</a>` : '';
  const home = `<a class="btn wide ${full || !s ? 'primary startbtn' : ''}" href="#/today">Back to the road</a>`;
  return `<p class="won">${newWords ? `<span class="lit">${'<i></i>'.repeat(3)} ${newWords} new lights in your city</span>` : ''}<span>${full ? `That was stop ${DAY} of ${DAY}. Your day is complete.` : n < DAY ? `Stop ${n} of ${DAY} today` : `${n} stops today`}</span></p><div class="ends">${full ? home + go : go + home}</div>`;
}

// ---------- The picture ----------
const at = (n, k) => { const v = Math.sin(n * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
const TOWN = [[34, .42], [30, .7, 1], [40, .56], [28, .86], [46, .8, 2], [32, 1, 3], [38, .6], [30, .74, 1], [36, .48], [42, .66, 2], [28, .9], [34, .54]];   // width, height (share), roof: 1 snow, 2 pointed, 3 mast
function city(W, base, max, all, on, fresh) {
  const B = []; let x = 4; for (let i = 0; x < W - 14; i++) { const [w, h, r] = TOWN[i % TOWN.length]; const ww = Math.min(w, W - 4 - x); B.push({ x, w: ww, h: Math.round(max * h), r, i }); x += ww + 3; }
  const slots = p => B.flatMap(b => { const c = Math.floor((b.w - 5) / p), rows = Math.floor((b.h - 8) / (p * 1.3)); const m = (b.w - c * p + p * .4) / 2; return Array.from({ length: Math.max(0, c * rows) }, (_, k) => [b.x + m + (k % c) * p, base - 5 - p * .8 - Math.floor(k / c) * p * 1.3]); });
  let p = 16, S; do { p -= .25; S = slots(p); } while (S.length < all && p > 3.5);
  S = S.length > all ? S.filter((_, k) => Math.floor(k * all / S.length) !== Math.floor((k - 1) * all / S.length)).slice(0, all) : S;     // exactly one window for every word
  const w = (p * .58).toFixed(1), h = (p * .78).toFixed(1); const d = a => a.map(([x, y]) => `M${x.toFixed(1)} ${y.toFixed(1)}h${w}v${h}h-${w}z`).join('');
  const old = Math.max(0, on - fresh);
  return B.map(b => { const t = base - b.h, f = b.i % 3 ? '#282658' : '#332e69';
    return `<path fill="${f}" d="M${b.x} ${t}h${b.w}V${base + 6}h-${b.w}z${b.r === 2 ? `M${b.x - 1} ${t}l${b.w / 2 + 1}-${b.w * .5}l${b.w / 2 + 1} ${b.w * .5}z` : ''}"/>${b.r === 2 ? `<path fill="none" stroke="#efeafc" stroke-width="3.500" stroke-linejoin="round" d="M${b.x - 2} ${t}l${b.w / 2 + 2}-${b.w * .5}l${b.w / 2 + 2} ${b.w * .5}"/>` : b.r ? `<path fill="#efeafc" d="M${b.x - 1} ${t - 3}h${b.w + 2}v4h-${b.w + 2}z"/>` : ''}${b.r === 3 ? `<path stroke="${f}" stroke-width="2.500" d="M${b.x + b.w / 2} ${t}v-16"/><circle cx="${b.x + b.w / 2}" cy="${t - 16}" r="2.600" fill="#ff6b5c"/>` : ''}`; }).join('')
    + `<path fill="#4c4892" d="${d(S.slice(on))}"/><path fill="#ffd98a" d="${d(S.slice(0, old))}"/>${S.slice(old, on).map((q, k) => `<path class="new" style="--n:${k}" fill="#ffe9b0" d="${d([q])}"/>`).join('')}`;
}
// How far down the screen a stop is, and how big, at slot -1 (behind you), 0 (just finished), 1 (now), 2, 3 ... up to the city.
const SPOT = [1.13, .942, .79, .641, .542, .466, .407, .366, .345], SIZE = [66, 58, 56, 50, 40, 32, 27, 15, 0], TOP = .345, LOW = 1.053;
// A smooth line through the list, so nothing jerks when a stop passes a slot.
function curve(P, t) {
  const u = Math.min(P.length - 1, Math.max(0, t + 1)), i = Math.min(P.length - 2, Math.floor(u)), x = u - i; const p = k => P[Math.min(P.length - 1, Math.max(0, k))];
  const a = p(i), b = p(i + 1), m = (b - p(i - 1)) / 2, n = (p(i + 2) - a) / 2; return a + m * x + (3 * (b - a) - 2 * m - n) * x * x + (2 * (a - b) + m + n) * x * x * x;
}
const shape = (W, H) => {
  const k = Math.min(1.12, Math.max(.8, H / 760)), amp = Math.min(130, W * .3), f = y => (LOW - y) / (LOW - TOP);
  return { W, H, k, cx: y => W / 2 + Math.sin(f(y) * 7.4 + 1.33) * (amp * Math.max(0, 1 - f(y)) ** .8 + 6), hw: y => (4 + 40 * Math.max(0, 1 - f(y)) ** 1.35) * k };
};

// Everything that stands still: sky, city, hills and the road itself. The orange part is its own layer; its upper end moves.
function scene({ W, H, k, cx, hw }, { top, on, all, fresh }) {
  const ribbon = (a, b) => { let L = '', R = ''; for (let y = a; y >= b; y -= .005) { L += `${L ? 'L' : 'M'}${(cx(y) - hw(y)).toFixed(1)} ${(y * H).toFixed(1)}`; R = `L${(cx(y) + hw(y)).toFixed(1)} ${(y * H).toFixed(1)}` + R; } return L + R + 'z'; };
  const base = TOP * H, h = new Date().getHours(), night = h >= 20 || h < 5; const g = (id, s) => `<linearGradient id="${id}" x2="0" y2="1">${s.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const x0 = Math.max(0, W / 2 - 350);   // no star behind the words at the top
  const stars = Array.from({ length: Math.round(W / 16) }, (_, i) => [at(i, 3) * W, at(i, 8) * base * .75, i % 4 ? .8 : 1.3]).filter(([x, y]) => x < x0 || x > x0 + 320 || y > 175).map(([x, y, r]) => `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r}"/>`).join('');
  const snow = Array.from({ length: 16 }, (_, i) => `<i style="left:${Math.round(at(i, 5) * 100)}%;--d:${(11 + at(i, 2) * 9).toFixed(1)}s;--w:-${(at(i, 9) * 20).toFixed(1)}s;--s:${i % 3 ? 3 : 5}px"></i>`).join('');
  const svg = (cls, body) => `<svg class="${cls}" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${body}</svg>`;
  return svg('land', `<defs>${g('rs', night ? [[0, '#12143c'], [.2, '#3c2f7a'], [.31, '#a2508a']] : [[0, '#2a2560'], [.2, '#7a3f86'], [.31, '#ff9d6b']])}${g('rg', [[0, '#8d78c4'], [.25, '#5d4f9e'], [1, '#312f70']])}${g('rr', [[0, '#e9e2ff'], [1, '#a99fdc']])}</defs>
    <path fill="url(#rs)" d="M0 0h${W}v${H}H0z"/><g fill="#fff" opacity=".8">${stars}</g><path fill="${night ? '#33285f' : '#5f3c7c'}" d="M0 ${base + 4}v-${50 * k}c${W * .15}-34 ${W * .28}-36 ${W * .41}-18s${W * .33} 34 ${W * .59} 8v${60 * k}z"/>
    ${city(W, base + 2, Math.max(56, Math.min(130, base - top - 18)), all, on, fresh)}
    <path fill="url(#rg)" d="M0 ${base - 2}c${W * .2}-10 ${W * .38}-8 ${W * .51}-6s${W * .31}-6 ${W * .49} 4v${H}H0z"/><path fill="#fff" opacity=".07" d="M0 ${H * .62}c${W * .3}-60 ${W * .6} 40 ${W}-30v${H}H0zM0 ${H * .82}c${W * .38} 40 ${W * .64}-50 ${W} 0v${H}H0z"/>
    <path fill="#231f58" opacity=".35" transform="translate(0 7)" d="${ribbon(LOW, TOP)}"/><path fill="url(#rr)" d="${ribbon(LOW, TOP)}"/>`)
    + svg('gone', `<path fill="#ff8f35" d="${ribbon(LOW, TOP)}"/>`) + `<div class="snow">${snow}</div><div class="world"></div>`;
}

// ---------- The road moves ----------
// pos = the stop that stands at slot 1. It is a number with decimals: between two stops everything is on its way.
// A finger, the wheel or a finished stop changes pos; place() then puts the few things that are in sight where they belong.
function ride(box, list, now, from, away) {
  let G, pos = from, near = -1, raf = 0, dead = false; const live = new Map(), trees = [], last = list.length - 1;
  const label = (e, s, n) => {                     // the text beside a stop: which side, and how wide. Only when it reaches another slot.
    const y = curve(SPOT, n), x = G.cx(y), cur = s === list[now], right = x < G.W / 2 + 4, pad = Math.max(curve(SIZE, n) * G.k * (cur && n === 1 ? .75 : .5), G.hw(y)) + 10;
    const room = (right ? G.W - x : x) - pad - 14, lab = e.lastChild; e.className = `stop s${n} k-${s.kind || 'plan'}${cur ? ' cur' : ''}${s.done ? ' did' : ''}${cur && n !== 1 ? ' far' : ''}`; e.style.setProperty('--i', n);
    lab.className = 'lab' + (right ? '' : ' left'); lab.style.cssText = `${right ? 'left' : 'right'}:${(42 + pad).toFixed(1)}px;width:${Math.min(cur ? 250 : 220, room).toFixed(0)}px`;
    lab.querySelector('small').hidden = n >= 5 && G.W <= 700;
  };
  const make = (s, i) => {
    const [ic, sub] = KIND[s.kind] || [s.icon, s.sub], cur = i === now, shut = s.open === false, e = document.createElement(shut ? 'button' : 'a'); if (!shut) e.href = s.href; e.draggable = false;
    e.innerHTML = `<span class="sz"><span class="dot">${icon(cur ? 'play' : s.done ? 'check' : ic)}</span></span><span class="lab"><span class="in"><b>${esc(s.title)}</b><small>${esc(s.done ? 'Done' : s.sub || sub)}</small></span></span>`;
    e.onclick = ev => { if (shut) return toast(`This opens after the lesson “${zeroLessons().find(l => l.id === s.after)?.title}”.`); if (ev.metaKey || ev.ctrlKey) return; const r = e.querySelector('.dot').getBoundingClientRect(); dead = true; diveInto(box, r, getComputedStyle(e.querySelector('.dot')).backgroundColor); };
    return e;
  };
  const place = () => {
    const world = box.querySelector('.world'), lo = Math.max(0, Math.ceil(pos - 2)), hi = Math.min(last, Math.floor(pos + 5));
    for (const [i, e] of live) if (i < lo || i > hi) { e.remove(); live.delete(i); }
    for (let i = hi; i >= lo; i--) {
      const s = list[i]; let e = live.get(i); if (!e) { e = make(s, i); e.n = null; live.set(i, e); const after = [...live].filter(([k]) => k < i).sort((a, b) => b[0] - a[0])[0]; world.insertBefore(e, after ? after[1] : null); }
      const t = i - pos + 1, n = Math.max(0, Math.min(5, Math.round(t))), y = curve(SPOT, t); if (e.n !== n) { e.n = n; label(e, s, n); }
      const size = curve(SIZE, t) * G.k * (i === now ? 1 + .5 * Math.max(0, 1 - Math.abs(t - 1)) : 1);
      e.style.transform = `translate(${G.cx(y).toFixed(2)}px,${(y * G.H).toFixed(2)}px)`; e.style.opacity = Math.min(1, Math.max(0, (6 - t) * 1.6)).toFixed(2); e.firstChild.style.transform = `scale(${(size / 84).toFixed(4)})`;
      const off = Math.abs(t - n); e.lastChild.style.opacity = Math.max(0, 1 - off * 2.6).toFixed(2);
    }
    // Trees stand beside the road, one on each side between every two stops.
    trees.forEach((e, j) => { const side = j % 2 ? 1 : -1, t = Math.floor(j / 2) - 1.5 + (1 - (((pos % 1) + 1) % 1)), y = curve(SPOT, t), sc = curve(SIZE, t) / 56 * 1.22 * G.k; const w = Math.min(G.W, 900) * (side > 0 ? .45 - Math.max(0, t - 2) * .022 : .46 + Math.max(0, t - 1.6) * .09);
      e.style.transform = `translate(${(G.W / 2 + side * w).toFixed(1)}px,${(y * G.H).toFixed(1)}px) scale(${sc.toFixed(3)})`; e.style.opacity = Math.min(1, Math.max(0, 5.2 - t)).toFixed(2); });
    box.querySelector('.gone').style.clipPath = `inset(${(curve(SPOT, now - pos + 1) * G.H).toFixed(1)}px 0 0 0)`;
    const k = Math.min(last, Math.max(0, Math.round(pos))); if (k !== near) { near = k; away(list[k], k - now); }
  };
  const frame = fn => { cancelAnimationFrame(raf); let t0 = 0; const step = t => { if (dead || !box.isConnected) return; const dt = Math.min(.034, t0 ? (t - t0) / 1000 : .016); t0 = t; if (fn(dt, t)) raf = requestAnimationFrame(step); place(); }; raf = requestAnimationFrame(step); };
  // Let go: carry on with the speed of the finger, then settle on a stop like a soft spring.
  const settle = (v, to = Math.round(pos + v * .32)) => { to = Math.min(last, Math.max(0, to)); if (calm()) { pos = to; place(); return; }
    frame(dt => { for (let i = 0; i < 4; i++) { v += (90 * (to - pos) - 17 * v) * dt / 4; pos += v * dt / 4; } if (Math.abs(to - pos) < .001 && Math.abs(v) < .01) { pos = to; return false; } return true; }); };
  // From one stop to the next, in ms.
  const travel = (to, ms, wait = 0, then) => { if (calm()) { pos = to; place(); then?.(); return; } const a = pos; let t1 = 0; frame((_, t) => { t1 ||= t + wait; const k = Math.min(1, Math.max(0, (t - t1) / ms)), e = k < .5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2; pos = a + (to - a) * e; if (k < 1) return true; then?.(); return false; }); };

  let hold = null, moved = false;
  box.addEventListener('dragstart', e => e.preventDefault());
  box.addEventListener('pointerdown', e => { if (e.button || hold || box.classList.contains('fixed')) return; cancelAnimationFrame(raf); moved = false; hold = { id: e.pointerId, y: e.clientY, pos, last: e.clientY, t: e.timeStamp, v: 0 }; });
  box.addEventListener('pointermove', e => {
    if (hold?.id !== e.pointerId) return; const dy = e.clientY - hold.y; if (!moved) { if (Math.abs(dy) < 8) return; moved = true; hold.y = e.clientY; hold.pos = pos; box.setPointerCapture(e.pointerId); }
    const step = G.H * .15, p = hold.pos + (e.clientY - hold.y) / step; pos = p < 0 ? p / 3 : p > last ? last + (p - last) / 3 : p;
    const dt = Math.max(1, e.timeStamp - hold.t); hold.v = .7 * (e.clientY - hold.last) / step / dt * 1000 + .3 * hold.v; hold.last = e.clientY; hold.t = e.timeStamp; place();
  });
  const up = e => { if (hold?.id !== e.pointerId) return; const v = moved && e.timeStamp - hold.t < 90 ? hold.v : 0; hold = null; settle(Math.max(-22, Math.min(22, v))); };
  box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
  box.addEventListener('click', e => { if (moved && e.target.closest('.stop')) { e.preventDefault(); e.stopPropagation(); } moved = false; }, true);
  let rest = 0; box.addEventListener('wheel', e => { if (box.classList.contains('fixed')) return; e.preventDefault(); cancelAnimationFrame(raf); pos = Math.min(last, Math.max(0, pos - e.deltaY / 420)); place(); clearTimeout(rest); rest = setTimeout(() => settle(0), 140); }, { passive: false });

  return {
    size(g) { G = g; live.forEach(e => e.remove()); live.clear(); trees.length = 0; const world = box.querySelector('.world'); for (let j = 0; j < 14; j++) { const e = document.createElement('i'); e.className = 'tree'; e.innerHTML = TREE; world.append(e); trees.push(e); } place(); },
    home: () => settle(0, now), travel,
    // A small nudge that shows the road can be moved.
    nudge: () => { if (!calm() && !hold) travel(now + .42, 620, 0, () => setTimeout(() => !hold && settle(0, now), 60)); },
    at: i => live.get(i)?.querySelector('.dot').getBoundingClientRect(),
  };
}
const TREE = '<svg viewBox="-17 -35 34 46" width="34" height="46" aria-hidden="true"><path fill="#211f55" d="M0-34 9-18H5L13-4H7L16 10H-16L-7-4H-13L-5-18H-9z"/><path fill="#d9d2f2" opacity=".75" d="M0-34 5-25 0-28-5-25zM0-16 9-3 0-9-9-3z"/></svg>';

// plan = today's plan (only used after the beginner course), as [{ title, sub, icon, href, done }].
export function screenHome({ plan, firstTime, onKnow, notice }) {
  const st = stage(); let list, now, where, count;
  if (st === 0) {
    const all = allStops(), n = stopsToday(all), A = ahead(all); let cur = A.cur;
    const back = all.slice(0, all.indexOf(A.at)).filter(s => s.done || s.open);
    if (cur.kind === 'lesson' && leftHalfway(cur.id)) cur = { ...cur, sub: 'Carry on where you stopped' };
    const U = all.filter(s => s.unit === A.at.unit); where = [U[0].unit, `stop ${U.indexOf(A.at) + 1} of ${U.length}`];
    count = n >= DAY ? `Your ${DAY} stops for today are done` : `${n} of ${DAY} stops today`;
    if (n >= DAY && !cur.sub) cur = { ...cur, sub: 'Today is complete. One more?' }; list = [...back, cur, ...A.next]; now = back.length;
  } else {
    const left = plan.filter(b => !b.done), did = plan.filter(b => b.done), cur = left[0] || { title: 'Done for today', sub: 'Relax with the Feed', icon: 'swipe', href: '#/feed' }; list = [...did, cur, ...left.slice(1)]; now = did.length;
    where = [st === 1 ? 'First real practice' : 'The exam', `${plan.length - left.length} of ${plan.length} done today`]; count = '';
  }
  const L = lights(); let seen = 0; try { seen = +(localStorage.getItem('tcf-french-lights') ?? L.on); localStorage.setItem('tcf-french-lights', L.on); } catch { }
  const fresh = Math.min(40, Math.max(0, L.on - seen)); const hour = new Date().getHours();
  render(hour >= 18 || hour < 4 ? 'Bonsoir !' : 'Bonjour !', `<section class="roadhome now"><div class="art"></div><div class="where"><a href="#/zero"><b>${esc(where[0])}</b>, ${esc(where[1])} <span aria-hidden="true">›</span></a><p><i></i>${L.on} of ${L.all} lights on${count ? `<span>${count}</span>` : ''}</p>${firstTime ? '<p><a href="#" id="notZero">I already know some French</a></p>' : ''}${notice || ''}</div><button id="toNow" aria-label="Back to my next stop" hidden></button></section>`, { tab: 'today' });
  // Was the stop that stood in front of you finished since you were last here? Then you ride on to the next one.
  const box = $('.roadhome'), key = x => x && (x.id ? x.kind + x.id : x.kind || x.title); let was = null; try { was = localStorage.getItem('tcf-french-at'); localStorage.setItem('tcf-french-at', key(list[now])); } catch { }
  const rode = !!was && was !== key(list[now]) && now > 0 && !calm(); const head = $('.where a').innerHTML, back = $('#toNow');
  const units = {}; if (st === 0) allStops().forEach(s => { (units[s.unit] ||= []).push(s.kind + s.id); });
  const road = ride(box, list, now, rode ? now - 1 : now, (s, off) => {
    back.hidden = !off || !box.classList.contains('ready'); back.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${off > 0 ? 'M6 9.5l6 6 6-6' : 'M6 14.500l6-6 6 6'}"/></svg>`; const a = $('.where a'); if (!a) return;
    a.innerHTML = off && box.classList.contains('ready') && s.unit && units[s.unit] ? `<b>${esc(s.unit)}</b>, stop ${units[s.unit].indexOf(s.kind + s.id) + 1} of ${units[s.unit].length} <span aria-hidden="true">›</span>` : head;
  });
  const draw = fresh => { const W = box.clientWidth, room = innerHeight - (document.querySelector('.tabs')?.offsetHeight || 80), H = Math.max(470, room); box.classList.toggle('fixed', H > room + 1); box.style.height = H + 'px'; box.style.setProperty('--h', H + 'px'); const w = $('.where'); const G = shape(W, H); $('.roadhome .art').innerHTML = scene(G, { top: w.offsetTop + w.offsetHeight, on: L.on, all: L.all, fresh }); road.size(G); };
  box.style.setProperty('--go', rode ? '1.9s' : '.7s'); draw(fresh); const ready = () => box.classList.add('ready'); if (rode) box.addEventListener('pointerdown', ready, { once: true }); else ready(); back.onclick = road.home; redraw = () => { if (box.isConnected) draw(0); };
  if (rode) road.travel(now, 1250, 420, ready);
  // Each new light flies from the stop you finished to its window.
  if (fresh && !calm()) setTimeout(() => { const a = road.at(now - 1) || road.at(now); if (box.isConnected && a) sparks(a, [...box.querySelectorAll('.new')].slice(0, 16).map(p => p.getBoundingClientRect())); }, rode ? 1250 : 60);
  let shown = 1; try { shown = localStorage.getItem('tcf-french-drag'); if (!shown) localStorage.setItem('tcf-french-drag', 1); } catch { }
  if (!shown && !rode && list.length > 2) setTimeout(() => box.isConnected && road.nudge(), 1700);
  if ($('#notZero')) $('#notZero').onclick = e => { e.preventDefault(); onKnow(); };
}
let redraw = () => { }; let size = '';
addEventListener('resize', () => { const s = innerWidth + 'x' + innerHeight; if (s !== size) { size = s; redraw(); } });

// ---------- The whole road as a list, by part ----------
export function screenWholeRoad() {
  const all = allStops(), next = stage() === 0 ? nextStop(all) : null, units = [...new Set(all.map(s => s.unit))], L = zeroLessons();
  const part = (u, n) => { const M = all.filter(s => s.unit === u);
    return `<section class="line-map u${n + 1}"><h3><i>${n + 1}</i>${esc(u)}<span class="muted">${M.filter(s => s.done).length} of ${M.length}</span></h3><ol>${M.map(s => { const nx = s === next, lesson = s.kind === 'lesson', d = lesson && state.zero[s.id]; const t = s.open ? 'a' : 'div';
      return `<li class="${s.done ? 'ok' : nx ? 'nx' : ''} ${lesson ? '' : 'mini'}"><${t} ${s.open ? `href="${s.href}"` : ''} ${nx ? 'aria-current="step"' : ''}><span class="stn"></span><span class="grow">${nx ? `<span class="small">Next stop</span><b>${esc(s.title)}</b>` : esc(s.title)}</span>${d ? `<span class="small muted">${d.right} of ${d.of}</span>` : lesson ? '' : `<span class="small muted kindof">${icon(KIND[s.kind][0])}${KIND[s.kind][1].split(',')[0]}</span>`}</${t}></li>`; }).join('')}</ol></section>`; };
  const st = stage();
  render('The whole road', `<section class="lead"><h2>${next ? `${L.filter(l => state.zero[l.id]).length} of ${L.length} lessons done` : 'You finished the course'}</h2></section>${units.map(part).join('')}${middleParts(units.length + 1)}
    <section class="line-map u5"><h3><i>${units.length + 1 + new Set(middleLessons().map(l => l.unit)).size}</i>The exam</h3><ol><li class="${st > 1 ? 'ok' : st === 1 ? 'nx' : ''}"><a href="#/road"><span class="stn"></span><span class="grow">First real practice</span></a></li><li class="${st > 1 ? 'nx' : ''}"><a href="#/road"><span class="stn"></span><span class="grow">Full training and mock tests</span></a></li></ol></section>`, { back: '#/today', tab: 'today' });
  if (all.some(s => s.done)) document.querySelector('.line-map .nx')?.scrollIntoView({ block: 'center' });
}
