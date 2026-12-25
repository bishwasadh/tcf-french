// Understanding a typed or spoken question in the two-way talks (talks.js): what is it about, and how was it asked? No screen here, so the tests can use it.
export const plain = s => ' ' + (s.toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[a-z0-9]+/g) || []).join(' ') + ' ';
// "Combien" alone asks for the price. "Combien de (enfants, temps, jours)" counts something, so it never counts for a price, a rent or a pay.
const COUNTS = / combien (?:de|d) (?!argent |dollars? |frais |l |la )/, MONEY = /^(prix|coute|tarif|loyer|salaire)$/;
// Which thing is this question about? The longest key word wins; something not asked yet wins a tie. Same rules as tools/build_talks.py.
export function match(t, said, open) {
  const s = plain(said), counts = COUNTS.test(s); let best = 0, at = -1;
  t.goals.forEach((g, k) => { const not = counts && g.keys.some(a => MONEY.test(a[0])), v = g.keys.filter(a => a.every(y => s.includes(' ' + y)) && !(not && a.some(y => y.includes('combien')))).reduce((n, a) => n + Math.max(...a.map(y => y.length)), 0) + (open.has(k) ? .5 : 0); if (v >= 1 && v > best) { best = v; at = k; } });
  return at;
}
// The ways to ask that the learner used. In the exam six questions with six different beginnings sound much better than six times "est-ce que".
export const WAYS = [['combien', /\bcombien\b/], ['quand', /\bquand\b/], ['où', /(^|[^\p{L}])où(?!\p{L})|^ou est/u], ['comment', /\bcomment\b/], ['pourquoi', /\bpourquoi\b/], ['qui', /(^|\b(?:avec|chez|pour|à|de) )qui\b/], ['quel, quelle', /\bquel(le)?s?\b/], ['qu\'est-ce que', /qu'est[- ]ce qu/], ['est-ce que', /(^|[^'’])est[- ]ce qu/]];
export const waysIn = said => WAYS.filter(([, rx]) => said.some(s => rx.test(s.toLowerCase().replace(/’/g, "'").trim()))).map(w => w[0]);
