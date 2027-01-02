// Words in sets of eight (data/v2/core-words.json, source tools/core-src.txt, and the other word lists): four words, four questions, four more, then the same words in their sentences.
// A word that went wrong comes back at the end. After a set its words are word cards like all others, and the cards bring them back before they are forgotten (app.js).
// Progress is kept in state.zero under "set-<list>-<number>", so it syncs. The word cards (state.cards) decide what counts as learned.
import { almostRow } from './almost.js';
import { state, save, today, dayRec, keepBest } from './store.js';
import { C } from './content.js';
import { speak, stop } from './speech.js';
import { $, esc, render, onLeave, shuffle, SKIP, onSkip, onBack, tally } from './ui.js';
import { pronHtml, noseHint, neHtml, speedHtml, barSpeed } from './say.js';
import { piecesHtml, bitsHtml } from './pieces.js';
import { wireRows } from './ladder.js';
import { wordThumb, wordArt, stopPicture } from './art.js';
import { hasPhoto } from './photos.js';
import { art, mark, fin, pic } from './social.js';
import { ding, hush } from './ding.js';
import { halfway, keepHalfway, dropHalfway, halfText, askHalfway } from './halfway.js';

let learn = () => { };                                   // app.js: makes word cards of the words of a set
export const initSets = o => { learn = o.learn; };
export const SIZE = 8;
const FACE = { co01: ['talk', 'leaf'], co02: ['clock', 'sun'], co03: ['steth', 'teal'], co04: ['heart', 'pink'], co05: ['family', 'sun'], co06: ['armchair', 'blue'], co07: ['soup', 'red'], co08: ['dress', 'sun'], co09: ['forest', 'sand'], co10: ['cow', 'leaf'], co11: ['city', 'sun'], co12: ['plane', 'blue'], co13: ['worker', 'blue'], co14: ['money', 'sand'], co15: ['school', 'sun'], co16: ['laptop', 'pink'], co17: ['guitar', 'teal'], co18: ['vote', 'leaf'], co19: ['planet', 'sand'], co20: ['bubble', 'blue'], co21: ['hand', 'teal'], co22: ['target', 'leaf'], co23: ['look', 'sun'], co24: ['ruler', 'blue'], co25: ['cone', 'sand'], co26: ['news', 'sand'], co27: ['women', 'teal'], co28: ['look', 'pink'], co29: ['list', 'blue'], co30: ['news', 'leaf'], co31: ['armchair', 'sand'], co32: ['city', 'teal'], co33: ['hand', 'pink'], co34: ['ruler', 'sun'], co35: ['bubble', 'leaf'], co36: ['syrup', 'red'], co37: ['tuque', 'blue'], verbs: ['talk', 'teal'], basics: ['wave', 'sun'], daily: ['bags', 'teal'], work: ['worker', 'teal'], housing: ['key', 'teal'], health: ['pharm', 'leaf'], travel: ['bus', 'teal'] };
// The picture of one set: a word of its own, and no picture twice in a list.
const faces = (id, S) => { const seen = new Set(); return S.map(L => { const w = L.map(wordArt).find(a => a && !a[2] && hasPhoto(a[0]) && !seen.has(a[0])) || face(id); seen.add(w[0]); return w; }); };
const face = id => FACE[id] || ['exam', 'teal'];
export { face as listFace };
export const coreLists = () => C.v2['core-words']?.packs || [];
// The other lists that are open to everybody. Words of a lesson or a theme are learned there.
const otherLists = () => C.packs.filter(p => !coreLists().some(x => x.id === p.id) && !['zero', 'middle', 'theme'].includes(p.id));
const wordsOf = id => C.words.filter(w => w.pack === id && !w.course);
const setKey = (id, n) => `set-${id}-${n}`;
const setsOf = id => { const L = wordsOf(id), out = []; for (let i = 0; i < L.length; i += SIZE) out.push(L.slice(i, i + SIZE)); if (out.length > 1 && out.at(-1).length < 4) out.at(-2).push(...out.pop()); return out; };
const known = w => !!state.cards[w.id];
const setDone = (id, n, L) => !!state.zero[setKey(id, n)] || L.every(known);
export const allSets = () => coreLists().flatMap(p => setsOf(p.id).map((L, i) => ({ id: p.id, n: i + 1, L })));
export const setsDone = () => allSets().filter(s => setDone(s.id, s.n, s.L)).length;
export const nextSet = () => allSets().find(s => !setDone(s.id, s.n, s.L)) || null;
export const setsToday = () => Object.keys(state.zero).some(k => k.startsWith('set-') && state.zero[k].date === today());

