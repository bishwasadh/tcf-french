// The first listening questions of the exam (data/v2/firstear.json, source tools/firstear-src.txt).
// The makers' handbook ("Manuel du candidat", version Q, September 2026) shows two kinds in which the answers are only heard, never written:
// a picture with four spoken sentences, and a spoken question with four spoken answers. The other listening questions of the app have written answers.
// A set = sentences to learn first, four pictures, the questions to learn, four questions. "Like in the exam" = ten of them, each heard once, and all answers at the end.
// Every sentence is one of the lessons that our own voices already say. Progress is kept in state.zero under fe01 to fe12, like the lessons, so it syncs.
import { state, save, today, dayRec, bump, keepBest } from './store.js';
import { C } from './content.js';
import { speak, speakRow, stop, unlock, ownClip } from './speech.js';
import { $, esc, render, onLeave, shuffle, answerBar, SKIP, onSkip, onBack } from './ui.js';
import { pronHtml, speedHtml } from './say.js';
import { rowsHtml, wireRows } from './ladder.js';
import { lessonDone, saveRound, roundsOf } from './learn.js';
import { fromZero, stage } from './path.js';
import { finishHtml } from './road.js';
import { icon } from './icons.js';
import { stopPic, mark as tick, fin } from './social.js';
import { carry } from './halfway.js';
import { stopPicture, onePicture } from './art.js';
import { ding, hush } from './ding.js';
import { airHtml, airLine, airOn } from './onair.js';

const view = () => $('#view'), ABC = 'ABCD', LETTER = ['~a', '~bé', '~cé', '~dé'];
export const firstSets = () => C.v2.firstear?.sets || [];
const en = fr => C.v2.firstear.en[fr] || '';
const fits = s => (s.after ? lessonDone(s.after) : stage() > 0);      // only for what the plan suggests; every set opens at any time
export const firstDone = () => firstSets().filter(s => state.zero[s.id]).length;
export const firstToday = () => firstSets().some(s => state.zero[s.id]?.date === today());
export const nextFirst = () => firstSets().find(s => fits(s) && !state.zero[s.id]) || null;

// ---------- One question ----------
// Shuffles the four sentences and decides who speaks: one person says all four, and the other one asks.
const deal = (q, id, k) => set4(q, id, shuffle([0, 1, 2, 3]), q.who.length > 1 ? 'wm'[k % 2] : q.who);
function set4(q, id, at, who) {
  const S = at.map(i => q.s[i]); return { q, id, S, a: at.indexOf(0), who, air: q.ask ? { id, man: who === 'w', lines: [['Asks', q.ask], ...S.map(s => ['Answers', s])] } : null };
}
const letter = (k, who) => ({ fr: ownClip(LETTER[k], who) ? LETTER[k] : ABC[k], who, k, gap: 250 });
const script = x => [...(x.air ? [{ fr: x.q.ask, who: x.who === 'w' ? 'm' : 'w', k: -2, gap: 900 }] : []), ...x.S.flatMap((s, k) => [letter(k, x.who), { fr: s, who: x.who, gap: 800 }])];
const WAVE = [10, 18, 26, 14, 22, 12, 20, 8];
const rowHtml = (k, one, key = 'c') => `<div class="arow" data-k="${k}"><button class="choice" data-${key}="${k}" aria-label="Answer ${ABC[k]}"><span class="abc">${ABC[k]}</span><span class="sw" aria-hidden="true">${WAVE.map((h, i) => `<i style="--h:${h};--k:${i}"></i>`).join('')}</span></button>${one ? `<button class="snd" data-h="${k}" aria-label="Hear only ${ABC[k]}">${icon('sound')}</button>` : ''}</div>`;
const discHtml = (off, label = 'Play') => `<button class="disc" id="play" aria-label="${label}" ${off ? 'disabled' : ''}>${icon(off ? 'check' : 'play')}</button>`;
const topHtml = (x, { once = false, played = false } = {}) => (x.air ? airHtml(x.air, { mode: once ? 'once' : 'one', heard: played }) : `<div class="wpic low picplay">${onePicture(x.q.pic, { foot: true })}${discHtml(played, played ? 'Played once' : 'Play')}</div>`);
const askHtml = x => `<h2 class="zq">${x.air ? 'Which answer fits the question?' : 'Which sentence goes with the picture?'}</h2>`;

