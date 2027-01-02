// The French of the exam (data/v2/examfr.json, source tools/examfr-src.txt): every instruction of the TCF Canada is in French.
// Four small lessons to read: the screen and the room, what a question asks, the writing tasks, what the examiner says.
// A lesson = ten lines with their meaning, four questions, ten more lines, four more questions. Nothing here has to be heard: a tap says a line.
// Progress is kept in state.zero under xf1 to xf4, like the lessons, so it syncs.
import { state, save, today, dayRec, bump, keepBest } from './store.js';
import { C } from './content.js';
import { speak, stop } from './speech.js';
import { $, esc, render, onLeave, shuffle, answerBar, SKIP, onSkip, onBack, tally } from './ui.js';
import { pronHtml, speedHtml } from './say.js';
import { stage } from './path.js';
import { stopPic, mark as tick, fin, art } from './social.js';
import { carry } from './halfway.js';
import { stopPicture } from './art.js';
import { ding, hush } from './ding.js';

const view = () => $('#view');
export const frLessons = () => C.v2.examfr?.lessons || [];
export const frDone = () => frLessons().filter(l => state.zero[l.id]).length;
export const frToday = () => frLessons().some(l => state.zero[l.id]?.date === today());
export const nextFr = () => frLessons().find(l => !state.zero[l.id]) || null;
const spoken = fr => fr.replace(/…/g, '').replace(/\s+([?!])/g, ' $1').replace(/[\s,]+$/, '').trim();
// The line on the exam page, the writing page and in the first listening questions.
export const frRow = () => (frLessons().length ? `<ul class="rows"><li data-k="reading"><a class="zrow" href="#/examfr">${art('exam', 'sun')}<span class="grow">The French of the exam<span class="small muted sub">${frDone() ? `${frDone()} of ${frLessons().length} lessons done` : 'Every instruction is in French. Learn what they ask'}</span></span></a></li></ul>` : '');

function screenList() {
  const L = frLessons(), n = nextFr(), some = frDone();
  render('The French of the exam', `<div class="unitcover">${stopPicture({ kind: 'examfr', id: (n || L[0]).id }, { foot: true })}</div><section class="lead"><h2>${some ? `${some} of ${L.length} done` : 'Know what they ask you to do'}</h2><p>In the exam nobody explains anything in English. Four short lessons show you the instructions, the buttons and the questions, so you lose no time on them.</p></section>
    ${n ? `<a class="btn primary wide startbtn" href="#/examfr/${n.id}">${some ? 'Next' : 'Start'}: ${esc(n.title)}</a>` : ''}
    <section class="group ladlist"><ul class="rows list">${L.map(l => { const d = state.zero[l.id]; return `<li data-k="reading"><a class="zrow" href="#/examfr/${l.id}">${stopPic({ kind: 'examfr', id: l.id }, tick(d))}<span class="grow">${esc(l.title)}<span class="small muted sub">${d ? `${d.right} of ${d.of} right` : `<span lang="fr">${esc(l.fr)}</span>`}</span></span></a></li>`; }).join('')}</ul></section>
    <p class="small muted">The words on the buttons can differ a little from one centre to another. <a href="#/exam">The exam in plain words</a> tells you the rest.</p>`, { back: '#/exam', tab: 'tests' });
}

