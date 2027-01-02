// Words you almost know (data/v2/almost.json, source tools/almost-src.txt): English and French share thousands of words. Ten small lessons, each one stop of the beginner course (after):
// how the ending changes, eight words to hear (only words both voices say), then nine or ten questions: the word heard first, a new word read in a sentence, and which spelling is the French one.
// The new words are never in the list, so the learner finds out that the rule works. Progress is kept in state.zero under kn01 to kn10, like the lessons, so it syncs.
import { state, save, today, dayRec, bump, keepBest } from './store.js';
import { C } from './content.js';
import { speak, stop } from './speech.js';
import { $, esc, render, onLeave, shuffle, answerBar, SKIP, onSkip, onBack, tally } from './ui.js';
import { pronHtml, noseHint, speedHtml } from './say.js';
import { stage } from './path.js';
import { finishHtml } from './road.js';
import { stopPic, mark as tick, fin } from './social.js';
import { carry } from './halfway.js';
import { stopPicture } from './art.js';
import { ding, hush } from './ding.js';

const view = () => $('#view');
export const almosts = () => C.v2.almost?.lessons || [];
const done = () => almosts().filter(l => state.zero[l.id]).length, nextOne = () => almosts().find(l => !state.zero[l.id]) || null;
// For the plan of the day after the course: one a day, as long as there are new ones.
export const nextAlmost = () => (almosts().some(l => state.zero[l.id]?.date === today()) ? null : nextOne());
// The line on the pages about reading and about new words.
export const almostRow = () => (almosts().length ? `<ul class="rows"><li data-k="reading"><a class="zrow" href="#/almost">${stopPic({ kind: 'almost', id: 'kn01' }, '')}<span class="grow">Words you almost know<span class="small muted sub">${done() ? `${done()} of ${almosts().length} lessons done` : 'Thousands of French words look like English. See how'}</span></span></a></li></ul>` : '');

function screenList() {
  const L = almosts(), n = nextOne(), some = done();
  render('Words you almost know', `<div class="unitcover">${stopPicture({ kind: 'almost', id: (n || L[0]).id }, { foot: true })}</div><section class="lead"><h2>${some ? `${some} of ${L.length} done` : 'English gives you thousands of words'}</h2><p>French and English share them, with a small change at the end. Learn ten of these changes, and you can read words you never met.</p></section>
    ${n ? `<a class="btn primary wide startbtn" href="#/almost/${n.id}">${some ? 'Next' : 'Start'}: ${esc(n.title)}</a>` : ''}
    <section class="group ladlist"><ul class="rows list">${L.map(l => { const d = state.zero[l.id]; return `<li data-k="reading"><a class="zrow" href="#/almost/${l.id}">${stopPic({ kind: 'almost', id: l.id }, tick(d))}<span class="grow">${esc(l.title)}<span class="small muted sub">${d ? `${d.right} of ${d.of} right` : `${esc(l.en)}: <span lang="fr">${esc(l.fr)}</span>`}</span></span></a></li>`; }).join('')}</ul></section>
    <p class="small muted">Written for this app. No French teacher has checked it yet.</p>`, { back: '#/reads', tab: 'practice' });
}

