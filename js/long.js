// Long texts (data/v2/long.json, source tools/long-src.txt): reading texts as long as the ones in the exam, B1 to C2.
// One text = six words first, then the question, then the text, then four answers. Three questions for each text.
// After an answer every choice says why it is right or wrong, and the proof is marked in the text.
// Progress is kept in state.zero under the text's id (lr01 ...), like the everyday lessons, so it syncs. A wrong answer also goes to the mistake notebook.
import { state, save, today, dayRec, bump, keepBest } from './store.js';
import { C } from './content.js';
import { stop } from './speech.js';
import { $, esc, render, onLeave, fmtTime, SKIP, onSkip, onBack, tally } from './ui.js';
import { rowsHtml, wireRows } from './ladder.js';
import { enMode, KIND_EN } from './help.js';
import { stage } from './path.js';
import { ding, hush } from './ding.js';
import { stopPic, mark, fin } from './social.js';
import { carry } from './halfway.js';
import { stopPicture } from './art.js';

let answered = () => { };                              // app.js: marks the question as done, or puts it in the mistake notebook
export const initLong = o => { answered = o.recordAnswer; };

export const longTexts = () => C.v2.long?.texts || [];
export const longDone = () => longTexts().filter(t => state.zero[t.id]).length;
export const nextLong = () => longTexts().find(t => !state.zero[t.id]) || null;
export const longToday = () => longTexts().some(t => state.zero[t.id]?.date === today());

const LEVEL = { B1: 'Everyday texts', B2: 'News and opinions', C1: 'Essays and analysis', C2: 'The hardest texts' };
const kindOf = t => KIND_EN[t.kind] || { entretien: 'interview', essai: 'essay', analyse: 'analysis', critique: 'book review', 'article scientifique': 'science article', 'récit': 'story' }[t.kind] || t.kind;
const TRAPS = [
  ['Word trap', 'It uses a word from the text, but in another way.'],
  ['Too strong', 'The text says "some" or "for now". The answer says "all" or "never".'],
  ['True, but not the question', 'The text does say it, but it answers something else.'],
  ['Wrong person', 'Somebody else in the text thinks or does this.'],
];

function screenList() {
  const L = longTexts(), n = nextLong(), some = longDone();
  const row = t => { const d = state.zero[t.id]; return `<li data-k="reading"><a class="zrow" href="#/long/${t.id}">${stopPic({ kind: 'long', id: t.id }, mark(d))}<span class="grow">${L.indexOf(t) + 1}. <span lang="fr">${esc(t.title)}</span><span class="small muted sub">${d ? `${d.right} of ${d.of} right` : `${esc(t.title_en)}${/[?!.]$/.test(t.title_en) ? '' : '.'} ${t.n} words`}</span></span></a></li>`; };
  render('Long texts', `<section class="lead"><h2>${some ? `${some} of ${L.length} read` : 'Texts as long as in the exam'}</h2><p>The exam starts with short signs and ends with long articles. Here you read one long text, answer three questions, and see the proof in the text.</p>${stage() < 2 ? '<p class="muted">Made for after the everyday lessons. The easiest ones come first.</p>' : ''}</section>
    ${n ? `<a class="btn primary wide startbtn" href="#/long/${n.id}"><span>${some ? 'Next' : 'Start'}: <span lang="fr">${esc(n.title)}</span></span></a>` : ''}
    <details class="tip"><summary>How to read a long text in the exam</summary><p>Read the question first. Then look for the part of the text that answers it. You don't need every word.</p><p>The right answer often says it in other words. A wrong answer often borrows a word from the text.</p><p>You have about a minute and a half for each question. Be quick with the short texts at the start, and keep the time for the long ones at the end.</p></details>
    <details class="tip"><summary>Four traps in wrong answers</summary>${TRAPS.map(([a, b]) => `<p><b>${a}:</b> ${esc(b)}</p>`).join('')}</details>
    ${Object.keys(LEVEL).map(lv => { const M = L.filter(t => t.lvl === lv); return M.length ? `<section class="group"><h3>${LEVEL[lv]} <span class="muted">${lv}, ${M.filter(t => state.zero[t.id]).length} of ${M.length}</span></h3><ul class="rows list">${M.map(row).join('')}</ul></section>` : ''; }).join('')}
    <p class="small muted">Written for this app. The people and the studies in them are invented. No French teacher has checked them yet.</p>`, { back: '#/practice', tab: 'practice' });
}