export function screenExamFr(id) {
  const l = frLessons().find(x => x.id === id); if (!l) return screenList();
  const opt = { back: '#/examfr', tab: 'tests' }, S = l.parts.flatMap((p, k) => [{ rows: p.rows, k }, ...p.ask.map(q => ({ q }))]), of = S.filter(s => s.q).length;
  let i = 0; const miss = [], T = tally();
  onLeave(() => { hush(); stop(); });
  const top = () => `<div class="zbar" role="progressbar" aria-label="Progress" aria-valuenow="${i + 1}" aria-valuemax="${S.length}"><i style="width:${Math.round((i + 1) / S.length * 100)}%"></i></div>`;
  const next = () => { hush(); stop(); i++; draw(); };
  const drawRows = ({ rows, k }) => {
    const ne = state.settings.mean !== 'en';
    render(l.title, `${top()}${k ? '<h2 class="zq">Ten more</h2>' : `<div class="wpic low">${stopPicture({ kind: 'examfr', id: l.id }, { foot: true })}</div><section class="lead"><h2>${esc(l.title)}</h2><p>${esc(l.tip)}</p></section>`}
      <p class="muted">Read them. Tap one to hear it.</p>${speedHtml()}
      <div class="crows grows">${rows.map(([fr, en, np], j) => `<button class="crow one" data-r="${j}"><span><b lang="fr">${esc(fr)}</b>${pronHtml(fr)}</span><span>${esc(en)}${ne ? `<span class="nemean" lang="ne">${esc(np)}</span>` : ''}</span></button>`).join('')}</div>
      <button class="primary wide startbtn" id="nx">Next: four questions</button>`, opt);
    view().querySelectorAll('[data-r]').forEach(b => b.onclick = async () => { stop(); view().querySelectorAll('[data-r]').forEach(x => x.classList.toggle('on', x === b)); await speak(spoken(rows[+b.dataset.r][0]), { rate: .8 }); b.classList.remove('on'); });
    $('#nx').onclick = next;
  };
  const drawAsk = ({ q }) => {
    const at = shuffle([0, 1, 2]), fr = q.note ? ' lang="fr"' : ''; let done = false;
    render(l.title, `${top()}<h2 class="zq">${esc(q.q)}</h2>${q.fr ? `<div class="text tapfr" lang="fr">${esc(q.fr)}</div>` : `<p class="muted">${esc(q.note)}</p>`}
      <div class="choices">${at.map((x, k) => `<button class="choice" data-c="${k}"${fr}>${esc(q.ch[x])}</button>`).join('')}</div>${SKIP}`, opt); onSkip(() => { T.pass(q); next(); });
    view().querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
      if (done) return; done = true; const ok = at[+b.dataset.c] === 0; if (T.first(q, ok)) { if (!ok) miss.push(q); bump('reading'); save(); } ding(ok);
      view().querySelectorAll('[data-c]').forEach((x, k) => { x.disabled = true; if (at[k] === 0) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
      answerBar(ok, ok ? 'Correct' : 'Not quite', esc(q.why), next);
    });
  };
  const finish = () => {
    const { right, skipped } = T.sum(), old = state.zero[l.id]; state.zero[l.id] = { date: today(), ...keepBest(old, right, of, skipped), n: (old?.n || 0) + 1 }; dayRec(); save(); const n = nextFr();
    render(l.title, `${fin({ stop: { kind: 'examfr', id: l.id }, right, of, skipped, title: `${right} of ${of} right`, text: right === of ? 'You know what they want from you. In the exam that saves you minutes.' : 'Look at these lines again before the exam. They come in every test.' })}
      <div class="ends">${n ? `<a class="btn wide primary startbtn" href="#/examfr/${n.id}">Next: ${esc(n.title)}</a>` : `<a class="btn wide primary startbtn" href="${stage() === 0 ? '#/today' : '#/tests'}">${stage() === 0 ? 'Back to your path' : 'To the tests'}</a>`}<button class="wide" id="again">Do it again</button></div>
      ${miss.length ? `<section class="group"><h3>Look at these again</h3><ul class="rows long">${miss.map(q => `<li class="xfm"><b lang="fr">${esc(q.fr || q.ch[0])}</b><span class="small muted">${esc(q.fr ? q.ch[0] : q.q)} ${esc(q.why)}</span></li>`).join('')}</ul></section>` : ''}`, opt);
    $('#again').onclick = () => screenExamFr(l.id);
  };
  const Q = S.filter(s => s.q).map(s => s.q), box = carry('xf-' + l.id, S.length, l.title, stopPicture({ kind: 'examfr', id: l.id }, { foot: true }), opt, { draw: () => draw(), again: () => screenExamFr(l.id),
    get: () => ({ T: T.dump(Q), miss: miss.map(q => Q.indexOf(q)) }), set: p => { i = p.i; T.load(Q, p.T || ''); miss.push(...(p.miss || []).map(k => Q[k]).filter(Boolean)); } });
  const draw = () => { const s = S[i]; if (!s) { box.end(); return finish(); } box.keep(i); (s.q ? drawAsk : drawRows)(s); onBack(i ? () => { hush(); stop(); i--; draw(); } : null); };
  box.start();
}
