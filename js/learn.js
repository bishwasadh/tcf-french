// What the learner already knows. The road, the daily plan, the Feed and the practice rounds use this to suggest things that fit.
// It never closes anything: every lesson can be opened at any time (owner, 2026-12-25). tools/tests/fast/open.mjs guards that.
import { state, today, keepBest } from './store.js';
import { C } from './content.js';
import { zeroLessons, fromZero } from './path.js';

export const lessonDone = id => !fromZero() || !!state.zero[id];
export const wordLessons = () => zeroLessons().filter(l => l.kind !== 'letter');
export const taughtBlocks = () => (C.v2.blocks?.blocks || []).filter(b => lessonDone(b.after));
export const taughtScenes = () => (C.v2.scenes?.scenes || []).filter(s => lessonDone(s.after));
export const nextBlock = () => taughtBlocks().find(b => !state.build[b.id]);
export const nextScene = () => taughtScenes().find(s => !state.scenes[s.id]);
export const nextEar = () => wordLessons().filter(l => lessonDone(l.id)).find(l => !state.ear[l.id]);
export const put = (tpl, x) => tpl.replace('{}', x);

// ---------- Words you miss ----------
// A wrong answer anywhere puts the word here. It leaves after two right answers on two different days.
// If the word is also a word card, that card is shown again right away.
const cardOf = fr => C.words.find(w => w.fr === fr);
export function markMissed(it) {
  if (!it?.fr || !it.en) return;
  const old = state.missed[it.fr];
  state.missed[it.fr] = { fr: it.fr, en: it.en, pron: it.pron || '', say: it.say || '', n: (old?.n || 0) + 1, ok: 0, okDay: '', done: false, date: today(), at: Date.now() };
  const c = cardOf(it.fr) && state.cards[cardOf(it.fr).id];
  if (c && new Date(c.due) > new Date()) c.due = new Date().toISOString();
}
export function markKnown(fr) {
  const m = state.missed[fr]; if (!m || m.done || m.okDay === today()) return;
  m.ok++; m.okDay = today(); m.done = m.ok >= 2; m.at = Date.now();
}
export const missedOpen = () => Object.values(state.missed).filter(m => !m.done).sort((a, b) => b.n - a.n);
export const missedNow = () => missedOpen().filter(m => m.okDay !== today());

// ---------- Results of short practice rounds (Progress page) ----------
const ROUNDS_KEPT = 2000;
export function saveRound(k, r, of, { skipped = 0, ...more } = {}) {
  if (skipped) { const last = roundsOf(k).filter(x => x.id === more.id && x.g === more.g).pop(), b = keepBest(last && { right: last.r, of: last.of }, r, of, skipped); r = b.right; of = b.of; }      // see keepBest: a skipped round never lowers the last result
  kinds = null; state.rounds[k + '-' + Date.now().toString(36)] = { k, date: today(), at: Date.now(), r, of, ...more };
  // The newest 2,000 stay, and of the older ones the first of each kind (Progress compares with it) and the last of each set, talk or group, because its green mark comes from it.
  const L = Object.entries(state.rounds).sort((a, b) => b[1].at - a[1].at); if (L.length <= ROUNDS_KEPT) return;
  const first = new Map(L.map(([id, x]) => [x.k, id])), last = new Set();
  L.forEach(([id, x], i) => { const set = `${x.k} ${x.id ?? x.g ?? ''}`; if (i >= ROUNDS_KEPT && last.has(set) && first.get(x.k) !== id) delete state.rounds[id]; last.add(set); });
}
// Sorted by kind once for each page that is drawn: Practice and Tests ask more than a hundred times, and after a year there are 2,000 rounds.
let kinds = null, of = null;
export const roundsOf = k => {
  if (!kinds || of !== state.rounds) {
    kinds = new Map(); of = state.rounds; queueMicrotask(() => { kinds = of = null; });
    for (const x of Object.values(of).sort((a, b) => a.at - b.at)) { const L = kinds.get(x.k); if (L) L.push(x); else kinds.set(x.k, [x]); }
  }
  return [...(kinds.get(k) || [])];
};

// ---------- Everything the learner has met: course words, sentences they built, scenes they finished ----------
export function knownItems() {
  const seen = new Set(); const out = [];
  const add = it => { const key = it.fr.toLowerCase().replace(/[\s?!.…]+$/, ''); if (seen.has(key)) return; seen.add(key); out.push({ ...it, n: it.fr.replace(/\(.*?\)/g, '').replace(/\s*[?!.…]+/g, ' ').trim().split(/\s+/).length }); };
  wordLessons().filter(l => lessonDone(l.id)).forEach(l => l.items.forEach(it => add({ ...it, lesson: l.id })));
  (C.v2.middle?.lessons || []).filter(l => state.zero[l.id]).forEach(l => l.items.forEach(it => add({ ...it, lesson: l.id })));
  (C.v2.blocks?.blocks || []).filter(b => !fromZero() || state.build[b.id]).forEach(b => b.f.forEach(f => b.p.forEach(p => add({ fr: put(f[0], p[0]), en: put(f[1], p[1]), ask: f[1], piece: p[1], pieces: b.p.map(x => x[1]) }))));
  (C.v2.scenes?.scenes || []).filter(s => !fromZero() || state.scenes[s.id]).forEach(s => s.lines.forEach(l => add({ fr: l.fr, en: l.en, pron: l.pron })));
  return out;
}
// For the practice rounds: before the first lessons there is too little to ask about, so they use the words of the first three.
export function practiceItems(fits = () => true) {
  const known = knownItems().filter(fits); if (known.length >= 8) return known;
  const have = new Set(known.map(x => x.fr));
  return [...known, ...wordLessons().slice(0, 3).flatMap(l => l.items.map(it => ({ ...it, lesson: l.id, n: it.fr.trim().split(/\s+/).length }))).filter(it => !have.has(it.fr) && fits(it))];
}