// Plays the question. The row that is heard lights up, and so does the person who speaks. ended(true) = heard to the end.
let on = false, turn = 0;
export async function hear(x, { real = false, once = false } = {}) {
  const rows = view().querySelectorAll('.arow'), box = view().querySelector('.picplay'), disc = box?.querySelector('.disc'), me = ++turn; on = true;
  const show = k => { rows.forEach((r, j) => { r.classList.toggle('now', j === k); if (j < k || k === -1) r.classList.add('was'); }); if (x.air) airLine(x.air, k === -2 ? 0 : k < 0 ? -1 : k + 1); };
  const face = y => { if (x.air) airOn(x.air, y); else box.classList.toggle('playing', y); if (box && !once) { disc.innerHTML = icon(y ? 'pause' : 'play'); disc.setAttribute('aria-label', y ? 'Stop' : 'Play'); } };
  if (once) { const p = $('#play'); if (p) p.disabled = true; }
  face(true); const ok = await speakRow(script(x), { real, onItem: show });
  if (me !== turn || !rows[0]?.isConnected) return ok; on = false; face(false); return ok;
}
function quiet(x) { turn++; on = false; stop(); view().querySelectorAll('.arow').forEach(r => r.classList.remove('now')); if (x.air) airOn(x.air, false); const d = view().querySelector('.picplay .disc'); d?.parentNode.classList.remove('playing'); if (d) { d.innerHTML = icon('play'); d.setAttribute('aria-label', 'Play'); } }

// ---------- For the mock test ----------
// A mock test starts with four of these, like the exam: two pictures, then two questions. The code of each, "fe03-1:2031w", is kept with the test:
// the set, its number, the order of the sentences and who says them. So the same question comes back after a break and in the review.
export function mockFirst(used = []) {
  const past = new Set(used.map(c => c.split(':')[0])), pool = firstSets().flatMap(s => s.q.map((q, k) => ({ q, id: `${s.id}-${k}` })));
  const two = f => { const L = shuffle(pool.filter(x => f(x.q))); return [...L.filter(x => !past.has(x.id)), ...L.filter(x => past.has(x.id))].slice(0, 2); };
  return [...two(q => q.pic), ...two(q => q.ask)].map((x, k) => `${x.id}:${shuffle([0, 1, 2, 3]).join('')}${x.q.who.length > 1 ? 'wm'[k % 2] : x.q.who}`);
}
// The code as a question like the others of a mock test: q, ch, a, why, lines. null = this version does not know it.
export function firstItem(code) {
  const m = /^(fe\d\d)-(\d):([0-3]{4})([wm])$/.exec(code), q = m && firstSets().find(s => s.id === m[1])?.q[m[2]]; if (!q) return null;
  const x = set4(q, code, [...m[3]].map(Number), m[4]), off = q.ask ? 1 : 0;
  return { id: code, first: x, lvl: 'A1', skill: 'listening', q: q.ask || 'Quelle phrase va avec l\'image ?', ch: x.S, a: x.a, why: x.S.map((s, k) => `${en(s)}${k === x.a ? ' ' + q.why : ''}`), lines: [...(off ? [['Question', q.ask]] : []), ...x.S.map((s, k) => [ABC[k], s])], ev: [x.a + off] };
}
export const firstBody = (x, played, words) => `${topHtml(x, { once: true, played })}${words}<div class="choices spoken">${[0, 1, 2, 3].map(j => rowHtml(j, false, 'ch')).join('')}</div>`;
export const firstPicture = x => (x.q.pic ? `<div class="rvpic">${onePicture(x.q.pic)}</div>` : '');
// Lines from..to of the review, without the letters. The same answer as playLines: true = heard to the end.
export const playFirst = (it, from, to, { rate = 1, onLine } = {}) => speakRow(it.lines.map((l, k) => ({ fr: l[1], who: it.first.air && !k ? (it.first.who === 'w' ? 'm' : 'w') : it.first.who, k })).slice(from, to + 1), { rate: .85 * rate, onItem: onLine });

