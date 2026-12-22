// "Start from zero" course: one small screen at a time. Tip in English → listen and repeat → quiz.
// Words from finished lessons become word cards (see content.js: w.zl = lesson id).
import { state, save, today, dayRec, bump } from './store.js';
import { C } from './content.js';
import { speak, stop, voiceStatus, VOICE_HELP } from './speech.js';
import { $, esc, render, onLeave, shuffle } from './ui.js';
import { recording, playRecording, sayText } from './tap.js';
import { zeroLessons, zeroDone, nextZero } from './path.js';

const view = () => $('#view');

export function screenZero() {
  const L = zeroLessons(), next = nextZero();
  const units = [...new Set(L.map(l => l.unit))];
  render('Start from zero', `<div class="card"><h2>${next ? `${zeroDone()} of ${L.length} lessons done` : 'Course finished 🎉'}</h2>
    <div class="zbar"><i style="width:${Math.round(zeroDone() / L.length * 100)}%"></i></div>
    <p class="small muted">Each lesson takes about 10 minutes. Everything is explained in English.</p>
    ${next ? `<a class="btn primary wide startbtn" href="#/zero/${next.id}">Lesson ${L.indexOf(next) + 1}: ${esc(next.title)} ›</a>` : ''}</div>
    ${units.map(u => `<div class="card"><h2>${esc(u)}</h2><ul class="list">${L.filter(l => l.unit === u).map(l => { const d = state.zero[l.id];
      return `<li><a class="zrow" href="#/zero/${l.id}"><span class="znum ${d ? 'ok' : l === next ? 'nx' : ''}">${d ? '✓' : L.indexOf(l) + 1}</span><span class="grow">${esc(l.title)}</span>${d ? `<span class="chip">${d.right}/${d.of}</span>` : ''}</a></li>`; }).join('')}</ul></div>`).join('')}`, { back: '#/today', tab: 'practice' });
}

// ---------- Quiz ----------
// Wrong choices never look or sound the same as the right one (il / ils, elle / elles).
function others(l, it, field, n = 3) {
  const seen = new Set([it[field]]); const out = [];
  for (const x of shuffle(l.items)) if (x !== it && !seen.has(x[field]) && (!it.pron || x.pron !== it.pron) && x.en !== it.en) { seen.add(x[field]); out.push(x[field]); if (out.length === n) break; }
  return out;
}
export function buildQuiz(l, canHear = () => true) {
  const pick = shuffle(l.items); const q = [];
  const ask = (it, type) => {
    if (type === 'hearFr') q.push({ hear: it, q: l.kind === 'letter' ? 'Listen. Which letter is it?' : 'Listen. Which word do you hear?', ch: [it.fr, ...others(l, it, 'fr')], fr: l.kind !== 'letter', it });
    if (type === 'hearEn') q.push({ hear: it, q: 'Listen. What does it mean?', ch: [it.en, ...others(l, it, 'en')], it });
    if (type === 'frEn') q.push({ show: it.fr, q: l.kind === 'letter' ? 'What is this letter called in French?' : 'What does this mean?', ch: [it.en, ...others(l, it, 'en')], it });
    if (type === 'enFr') q.push({ q: l.kind === 'letter' ? `Which letter is called “${it.en}”?` : `How do you say “${it.en}”?`, ch: [it.fr, ...others(l, it, 'fr')], fr: l.kind !== 'letter', it });
  };
  const plan = { letter: ['hearFr', 'hearFr', 'hearFr', 'frEn', 'hearFr', 'enFr', 'hearFr', 'frEn'], sound: ['hearFr', 'hearFr', 'hearEn', 'hearFr', 'frEn', 'hearFr'],
    dialog: ['hearEn', 'hearEn', 'frEn', 'hearEn'], words: ['frEn', 'hearEn', 'enFr', 'hearEn', 'frEn', 'enFr', 'hearFr'] }[l.kind] || ['frEn', 'hearEn', 'enFr'];
  plan.forEach((t, i) => ask(pick[i % pick.length], canHear(pick[i % pick.length]) ? t : { hearFr: 'enFr', hearEn: 'frEn' }[t] || t));
  for (const w of l.quiz) q.push({ q: w.q, ch: w.ch, written: true });
  return q.map(x => ({ ...x, right: x.ch[0], ch: shuffle(x.ch) }));
}

