// The small pieces of a word: "pour" is for, "boire" is to drink, so "un pourboire" is a tip. The owner liked the lesson that did this with "bonsoir" (2026-12-24).
// Source tools/pieces-src.txt, data data/v2/pieces.json. Shown on word cards, in the sets of eight, in the lessons and in the dictionary.
import { C } from './content.js';
import { esc } from './ui.js';

const bare = s => s.split(' — ')[0].toLowerCase().replace(/’/g, "'").replace(/ \([^)]*\)$/, '').replace(/^(?:une?|des|du|de la|les?|la|l'|de l'|se|s') ?/, '').trim();
let from, byBare;
export function piecesOf(fr) {
  const W = C.v2.pieces?.w; if (!W || !fr) return null; if (from !== W) { from = W; byBare = Object.fromEntries(Object.entries(W).map(([k, p]) => [bare(k), p])); }
  return W[fr.split(' — ')[0]] || byBare[bare(fr)] || null;
}
const lang = p => (p === 'aéro-' || p[0] !== '-' ? ' lang="fr"' : '');      // an ending alone is not a word a voice can say
// One quiet line under the meaning.
export const piecesHtml = fr => { const P = piecesOf(fr); return P ? `<p class="pieces"><span class="small muted">Pieces</span>${P.map(([p, en]) => `<span><b${lang(p)}>${esc(p)}</b> ${esc(en)}</span>`).join('')}</p>` : ''; };
// For a question: only when two pieces or more make the word, so one of them alone does not give it away.
export const bitsHtml = fr => { const P = piecesOf(fr); return P && P.length > 1 ? `<p class="bits">${P.map(([p, en]) => `<span><b${lang(p)}>${esc(p)}</b> is ${esc(en)}</span>`).join('')}</p>` : ''; };