// ---------- The list ----------
function screenList() {
  const L = firstSets(), n = nextFirst() || L.find(s => !state.zero[s.id]), some = firstDone(), last = roundsOf('firstear').pop();
  const row = s => { const d = state.zero[s.id];
    return `<li data-k="listening"><a class="zrow" href="#/firstear/${s.id}">${stopPic({ kind: 'firstear', id: s.id }, tick(d))}<span class="grow">${esc(s.title)}<span class="small muted sub">${d ? `${d.right} of ${d.of} right` : '8 questions'}</span></span></a></li>`; };
  render('The first listening questions', `<div class="unitcover">${stopPicture({ kind: 'firstear', id: (n || L[0]).id }, { foot: true })}</div><section class="lead"><h2>${some ? `${some} of ${L.length} done` : 'Nothing to read, only to hear'}</h2><p>The listening part starts with two easy kinds of questions: a picture and four spoken sentences, or a question and four spoken answers. You see only A, B, C and D. The mock tests start with four of them.</p></section>
    ${n ? `<a class="btn primary wide startbtn" href="#/firstear/${n.id}">${some ? 'Next' : 'Start'}: ${esc(n.title)}</a>` : ''}
    <ul class="rows"><li data-k="mock"><a class="zrow" href="#/firstear/exam">${stopPic({ kind: 'mock' }, tick(last))}<span class="grow">Like in the exam<span class="small muted sub">${last ? `Last time ${last.r} of ${last.of} right` : '10 questions, each one plays once'}</span></span></a></li></ul>
    <section class="group ladlist"><h3>Step by step</h3><ul class="rows list">${L.map(row).join('')}</ul></section>`, { back: '#/ladder', tab: 'practice' });
}

