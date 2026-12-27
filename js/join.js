// Better sentences (#/join). Source tools/join-src.txt, data data/v2/join.json.
// Part 1, jn01 to jn20: two short sentences become one, each lesson with one linking word. Part 2, sy01 to sy10: the same idea in other words, because the
// exam's writing task 3 may not copy its documents. A lesson = one example with the reason, then five short questions. All of it is read and written, nothing has to be heard.
// Progress is kept in state.zero under the id of the lesson, so it syncs.
import { state, save, today, dayRec, bump, keepBest } from './store.js';
import { C } from './content.js';
import { speak, stop } from './speech.js';
import { $, esc, render, onLeave, shuffle, toast, answerBar, wc, SKIP, onSkip, onBack, tally } from './ui.js';
import { pronHtml, speedHtml } from './say.js';
import { stopPic, mark, fin, art } from './social.js';
import { stopPicture } from './art.js';
import { icon } from './icons.js';
import { layWords } from './motion.js';
import { linksIn } from './marking.js';
import { bare } from './repair.js';
import { ding, hush } from './ding.js';

const view = () => $('#view');
const parts = () => C.v2.join?.parts || [];
export const joins = () => parts().flatMap(p => p.items);
export const joinsDone = () => joins().filter(x => state.zero[x.id]).length;
export const joinToday = () => Object.entries(state.zero).some(([k, z]) => /^(jn|sy)\d\d$|^jnmix$/.test(k) && z.date === today());
// Two joining lessons, then one that says the same in other words: both are needed for one text.
export const nextJoin = () => { const [a, b] = parts().map(p => p.items.filter(x => !state.zero[x.id])); if (!a) return null; const did = joinsDone(); return (did % 3 === 2 && b?.[0]) || a[0] || b?.[0] || null; };
export const joinRow = () => (joins().length ? `<ul class="rows"><li data-k="writing"><a class="zrow" href="#/join">${art('blocks', 'blue')}<span class="grow">Better sentences<span class="small muted sub">${joinsDone() ? `${joinsDone()} of ${joins().length} done` : 'Join two short ones, or say one another way'}</span></span></a></li></ul>` : '');
// Under a text you just wrote: only short sentences and hardly a linking word? Then a way to the lessons.
export function joinTip(text) {
  const S = text.split(/[.!?\n]+/).filter(s => wc(s) > 1), n = wc(text), each = Math.round(n / (S.length || 1)), L = linksIn(text); if (n < 40 || S.length < 5 || each > 9 || L.length > 2 || !joins().length) return '';
  return `<section class="exrules"><b>Join two of your sentences</b><p class="small">Your sentences have ${each} words on average, and ${L.length ? `the only linking ${L.length === 1 ? 'word is' : 'words are'} <span lang="fr">${L.map(esc).join(', ')}</span>` : 'there is no linking word'}. Joined ideas bring points in all three tasks.</p><a class="fb-more" href="#/join${nextJoin() ? '/' + nextJoin().id : ''}">Practise joining</a></section>`;
}

const plain = t => t.replace(/\*/g, ''), bold = t => esc(t).replace(/\*(.+?)\*/g, '<b>$1</b>'), same = x => x.id.startsWith('sy');
const row = x => { const d = state.zero[x.id]; return `<li data-k="writing"><a class="zrow" href="#/join/${x.id}">${stopPic({ kind: 'join', id: x.id }, mark(d))}<span class="grow">${esc(x.title)}<span class="small muted sub">${d ? `${d.right} of ${d.of} right` : `<span lang="fr">${esc(plain(x.one))}</span>`}</span></span></a></li>`; };

