// Two-way talks (data/v2/talks.json): the learner asks questions in their own words, the app answers. Like task 2 of the speaking exam.
// The app looks for key words in the question. It understands what is asked, it does not judge the French or the pronunciation.
import { save, today, dayRec, bump } from './store.js';
import { C } from './content.js';
import { stop, playLines, preloadLines, srAvailable, listen, speak, hasExamVoices } from './speech.js';
import { $, esc, render, onLeave, toast, fmtTime } from './ui.js';
import { saveRound, roundsOf } from './learn.js';
import { speedHtml } from './say.js';

import { stopPic, mark, fin } from './social.js';
import { stopPicture, talkFace } from './art.js';
import { dress } from './host.js';
import { hasLive } from './photos.js';
import { liveHtml, faceOf, speaks } from './people.js';
import { hear, waysIn, WAYS, manner, saysTu, saysVous } from './asked.js';
const talks = () => C.v2.talks?.talks || [];
const SORRY = 10, MORE = 11;                             // places in t.lines (see tools/build_talks.py)
const lastOf = id => roundsOf('talk').filter(r => r.id === id).pop();
export const talksDone = () => talks().filter(t => lastOf(t.id)).length;
export const talkCount = () => talks().length;
export const talkToday = () => roundsOf('talk').some(r => r.date === today());
// For the plan of the day: the next talk that was not done yet (of this level, if one is given). After all of them the one that was done longest ago.
export const nextTalk = lvl => { const T = talks().filter(t => !lvl || t.lvl === lvl); return T.find(t => !lastOf(t.id)) || (lvl ? null : T.slice().sort((a, b) => (lastOf(a.id).date < lastOf(b.id).date ? -1 : 1))[0] || null); };
const PREP = 120, CLOCK = 210;                           // seconds, as in the exam: two minutes to prepare, three and a half to talk

