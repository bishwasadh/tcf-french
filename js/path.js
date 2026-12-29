// Where the learner is on the path. Someone starting from zero moves through three steps:
//   0  "Start from zero" course (alphabet, sounds, first words, first sentences)
//   1  First practice: only A1 questions, short grammar, repeat-after-me
//   2  Full TCF plan: all levels, speaking, writing, full mock tests (planFor in app.js says when)
// state.path: null or 'zero' = start from zero · 'some' = already knows some French (goes straight to step 2).
import { state, save, today } from './store.js';
import { C } from './content.js';

export const NEED = { listening: 40, reading: 25 };   // A1 questions to finish before step 2
const LV = { A1: 0, A2: 1, B1: 2, B2: 3 };
export const zeroLessons = () => C.v2.zero?.lessons || [];
export const fromZero = () => state.path !== 'some' && zeroLessons().length > 0;
export const zeroDone = () => zeroLessons().filter(l => state.zero[l.id]).length;
// Lessons that came later (5.159.0). Who had finished the course before stays finished: they are open in the list, but they don't send anybody back to the start.
const LATER = ['z41', 'z42', 'z43', 'z44', 'z45'];
export const nextZero = () => { const L = zeroLessons().filter(l => !state.zero[l.id]); return L.every(l => LATER.includes(l.id)) ? null : L[0]; };
export const a1Done = skill => C[skill].filter(x => x.lvl === 'A1' && state.done[x.id]).length;

export function stage() {
  if (!fromZero()) return 2;
  if (state.stage2At) return 2;
  if (nextZero()) return 0;
  if (a1Done('listening') < NEED.listening || a1Done('reading') < NEED.reading) return 1;
  state.stage2At = today(); save();
  return 2;
}
// The day the full plan began (used for the week-12 checkpoint).
export const planStart = () => (fromZero() ? state.stage2At || today() : state.createdAt);
// Easy questions first for someone who started from zero.
export function practicePool(pool) {
  if (!fromZero()) return pool;
  if (stage() < 2) return pool.filter(x => x.lvl === 'A1');
  return pool.slice().sort((a, b) => LV[a.lvl] - LV[b.lvl]);
}