export function screenAlmost(id) {
  const l = almosts().find(x => x.id === id); if (!l) return screenList();
  const opt = { back: stage() === 0 ? '#/today' : '#/almost', tab: stage() === 0 ? 'today' : 'practice' }, H = l.ask.filter(q => q.k === 'h'), rest = l.ask.filter(q => q.k !== 'h');
  const S = [{ rows: l.words.slice(0, 4) }, { rows: l.words.slice(4), more: true }, ...H.map(q => ({ q })), ...rest.map(q => ({ q }))], of = l.ask.length; let i = 0; const miss = [], T = tally();
  onLeave(() => { hush(); stop(); });
  const top = () => `<div class="zbar" role="progressbar" aria-label="Progress" aria-valuenow="${i + 1}" aria-valuemax="${S.length}"><i style="width:${Math.round((i + 1) / S.length * 100)}%"></i></div>`;
  const next = () => { hush(); stop(); i++; draw(); }, say = (fr, rate = .85) => speak(fr, { rate });
  const drawRows = ({ rows, more }) => {
    const ne = state.settings.mean !== 'en';
    render(l.title, `${top()}${more ? '<h2 class="zq">Four more</h2>' : `<div class="wpic low">${stopPicture({ kind: 'almost', id: l.id }, { foot: true })}</div><section class="lead"><h2>${esc(l.title)}</h2><p>${esc(l.tip)}</p></section>`}
      <p class="muted">Tap a word to hear it. Say it, too.</p>${noseHint(rows.map(w => [w[0]]))}${speedHtml()}
      <div class="crows grows">${rows.map(([fr, en, np], j) => `<button class="crow one" data-r="${j}"><span><b lang="fr">${esc(fr)}</b>${pronHtml(fr)}</span><span>${esc(en)}${ne ? `<span class="nemean" lang="ne">${esc(np)}</span>` : ''}</span></button>`).join('')}</div>
      <button class="primary wide startbtn" id="nx">${more ? 'Next: a few questions' : 'Next'}</button>`, opt);
    view().querySelectorAll('[data-r]').forEach(b => b.onclick = async () => { stop(); view().querySelectorAll('[data-r]').forEach(x => x.classList.toggle('on', x === b)); await say(rows[+b.dataset.r][0]); b.classList.remove('on'); });
    $('#nx').onclick = next;
  };
  const ASK = { h: () => 'What do you hear?', n: q => `What is “${/\[(.+)\]/.exec(q.q)[1]}”?`, w: q => `Which one is French for “${q.q}”?` };
  const drawAsk = ({ q }) => {
    const at = shuffle([0, 1, 2]), plain = q.q.replace(/[[\]]/g, ''); let over = false;
    const shown = q.k === 'n' ? `<div class="text" lang="fr">${esc(q.q).replace(/\[(.+)\]/, '<mark class="ev">$1</mark>')}</div>` : q.k === 'h' ? `<div class="row hearrow"><button class="primary" id="hear">🔊 Listen</button><button id="slow">🐢 Slower</button></div>${speedHtml({ replay: '#hear' })}` : '';
    render(l.title, `${top()}<h2 class="zq">${esc(ASK[q.k](q))}</h2>${shown}<div class="choices">${at.map((x, k) => `<button class="choice" data-c="${k}"${q.k === 'w' ? ' lang="fr"' : ''}>${esc(q.ch[x])}</button>`).join('')}</div>${SKIP}`, opt); onSkip(() => { T.pass(q); next(); });
    if (q.k === 'h') { $('#hear').onclick = () => { stop(); say(q.q); }; $('#slow').onclick = () => { stop(); say(q.q, .55); }; const me = i; setTimeout(() => { if (!over && i === me && $('#hear')) say(q.q); }, 350); }
    view().querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
      if (over) return; over = true; stop(); const ok = at[+b.dataset.c] === 0; if (T.first(q, ok)) { if (!ok) miss.push(q); bump('reading'); save(); } ding(ok);
      view().querySelectorAll('[data-c]').forEach((x, k) => { x.disabled = true; if (at[k] === 0) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
      const fr = q.k === 'w' ? q.ch[0] : plain;
      answerBar(ok, ok ? 'Correct' : 'Not quite', `<b lang="fr">${esc(fr)}</b>${pronHtml(fr)}<span class="sub">${esc(q.why)}</span>`, next);
    });
  };
  const finish = () => {
    const { right, skipped } = T.sum(), old = state.zero[l.id]; state.zero[l.id] = { date: today(), ...keepBest(old, right, of, skipped), n: (old?.n || 0) + 1 }; dayRec(); save(); const n = nextOne();
    render(l.title, `${fin({ stop: { kind: 'almost', id: l.id }, right, of, skipped, title: `${right} of ${of} right`, text: 'You read words today that nobody taught you. Look for this ending in every text.' })}
      ${stage() === 0 ? finishHtml() : `<div class="ends"><a class="btn wide primary startbtn" href="#/today">Back to your path</a>${n ? `<a class="btn wide" href="#/almost/${n.id}">One more: ${esc(n.title)}</a>` : ''}</div>`}<button class="wide" id="again" style="margin-top:8px">Do it again</button>
      ${miss.length ? `<section class="group"><h3>Look at these again</h3><ul class="rows long">${miss.map(q => `<li class="xfm"><b lang="fr">${esc(q.k === 'w' ? q.ch[0] : q.q.replace(/[[\]]/g, ''))}</b><span class="small muted">${esc(q.why)}</span></li>`).join('')}</ul></section>` : ''}`, opt);
    $('#again').onclick = () => screenAlmost(l.id);
  };
  const Q = S.filter(s => s.q).map(s => s.q), box = carry('al-' + l.id, S.length, l.title, stopPicture({ kind: 'almost', id: l.id }, { foot: true }), opt, { draw: () => draw(), again: () => screenAlmost(l.id),
    get: () => ({ T: T.dump(Q), miss: miss.map(q => Q.indexOf(q)) }), set: p => { i = p.i; T.load(Q, p.T || ''); miss.push(...(p.miss || []).map(k => Q[k]).filter(Boolean)); } });
  const draw = () => { const s = S[i]; if (!s) { box.end(); return finish(); } box.keep(i); (s.q ? drawAsk : drawRows)(s); onBack(i ? () => { hush(); stop(); i--; draw(); } : null); };
  box.start();
}