// ---------- One set ----------
export function screenFirstear(id) {
  if (id === 'exam') return screenOnce();
  const s = firstSets().find(x => x.id === id); if (!s) return screenList();
  const opt = { back: '#/firstear', tab: 'practice' }, P = s.q.filter(q => q.pic), A = s.q.filter(q => q.ask), pair = fr => [fr, en(fr)];
  // First the sentences: the four that fit the pictures, and four that don't, so that the question stays a question.
  const learn = [shuffle(P.flatMap((q, k) => [q.s[0], q.s[1 + k % 3]]).filter((x, i, L) => L.indexOf(x) === i)).map(pair), A.map(q => pair(q.ask))];
  const S = [{ t: 'learn', k: 0 }, ...P.map((q, k) => ({ t: 'ask', q, k })), { t: 'learn', k: 1 }, ...A.map((q, k) => ({ t: 'ask', q, k: k + 4 }))];
  let i = 0, halt = stop, gone = false, skipped = 0; const res = [], past = [];      // the answers, and the questions passed
  onLeave(() => { gone = true; hush(); halt(); stop(); });
  const top = () => `<div class="zbar" role="progressbar" aria-label="Progress" aria-valuenow="${i + 1}" aria-valuemax="${S.length}"><i style="width:${Math.round((i + 1) / S.length * 100)}%"></i></div>`;
  const next = () => { hush(); halt(); halt = stop; turn++; on = false; stop(); i++; draw(); };

  const TEACH = [['First, some sentences', 'You will hear these. Say each one out loud after the voice.'], ['Now four questions', 'Learn what they ask. Then you hear each one with four answers.']];
  const drawLearn = ({ k }) => {
    render(s.title, `${top()}<h2 class="zq">${TEACH[k][0]}</h2><p class="muted">${TEACH[k][1]}</p>${rowsHtml(learn[k], { one: true })}<button class="primary wide startbtn" id="nx">Next</button>`, opt);
    halt = wireRows(learn[k]); $('#nx').onclick = next;
  };
  const drawAsk = ({ q, k }) => {
    const x = deal(q, `${s.id}-${k}`, k); let done = false;
    render(s.title, `${top()}${topHtml(x)}${askHtml(x)}${k % 4 ? '' : '<p class="muted">Listen to all four, then tap a letter. As often as you like.</p>'}${speedHtml({ voice: false, replay: '#play' })}<div class="choices spoken">${[0, 1, 2, 3].map(j => rowHtml(j, true)).join('')}</div>${SKIP}`, opt); onSkip(() => { if (res[k] === undefined && !past[k]) { skipped++; past[k] = true; } next(); });
    const start = () => { quiet(x); hear(x); };
    $('#play').onclick = () => (on ? quiet(x) : start());
    view().querySelectorAll('[data-h]').forEach(b => b.onclick = async () => { quiet(x); const r = b.closest('.arow'); r.classList.add('now'); await speak(x.S[+b.dataset.h], { rate: .85, who: x.who }); if (!on) r.classList.remove('now'); });
    view().querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
      if (done) return; done = true; quiet(x); const j = +b.dataset.c, ok = j === x.a; if (past[k]) { skipped--; past[k] = false; } if (res[k] === undefined) { res[k] = ok; bump('listening'); } ding(ok); save();
      reveal(x, j); setTimeout(() => view().querySelector('.arow.open')?.parentNode.scrollIntoView({ block: 'end', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }), 60);      // all four stand over the bar
      answerBar(ok, ok ? 'Correct' : `The answer is ${ABC[x.a]}`, `${q.ask ? `<b lang="fr">${esc(q.ask)}</b> ${esc(en(q.ask))}<br>` : ''}${esc(q.why)}`, next);
    });
    start();
  };
  const finish = () => {
    const right = res.filter(Boolean).length, of = P.length + A.length, old = state.zero[s.id]; state.zero[s.id] = { date: today(), ...keepBest(old, right, of, skipped), n: (old?.n || 0) + 1 }; dayRec(); save();
    const miss = [...P, ...A].filter((q, k) => !res[k]).flatMap(q => [...(q.ask ? [q.ask] : []), q.s[0]]).map(pair), n = nextFirst();
    render(s.title, `${fin({ stop: { kind: 'firstear', id: s.id }, right, of, skipped, title: `${right} of ${of} right`, text: right === of ? 'You understood every sentence without reading a word.' : 'Questions like these come first in the exam, so every one you learn here is an early point.' })}
      ${stage() === 0 ? finishHtml() : `<div class="ends"><a class="btn wide primary startbtn" href="#/today">Back to your path</a>${n ? `<a class="btn wide" href="#/firstear/${n.id}">One more: ${esc(n.title)}</a>` : ''}</div>`}
      <button class="wide" id="again" style="margin-top:9px">Do it again</button>
      ${miss.length ? `<section class="group"><h3>Hear these once more</h3>${rowsHtml(miss, { one: true })}</section>` : ''}`, opt);
    if (miss.length) halt = wireRows(miss); $('#again').onclick = () => { gone = true; halt(); screenFirstear(s.id); };
  };
  const box = carry('fe-' + s.id, S.length, s.title, stopPicture({ kind: 'firstear', id: s.id }, { foot: true }), opt, { draw: () => draw(), again: () => { gone = true; screenFirstear(s.id); },
    get: () => ({ res, past, skipped }), set: p => { i = p.i; skipped = p.skipped || 0; (p.res || []).forEach((x, k) => { if (x !== null) res[k] = x; }); (p.past || []).forEach((x, k) => { if (x) past[k] = x; }); } });
  const draw = () => { if (gone) return; const x = S[i]; if (!x) { box.end(); return finish(); } box.keep(i); (x.t === 'learn' ? drawLearn : drawAsk)(x); onBack(i ? () => { hush(); halt(); halt = stop; turn++; on = false; stop(); i--; draw(); } : null); };
  box.start();
}

// After the answer: what each of the four said, how it sounds and what it means. Tap the sound to hear one again.
function reveal(x, j) {
  view().querySelectorAll('.arow').forEach((r, k) => {
    const b = r.querySelector('.choice'), fr = x.S[k]; b.disabled = true; b.classList.toggle('right', k === x.a); b.classList.toggle('wrong', k === j && k !== x.a); r.classList.add('open');
    b.querySelector('.sw')?.remove(); b.insertAdjacentHTML('beforeend', `<span class="grow"><b lang="fr">${esc(fr)}</b>${pronHtml(fr)}<span class="mean">${esc(en(fr))}</span></span>`);
  });
}

