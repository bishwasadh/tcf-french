// Grammar lessons. One lesson = why it works (simple words, sometimes the same idea in Nepali), small pieces to tap,
// examples to hear and repeat, then a few questions, one per screen. Text: tools/grammar-src.txt, made by tools/build_grammar.py.
import { state, save, today, dayRec, bump, keepBest, daysBetween } from './store.js';
import { C } from './content.js';
import { speak, stop, quizClip, speakQuiz, SLOW } from './speech.js';
import { $, esc, render, onLeave, shuffle, SKIP, onSkip, onBack } from './ui.js';
import { pronHtml, speedHtml, barSpeed, wordByWord, wireWords } from './say.js';
import { ding, hush } from './ding.js';
import { finishHtml } from './road.js';
import { icon } from './icons.js';
import { voiceMsg, fin, stopPic, art, mark } from './social.js';
import { layWords } from './motion.js';
import { sameOrder } from './order.js';
import { stopPicture } from './art.js';
import { halfway, keepHalfway, dropHalfway, halfText, askHalfway } from './halfway.js';

const view = () => $('#view'); const opt = { back: '#/grammar', tab: 'practice' };
const all = () => C.v2.grammar?.lessons || [];
const rate = () => Math.min(state.settings.rate, .85);
export const marked = s => esc(s).replace(/\*([^*]+)\*/g, '<b lang="fr">$1</b>').replace(/>-/g, '>-\u2060');   // French words stand out; an ending like -iez is not cut at the end of a line
const WORDS = `<details class="tip"><summary>Grammar words in plain English</summary><ul class="plainlist">
  <li><b>noun</b>: a person, place or thing (table, city)</li>
  <li><b>verb</b>: an action or state (eat, be)</li>
  <li><b>basic form</b> (infinitive): the verb as in the dictionary (to eat = manger)</li>
  <li><b>describing word</b> (adjective): big, red</li>
  <li><b>singular / plural</b>: one / more than one</li>
  <li><b>masculine / feminine</b>: the two groups of French nouns (un / une)</li>
  <li><b>imparfait</b>: how things were, what you used to do (je mangeais)</li>
  <li><b>passé composé</b>: what you did (j'ai mangé)</li>
  <li><b>conditionnel</b>: what you would do (je mangerais)</li>
  <li><b>subjonctif</b>: the form after il faut que</li></ul></details>`;

// What the beginner course already taught (grammar lesson -> lesson of the course). In the plan these come last, as a review, so that the first weeks after the course bring something new. The list keeps its order.
const TAUGHT = { g01: 'z15', g02: 'z15', g03: 'z16', g13: 'z13', g05: 'z14', g06: 'z14', g07: 'z17', g08: 'z17', g09: 'z17', g12: 'z18', g14: 'z32', g15: 'z32', g17: 'z33', g18: 'z33', g19: 'z33', g38: 'z34', g40: 'z27' };
const nextNew = L => { const open = L.filter(x => !state.grammar[x.id]); return open.find(x => !state.zero[TAUGHT[x.id]]) || open[0]; };
// The first lesson not done yet, in the order of the list; when all are done, the weakest and oldest one.
export function todaysLesson() {
  const L = all(); if (!L.length) return null; const g = state.grammar;
  return L.find(x => g[x.id]?.date === today()) || nextNew(L) || L.slice().sort((a, b) => g[a.id].right / g[a.id].of - g[b.id].right / g[b.id].of || (g[a.id].date < g[b.id].date ? -1 : 1))[0];
}

