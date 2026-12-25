// The road: the home screen. Everything in the app has one place on it, from the first sound to the exam.
// A lesson is a stop; the sentences, scenes and texts that use it are the stops right after it (their "after" in the data).
// After the beginner course the stops are today's plan. The city at the end has one window for every word of the course,
// and a window is lit when its word was learned.
import { state, today, dayRec } from './store.js';
import { C } from './content.js';
import { $, esc, render } from './ui.js';
import { icon } from './icons.js';
import { zeroLessons, fromZero, stage } from './path.js';
import { lessonDone, roundsOf } from './learn.js';
import { leftHalfway } from './zero.js';
import { trickyDone } from './tricky.js';
import { middleLessons, middleParts } from './middle.js';

export const DAY = 3;                                     // stops that make a full day
const KIND = { lesson: ['letters', 'Lesson, about 8 min'], words: ['cards', 'Your words, about 5 min'], build: ['pieces', 'Build sentences, 6 min'], scene: ['talk', 'A real scene, 6 min'], text: ['pen', 'Your own text, 5 min'], pairs: ['ear', 'Hear the difference, 3 min'], chart: ['sound', 'Hear a letter, tap it, 4 min'], tricky: ['loop', 'Daily drill, about 2 min'] };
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
    for (const s of C.v2.scenes?.scenes || []) if (s.after === l.id) add('scene', s.id, s.title, '#/scene/' + s.id, state.scenes[s.id]?.date, l);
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
  const L = zeroLessons().filter(l => !['letter', 'dialog'].includes(l.kind)); const seen = new Set(), on = new Set();
  for (const l of L) for (const it of l.items) { seen.add(it.fr); if (state.zero[l.id]) on.add(it.fr); }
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
const tree = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path fill="#211f55" d="M0-34 9-18H5L13-4H7L16 10H-16L-7-4H-13L-5-18H-9z"/><path fill="#d9d2f2" opacity=".75" d="M0-34 5-25 0-28-5-25zM0-16 9-3 0-9-9-3z"/></g>`;
const SPOT = [.942, .79, .641, .542, .466, .407], TOP = .345, LOW = 1.053;        // how far down the screen each stop is
const SIZE = [54, 84, 50, 40, 32, 27];

function scene({ W, H, top, stops, on, all, fresh }) {
  const k = Math.min(1.12, Math.max(.8, H / 760)); const amp = Math.min(130, W * .3);
  const f = y => (LOW - y) / (LOW - TOP); const cx = y => W / 2 + Math.sin(f(y) * 7.4 + 1.33) * (amp * Math.max(0, 1 - f(y)) ** .8 + 6); const hw = y => (4 + 40 * Math.max(0, 1 - f(y)) ** 1.35) * k;
  const ribbon = (a, b) => { let L = '', R = ''; for (let y = a; y >= b; y -= .005) { L += `${L ? 'L' : 'M'}${(cx(y) - hw(y)).toFixed(1)} ${(y * H).toFixed(1)}`; R = `L${(cx(y) + hw(y)).toFixed(1)} ${(y * H).toFixed(1)}` + R; } return L + R + 'z'; };
  const base = TOP * H, h = new Date().getHours(), night = h >= 20 || h < 5; const g = (id, s) => `<linearGradient id="${id}" x2="0" y2="1">${s.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const stars = Array.from({ length: Math.round(W / 24) }, (_, i) => `<circle cx="${(at(i, 3) * W).toFixed(0)}" cy="${(at(i, 8) * base * .75).toFixed(0)}" r="${i % 4 ? .8 : 1.3}"/>`).join('');
  const T = [[.43, .474, .65], [.45, .69, 1.25], [-.45, .7, 1.2], [.38, .424, .45], [-.46, .86, 1.3], [.45, .97, 1.5]].map(([a, y, s]) => tree((W / 2 + a * Math.min(W, 900)).toFixed(0), (y * H).toFixed(0), s * k)).join('');
  const snow = Array.from({ length: 16 }, (_, i) => `<i style="left:${Math.round(at(i, 5) * 100)}%;--d:${(11 + at(i, 2) * 9).toFixed(1)}s;--w:-${(at(i, 9) * 20).toFixed(1)}s;--s:${i % 3 ? 3 : 5}px"></i>`).join('');
  const spot = (s, i) => { if (!s) return ''; const y = SPOT[i], x = cx(y), d = SIZE[i] * k, right = x < W / 2 + 4, pad = Math.max(d / 2, hw(y)) + 10; const room = (right ? W - x : x) - pad - 14;
    const [ic, sub] = KIND[s.kind] || [s.icon, s.sub]; const cur = i === 1; const tag = s.open === false ? 'div' : 'a';
    return `<${tag} class="stop s${i} k-${s.kind || 'plan'} ${cur ? 'cur' : ''} ${i ? '' : 'did'}" ${tag === 'a' ? `href="${s.href}"` : ''} style="left:${(x - d / 2).toFixed(1)}px;top:${(y * H - d / 2).toFixed(1)}px;--d:${d.toFixed(1)}px;--i:${i}"><span class="dot">${icon(cur ? 'play' : i ? ic : 'check')}</span><span class="lab ${right ? '' : 'left'}" style="${right ? 'left' : 'right'}:${(pad + d / 2).toFixed(1)}px;width:${Math.min(cur ? 250 : 220, room).toFixed(0)}px"><span class="in"><b>${esc(s.title)}</b>${i < 5 || W > 700 ? `<small>${esc(i ? s.sub || sub : 'Done')}</small>` : ''}</span></span></${tag}>`; };
  return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs>${g('rs', night ? [[0, '#12143c'], [.2, '#3c2f7a'], [.31, '#a2508a']] : [[0, '#2a2560'], [.2, '#7a3f86'], [.31, '#ff9d6b']])}${g('rg', [[0, '#8d78c4'], [.25, '#5d4f9e'], [1, '#312f70']])}${g('rr', [[0, '#e9e2ff'], [1, '#a99fdc']])}</defs>
    <path fill="url(#rs)" d="M0 0h${W}v${H}H0z"/><g fill="#fff" opacity=".8">${stars}</g><path fill="${night ? '#33285f' : '#5f3c7c'}" d="M0 ${base + 4}v-${50 * k}c${W * .15}-34 ${W * .28}-36 ${W * .41}-18s${W * .33} 34 ${W * .59} 8v${60 * k}z"/>
    ${city(W, base + 2, Math.max(56, Math.min(130, base - top - 18)), all, on, fresh)}
    <path fill="url(#rg)" d="M0 ${base - 2}c${W * .2}-10 ${W * .38}-8 ${W * .51}-6s${W * .31}-6 ${W * .49} 4v${H}H0z"/><path fill="#fff" opacity=".07" d="M0 ${H * .62}c${W * .3}-60 ${W * .6} 40 ${W}-30v${H}H0zM0 ${H * .82}c${W * .38} 40 ${W * .64}-50 ${W} 0v${H}H0z"/>
    <path fill="#231f58" opacity=".35" transform="translate(0 7)" d="${ribbon(LOW, TOP)}"/><path fill="url(#rr)" d="${ribbon(LOW, TOP)}"/><path fill="#ff8f35" d="${ribbon(LOW, SPOT[1])}"/>${T}</svg><div class="snow">${snow}</div>${[5, 4, 3, 2, 0, 1].map(i => spot(stops[i], i)).join('')}`;
}

// plan = today's plan (only used after the beginner course), as [{ title, sub, icon, href, done }].
export function screenHome({ plan, firstTime, onKnow, notice }) {
  const st = stage(); let did = null, cur = null, next = [], where, count;
  if (st === 0) {
    const all = allStops(), n = stopsToday(all), A = ahead(all); cur = A.cur; next = A.next;
    did = all.slice(0, all.indexOf(A.at)).filter(s => s.done).pop();
    if (cur.kind === 'lesson' && leftHalfway(cur.id)) cur = { ...cur, sub: 'Carry on where you stopped' };
    const U = all.filter(s => s.unit === A.at.unit); where = [U[0].unit, `stop ${U.filter(s => s.done).length + 1} of ${U.length}`];
    count = n >= DAY ? `Your ${DAY} stops for today are done` : `${n} of ${DAY} stops today`;
    if (n >= DAY && !cur.sub) cur = { ...cur, sub: 'Today is complete. One more?' };
  } else {
    const left = plan.filter(b => !b.done); did = plan.filter(b => b.done).pop(); cur = left[0] || { title: 'Done for today', sub: 'Relax with the Feed', icon: 'swipe', href: '#/feed' }; next = left.slice(1);
    where = [st === 1 ? 'First real practice' : 'The exam', `${plan.length - left.length} of ${plan.length} done today`]; count = '';
  }
  const L = lights(); let seen = 0; try { seen = +(localStorage.getItem('tcf-french-lights') ?? L.on); localStorage.setItem('tcf-french-lights', L.on); } catch { }
  const fresh = Math.min(40, Math.max(0, L.on - seen)); const hour = new Date().getHours();
  render(hour >= 18 || hour < 4 ? 'Bonsoir !' : 'Bonjour !', `<section class="roadhome now"><div class="art"></div><div class="where"><a href="#/zero"><b>${esc(where[0])}</b>, ${esc(where[1])} <span aria-hidden="true">›</span></a><p><i></i>${L.on} of ${L.all} lights on${count ? `<span>${count}</span>` : ''}</p>${firstTime ? '<p><a href="#" id="notZero">I already know some French</a></p>' : ''}${notice || ''}</div></section>`, { tab: 'today' });
  const box = $('.roadhome'), stops = [did, cur, ...next.slice(0, 4)];
  const draw = fresh => { const W = box.clientWidth, H = Math.max(470, innerHeight - (document.querySelector('.tabs')?.offsetHeight || 80)); box.style.height = H + 'px'; box.style.setProperty('--h', H + 'px'); const w = $('.where'); $('.roadhome .art').innerHTML = scene({ W, H, top: w.offsetTop + w.offsetHeight, stops, on: L.on, all: L.all, fresh }); };
  draw(fresh); redraw = () => { if (box.isConnected) draw(0); };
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
