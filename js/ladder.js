// Listening, step by step (data/v2/ladder.json, source tools/ladder-src.txt): slow, then normal, then once only, like the exam.
// One climb = a few words first, then three different recordings about the same thing. After each answer the learner reads what was said and hears it again.
// The recordings are the app's own exam questions with our own voices, so an answer here also counts in Listening questions.
// Progress is kept in state.zero under the climb's id (c01 ...), like the everyday lessons, so it syncs.
import { state, save, today, dayRec, bump, keepBest } from './store.js';
import { C } from './content.js';
import { speak, stop, playLines, preloadLines, quizClip } from './speech.js';
import { $, esc, render, onLeave, shuffle, SKIP, onSkip, onBack } from './ui.js';
import { wordThumb } from './art.js';
import { pronHtml, neHtml, speedHtml } from './say.js';
import { enMode, enHtml } from './help.js';
import { lessonDone } from './learn.js';
import { fromZero, stage } from './path.js';
import { finishHtml } from './road.js';
import { icon } from './icons.js';
import { stopPic, mark as tick, fin, art } from './social.js';
import { carry, halfway } from './halfway.js';
import { stopPicture } from './art.js';
import { ding, hush } from './ding.js';
import { airHtml, airLine, airOn, firstFace } from './onair.js';
import { firstSets, firstDone } from './firstear.js';
import { dress } from './host.js';

const view = () => $('#view');
export const SLOW_STEP = .75;                          // the usual speed of the slow step; the slider makes it slower or faster
let answered = () => { };                              // app.js: marks the question as done, or puts it in the mistake notebook
export const initLadder = o => { answered = o.recordAnswer; };

export const climbs = () => C.v2.ladder?.climbs || [];
// Taught already? Then the road and the plan suggest it. Every climb can be opened at any time.
const climbFits = c => (c.after ? lessonDone(c.after) : stage() > 0);
export const climbsDone = () => climbs().filter(c => state.zero[c.id]).length;
export const climbToday = () => climbs().some(c => state.zero[c.id]?.date === today());
export const nextClimb = () => climbs().find(c => climbFits(c) && !state.zero[c.id] && (fromZero() || c.lvl !== 'A1')) || null;

// ---------- A list of words or sentences: tap one, or play all with time to repeat (also used by themes.js) ----------
// rows = [[French, English], ...]. When at least half of the words have a picture, each word gets a card with its picture, like in the word sets.
const picCards = (rows, always) => { const P = rows.map(([fr, en]) => wordThumb({ fr, en })); return always || P.filter(Boolean).length * 2 >= rows.length ? P : null; };
export const rowsHtml = (rows, { one = false, pics = false } = {}) => `<div class="cbar"><button class="primary" id="play"></button></div>${speedHtml()}
  <div class="crows grows">${(P => (P ? rows.map(([fr, en], k) => `<div class="mword ${P[k] ? '' : 'noart'}"><button class="crow one" data-r="${k}">${P[k] ? `<span class="thumb">${P[k]}</span>` : ''}<span><b lang="fr">${esc(fr)}</b>${pronHtml(fr)}<span class="mean">${esc(en)}</span></span></button></div>`) : rows.map(([fr, en], k) => `<button class="crow ${one ? 'one' : ''}" data-r="${k}"><span><b lang="fr">${esc(fr)}</b>${pronHtml(fr)}</span><span>${esc(en)}</span></button>`)).join(''))(one ? null : picCards(rows, pics))}</div>`;
