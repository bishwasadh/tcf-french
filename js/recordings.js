// Long recordings (data/v2/recordings.json, source tools/hear-src.txt): listening as long as in the exam, B1 to C1, 40 to 80 seconds each.
// Step by step: six words, then the same recording three times with one question each time (as often as you like, then once more, then one time only), then the words of it.
// Or like in the exam: it plays one time, then the three questions come.
// After an answer every choice says why it is right or wrong, and the sentences that prove it can be heard again.
// Progress is kept in state.zero under the recording's id (lh01 ...), so it syncs. A wrong answer also goes to the mistake notebook, as an ordinary listening question.
import { state, save, today, dayRec, bump, keepBest } from './store.js';
import { C } from './content.js';
import { stop, playLines, preloadLines } from './speech.js';
import { $, esc, render, onLeave, SKIP, onSkip, onBack, tally } from './ui.js';
import { speedHtml } from './say.js';
import { rowsHtml, wireRows } from './ladder.js';
import { enMode } from './help.js';
import { stage } from './path.js';
import { ding, hush } from './ding.js';
import { stopPic, mark, fin } from './social.js';
import { stopPicture } from './art.js';
import { airHtml, airLine, airOn, firstFace } from './onair.js';
import { dress } from './host.js';

let answered = () => { };                              // app.js: marks the question as done, or puts it in the mistake notebook
export const initRecordings = o => { answered = o.recordAnswer; };
export const recordings = () => C.v2.recordings?.items || [];
export const recordingsDone = () => recordings().filter(t => state.zero[t.id]).length;
export const nextRecording = () => recordings().find(t => !state.zero[t.id]) || null;
export const recordingToday = () => recordings().some(t => state.zero[t.id]?.date === today());

const LEVEL = { B1: 'Everyday life', B2: 'News, interviews, opinions', C1: 'Talks and debates' };
const KIND = { 'message vocal': 'voicemail', conversation: 'conversation', annonce: 'announcement', 'témoignage': 'personal story', appel: 'phone call', chronique: 'radio column', reportage: 'news report', entrevue: 'interview', 'exposé': 'short talk', discours: 'speech', 'conférence': 'lecture' };
const secs = t => Math.round(t.n / 150 * 60 / 5) * 5;                         // about 150 words a minute, the usual speed of the news

function screenList() {
  const L = recordings(), n = nextRecording(), some = recordingsDone();
  const row = t => { const d = state.zero[t.id]; return `<li data-k="listening"><a class="zrow" href="#/recordings/${t.id}">${stopPic({ kind: 'recording', id: t.id }, mark(d))}<span class="grow"><span lang="fr">${esc(t.title)}</span><span class="small muted sub">${d ? `${d.right} of ${d.of} right${d.exam ? ', heard once' : ''}` : `${esc(t.title_en)}. About ${secs(t)} seconds`}</span></span></a></li>`; };
  render('Long recordings', `<section class="lead"><h2>${some ? `${some} of ${L.length} done` : 'As long as in the exam'}</h2><p>The first recordings of the exam last a few seconds, the last ones more than a minute. Here you learn to stay with a long one: first the main idea, then the details.</p>${stage() < 2 ? '<p class="muted">Made for after the everyday lessons. The easiest ones come first.</p>' : ''}</section>
    ${n ? `<a class="btn primary wide startbtn" href="#/recordings/${n.id}"><span>${some ? 'Next' : 'Start'}: <span lang="fr">${esc(n.title)}</span></span></a>` : ''}
    <details class="tip"><summary>How to listen to a long recording</summary><p><b>The first sentence</b> tells you who speaks and what it is about. Listen for that before anything else.</p><p><b>Small words show the turn:</b> mais, en fait, au contraire, donc. What comes after them is often the answer.</p><p><b>You missed a word?</b> Let it go. If you stop to think about it, you miss the next sentence too.</p><p>The right answer often says it in other words. A wrong answer often borrows a word you heard.</p></details>
    ${Object.keys(LEVEL).map(lv => { const M = L.filter(t => t.lvl === lv); return M.length ? `<section class="group"><h3>${LEVEL[lv]} <span class="muted">${lv}, ${M.filter(t => state.zero[t.id]).length} of ${M.length}</span></h3><ul class="rows list">${M.map(row).join('')}</ul></section>` : ''; }).join('')}
    <p class="small muted">Written for this app. The people, places of work and studies in them are invented. No French teacher has checked them yet.</p>`, { back: '#/practice', tab: 'practice' });
}

