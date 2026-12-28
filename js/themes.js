// Words by theme, then the long talk (speaking task 3). Text: tools/themes-src.txt, made by tools/build_themes.py. Same 15 themes as the question bank.
// One theme: 12 words in three small groups, a model talk made with them, then your own talk without a clock. The clock comes after that (#/timed/s/3/<theme>).
// Finished words are kept in state.zero under 't-<theme>' and become word cards (content.js). Nobody marks the talk: the learner ticks the words they used.
import { state, save, today, dayRec, bump, keepBest } from './store.js';
import { C } from './content.js';
import { speak, stop, quizClip } from './speech.js';
import { $, esc, render, onLeave, shuffle, SKIP, onSkip, onBack, tally } from './ui.js';
import { pronHtml, speedHtml } from './say.js';
import { rowsHtml, wireRows } from './ladder.js';
import { recordBox } from './recbox.js';
import { stage } from './path.js';
import { ding, hush } from './ding.js';
import { stopPic, mark, fin } from './social.js';
import { stopPicture, wordThumb } from './art.js';

const view = () => $('#view'); const key = id => 't-' + id;
export const themes = () => C.v2.themes?.themes || [];
export const themesDone = () => themes().filter(t => state.zero[key(t.id)]).length;
export const themeToday = () => themes().some(t => state.zero[key(t.id)]?.date === today());
export const nextTheme = () => themes().find(t => !state.zero[key(t.id)]) || null;
export const hasTheme = id => themes().some(t => t.id === id);
let english = null;                                    // the English of every task 3 question
export const askEn = q => (english ||= Object.fromEntries(themes().flatMap(t => t.ask)))[q] || '';
const all = t => [...t.need, ...t.good, ...t.but];
const GROUPS = [['need', 'Words to talk about it'], ['good', 'Words for the good side'], ['but', 'Words for the other side']];
const PLAN = [['What I think', 'À mon avis…', 'In my opinion…'], ['First reason', 'D\'abord…', 'First…'], ['Second reason', 'En plus…', 'Also…'], ['An example', 'Par exemple…', 'For example…'], ['The other side', 'Par contre…', 'On the other hand…'], ['The end', 'Pour conclure…', 'To finish…']];
const say = (fr, rate = .8) => { stop(); return speak(fr.replace(/…/g, '').trim(), { rate }); };

function screenList() {
  const n = nextTheme(), L = themes();
  render('Words by theme', `<section class="lead"><h2>${themesDone() ? `${themesDone()} of ${L.length} themes done` : 'First the words, then the long talk'}</h2><p>In the last speaking task you give your opinion for 4 and a half minutes. It is much easier when you have the words of the theme. One theme takes about 8 minutes.</p></section>
    ${n ? `<a class="btn primary wide startbtn" href="#/theme/${n.id}">${themesDone() ? 'Next' : 'Start'}: ${esc(n.title)}</a>` : ''}
    <ul class="rows list">${L.map(t => { const d = state.zero[key(t.id)]; return `<li data-k="speaking"><a class="zrow" href="#/theme/${t.id}">${stopPic({ kind: 'theme', id: t.id }, mark(d))}<span class="grow">${esc(t.title)}<span class="small muted sub">${d ? (d.talk ? '12 words and your talk' : '12 words. Your talk is next') : `<span lang="fr">${esc(t.fr)}</span>`}</span></span></a></li>`; }).join('')}</ul>
    ${C.v2.opinion ? '<a class="btn wide" href="#/opinion">Give your opinion, step by step</a>' : ''}<p class="small muted">Written for this app. No French teacher has checked these words and talks yet.</p>`, { back: '#/practice', tab: 'practice' });
}

