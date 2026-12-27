// Two steps that "Talk about yourself" (about.js) and "Give your opinion" (opinion.js) share: saying your own sentences without reading them,
// and the examiner who asks by ear while you answer out loud. Nobody marks this; the learner says what worked.
import { speak, stop } from './speech.js';
import { $, esc, render, onBack, tally } from './ui.js';
import { pronHtml, speedHtml } from './say.js';
import { recordBox } from './recbox.js';
import { host, examiner } from './host.js';
import { icon } from './icons.js';

export const sayIt = (fr, rate = .8) => { stop(); return speak(fr.replace(/…/g, '').replace(/\s+([?!:])/g, ' $1').trim(), { rate }); };
export const LISTEN = '<div class="row hearrow"><button class="primary" id="hear">🔊 Listen again</button><button id="slow">🐢 Slower</button></div>';

// rows = [{ fr, en, own }]. The English and the first words, then look. What was not there yet comes back once. back = the page before it. Returns the way in from the page after it: the last sentence again. done(how many were there, of how many)
export function withoutReading(rows, { bar = '', page, done, back }) {
  const S = rows.map(m => ({ m })), of = S.length, T = tally(); let k = 0;
  const one = (shown = false) => {
    const s = S[k]; if (!s) return done(T.sum().right, of); const { m } = s, W = m.fr.split(' '), start = W.slice(0, W.length > 6 ? 2 : 1).join(' ').replace(/,$/, ''), count = `<p class="small muted">${s.again ? 'Once more' : `${k + 1} of ${of}`}</p>`;
    render('Without reading', `${bar}${count}<h2 class="zq">Say it in French</h2><div class="zen">${esc(m.en)}</div><p class="hintstart" lang="fr">${esc(start)} …</p><div class="navrow"><button class="primary grow" id="show">Show me</button></div>`, page); onBack(k ? () => { stop(); k--; one(true); } : back);
    const show = () => {
      render('Without reading', `${bar}${count}<h2 class="zq">Did you say something like this?</h2><button class="mysay" id="hear"><span class="play" aria-hidden="true">${icon('sound')}</span><span><b lang="fr">${esc(m.fr)}</b>${pronHtml(m.fr, '', m.own)}<span class="mean">${esc(m.en)}</span></span></button>${speedHtml()}<div class="navrow"><button id="no">Not yet</button><button class="primary grow" id="yes">Yes, I said it</button></div>`, page);
      $('#hear').onclick = () => sayIt(m.fr); sayIt(m.fr); onBack(() => { stop(); one(); });
      $('#yes').onclick = () => { if (!s.again) T.first(s, true); stop(); k++; one(); }; $('#no').onclick = () => { if (!s.again && T.first(s, false)) S.push({ m, again: true }); stop(); k++; one(); };
    };
    if (shown) show(); else $('#show').onclick = show;
  };
  one(); return () => { stop(); k = S.length - 1; one(true); };
}

// q = [French, English]. text = what the examiner's bubble says. answer = { title, html, fr } for the line that opens (fr: it can be heard).
// Returns off(): switches the microphone off. The button #nx is wired by the caller.
export function examinerAsks(q, { bar = '', page, title = 'The examiner asks', head = '', text, answer, more = '', max = 120, button = 'I answered', prompt = q[0], back }) {
  render(title, `${bar}${host(`${head ? `<b class="small">${head}</b>` : ''}<p>${text}</p>`, { who: examiner(), tint: 'teal' })}${LISTEN}${speedHtml()}
    <details class="tip" id="q"><summary>Read the question</summary><p lang="fr" class="tapfr"><b>${esc(q[0])}</b></p><p class="small muted">${esc(q[1])}</p></details>
    <details class="tip"><summary>${answer.title}</summary>${answer.html}${answer.fr ? '<button class="small" id="ha">🔊 Hear it</button>' : ''}</details>
    ${more}<div id="rb"></div><div class="navrow"><button class="primary grow" id="nx">${button}</button></div>`, page); onBack(back);
  $('#hear').onclick = () => sayIt(q[0], .9); $('#slow').onclick = () => sayIt(q[0], .65); sayIt(q[0], .9); if ($('#ha')) $('#ha').onclick = () => sayIt(answer.fr);
  return recordBox($('#rb'), { kind: 'ask', prompt, max });
}
export const possible = (fr, en) => ({ title: 'A possible answer', fr, html: `<p lang="fr" class="tapfr"><b>${esc(fr)}</b></p>${pronHtml(fr)}<p class="small muted">${esc(en)}</p>` });
export const mineHtml = rows => rows.map(m => `<p lang="fr" class="tapfr" style="margin:0 0 6px">${esc(m.fr)}</p>`).join('');
