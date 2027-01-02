// Write it back (#/writeback): read a short text, then see only its English and write the French again, sentence by sentence.
// The texts are the 82 simple examples of the writing topics (data/v2/writing-simple.json, source tools/writing-simple-src.txt), in parts of four to seven sentences.
// There is more than one right way to say a thing, so nothing is called wrong: the example is shown beside your sentence and the words that differ are marked.
// Only what is surely a mistake is named (ownMistakes in marking.js). Sentences that were far off come once more at the end of the part.
// Progress is kept in state.zero under wb-<topic>: { date, right, of, p: parts done, ps: parts in all }. It is read and written; every sentence can also be heard (a clip, or the voice of the device).
import { state, save, today, dayRec, bump } from './store.js';
import { C } from './content.js';
import { stop, speak, speakRow } from './speech.js';
import { $, esc, render, onLeave, toast, answerBar, accentBar } from './ui.js';
import { pronHtml, spelled, speedHtml, barSpeed } from './say.js';
import { pic, mark, art, finTop } from './social.js';
import { topicThumb } from './art.js';
import { ownMistakes } from './marking.js';
import { sentences, partsOf, compare, clean } from './compare.js';
import { topicName } from './v2.js';
import { ding, hush } from './ding.js';

const view = () => $('#view'), key = id => 'wb-' + id, zOf = id => state.zero[key(id)], done = id => { const z = zOf(id); return !!z && z.p >= z.ps; };
const tasks = () => C.writing.tasks, topics = () => tasks().flatMap(t => t.prompts.map(p => ({ ...p, task: t })));
export const backsDone = () => topics().filter(p => done(p.id)).length;
export const backToday = () => Object.entries(state.zero).some(([k, z]) => k.startsWith('wb-') && z.date === today());
// First a text you have begun, then the next new one: the short messages of task 1 come first.
export const nextBack = () => topics().find(p => zOf(p.id) && !done(p.id)) || topics().find(p => !zOf(p.id)) || null;
export const backTitle = p => topicName(p);
export const backRow = () => `<ul class="rows"><li data-k="writing"><a class="zrow" href="#/writeback">${art('again', 'leaf')}<span class="grow">Write it back<span class="small muted sub">${backsDone() ? `${backsDone()} of ${topics().length} texts done` : 'Read a short text, then write it again from the English'}</span></span></a></li></ul>`;

let texts = null;
const load = async () => { try { texts ||= (await (await fetch('data/v2/writing-simple.json', { signal: AbortSignal.timeout?.(40000) })).json()).texts; } catch { } return texts; };

// ---- Your sentence beside the example (the words themselves are matched in js/compare.js) ----
const marked = W => W.map(w => (w.k === 'same' ? esc(w.t) : `<span class="wb-${w.k}">${esc(w.t)}</span>`)).join(' ');
const sure = (typed, model) => ownMistakes(typed).filter(x => !clean(model).includes(clean(x.bad).trim())).slice(0, 2);

// ---- The pages ----
const row = p => { const z = zOf(p.id); return `<li data-k="writing"><a class="zrow" href="#/writeback/${p.id}">${pic(topicThumb(p.id), mark(done(p.id)))}<span class="grow">${esc(topicName(p))}<span class="small muted sub">${z ? (done(p.id) ? 'Done' : `Part ${z.p} of ${z.ps} done`) : esc(p.en)}</span></span></a></li>`; };
const SAY = { t1: 'Task 1, a short message', t2: 'Task 2, a story with your opinion', t3: 'Task 3, your view on two opinions' };
function screenList() {
  const n = nextBack(), some = backsDone();
  render('Write it back', `<section class="lead"><h2>${some ? `${some} of ${topics().length} texts done` : 'Read it, then write it again'}</h2><p>You read a few French sentences with their English. Then only the English stays, and you write the French yourself. That trains the words and their order, which all three writing tasks need.</p></section>
    ${n ? `<a class="btn primary wide startbtn" href="#/writeback/${n.id}">${zOf(n.id) ? 'Go on' : some ? 'Next' : 'Start'}: ${esc(topicName(n))}</a>` : ''}
    ${tasks().map(t => `<section class="group"><h3>${esc(SAY[t.id] || t.name)}</h3><ul class="rows list">${t.prompts.map(row).join('')}</ul></section>`).join('')}
    <p class="small muted">The texts are written for this app, in short and simple sentences. No French teacher has read them yet.</p>`, { back: '#/writing', tab: 'practice' });
}