export function screenGrammar() {
  const L = all(); if (!L.length) { render('Grammar', '<div class="card muted">Grammar lessons are coming soon.</div>', { back: '#/practice', tab: 'practice' }); return; }
  const t = nextNew(L) || todaysLesson(); const G = state.grammar;
  const row = x => { const g = G[x.id], half = halfway('gr-' + x.id); return `<li data-k="grammar"><a class="zrow" href="#/lesson/${esc(x.id)}">${stopPic({ kind: 'grammar', id: x.id }, mark(g))}<span class="grow">${L.indexOf(x) + 1}. ${esc(x.title_en)}${half || g ? `<span class="small muted sub">${half ? halfText(half) : `${g.right} of ${g.of} right`}</span>` : ''}</span></a></li>`; };
  render('Grammar', `<section class="now">${stopPic({ kind: 'grammar', id: t.id })}<p>${G[t.id] ? 'Good to repeat' : 'Next lesson'}</p><h2>${esc(t.title_en)}</h2><a class="btn go" href="#/lesson/${esc(t.id)}">Start, about 6 min</a></section>
    <ul class="rows list"><li data-k="grammar"><a class="zrow" href="#/drill/mix">${stopPic({ kind: 'mix' }, '')}<span class="grow">Mixed questions<span class="small muted sub">Ten from the lessons you did, 3 minutes</span></span></a></li>${C.v2.change ? `<li data-k="grammar"><a class="zrow" href="#/drill/change">${art('again', 'teal')}<span class="grow">Change the sentence<span class="small muted sub">Say it another way, out loud</span></span></a></li>` : ''}<li data-k="grammar"><a class="zrow" href="#/verbs">${art('blocks', 'sun')}<span class="grow">Verbs<span class="small muted sub">All forms of the 65 you need most, one at a time</span></span></a></li></ul>
    ${[...new Set(L.map(x => x.part))].map(p => { const M = L.filter(x => x.part === p); return `<section class="group"><h3>${esc(p)} <span class="small muted">${M.filter(x => G[x.id]).length} of ${M.length}</span></h3><ul class="rows list">${M.map(row).join('')}</ul></section>`; }).join('')}`, { back: '#/practice', tab: 'practice' });
}

const words = s => s.replace(/\s*[.!?]+\s*$/, '').split(/\s+/);
const fits = s => { const n = words(s).length; return n >= 4 && n <= 8 && !/[.!?;:].*\p{L}/u.test(s); };
export function buildSteps(x) {
  const S = [{ t: 'why' }]; if (x.t.length) S.push({ t: 'hear', title: 'Small pieces', rows: x.t }); S.push({ t: 'hear', title: 'In real sentences', rows: x.examples, pairs: true });
  const E = shuffle(x.examples), order = E.filter(e => fits(e[0])).slice(0, 2), ear = E.find(e => !order.includes(e)) || E[0];
  // Four questions at a time, the easy ones first. A lesson that is done again takes any four of its questions, so nobody learns the answers by heart.
  const four = state.grammar[x.id] ? shuffle(x.check).slice(0, 4) : x.check.slice(0, 4), Q = four.map(q => ({ t: 'pick', q: q.q, fr: true, ch: shuffle(q.ch), right: q.ch[q.a] }));
  const mean = { t: 'pick', ear: ear[0], q: quizClip(ear[0]) ? 'What did you hear?' : 'What does it mean?', ch: shuffle([ear, ...shuffle(x.examples.filter(e => e[1] !== ear[1])).slice(0, 2)].map(e => e[1])), right: ear[1], show: ear };
  const T = order.map(e => ({ t: 'order', e }));
  return [...S, ...Q.slice(0, 2), ...T.slice(0, 1), mean, ...Q.slice(2), ...T.slice(1)];
}