export function screenLong(id) {
  const t = longTexts().find(x => x.id === id); if (!t) return screenList();
  const opt = { back: '#/long', tab: 'practice' }, mode = enMode(), all = t.q.length; const T = tally(); let k = 0, en = false, t0 = 0, sec = 0, halt = null;
  onLeave(() => { hush(); if (halt) halt(); stop(); });
  const top = n => `<div class="zbar" role="progressbar" aria-label="Progress" aria-valuenow="${n}" aria-valuemax="${all * 2 + 1}"><i style="width:${Math.round(n / (all * 2 + 1) * 100)}%"></i></div>`;
  const E = s => `<span class="en" lang="en">${esc(s)}</span>`;
  // The text, with English under each paragraph if wanted, and the proofs marked.
  const body = (proofs = []) => `<div class="text tapfr longtext" lang="fr">${t.fr.map((p, i) => { let h = esc(p); proofs.forEach(x => { h = h.replace(esc(x), `<mark class="ev">${esc(x)}</mark>`); }); return `<p>${h}</p>${en ? `<p class="en" lang="en">${esc(t.en[i])}</p>` : ''}`; }).join('')}</div>`;
  const enBtn = () => (mode === 'none' ? '' : `<button id="enT" aria-pressed="${en}">${en ? 'Hide English' : 'Show English'}</button>`);
  const wireEn = again => { const b = $('#enT'); if (b) b.onclick = () => { en = !en; const y = scrollY; again(); scrollTo(0, y); }; };
  const question = q => `<h2 class="zq tapfr" lang="fr">${esc(q.q)}${mode === 'lots' || en ? E(q.q_en) : ''}</h2>`;

  // 1. Six words, so that the text doesn't start with a wall.
  const words = () => {
    render(t.lvl + ' text', `${top(0)}<div class="wpic low">${stopPicture({ kind: 'long', id: t.id }, { foot: true })}</div><section class="lead"><p class="small muted">${esc(kindOf(t))}, ${t.n} words</p><h2 lang="fr">${esc(t.title)}</h2><p>${esc(t.title_en)}</p></section><h3>Six words to know first</h3>${rowsHtml(t.words)}
      <div class="navrow"><button class="primary grow" id="nx">Read the text</button></div>`, opt);
    halt = wireRows(t.words); $('#nx').onclick = () => { halt(); halt = null; stop(); read(); };
  };
  // 2. The question first, then the text: read to find something.
  const read = () => {
    const q = t.q[k]; if (!t0) t0 = Date.now(); box.keep(k * 2 + 1);
    render(`Question ${k + 1} of ${all}`, `${top(k * 2 + 1)}<p class="small muted">Read to find this</p>${question(q)}${body()}
      <div class="navrow">${enBtn()}<button class="primary grow" id="nx">Answer</button></div>`, opt);
    wireEn(read); $('#nx').onclick = ask; onBack(() => { hush(); stop(); if (k) { k--; ask(); } else { if (!sec) t0 = 0; words(); } });
  };
  // 3. Four answers. Each one says why after the choice.
  const ask = () => {
    const q = t.q[k], go = () => { hush(); k++; if (k < all) read(); else end(); }; let pick = -1;
    const draw = () => {
      const done = pick >= 0;
      render(`Question ${k + 1} of ${all}`, `${top(k * 2 + 2)}${question(q)}<div class="choices">${q.ch.map((c, i) => `<button class="choice ${done ? (i === q.a ? 'right' : i === pick ? 'wrong' : '') : ''}" data-i="${i}" lang="fr" ${done ? 'disabled' : ''}><span>${esc(c)}${done || en ? E(q.en[i]) : ''}</span></button>${done ? `<div class="why">${i === q.a ? '<b>✓ Right.</b> ' : ''}${esc(q.why[i])}</div>` : ''}`).join('')}</div>
        ${done ? `<p class="small muted" style="margin:16px 0 6px">The proof in the text</p>${body([q.ev])}` : `<div class="navrow"><button class="grow" id="bk">Look at the text again</button>${SKIP}</div>`}`, opt); onSkip(() => { T.pass(q); if (!sec) t0 = 0; go(); });      // the time counts from the first question that gets an answer
      if (!done) { $('#bk').onclick = read; document.querySelectorAll('#view [data-i]').forEach(b => b.onclick = () => { pick = +b.dataset.i; if (!sec) sec = Math.round((Date.now() - (t0 || Date.now())) / 1000); check(); }); return; }
      const ok = pick === q.a, el = document.createElement('div'); el.className = 'fbar ' + (ok ? 'good' : 'badf'); el.setAttribute('role', 'status');
      el.innerHTML = `<div class="in"><div class="msg">${ok ? 'You found it' : 'Not quite. Look at the reasons'}</div><div class="row"><button class="primary" id="next">${k + 1 < all ? 'Next question' : 'Finish'}</button></div></div>`;
      document.body.appendChild(el); document.body.classList.add('hasbar'); $('#next').onclick = go; $('#next').focus({ preventScroll: true });
      const r = document.querySelector('#view .choice.right'); if (r && r.getBoundingClientRect().bottom > innerHeight - el.offsetHeight - 60) r.scrollIntoView({ block: 'center' });      // the bar must not hide the right answer
    };
    const check = () => { const ok = pick === q.a; if (T.first(q, ok)) { answered(C.byId[q.id], ok); bump('reading'); dayRec(); save(); } draw(); ding(ok); };
    draw();
  };
  const end = () => {
    box.end(); const { right, skipped } = T.sum(), old = state.zero[t.id]; state.zero[t.id] = { date: today(), ...keepBest(old, right, all, skipped), sec: sec || old?.sec || 0, n: (old?.n || 0) + 1 }; dayRec(); save();
    const show = () => {
      const n = nextLong();
      render('Text finished', `${fin({ stop: { kind: 'long', id: t.id }, right, of: all, skipped, title: `${right} of ${all} right`, text: `You read ${t.n} words in French.${sec && sec < 3600 ? ` It took ${fmtTime(sec)} to read and answer the first question. In the exam you have about 1:30 for one question.` : ''}` })}
        <h3>The three proofs</h3>${body(t.q.map(q => q.ev))}<div class="row">${enBtn()}</div>
        <div class="ends"><a class="btn wide primary startbtn" href="#/today">Back to your path</a>${n ? `<a class="btn wide" href="#/long/${n.id}"><span>Next text: <span lang="fr">${esc(n.title)}</span></span></a>` : ''}</div>`, opt);
      wireEn(show);
    };
    show();
  };
  // The steps: 0 the words, then for each question first the text, then the answers.
  const box = carry('lt-' + t.id, all * 2 + 1, t.title_en, stopPicture({ kind: 'long', id: t.id }, { foot: true }), opt, { draw: () => (k ? read() : words()), again: () => screenLong(t.id),
    get: () => ({ T: T.dump(t.q), sec }), set: p => { k = (p.i - 1) >> 1; T.load(t.q, p.T || ''); sec = p.sec || 0; } });
  box.start();
}