const spoken = fr => fr.replace(/…/g, '').replace(/\s+([?!])/g, ' $1').trim();
export function wireRows(rows, rate = .8) {            // returns halt(): call it before the next screen
  let run = 0, playing = false; const B = [...view().querySelectorAll('[data-r]')], live = me => run === me && !!B[0]?.isConnected;
  const label = () => { const p = $('#play'); if (p) p.innerHTML = playing ? `${icon('stop')} Stop` : `${icon('play')} Play all, and repeat`; }, off = () => B.forEach(b => b.classList.remove('on', 'turning'));
  const halt = () => { run++; stop(); playing = false; off(); label(); };
  const one = async (k, me) => { off(); B[k].classList.add('on'); const t0 = performance.now(), r = await speak(spoken(rows[k][0]), { rate }); return live(me) && r !== false ? performance.now() - t0 : -1; };
  B.forEach((b, k) => b.onclick = async () => { halt(); const me = run; await one(k, me); if (live(me)) off(); });
  $('#play').onclick = async () => {
    const was = playing; halt(); if (was) return; playing = true; label(); const me = run;
    for (let k = 0; k < B.length; k++) {
      const ms = await one(k, me); if (ms < 0) break; const w = Math.max(1200, Math.min(4200, ms * 1.1 + 400));
      B[k].style.setProperty('--ms', w + 'ms'); B[k].classList.add('turning'); B[k].scrollIntoView({ block: 'nearest', behavior: 'smooth' }); await new Promise(r => setTimeout(r, w)); if (!live(me)) break;
    }
    if (live(me)) halt();
  };
  label(); return halt;
}
// What was said, as a conversation: French, and English under it. Tap a line to hear it slowly.
const chat = it => `<div class="chat">${it.lines.map(([w, fr], k) => `<button class="bub ${w === it.lines[0][0] ? '' : 'me'}" data-l="${k}"><b lang="fr">${esc(fr)}</b>${it.en?.lines?.[k] ? `<span>${esc(it.en.lines[k])}</span>` : ''}</button>`).join('')}</div>`;
const mark = k => view().querySelectorAll('[data-l]').forEach(b => b.classList.toggle('now', +b.dataset.l === k));
// The questions say A and B for the people who talk. A always speaks first.
export const whoHtml = it => { const t = [it.q, ...it.ch].join(' '), W = ['A', 'B'].filter(x => it.lines.some(l => l[0] === x) && new RegExp(`(^|[^\\p{L}])${x}(?![\\p{L}-])`, 'u').test(t)); return W.length ? `<p class="small muted">${W.map(x => `${x} is the ${x === 'A' ? 'first' : 'second'} person you hear.`).join(' ')}</p>` : ''; };
const play = (it, o = {}) => { stop(); return playLines(it, 0, it.lines.length - 1, { rate: 1, ...o }); };
// The same with the two people on the screen: they talk while it plays, and pressing again stops it.
let turn = 0, on = false;
async function onAir(it, o = {}) {
  const me = ++turn; on = true; airOn(it, true);
  const ok = await play(it, { ...o, onLine: i => { if (me === turn && (i >= 0 || on)) airLine(it, i, o.rate); } }); if (me === turn) { on = false; airOn(it, false); } return ok;
}

const STEP = ['Slow', 'Normal', 'Once only'];
const rungs = at => `<ol class="rungs" aria-label="Step ${at + 1} of 3">${STEP.map((n, k) => `<li class="${k < at ? 'ok' : k === at ? 'on' : ''}">${n}</li>`).join('')}</ol>`;