export async function screenWriteback(id) {
  const p = topics().find(x => x.id === id); if (!p) return screenList();
  const opt = { back: '#/writeback', tab: 'practice' }, title = topicName(p), hash = location.hash; onLeave(() => { hush(); stop(); });
  if (!texts) render(title, '<p class="muted">One moment…</p>', opt);
  const x = (await load())?.[id]; if (location.hash !== hash) return;
  if (!x) return render(title, '<div class="note">This text could not be opened. Connect to the internet once and try again.</div>', opt);
  const P = partsOf(sentences(x)), z = zOf(id), at = z && z.p < P.length ? z.p : 0;
  part(p, title, P, at, opt);
}

function part(p, title, P, at, opt) {
  const S = P[at], ask = S.filter(s => s.ask), many = P.length > 1, where = many ? `Part ${at + 1} of ${P.length}` : '';
  const paras = [...new Set(S.map(s => s.para))].map(i => S.filter(s => s.para === i));
  render(title, `<section class="lead"><h2>Read it first</h2><p>${where ? `${where}. ` : ''}Tap a word to see what it means. Then you write these ${ask.length} sentences again, from the English.</p></section>
    <button class="wide" id="play"></button>${speedHtml()}
    <div class="mtext wbread">${paras.map(L => `<div>${L.map(s => `<p class="tapfr" lang="fr" data-n="${S.indexOf(s)}">${esc(s.fr)}</p>${s.en === s.fr ? '' : `<p class="small muted en">${esc(s.en)}</p>`}`).join('')}</div>`).join('')}</div>
    <button class="primary wide startbtn" id="nx">Write it back</button>`, opt);
  let run = 0, on = false; const b = $('#play'), light = k => view().querySelectorAll('[data-n]').forEach(e => e.classList.toggle('now', +e.dataset.n === k)), face = x => { on = x; b.textContent = x ? '■ Stop' : '🔊 Listen to it'; if (!x) light(-1); }; face(false);
  b.onclick = async () => { const me = ++run; stop(); if (on) return face(false); face(true); await speakRow(S.map((s, k) => ({ fr: s.fr, k, gap: 500 })), { onItem: k => me === run && b.isConnected && light(k) }); if (me === run && b.isConnected) face(false); };
  $('#nx').onclick = () => { stop(); write(p, title, P, at, opt); };
}

