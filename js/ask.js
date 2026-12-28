// "Ask out loud" (data/v2/ask.json): a real situation → the learner asks one question → hears the answer → says what it means.
// The first small step towards task 2 of the speaking exam, where you must ask for information. Twelve sets of three, each after the lesson that teaches its words.
// The app does not judge what was said: the learner compares with the model. "Not yet" brings the question back once, at the end.
import { loopBtn } from './loop.js';
import { save, dayRec, bump } from './store.js';
import { C } from './content.js';
import { speak, stop, SLOW } from './speech.js';
import { $, esc, render, onLeave, shuffle, SKIP, onSkip, onBack } from './ui.js';
import { pronHtml, quebecHtml, speakPanel, speedHtml, barSpeed } from './say.js';
import { lessonDone, saveRound, roundsOf } from './learn.js';
import { finishHtml } from './road.js';
import { ding } from './ding.js';
import { stopPic, mark, voiceMsg, fin } from './social.js';
import { stopPicture } from './art.js';
import { host } from './host.js';

export const askSets = () => C.v2.ask?.sets || [];
export const askDone = id => roundsOf('ask').filter(r => r.id === id).pop() || null;
export const asked = () => askSets().filter(s => askDone(s.id)).length;
// Three questions from sets that were done.
const mixed = () => shuffle(askSets().filter(s => askDone(s.id)).flatMap(s => s.q)).slice(0, 3);