// ---------- One lesson ----------
export function screenZeroLesson(id) {
  const L = zeroLessons(); const l = L.find(x => x.id === id);
  if (!l) { screenZero(); return; }
  const hasTts = () => voiceStatus() !== 'none';
  // Can this item be heard here? With no French voice, only words that have a real recording.
  const canHear = it => hasTts() || (l.kind !== 'letter' && !!recording(it.fr));
  let step = -1, quiz = null, qi = 0, picked = null, right = 0, first = 0, total = 0;
  const say = (it, slow) => { stop(); const r = !hasTts() && l.kind !== 'letter' && recording(it.fr); if (r) { playRecording(r); return; } return speak(it.say || sayText(it.fr), { accent: 'fr', rate: slow ? 0.55 : Math.min(state.settings.rate, 0.85) }); };
  const top = (n, of) => `<div class="zbar" role="progressbar" aria-valuenow="${n}" aria-valuemax="${of}"><i style="width:${Math.round(n / of * 100)}%"></i></div>`;
  const all = () => l.items.length + (quiz ? quiz.length : l.quiz.length + 7) + 1;
  const go = d => { step += d; draw(); };

  const drawIntro = () => {
    render(l.title, `${top(0, all())}<div class="card zcard"><div class="small muted">Lesson ${L.indexOf(l) + 1} · ${esc(l.unit.replace(/^\d+\. /, ''))}</div><h2 class="zt">${esc(l.title)}</h2>${l.intro.map(p => `<p>${esc(p)}</p>`).join('')}</div>
      ${hasTts() ? '' : `<div class="note"><b>Add a French voice first.</b> This device has none, so ${l.kind === 'letter' ? 'the letters' : 'some words'} would be silent. ${esc(VOICE_HELP)}</div>`}
      <button class="primary wide startbtn" id="nx">Start: listen and repeat ›</button>`, { back: '#/zero', tab: 'practice' });
    $('#nx').onclick = () => { go(1); };
  };
  const drawItem = () => {
    const it = l.items[step]; const rec = l.kind === 'letter' ? null : recording(it.fr);
    render(l.title, `${top(step + 1, all())}
      <div class="card zcard center"><div class="small muted">Listen, then say it out loud</div>
        <div class="${l.kind === 'letter' ? 'zletter' : 'zword'}" lang="fr">${esc(it.fr)}${l.kind === 'letter' ? ` <span>${esc(it.fr.toLowerCase())}</span>` : ''}</div>
        ${l.kind === 'letter' ? `<div class="zpron">“${esc(it.en)}”</div><p class="muted">${esc(it.note)}</p>` : `<div class="zpron">${esc(it.pron)}</div><div class="zen">${esc(it.en)}</div>${it.note ? `<p class="muted small">${esc(it.note)}</p>` : ''}`}
        <div class="row" style="justify-content:center;margin-top:12px">${canHear(it) ? '<button id="hear">🔊 Hear it</button>' : ''}${hasTts() ? '<button id="slow">🐢 Slowly</button>' : ''}${rec && hasTts() ? '<button id="real">🎙 Real person</button>' : ''}</div></div>
      <div class="row"><button id="pv" ${step ? '' : 'disabled'} aria-label="Previous">‹</button><button class="primary grow startbtn" style="margin:0" id="nx">${step + 1 < l.items.length ? 'I said it. Next ›' : 'Start the quiz ›'}</button></div>`, { back: '#/zero', tab: 'practice' });
    if ($('#hear')) $('#hear').onclick = () => say(it); if ($('#slow')) $('#slow').onclick = () => say(it, true);
    if ($('#real')) $('#real').onclick = () => { stop(); playRecording(rec, () => say(it)); };
    $('#pv').onclick = () => go(-1);
    $('#nx').onclick = () => { if (step + 1 < l.items.length) go(1); else { quiz = buildQuiz(l, canHear); first = quiz.length; total = first; qi = 0; step++; draw(); } };
    say(it);
  };
  const drawQuiz = () => {
    const q = quiz[qi]; const done = picked != null; const ok = picked === q.right;
    render(l.title, `${top(l.items.length + qi, l.items.length + quiz.length)}
      <div class="card"><b class="zq">${esc(q.q)}</b>
        ${q.hear ? `<div class="center" style="margin:12px 0"><button class="primary" id="hear">🔊 Play again</button> <button id="slow">🐢 Slowly</button></div>` : ''}
        ${q.show ? `<div class="${l.kind === 'letter' ? 'zletter' : 'zword'} center" lang="fr">${esc(q.show)}</div>` : ''}
        <div class="choices">${q.ch.map((c, i) => `<button class="choice ${done ? (c === q.right ? 'right' : c === picked ? 'wrong' : '') : ''}" data-i="${i}" ${q.fr ? 'lang="fr"' : ''} ${done ? 'disabled' : ''}>${esc(c)}</button>`).join('')}</div></div>`, { back: '#/zero', tab: 'practice' });
    if (q.hear) { $('#hear').onclick = () => say(q.hear); $('#slow').onclick = () => say(q.hear, true); if (!done) say(q.hear); }
    view().querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
      picked = q.ch[Number(b.dataset.i)];
      if (picked === q.right) { if (qi < first) right++; if (q.it && !q.hear) say(q.it); }
      else quiz.push({ ...q, ch: shuffle(q.ch), again: true });   // comes back at the end until it's right
      drawQuiz();
    });
    if (!done) return;
    const it = q.it; const bar = document.createElement('div');
    bar.className = 'fbar ' + (ok ? 'good' : 'badf'); bar.setAttribute('role', 'status');
    bar.innerHTML = `<div class="in"><div class="msg">${ok ? '✓ Correct!' : `✗ The answer is: ${esc(q.right)}`}</div>${it ? `<div class="small" style="margin:-4px 0 8px"><b lang="fr">${esc(it.fr)}</b> = ${esc(it.en)}${it.pron ? ` · say “${esc(it.pron)}”` : ''}</div>` : ''}${ok ? '' : '<div class="small" style="margin:-4px 0 8px">No problem. You\'ll see it again in a moment.</div>'}<div class="row"><button class="primary" id="next">Next ›</button></div></div>`;
    document.body.appendChild(bar); document.body.classList.add('hasbar');
    $('#next').onclick = () => { stop(); picked = null; qi++; if (qi >= quiz.length) finish(); else drawQuiz(); };
  };
  const finish = () => {
    const isNew = !state.zero[l.id];
    state.zero[l.id] = { date: today(), right, of: first };
    dayRec(); bump('zero'); save();
    const words = C.words.filter(w => w.zl === l.id).length; const nx = nextZero();
    render(l.title, `<div class="card center zcard"><div class="big">🎉</div><h2 class="zt">Lesson done</h2><p>You got <b>${right} of ${first}</b> right on the first try.</p>
      ${isNew && words ? `<p class="muted">${words} new words are now in your word cards. Reviewing them for a few minutes a day is what makes them stick.</p>` : ''}</div>
      ${nx ? `<a class="btn primary wide startbtn" href="#/zero/${nx.id}">Next lesson: ${esc(nx.title)} ›</a>` : `<div class="goodnote">You finished the whole course! Your plan now moves on to real practice, starting with the easiest questions.</div>`}
      <a class="btn wide" style="margin-top:8px" href="#/words">Review my words</a><a class="btn wide" style="margin-top:8px" href="#/today">Back to today</a>`, { back: '#/zero', tab: 'practice' });
  };
  const draw = () => (step < 0 ? drawIntro() : step < l.items.length ? drawItem() : drawQuiz());
  onLeave(stop);
  draw();
}