// ---------- The list ----------
// The exam starts with questions whose answers are only heard (firstear.js). They have their own page, and its line stands here, among the listening questions and on the exam page.
export const firstRow = () => (firstSets().length ? `<ul class="rows"><li data-k="listening"><a class="zrow" href="#/firstear">${art('ear', 'pink')}<span class="grow">The first questions of the exam<span class="small muted sub">${firstDone() ? `${firstDone()} of ${firstSets().length} sets done` : 'Pictures and short questions, with answers you only hear'}</span></span></a></li></ul>` : '');
const LEVEL = { A1: 'First steps', A2: 'Everyday life', B1: 'Longer talks', B2: 'News and opinions' };
function screenList() {
  const L = climbs(), n = nextClimb() || L.find(c => !state.zero[c.id]);
  const row = c => { const d = state.zero[c.id];
    return `<li data-k="listening"><a class="zrow" href="#/ladder/${c.id}">${stopPic({ kind: 'listen', id: c.id }, tick(d))}<span class="grow">${esc(c.title)}<span class="small muted sub">${d ? `${d.right} of ${d.of} right` : `<span lang="fr">${esc(c.fr)}</span>`}</span></span></a></li>`; };
  render('Listening, step by step', `<div class="unitcover">${stopPicture({ kind: 'listen', id: (n || L[0]).id }, { foot: true })}</div><section class="lead"><h2>${climbsDone() ? `${climbsDone()} of ${L.length} done` : 'Slow, then normal, then once only'}</h2><p>In the exam you hear each recording one time. Here you get there in three steps, about 5 minutes at a time.</p></section>
    ${n ? `<a class="btn primary wide startbtn" href="#/ladder/${n.id}">${climbsDone() ? 'Next' : 'Start'}: ${esc(n.title)}</a>` : ''}
    ${firstRow()}
    ${Object.keys(LEVEL).map(lv => { const M = L.filter(c => c.lvl === lv); return M.length ? `<section class="group ladlist"><h3>${LEVEL[lv]} <span class="muted">${lv}, ${M.filter(c => state.zero[c.id]).length} of ${M.length}</span></h3><ul class="rows list">${M.map(row).join('')}</ul></section>` : ''; }).join('')}`, { back: '#/practice', tab: 'practice' });
}