export function screenRecordings(id) {
  const t = recordings().find(x => x.id === id); if (!t) return screenList();
  const opt = { back: '#/recordings', tab: 'practice' }, mode = enMode(), all = t.q.length, it = { ...t, en: null }; preloadLines(it);
  const T = tally(); let k = 0, last = null, exam = false, en = mode === 'lots', halt = null, turn = 0, on = false, cur = -1, gone = false;
  const quiet = () => { turn++; on = false; stop(); airOn(it, false); };
  onLeave(() => { gone = true; turn++; hush(); if (halt) halt(); stop(); });
  const STEPS = 1 + all * 2 + 1, top = n => `<div class="zbar" role="progressbar" aria-label="Progress" aria-valuenow="${n}" aria-valuemax="${STEPS}"><i style="width:${Math.round(n / STEPS * 100)}%"></i></div>`;
  const E = s => `<span class="en" lang="en">${esc(s)}</span>`;
  // Plays from one sentence to another. The people on the screen talk while it plays.
  const play = async (from = 0, to, o = {}) => {
    const me = ++turn; on = true; airOn(it, true);
    const ok = await playLines(it, from, to ?? it.lines.length - 1, { rate: 1, ...o, onLine: i => { if (me !== turn) return; if (i >= 0) { cur = i; airLine(it, i, o.rate); } mine(i); } });
    if (me !== turn) return false; on = false; if (to == null && ok !== false) airLine(it, -1); airOn(it, false); return ok;
  };
  const mine = i => document.querySelectorAll('#view [data-l]').forEach(b => b.classList.toggle('now', +b.dataset.l === i));
  const wireAir = () => {
    const on1 = (s, f) => { const b = $(s); if (b) b.onclick = f; }, step = d => { const n = Math.max(0, Math.min(it.lines.length - 1, cur + d)); play(n, n); };
    on1('#play', () => (on ? quiet() : play())); on1('#prev', () => step(-1)); on1('#again', () => step(0)); on1('#nextL', () => step(1));
  };

  // 1. Six words, and how to listen.
  const words = () => {
    render(t.lvl + ' recording', `${top(0)}<div class="wpic low">${stopPicture({ kind: 'recording', id: t.id }, { foot: true })}</div><section class="lead"><p class="small muted">${esc((KIND[t.kind] || t.kind)[0].toUpperCase() + (KIND[t.kind] || t.kind).slice(1))}, about ${secs(t)} seconds</p><h2 lang="fr">${esc(t.title)}</h2><p>${esc(t.title_en)}</p></section><h3>Six words to know first</h3>${rowsHtml(t.words)}
      <div class="navrow">${T.any() ? '' : '<button id="once">Like in the exam</button>'}<button class="primary grow" id="nx">Step by step</button></div>`, opt);
    halt = wireRows(t.words); const go = x => { halt(); halt = null; stop(); exam = x; k = 0; if (exam) once(() => ask()); else hear(); }; $('#nx').onclick = () => go(false); if ($('#once')) $('#once').onclick = () => go(true);
  };
  // 2. Step by step: the question first, then the recording. The third time it plays once only, and the question comes after it.
  const TASK = [['First, the main idea', 'Read the question, then listen to the whole recording.'], ['Now a detail', 'The same recording. This time you know what it is about.'], ['One time only', 'It plays once. Then the question comes, like in the exam.']];
  const hear = () => {
    const q = t.q[k]; cur = -1; if (k === 2) return once(() => ask());
    render(`Question ${k + 1} of ${all}`, `${top(1 + k * 2)}<p class="small muted">${TASK[k][0]}. ${TASK[k][1]}</p><h2 class="zq tapfr" lang="fr">${esc(q.q)}${en ? E(q.q_en) : ''}</h2>${airHtml(it, {})}${speedHtml({ voice: false, replay: '#again' })}
      <p class="small muted">The small buttons go back one sentence, say it again, or go on.</p><div class="navrow">${mode === 'none' ? '' : `<button id="enT">${en ? 'Hide English' : 'Show English'}</button>`}<button class="primary grow" id="nx">Answer</button></div>`, opt);
    wireAir(); if ($('#enT')) $('#enT').onclick = () => { quiet(); en = !en; hear(); }; $('#nx').onclick = () => { quiet(); ask(); }; onBack(back);
  };
  const back = () => { hush(); quiet(); if (k) { k--; ask(); } else words(); };
  // It plays one time. A phone call or another sound may stop it: then it can start again.
  const once = then => {
    last = hear;
    render(exam ? 'Like in the exam' : `Question ${k + 1} of ${all}`, `${top(exam ? 1 : 1 + k * 2)}<p class="muted">${exam ? 'It plays one time. Then three questions come.' : `${TASK[2][0]}. ${TASK[2][1]}`}</p>${airHtml(it, { mode: 'once' })}${exam ? '' : SKIP}`, opt); onSkip(() => { T.pass(t.q[k]); quiet(); k++; read(); }); if (!exam) onBack(back);
    $('#play').onclick = async () => { const b = $('#play'); b.disabled = true; const ok = await play(0, undefined, { real: true }); if (gone || !b.isConnected) return; if (ok === false) { b.disabled = false; return; } then(); };
  };
  // 3. Four answers. Each one says why after the choice, with the sentences that prove it.
  const ask = () => {
    const q = t.q[k]; let pick = -1; last = ask;
    const go = () => { hush(); quiet(); k++; if (k >= all) read(); else if (exam) ask(); else hear(); };
    const proof = () => `<div class="chat">${q.ev.map(i => bub(i)).join('')}</div>`;
    const draw = () => {
      const done = pick >= 0;
      render(`Question ${k + 1} of ${all}`, `${top(2 + k * 2)}<h2 class="zq tapfr" lang="fr">${esc(q.q)}${done && mode !== 'none' || en ? E(q.q_en) : ''}</h2><div class="choices">${q.ch.map((c, i) => `<button class="choice ${done ? (i === q.a ? 'right' : i === pick ? 'wrong' : '') : ''}" data-i="${i}" lang="fr" ${done ? 'disabled' : ''}><span>${esc(c)}${done || en ? E(q.en[i]) : ''}</span></button>${done ? `<div class="why">${i === q.a ? '<b>✓ Right.</b> ' : ''}${esc(q.why[i])}</div>` : ''}`).join('')}</div>
        ${done ? `<p class="small muted" style="margin:16px 0 6px">They said it here. Tap to hear it again.</p>${speedHtml({ voice: false })}${proof()}` : exam ? '' : k === 2 ? SKIP : `<div class="navrow"><button class="grow" id="bk">Listen again</button>${SKIP}</div>`}`, opt); onSkip(() => { T.pass(q); go(); }); if (!done && !exam && k === 2) onBack(() => { quiet(); hear(); });
      if (!done) { if ($('#bk')) $('#bk').onclick = hear; document.querySelectorAll('#view [data-i]').forEach(b => b.onclick = () => { pick = +b.dataset.i; check(); }); return; }
      dress(document.querySelector('#view'), firstFace(it)); wireLines();
      const ok = pick === q.a, el = document.createElement('div'); el.className = 'fbar ' + (ok ? 'good' : 'badf'); el.setAttribute('role', 'status');
      el.innerHTML = `<div class="in"><div class="msg">${ok ? 'You heard it' : 'Not quite. Look at the reasons'}</div><div class="row"><button class="primary" id="next">${k + 1 < all ? 'Next question' : 'Read what they said'}</button></div></div>`;
      document.body.appendChild(el); document.body.classList.add('hasbar'); $('#next').onclick = go; $('#next').focus({ preventScroll: true });
      const r = document.querySelector('#view .choice.right'); if (r && r.getBoundingClientRect().bottom > innerHeight - el.offsetHeight - 60) r.scrollIntoView({ block: 'center' });      // the bar must not hide the right answer
    };
    const check = () => { const ok = pick === q.a; if (T.first(q, ok)) { answered(C.byId[q.id], ok); bump('listening'); dayRec(); save(); } draw(); ding(ok); };
    draw();
  };
  const bub = i => { const [w, fr] = t.lines[i]; return `<button class="bub ${w === t.lines[0][0] ? '' : 'me'}" data-l="${i}"><b lang="fr">${esc(fr)}</b>${mode === 'none' ? '' : `<span>${esc(t.en[i])}</span>`}</button>`; };
  const wireLines = () => document.querySelectorAll('#view [data-l]').forEach(b => b.onclick = () => play(+b.dataset.l, +b.dataset.l, { rate: .85 }));
  // 4. The words of the whole recording.
  const read = () => {
    render('What they said', `${top(STEPS - 1)}<h2 class="zq">Read it while you listen</h2><p class="muted">Tap a sentence to hear it slowly.</p>${speedHtml({ voice: false, stick: true, replay: '#play' })}<div class="chat">${t.lines.map((_, i) => bub(i)).join('')}</div>
      <div class="navrow"><button id="play">🔊 Play all</button><button class="primary grow" id="nx">Finish</button></div>`, opt);
    dress(document.querySelector('#view'), firstFace(it)); wireLines(); $('#play').onclick = () => (on ? quiet() : play()); $('#nx').onclick = () => { quiet(); end(); }; if (!exam) onBack(() => { quiet(); k = all - 1; last(); });      // last: the question, or the recording if it was passed unheard
  };
  const end = () => {
    const { right, skipped } = T.sum(), old = state.zero[t.id]; state.zero[t.id] = { date: today(), ...keepBest(old, right, all, skipped), n: (old?.n || 0) + 1, ...(exam ? { exam: 1 } : {}) }; dayRec(); save(); const n = nextRecording();
    const word = right === all ? (exam ? 'All three after hearing it one time. That is what the exam asks.' : 'You stayed with it from start to end. Next time, try it like in the exam.') : right ? 'Long recordings get easier with each one. Hear this one again tomorrow.' : 'This was a hard one. Read the words once more, then listen again tomorrow.';
    render('Recording finished', `${fin({ stop: { kind: 'recording', id: t.id }, right, of: all, skipped, title: `${right} of ${all} right`, text: word })}
      <div class="ends"><a class="btn wide primary startbtn" href="#/today">Back to your path</a>${n ? `<a class="btn wide" href="#/recordings/${n.id}"><span>Next: <span lang="fr">${esc(n.title)}</span></span></a>` : ''}<a class="btn wide" href="#/ear/${t.id}">Hear it on the way, with the English</a><button class="wide" id="re">Hear it again</button></div>`, opt);
    $('#re').onclick = () => { gone = true; screenRecordings(t.id); };
  };
  words();
}
