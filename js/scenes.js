// Everyday scenes in Canada. Listen with the English → two quick questions → play your part (speaking is optional).
import { loopBtn } from './loop.js';
import { finishHtml } from './road.js';
import { ding } from './ding.js';
import { state, save, today, dayRec, bump, keepBest } from './store.js';
import { C } from './content.js';
import { speak, stop } from './speech.js';
import { $, esc, render, onLeave, shuffle, SKIP, onSkip, onBack } from './ui.js';
import { pronHtml, wordByWord, wireWords, speakPanel, speedHtml } from './say.js';
import { nextScene } from './learn.js';
import { stopPic, mark, fin } from './social.js';
import { stopPicture } from './art.js';
import { dress, examiner, host } from './host.js';
import { hasLive } from './photos.js';
import { faceOf, sexOf, liveHtml, speaks } from './people.js';

const view = () => $('#view'); const opt = { back: '#/scene', tab: 'practice' };
export function screenScene(id) {
  const all = C.v2.scenes?.scenes || []; const s = all.find(x => x.id === id);
  if (!s) {
    const nx = nextScene() || all.find(x => !state.scenes[x.id]);
    render('Scenes in Canada', `<section class="lead"><h2>Short talks from daily life</h2><p>First you listen, with the English under every line. Then you can play your part.</p>${nx ? `<a class="btn primary wide startbtn" href="#/scene/${nx.id}">Start: ${esc(nx.title)}</a>` : ''}</section>
      <ul class="rows">${all.map(x => { const d = state.scenes[x.id]; return `<li><a class="zrow" href="#/scene/${x.id}">${stopPic({ kind: 'scene', id: x.id }, mark(d))}<span class="grow">${esc(x.title)}<span class="small muted sub">${esc(x.where)}</span></span></a></li>`; }).join('')}</ul>`, { back: '#/practice', tab: 'practice' }); return;
  }
  let run = 0, off = null, en = true; const rate = () => Math.min(state.settings.rate, .9);
  onLeave(() => { run++; stop(); if (off) off(); });
  // The two people of the picture: you (a man's voice) and the other person (a woman's voice), as in the picture.
  const live = hasLive(s.id), say = (l, rate) => { if (live) speaks(s.id, l.who === 'S' ? 0 : 1); return speak(l.fr, live ? { rate, who: sexOf(s.id, l.who === 'S' ? 0 : 1) } : { rate }); };
  const listenStep = () => {
    render(s.title, `<div class="wpic low ${live ? 'real' : ''}">${stopPicture({ kind: 'scene', id: s.id }, { foot: true })}${liveHtml(s.id)}</div><section class="lead"><p>${esc(s.where)}</p><div class="row"><button class="primary grow" id="play">▶ Play the talk</button><button id="en">${en ? 'Hide' : 'Show'} English</button></div></section>${speedHtml({ stick: true })}
      <div class="chat">${s.lines.map((l, k) => `<button class="bub ${l.who === 'S' ? 'me' : ''}" data-l="${k}"><b lang="fr">${esc(l.fr)}</b>${en ? `<span>${esc(l.en)}</span>` : ''}${pronHtml(l.fr, l.pron)}</button>`).join('')}</div>
      <p class="small muted">Your lines are on the right. Tap a line to hear it again.</p><button class="primary wide startbtn" id="nx">I listened, next</button>`, opt); dress(view(), examiner(), live && (d => faceOf(s.id, 1, d)));
    const mark = k => view().querySelectorAll('.bub').forEach((b, j) => b.classList.toggle('now', j === k));
    $('#en').onclick = () => { run++; stop(); en = !en; listenStep(); };
    $('#play').onclick = async () => { const me = ++run; stop(); for (let k = 0; k < s.lines.length; k++) { if (me !== run) return; mark(k); view().querySelectorAll('.bub')[k]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); await say(s.lines[k], rate()); await new Promise(r => setTimeout(r, 450)); } if (me === run) mark(-1); };
    view().querySelectorAll('[data-l]').forEach(b => b.onclick = () => { run++; stop(); mark(+b.dataset.l); say(s.lines[+b.dataset.l], .7).then(() => b.classList.remove('now')); });
    $('#nx').onclick = () => { run++; stop(); quiz(0); };
  };
  // The first answer to each question counts, also when you come back to it. null: passed.
  const ans = [], count = v => ans.filter(x => x === v).length;
  const quiz = k => {
    const q = s.quiz[k]; if (!q) return play(0);
    const ch = shuffle(q.ch);
    render(s.title, `<h2 class="zq">${esc(q.q)}</h2><div class="choices">${ch.map((c, j) => `<button class="choice" data-c="${j}">${esc(c)}</button>`).join('')}</div>${SKIP}`, opt); onSkip(() => { ans[k] ??= null; quiz(k + 1); }); onBack(() => (k ? quiz(k - 1) : listenStep()));
    view().querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
      const ok = ch[+b.dataset.c] === q.ch[0]; ans[k] ??= ok; ding(ok); view().querySelectorAll('[data-c]').forEach((x, j) => { x.disabled = true; if (ch[j] === q.ch[0]) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
      $('.pass').remove(); view().insertAdjacentHTML('beforeend', `<button class="primary wide startbtn" id="nx">${ok ? 'Correct, next' : 'Next'}</button>`); $('#nx').onclick = () => quiz(k + 1);
    });
  };
  const play = k => {
    if (off) { off(); off = null; }
    const l = s.lines[k]; if (!l) return done(true);
    const mine = l.who === 'S';
    render(s.title, `${live ? `<div class="wpic low real">${stopPicture({ kind: 'scene', id: s.id })}${liveHtml(s.id, { focus: mine ? 0 : 1 })}</div><div class="zword said ${mine ? 'mine' : ''}" lang="fr">${esc(l.fr)}</div>` : host(`<div class="zword" lang="fr">${esc(l.fr)}</div>`, { who: mine ? 'p1' : examiner(), tint: mine ? 'teal' : 'sun', long: l.fr.length > 38, mine })}<section class="learncard"><p class="muted">${mine ? 'Your turn. Say this line, or just listen.' : 'They say this to you.'}</p><div class="zen">${esc(l.en)}</div>${pronHtml(l.fr, l.pron)}
      <div class="row hearrow"><button class="${mine ? '' : 'primary'}" id="hear">🔊 Listen</button><button id="slow">🐢 Slower</button>${loopBtn()}</div>${speedHtml()}${mine ? '<div id="sp"></div>' : ''}${wordByWord(l.fr)}</section>
      <div class="navrow"><button id="sk">Finish here</button><button class="primary grow" id="nx">Next line</button></div>`, opt);
    $('#hear').onclick = () => say(l, rate()); $('#slow').onclick = () => say(l, .6); wireWords(view());
    if (mine) off = speakPanel($('#sp'), l); else say(l, rate());
    $('#nx').onclick = () => { stop(); play(k + 1); }; $('#sk').onclick = () => done(false); onBack(() => { stop(); if (k) play(k - 1); else { if (off) { off(); off = null; } quiz(s.quiz.length - 1); } });
  };
  const done = role => {
    const right = count(true), skipped = count(null);
    stop(); if (off) { off(); off = null; }
    state.scenes[s.id] = { date: today(), ...keepBest(state.scenes[s.id], right, s.quiz.length, skipped), role: role || !!state.scenes[s.id]?.role }; dayRec(); bump('scenes'); if (role) bump('speaking'); save();
    render(s.title, `${fin({ stop: { kind: 'scene', id: s.id }, right, of: s.quiz.length, skipped, title: 'Scene finished', text: `${right} of ${s.quiz.length} questions right.` })}${finishHtml()}`, opt);
  };
  listenStep();
}
