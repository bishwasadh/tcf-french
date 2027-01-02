// The Feed: full-screen cards, swipe up for the next one. It plays by itself and only uses what was already taught
// (plus the next lesson's sounds for someone on day one). Every 15 minutes it tells you the time.
import { ding } from './ding.js';
import { state, save, today, dayRec, bump } from './store.js';
import { C } from './content.js';
import { speak, speakSound, stop, clipUrl } from './speech.js';
import { $, esc, render, onLeave, shuffle, pick, toast } from './ui.js';
import { sayText, recording, playRecording, myWordList } from './tap.js';
import { pronHtml, neHtml, speedHtml, sameSense } from './say.js';
import { taughtBlocks, taughtScenes, wordLessons, lessonDone, put, markMissed } from './learn.js';
import { zeroLessons, zeroDone, nextZero, fromZero } from './path.js';
import { wordArt, wordObject, stopObject } from './art.js';

const LIMIT = 15 * 60e3; let opened = 0;     // time in the feed during this visit to the app
export function feedPool() {
  const P = []; const seenLesson = zeroLessons().filter(l => lessonDone(l.id));
  const letters = seenLesson.filter(l => l.kind === 'letter'); const nx = nextZero();
  if (!zeroDone() && fromZero()) letters.push(...zeroLessons().filter(l => l.kind === 'letter').slice(0, 1));
  if (zeroDone() < 14 && fromZero()) letters.slice(-3).forEach(l => l.items.forEach(it => P.push({ k: 'l:' + it.fr, t: 'letter', it, w: 1 })));
  const words = seenLesson.filter(l => l.kind !== 'letter').flatMap(l => l.items.map(it => ({ it, sound: l.kind === 'sound' })));
  words.forEach(({ it }) => P.push({ k: 'w:' + it.fr, t: 'word', it, w: 2 }));
  if (words.length > 5) words.forEach(({ it, sound }) => { if (!sound) P.push({ k: 'q:' + it.fr, t: 'quiz', it, pool: words.map(x => x.it), w: 1.5 }); });
  if (!fromZero() || state.stage2At) C.words.filter(w => state.cards[w.id] && !w.zl).forEach(w => P.push({ k: 'w:' + w.fr, t: 'word', it: { fr: w.fr, en: w.en, pron: w.pron }, w: 1.5 }));
  myWordList().forEach(m => P.push({ k: 'w:' + m.fr, t: 'word', it: { fr: m.fr, en: state.myWords[m.id].en ? m.en : '', ne: m.ne, ...(m.g ? { g: m.g } : {}) }, w: 3 }));
  taughtBlocks().forEach(b => b.f.forEach(f => b.p.forEach(p => P.push({ k: 'b:' + put(f[0], p[0]), t: 'build', id: b.id, f, p, w: 1 }))));
  taughtScenes().forEach(s => s.lines.forEach((l, i) => P.push({ k: 's:' + l.fr, t: 'line', id: s.id, it: l, title: s.title, w: 1 })));
  // Words of Québec: the small list, and the two word lists co36 and co37 as soon as they have their own voice.
  if (lessonDone('z09')) [...C.v2.quebec?.words || [], ...(C.v2['core-words']?.words || []).filter(w => /^co3[67]$/.test(w.pack) && clipUrl(w.fr))].forEach(x => P.push({ k: 'c:' + x.fr, t: 'qc', it: x, w: 1.6 }));
  return { P, nx };
}
export function screenFeed() {
  const { P } = feedPool(); const recent = []; const cards = []; let active = -1, run = 0, count = 0, asked = 1, auto = false, revealT;
  const t0 = Date.now(); const spent = () => opened + (Date.now() - t0);
  const draw1 = () => {
    if (spent() > LIMIT * asked) { asked++; return { t: 'time' }; }
    const kinds = shuffle([...new Set(P.map(p => p.t))]).filter(t => t !== cards[cards.length - 1]?.t || P.length < 12); const ty = pick(kinds.length ? kinds : ['letter']);
    const W = p => { const s = state.feed[p.k]; return p.w * (!s ? 2 : s.know ? .25 : 1.4) * (recent.includes(p.k) ? 0.001 : 1); };
    const L = P.filter(p => p.t === ty).length ? P.filter(p => p.t === ty) : P; let r = Math.random() * L.reduce((a, p) => a + W(p), 0), c = L[0]; for (const p of L) { r -= W(p); if (r <= 0) { c = p; break; } }
    recent.push(c.k); if (recent.length > Math.min(25, P.length - 1)) recent.shift(); return { ...c };
  };
  const TINT = 'abcdef', FIT = { teal: 'b', sun: 'a', red: 'c', pink: 'c', leaf: 'd', blue: 'e', navy: 'e', sand: 'f' };      // a card with a picture gets the colour that suits it
  const pic = it => { const p = wordObject(it); return p ? `<div class="fpic hid">${p}</div>` : ''; };
  const html = (c, i) => {
    const wrap = x => `<section class="fcard t${FIT[c.it && c.t !== 'letter' && wordArt(c.it)?.[1]] || TINT[i % 6]}" data-i="${i}"><div class="fin">${x}</div>${c.t === 'time' ? '' : `<div class="fside"><button data-act="again" aria-label="Play again">🔊</button><button data-act="slow" aria-label="Slower">🐢</button><button data-act="know" aria-label="I know this" aria-pressed="${!!state.feed[c.k]?.know}">✓</button></div>`}${i === 0 ? '<div class="fhint">Swipe up for the next one</div>' : ''}</section>`;
    if (c.t === 'time') return wrap(`<p class="fk">${Math.round(spent() / 60e3)} minutes in the Feed</p><h2>Good place to stop</h2><p>Your lesson teaches new words, and then they show up here. You can also keep swiping.</p><a class="btn" href="#/today">Go to today's plan</a>`);
    if (c.t === 'letter') return wrap(`<div class="fbig" lang="fr">${esc(c.it.fr)}</div>${pronHtml(c.it.fr, c.it.en)}<p>${esc(c.it.note)}</p>`);
    if (c.t === 'build') return wrap(`<div class="fpic about">${stopObject({ kind: 'build', id: c.id })}</div><div class="fsum"><span lang="fr">${esc(c.f[0].replace(/\s*[.?!]$/, '').replace('{}', '…'))}</span><i>+</i><span lang="fr">${esc(c.p[0])}</span></div><div class="ffr" lang="fr">${esc(put(c.f[0], c.p[0]))}</div>${pronHtml(put(c.f[0], c.p[0]))}<div class="fen hid">${esc(put(c.f[1], c.p[1]))}</div>`);
    if (c.t === 'quiz') { const ch = shuffle([c.it.en, ...shuffle([...new Set(c.pool.map(x => x.en))].filter(e => !sameSense(e, c.it.en))).filter((e, k, L) => !k || !sameSense(e, L[0])).slice(0, 2)]); const p = pic(c.it); return wrap(`${p ? `<div class="fbox"><i class="fq" aria-hidden="true">?</i>${p}</div>` : ''}<p class="fk">What does it mean?</p><div class="ffr" lang="fr">${esc(c.it.fr)}</div><div class="fch">${ch.map(x => `<button data-a="${x === c.it.en ? 1 : 0}">${esc(x)}</button>`).join('')}</div>`); }
    const head = c.t === 'qc' ? '<p class="fk">🍁 Heard in Canada</p>' : c.t === 'line' ? `<p class="fk">${esc(c.title)}</p>` : '';
    return wrap(`${c.t === 'line' ? `<div class="fpic about">${stopObject({ kind: 'scene', id: c.id })}</div>` : pic(c.it)}${head}<div class="ffr ${c.it.fr.length < 14 ? 'xl' : ''}" lang="fr">${esc(c.it.fr)}</div>${pronHtml(c.it.fr, c.it.pron)}<div class="fen hid">${esc(c.it.en)}${neHtml(c.it.fr, false, c.it.ne)}</div>${c.it.note ? `<p class="fnote hid">${esc(c.it.note)}</p>` : ''}`);
  };
  document.body.classList.add('infeed');
  render('Feed', `<div class="feed" id="feed" tabindex="0" aria-label="Swipe up for the next card"></div><button class="fauto" id="fauto" aria-pressed="false">▶ Hands-free</button>${P.length ? speedHtml({ voice: false }) : ''}`, { tab: 'feed' });
  const F = $('#feed'); if (!P.length) { F.innerHTML = '<section class="fcard ta"><div class="fin"><h2>Your Feed fills up as you learn</h2><p>Every word you learn comes here, one card at a time.</p><a class="btn" href="#/today">Start a lesson</a></div></section>'; onLeave(() => document.body.classList.remove('infeed')); return; }
  const more = n => { for (let k = 0; k < n; k++) { const c = draw1(); cards.push(c); F.insertAdjacentHTML('beforeend', html(c, cards.length - 1)); io.observe(F.lastElementChild); } };
  const el = i => F.querySelector(`[data-i="${i}"]`);
  const text = c => (c.t === 'build' ? put(c.f[0], c.p[0]) : c.it.say || sayText(c.it.fr));
  const play = (c, rate) => { const a = c.t !== 'letter' && c.t !== 'build' && c.t !== 'line' && recording(c.it.fr); if (a && c.t === 'qc' && !rate && navigator.onLine) return new Promise(r => { playRecording(a, () => speak(text(c), { rate: .8 }).then(r)); setTimeout(r, 1800); }); return c.t === 'letter' ? speakSound(c.it.say, rate || .85) : speak(text(c), { rate: rate || .82 }); };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const show = i => el(i)?.querySelectorAll('.hid').forEach(x => x.classList.add('on'));
  const start = async i => {
    const me = ++run; stop(); clearTimeout(revealT); active = i; const c = cards[i]; if (!c) return; if (i > cards.length - 4) more(4);
    if (c.t === 'time') return;
    const old = state.feed[c.k] || {}; state.feed[c.k] = { ...old, date: today(), n: (old.n || 0) + 1 }; dayRec(); bump('feed'); if (++count % 5 === 0) save();
    if (c.t !== 'quiz') revealT = setTimeout(() => show(i), 1700);           // think first, then see the meaning. A question keeps its picture until it is answered
    await play(c); if (me !== run) return; await wait(900); if (me !== run) return; if (c.t !== 'quiz' || auto) await play(c, .62); if (me !== run || !auto) return;
    if (c.t === 'quiz') { show(i); el(i)?.querySelector('[data-a="1"]')?.classList.add('yes'); } await wait(1400); if (me === run && auto) el(i + 1)?.scrollIntoView({ behavior: 'smooth' });
  };
  const io = new IntersectionObserver(es => es.forEach(e => { const i = +e.target.dataset.i; if (e.isIntersecting && i !== active) start(i); }), { root: F, threshold: .65 });
  F.onclick = e => {
    const b = e.target.closest('button'); const i = +(e.target.closest('.fcard')?.dataset.i ?? -1); const c = cards[i]; if (!c || c.t === 'time') return;
    if (!b) { if (!e.target.closest('a')) { stop(); if (c.t !== 'quiz') show(i); play(c); } return; }
    if (b.dataset.act === 'again') { run++; stop(); play(c); } if (b.dataset.act === 'slow') { run++; stop(); play(c, .5); }
    const rec = () => (state.feed[c.k] ||= { date: today(), n: 1 });      // tapped before the card has come to rest, or the sync has brought another copy of the progress
    if (b.dataset.act === 'know') { const s = rec(); s.know = !s.know; b.setAttribute('aria-pressed', s.know); save(); toast(s.know ? "OK, you'll see it less" : "OK, you'll see it more"); }
    if (b.dataset.a) { const ok = b.dataset.a === '1'; ding(ok); show(i); el(i).querySelectorAll('[data-a]').forEach(x => { x.disabled = true; if (x.dataset.a === '1') x.classList.add('yes'); else if (x === b) x.classList.add('no'); }); const s = rec(); s.know = ok && !!s.right; s.right = ok; if (!ok) { recent.splice(0, 5); markMissed(c.it); } }
  };
  F.onkeydown = e => { const d = { ArrowDown: 1, ArrowUp: -1, ' ': 1, PageDown: 1, PageUp: -1 }[e.key]; if (d && !e.target.closest('button')) { e.preventDefault(); el(active + d)?.scrollIntoView({ behavior: 'smooth' }); } };
  $('#fauto').onclick = () => { auto = !auto; $('#fauto').setAttribute('aria-pressed', auto); $('#fauto').textContent = auto ? '■ Stop' : '▶ Hands-free'; if (auto) start(active); };
  onLeave(() => { opened = spent() >= LIMIT * (asked - 1) + LIMIT ? 0 : spent(); run++; clearTimeout(revealT); io.disconnect(); stop(); document.body.classList.remove('infeed'); save(); });
  more(4); F.focus({ preventScroll: true });
}
