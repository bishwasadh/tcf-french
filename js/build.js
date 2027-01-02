// Sentence building: small pieces you can say (c'est + facile = c'est facile), then swap one piece at a time.
import { loopBtn } from './loop.js';
import { finishHtml } from './road.js';
import { ding, hush } from './ding.js';
import { state, save, today, dayRec, bump, keepBest } from './store.js';
import { C } from './content.js';
import { speak, stop } from './speech.js';
import { $, esc, render, onLeave, shuffle, SKIP, onSkip, onBack } from './ui.js';
import { pronHtml, speedHtml, barSpeed } from './say.js';
import { nextBlock, put } from './learn.js';
import { stopPic, mark, fin } from './social.js';
import { layWords } from './motion.js';
import { stopPicture } from './art.js';

const view = () => $('#view'); const opt = { back: '#/build', tab: 'practice' };
const rate = () => Math.min(state.settings.rate, .85);
const sides = f => f[0].split('{}').map(s => s.trim());
const sameEnd = s => s.replace(/\s*[.?!]$/, '').trim();
// "It's {}." → the English of the fixed part on its own
const open = t => t.replace('{}', '…').replace('….', '…');      // the end of a sentence with a hole has no full stop: "Je suis …"
const frameEn = f => f[1].replace(/\s*[.?!]$/, '').replace('{}', '…');