// ---------- How much of the practice exams these words cover ----------
const lemma = w => { const g = C.gloss || {}, x = w.toLowerCase().replace(/’/g, "'"); return (g[x] || g[x.replace(/^(?:l|d|j|m|t|s|n|c|qu)'/, '')])?.lemma?.toLowerCase(); };
const words = s => s.match(/[\p{L}][\p{L}'’-]*/gu) || [];
export function coverage() {
  const X = C.v2['core-words']?.cover; if (!X) return null; const have = new Set(); let n = 0;
  for (const w of C.words) if (known(w)) for (const t of words(w.fr)) { const l = lemma(t); if (l) have.add(l); }
  for (const l of have) n += X.n[l] || 0; return Math.floor(n / X.total * 100);
}

const bar = p => `<div class="wcover"><div class="cbarline" role="img" aria-label="${p} of 100 words"><i style="width:${p}%"></i><b style="left:95%"></b></div><p><b>${p} of 100</b> words in the practice exams are words you have learned. With about 95 you can follow a text without a dictionary.</p></div>`;
function screenLists() {
  const nx = nextSet(), p = coverage(), row = x => { const S = setsOf(x.id), d = S.filter((L, i) => setDone(x.id, i + 1, L)).length; if (!S.length) return ''; return `<li><a class="zrow" href="#/sets/${x.id}">${art(...face(x.id), mark(d === S.length))}<span class="grow">${esc(x.name)}<span class="small muted sub">${d ? `${d} of ${S.length} sets done` : esc(x.can || `${wordsOf(x.id).length} words`)}</span></span></a></li>`; };
  render('Learn new words', `<section class="lead"><h2>Eight words at a time</h2><p>First you hear and see each word. Then short questions, then the word in a sentence. About five minutes for one set.</p></section>${p === null ? '' : bar(p)}
    ${nx ? `<a class="btn primary wide startbtn" href="#/sets/${nx.id}/${nx.n}">Start: ${esc(coreLists().find(x => x.id === nx.id).name)}, set ${nx.n}</a>` : ''}
    <section class="group"><h3>Words for NCLC 5 <span class="muted">${coreLists().reduce((a, x) => a + wordsOf(x.id).length, 0)} words</span></h3><ul class="rows list">${coreLists().map(row).join('')}</ul></section>
    ${almostRow()}<section class="group"><h3>More lists</h3><ul class="rows list">${otherLists().map(row).join('')}</ul></section>
    <p class="small muted">The number is counted in the app's own practice questions, mock tests and long texts. The 95 comes from studies about reading in a second language.</p>`, { back: '#/practice', tab: 'practice' });
}
function screenList(id) {
  const x = [...coreLists(), ...otherLists()].find(p => p.id === id), S = setsOf(id); if (!x || !S.length) return screenLists(); const nx = S.findIndex((L, i) => !setDone(id, i + 1, L)), own = faces(id, S);
  render(x.name, `<section class="lead"><h2>${esc(x.name)}</h2><p>${esc(x.can ? x.can + '.' : `${wordsOf(id).length} words.`)}</p></section><a class="btn primary wide startbtn" href="#/sets/${id}/${nx < 0 ? 1 : nx + 1}">${nx < 0 ? 'Practise set 1 again' : `Start set ${nx + 1}`}</a>
    <ul class="rows list">${S.map((L, i) => { const F = own[i], d = state.zero[setKey(id, i + 1)], half = halfway(setKey(id, i + 1)); return `<li><a class="zrow" href="#/sets/${id}/${i + 1}">${art(F[0], F[1], mark(setDone(id, i + 1, L)))}<span class="grow">Set ${i + 1}<span class="small muted sub">${half ? `${halfText(half)}. ` : d ? `${d.right} of ${d.of} right. ` : ''}<span lang="fr">${L.slice(0, 4).map(w => esc(head(w))).join(', ')}…</span></span></span></a></li>`; }).join('')}</ul>
    <a class="btn wide" href="#/words/${id}">Learn all of them as word cards</a>`, { back: '#/sets', tab: 'practice' });
}
const head = w => w.fr.split(' — ')[0];
const first = s => s.split(/[;(—]/)[0].trim();

// Two English meanings that share a word could both be right, so they never stand in one question.
const EMPTY = new Set('a an the to of in on at for with and or be is one some someone something your it not more very out up no who'.split(' '));
const sense = s => new Set((s.toLowerCase().match(/[a-z]+/g) || []).filter(x => !EMPTY.has(x)).map(x => x.replace(/(?:ing|ed|es|s)$/, '')));
const alike = (a, b) => { const A = sense(a.en), B = sense(b.en); return first(a.en) === first(b.en) || [...A].some(x => B.has(x)); };
function others(w, L, pool, key) {
  const out = [], ok = x => x !== w && key(x) && key(x) !== key(w) && !alike(w, x) && !out.some(o => key(o) === key(x) || alike(o, x));
  for (const x of [L, ...pool].flatMap(P => shuffle(P))) { if (out.length === 3) break; if (ok(x)) out.push(x); } return out;
}
const gapOf = w => w.gap || ((x => w.ex && new RegExp(`(^|[^\\p{L}])${x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}])`, 'u').test(w.ex) ? x : '')(head(w).replace(/^(?:une?|des|du|les?|la|de la|se) |^l'|^s'/, '')));

// The missing word as an answer. A capital letter would give away the first word of a sentence.
const asGap = w => { const g = gapOf(w); return g && g[0].toLowerCase() + g.slice(1); };

export function screenSets(id, num) {
  if (!id) return screenLists(); const S = setsOf(id), n = +num, L = S[n - 1]; if (!L) return screenList(id);
  const all = wordsOf(id), opt = { back: '#/sets/' + id, tab: 'practice' }, title = [...coreLists(), ...otherLists()].find(p => p.id === id).name, halves = L.length > 5 ? [L.slice(0, Math.ceil(L.length / 2)), L.slice(Math.ceil(L.length / 2))] : [L];
  const gaps = L.filter(w => gapOf(w)), steps = halves.length + L.length + gaps.length, of = L.length + gaps.length, T = tally(), wrong = new Set(), missed = new Set(), tried = new Set(), spot = setKey(id, n), was = halfway(spot);
  // Everything in order: four words, their questions, four more, their questions, then the gaps. What went wrong is added at the end.
  let Q = [...halves.flatMap((H, h) => [{ h }, ...shuffle(H).map(w => ({ w, kind: 'mean' }))]), ...shuffle(gaps).map(w => ({ w, kind: 'gap' }))]; let i = 0, at = 0, halt = null, round = 0;
  onLeave(() => { hush(); if (halt) halt(); stop(); });
  const top = () => `<div class="zbar" role="progressbar" aria-label="Progress" aria-valuenow="${Math.min(at, steps)}" aria-valuemax="${steps}"><i style="width:${Math.min(100, Math.round(at / steps * 100))}%"></i></div>`;
  const fbar = (ok, w, go) => {
    const el = document.createElement('div'); el.className = 'fbar ' + (ok ? 'good' : 'badf'); el.setAttribute('role', 'status');
    el.innerHTML = `<div class="in"><div class="msg">${ok ? 'Right' : 'Not quite'}</div><p class="small"><b lang="fr">${esc(head(w))}</b>: ${esc(w.en)}${neHtml(w.fr, true)}</p>${barSpeed()}<div class="row"><button class="primary" id="next">Next</button></div></div>`;
    document.body.appendChild(el); document.body.classList.add('hasbar'); $('#next').onclick = () => { hush(); stop(); go(); }; $('#next').focus({ preventScroll: true });
  };
  // 1. Four words: picture, sound, meaning, and one sentence.
  const quiet = () => { hush(); if (halt) halt(); halt = null; stop(); }, next = () => { quiet(); i++; draw(); }, back = () => onBack(i ? () => { quiet(); i--; draw(); } : null);
  const meet = h => {
    const H = halves[h], rows = H.map(w => [head(w), w.en]);
    render(title, `${top()}<section class="lead"><h2>${h ? 'Four more' : `${H.length === 4 ? 'Four' : H.length} new words`}</h2><p>Tap a word to hear it. Say it out loud.</p>${noseHint(H.map(w => [head(w), w.pron]))}</section><div class="cbar"><button class="primary" id="play"></button></div>${speedHtml()}
      <div class="crows grows meet">${H.map((w, k) => { const t = wordThumb(w); return `<div class="mword ${t ? '' : 'noart'}"><button class="crow one" data-r="${k}">${t ? pic(t) : ''}<span><b lang="fr">${esc(head(w))}</b>${pronHtml(head(w), w.pron)}<span class="mean">${esc(w.en)}${neHtml(w.fr)}</span></span></button>${w.ex ? `<p class="mex"><button class="ghost" data-ex="${k}" aria-label="Hear the sentence">🔊</button><span><span class="tapfr" lang="fr">${esc(w.ex)}</span><span class="small muted">${esc(w.exEn)}</span></span></p>` : ''}${w.note ? `<p class="small muted mnote">${esc(w.note)}</p>` : ''}${piecesHtml(w.fr)}</div>`; }).join('')}</div>
      <div class="navrow"><button class="primary grow" id="nx">Try them</button></div>`, opt);
    halt = wireRows(rows); document.querySelectorAll('#view [data-ex]').forEach(b => b.onclick = () => { halt(); speak(H[+b.dataset.ex].ex, { rate: .85 }); });
    $('#nx').onclick = next;
  };
  // 2. Questions: what the word means, or which word fits in the sentence. The English under the sentence makes sure that only one fits.
  const ask = s => {
    const { w, kind, again } = s, gap = kind === 'gap', key = gap ? asGap : x => first(x.en), like = P => (gap ? P.filter(x => x.pos === w.pos) : P), O = shuffle([w, ...others(w, like(L), [like(all), like(C.words.filter(x => x.gap || !w.gap)), all], key)]); let pick = null;
    const show = () => {
      const done = pick !== null, g = gap ? w.ex.indexOf(gapOf(w)) : 0, listen = `<div class="row"><button class="ghost" id="hear" ${gap && !done ? 'hidden' : ''}>🔊 Listen</button></div>`; at = i + (done ? 1 : 0);
      render(title, `${top()}${again ? '<p class="small muted">Once more</p>' : ''}${gap ? `<p class="small muted">Which word is missing?</p><h2 class="zq gapq" lang="fr">${esc(w.ex.slice(0, g))}<span class="blank ${done ? 'full' : ''}">${done ? esc(gapOf(w)) : '&nbsp;'}</span>${esc(w.ex.slice(g + gapOf(w).length))}</h2><p class="muted">${esc(w.exEn)}</p>` : bitsHtml(w.fr) ? `<div class="guess">${bitsHtml(w.fr)}<h2>So what is <span lang="fr">${esc(head(w))}</span>?</h2></div>` : `<p class="small muted">What does it mean?</p><h2 class="zq" lang="fr">${esc(head(w))}</h2>`}
        ${gap ? '' : listen + speedHtml()}
        <div class="choices">${O.map((x, k) => `<button class="choice ${done ? (x === w ? 'right' : x === pick ? 'wrong' : '') : ''}" data-i="${k}" ${gap ? 'lang="fr"' : ''} ${done ? 'disabled' : ''}><span>${esc(key(x))}</span></button>`).join('')}</div>${gap ? listen : ''}${done ? '' : SKIP}`, opt);
      const say = () => speak(gap ? w.ex : head(w), { rate: .85 }); $('#hear').onclick = say; if (done) return;
      onSkip(() => { if (!again) T.pass(s); next(); }); back(); if (!gap) say();
      document.querySelectorAll('#view [data-i]').forEach(b => b.onclick = () => {
        stop(); pick = O[+b.dataset.i]; const ok = pick === w; tried.add(w);
        if (again) { if (ok) wrong.delete(w); else wrong.add(w); } else if (T.first(s, ok) && !ok) { wrong.add(w); missed.add(w); }
        show(); ding(ok); if (gap) setTimeout(() => $('#hear')?.isConnected && document.querySelector('.fbar') && say(), 350); fbar(ok, w, next);
      });
    };
    show();
  };
  // 3. What went wrong comes back, at most twice. Then the words become cards.
  const draw = () => {
    if (i >= Q.length && wrong.size && round < 2) { round++; Q.push(...shuffle([...wrong]).map(w => ({ w, kind: 'mean', again: true }))); }
    const s = Q[i]; if (!s) return end(); at = i; if (i) keepSpot(); if (s.w) ask(s); else { meet(s.h); back(); }
  };
  // Left halfway: the order of the questions, what was answered, and which words went wrong. A set whose words have changed since then starts new.
  const ids = X => [...X].map(w => w.id), keepSpot = () => keepHalfway(spot, { i, of: Math.max(steps, Q.length), Q: Q.map(q => (q.w ? [q.w.id, q.kind, q.again ? 1 : 0] : q.h)), T: T.dump(Q), wrong: ids(wrong), missed: ids(missed), tried: ids(tried), round, L: ids(L) });
  const goOn = () => {
    const by = Object.fromEntries(L.map(w => [w.id, w])); Q = was.Q.map(q => (Array.isArray(q) ? { w: by[q[0]], kind: q[1], ...(q[2] ? { again: true } : {}) } : { h: q })); T.load(Q, was.T); ({ i, round } = was);
    for (const [X, k] of [[wrong, 'wrong'], [missed, 'missed'], [tried, 'tried']]) was[k].forEach(w => X.add(by[w])); draw();
  };
  const end = () => {
    dropHalfway(spot);
    const { right, skipped } = T.sum(), old = state.zero[setKey(id, n)]; state.zero[setKey(id, n)] = { date: today(), ...keepBest(old, right, of, skipped), n: (old?.n || 0) + 1 }; const met = L.filter(w => tried.has(w)); learn(met, w => !missed.has(w));      // a word that was only skipped does not become a card, and one that is a card already stays as it is
    dayRec(); save(); const nx = nextSet(), more = S[n] ? { id, n: n + 1 } : nx;
    render('Set finished', `${fin({ stop: { kind: 'words' }, right, of, skipped, title: `${met.length} word${met.length === 1 ? '' : 's'} learned`, text: `${right} of ${of} right the first time. ${met.length < L.length ? `The ${met.length ? 'others' : 'words'} that you skipped wait here until you want them.` : 'They are word cards now, and the app shows them again before you forget them.'}` })}${speedHtml()}
      <div class="crows grows">${L.map((w, k) => `<button class="crow" data-r="${k}"><span><b lang="fr">${esc(head(w))}</b></span><span>${esc(w.en)}${neHtml(w.fr)}${missed.has(w) ? '<small class="badtxt" style="display:block">Comes back today</small>' : ''}</span></button>`).join('')}</div>
      <div class="ends"><a class="btn wide primary startbtn" href="#/today">Back to your path</a>${more ? `<a class="btn wide" href="#/sets/${more.id}/${more.n}">Next set</a>` : ''}</div>`, opt);
    document.querySelectorAll('#view [data-r]').forEach(b => b.onclick = () => { stop(); speak(head(L[+b.dataset.r]), { rate: .85 }); });
  };
  if (was?.L?.join() === ids(L).join()) askHalfway(title, `<div class="wpic">${stopPicture({ kind: 'words' }, { foot: true })}</div>`, was, opt, goOn, () => { dropHalfway(spot); draw(); }); else draw();
}
