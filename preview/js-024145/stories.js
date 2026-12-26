// A story in chapters (data/v2/stories.json): read and listen for pleasure, two easy questions, on to the next chapter.
// Progress is kept in state.zero under the chapter's id (s01 ...), like the everyday lessons, so it syncs.
import { state, save, today, dayRec, bump, keepBest } from './store.js';
import { C } from './content.js';
import { stop, preloadLines } from './speech.js';
import { $, esc, render, onLeave, shuffle, SKIP, onSkip, onBack } from './ui.js';
import { speedHtml } from './say.js';
import { ding, hush } from './ding.js';
import { playAll, playOne, marker, middleDone, middleLessons } from './middle.js';

import { stopPic, mark, fin } from './social.js';
import { stopPicture } from './art.js';
export const chapters = () => C.v2.stories?.chapters || [];
export const chaptersDone = () => chapters().filter(c => state.zero[c.id]).length;
export const nextChapter = () => chapters().find(c => !state.zero[c.id]) || null;
export const chapterToday = () => chapters().some(c => state.zero[c.id]?.date === today());
// In the daily plan a chapter comes after every two everyday lessons. In the Library all chapters are open.
export const chapterDue = () => { const c = nextChapter(); return c && (chaptersDone() < Math.floor(middleDone() / 2) || middleDone() === middleLessons().length) ? c : null; };

const prose = (c, en) => `<div class="mtext story" lang="fr">${c.lines.map(([, fr], k) => `${c.talk[k] ? '<br>' : k && c.talk[k - 1] ? '<br>' : ''}<span role="button" tabindex="0" data-l="${k}">${c.talk[k] ? '— ' : ''}${esc(fr)}</span>${en ? `<i lang="en">${esc(c.en[k])}</i>` : ''}`).join(' ')}</div>`;

export function screenStories(id) {
  const L = chapters(), c = L.find(x => x.id === id), S = C.v2.stories;
  if (!c) {
    const nx = nextChapter();
    render('Stories', `<div class="unitcover">${stopPicture({ kind: 'story', id: (nx || L[0]).id }, { foot: true })}</div><section class="lead"><h2 lang="fr">${esc(S?.title || '')}</h2><p>${esc(S?.title_en || '')}. A story in ${L.length} short chapters, about a newcomer in Montréal. The French gets a little harder as you go.</p>
      ${nx ? `<a class="btn primary wide startbtn" href="#/story/${nx.id}">${nx === L[0] ? 'Start the story' : 'Next chapter'}</a>` : ''}</section>
      <section class="line-map u2"><ol>${L.map((x, k) => `<li class="${state.zero[x.id] ? 'ok' : x === nx ? 'nx' : ''}"><a href="#/story/${x.id}">${stopPic({ kind: 'story', id: x.id }, mark(state.zero[x.id]))}<span class="grow"><b lang="fr">${k + 1}. ${esc(x.title)}</b><span class="small muted sub">${esc(x.title_en)}</span></span></a></li>`).join('')}</ol></section>
      <p class="small muted">Written for this app. No French teacher has checked it yet.</p>`, { back: '#/practice', tab: 'practice' });
    return;
  }
  const no = L.indexOf(c) + 1, opt = { back: '#/story', tab: 'practice' }, name = `Chapter ${no}`; let en = false, hide = false;
  onLeave(() => { hush(); stop(); }); preloadLines(c);
  const read = () => {
    render(name, `<div class="wpic low">${stopPicture({ kind: 'story', id: c.id }, { foot: true })}</div><h2 class="zq" lang="fr">${esc(c.title)}</h2><p class="muted">${hide ? 'Just listen. The words come back when you want them.' : 'Read, listen, or both. Tap a sentence to hear it slowly.'}</p>
      ${c.words.length && !hide ? `<p class="small storywords">${c.words.map(([f, e]) => `<span><b lang="fr">${esc(f)}</b> ${esc(e)}</span>`).join('')}</p>` : ''}${speedHtml({ stick: true })}${hide ? '<div class="center bigicon">🎧</div>' : prose(c, en)}
      <div class="row"><button id="play">🔊 Listen to it all</button><button id="en">${en ? 'Hide' : 'Show'} English</button><button id="hd">${hide ? 'Show the text' : 'Hide the text'}</button></div>
      <button class="primary wide startbtn" id="nx">Next</button>`, opt);
    const mark = marker(); $('#play').onclick = () => { stop(); playAll(c, mark); };
    $('#en').onclick = () => { stop(); en = !en; hide = false; read(); }; $('#hd').onclick = () => { stop(); hide = !hide; read(); }; $('#nx').onclick = () => { stop(); ask(0); };
    document.querySelectorAll('#view [data-l]').forEach(b => { b.onclick = () => { stop(); playOne(c, +b.dataset.l, mark); }; b.onkeydown = e => { if (e.key === 'Enter') b.click(); }; });
  };
  const ans = [], count = v => ans.filter(x => x === v).length;      // the first answer to each question counts, null: passed
  const ask = k => {
    const q = c.quiz[k]; if (!q) return end(); const ch = shuffle(q.ch);
    render(name, `<p class="small muted">Question ${k + 1} of ${c.quiz.length}</p><h2 class="zq">${esc(q.q)}</h2><div class="choices">${ch.map((x, j) => `<button class="choice" data-c="${j}">${esc(x)}</button>`).join('')}</div><button class="wide btn2" id="bk">Read it again</button>${SKIP}`, opt); onSkip(() => { ans[k] ??= null; ask(k + 1); }); onBack(() => (k ? ask(k - 1) : read()));
    $('#bk').onclick = read;
    document.querySelectorAll('#view [data-c]').forEach(b => b.onclick = () => {
      const ok = ch[+b.dataset.c] === q.ch[0]; ans[k] ??= ok; ding(ok); document.querySelectorAll('#view [data-c]').forEach((x, j) => { x.disabled = true; if (ch[j] === q.ch[0]) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
      $('.pass').remove(); $('#bk').outerHTML = `<button class="primary wide startbtn" id="nx">${ok ? 'Correct, next' : 'Next'}</button>`; $('#nx').onclick = () => ask(k + 1);
    });
  };
  const end = () => {
    const right = count(true), skipped = count(null);
    hush(); state.zero[c.id] = { date: today(), ...keepBest(state.zero[c.id], right, c.quiz.length, skipped) }; dayRec(); bump('story'); save(); const n = L[no];
    render(name, `${fin({ stop: { kind: 'story', id: c.id }, right, of: c.quiz.length, skipped, title: n ? `Chapter ${no} of ${L.length} done` : 'You read a whole story in French', text: `${right} of ${c.quiz.length} questions right.` })}
      <div class="ends"><a class="btn wide primary startbtn" href="#/today">Back to your path</a>${n ? `<a class="btn wide" href="#/story/${n.id}">Next chapter: <span lang="fr">${esc(n.title)}</span></a>` : ''}</div>`, opt);
  };
  read();
}