function screenList() {
  const n = nextJoin(), some = joinsDone();
  render('Better sentences', `<section class="lead"><h2>${some ? `${some} of ${joins().length} done` : 'Short sentences, joined well'}</h2><p>The examiners look at how you link your ideas, and task 3 wants the documents in your own words. Each lesson takes five minutes.</p></section>
    <a class="btn primary wide startbtn" href="#/join/${n ? n.id : 'mix'}">${n ? `${some ? 'Next' : 'Start'}: ${esc(n.title)}` : 'Mixed round: ten questions'}</a>
    ${n ? '<a class="btn wide" href="#/join/mix" style="margin-top:10px">Mixed round: ten questions</a>' : ''}
    ${parts().map(p => `<section class="group"><h3>${esc(p.title)}</h3>${p.id === 'same' ? '<p class="small muted">In task 3 you may not copy the two documents. These are ten ways to say the same thing in other words.</p>' : ''}<ul class="rows list">${p.items.map(row).join('')}</ul></section>`).join('')}
    <p class="small muted">The sentences are written for this app. No French teacher has read them yet.</p>`, { back: '#/writing', tab: 'tests' });
}

// ---- The questions ----
const TOOL = { "s'": 'si', "même s'": 'même si', "parce qu'": 'parce que', "qu'": 'que', "alors qu'": 'alors que', "pendant qu'": 'pendant que', "avant d'": 'avant de', "à cause du": 'à cause de' };
const link = q => (q.one.match(/\*(.+?)\*/g) || []).map(m => m.slice(1, -1).toLowerCase()).map(m => TOOL[m] || m);
const loose = s => bare(s).replace(/[.?!;:]/g, ' ').replace(/\s+/g, ' ').trim(), wordsIn = s => loose(s).split(/[\s']/).filter(Boolean);
// Is what was typed the joined sentence? "near" = nearly every word is there and the linking word too: that counts, with a look at the difference.
export function judge(typed, q) {
  const t = loose(typed), all = [plain(q.one), ...(q.also || [])]; if (all.some(a => loose(a) === t)) return { ok: true, near: false };
  const W = wordsIn(typed), cuts = s => (s.match(/['’]/g) || []).length, hit = all.some(a => { const A = wordsIn(a), both = A.filter(w => W.includes(w)).length; return both / Math.max(A.length, W.length) >= .84 && cuts(typed) >= cuts(a); });      // "je aime" for "j'aime" is a mistake, not a small difference
  return { ok: hit && link(q).every(l => bare(typed).includes(bare(l).replace(/e$/, ''))), near: hit };
}

// before: the page that the questions start from. marks and miss live there, so that going back to it and on again changes no answer.
function run(title, Q, opt, end, before, marks = tally(), miss = []) {
  let i = 0;
  onLeave(() => { hush(); stop(); });
  const next = () => { hush(); stop(); i++; draw(); };
  const draw = () => {
    if (i >= Q.length) { const s = marks.sum(); return end(s.right, miss, s.skipped); } const { x, q } = Q[i]; let done = false;
    const two = `<div class="twos" lang="fr">${q.two.map(t => `<span>${esc(t)}</span>`).join('')}</div>`, en = `<p class="muted">${esc(q.en)}</p>`;
    const ch = q.t === 'gap' ? shuffle([q.one.match(/\*(.+?)\*/)[1], ...q.no]) : q.t === 'pick' || q.t === 'same' ? shuffle([plain(q.one), ...q.no]) : null, T = q.p && shuffle(q.p), got = [];
    render(title, `<div class="zbar" role="progressbar" aria-label="Question ${i + 1} of ${Q.length}" aria-valuenow="${i + 1}" aria-valuemax="${Q.length}"><i style="width:${Math.round((i + .3) / Q.length * 100)}%"></i></div>
      <p class="small muted">${{ gap: 'Which words join them?', pick: 'Join them. Which one is right?', same: 'Which one says the same?', order: same(x) ? 'Say it another way. Tap the pieces in order.' : 'Join them. Tap the pieces in order.', write: `Join them in one sentence. Use <b lang="fr">${link(q).map(esc).join(' … ')}</b>.` }[q.t]}</p>${two}
      ${q.t === 'gap' ? `<h2 class="zq gapq" lang="fr">${esc(q.one).replace(/\*.+?\*/, '<span class="blank">&nbsp;</span>')}</h2>` : ''}${en}
      ${ch ? `<div class="choices">${ch.map((c, k) => `<button class="choice" data-c="${k}" lang="fr"><span>${esc(c)}</span></button>`).join('')}</div>${SKIP}`
        : T ? `<div class="answerline" id="al" lang="fr"></div><div class="tiles" lang="fr">${T.map((w, k) => `<button data-t="${k}">${esc(w)}</button>`).join('')}</div><div class="navrow"><button id="cl">Clear</button>${SKIP}<button class="primary grow" id="ck" disabled>Check</button></div>`
          : `<textarea id="ans" enterkeyhint="go" lang="fr" rows="2" autocomplete="off" autocapitalize="sentences" autocorrect="off" spellcheck="false" aria-label="Your sentence"></textarea><div class="accents">${[...'éèêàçôîùœ'].map(c => `<button data-ac="${c}">${c}</button>`).join('')}</div><button class="primary wide" id="check" style="margin-top:10px">Check</button>${SKIP}`}`, opt); onSkip(() => { marks.pass(Q[i]); next(); }); onBack(i ? () => { hush(); stop(); i--; draw(); } : before);
    const answer = (ok, note = '') => {
      done = true; if (marks.first(Q[i], ok)) { if (!ok) miss.push(x); bump('drills'); save(); } ding(ok);
      answerBar(ok, ok ? 'Right' : 'Not quite', `<span class="fixed" lang="fr">${bold(q.one)}</span>${note ? `<span class="sub">${note}</span>` : ''}${ok ? '' : `<span class="sub">${esc(x.why)}</span>`}`, next);
    };
    if (ch) view().querySelectorAll('[data-c]').forEach(b => b.onclick = () => { if (done) return; const k = +b.dataset.c, r = ch.findIndex(c => c === (q.t === 'gap' ? q.one.match(/\*(.+?)\*/)[1] : plain(q.one))); if (q.t === 'gap') view().querySelector('.blank').outerHTML = `<span class="blank full">${esc(ch[r])}</span>`; view().querySelectorAll('[data-c]').forEach((y, j) => { y.disabled = true; if (j === r) y.classList.add('right'); else if (j === k) y.classList.add('wrong'); }); answer(k === r); });
    else if (T) {
      const upd = b => { layWords($('#al'), got.map(k => T[k]), b); view().querySelectorAll('[data-t]').forEach(y => { y.disabled = got.includes(+y.dataset.t); }); $('#ck').disabled = got.length < T.length; };
      view().querySelectorAll('[data-t]').forEach(b => b.onclick = () => { got.push(+b.dataset.t); upd(b); }); $('#cl').onclick = () => { got.length = 0; upd(); };
      $('#ck').onclick = () => { if (done) return; view().querySelectorAll('.tiles button,.navrow button').forEach(b => { b.disabled = true; }); answer(got.map(k => T[k]).join('|') === q.p.join('|')); };
    } else {
      const f = $('#ans'), go = () => { if (done) return; if (!f.value.trim()) return toast('Write your sentence first.'); const r = judge(f.value, q); f.disabled = true; $('#check').hidden = true; answer(r.ok, `${r.near ? 'Nearly the same as yours. Compare them word by word.' : ''}${q.also ? `${r.near ? ' ' : ''}Also right: <span lang="fr">${q.also.map(esc).join(' ')}</span>` : ''}`); };
      $('#check').onclick = go; f.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); go(); } }; f.focus({ preventScroll: true });
      view().querySelectorAll('[data-ac]').forEach(b => { b.onpointerdown = e => e.preventDefault(); b.onclick = () => { f.setRangeText(b.dataset.ac, f.selectionStart, f.selectionEnd, 'end'); f.focus(); }; });
    }
  };
  draw();
}

const keep = (id, right, of, skipped) => { const old = state.zero[id]; state.zero[id] = { date: today(), ...keepBest(old, right, of, skipped), n: (old?.n || 0) + 1 }; dayRec(); save(); };
const again = miss => { const L = [...new Set(miss)]; return L.length ? `<section class="group"><h3>Look at these again</h3><ul class="rows list">${L.map(row).join('')}</ul></section>` : ''; };

function screenMix() {
  const did = joins().filter(x => state.zero[x.id]), pool = shuffle(did.length >= 3 ? did : joins()), all = pool.flatMap(x => x.q.map(q => ({ x, q }))), Q = [];
  for (const kinds of [['gap', 'same'], ['order'], ['pick', 'same'], ['write'], ['gap', 'same'], ['order'], ['pick', 'same'], ['write'], ['order'], ['gap', 'same']]) { const L = shuffle(all.filter(o => kinds.includes(o.q.t) && !Q.includes(o))); const o = L.find(a => !Q.some(b => b.x === a.x)) || L[0] || all.find(a => !Q.includes(a)); if (o) Q.push(o); }
  const opt = { back: '#/join', tab: 'tests' };
  run('Mixed round', Q, opt, (right, miss, skipped) => {
    keep('jnmix', right, Q.length, skipped); const n = nextJoin();
    render('Mixed round', `${fin({ stop: { kind: 'join', id: 'mix' }, right, of: Q.length, skipped, title: `${right} of ${Q.length} right`, text: 'Use two of these in your next text. One good link is worth more than five short sentences.' })}
      <div class="ends">${n ? `<a class="btn wide primary startbtn" href="#/join/${n.id}">Next: ${esc(n.title)}</a>` : '<a class="btn wide primary startbtn" href="#/writing">Write a text</a>'}<button class="wide" id="again">Another round</button><a class="btn wide" href="#/join">All lessons</a></div>${again(miss)}`, opt);
    $('#again').onclick = screenMix;
  });
}

export function screenJoin(id) {
  if (!joins().length) return render('Better sentences', '<div class="note">This page could not be opened. Connect to the internet once and try again.</div>', { back: '#/writing', tab: 'tests' });
  if (id === 'mix') return screenMix();
  const x = joins().find(j => j.id === id); if (!x) return screenList();
  const opt = { back: '#/join', tab: 'tests' }, g = x.g && C.v2.grammar?.lessons.find(l => l.id === x.g), one = plain(x.one);
  onLeave(() => { hush(); stop(); }); const Q = x.q.map(q => ({ x, q })), marks = tally(), miss = [];
  const intro = () => {
    render(x.title, `<div class="wpic low">${stopPicture({ kind: 'join', id: x.id }, { foot: true })}</div><section class="lead"><h2>${esc(x.title)}</h2></section>
      <div class="mends fromto"><p><span><span class="small muted sub">${same(x) ? 'In the document' : 'Two sentences'}</span><span lang="fr">${x.two.map(esc).join(' ')}</span></span></p>
        <button class="mok" id="hear"><span><span class="small muted sub">${same(x) ? 'In your words' : 'One sentence'}</span><span lang="fr">${bold(x.one)}</span>${pronHtml(one)}<span class="small muted sub">${esc(x.en)}</span></span></button></div>
      <p>${esc(x.why)}</p>${x.ne && state.settings.mean !== 'en' ? `<p class="gne">${icon('letters')}<span>${esc(x.ne)}</span></p>` : ''}
      ${speedHtml({ replay: '#hear' })}<button class="primary wide startbtn" id="nx">Five short questions</button>`, opt);
    $('#hear').onclick = () => { stop(); speak(one, { rate: .85 }); };
    $('#nx').onclick = () => { stop(); run(x.title, Q, opt, (right, _, skipped) => {
      keep(x.id, right, x.q.length, skipped); const n = nextJoin();
      render(x.title, `${fin({ stop: { kind: 'join', id: x.id }, right, of: x.q.length, skipped, title: `${right} of ${x.q.length} right`, text: right === x.q.length ? 'Use it once in the next text you write.' : 'Read the example once more, then try again. The second time is much easier.' })}
        <p class="center" lang="fr">${bold(x.one)}</p>
        <div class="ends"><a class="btn wide primary startbtn" href="#/join/${n ? n.id : 'mix'}">${n ? `Next: ${esc(n.title)}` : 'Mixed round: ten questions'}</a><button class="wide" id="again">Do it again</button>${g ? `<a class="btn wide" href="#/lesson/${g.id}">Grammar lesson: ${esc(g.title_en)}</a>` : ''}<a class="btn wide" href="#/join">All lessons</a></div>`, opt);
      $('#again').onclick = () => screenJoin(x.id);
    }, () => { hush(); stop(); intro(); }, marks, miss); };
  };
  intro();
}