export function screenAsk(id) {
  const set = askSets().find(s => s.id === id), again = id === 'mix' ? mixed() : [];
  if (!set && !again.length) return list();
  const title = set ? set.title : 'Ask again', opt = { back: '#/ask', tab: 'practice' }; let S = (set ? set.q : again).map(q => ({ q })), i = 0, right = 0, said = 0, skipped = 0, off = null; const all = S.length;
  onLeave(() => { stop(); if (off) off(); });
  const top = part => `<div class="zbar" role="progressbar" aria-label="Progress" aria-valuenow="${i * 3 + part}" aria-valuemax="${S.length * 3}"><i style="width:${Math.round((i * 3 + part) / (S.length * 3) * 100)}%"></i></div>`;
  const clear = () => { stop(); if (off) { off(); off = null; } };

  // 1. The situation. The learner tries first; the first words help.
  const situation = () => {
    clear(); const x = S[i]; if (!x) return done(); const { q } = x;
    render(title, `${top(0)}<div class="wpic low">${stopPicture({ kind: 'ask', id: set?.id }, { foot: true })}</div><section class="guess"><p class="small muted">${x.again ? 'Once more' : `Question ${i + 1} of ${all}`}</p><h2 class="long">${esc(q.sit)}</h2><p id="help" class="small muted">Say it out loud in French, in your own way.</p></section>
      <div class="navrow"><button id="hint">First words</button><button class="primary grow" id="nx">Show me the question</button></div>`, opt);
    $('#hint').onclick = () => { $('#help').innerHTML = `It starts with <b lang="fr">${esc(q.start)}…</b>`; $('#hint').disabled = true; };
    $('#nx').onclick = model; onBack(i ? () => { i--; answer(); } : null);
  };
  // 2. A good question, its sound, other ways to ask, and recording for who wants it.
  const model = () => {
    clear(); const { q } = S[i]; const say = slow => { stop(); return speak(q.fr, { rate: slow ? SLOW : .85 }); };
    render(title, `${top(1)}${host(`<div class="zword" lang="fr">${esc(q.fr)}</div>`, { who: 'p4', tint: 'sun', long: q.fr.length > 38, mine: true })}<section class="learncard"><div class="zen">${esc(q.en)}</div>${pronHtml(q.fr, q.pron)}${quebecHtml(q.fr, q.pron)}
        <div class="row hearrow"><button class="primary" id="hear">🔊 Listen</button><button id="slow">🐢 Slower</button>${loopBtn()}</div>${speedHtml()}<div id="sp"></div>
        ${q.alt.length ? `<details class="tip alts"><summary>${q.alt.length} other ways to ask it</summary><ul class="rows list">${q.alt.map((a, k) => `<li><button class="zrow plain" data-alt="${k}"><span class="ico">🔊</span><span class="grow"><b lang="fr">${esc(a)}</b></span></button></li>`).join('')}</ul></details>` : ''}</section>
      <div class="navrow"><button id="no">Not yet</button><button class="primary grow" id="yes">I asked it</button></div>`, opt);
    $('#hear').onclick = () => say(); $('#slow').onclick = () => say(true); off = speakPanel($('#sp'), { fr: q.fr, en: q.en, pron: q.pron }); say();
    document.querySelectorAll('#view [data-alt]').forEach(b => b.onclick = () => { stop(); speak(q.alt[+b.dataset.alt], { rate: .8 }); });
    const x = S[i]; $('#yes').onclick = () => { if (!x.again && !x.told) said++; x.told = true; answer(); }; $('#no').onclick = () => { if (!x.again && !x.told) S.push({ q, again: true }); x.told = true; answer(); }; onBack(situation);
  };
  // 3. The other person answers: sound first, the words after the choice.
  const answer = () => {
    clear(); const X = S[i], { q, again: old } = X, ch = shuffle(q.a.ch), say = slow => { stop(); return speak(q.a.fr, { rate: slow ? SLOW : .85 }); };
    render(title, `${top(2)}<h2 class="zq">They answer. What do they say?</h2>${voiceMsg()}${speedHtml()}
      <div class="choices">${ch.map((c, k) => `<button class="choice" data-i="${k}">${esc(c)}</button>`).join('')}</div>${SKIP}`, opt); onSkip(() => { if (!old && !X.met && !X.gone) { skipped++; X.gone = true; } i++; situation(); }); onBack(model);
    $('#hear').onclick = () => say(); $('#slow').onclick = () => say(true); say();
    document.querySelectorAll('#view [data-i]').forEach(b => b.onclick = () => {
      const ok = ch[+b.dataset.i] === q.a.ch[0]; if (X.gone) { skipped--; X.gone = false; } if (ok && !old && !X.met) right++; X.met = true; stop();
      document.querySelectorAll('#view [data-i]').forEach((x, k) => { x.disabled = true; if (ch[k] === q.a.ch[0]) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
      const el = document.createElement('div'); el.className = 'fbar ' + (ok ? 'good' : 'badf'); el.setAttribute('role', 'status');
      el.innerHTML = `<div class="in"><div class="msg">${ok ? 'You understood' : 'Not quite'}</div><div class="small fbit"><b lang="fr">${esc(q.a.fr)}</b> = ${esc(q.a.ch[0])}${pronHtml(q.a.fr)}</div>${barSpeed()}<div class="row"><button class="primary" id="next">Next</button></div></div>`;
      document.body.appendChild(el); document.body.classList.add('hasbar'); $('#next').onclick = () => { i++; situation(); }; $('#next').focus({ preventScroll: true }); ding(ok, () => say());
    });
  };
  const done = () => {
    clear(); saveRound('ask', right, all, { id: set ? set.id : 'mix', said, skipped }); dayRec(); if (said) bump('speaking', said); save();
    render(title, `${fin({ stop: { kind: 'ask', id: set?.id }, right, of: all, skipped, title: `${all} questions asked`, text: `You understood ${right} of ${all} answers.${said < all ? ' Come back to this one tomorrow: asking gets easier the second time.' : ''}` })}${finishHtml()}`, opt);
  };
  situation();
}

function list() {
  const L = askSets(), next = L.find(s => lessonDone(s.after) && !askDone(s.id)) || L.find(s => !askDone(s.id)), old = L.some(s => askDone(s.id));
  render('Ask out loud', `<section class="lead"><h2>One situation, one question</h2><p>You ask, someone answers, and you say what they told you. In the speaking exam, task 2 is all about asking.</p>
      ${next ? `<a class="btn primary wide startbtn" href="#/ask/${next.id}">Start: ${esc(next.title)}</a>` : ''}${old ? `<a class="btn wide ${next ? 'btn2' : 'primary startbtn'}" href="#/ask/mix">Three questions from before</a>` : ''}</section>
    <ul class="rows list">${L.map(s => { const d = askDone(s.id); return `<li><a class="zrow" href="#/ask/${s.id}">${stopPic({ kind: 'ask', id: s.id }, mark(d))}<span class="grow">${esc(s.title)}<span class="small muted sub">${d ? `Understood ${d.r} of ${d.of}` : '3 questions, about 4 minutes'}</span></span></a></li>`; }).join('')}</ul>
    <p class="small muted">When these are easy, go on to <a href="#/talk">Ask and get answers</a>, where you ask six things in one talk.</p>`, { back: '#/practice', tab: 'practice' });
}
