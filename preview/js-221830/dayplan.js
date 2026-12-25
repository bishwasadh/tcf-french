// A day of the plan that fits the time the learner has. planFor() in app.js lists everything that could be done today; fitDay() keeps what fits and
// marks the rest with more = true (the home screen shows it under "If you have more time"). Nothing is taken out.
// What was not done for the longest time comes first, so every part of the exam comes back within a few days, also with one hour a day.
export const LENGTHS = [[30, '30 minutes'], [60, '1 hour'], [90, '1 hour and a half'], [120, '2 hours'], [180, '3 hours']];
export const USUAL = 120, SPARE = 5;                     // minutes; a day may be five minutes longer
// What a thing counts when the day is put together. The real minutes change while you work (fewer cards wait, a set is done); with a fixed number the list stays the same all day.
const SIZE = { words: 10, listening: 12, reading: 12, speaking: 12 };
const DAILY = ['words', 'middle', 'listening'], EXAM = ['mockLR', 'mockWS', 'test', 'timed'];      // every day (with two hours, the grammar lesson too) · a test on its day is never left out
// blocks = [{ id, min, done }] · limit in minutes · since(id) = days since this was done last, today not counted
export function fitDay(blocks, limit = USUAL, since = () => 9) {
  let sum = 0; const keep = new Set(), size = b => SIZE[b.id] || b.min, take = b => { keep.add(b); sum += size(b); };
  const must = b => EXAM.includes(b.id) || b.id === 'words' || (limit >= 60 && DAILY.includes(b.id)) || (limit >= 120 && b.id === 'grammar');
  blocks.filter(must).forEach(take);
  blocks.filter(b => !must(b)).map((b, i) => [b, i, Math.min(9, since(b.id))]).sort((a, b) => b[2] - a[2] || a[1] - b[1]).forEach(([b]) => { if (sum + size(b) <= limit + SPARE) take(b); });
  for (const b of blocks) b.more = !keep.has(b);
  return blocks;
}
export const inHours = m => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`);
