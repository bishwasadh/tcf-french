// The middle lessons (data/v2/middle.json): from the end of the beginner course to the exam questions, A2 to B1.
// A lesson = words and sentences (the same small steps as the beginner course, see zero.js), then a conversation, then a short text.
// Progress is kept in state.zero under the lesson's own id (m01, m02 ...), so it syncs, and its words become word cards.
import { state, today } from './store.js';
import { C } from './content.js';
import { playLines, preloadLines, speak, stop, hasExamVoices } from './speech.js';
import { $, esc, render } from './ui.js';
import { speedHtml } from './say.js';
import { stopPic, mark } from './social.js';
import { stopPicture } from './art.js';
import { dress } from './host.js';

export const middleLessons = () => C.v2.middle?.lessons || [];
export const middleDone = () => middleLessons().filter(l => state.zero[l.id]).length;
export const nextMiddle = () => middleLessons().find(l => !state.zero[l.id]) || null;
export const middleToday = () => middleLessons().some(l => state.zero[l.id]?.date === today());
const rate = () => Math.max(.6, Math.min(1.1, (Number(state.settings.rate) || .9) / .9));

// The two extra parts, as steps for the lesson. The questions come after the sound, like in the exam.
export function middleSteps(l) {
  const ask = (q, ctx) => ({ t: 'q', q: { q: q.q, right: q.ch[0], ch: q.ch.slice().sort(() => Math.random() - .5), ctx } });
  return [{ t: 'talk' }, ...l.talk.quiz.map(q => ask(q, 'talk')), { t: 'talk', open: true }, { t: 'text' }, ...l.text.quiz.map(q => ask(q, 'text'))];
}
export const playAll = (part, mark = () => { }) => playLines(part, 0, part.lines.length - 1, { rate: hasExamVoices(part) ? rate() : Math.min(.9, state.settings.rate), onLine: mark });
export const playOne = (part, k, mark = () => { }) => playLines(part, k, k, { rate: hasExamVoices(part) ? .8 * rate() : .7, onLine: j => mark(j < 0 ? -1 : k) });
export const marker = () => k => document.querySelectorAll('#view [data-l]').forEach(b => b.classList.toggle('now', +b.dataset.l === k));

// First time: only the sound. After the questions: the same conversation with its words and the English.
export function drawTalk(l, s, { top, opt, next, back }) {
  const T = l.talk; preloadLines(T);
  render(l.title, s.open ? `${top}<h2 class="zq">Now read what they said</h2><p class="muted">Tap a line to hear it slowly.</p>${speedHtml({ stick: true })}
      <div class="chat">${T.lines.map(([w, fr], k) => `<button class="bub ${w === T.lines[0][0] ? '' : 'me'}" data-l="${k}"><b lang="fr">${esc(fr)}</b><span>${esc(T.en[k])}</span></button>`).join('')}</div>
      <div class="navrow"><button id="pv" aria-label="Back to the step before">‹</button><button id="play">🔊 Play all</button><button class="primary grow" id="nx">Next</button></div>`
    : `${top}<div class="wpic">${stopPicture({ kind: 'middle', id: l.id }, { foot: true })}</div><section class="lead center"><h2>Listen to a conversation</h2><p>${T.lines.some(x => x[0] === 'W') ? 'A woman and a man are talking.' : ''} Try to get the main idea. Two questions come after it.</p></section>
      <button class="wide btn2" id="play">🔊 Play</button>${speedHtml()}<div class="navrow"><button id="pv" aria-label="Back to the step before">‹</button><button class="primary grow" id="nx">I listened, next</button></div>`, opt);
  if (s.open) dress($('#view'), T.lines[0][0] === 'M' ? 'p7' : 'p2');
  const mark = marker(); $('#play').onclick = () => { stop(); playAll(T, s.open ? mark : undefined); }; $('#nx').onclick = next; $('#pv').onclick = back;
  document.querySelectorAll('#view [data-l]').forEach(b => b.onclick = () => { stop(); playOne(T, +b.dataset.l, mark); });
  if (!s.open) playAll(T);
}
const textBox = (T, en) => `<div class="mtext" lang="fr">${T.lines.map(([, fr], k) => `<span role="button" tabindex="0" data-l="${k}">${esc(fr)}</span>${en ? `<i lang="en">${esc(T.en[k])}</i>` : ''}`).join(' ')}</div>`;
const wireText = T => document.querySelectorAll('#view .mtext [data-l]').forEach(b => { b.onclick = () => { stop(); playOne(T, +b.dataset.l, marker()); }; b.onkeydown = e => { if (e.key === 'Enter') b.click(); }; });
export function drawText(l, { top, opt, next, back }) {
  const T = l.text; let en = false; preloadLines(T);
  const draw = () => {
    render(l.title, `${top}<h2 class="zq">${esc(T.title)}</h2><p class="muted">Read it once. Tap a sentence to hear it.</p>${speedHtml({ stick: true })}${textBox(T, en)}
      <div class="row"><button id="play">🔊 Listen to it all</button><button id="en">${en ? 'Hide' : 'Show'} English</button></div><div class="navrow"><button id="pv" aria-label="Back to the step before">‹</button><button class="primary grow" id="nx">I read it, next</button></div>`, opt);
    wireText(T); $('#play').onclick = () => { stop(); playAll(T, marker()); }; $('#en').onclick = () => { stop(); en = !en; draw(); }; $('#nx').onclick = next; $('#pv').onclick = back;
  };
  draw();
}
// What stands above a question about the conversation or the text.
export const aboveQ = (l, q) => (q.ctx === 'talk' ? '<div class="row hearrow"><button id="again">🔊 Listen again</button></div>' : q.ctx === 'text' ? textBox(l.text) : '') + (q.ctx ? speedHtml({ replay: '#again' }) : '');
export function wireAbove(l, q) { if (q.ctx === 'talk') $('#again').onclick = () => { stop(); playAll(l.talk); }; if (q.ctx === 'text') wireText(l.text); }