// ---------- What was learned comes back ----------
// A lesson that is done returns after 2, 7, 21 and then every 60 days, with one question at the start of another grammar lesson: up to three a day, the ones that wait longest first.
// Right: the next gap is longer. Wrong: it starts again with 2 days. Kept in state.zero under "gr-<lesson>" ({ date, s: how many gaps are behind it }), so it syncs. The result of the lesson itself stays.
export const GAPS = [2, 7, 21, 60];
let warmed = '';      // the day they were shown: once a day is enough, also when they were skipped
const seenOf = id => { const g = state.grammar[id]?.date || '', k = state.zero['gr-' + id]?.date || ''; return g > k ? g : k; };
const gapOf = id => GAPS[Math.min(state.zero['gr-' + id]?.s || 0, GAPS.length - 1)];
export const dueLessons = (not = '') => all().filter(x => x.id !== not && state.grammar[x.id] && x.check.length).map(x => [x, daysBetween(seenOf(x.id), today()) / gapOf(x.id)]).filter(([, w]) => w >= 1).sort((a, b) => b[1] - a[1]).map(([x]) => x);
function warmUp(not) {
  if (warmed === today() || all().some(x => state.zero['gr-' + x.id]?.date === today())) return [];
  return dueLessons(not).slice(0, 3).map(x => { const k = Math.floor(Math.random() * x.check.length), q = x.check[k]; return { t: 'pick', q: q.q, fr: true, ch: shuffle(q.ch), right: q.ch[q.a], old: x, key: `m:${x.id}:${k}` }; });
}
function keepOld(s, ok) {
  const id = 'gr-' + s.old.id, W = state.drills.wrong ||= {}; state.zero[id] = { date: today(), s: ok ? Math.min((state.zero[id]?.s || 0) + 1, GAPS.length - 1) : 0 };
  if (!ok) W[s.key] = (W[s.key] || 0) + 1; save();      // a wrong one comes sooner in the drill "Mixed grammar", too
}

