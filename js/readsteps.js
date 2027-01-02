// Reading, step by step (data/v2/readsteps.json, source tools/readsteps-src.txt): how to read for the exam, one trick at a time.
// A lesson = the trick with a few words, one short text where the trick is shown, then four of the app's own reading questions:
// in two the learner first taps the line that holds the answer, one is done alone, one with the clock. The last lesson is five new texts at exam speed.
// An answer here also counts in Reading questions. Progress is kept in state.zero under the lesson's id (rd01 ...), so it syncs.
import { state, save, today, dayRec, bump, keepBest } from './store.js';
import { C } from './content.js';
import { stop } from './speech.js';
import { $, esc, render, onLeave, shuffle, fmtTime, SKIP, onSkip, onBack } from './ui.js';
import { enMode, enHtml } from './help.js';
import { rowsHtml, wireRows } from './ladder.js';
import { paperHtml } from './papers.js';
import { lessonDone } from './learn.js';
import { marked } from './grammar.js';
import { fromZero, stage } from './path.js';
import { finishHtml } from './road.js';
import { icon } from './icons.js';
import { stopPic, mark as tick, fin } from './social.js';
import { carry, halfway } from './halfway.js';
import { stopPicture } from './art.js';
import { ding, hush } from './ding.js';
import { frRow } from './examfr.js';
import { almostRow } from './almost.js';

const view = () => $('#view');
let answered = () => { };                              // app.js: marks the question as done, or puts it in the mistake notebook
export const initReadsteps = o => { answered = o.recordAnswer; };

export const readsteps = () => C.v2.readsteps?.steps || [];
const fits = s => (s.after ? lessonDone(s.after) : stage() > 0);      // only for what the plan suggests; every lesson opens at any time
export const readstepsDone = () => readsteps().filter(s => state.zero[s.id]).length;
export const readstepToday = () => readsteps().some(s => state.zero[s.id]?.date === today());
export const nextReadstep = () => readsteps().find(s => fits(s) && !state.zero[s.id] && (fromZero() || s.lvl !== 'A1')) || null;

// About how long one text of each level may take, so that 39 texts fit in the 60 minutes of the exam: the easy ones pay for the long ones.
const SECS = { A1: 30, A2: 45, B1: 90, B2: 120 };

// The text in pieces that can be tapped: every line, and every sentence in it. The same rule is in tools/build_readsteps.py.
function pieces(text) {
  const out = []; let at = 0;
  for (const ln of text.split('\n')) {
    let s = 0, m; const re = /[.!?…]\s+(?=[A-ZÀ-ÖØ-Ý«—–-])/g;
    while ((m = re.exec(ln))) { if (/\b(M|Mme)\.$/.test(ln.slice(s, m.index + 1))) continue; out.push([at + s, at + m.index + 1]); s = m.index + m[0].length; }
    if (ln.slice(s).trim()) out.push([at + s, at + ln.length]); at += ln.length + 1;
  }
  return out;
}
const proof = (text, ev) => esc(text).replace(esc(ev), () => `<mark class="ev">${esc(ev)}</mark>`);

const STEP = ['Tap the line', 'On your own', 'With the clock'];
const rungs = at => `<ol class="rungs" aria-label="Step ${at + 1} of 3">${STEP.map((n, k) => `<li class="${k < at ? 'ok' : k === at ? 'on' : ''}">${n}</li>`).join('')}</ol>`;

// ---------- The list ----------
const LEVEL = { A1: 'First steps', A2: 'Everyday life', B1: 'Longer texts', B2: 'Opinions, and exam speed' };
function screenList() {
  const L = readsteps(), n = nextReadstep() || L.find(s => !state.zero[s.id]), some = readstepsDone();
  const row = s => { const d = state.zero[s.id];
    return `<li data-k="reading"><a class="zrow" href="#/reads/${s.id}">${stopPic({ kind: 'reads', id: s.id }, tick(d))}<span class="grow">${esc(s.title)}<span class="small muted sub">${d ? `${d.right} of ${d.of} right` : `<span lang="fr">${esc(s.fr)}</span>`}</span></span></a></li>`; };
  render('Reading, step by step', `<div class="unitcover">${stopPicture({ kind: 'reads', id: (n || L[0]).id }, { foot: true })}</div><section class="lead"><h2>${some ? `${some} of ${L.length} done` : 'One trick at a time'}</h2><p>You don't need every word to find the answer. Each lesson shows you one way to look, then you try it on four short texts. About 6 minutes.</p></section>
    ${n ? `<a class="btn primary wide startbtn" href="#/reads/${n.id}">${some ? 'Next' : 'Start'}: ${esc(n.title)}</a>` : ''}
    ${almostRow()}${frRow()}
    ${Object.keys(LEVEL).map(lv => { const M = L.filter(s => s.lvl === lv); return M.length ? `<section class="group ladlist"><h3>${LEVEL[lv]} <span class="muted">${lv}, ${M.filter(s => state.zero[s.id]).length} of ${M.length}</span></h3><ul class="rows list">${M.map(row).join('')}</ul></section>` : ''; }).join('')}`, { back: '#/practice', tab: 'practice' });
}

