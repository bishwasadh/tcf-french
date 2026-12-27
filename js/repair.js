// Typical mistakes (#/repair): the 30 things that teachers of English speakers repair most. Source tools/repair-src.txt, data data/v2/repair.json.
// A lesson shows one mistake beside the right sentence and says why; then six short questions: which one is right, is this right, tap the mistake, write it right.
// One of the six is always right as it stands, so you learn where the "mistake" is none. A mixed round brings back what you did.
// What stands in your own saved texts comes first (js/marking.js finds it on the device). Progress is kept in state.zero under tm01 to tm30, so it syncs.
import { state, save, today, dayRec, bump, keepBest } from './store.js';
import { C } from './content.js';
import { speak, stop } from './speech.js';
import { $, esc, render, onLeave, shuffle, pick, toast, answerBar, SKIP, onSkip, onBack, tally } from './ui.js';
import { pronHtml, speedHtml } from './say.js';
import { stopPic, mark, fin, art } from './social.js';
import { stopPicture } from './art.js';
import { icon } from './icons.js';
import { ownMistakes } from './marking.js';
import { ding, hush } from './ding.js';

const view = () => $('#view');
export const repairs = () => (C.v2.repair?.groups || []).flatMap(g => g.items);
export const repairsDone = () => repairs().filter(x => state.zero[x.id]).length;
export const repairToday = () => Object.entries(state.zero).some(([k, z]) => /^tm(\d\d|mix)$/.test(k) && z.date === today());
// The mistakes that stand in the last texts you saved: { tm01: 2, … }
let seen = '', found = {};
export function inMyTexts() {
  const W = state.writings.slice(-12), k = W.map(w => w.id).join(); if (k === seen) return found; seen = k; found = {};
  for (const w of W) for (const m of ownMistakes(w.text || '')) if (m.tm) found[m.tm] = (found[m.tm] || 0) + 1;
  return found;
}
const open = () => { const mine = inMyTexts(); return repairs().filter(x => !state.zero[x.id]).sort((a, b) => (mine[b.id] || 0) - (mine[a.id] || 0)); };      // the sort keeps the order of the list where nothing was found
export const nextRepair = () => open()[0] || null;
export const repairRow = () => (repairs().length ? `<ul class="rows"><li data-k="writing"><a class="zrow" href="#/repair">${art('trap', 'red')}<span class="grow">Typical mistakes<span class="small muted sub">${repairsDone() ? `${repairsDone()} of ${repairs().length} done` : 'Find them and repair them, before the exam does'}</span></span></a></li></ul>` : '');
// Under a text you just wrote: the typical mistakes in it, each with its lesson.
export function typicalHtml(text) {
  const M = ownMistakes(text).filter((m, i, A) => A.findIndex(x => x.bad.toLowerCase() === m.bad.toLowerCase()) === i).sort((a, b) => a.at - b.at).slice(0, 6); if (!M.length || !repairs().length) return '';
  return `<section class="exrules typical"><b>${M.length === 1 ? 'A typical mistake' : 'Typical mistakes'} in your text</b><ul>${M.map(m => { const x = repairs().find(r => r.id === m.tm); return `<li class="no">${icon('cross')}<span><span class="fb-fix"><s lang="fr">${esc(m.bad.trim())}</s> <span class="vh">becomes</span> <b lang="fr">${esc(m.good.trim())}</b></span>${x ? `<a class="fb-more" href="#/repair/${x.id}">Practise this: ${esc(x.title)}</a>` : m.why ? `<span class="small muted sub">${esc(m.why)}</span>` : ''}</span></li>`; }).join('')}</ul></section>`;
}

const whole = (s, k = 'r') => s.a + ('w' in s ? s[k] + s.z : ''), html = s => ('w' in s ? `${esc(s.a)}<b>${esc(s.r)}</b>${esc(s.z)}` : esc(s.a));
const row = (x, more = '') => { const d = state.zero[x.id]; return `<li data-k="writing"><a class="zrow" href="#/repair/${x.id}">${stopPic({ kind: 'repair', id: x.id }, mark(d))}<span class="grow">${esc(x.title)}<span class="small muted sub">${more || (d ? `${d.right} of ${d.of} right` : `<span lang="fr">${esc(x.right)}</span>`)}</span></span></a></li>`; };

