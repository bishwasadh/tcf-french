// TCF Canada scoring. Listening and reading: 39 questions worth 0-699, harder questions worth more.
// The official exam does not publish points per question; these are our estimate.
// Points per question by level (4 A1, 6 A2, 9 B1, 10 B2, 6 C1, 4 C2 = 699).
export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
export const POINTS = { A1: 3, A2: 9, B1: 15, B2: 21, C1: 26, C2: 33 };
export const MOCK_LAYOUT = { A1: 4, A2: 6, B1: 9, B2: 10, C1: 6, C2: 4 };

// NCLC from TCF Canada scores (IRCC equivalency table).
const TABLE = {
  listening: [[549, 10], [523, 9], [503, 8], [458, 7], [398, 6], [369, 5], [331, 4]],
  reading:   [[549, 10], [524, 9], [499, 8], [453, 7], [406, 6], [375, 5], [342, 4]],
  out20:     [[16, 10], [14, 9], [12, 8], [10, 7], [7, 6], [6, 5], [4, 4]],
};
export function nclc(skill, score) {
  if (score == null || isNaN(score)) return null;
  const t = skill === 'listening' ? TABLE.listening : skill === 'reading' ? TABLE.reading : TABLE.out20;
  for (const [min, lvl] of t) if (score >= min) return lvl;
  return score > 0 ? 3 : 0; // below NCLC 4
}
// The next level up and the score it needs, or null at NCLC 10.
export function nextLevel(skill, score) {
  const t = TABLE[skill] || TABLE.out20; const up = t.filter(([min]) => score < min).pop();
  return up ? { min: up[0], level: up[1] } : null;
}
// Where a score sits on a scale of eight equal steps (below 4, then 4 to 10), from 0 to 1. For the gauge.
export function levelPlace(skill, score) {
  const cut = [0, ...(TABLE[skill] || TABLE.out20).map(x => x[0]).reverse(), MAX[skill] + 1]; const i = Math.max(0, cut.findIndex(c => score < c) - 1);
  return Math.min(1, (i + (score - cut[i]) / (cut[i + 1] - cut[i])) / 8);
}
export const TARGET = { listening: { 5: 369, 7: 458 }, reading: { 5: 375, 7: 453 }, writing: { 5: 6, 7: 10 }, speaking: { 5: 6, 7: 10 } };
export const MAX = { listening: 699, reading: 699, writing: 20, speaking: 20 };

export function mockScore(items, answers) {
  let s = 0;
  items.forEach((it, i) => { if (answers[i] === it.a) s += POINTS[it.lvl]; });
  return s;
}

// Placement: estimate a 0-699 score from accuracy at each level tested.
export function estimateFromLevels(results) {
  // results: [{lvl, ok}]
  const acc = {};
  for (const l of LEVELS) {
    const r = results.filter(x => x.lvl === l);
    if (r.length) acc[l] = r.filter(x => x.ok).length / r.length;
  }
  const top = acc.B2 ?? acc.B1 ?? 0;
  acc.C1 = acc.C1 ?? top * 0.5; acc.C2 = acc.C2 ?? top * 0.3;
  let s = 0;
  for (const l of LEVELS) s += (acc[l] ?? 0) * MOCK_LAYOUT[l] * POINTS[l];
  return Math.round(s);
}

export function nclcLabel(n) { return n == null ? '—' : n < 4 ? 'below 4' : n >= 10 ? '10+' : String(n); }