export function screenLesson(id) {
  const x = id === 'today' ? todaysLesson() : all().find(l => l.id === id);
  if (!x) { location.hash = '#/grammar'; return; }
  const spot = 'gr-' + x.id, was = halfway(spot); let old = [], S = [], of = 0, i = 0, right = 0, run = 0, skipped = 0;
  const fresh = () => { dropHalfway(spot); old = warmUp(x.id); S = [...old, ...buildSteps(x)]; of = S.filter(s => !s.old && (s.t === 'pick' || s.t === 'order')).length; if (old.length) warmed = today(); draw(); };
  const halt = () => { run++; stop(); }; onLeave(() => { hush(); halt(); });
  const show = html => render(x.title_en, `<div class="zbar" role="progressbar" aria-label="Lesson progress" aria-valuenow="${i + 1}" aria-valuemax="${S.length}"><i style="width:${Math.round((i + 1) / S.length * 100)}%"></i></div>${html}`, opt), back = () => onBack(i ? () => { hush(); halt(); i--; draw(); } : null);
  const next = () => { hush(); halt(); i++; draw(); }, pass = () => { const s = S[i]; if (!s.old && !s.again && !s.met && !s.gone) { skipped++; s.gone = true; } next(); };
  const line = (fr, en) => `<b lang="fr">${esc(fr)}</b> = ${esc(en)}${pronHtml(fr)}`;

  // One answer, then a bar with the right one. A wrong one comes back once at the end.
  const result = (ok, msg, body, say) => {
    halt(); const s = S[i]; if (s.gone) { skipped--; s.gone = false; } if (s.old && !s.again && !s.met) keepOld(s, ok); if (ok && !s.old && !s.again && !s.met) right++; if (!ok && !s.again && !s.met) S.push({ ...s, again: true, ch: s.ch && shuffle(s.ch) }); s.met = true;
    const el = document.createElement('div'); el.className = 'fbar ' + (ok ? 'good' : 'badf'); el.setAttribute('role', 'status');
    el.innerHTML = `<div class="in"><div class="msg">${msg}</div><div class="small fbit">${body}</div>${say ? barSpeed() : ''}<div class="row"><button class="primary" id="next">${ok ? 'Next' : 'Got it, next'}</button></div></div>`;
    document.body.appendChild(el); document.body.classList.add('hasbar'); $('#next').onclick = next; $('#next').focus({ preventScroll: true }); ding(ok, say && (() => speak(say, { rate: rate() })));
  };

  const drawWhy = () => {
    show(`<div class="wpic low">${stopPicture({ kind: 'grammar', id: x.id }, { foot: true })}</div><section class="guess gwhy"><h2 class="${x.title_en.length > 24 ? 'long' : ''}">${esc(x.title_en)}</h2><p class="muted" lang="fr">${esc(x.title)}</p>
      <p class="say">${marked(x.explain)}</p>${x.ne ? `<p class="gne">${icon('letters')}<span>${esc(x.ne)}</span></p>` : ''}${WORDS}</section>
      <button class="primary wide startbtn" id="nx">Next</button>`);
    $('#nx').onclick = next;
  };

  const drawHear = s => {
    const sayOf = r => r[2] || r[0];
    show(`<h2 class="zq">${s.title}</h2><div class="cbar"><button class="primary" id="play"></button></div>${speedHtml()}
      <div class="crows grows">${s.rows.map((r, k) => `<button class="crow ${s.pairs ? 'one' : ''}" data-r="${k}"><span><b lang="fr">${esc(r[0])}</b>${pronHtml(sayOf(r))}</span><span>${esc(r[1])}</span></button>`).join('')}</div>
      ${s.pairs ? s.rows.slice(0, 2).map(r => wordByWord(r[0])).filter(Boolean).slice(0, 1).join('') : ''}
      ${s.pairs && x.qc ? `<div class="gqc"><p><span>In the exam</span><b lang="fr">${esc(x.qc[0])}</b></p><p><span>In the street in Québec</span><b lang="fr">${esc(x.qc[1])}</b></p><small>${esc(x.qc[2])}</small></div>` : ''}
      <button class="wide startbtn" id="nx">${s.pairs ? 'Practise' : 'Next'}</button>`);
    wireWords(view()); $('#nx').onclick = next; const B = [...view().querySelectorAll('[data-r]')]; let playing = false;
    const label = () => { const p = $('#play'); if (p) p.innerHTML = playing ? `${icon('stop')} Stop` : `${icon('play')} Play all, and repeat`; };
    const off = () => B.forEach(b => b.classList.remove('on', 'turning'));
    const one = async (k, me) => { off(); B[k].classList.add('on'); const t0 = performance.now(); const r = await speak(sayOf(s.rows[k]), { rate: rate() }); return run === me && r !== false ? performance.now() - t0 : -1; };
    B.forEach((b, k) => b.onclick = async () => { halt(); playing = false; label(); const me = run; await one(k, me); if (run === me) off(); });
    $('#play').onclick = async () => {
      halt(); off(); if (playing) { playing = false; label(); return; } playing = true; label(); const me = run;
      for (let k = 0; k < B.length; k++) {
        const ms = await one(k, me); if (ms < 0) break;
        const w = Math.max(1200, Math.min(4200, ms * 1.1 + 400)); B[k].style.setProperty('--ms', w + 'ms'); B[k].classList.add('turning'); B[k].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        await new Promise(r => setTimeout(r, w)); if (run !== me) break;
      }
      if (run === me) { playing = false; off(); label(); }
    };
    label();
  };

  const drawPick = s => {
    const ear = s.ear && quizClip(s.ear);
    show(`${s.old ? `<p class="small muted">${s.again ? 'Once more, from an earlier lesson' : `From your earlier lessons, ${i + 1} of ${old.length}`}</p>` : ''}<h2 class="zq">${esc(s.q)}</h2>${ear ? `${voiceMsg()}${speedHtml()}` : s.ear ? `<div class="zword" lang="fr">${esc(s.ear)}</div>` : ''}
      <div class="choices">${s.ch.map((c, k) => `<button class="choice" data-c="${k}" ${s.fr ? 'lang="fr"' : ''}>${esc(c)}</button>`).join('')}</div>${SKIP}`); onSkip(pass);
    if (ear) { const me = run; $('#hear').onclick = () => { halt(); speak(s.ear, { rate: rate() }); }; $('#slow').onclick = () => { halt(); speak(s.ear, { rate: SLOW }); }; speakQuiz(s.ear, rate(), () => run === me); }
    view().querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
      const ok = s.ch[+b.dataset.c] === s.right; view().querySelectorAll('[data-c]').forEach((y, k) => { y.disabled = true; if (s.ch[k] === s.right) y.classList.add('right'); else if (y === b) y.classList.add('wrong'); });
      const full = s.fr && s.q.includes('___') ? s.q.replace(/\s*\([^)]*\)/g, '').replace(/___\s?/, () => s.right + (/['’]$/.test(s.right) ? '' : ' ')).replace(/\s+([,.])/g, '$1').trim() : '';
      result(ok, ok ? 'Correct' : `It is: ${esc(s.right)}`, s.show ? line(...s.show) : `${full ? `<b lang="fr">${esc(full)}</b>` : ''}${s.old ? `<div class="small muted">From the lesson: ${esc(s.old.title_en)}</div>` : ''}`, s.show ? (ok ? null : s.ear) : null);
    });
  };

  const drawOrder = s => {
    const [fr, en] = s.e, W = words(fr), T = shuffle(W), got = [];
    show(`<h2 class="zq">Put it together in French</h2><div class="zen askline">${esc(en)}</div><div class="answerline" id="al" lang="fr"></div>
      <div class="tiles" lang="fr">${T.map((w, k) => `<button data-t="${k}">${esc(w)}</button>`).join('')}</div><div class="navrow"><button id="cl">Clear</button>${SKIP}<button class="primary grow" id="ck" disabled>Check</button></div>`); onSkip(pass);
    const upd = b => { layWords($('#al'), got.map(k => T[k]), b); view().querySelectorAll('[data-t]').forEach(b => { b.disabled = got.includes(+b.dataset.t); }); $('#ck').disabled = got.length < T.length; };
    view().querySelectorAll('[data-t]').forEach(b => b.onclick = () => { got.push(+b.dataset.t); upd(b); }); $('#cl').onclick = () => { got.length = 0; upd(); };
    $('#ck').onclick = () => { const L = got.map(k => T[k]), ok = sameOrder(L, W), moved = ok && L.join(' ') !== W.join(' '); view().querySelectorAll('.tiles button,.navrow button').forEach(b => { b.disabled = true; }); result(ok, moved ? 'Right. The usual order:' : ok ? 'Correct' : 'The usual way to say it:', line(fr, en), fr); };
  };

  const draw = () => {
    const s = S[i]; if (s && i) keepHalfway(spot, { i, of: S.length, S, right, skipped, ask: of, old: old.length }); else if (!s) dropHalfway(spot);
    if (s) { ({ why: drawWhy, hear: drawHear, pick: drawPick, order: drawOrder })[s.t](s); back(); return; }
    state.grammar[x.id] = { date: today(), ...keepBest(state.grammar[x.id], right, of, skipped) }; dayRec().blocks.grammar = true; bump('grammar'); save();
    const L = all(), nx = L.slice(L.indexOf(x) + 1).find(y => !state.grammar[y.id]);
    render(x.title_en, `${fin({ stop: { kind: 'grammar', id: x.id }, right, of, skipped, title: 'Lesson finished', text: `${right} of ${of} right on the first try.${right < of - 1 ? ' You can do it again tomorrow.' : ''}` })}${finishHtml()}
      ${nx ? `<a class="btn wide" href="#/lesson/${nx.id}" style="margin-top:9px">Next in grammar: ${esc(nx.title_en)}</a>` : ''}`, opt);
  };
  if (was && Array.isArray(was.S)) askHalfway(x.title_en, `<div class="wpic">${stopPicture({ kind: 'grammar', id: x.id }, { foot: true })}</div>`, was, opt, () => { ({ S, i, right, skipped, ask: of } = was); old = S.slice(0, was.old); draw(); }, fresh); else fresh();
}