// ---------- One climb ----------
export function screenLadder(id) {
  const c = climbs().find(x => x.id === id); if (!c) return screenList();
  const opt = { back: '#/ladder', tab: 'practice' }; const Q = i => C.byId[i];
  // The last recording is one the learner has not met yet, as long as there is one.
  const was = halfway('ld-' + c.id), last = (c.once.includes(was?.last) && was.last) || c.once.find(i => !state.done[i]) || c.once[(state.zero[c.id]?.n || 0) % c.once.length];
  const rec = [Q(c.slow), Q(c.normal), Q(last)]; rec.forEach(preloadLines);
  const words = c.words.map(([fr, en]) => ({ fr, en })), ask = shuffle(words).slice(0, 2);
  const S = [{ t: 'words' }, ...ask.map(w => ({ t: 'check', w })), ...rec.flatMap((it, k) => [{ t: 'rec', it, k }, { t: 'read', it, k }])];
  let i = 0, halt = stop, gone = false, skipped = 0; const res = [], gone1 = [];      // the answers, and the questions passed
  onLeave(() => { gone = true; hush(); halt(); stop(); });
  const top = () => `<div class="zbar" role="progressbar" aria-label="Progress" aria-valuenow="${i + 1}" aria-valuemax="${S.length}"><i style="width:${Math.round((i + 1) / S.length * 100)}%"></i></div>`;
  const next = () => { hush(); halt(); halt = stop; stop(); i++; draw(); }, back = () => onBack(i ? () => { turn++; on = false; hush(); halt(); halt = stop; stop(); i--; draw(); } : null);
  const bar = (ok, msg, body) => {
    const el = document.createElement('div'); el.className = 'fbar ' + (ok ? 'good' : 'badf'); el.setAttribute('role', 'status');
    el.innerHTML = `<div class="in"><div class="msg">${msg}</div>${body ? `<div class="small fbit">${body}</div>` : ''}<div class="row"><button class="primary" id="next">${ok ? 'Next' : 'Got it, next'}</button></div></div>`;
    document.body.appendChild(el); document.body.classList.add('hasbar'); $('#next').onclick = next; $('#next').focus({ preventScroll: true });
  };

  const drawWords = () => {
    render(c.title, `${top()}<h2 class="zq">First, the words you will hear</h2>${rowsHtml(c.words)}<button class="wide startbtn" id="nx">Next</button>`, opt);
    halt = wireRows(c.words); $('#nx').onclick = next;
  };
  // Two quick ones, never counted: they only make sure the words are ready.
  const drawCheck = ({ w }) => {
    const ear = quizClip(spoken(w.fr)), ch = shuffle([w.en, ...shuffle(words.filter(x => x !== w)).slice(0, 2).map(x => x.en)]); const say = () => { stop(); return speak(spoken(w.fr), { rate: .8 }); };
    render(c.title, `${top()}<h2 class="zq">${ear ? 'Listen. What does it mean?' : 'What does this mean?'}</h2>${ear ? '' : `<div class="zword" lang="fr">${esc(w.fr)}</div>`}<div class="row hearrow"><button class="primary" id="hear">🔊 Listen</button></div>${speedHtml()}
      <div class="choices">${ch.map((x, k) => `<button class="choice" data-c="${k}">${esc(x)}</button>`).join('')}</div>${SKIP}`, opt); onSkip(next);
    $('#hear').onclick = say; say();
    view().querySelectorAll('[data-c]').forEach(b => b.onclick = () => { const ok = ch[+b.dataset.c] === w.en; view().querySelectorAll('[data-c]').forEach((x, k) => { x.disabled = true; if (ch[k] === w.en) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
      bar(ok, ok ? 'Correct' : 'Not quite', `<b lang="fr">${esc(w.fr)}</b> = ${esc(w.en)}${neHtml(w.fr, true)}${pronHtml(w.fr)}`); ding(ok); });
  };
  // One recording and its question. k: 0 slow, 1 normal, 2 once only.
  const TEXT = ['Read the question, then listen. As often as you like.', 'A new recording, at normal speed. You can still play it again.', 'It plays one time, then the question comes. Like in the exam.'];
  const drawRec = ({ it, k }) => {
    const once = k === 2, en = it.en; let english = enMode() === 'lots' && !once, done = false, heard = !once;
    const E = s => (english && s ? enHtml(s) : '');
    const paint = () => {
      render(c.title, `${top()}${rungs(k)}<p class="muted">${once && heard ? 'That was it, one time. Now the question.' : TEXT[k]}</p>${k === 0 ? `<p class="gne">${icon('bulb')}<span>${esc(c.tip)}</span></p>` : ''}
        ${once ? (heard ? '' : airHtml(it, { mode: 'once' })) : `${airHtml(it, { mode: 'one', label: k ? 'Play' : 'Play slowly', playing: on })}${speedHtml({ voice: false, replay: '#play' })}`}
        ${heard ? `<h2 class="zq ladq" lang="fr">${esc(it.q)}${E(en?.q)}</h2>${whoHtml(it)}<div class="choices">${it.ch.map((x, j) => `<button class="choice" data-c="${j}"><span lang="fr">${esc(x)}</span>${E(en?.ch?.[j])}</button>`).join('')}</div>${en?.q && enMode() !== 'none' ? `<p class="center"><button class="enbtn" id="en">${english ? 'Hide' : 'Show'} English</button></p>` : ''}` : ''}${SKIP}`, opt); onSkip(() => { if (res[k] === undefined && !gone1[k]) { skipped++; gone1[k] = true; } turn++; on = false; next(); }); back();
      const p = $('#play'); if (p) p.onclick = once ? playOnce : () => { if (on) { turn++; on = false; stop(); airOn(it, false); } else onAir(it, { rate: k ? 1 : SLOW_STEP }); };
      if ($('#en')) $('#en').onclick = () => { english = !english; paint(); };
      view().querySelectorAll('[data-c]').forEach(b => b.onclick = () => pick(+b.dataset.c));
    };
    const playOnce = async () => {
      const b = $('#play'); b.disabled = true; const ok = await onAir(it, { real: true });
      if (gone || !b.isConnected) return; if (ok === false) { b.disabled = false; return; } heard = true; paint();      // stopped by a phone call or another sound: it may start again
    };
    const pick = j => {
      if (done) return; done = true; turn++; on = false; stop(); airOn(it, false); const ok = j === it.a; if (gone1[k]) { skipped--; gone1[k] = false; } if (res[k] === undefined) { res[k] = ok; answered(it, ok); bump('listening'); } ding(ok); save();
      view().querySelectorAll('[data-c]').forEach((x, n) => { x.disabled = true; if (n === it.a) x.classList.add('right'); else if (n === j) x.classList.add('wrong'); }); if ($('#en')) $('#en').remove(); if ($('#play') && once) $('#play').remove();
      bar(ok, ok ? 'Correct' : `The answer: <span lang="fr">${esc(it.ch[it.a])}</span>`, esc(it.why[it.a]));
    };
    on = false; paint(); if (!once) onAir(it, { rate: k ? 1 : SLOW_STEP });
  };
  const READ = ['Same recording, normal speed', 'What they said', 'Now hear it again'];
  const drawRead = ({ it, k }) => {
    render(c.title, `${top()}${rungs(k)}<h2 class="zq">${READ[k]}</h2><p class="muted">Follow the words while you listen. Tap a line to hear it slowly.</p>${speedHtml({ voice: false, stick: true, replay: '#play' })}${chat(it)}
      <div class="navrow"><button id="play">🔊 Play</button><button class="primary grow" id="nx">Next</button></div>`, opt); dress(view(), firstFace(it));
    const all = () => play(it, { onLine: mark }); $('#play').onclick = all; $('#nx').onclick = next; if (k === 0) all();
    view().querySelectorAll('[data-l]').forEach(b => b.onclick = () => { stop(); playLines(it, +b.dataset.l, +b.dataset.l, { rate: SLOW_STEP, onLine: mark }); });
  };
  const finish = () => {
    const right = res.filter(Boolean).length, old = state.zero[c.id]; state.zero[c.id] = { date: today(), ...keepBest(old, right, 3, skipped), n: (old?.n || 0) + 1 }; dayRec(); save();
    const n = nextClimb(), more = c.once.some(x => !state.done[x]);
    const word = res[2] ? 'You understood a new recording the first time you heard it. That is what the exam asks.' : right ? 'Once only is the hard part. It gets easier with every one you do.' : 'These were hard ones. Do the same one again tomorrow and you will hear much more.';
    render(c.title, `${fin({ stop: { kind: 'listen', id: c.id }, right, of: 3, skipped, title: `${right} of 3 right`, text: word })}<section><ol class="rungs end">${STEP.map((s, k) => `<li class="${res[k] ? 'ok' : 'no'}">${s}<span class="vh">${res[k] ? ', right' : ', not yet'}</span></li>`).join('')}</ol></section>
      ${stage() === 0 ? finishHtml() : `<div class="ends"><a class="btn wide primary startbtn" href="#/today">Back to your path</a>${n ? `<a class="btn wide" href="#/ladder/${n.id}">One more: ${esc(n.title)}</a>` : ''}</div>`}
      <button class="wide" id="again" style="margin-top:9px">${more ? 'Again, with a new last recording' : 'Do it again'}</button>`, opt);
    $('#again').onclick = () => { gone = true; screenLadder(c.id); };
  };
  const box = carry('ld-' + c.id, S.length, c.title, stopPicture({ kind: 'listen', id: c.id }, { foot: true }), opt, { draw: () => draw(), again: () => { gone = true; screenLadder(c.id); },
    get: () => ({ last, res, past: gone1, skipped }), set: p => { i = p.i; skipped = p.skipped || 0; (p.res || []).forEach((x, k) => { if (x !== null) res[k] = x; }); (p.past || []).forEach((x, k) => { if (x) gone1[k] = x; }); } });
  const draw = () => { const s = S[i]; if (!s) { box.end(); return finish(); } box.keep(i); ({ words: drawWords, check: drawCheck, rec: drawRec, read: drawRead })[s.t](s); if (s.t !== 'rec') back(); };
  box.start();
}