export function screenBuild(id) {
  const all = C.v2.blocks?.blocks || []; const b = all.find(x => x.id === id);
  if (!b) {
    const nx = nextBlock() || all.find(x => !state.build[x.id]);
    render('Build sentences', `<section class="lead"><h2>Small pieces, real sentences</h2><p>You learn one short piece, like <b lang="fr">c'est</b> (it is). Then you put a word after it: <b lang="fr">c'est facile</b>, it's easy.</p>${nx ? `<a class="btn primary wide startbtn" href="#/build/${nx.id}">Start: ${esc(nx.title)}</a>` : ''}</section>
      <ul class="rows">${all.map(x => { const d = state.build[x.id];
        return `<li><a class="zrow" href="#/build/${x.id}">${stopPic({ kind: 'build', id: x.id }, mark(d))}<span class="grow">${esc(x.title)}<span class="small muted sub"><span lang="fr">${esc(put(x.f[0][0], x.p[0][0]))}</span></span></span></a></li>`; }).join('')}</ul>`, { back: '#/practice', tab: 'practice' });
    return;
  }
  const S = [{ t: 'why' }];
  // 1) see one piece change  2) build it yourself
  b.f.forEach((f, k) => {
    S.push({ t: 'see', f, p: b.p[k % b.p.length] }, { t: 'see', f, p: b.p[(k + 1) % b.p.length] });
    const older = b.f.slice(0, k + 1);
    shuffle(b.p).slice(0, 2).forEach(p => S.push({ t: 'do', f, p, frames: older.length > 1 ? older : b.f.slice(0, 2) }));
  });
  shuffle(b.f.flatMap(f => b.p.map(p => ({ t: 'do', f, p, frames: b.f })))).slice(0, 4).forEach(x => S.push(x));
  const of = S.filter(s => s.t === 'do').length; let i = 0, right = 0, skipped = 0;
  onLeave(stop);
  const top = () => `<div class="zbar" role="progressbar" aria-label="Progress" aria-valuenow="${i + 1}" aria-valuemax="${S.length}"><i style="width:${Math.round((i + 1) / S.length * 100)}%"></i></div>`;
  const next = () => { hush(); stop(); i++; draw(); }, back = () => (i ? () => { hush(); stop(); i--; draw(); } : null);
  const draw = () => {
    const s = S[i];
    if (!s) {
      state.build[b.id] = { date: today(), ...keepBest(state.build[b.id], right, of, skipped) }; dayRec(); bump('build'); save();
      render(b.title, `${fin({ stop: { kind: 'build', id: b.id }, right, of, skipped, title: `You can now say ${b.f.length * b.p.length} sentences`, text: esc(b.title), n: [[right, `of ${of} right the first time`], [b.f.length, 'sentence starts'], [b.p.length, 'words to put in']] })}
        <ul class="rows">${b.f.map(f => `<li class="zrow"><span class="grow"><b lang="fr">${esc(open(f[0]))}</b><span class="small muted sub">${esc(open(f[1]))}</span></span></li>`).join('')}</ul>
        ${finishHtml()}`, opt); return;
    }
    if (s.t === 'why') { render(b.title, `<div class="wpic">${stopPicture({ kind: 'build', id: b.id }, { foot: true })}</div><section class="lead"><h2>${esc(b.title)}</h2><p>${esc(b.why)}</p></section><button class="primary wide startbtn" id="nx">Start</button>`, opt); $('#nx').onclick = next; return; }
    const full = put(s.f[0], s.p[0]), en = put(s.f[1], s.p[1]);
    if (s.t === 'see') {
      const [a, z] = sides(s.f); const z2 = sameEnd(z);
      render(b.title, `${top()}<section class="learncard"><div class="pieces"><button class="piece fixpiece"><b lang="fr">${esc(a)}${z2 ? ` … ${esc(z2)}` : ''}</b><span>${esc(frameEn(s.f))}</span></button><i>+</i><button class="piece"><b lang="fr">${esc(s.p[0])}</b><span>${esc(s.p[1])}</span></button></div>
        <div class="zword" lang="fr">${esc(full)}</div><div class="zen">${esc(en)}</div>${pronHtml(full)}
        <div class="row hearrow"><button class="primary" id="hear">🔊 Listen</button><button id="slow">🐢 Slower</button>${loopBtn()}</div>${speedHtml()}</section>
        <button class="primary wide startbtn" id="nx">Next</button>`, opt);
      view().querySelectorAll('.piece')[1].onclick = () => speak(s.p[0], { rate: .7 }); view().querySelectorAll('.piece')[0].onclick = () => speak(full, { rate: .6 });
      $('#hear').onclick = () => speak(full, { rate: rate() }); $('#slow').onclick = () => speak(full, { rate: .6 }); $('#nx').onclick = next; onBack(back()); speak(full, { rate: rate() }); return;
    }
    // do: tap the pieces in order
    const cut = f => { const [a, z] = sides(f); return [a, sameEnd(z)].filter(Boolean); };
    const want = [cut(s.f)[0], s.p[0], ...(cut(s.f)[1] ? [cut(s.f)[1]] : [])];
    const tiles = shuffle([...new Set([...want, ...shuffle(s.frames.filter(f => f !== s.f)).slice(0, 2).flatMap(cut), ...shuffle(b.p.filter(p => p !== s.p)).slice(0, 2).map(p => p[0])])]);
    const got = [];
    render(b.title, `${top()}<h2 class="zq">Put it together in French</h2><div class="zen askline">${esc(en)}</div><div class="answerline" id="al" lang="fr"></div>
      <div class="tiles" lang="fr">${tiles.map((t, k) => `<button data-t="${k}">${esc(t)}</button>`).join('')}</div><div class="navrow"><button id="cl">Clear</button>${SKIP}<button class="primary grow" id="ck" disabled>Check</button></div>`, opt); onSkip(() => { if (!s.again && !s.met && !s.gone) { skipped++; s.gone = true; } next(); }); onBack(back());
    const upd = b => { layWords($('#al'), got.map(k => tiles[k]), b); view().querySelectorAll('[data-t]').forEach(x => { x.disabled = got.includes(+x.dataset.t); }); $('#ck').disabled = got.length < 2; };
    view().querySelectorAll('[data-t]').forEach(x => x.onclick = () => { got.push(+x.dataset.t); upd(x); });
    $('#cl').onclick = () => { got.length = 0; upd(); };
    $('#ck').onclick = () => {
      const ok = got.map(k => tiles[k]).join('|') === want.join('|'); if (s.gone) { skipped--; s.gone = false; } if (ok && !s.again && !s.met) right++;
      if (!ok && !s.met) S.splice(Math.min(S.length, i + 3), 0, { ...s, again: true, met: false }); s.met = true;
      view().querySelectorAll('.tiles button,.navrow button').forEach(x => { x.disabled = true; });
      const bar = document.createElement('div'); bar.className = 'fbar ' + (ok ? 'good' : 'badf'); bar.setAttribute('role', 'status');
      bar.innerHTML = `<div class="in"><div class="msg">${ok ? 'Correct' : 'Almost. It is:'}</div><div class="fbit"><b lang="fr">${esc(full)}</b> = ${esc(en)}${pronHtml(full)}</div>${barSpeed()}<div class="row"><button class="primary" id="next">${ok ? 'Next' : 'Got it, next'}</button></div></div>`;
      document.body.appendChild(bar); document.body.classList.add('hasbar'); $('#next').onclick = next; $('#next').focus({ preventScroll: true }); ding(ok, () => speak(full, { rate: rate() }));
    };
  };
  draw();
}
