// Every line in the picture lists names a drawing that exists, no word stands there twice, and two words of one small group never share a picture.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { deckPicture, object, thumb, wordArt, wordThumb, TINT } from '../../../js/art.js'; import { TALK_WORDS } from '../../../js/art-talk.js'; import { MORE_WORDS } from '../../../js/art-more.js';
const D = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../../data/v2/'), json = f => JSON.parse(fs.readFileSync(D + f + '.json', 'utf8'));
let n = 0, bad = 0; const ok = (x, s) => { n++; if (!x) { bad++; console.log('BAD', s); } };
const none = object('there is no such drawing');
for (const [name, list] of [['art-talk.js', TALK_WORDS], ['art-more.js', MORE_WORDS]]) {
  const seen = new Set();
  for (const line of list.split('\n')) { const [k, ...W] = line.split('|'), [o, t] = k.split(' '); ok(W.length && (o === 'bubble' || object(o, {}) !== none), `${name}: no drawing "${o}"`); ok(TINT[t], `${name}: no color "${t}"`); for (const w of W) { ok(!seen.has(w), `${name}: twice "${w}"`); seen.add(w); } if (name === 'art-talk.js') for (const w of W) ok(wordArt({ fr: w, en: '' }), 'no picture for ' + w); }
}
let have = 0, all = 0;
for (const t of json('themes').themes) for (const g of ['need', 'good', 'but']) { const A = t[g].map(([fr, en]) => wordThumb({ fr, en })); all += A.length; have += A.filter(Boolean).length; const B = A.filter(Boolean); ok(new Set(B).size === B.length, `theme ${t.id} ${g}: two words with the same picture`); }
ok(have >= all * .95, `words by theme with a picture: ${have} of ${all}`);
for (const s of [thumb('sad', 'teal'), thumb('langs', 'blue')]) ok(!/undefined|NaN/.test(s), 'a drawing with a hole in it');
for (const line of TALK_WORDS.split('\n')) { const [o, t] = line.split('|')[0].split(' '); ok(!/undefined|NaN/.test(thumb(o, t)), 'a hole in ' + o); }
const deck = deckPicture(['oui', 'non', 'un livre', 'une table', 'une voiture'].map(fr => ({ fr, en: '' })));
ok((deck.match(/class="pop"/g) || []).length === 3 && !/undefined|NaN/.test(deck), 'the hand of waiting words'); ok(deckPicture([{ fr: 'oui', en: 'yes' }]) === '', 'no hand of cards without three pictures');
// the sum on the calculator fits its small screen (44 wide), and an answer bar has one sign, the round one that look.css draws
const [, size, sum] = object('calc').match(/font-size="([\d.]+)"[^>]*>([^<]+)</); ok(sum.length * size * .62 < 42, `the sum ${sum} is too wide for the calculator`);
const { readdirSync, readFileSync } = await import('node:fs'), dir = new URL('../../../js/', import.meta.url);
for (const f of readdirSync(dir)) if (f.endsWith('.js')) ok(!/class="msg">[^`]{0,40}[✓✗]/.test(readFileSync(new URL(f, dir), 'utf8')), `${f}: a second sign in the answer bar`);
console.log(`${n} checks, ${have} of ${all} theme words have a picture: ${bad ? bad + ' BAD' : 'PASS'}`); process.exit(bad ? 1 : 0);