// ---------- Like in the exam: ten questions, each heard once ----------
const HALF = 5;
function screenOnce() {
  const opt = { back: '#/firstear', tab: 'practice' }, pool = firstSets().flatMap(s => s.q.map((q, k) => ({ q, id: `${s.id}-${k}` }))), seen = new Set(roundsOf('firstear').slice(-4).flatMap(r => r.ids || []));
  const pick = f => { const L = shuffle(pool.filter(x => f(x.q))); return [...L.filter(x => !seen.has(x.id)), ...L.filter(x => seen.has(x.id))].slice(0, HALF); };      // not the ones of the last four rounds
  const Q = [...pick(q => q.pic), ...pick(q => q.ask)].map((x, k) => ({ ...deal(x.q, x.id, k), my: -1 })); let i = 0, gone = false;
  onLeave(() => { gone = true; hush(); stop(); });
  render('Like in the exam', `<section class="lead"><h2>10 questions, each one plays once</h2><p>Five pictures, then five questions. You hear A, B, C and D one time and tap a letter. You see the answers at the end.</p></section><button class="primary wide startbtn" id="go">Start</button>`, opt);
  $('#go').onclick = () => { unlock(); draw(); };
  const draw = () => {
    if (gone) return; const x = Q[i]; if (!x) return finish();
    render('Like in the exam', `<div class="zbar" role="progressbar" aria-label="Progress" aria-valuenow="${i + 1}" aria-valuemax="${Q.length}"><i style="width:${Math.round((i + 1) / Q.length * 100)}%"></i></div>${topHtml(x, { once: true })}${askHtml(x)}<div class="choices spoken">${[0, 1, 2, 3].map(j => rowHtml(j, false)).join('')}</div>
      <div class="navrow"><button class="primary grow" id="nx" disabled>${i === Q.length - 1 ? 'See the result' : 'Next'}</button></div>`, opt);
    const go = async () => { const p = $('#play'), ok = await hear(x, { real: true, once: true }); if (gone || !p?.isConnected) return; if (!ok) { p.disabled = false; return; } if (x.air) view().querySelector('.air').outerHTML = airHtml(x.air, { mode: 'once', heard: true }); else p.outerHTML = discHtml(true, 'Played once'); };      // stopped by a phone call: it may start again
    $('#play').onclick = go; go();
    view().querySelectorAll('[data-c]').forEach(b => b.onclick = () => { x.my = +b.dataset.c; view().querySelectorAll('[data-c]').forEach(y => { y.classList.toggle('sel', y === b); y.setAttribute('aria-pressed', y === b); }); $('#nx').disabled = false; });
    $('#nx').onclick = () => { turn++; on = false; stop(); bump('listening'); i++; draw(); };
  };
  const finish = () => {
    const right = Q.filter(x => x.my === x.a).length; saveRound('firstear', right, Q.length, { ids: Q.map(x => x.id) }); dayRec(); save();
    render('Like in the exam', `${fin({ stop: { kind: 'mock' }, right, of: Q.length, title: `${right} of ${Q.length} right`, text: right >= 8 ? 'These are the easy points at the start of the exam, and you take them.' : 'Go through the answers below. Then do one more set, step by step.' })}
      <div class="ends"><a class="btn wide primary startbtn" href="#/firstear">Back to the list</a><button class="wide" id="again">Ten more</button></div>
      <section class="group"><h3>The answers</h3>${speedHtml({ voice: false })}<div class="crows grows">${Q.map((x, k) => `<button class="crow one" data-r="${k}"><span class="ansline ${x.my === x.a ? '' : 'no'}">${icon(x.my === x.a ? 'check' : 'cross')} Question ${k + 1}, ${x.my === x.a ? 'right' : 'not yet'}</span>${x.q.ask ? `<span lang="fr">${esc(x.q.ask)}</span>` : ''}<b lang="fr">${esc(x.S[x.a])}</b>${pronHtml(x.S[x.a])}<span>${esc(en(x.S[x.a]))}</span>${x.my === x.a ? '' : `<span class="small muted">You chose: ${esc(x.S[x.my])} (${esc(en(x.S[x.my]))}) ${esc(x.q.why)}</span>`}</button>`).join('')}</div></section>`, opt);
    view().querySelectorAll('[data-r]').forEach(b => b.onclick = async () => { const x = Q[+b.dataset.r]; view().querySelectorAll('[data-r]').forEach(y => y.classList.toggle('on', y === b)); await speakRow([...(x.air ? [{ fr: x.q.ask, who: x.who === 'w' ? 'm' : 'w' }] : []), { fr: x.S[x.a], who: x.who, gap: 100 }]); if (b.isConnected) b.classList.remove('on'); });
    $('#again').onclick = () => { gone = true; stop(); screenOnce(); };
  };
}