export function middleEnd(l) {
  const n = nextMiddle(); const G = (l.g || []).map(id => C.v2.grammar?.lessons?.find(g => g.id === id)).filter(g => g && !state.grammar[g.id]);
  return `<p class="won">You can now: ${esc(l.can[0].toLowerCase() + l.can.slice(1))}.</p>
    ${G.length ? `<section class="group"><h3>Grammar that goes with it</h3><ul class="rows list">${G.map(g => `<li data-k="grammar"><a class="zrow" href="#/lesson/${g.id}"><span class="ico">📐</span><span class="grow">${esc(g.title_en || g.title)}</span></a></li>`).join('')}</ul></section>` : ''}
    <div class="ends"><a class="btn wide primary startbtn" href="#/today">Back to your path</a>${n ? `<a class="btn wide" href="#/middle/${n.id}">One more: ${esc(n.title)}</a>` : ''}</div>`;
}

export function middleParts(num = 1) {
  const L = middleLessons(), nx = nextMiddle();
  return [...new Set(L.map(l => l.unit))].map((u, k) => { const M = L.filter(l => l.unit === u);
    return `<section class="line-map u${(num + k - 1) % 4 + 1}"><h3>${esc(u.replace(/^\d+\. /, ''))}<span class="muted">${M.filter(l => state.zero[l.id]).length} of ${M.length}</span></h3><ol>${M.map(l => { const d = state.zero[l.id], now = l === nx;
      return `<li class="${d ? 'ok' : now ? 'nx' : ''}"><a href="#/middle/${l.id}">${stopPic({ kind: 'middle', id: l.id }, mark(d))}<span class="grow">${now ? '<span class="small">Next lesson</span>' : ''}<b>${esc(l.title)}</b><span class="small muted sub">${esc(l.can)}</span></span></a></li>`; }).join('')}</ol></section>`; }).join('');
}
export function screenMiddleList() {
  const nx = nextMiddle();
  render('Everyday lessons', `<div class="unitcover">${stopPicture({ kind: 'middle', id: (nx || middleLessons()[0])?.id }, { foot: true })}</div><section class="lead"><h2>${middleDone()} of ${middleLessons().length} lessons done</h2><p>From your first sentences to the exam questions. Each lesson has useful words, a conversation and a short text, all about daily life in Québec.</p>
    ${nx ? `<a class="btn primary wide startbtn" href="#/middle/${nx.id}">Start: ${esc(nx.title)}</a>` : ''}</section>${middleParts()}
    <p class="small muted">Written with the topics of Québec's own French course for newcomers. No French teacher has checked these lessons yet.</p>`, { back: '#/practice', tab: 'practice' });
}