export function screenTheme(id, part) {
  const t = themes().find(x => x.id === id); if (!t) return screenList();
  const opt = { back: '#/theme', tab: 'practice' }; const old = state.zero[key(t.id)], W = all(t), en = Object.fromEntries(W);
  const S = GROUPS.flatMap(([g, title]) => [{ t: 'words', g, title }, ...shuffle(t[g]).slice(0, 2).map(w => ({ t: 'check', w, g }))]); S.push({ t: 'model' }, { t: 'talk' }, { t: 'used' });
  const of = S.filter(s => s.t === 'check').length;
  let i = part === 'talk' ? S.findIndex(s => s.t === 'model') : 0, T = tally(), kept = false, halt = stop, off = null, ask = t.ask[1], used = new Set();
  onLeave(() => { hush(); halt(); stop(); off?.(); });
  const top = () => `<div class="zbar" role="progressbar" aria-label="Progress" aria-valuenow="${i + 1}" aria-valuemax="${S.length}"><i style="width:${Math.round((i + 1) / S.length * 100)}%"></i></div>`;
  const go = by => { hush(); halt(); halt = stop; stop(); off?.(); off = null; i += by; if (by > 0 && S[i]?.t === 'model') keepWords(); draw(); }, next = () => go(1);
  // The words are safe as soon as all three groups were heard, also when the talk is left for another day.
  const keepWords = () => { const z = state.zero[key(t.id)], { right, skipped } = T.sum(); state.zero[key(t.id)] = { ...z, date: today(), ...keepBest(z, right, of, skipped) }; dayRec(); if (!kept) bump('theme'); kept = true; save(); };

  const drawWords = s => {
    render(t.title, `${top()}${i ? '' : `<div class="wpic low">${stopPicture({ kind: 'theme', id: t.id }, { foot: true })}</div>`}<h2 class="zq">${s.title}</h2>${rowsHtml(t[s.g])}<button class="wide startbtn" id="nx">Next</button>`, opt);
    halt = wireRows(t[s.g]); $('#nx').onclick = next;
  };
  const drawCheck = s => {
    const { w: [fr, mean], g, again } = s;
    const ear = quizClip(fr), ch = shuffle([mean, ...shuffle(t[g].filter(x => x[0] !== fr)).slice(0, 2).map(x => x[1])]);
    render(t.title, `${top()}<h2 class="zq">${ear ? 'Listen. What does it mean?' : 'What does this mean?'}</h2>${ear ? '' : `<div class="zword" lang="fr">${esc(fr)}</div>`}<div class="row hearrow"><button class="primary" id="hear">🔊 Listen</button></div>${speedHtml()}
      <div class="choices">${ch.map((x, k) => `<button class="choice" data-c="${k}">${esc(x)}</button>`).join('')}</div>${SKIP}`, opt); onSkip(() => { if (!again) T.pass(s); next(); });
    $('#hear').onclick = () => say(fr); say(fr);
    view().querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
      const ok = ch[+b.dataset.c] === mean; if (!again && T.first(s, ok) && !ok) S.splice(i + 2, 0, { t: 'check', w: [fr, mean], g, again: true });      // comes back once
      view().querySelectorAll('[data-c]').forEach((x, k) => { x.disabled = true; if (ch[k] === mean) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
      const el = document.createElement('div'); el.className = 'fbar ' + (ok ? 'good' : 'badf'); el.setAttribute('role', 'status');
      el.innerHTML = `<div class="in"><div class="msg">${ok ? 'Correct' : 'Not quite'}</div><div class="small fbit">${(x => (x ? `<span class="thumb">${x}</span>` : ''))(wordThumb({ fr, en: mean }))}<div><b lang="fr">${esc(fr)}</b> = ${esc(mean)}${pronHtml(fr)}</div></div><div class="row"><button class="primary" id="next">${ok ? 'Next' : 'Got it, next'}</button></div></div>`;
      document.body.appendChild(el); document.body.classList.add('hasbar'); $('#next').onclick = next; $('#next').focus({ preventScroll: true }); ding(ok);
    });
  };
  // The same words at work: six lines that make a whole talk. Each line starts with words that fit every theme.
  const drawModel = () => {
    render(t.title, `${top()}<h2 class="zq">A talk with these words</h2><p class="muted">The question: <b lang="fr">${esc(t.ask[0][0])}</b> ${esc(t.ask[0][1])}</p>${rowsHtml(t.talk, { one: true })}<button class="wide startbtn" id="nx">Next: my own talk</button>`, opt);
    halt = wireRows(t.talk); $('#nx').onclick = next;
    view().querySelectorAll('.grows .crow').forEach((b, k) => b.insertAdjacentHTML('afterbegin', `<small>${PLAN[k][0]}</small>`));
  };
  const chips = () => `<div class="themechips">${W.map(([fr], k) => `<button data-w="${k}" lang="fr">${esc(fr)}</button>`).join('')}</div><p class="small muted" id="mean" aria-live="polite">Tap a word to hear it and see what it means.</p>`;
  const drawTalk = () => {
    render(t.title, `${top()}<h2 class="zq">Your turn, no clock</h2>
      <label class="small muted">Question<select id="tq">${t.ask.map(([fr], k) => `<option value="${k}" ${ask[0] === fr ? 'selected' : ''}>${esc(fr)}</option>`).join('')}</select></label><p class="muted" id="qen">${esc(ask[1])}</p>
      <ol class="steps themeplan">${PLAN.map(([a, fr, e]) => `<li><b lang="fr">${esc(fr)}</b><span class="small muted">${esc(a)}. ${esc(e)}</span></li>`).join('')}</ol>
      ${chips()}${speedHtml()}<div id="rb"></div><p class="small muted">Two or three short sentences are fine the first time. Say them out loud, even without recording.</p>
      <button class="primary wide startbtn" id="nx">I said it</button>`, opt);
    const mic = () => { off?.(); off = recordBox($('#rb'), { kind: 'ask', prompt: ask[0], max: 270, onSaved: () => { dayRec(); bump('speaking'); save(); } }); }; mic();
    $('#tq').onchange = e => { ask = t.ask[+e.target.value]; $('#qen').textContent = ask[1]; mic(); };
    view().querySelectorAll('[data-w]').forEach(b => b.onclick = () => { const [fr] = W[+b.dataset.w]; $('#mean').innerHTML = `<b lang="fr">${esc(fr)}</b> = ${esc(en[fr])}`; say(fr); });
    $('#nx').onclick = next;
  };
  const drawUsed = () => {
    render(t.title, `${top()}<h2 class="zq">Which words did you use?</h2><p class="muted">Tap them. This is only for you, to see your talks grow.</p><div class="themechips">${W.map(([fr], k) => `<button data-u="${k}" lang="fr" aria-pressed="false">${esc(fr)}</button>`).join('')}</div><button class="primary wide startbtn" id="nx">Done</button>`, opt);
    view().querySelectorAll('[data-u]').forEach(b => b.onclick = () => { const k = +b.dataset.u; if (!used.delete(k)) used.add(k); b.setAttribute('aria-pressed', used.has(k)); $('#nx').textContent = used.size ? `Done, ${used.size} of 12` : 'Done'; }); $('#nx').onclick = next;
  };
  const finish = () => {
    const z = state.zero[key(t.id)] || { right: 0, of }, best = z.used || 0; state.zero[key(t.id)] = { ...z, date: today(), talk: today(), used: used.size }; dayRec(); bump('speaking', 2); save(); const n = nextTheme();
    render(t.title, `${fin({ stop: { kind: 'theme', id: t.id }, right: used.size || 1, of: used.size ? 12 : 1, title: `${used.size ? `You used ${used.size} of your 12 words` : (old?.talk ? 'One more talk on this theme is done' : 'Your first talk on this theme is done')}`, text: `${best && used.size > best ? `Last time it was ${best}. ` : ''}The words are in your word cards now. ${stage() < 2 ? 'Come back to this theme whenever you like.' : 'When it feels easy, do the same thing with the exam clock.'}` })}
      <div class="ends">${stage() < 2 ? '<a class="btn wide primary startbtn" href="#/today">Back to your path</a>' : `<a class="btn wide primary startbtn" href="#/timed/s/3/${t.id}">With the clock, 4:30</a><a class="btn wide" href="#/today">Back to your path</a>`}${n ? `<a class="btn wide" href="#/theme/${n.id}">Next theme: ${esc(n.title)}</a>` : ''}</div>`, opt);
  };
  // Someone who knows the words already may go straight to the talk.
  const drawBack = () => {
    render(t.title, `<div class="wpic">${stopPicture({ kind: 'theme', id: t.id }, { foot: true })}</div><section class="lead center"><h2>${esc(t.title)}</h2><p>You learned these 12 words. ${old.talk ? 'Talk about it again, or go through the words once more.' : 'Now use them in a talk.'}</p></section>
      <button class="primary wide startbtn" id="talk">Go to the talk</button><button class="wide" id="words" style="margin-top:9px">The words again</button>`, opt);
    $('#talk').onclick = () => { i = S.findIndex(s => s.t === 'model'); draw(); }; $('#words').onclick = () => { i = 0; draw(); };
  };
  const draw = () => { const s = S[i]; if (!s) return finish(); ({ words: drawWords, check: drawCheck, model: drawModel, talk: drawTalk, used: drawUsed })[s.t](s); onBack(i ? () => go(-1) : null); };
  if (old && part !== 'talk' && part !== 'words') drawBack(); else draw();
}