export function screenTalks(id) {
  const t = talks().find(x => x.id === id);
  if (!t) {
    const list = L => `<ul class="rows list">${L.map(x => { const r = lastOf(x.id); return `<li data-k="speaking"><a class="zrow" href="#/talk/${x.id}">${stopPic({ kind: 'talk', id: x.id }, mark(r))}<span class="grow"><b lang="fr">${esc(x.title)}</b><span class="small muted sub">${esc(x.sit)}${r ? ` Last time: ${r.r} of 6 with your own words.` : ''}</span></span></a></li>`; }).join('')}</ul>`, A = talks().filter(x => x.lvl === 'A2'), B = talks().filter(x => x.lvl !== 'A2');
    render('Ask and get answers', `<section class="lead"><h2>You ask, the app answers</h2><p>Speak or type your questions in French. The app listens for the main words and answers like the person in the story. The second task of the speaking exam is just like this, and you can do every talk with the clock of the exam.</p></section>
      <section class="group"><h3>Short answers <span class="muted">A2, ${A.length} talks</span></h3>${list(A)}</section><section class="group"><h3>Longer answers <span class="muted">B1, ${B.length} talks</span></h3>${list(B)}</section>
      <p class="small muted">The app does not correct your French here. It only checks if it can tell what you ask, and if you say <b lang="fr">tu</b> or <b lang="fr">vous</b> to the right person.</p>`, { back: '#/practice', tab: 'practice' });
    return;
  }
  const opt = { back: '#/talk', tab: 'practice' }; const open = new Set(t.goals.keys()), own = new Set(); let log = [], phase = 'start', back = 0, en = t.lvl === 'A2', help = -1, busy = false, gone = false, draft = '', misses = 0, meant = false, exam = false, notes = '', tick = 0, end = 0;
  const english = k => (k === 0 ? t.open[1] : k <= 6 ? t.goals[k - 1].aEn : k <= 8 ? t.ask[k - 7][1] : k === 9 ? t.end[1] : k === SORRY ? 'Sorry, I didn\'t quite understand.' : 'Anything else?');
  const rate = slow => (hasExamVoices(t) ? 1 : .9) * (slow ? .75 : 1);
  const say = async (...L) => { for (const k of L) if (gone || await playLines(t, k, k, { rate: rate() }) === false) return; };
  const app = (...L) => { L.forEach(k => log.push({ k })); draw(); say(...L); };
  preloadLines(t); onLeave(() => { gone = true; clearInterval(tick); stop(); });

  const live = hasLive(t.id); if (live) speaks(t.id, 1);      // the other person speaks; you write or speak yourself
  const intro = () => {
    render(t.title, `<div class="wpic low ${live ? 'real' : ''}">${stopPicture({ kind: 'talk', id: t.id }, { foot: true })}${liveHtml(t.id)}</div><section class="lead"><p class="small muted">You talk with ${esc(t.role)}, so say <b lang="fr">${manner(t)}</b>.</p><h2>${esc(t.sit)}</h2><p>Find out these six things. Ask in any order, in your own words.</p></section>
      <ul class="finds">${t.goals.map(g => `<li>${esc(g.want)}</li>`).join('')}</ul><div class="navrow"><button id="ex">Like in the exam</button><button class="primary grow" id="go">Start</button></div>`, opt);
    $('#go').onclick = () => { phase = 'ask'; app(0); }; $('#ex').onclick = prepare;
  };
  // Like in the exam: only the situation, two minutes for notes, then three and a half minutes of questions. No list of things to find out, no help.
  const count = (secs, over) => { clearInterval(tick); end = Date.now() + secs * 1000; tick = setInterval(() => { const s = Math.max(0, (end - Date.now()) / 1000), c = $('#ck'); if (c) c.textContent = fmtTime(s); if (!s) { clearInterval(tick); over(); } }, 500); };
  const prepare = () => {
    exam = true; en = false;
    render(t.title, `<p class="small muted"><span class="timer" id="ck">${fmtTime(PREP)}</span> to prepare</p><section class="lead"><p class="small muted">You talk with ${esc(t.role)}</p><h2>${esc(t.sit)}</h2><p>First decide: <b lang="fr">tu</b> or <b lang="fr">vous</b>? Then, what would you like to know? Note one word for each question, not whole sentences. Eight to ten questions fill the time.</p></section>
      <label class="small muted" for="nt">Your notes</label><textarea id="nt" lang="fr" rows="6" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="prix, date, …"></textarea>
      <details class="tip"><summary>Words that start a question</summary><p lang="fr" class="tapfr">Combien… ? Quand… ? Où… ? Comment… ? Pourquoi… ? Avec qui… ? Quel… ? Qu'est-ce que… ? Est-ce que… ?</p></details>
      <div class="navrow"><button class="primary grow" id="go">I am ready to talk</button></div>`, opt);
    const start = () => { notes = $('#nt')?.value.trim() || ''; phase = 'ask'; count(CLOCK, () => { if (gone || phase === 'over') return; toast('Time is up.'); finish(); }); app(0); };
    $('#go').onclick = start; count(PREP, start);
  };
  const bubble = (x, i) => (x.me ? `<div class="bub me"><b lang="fr">${esc(x.me)}</b></div>` : `<button class="bub" data-l="${i}"><b lang="fr">${esc(t.lines[x.k][1])}</b>${en ? `<span>${esc(english(x.k))}</span>` : ''}</button>`);
  const draw = () => {
    if (gone) return; const g = t.goals[help];
    render(t.title, `${live ? `<div class="wpic low real">${stopPicture({ kind: 'talk', id: t.id })}${liveHtml(t.id, { quiet: exam })}</div>` : ''}${exam ? `<p class="small muted"><span class="timer" id="ck">${fmtTime(Math.max(0, (end - Date.now()) / 1000))}</span> ${open.size < 6 ? `You found out ${6 - open.size} thing${open.size === 5 ? '' : 's'}` : 'Ask your first question'}</p>${notes ? `<details class="tip" open><summary>Your notes</summary><p style="white-space:pre-line">${esc(notes)}</p></details>` : ''}` : `<ul class="finds chips">${t.goals.map((x, k) => `<li class="${open.has(k) ? '' : 'got'}">${esc(x.want)}</li>`).join('')}</ul>`}
      <div class="chat" id="log">${log.map(bubble).join('')}</div>${speedHtml({ voice: false })}
      ${phase === 'over' ? '<button class="primary wide startbtn" id="fin">Finish</button>' : `
      ${g ? `<div class="note"><span class="small muted">${meant ? 'Did you mean this?' : 'You could ask:'}</span><br><b lang="fr">${esc(g.q)}</b><br><span class="small">${esc(g.qEn)}</span><div class="row"><button class="small" id="hq">🔊 Listen</button><button class="small" id="uq">${meant ? 'Yes, that' : 'Ask this'}</button></div></div>` : ''}
      <form id="f" class="asker"><input id="say" type="text" lang="fr" autocorrect="off" spellcheck="false" autocomplete="off" autocapitalize="sentences" enterkeyhint="send" placeholder="${phase === 'back' ? 'Answer in French' : 'Ask in French'}" value="${esc(draft)}">${srAvailable ? `<button type="button" id="mic" aria-label="Speak" ${busy ? 'disabled' : ''}>${busy ? '…' : '🎤'}</button>` : ''}<button class="primary" id="send">Send</button></form>
      <div class="row">${phase === 'ask' ? (exam ? '' : `<button class="small" id="hp">Help me ask</button>`) : '<button class="small" id="skip">Skip</button>'}<button class="small" id="en">${en ? 'Hide' : 'Show'} English</button>${phase === 'ask' && open.size < 6 ? '<button class="small" id="enough">That is all</button>' : ''}</div>
      ${log.length < 3 ? `<p class="small muted">${srAvailable ? 'Tap 🎤 and speak, or type.' : 'Type your question. You can also tap the microphone on your phone\'s keyboard and speak, if the keyboard is set to French.'} Tap a line to hear it slowly.</p>` : ''}`}`, opt);
    dress($('#view'), talkFace(t.id), live && (d => faceOf(t.id, 1, d))); fresh();
    document.querySelectorAll('#view [data-l]').forEach(b => b.onclick = () => { stop(); playLines(t, log[b.dataset.l].k, log[b.dataset.l].k, { rate: rate(true) }); });
    const on = (s, f) => { const b = $(s); if (b) b.onclick = f; };
    on('#fin', finish); on('#en', () => { keep(); en = !en; draw(); }); on('#skip', () => { stop(); goOn(); }); on('#enough', () => { stop(); askBack(); });
    on('#hp', () => { keep(); meant = false; const L = [...open]; help = L[(L.indexOf(help) + 1) % L.length]; draw(); }); on('#hq', () => { stop(); speak(g.q, { rate: .8 }); }); on('#uq', () => { if (!meant) return send(g.q, false); stop(); draft = ''; const k = help; log.push({ me: g.q }); answer(k, true); });      // it was the learner's own question
    on('#mic', async () => { stop(); keep(); busy = true; draw(); try { const h = await listen('fr-CA'); busy = false; if (!gone) send(h[0], true); } catch (e) { busy = false; draw(); toast(e.message); } });
    if ($('#f')) { $('#f').onsubmit = e => { e.preventDefault(); send($('#say').value.trim(), true); }; }
    $('#log').lastElementChild?.scrollIntoView({ block: 'nearest' }); window.scrollTo(0, document.body.scrollHeight);   // also after the goodbye, when nothing is left to type
  };
  // Only the lines that are new since the last drawing come in with a movement.
  let shown = 0; const fresh = () => { const L = document.querySelectorAll('#log .bub'); for (let i = shown; i < L.length; i++) { L[i].classList.add('new'); L[i].style.setProperty('--n', i - shown); } shown = L.length; };
  const keep = () => { draft = $('#say')?.value || ''; };
  const send = (text, mine) => {
    if (!text) return; stop(); draft = ''; log.push({ me: text, q: mine && phase === 'ask' });
    if (phase === 'back') { goOn(); return; }
    const h = hear(t, text, open); if (h.k >= 0) return answer(h.k, mine);
    if (h.again) { const k = log.filter(x => x.k != null).pop().k; log.push({ k }); draw(); playLines(t, k, k, { rate: rate(true) }); return; }
    if (h.maybe >= 0 && !exam) { help = h.maybe; meant = true; app(SORRY); return; }      // not sure: better ask than answer something else
    if (h.chat) { meant = false; help = -1; log.at(-1).q = false; if (h.bye && open.size < 6) return askBack(); app(MORE); return; }      // hello, thank you, something about yourself: no question, no mistake
    misses++; meant = false; if (misses > 1 && !exam) help = [...open][0]; app(SORRY);
  };
  const answer = (k, mine) => {
    misses = 0; help = -1; meant = false; if (open.delete(k) && mine) own.add(k);
    if (open.size) app(k + 1, ...(open.size % 3 ? [] : [MORE])); else { log.push({ k: k + 1 }); draw(); say(k + 1).then(() => !gone && phase === 'ask' && askBack()); }
  };
  // Now the other person wants to know something. Every answer is fine.
  const askBack = () => { phase = 'back'; help = -1; back = 0; app(7); };
  const goOn = () => { if (++back < 2) app(7 + back); else { phase = 'over'; app(9); } };
  // Tu or vous to the right person: one line on the last page, only when one of the two was said.
  const mannerHtml = asked => {
    const m = manner(t), T = asked.filter(saysTu), V = asked.filter(saysVous), wrong = m === 'tu' ? V : T, b = w => `<b lang="fr">${w}</b>`; if (!T.length && !V.length) return '';
    const eg = wrong.length ? ` in “<span lang="fr">${esc(wrong[0])}</span>”${wrong.length > 1 ? ` and ${wrong.length - 1} more` : ''}` : '';
    return `<section class="group" id="manner"><h3>Tu or vous</h3><p>${!wrong.length ? `You said ${b(m)} the whole time. That is right with ${esc(t.role)}.` : m === 'tu' ? `You said ${b('vous')}${eg}. ${esc(t.role[0].toUpperCase() + t.role.slice(1))} says ${b('tu')} to you, so say ${b('tu')} too. ${b('Vous')} is only right when you mean several people.` : `You said ${b('tu')}${eg}. To ${esc(t.role)}, say ${b('vous')}. The examiner listens for this.`}</p></section>`;
  };
  const finish = () => {
    stop(); clearInterval(tick); phase = 'over'; const got = 6 - open.size, asked = log.filter(x => x.q).map(x => x.me), W = waysIn(asked), rest = WAYS.map(w => w[0]).filter(w => !W.includes(w)); saveRound('talk', own.size, 6, { id: t.id, ...(exam ? { exam: 1 } : {}) }); dayRec(); bump('speaking', 4); save();
    render(t.title, `${fin({ stop: { kind: 'talk', id: t.id }, right: got, of: 6, title: `You found out ${got} of 6 things`, text: own.size === got ? 'All with your own questions.' : `${own.size} with your own questions, ${got - own.size} with help.` })}
      ${asked.length ? `<section class="group"><h3>Your ways to ask</h3><p>${W.length ? `You used <b lang="fr">${W.join('</b>, <b lang="fr">')}</b>.` : 'The app found no question word in what you wrote.'} ${W.length >= 5 ? 'That is a good mix.' : `Next time try <b lang="fr">${rest.slice(0, 2).join('</b> and <b lang="fr">')}</b>. In the exam, different questions sound better than the same one six times.`}</p></section>` : ''}
      ${mannerHtml(asked)}
      ${exam && open.size ? `<p class="muted">You could also ask about: ${[...open].map(k => esc(t.goals[k].want.toLowerCase())).join('; ')}.</p>` : ''}<section class="group"><h3>Good questions for this talk</h3>${speedHtml()}<ul class="rows list qlist">${t.goals.map((g, k) => `<li><button class="zrow" data-q="${k}"><span class="ico">🔊</span><span class="grow"><b lang="fr">${esc(g.q)}</b><span class="small muted sub">${esc(g.qEn)}</span></span></button></li>`).join('')}</ul></section>
      <div class="ends"><a class="btn wide primary startbtn" href="#/talk">Choose another talk</a><button class="wide" id="again">Do it again</button></div>`, opt);
    document.querySelectorAll('#view [data-q]').forEach(b => b.onclick = () => { stop(); speak(t.goals[b.dataset.q].q, { rate: .8 }); }); $('#again').onclick = () => screenTalks(id);
  };
  intro();
}