function screenList() {
  const n = nextRepair(), some = repairsDone(), mine = inMyTexts(), own = repairs().filter(x => mine[x.id]).sort((a, b) => mine[b.id] - mine[a.id]);
  render('Typical mistakes', `<section class="lead"><h2>${some ? `${some} of ${repairs().length} done` : 'Repair them before the exam'}</h2><p>Teachers correct the same few mistakes again and again. Each one here takes four minutes: see it, find it, write it right.</p></section>
    <a class="btn primary wide startbtn" href="#/repair/${n ? n.id : 'mix'}">${n ? `${some ? 'Next' : 'Start'}: ${esc(n.title)}` : 'Mixed round: ten sentences'}</a>
    ${n ? '<a class="btn wide" href="#/repair/mix" style="margin-top:10px">Mixed round: ten sentences</a>' : ''}
    ${own.length ? `<section class="group"><h3>In your own texts</h3><ul class="rows list">${own.slice(0, 5).map(x => row(x, `${mine[x.id] === 1 ? 'Once' : `${mine[x.id]} times`} in your last texts`)).join('')}</ul></section>` : ''}
    ${C.v2.repair.groups.map(g => `<section class="group"><h3>${esc(g.title)}</h3><ul class="rows list">${g.items.map(x => row(x)).join('')}</ul></section>`).join('')}
    <p class="small muted">The sentences are written for this app. Which mistakes to train follows what French teachers in Canada name most, and a study of what beginners write.</p>`, { back: '#/writing', tab: 'tests' });
}