function write(p, title, P, at, opt) {
  const ask = P[at].filter(s => s.ask), Q = ask.map(s => ({ s, again: false })), res = new Map(); let i = 0, hits = 0, of = 0;
  const draw = () => {
    if (i >= Q.length) return end(); const { s, again } = Q[i], M = s.fr.replace(/\s+([?!:;»])/g, '\u00a0$1').replace(/«\s+/g, '«\u00a0').split(' '); let given = 0, over = false;
    render(title, `<div class="zbar" role="progressbar" aria-label="Sentence ${i + 1} of ${Q.length}" aria-valuenow="${i + 1}" aria-valuemax="${Q.length}"><i style="width:${Math.round((i + .3) / Q.length * 100)}%"></i></div>
      <p class="small muted">${again ? 'Once more, now that you have seen it' : 'Write it in French'}</p><h2 class="zq">${esc(s.en)}</h2>
      <p class="wbhint" id="hint" lang="fr" hidden></p>
      <textarea id="ans" enterkeyhint="go" lang="fr" rows="2" autocomplete="off" autocapitalize="sentences" autocorrect="off" spellcheck="false" aria-label="Your French sentence"></textarea>${accentBar('ans', true)}
      <div class="navrow"><button id="word">Give me a word</button><button class="primary grow" id="check">Check</button></div>`, opt);
    const f = $('#ans'), h = $('#hint');
    const next = () => { hush(); stop(); i++; draw(); };
    const go = () => {
      if (over) return; const v = f.value.trim(); if (!v) return toast('Write what you know. One word is a start.');
      over = true; f.disabled = true; view().querySelectorAll('.navrow button,.accents button').forEach(b => { b.disabled = true; });
      const r = compare(v, s.fr, spelled), own = r.same ? [] : sure(v, s.fr), fine = r.share >= .6 && given <= M.length / 2; if (!again) { hits += r.hits; of += r.of; } res.set(s, { v, r }); if (!fine && !again) Q.push({ s, again: true });
      ding(r.share >= .6); bump('drills'); save(); const W = new Set(r.W.map(w => w.k));
      answerBar(fine ? true : null, r.same ? 'Word for word the same' : r.order ? 'Right, in another order' : `${r.hits} of ${r.of} words like the example`,
        `${r.same ? '' : `<span class="sub">In the example</span>`}<span class="fixed" lang="fr">${marked(r.W)}</span>${pronHtml(s.fr)}<button class="wbsay" id="wbsay">🔊 Listen</button>${barSpeed()}
        ${own.map(o => `<span class="sub fb-fix"><s lang="fr">${esc(o.bad.trim())}</s> <span class="vh">becomes</span> <b lang="fr">${esc(o.good.trim())}</b></span>`).join('')}
        ${W.has('other') ? '<span class="sub">Yellow: you wrote this another way, or left it out. Another way can be right too.</span>' : ''}${W.has('near') ? '<span class="sub">Underlined: nearly the same, so compare the letters.</span>' : ''}${!fine && !again ? '<span class="sub">This one comes once more at the end.</span>' : ''}`, next);
      const say = $('#wbsay'); say.onclick = () => speak(s.fr, { rate: .85 }); setTimeout(() => { if (say.isConnected) say.click(); }, 450);      // you wrote it, now you hear it
    };
    $('#word').onclick = () => { given = Math.min(M.length, given + 1); h.hidden = false; h.textContent = M.slice(0, given).join(' ') + (given < M.length ? ' …' : ''); if (given === M.length) $('#word').disabled = true; f.focus({ preventScroll: true }); };
    $('#check').onclick = go; f.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); go(); } }; f.focus({ preventScroll: true });
  };
  const end = () => {
    const k = key(p.id), old = state.zero[k], good = ask.filter(s => res.get(s).r.share >= .6).length, first = !old || old.p <= at;
    state.zero[k] = { ...old, date: today(), right: (at && old ? old.right : 0) + good, of: (at && old ? old.of : 0) + ask.length, p: Math.max(old?.p || 0, at + 1), ps: P.length, n: (old?.n || 0) + (at + 1 === P.length ? 1 : 0) };
    if (!first && old) { state.zero[k].right = old.right; state.zero[k].of = old.of; }      // a part done again does not count twice
    dayRec(); save(); const more = at + 1 < P.length, n = nextBack();
    render(title, `<section class="fin">${finTop({ picture: pic(topicThumb(p.id)), right: good, of: ask.length, title: more ? `Part ${at + 1} of ${P.length} is done` : 'You wrote the whole text', text: `${hits} of ${of} words were like the example. Now read it aloud once.` })}</section>
      <div class="mtext wbread">${P[at].map(s => `<p class="tapfr" lang="fr">${esc(s.fr)}</p>${res.has(s) && !res.get(s).r.same ? `<p class="small muted yours">You wrote: <span lang="fr">${esc(res.get(s).v)}</span></p>` : ''}`).join('')}</div>
      <div class="ends">${more ? `<button class="wide primary startbtn" id="go">Part ${at + 2} of ${P.length}</button>` : `<a class="btn wide primary startbtn" href="#/writing/${p.task.id}/${p.id}">Write your own text on this</a>`}<button class="wide" id="again">Do this part again</button>${!more && n ? `<a class="btn wide" href="#/writeback/${n.id}">Next text: ${esc(topicName(n))}</a>` : ''}<a class="btn wide" href="#/writeback">All texts</a></div>`, opt);
    const g = $('#go'); if (g) g.onclick = () => part(p, title, P, at + 1, opt); $('#again').onclick = () => part(p, title, P, at, opt);
  };
  draw();
}
