// My texts (#/mytexts): every text the learner has saved, the newest on top. Nothing is ever taken out of state.writings (store.js), so this list only grows.
// A text opens where it stands: the whole text, the typical mistakes in it (repair.js), a button to copy it and the way back to its topic.
import { state } from './store.js';
import { C } from './content.js';
import { stop } from './speech.js';
import { $, esc, render, onLeave, copy, niceDay } from './ui.js';
import { pic, art, stopPic } from './social.js';
import { topicThumb } from './art.js';
import { typicalHtml } from './repair.js';
import { guides } from './write.js';
import { topicName } from './v2.js';

const KINDS = [['t1', 'Task 1'], ['t2', 'Task 2'], ['t3', 'Task 3'], ['first', 'First messages']], AT_ONCE = 40;
const topicOf = w => C.writing.tasks.flatMap(t => t.prompts).find(p => p.id === w.prompt), guideOf = w => guides().find(g => g.id === w.prompt), firstOf = w => C.v2['first-texts']?.texts.find(t => t.id === w.prompt);
export const nameOf = w => (w.prompt === 'mock' ? 'Mock test' : guideOf(w)?.title_en || (w.task === 'first' && firstOf(w)?.title) || (topicOf(w) ? topicName(topicOf(w)) : 'A text'));
const thumb = w => (guideOf(w) ? stopPic({ kind: 'write', id: w.prompt }) : w.task === 'first' ? stopPic({ kind: 'text', id: w.prompt }) : topicOf(w) ? pic(topicThumb(w.prompt)) : art('exam', 'sand'));
const again = w => (guideOf(w) ? `#/write/${w.prompt}` : w.task === 'first' && firstOf(w) ? `#/firsttext/${w.prompt}` : topicOf(w) ? `#/writing/${w.task}/${w.prompt}` : '');
const newest = () => state.writings.map((w, i) => [w, i]).sort((a, b) => (a[0].date < b[0].date ? 1 : a[0].date > b[0].date ? -1 : b[1] - a[1])).map(x => x[0]);
export const textsLine = () => (state.writings.length ? `${state.writings.length} saved` : 'Every text you save comes here');

export function screenMyTexts(kind) {
  onLeave(stop); const all = newest(), has = KINDS.filter(([k]) => all.some(w => w.task === k)), on = has.some(([k]) => k === kind) ? kind : '', L = on ? all.filter(w => w.task === on) : all, words = L.reduce((n, w) => n + (w.words || 0), 0); let shown = 0;
  if (!all.length) return render('My texts', `<section class="lead"><h2>No text yet</h2><p>Every text you save comes here, and all of them stay.</p></section><a class="btn primary wide startbtn" href="#/writing">Write a text</a>`, { back: '#/writing', tab: 'practice' });
  render('My texts', `<section class="lead"><h2>${L.length === 1 ? 'One text' : `${L.length} texts`}, ${words.toLocaleString('en-CA')} words in French</h2><p>All of them stay here. Read an old one again: you will see how far you have come.</p></section>
    ${has.length > 1 ? `<div class="tabs2"><button class="${on ? '' : 'on'}" data-k="">All</button>${has.map(([k, n]) => `<button class="${on === k ? 'on' : ''}" data-k="${k}">${n}</button>`).join('')}</div>` : ''}
    <div id="mine"></div><button class="wide" id="more" hidden></button>`, { back: '#/writing', tab: 'practice' });
  document.querySelectorAll('#view [data-k]').forEach(b => { if (b.closest('.tabs2')) b.onclick = () => { location.hash = '#/mytexts' + (b.dataset.k ? '/' + b.dataset.k : ''); }; });
  const box = $('#mine'), more = $('#more'); let month = '';
  const next = () => {
    for (const w of L.slice(shown, shown + AT_ONCE)) {
      const m = new Date(w.date + 'T12:00').toLocaleDateString('en-CA', { month: 'long', year: 'numeric' }); if (m !== month) { month = m; box.insertAdjacentHTML('beforeend', `<h3 class="mtmonth">${esc(m)}</h3>`); }
      const d = document.createElement('details'); d.className = 'mytext'; d.innerHTML = `<summary>${thumb(w)}<span class="grow">${esc(nameOf(w))}<span class="small muted sub">${esc(niceDay(w.date))}, ${w.words} words${w.lvl ? `, rough level ${esc(w.lvl)}` : ''}</span></span></summary>`;
      d.ontoggle = () => {
        if (!d.open || d.querySelector('.mtext')) return; const to = again(w);
        d.insertAdjacentHTML('beforeend', `<div><div class="mtext" lang="fr"></div>${typicalHtml(w.text || '')}<div class="row"><button class="grow" data-copy>Copy</button>${to ? `<a class="btn grow" href="${to}">Write it again</a>` : ''}</div></div>`);
        d.querySelector('.mtext').textContent = w.text; d.querySelector('[data-copy]').onclick = () => copy(w.text, 'Copied ✓');
      };
      box.append(d);
    }
    shown += AT_ONCE; const left = L.length - shown; more.hidden = left <= 0; more.textContent = `Show ${Math.min(left, AT_ONCE)} more`;
  };
  more.onclick = next; next();
}
