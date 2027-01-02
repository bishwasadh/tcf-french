// Write it step by step (data/v2/write.json, source tools/write-src.txt): 12 guided texts for the three writing tasks of the exam.
// One text = the task, six phrases, five short questions, the plan in the right order, then the learner's own text, one part at a time.
// Every part says what to write, gives the start of a sentence to tap, and shows how the example says it. At the end the whole text can be checked (feedback.js).
// Progress is kept in state.zero under the text's id (wr01 ...), the text itself in state.writings like every other text. What is not finished waits in localStorage.
import { state, save, today, dayRec, bump, keepText, put, keepBest } from './store.js';
import { C } from './content.js';
import { stop } from './speech.js';
import { $, esc, render, onLeave, wc, shuffle, toast, accentBar, SKIP, onSkip, onBack, tally } from './ui.js';
import { rowsHtml, wireRows } from './ladder.js';
import { enMode } from './help.js';
import { ding, hush } from './ding.js';
import { writingPanel, newDraft, draftMark } from './feedback.js';
import { tuVous, rulesFor } from './v2.js';
import { stopPic, mark, fin, wordBar, fillBar } from './social.js';
import { stopPicture } from './art.js';
import { frRow } from './examfr.js';
import { repairRow } from './repair.js';
import { joinRow } from './join.js';
import { backRow } from './writeback.js';

export const guides = () => C.v2.write?.guides || [];
export const guidesDone = () => guides().filter(g => state.zero[g.id]).length;
export const nextGuide = task => guides().find(g => !state.zero[g.id] && (!task || g.task === task)) || null;
export const guideToday = () => guides().some(g => state.zero[g.id]?.date === today());
const TASK = { t1: ['Task 1', 'A short message'], t2: ['Task 2', 'A story with your opinion'], t3: ['Task 3', 'Two opinions, then yours'] };
const sizeOf = g => C.writing.tasks.find(t => t.id === g.task);

const row = (g, i) => { const d = state.zero[g.id]; return `<li data-k="writing"><a class="zrow" href="#/write/${g.id}">${stopPic({ kind: 'write', id: g.id }, mark(d))}<span class="grow">${i + 1}. <span lang="fr">${esc(g.title)}</span><span class="small muted sub">${d ? `Written, ${d.words} words` : esc(g.title_en)}</span></span></a></li>`; };
// For the page of one exam task (app.js): the guided texts of this task.
export function guideRows(task) {
  const L = guides().filter(g => g.task === task); if (!L.length) return '';
  return `<section class="group"><h3>Learn it step by step</h3><p class="small muted">Six phrases, a plan, then your own text, one small part at a time.</p><ul class="rows list">${L.map(row).join('')}</ul></section>`;
}
function screenList() {
  const L = guides(), nx = nextGuide(), some = guidesDone();
  render('Write step by step', `<section class="lead"><h2>${some ? `${some} of ${L.length} written` : 'Three tasks, one small part at a time'}</h2><p>The exam asks for three texts in 60 minutes. Here you learn the phrases and the plan first, then you write your own text sentence by sentence.</p></section>
    ${nx ? `<a class="btn primary wide startbtn" href="#/write/${nx.id}"><span>${some ? 'Next' : 'Start'}: <span lang="fr">${esc(nx.title)}</span></span></a>` : ''}
    <details class="tip"><summary>What the examiners look for</summary><p><b>Everything the task asks for.</b> If it says when, where and why, all three must be there.</p><p><b>The number of words.</b> A text that is too short, too long, missing or about something else can put the whole writing part below A1. So count, and never leave a task empty.</p><p><b>Joined ideas.</b> First, then, but, because, that is why.</p><p><b>Your own words.</b> In task 3 you may not copy the two documents.</p><p class="small muted">From the description of the test by the Université de Sherbrooke, a test centre.</p></details>
    <details class="tip"><summary>How to share the 60 minutes</summary><p>About 10 minutes for task 1, 20 for task 2 and 25 for task 3. Keep 5 minutes to read everything again: verbs, accents, le or la.</p></details>
    ${frRow()}${joinRow()}${backRow()}${repairRow()}
    ${Object.entries(TASK).map(([t, [a, b]]) => { const M = L.filter(g => g.task === t), z = C.writing.tasks.find(x => x.id === t); return `<section class="group"><h3>${a}. ${b} <span class="muted">${z.min} to ${z.max} words</span></h3><ul class="rows list">${M.map(row).join('')}</ul></section>`; }).join('')}
    <p class="small muted">Written for this app. The people in the examples are invented. No French teacher has checked them yet.</p>`, { back: '#/writing', tab: 'practice' });
}