// ---- The questions ----
// The words of a sentence with the mistake, and which of them belong to it.
export function wordsOf(s) {
  const t = whole(s, 'w'), from = s.a.length, to = from + s.w.length, out = [];
  for (const m of t.matchAll(/\S+/g)) { if (/^[?!:;.]+$/.test(m[0]) && out.length) { out.at(-1).t += '\u00a0' + m[0]; continue; } out.push({ t: m[0], bad: m.index < to && m.index + m[0].length > from }); }
  return out;
}
const judge = (x, s, wrong) => ({ x, s, kind: 'judge', small: 'Is this sentence right?', big: whole(s, wrong ? 'w' : 'r'), ch: ['Yes, it is right', 'No, there is a mistake'], right: wrong ? 1 : 0, wrong });
const choose = (x, s) => { const ch = shuffle([whole(s), whole(s, 'w')]); return { x, s, kind: 'pick', small: 'Which one is right?', ch, right: ch.indexOf(whole(s)), fr: true }; };
const tap = (x, s) => { const W = wordsOf(s), bad = W.filter(w => w.bad).length; return bad / W.length > .5 ? choose(x, s) : { x, s, kind: 'tap', small: 'One thing is wrong here. Tap it.', W }; };
const write = (x, s) => ({ x, s, kind: 'type', small: 'Write it the right way.', big: whole(s, 'w') });
const lesson = x => [choose(x, x.s[0]), ...shuffle([judge(x, x.s[1], Math.random() < .7), tap(x, x.s[2]), judge(x, x.s[3], false), tap(x, x.s[4])]), write(x, x.s[5])];
function mixed() {
  const did = repairs().filter(x => state.zero[x.id]), pool = did.length >= 3 ? did : repairs(), weak = x => (state.zero[x.id] ? state.zero[x.id].right / state.zero[x.id].of : 1), L = shuffle(pool).sort((a, b) => weak(a) - weak(b));
  const kinds = shuffle([tap, tap, tap, write, write, write, choose, (x, s) => judge(x, s, true), (x, s) => judge(x, s, false), null]), used = new Set();
  return shuffle(kinds).map((make, i) => { const x = L[i % L.length], S = make ? x.s.filter(s => 'w' in s && !used.has(s)) : [x.s[3]], s = S.length ? pick(S) : x.s[3]; used.add(s); return 'w' in s ? make(x, s) : judge(x, s, false); }).sort((a, b) => (a.kind === 'type') - (b.kind === 'type'));      // the three to write come last
}
// Capital letters, the final point, spaces and the kind of apostrophe do not count. A missing accent is pointed out, unless the accent is the mistake.
export const flat = s => s.toLowerCase().replace(/[’`´]/g, "'").replace(/œ/g, 'oe').replace(/[-,]/g, ' ').replace(/\s*([?!.;:])\s*/g, '$1 ').replace(/'\s+/g, "'").replace(/\s+/g, ' ').trim().replace(/[\s.?!]+$/, ''), bare = s => flat(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export function check(typed, s) {
  const all = [s.r, ...(s.o || [])].map(r => s.a + r + s.z);
  if (all.some(r => flat(r) === flat(typed))) return { ok: true, exact: true };
  return { ok: bare(whole(s)) !== bare(whole(s, 'w')) && all.some(r => bare(r) === bare(typed)), exact: false };
}

// before: the page that the questions start from. T and miss live there, so that going back to it and on again changes no answer.
function run(title, Q, opt, end, before, T = tally(), miss = []) {
  let i = 0;
  onLeave(() => { hush(); stop(); });
  const next = () => { hush(); stop(); i++; draw(); };
  const draw = () => {
    if (i >= Q.length) { const s = T.sum(); return end(s.right, miss, s.skipped); } const q = Q[i], { s, x } = q; let done = false;
    render(title, `<div class="zbar" role="progressbar" aria-label="Question ${i + 1} of ${Q.length}" aria-valuenow="${i + 1}" aria-valuemax="${Q.length}"><i style="width:${Math.round((i + .3) / Q.length * 100)}%"></i></div>
      <p class="small muted">${q.small}</p>
      ${q.kind === 'tap' ? `<div class="tapline" lang="fr">${q.W.map((w, k) => `<button data-w="${k}">${esc(w.t)}</button>`).join(' ')}</div><p class="muted">${esc(s.en)}</p>`
        : `${q.big ? `<h2 class="zq gapq" lang="fr">${esc(q.big)}</h2><p class="muted">${esc(s.en)}</p>` : `<h2 class="zq gapq">${esc(s.en)}</h2>`}
      ${q.kind === 'type' ? `<input type="text" id="ans" enterkeyhint="go" lang="fr" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Write the right sentence"><div class="accents">${[...'éèêàçôîùœ'].map(c => `<button data-ac="${c}">${c}</button>`).join('')}</div><button class="primary wide" id="check" style="margin-top:10px">Check</button>${SKIP}`
        : `<div class="choices">${q.ch.map((c, k) => `<button class="choice" data-c="${k}" ${q.fr ? 'lang="fr"' : ''}><span>${esc(c)}</span></button>`).join('')}</div>${SKIP}`}`}${q.kind === 'tap' ? SKIP : ''}`, opt); onSkip(() => { T.pass(Q[i]); next(); }); onBack(i ? () => { hush(); stop(); i--; draw(); } : before);
    const answer = (ok, note = '') => {
      done = true; if (T.first(Q[i], ok)) { if (!ok) miss.push(x); bump('drills'); save(); } ding(ok);
      const trap = q.kind === 'judge' && !q.wrong;
      answerBar(ok, ok ? 'Right' : 'Not quite', `${trap ? 'Nothing to repair here: ' : ''}<span class="fixed" lang="fr">${html(s)}</span>${note ? ` <span class="sub">${note}</span>` : ''}${ok ? '' : `<span class="sub">${esc(x.why)}</span>`}`, next);
    };
    view().querySelectorAll('[data-c]').forEach(b => b.onclick = () => { if (done) return; const k = +b.dataset.c; view().querySelectorAll('[data-c]').forEach((y, j) => { y.disabled = true; if (j === q.right) y.classList.add('right'); else if (j === k) y.classList.add('wrong'); }); answer(k === q.right); });
    view().querySelectorAll('[data-w]').forEach(b => b.onclick = () => { if (done) return; const w = q.W[+b.dataset.w]; view().querySelectorAll('[data-w]').forEach((y, j) => { y.disabled = true; if (q.W[j].bad) y.classList.add('here'); else if (y === b) y.classList.add('not'); }); answer(w.bad); });
    if (q.kind === 'type') {
      const f = $('#ans'), go = () => { if (done) return; if (!f.value.trim()) return toast('Write the sentence first.'); const r = check(f.value, s); f.disabled = true; $('#check').hidden = true; answer(r.ok, `${r.ok && !r.exact ? 'Watch the accents. ' : ''}${s.o ? `Also right: <span lang="fr">${s.o.map(o => esc(s.a + o + s.z)).join(' ')}</span>` : ''}`); };
      $('#check').onclick = go; f.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); go(); } }; f.focus({ preventScroll: true });
      view().querySelectorAll('[data-ac]').forEach(b => { b.onpointerdown = e => e.preventDefault(); b.onclick = () => { f.setRangeText(b.dataset.ac, f.selectionStart, f.selectionEnd, 'end'); f.focus(); }; });
    }
  };
  draw();
}

