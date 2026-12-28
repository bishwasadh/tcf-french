// Every line in the picture lists names a drawing that exists, no word stands there twice, and two words of one small group never share a picture.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { deckPicture, object, thumb, wordArt, wordThumb, TINT } from '../../../js/art.js'; import { TALK_WORDS } from '../../../js/art-talk.js'; import { MORE_WORDS } from '../../../js/art-more.js'; import { CARD_WORDS } from '../../../js/art-cards.js';
const D = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../../data/v2/'), json = f => JSON.parse(fs.readFileSync(D + f + '.json', 'utf8'));
let n = 0, bad = 0; const ok = (x, s) => { n++; if (!x) { bad++; console.log('BAD', s); } };
const none = object('there is no such drawing'), photos = json('photos').of;      // a thing may have only a photo
for (const [name, list] of [['art-talk.js', TALK_WORDS], ['art-more.js', MORE_WORDS], ['art-cards.js', CARD_WORDS]]) {
  const seen = new Set();
  for (const line of list.split('\n')) { const [k, ...W] = line.split('|'), [o, t] = k.replace(/:\S+/, '').split(' '); ok(W.length && (o === 'bubble' || photos[o] || object(o, {}) !== none), `${name}: no drawing "${o}"`); ok(TINT[t], `${name}: no color "${t}"`); for (const w of W) { ok(!seen.has(w), `${name}: twice "${w}"`); seen.add(w); } if (name === 'art-talk.js') for (const w of W) ok(wordArt({ fr: w, en: '' }), 'no picture for ' + w); }
}
let have = 0, all = 0;
for (const t of json('themes').themes) for (const g of ['need', 'good', 'but']) { const A = t[g].map(([fr, en]) => wordThumb({ fr, en })); all += A.length; have += A.filter(Boolean).length; const B = A.filter(Boolean); ok(new Set(B).size === B.length, `theme ${t.id} ${g}: two words with the same picture`); }
ok(have >= all * .95, `words by theme with a picture: ${have} of ${all}`);
for (const s of [thumb('sad', 'teal'), thumb('langs', 'blue')]) ok(!/undefined|NaN/.test(s), 'a drawing with a hole in it');
for (const line of TALK_WORDS.split('\n')) { const [o, t] = line.split('|')[0].split(' '); ok(!/undefined|NaN/.test(thumb(o, t)), 'a hole in ' + o); }
for (const line of CARD_WORDS.split('\n')) { const [o, t] = line.split('|')[0].replace(/:\S+/, '').split(' '); if (o !== 'num') ok(!/undefined|NaN|\[object/.test(thumb(o, t)), 'a hole in ' + o); }
// The words of the cards: most things you can see have a picture, however the card writes the word, and a word with two meanings shows none that is wrong.
const W = ['words', 'v2/exam-words', 'v2/core-words'].flatMap(f => JSON.parse(fs.readFileSync(D + '../' + f + '.json', 'utf8')).words), seenW = W.filter(w => wordArt(w)).length; ok(seenW > 990, `word cards with a picture: ${seenW} of ${W.length}`);
for (const [fr, en, o] of [["l'épicerie (f.)", 'grocery store', 'shop'], ['parler — je parle', 'to speak — I speak', 'talk'], ['le/la dentiste', 'dentist', 'tooth'], ['avoir mal à…', 'to hurt', 'headache'], ['le feu (de circulation)', 'traffic light', 'lights'], ['la carte', 'map, card', 'map'], ['la pêche', 'fishing; a peach', 'fish'], ["l'entrée", 'the starter', 'salad'], ['deuxième', 'second', 'num']]) ok(wordArt({ fr, en })?.[0] === o, `${fr} = ${en}: ${wordArt({ fr, en })?.[0]} and not ${o}`);
for (const [fr, en] of [['la carte', 'menu'], ['une pêche', 'a peach'], ["l'entrée", 'the entrance'], ['voler', 'to fly']]) ok(!wordArt({ fr, en }), `${fr} = ${en} shows a wrong picture`);
const deck = deckPicture(['oui', 'non', 'un livre', 'une table', 'une voiture'].map(fr => ({ fr, en: '' })));
ok((deck.match(/class="pop"/g) || []).length === 3 && !/undefined|NaN/.test(deck), 'the hand of waiting words'); ok(deckPicture([{ fr: 'oui', en: 'yes' }]) === '', 'no hand of cards without three pictures');
// the sum on the calculator fits its small screen (44 wide), and an answer bar has one sign, the round one that look.css draws
const [, size, sum] = object('calc').match(/font-size="([\d.]+)"[^>]*>([^<]+)</); ok(sum.length * size * .62 < 42, `the sum ${sum} is too wide for the calculator`);
const { readdirSync, readFileSync } = await import('node:fs'), dir = new URL('../../../js/', import.meta.url);
for (const f of readdirSync(dir)) if (f.endsWith('.js')) ok(!/class="msg">[^`]{0,40}[✓✗]/.test(readFileSync(new URL(f, dir), 'utf8')), `${f}: a second sign in the answer bar`);
// The places behind things (js/art-sets.js): a grammar word stands on a thing it fits on, neighbours differ, and nothing is drawn with a broken number.
{ const { stopPicture, picture, TINT } = await import('../../../js/art.js'); const G = json('grammar').lessons.map(l => stopPicture({ kind: 'grammar', id: l.id }, { foot: true })), looks = new Set(Object.keys(TINT).flatMap(t => ['mug', 'book', 'bus', 'key', 'leaf', 'lamp', 'phone'].map(o => picture([['flat', t], [o, 200, 150, 1.6]]).split('<ellipse')[0])));
  ok(!G.some(x => /undefined|NaN|Infinity/.test(x)), 'a picture of a grammar lesson has a broken number'); ok(looks.size >= 30, `only ${looks.size} different places`); ok(new Set(G).size > 60, `only ${new Set(G).size} different grammar pictures`); }
console.log(`${n} checks, ${have} of ${all} theme words have a picture: ${bad ? bad + ' BAD' : 'PASS'}`); process.exit(bad ? 1 : 0);