// ---------- One lesson ----------
export function screenReadsteps(id) {
  const s = readsteps().find(x => x.id === id); if (!s) return screenList();
  const opt = { back: '#/reads', tab: 'practice' }, mode = enMode(), Q = i => C.byId[i], old = state.zero[s.id];
  const fresh = L => L.find(i => !state.done[i]) || L[(old?.n || 0) % L.length];      // one the learner has not met yet, as long as there is one
  // The last lesson takes texts that no other lesson uses, one for each level it names.
  const mix = () => { const own = new Set(readsteps().flatMap(x => [...x.find || [], x.alone, ...x.clock || []])), got = []; for (const lv of s.mix) { const P = shuffle(C.reading.filter(x => x.lvl === lv && !own.has(x.id) && !got.includes(x))); got.push(P.find(x => !state.done[x.id]) || P[0]); } return got; };
  const was = halfway('rd-' + s.id), met = (was?.ids || []).map(Q), same = met.length === (s.mix ? s.mix.length : s.find.length + 2) && met.every(Boolean);      // the same texts when it goes on
  const S = s.mix ? [{ t: 'start' }, ...(same ? met : mix()).map(it => ({ t: 'q', it, k: 2 }))]
    : [{ t: 'start' }, { t: 'show' }, ...s.find.map(i => ({ t: 'q', it: Q(i), k: 0 })), { t: 'q', it: Q(s.alone), k: 1 }, { t: 'q', it: same ? met.at(-1) : Q(fresh(s.clock)), k: 2 }];
  let i = 0, halt = null, timer = 0, sec = 0, skipped = 0; const res = [];
  const quiet = () => { hush(); clearInterval(timer); if (halt) halt(); halt = null; stop(); };
  onLeave(quiet);
  const top = () => `<div class="zbar" role="progressbar" aria-label="Progress" aria-valuenow="${i + 1}" aria-valuemax="${S.length}"><i style="width:${Math.round((i + 1) / S.length * 100)}%"></i></div>`;
  const next = () => { quiet(); i++; draw(); };
  const E = x => (mode !== 'none' && x ? enHtml(x) : '');
  const paper = (it, html) => `${paperHtml(it, html)}${mode !== 'none' && it.en?.text ? `<div class="text-en en" lang="en">${esc(it.en.text)}</div>` : ''}`;
  // English is always in the page and only hidden, so showing it moves nothing else.
  const enBtn = '<button id="enT" aria-pressed="false">Show English</button>';
  const wireEn = on => { const b = $('#enT'), h = $('.reads'); if (!b) return; const set = v => { h.classList.toggle('noen', !v); b.textContent = v ? 'Hide English' : 'Show English'; b.setAttribute('aria-pressed', v); }; set(on); b.onclick = () => set(h.classList.contains('noen')); };

  const drawStart = () => {
    render(s.title, `${top()}<div class="wpic low">${stopPicture({ kind: 'reads', id: s.id }, { foot: true })}</div><section class="lead"><h2>${esc(s.title)}</h2><p>${marked(s.tip)}</p></section>
      ${s.mix ? `<p class="muted">Five texts you have not seen here, from easy to hard. The clock only shows you the exam's speed. Nothing stops when it is over.</p><button class="primary wide startbtn" id="nx">Start</button>`
      : `<h3>Words that help</h3>${rowsHtml(s.words)}<button class="wide startbtn" id="nx">Next</button>`}`, opt);
    if (!s.mix) halt = wireRows(s.words); $('#nx').onclick = next;
  };

  // The trick on a short text of our own: first where to look, then the answer. Nothing to get wrong here.
  const drawShow = () => {
    const x = s.ex, it = { id: s.id, kind: x.kind, text: x.text, q: x.q, en: { text: x.en, q: x.q_en } }, ch = shuffle(x.ch); let at = 0;
    render(s.title, `${top()}<div class="reads"><p class="muted">Watch how it works. First the question, then the text.</p><h2 class="zq ladq" lang="fr">${esc(x.q)}${E(x.q_en)}</h2><div id="pp">${paper(it, esc(x.text))}</div>
      <div id="more" aria-live="polite"></div><div class="navrow">${mode === 'none' ? '' : enBtn}<button class="primary grow" id="nx">Show me where</button></div></div>`, opt);
    wireEn(mode === 'lots');
    $('#nx').onclick = () => {
      at++; if (at > 2) return next();
      if (at === 1) { $('#pp').innerHTML = paper(it, proof(x.text, x.ev)); $('#more').innerHTML = `<p class="gne">${icon('search')}<span>${marked(x.look)}</span></p>`; $('#nx').textContent = 'And the answer?'; } else {
        $('#more').innerHTML = `<div class="choices">${ch.map(c => `<button class="choice ${c === x.ch[0] ? 'right' : ''}" disabled><span lang="fr">${esc(c[0])}</span>${E(c[1])}</button>`).join('')}</div><p class="gne">${icon('bulb')}<span>${marked(x.why)}</span></p>`; $('#nx').textContent = 'Now you try';
      }
      $('#more').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    };
  };

  // One question. k: 0 tap the line first, 1 on your own, 2 with the clock.
  const TEXT = ['Read the question. Then tap the line in the text that answers it.', 'Now without help. Read the question, find the place, then choose.', ''];
  const drawQ = ({ it, k }) => {
    const P = pieces(it.text), from = it.text.indexOf(it.ev), to = from + it.ev.length, hit = n => P[n][0] < to && P[n][1] > from, all = SECS[it.lvl] || 90, nr = i - (s.mix ? 0 : 1);
    let at = 0, taps = P.map(([a, b], n) => { const h = `${esc(it.text.slice(at, a))}<span class="seg" role="button" tabindex="0" data-g="${n}">${esc(it.text.slice(a, b))}</span>`; at = b; return h; }).join('') + esc(it.text.slice(at));
    let done = false, tries = 0; const t0 = Date.now();
    render(s.title, `${top()}${s.mix ? '' : rungs(k)}<div class="reads noen">${k === 2 ? `<div class="rclock" role="timer"><b>${fmtTime(all)}</b><span class="rbar"><i></i></span></div><p class="muted" id="say">${s.mix ? `Text ${nr} of ${S.length - 1}. ` : ''}Take about ${all < 60 ? `${all} seconds` : all === 60 ? 'a minute' : all === 90 ? 'a minute and a half' : 'two minutes'} for this one.</p>` : `<p class="muted" id="say">${TEXT[k]}</p>`}
      <h2 class="zq ladq" lang="fr">${esc(it.q)}${E(it.en?.q)}</h2><div id="pp">${k ? paper(it, esc(it.text)) : paper(it, taps).replace('class="text tapfr"', 'class="text taplines"')}</div>
      <div class="choices" ${k ? '' : 'hidden'}>${it.ch.map((x, j) => `<button class="choice" data-c="${j}"><span lang="fr">${esc(x)}</span>${E(it.en?.ch?.[j])}</button>`).join('')}</div>
      ${mode === 'none' ? '' : `<p class="center" id="enP" ${k === 2 ? 'hidden' : ''}>${enBtn}</p>`}${SKIP}</div>`, opt); const nth = S.slice(0, i).filter(x => x.t === 'q').length;      // which question this is: the first answer counts
    onSkip(() => { if (!res[nth]) { skipped++; res[nth] = { ok: false, k, past: true }; } next(); });
    wireEn(mode === 'lots' && k < 2);

    // The line first. A wrong tap says so; after the second one the line is shown.
    const open = msg => { view().querySelectorAll('[data-g]').forEach(b => { b.classList.toggle('ok', hit(+b.dataset.g)); b.classList.remove('miss'); b.removeAttribute('tabindex'); b.removeAttribute('role'); }); $('.taplines').classList.add('found'); $('#say').textContent = msg; const c = $('.reads .choices'); c.hidden = false; c.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
    view().querySelectorAll('[data-g]').forEach(b => {
      b.onclick = () => {
        if (done || $('.taplines.found')) return; if (hit(+b.dataset.g)) return open(tries ? 'That is the line. Now choose the answer.' : 'Yes, that is the line. Now choose the answer.');
        tries++; b.classList.add('miss'); if (tries > 1) return open('It is this line. Now choose the answer.'); $('#say').textContent = 'Not that one. Read the question once more, and try another line.';
      };
      b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); b.click(); } };
    });

    if (k === 2) timer = setInterval(() => {
      const left = all - (Date.now() - t0) / 1000, c = $('.rclock'); if (!c || done) return clearInterval(timer);
      c.querySelector('i').style.width = Math.max(0, left / all * 100) + '%'; c.querySelector('b').textContent = fmtTime(Math.max(0, Math.ceil(left)));
      if (left <= 0) { clearInterval(timer); c.classList.add('over'); $('#say').textContent = 'In the exam you would choose now and go on. Here you can take your time.'; }
    }, 250);

    view().querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
      if (done) return; done = true; clearInterval(timer); const j = +b.dataset.c, ok = j === it.a; if (res[nth]?.past) skipped--; if (!res[nth] || res[nth].past) { res[nth] = { ok, k }; sec += (Date.now() - t0) / 1000; }
      answered(it, ok); bump('reading'); dayRec(); save();
      view().querySelectorAll('[data-c]').forEach((x, n) => { x.disabled = true; if (n === it.a) x.classList.add('right'); else if (n === j) x.classList.add('wrong'); });
      $('#pp').innerHTML = paper(it, proof(it.text, it.ev)); if ($('#enP')) $('#enP').hidden = false; if ($('#say')) $('#say').textContent = 'The place that proves it is marked in the text.';
      const el = document.createElement('div'); el.className = 'fbar ' + (ok ? 'good' : 'badf'); el.setAttribute('role', 'status');
      el.innerHTML = `<div class="in"><div class="msg">${ok ? 'Correct' : `The answer: <span lang="fr">${esc(it.ch[it.a])}</span>`}</div><div class="small fbit">${ok || !it.why[j] ? '' : `${esc(it.why[j])} `}${esc(it.why[it.a])}</div><div class="row"><button class="primary" id="next">${ok ? 'Next' : 'Got it, next'}</button></div></div>`;
      document.body.appendChild(el); document.body.classList.add('hasbar'); $('#next').onclick = next; $('#next').focus({ preventScroll: true }); ding(ok);
      const r = view().querySelector('.choice.right'); if (r && r.getBoundingClientRect().bottom > innerHeight - el.offsetHeight - 40) r.scrollIntoView({ block: 'center' });      // the bar must not hide the right answer
    });
  };

  const finish = () => {
    const right = res.filter(r => r.ok).length, of = res.length, clock = res[of - 1].ok; sec = Math.round(sec);
    state.zero[s.id] = { date: today(), ...keepBest(old, right, of, skipped), n: (old?.n || 0) + 1, ...(s.mix ? (skipped ? (old?.sec ? { sec: old.sec } : {}) : { sec }) : {}) }; dayRec(); save();
    const n = nextReadstep(), took = sec < 3600 && !skipped ? `You needed ${fmtTime(sec)} for five texts. In the exam that is about ${fmtTime(5 * 60 * 60 / 39)}.` : '';
    const word = s.mix ? `${took} ${right > 3 ? 'That is the pace you want.' : 'Right first, fast later. The speed comes with the words.'}` : clock ? 'You found the last one alone, with the clock running. That is what the exam asks.' : right ? 'Finding the line is the main thing. The clock gets easier with every lesson.' : 'These were hard ones. Do the same lesson again tomorrow, and look at the marked lines first.';
    const good = [0, 1, 2].map(k => res.filter(r => r.k === k).every(r => r.ok));
    render(s.title, `${fin({ stop: { kind: 'reads', id: s.id }, right, of, skipped, title: `${right} of ${of} right`, text: word })}${s.mix ? '' : `<section><ol class="rungs end">${STEP.map((x, k) => `<li class="${good[k] ? 'ok' : 'no'}">${x}<span class="vh">${good[k] ? ', right' : ', not yet'}</span></li>`).join('')}</ol></section>`}
      ${stage() === 0 ? finishHtml() : `<div class="ends"><a class="btn wide primary startbtn" href="#/today">Back to your path</a>${n ? `<a class="btn wide" href="#/reads/${n.id}">One more: ${esc(n.title)}</a>` : ''}</div>`}
      <button class="wide" id="again" style="margin-top:9px">${s.mix ? 'Five new texts' : s.clock.some(x => !state.done[x]) ? 'Again, with a new last text' : 'Do it again'}</button>`, opt);
    $('#again').onclick = () => { quiet(); screenReadsteps(s.id); };
  };
  const box = carry('rd-' + s.id, S.length, s.title, stopPicture({ kind: 'reads', id: s.id }, { foot: true }), opt, { draw: () => draw(), again: () => screenReadsteps(s.id),
    get: () => ({ ids: S.filter(x => x.t === 'q').map(x => x.it.id), res, sec, skipped }), set: p => { i = p.i; sec = p.sec || 0; skipped = p.skipped || 0; (p.res || []).forEach((x, k) => { if (x) res[k] = x; }); } });
  const draw = () => { const x = S[i]; if (!x) { box.end(); return finish(); } box.keep(i); ({ start: drawStart, show: drawShow, q: drawQ })[x.t](x); onBack(i ? () => { quiet(); i--; draw(); } : null); };
  box.start();
}