const again = miss => { const L = [...new Set(miss)]; return L.length ? `<section class="group"><h3>Look at these again</h3><ul class="rows list">${L.map(x => row(x, `<span lang="fr">${esc(x.right)}</span>`)).join('')}</ul></section>` : ''; };
const keep = (id, right, of, skipped) => { const old = state.zero[id]; state.zero[id] = { date: today(), ...keepBest(old, right, of, skipped), n: (old?.n || 0) + 1 }; dayRec(); save(); };

function screenMix() {
  const opt = { back: '#/repair', tab: 'tests' }, Q = mixed();
  run('Mixed round', Q, opt, (right, miss, skipped) => {
    keep('tmmix', right, Q.length, skipped); const n = nextRepair();
    render('Mixed round', `${fin({ stop: { kind: 'repair', id: 'mix' }, right, of: Q.length, skipped, title: `${right} of ${Q.length} right`, text: right >= 9 ? 'You see these mistakes at once. Read your next text the same way.' : 'A mistake that you find yourself does not cost you points. Try another round tomorrow.' })}
      <div class="ends">${n ? `<a class="btn wide primary startbtn" href="#/repair/${n.id}">Next: ${esc(n.title)}</a>` : '<a class="btn wide primary startbtn" href="#/writing">Write a text</a>'}<button class="wide" id="again">Another round</button><a class="btn wide" href="#/repair">All typical mistakes</a></div>${again(miss)}`, opt);
    $('#again').onclick = screenMix;
  });
}

export function screenRepair(id) {
  if (!repairs().length) return render('Typical mistakes', '<div class="note">This page could not be opened. Connect to the internet once and try again.</div>', { back: '#/writing', tab: 'tests' });
  if (id === 'mix') return screenMix();
  const x = repairs().find(r => r.id === id); if (!x) return screenList();
  const opt = { back: '#/repair', tab: 'tests' }, g = x.g && C.v2.grammar?.lessons.find(l => l.id === x.g);
  onLeave(() => { hush(); stop(); }); const Q = lesson(x), T = tally(), miss = [];
  const intro = () => {
    render(x.title, `<div class="wpic low">${stopPicture({ kind: 'repair', id: x.id }, { foot: true })}</div><section class="lead"><h2>${esc(x.title)}</h2></section>
      <div class="mends"><p class="mno">${icon('cross')}<span><span class="vh">Wrong: </span><s lang="fr">${esc(x.wrong)}</s></span></p>
        <button class="mok" id="hear">${icon('check')}<span><span class="vh">Right: </span><b lang="fr">${esc(x.right)}</b>${pronHtml(x.right)}<span class="small muted sub">${esc(x.en)}</span></span></button></div>
      <p>${esc(x.why)}</p>${x.ne && state.settings.mean !== 'en' ? `<p class="gne">${icon('letters')}<span>${esc(x.ne)}</span></p>` : ''}
      ${speedHtml({ replay: '#hear' })}<button class="primary wide startbtn" id="nx">Six short questions</button>`, opt);
    $('#hear').onclick = () => { stop(); speak(x.right, { rate: .85 }); };
    $('#nx').onclick = () => { stop(); run(x.title, Q, opt, (right, _, skipped) => {
      keep(x.id, right, Q.length, skipped); const n = nextRepair();
      render(x.title, `${fin({ stop: { kind: 'repair', id: x.id }, right, of: Q.length, skipped, title: `${right} of ${Q.length} right`, text: right === Q.length ? 'You find it and you can repair it. Look for it in your next text.' : 'Read the right sentence aloud three times, then try once more.' })}
        <p class="center"><b lang="fr">${esc(x.right)}</b></p>
        <div class="ends"><a class="btn wide primary startbtn" href="#/repair/${n ? n.id : 'mix'}">${n ? `Next: ${esc(n.title)}` : 'Mixed round: ten sentences'}</a><button class="wide" id="again">Do it again</button>${g ? `<a class="btn wide" href="#/lesson/${g.id}">Grammar lesson: ${esc(g.title_en)}</a>` : ''}<a class="btn wide" href="#/repair">All typical mistakes</a></div>`, opt);
      $('#again').onclick = () => screenRepair(x.id);
    }, () => { hush(); stop(); intro(); }, T, miss); };
  };
  intro();
}