export function screenWrite(id) {
  const g = guides().find(x => x.id === id); if (!g) return screenList();
  const task = sizeOf(g), opt = { back: '#/write', tab: 'practice' }, en = enMode() !== 'none', KEY = 'draft-' + g.id, P = g.parts, all = 3 + g.q.length + 2 + P.length + 1;
  const T = tally(); let halt = null; onLeave(() => { hush(); if (halt) halt(); stop(); });
  const top = n => `<div class="zbar" role="progressbar" aria-label="Progress" aria-valuenow="${n}" aria-valuemax="${all}"><i style="width:${Math.round(n / all * 100)}%"></i></div>`;
  let mine = []; try { mine = JSON.parse(localStorage.getItem(KEY)) || []; } catch { } if (!Array.isArray(mine)) mine = [];
  const keep = () => { try { mine.some(x => x?.trim()) ? put(KEY, JSON.stringify(mine)) : localStorage.removeItem(KEY); } catch { } };
  const E = s => (en ? `<p class="small muted">${esc(s)}</p>` : '');
  const docs = () => (g.docs.length ? g.docs.map(([f, e], i) => `<section class="text"><p class="small muted" style="margin:0 0 4px">Document ${i + 1}</p><p class="tapfr" lang="fr" style="margin:0">${esc(f)}</p>${en ? `<details class="small"><summary>What does it mean?</summary><p>${esc(e)}</p></details>` : ''}</section>`).join('') : '');
  const taskHtml = () => `<p class="tapfr" lang="fr">${esc(g.fr)}</p>${E(g.en)}${docs()}`;
  const bar = (ok, msg, why, label, go) => {
    const el = document.createElement('div'); el.className = 'fbar ' + (ok ? 'good' : 'badf'); el.setAttribute('role', 'status');
    el.innerHTML = `<div class="in"><div class="msg">${msg}</div>${why ? `<p class="small">${esc(why)}</p>` : ''}<div class="row"><button class="primary" id="next">${label}</button></div></div>`;
    document.body.appendChild(el); document.body.classList.add('hasbar'); $('#next').onclick = () => { hush(); go(); }; $('#next').focus({ preventScroll: true });
    const r = document.querySelector('#view .choice.right'); if (r && r.getBoundingClientRect().bottom > innerHeight - el.offsetHeight - 60) r.scrollIntoView({ block: 'center' });
  };

  // 1. The task, and what the reader must find.
  const intro = () => {
    const has = mine.some(x => x?.trim());
    render(TASK[g.task][0], `${top(0)}<div class="wpic low">${stopPicture({ kind: 'write', id: g.id }, { foot: true })}</div><section class="lead"><p class="small muted">${TASK[g.task][1]}, ${task.min} to ${task.max} words</p><h2 lang="fr">${esc(g.title)}</h2></section><section class="taskbox">${taskHtml()}</section>
      <h3>The reader must find</h3><ul class="need">${g.need.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <div class="navrow"><button id="skip">${has ? 'Go on with my text' : 'Write now'}</button><button class="primary grow" id="nx">Learn six phrases</button></div>`, opt);
    $('#nx').onclick = words; $('#skip').onclick = () => { const k = P.findIndex((_, i) => !mine[i]?.trim()); part(has ? (k < 0 ? P.length : k) : 0); };
  };
  // 2. Six phrases with their sound.
  const words = () => {
    render('Six phrases', `${top(1)}<section class="lead"><h2>Six phrases for this text</h2><p>Listen, and say each one out loud.</p></section>${rowsHtml(g.words)}<div class="navrow"><button class="primary grow" id="nx">Try them</button></div>`, opt);
    halt = wireRows(g.words); const go = f => () => { halt(); halt = null; stop(); f(); }; $('#nx').onclick = go(() => quiz(0)); onBack(go(intro));
  };
  // 3. Two questions about the phrases, then the three of this text.
  const W = shuffle(g.words), Q = [...W.slice(0, 2).map(w => { const ch = shuffle([w, ...W.filter(x => x !== w).slice(0, 2)]); return { q: w[0], sub: 'What does it mean?', ch: ch.map(x => x[1]), a: ch.indexOf(w), why: '' }; }), ...g.q];
  const quiz = k => {
    if (k >= Q.length) return plan();
    const q = Q[k]; let pick = -1;
    const draw = () => {
      const done = pick >= 0;
      render('Which one?', `${top(2 + k)}${q.sub ? `<p class="small muted">${q.sub}</p><h2 class="zq tapfr" lang="fr">${esc(q.q)}</h2>` : `<h2 class="zq">${esc(q.q)}</h2>`}<div class="choices">${q.ch.map((c, i) => `<button class="choice ${done ? (i === q.a ? 'right' : i === pick ? 'wrong' : '') : ''}" data-i="${i}" ${q.sub || q.en ? '' : 'lang="fr"'} ${done ? 'disabled' : ''}><span>${esc(c)}</span></button>`).join('')}</div>${done ? '' : SKIP}`, opt); onSkip(() => { T.pass(q); hush(); quiz(k + 1); }); if (!done) onBack(() => { hush(); if (k) quiz(k - 1); else words(); });
      if (!done) document.querySelectorAll('#view [data-i]').forEach(b => b.onclick = () => { pick = +b.dataset.i; T.first(q, pick === q.a); draw(); ding(pick === q.a); bar(pick === q.a, pick === q.a ? 'Right' : 'Not quite', q.why, 'Next', () => quiz(k + 1)); });
    };
    draw();
  };
  // 4. The plan: tap the parts in the right order, then see them in the example.
  let planned = false;      // the plan was made in this round, so the first part goes back to it
  const plan = () => {
    const L = shuffle(P.map((_, i) => i)); let at = planned ? P.length : 0, miss = false;
    if (L.every((x, i) => x === i)) L.reverse();
    const draw = () => {
      render('The plan', `${top(2 + Q.length)}<section class="lead"><h2>${at < P.length ? (at ? 'What comes next?' : 'What comes first?') : 'This is your plan'}</h2></section>${at ? `<ol class="plan">${P.slice(0, at).map(p => `<li><b>${esc(p.l)}</b> <span class="small muted">${esc(p.do)}</span></li>`).join('')}</ol>` : ''}
        ${at < P.length ? `<div class="choices">${L.filter(i => i >= at).map(i => `<button class="choice" data-p="${i}"><span>${esc(P[i].l)}</span></button>`).join('')}</div>` : '<div class="navrow"><button class="primary grow" id="nx">Write my text</button></div>'}`, opt);
      document.querySelectorAll('#view [data-p]').forEach(b => b.onclick = () => { if (+b.dataset.p === at) { at++; if (P.length - at === 1) at = P.length; if (at === P.length) ding(!miss); draw(); } else { miss = true; b.classList.add('wrong'); b.disabled = true; } });
      if ($('#nx')) $('#nx').onclick = () => { hush(); planned = true; part(0); }; onBack(() => { hush(); if (!at) return quiz(Q.length - 1); at = at === P.length ? at - 2 : at - 1; draw(); });
    };
    draw();
  };
  // 5. The text, one part at a time.
  const startOf = s => { const x = s.replace(/^…[\s]*/, '').split('…')[0]; return x.endsWith(' ') || /[,'’]$/.test(x) ? x : x + ' '; };
  const part = k => {
    if (k >= P.length) return whole();
    const p = P[k], sofar = () => wc(mine.filter(Boolean).join('\n'));
    render(`Part ${k + 1} of ${P.length}`, `${top(3 + Q.length + k)}<section class="lead"><h2>${esc(p.l)}</h2><p>${esc(p.do)}</p></section>
      ${g.docs.length && k < 3 ? `<details class="tip" ${k ? 'open' : ''}><summary>Read the two documents again</summary>${docs()}</details>` : ''}
      <div class="startchips" role="group" aria-label="Start with">${p.start.map((s, i) => `<button data-s="${i}" lang="fr">${esc(s)}</button>`).join('')}</div>
      ${accentBar('txt', true)}<textarea id="txt" lang="fr" autocorrect="off" spellcheck="false" autocapitalize="sentences" style="min-height:120px" placeholder="Écrivez ici…" aria-label="Your text for this part">${esc(mine[k] || '')}</textarea>${wordBar(task.min, task.max)}<div class="counter" id="cnt"></div>
      <details class="tip" id="ex"><summary>How the example says it</summary><p class="tapfr" lang="fr" style="white-space:pre-wrap">${esc(p.fr)}</p></details>
      <div class="navrow"><button id="bk">Back</button><button class="primary grow" id="nx">${k + 1 < P.length ? 'Next part' : 'Put it together'}</button></div>`, opt);
    const ta = $('#txt'), upd = () => { mine[k] = ta.value; keep(); fillBar(sofar()); $('#cnt').textContent = `${sofar()} words so far, ${task.min} to ${task.max} in the end`; };
    ta.oninput = upd; upd();
    document.querySelectorAll('#view [data-s]').forEach(b => b.onclick = () => { const s = startOf(p.start[+b.dataset.s]), a = ta.selectionStart ?? ta.value.length, z = ta.selectionEnd ?? a, pre = ta.value.slice(0, a); const gap = pre && !/\s$/.test(pre) && !/^,/.test(s) ? ' ' : ''; ta.value = pre + gap + s + ta.value.slice(z); const at = a + gap.length + s.length; ta.focus(); ta.setSelectionRange(at, at); upd(); });
    $('#bk').onclick = () => (k ? part(k - 1) : planned ? plan() : intro());
    $('#nx').onclick = () => { if (!ta.value.trim() && !ta.dataset.warned) { ta.dataset.warned = 1; toast('This part is still empty. Tap again to leave it out.'); return; } part(k + 1); };
  };
  // 6. The whole text: count, check, compare, save.
  const whole = () => {
    const base = mine.map(x => (x || '').trim()).filter(Boolean).join('\n'), ALL = KEY + '-all'; let was = null; try { was = JSON.parse(localStorage.getItem(ALL)); } catch { }
    const text = was?.base === base && was.text?.trim() ? was.text : base; newDraft();      // what was changed here is kept, too: a phone may close the app while it waits
    render('Your text', `${top(all - 1)}<section class="lead"><h2>Read it once more</h2><p>Is everything there? ${g.need.map(x => esc(x)).join(', ')}.</p></section>
      ${accentBar('txt', true)}<textarea id="txt" class="tall" lang="fr" autocorrect="off" spellcheck="false" autocapitalize="sentences" aria-label="Your whole text">${esc(text)}</textarea>${wordBar(task.min, task.max)}<div class="counter" id="cnt"></div><div class="note" id="tv" hidden></div>
      <div id="chk" style="margin-top:12px"></div>
      <details class="tip"><summary>The whole example, ${g.n} words</summary>${P.map(p => `<p class="small muted" style="margin:10px 0 0">${esc(p.l)}</p><p class="tapfr" lang="fr" style="white-space:pre-wrap;margin:0">${esc(p.fr)}</p>`).join('')}</details>
      <div class="navrow"><button id="bk">Back</button><button class="primary grow" id="save">Save my text</button></div>`, opt);
    const ta = $('#txt'), upd = () => { const n = wc(ta.value), r = tuVous(ta.value); fillBar(n); $('#cnt').textContent = `${n} words, ${n < task.min ? `${task.min - n} more needed` : n > task.max ? `${n - task.max} too many` : 'good length'}`; $('#cnt').className = 'counter ' + (n < task.min ? 'low' : n > task.max ? 'high' : 'okc'); $('#tv').hidden = !r.mixed || g.task === 't3'; $('#tv').textContent = 'You use both tu and vous. Choose one for the whole text.'; };
    let changed = text !== base; const keepAll = () => { changed = true; try { put(ALL, JSON.stringify({ base, text: ta.value })); } catch { } }; ta.oninput = () => { keepAll(); upd(); }; upd();
    writingPanel($('#chk'), { text: () => ta.value, put: x => { ta.value = x; keepAll(); upd(); }, task });
    $('#bk').onclick = () => { if (changed && !confirm('Go back to the parts? What you changed here is lost.')) return; localStorage.removeItem(ALL); part(P.length - 1); };
    $('#save').onclick = () => {
      const n = wc(ta.value); if (n < 10) { toast('Write a bit more first.'); return; }
      keepText({ task: g.task, prompt: g.id, text: ta.value, words: n, ...draftMark() });
      const { right, skipped, asked } = T.sum(); state.zero[g.id] = { date: today(), ...(asked ? keepBest(state.zero[g.id], right, asked, skipped) : { right: state.zero[g.id]?.right || 0, of: state.zero[g.id]?.of || 0 }), words: n, n: (state.zero[g.id]?.n || 0) + 1 };
      bump('writing'); dayRec(); if (save()) { localStorage.removeItem(KEY); localStorage.removeItem(ALL); } mine = []; end(ta.value, n);
    };
  };
  const end = (text, n) => {
    const nx = nextGuide(g.task) || nextGuide(), lvl = draftMark().lvl;
    render('Text saved', `${fin({ stop: { kind: 'write', id: g.id }, right: Math.min(n, task.min), of: task.min, title: `${n} words in French`, text: `${n < task.min ? `The exam wants at least ${task.min} for this task. Next time, add one more detail to each part.` : n > task.max ? `The exam wants ${task.max} at most for this task. Cut what the reader does not need.` : 'The right length for this task.'}${lvl ? ` Rough level: <b>${esc(lvl)}</b>.` : ''}` })}
      <h3>Your text</h3><div class="mtext" lang="fr" style="white-space:pre-wrap">${esc(text)}</div>${rulesFor(text, { id: g.task }, { fr: [g.fr, ...g.docs.map(d => d[0])].join(' . ') }, { examples: [P.map(p => p.fr).join('\n')] })}<h3>The example</h3><div class="mtext" lang="fr">${P.map(p => `<p class="tapfr" style="white-space:pre-wrap">${esc(p.fr)}</p>`).join('')}</div><p class="small muted">Find one thing in the example that you want to use next time.</p>
      <div class="ends"><a class="btn wide primary startbtn" href="#/today">Back to your path</a>${nx ? `<a class="btn wide" href="#/write/${nx.id}"><span>Next: <span lang="fr">${esc(nx.title)}</span></span></a>` : ''}<a class="btn wide" href="#/timed/w/${g.task}">Now with the clock</a></div>`, opt);
  };
  intro();
}
