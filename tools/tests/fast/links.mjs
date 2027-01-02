// "How to say it" next to other words: les amis = layz, neuf heures = nuhv, never les haricots = layz. Takes the rule out of js/say.js and runs it on real words.
import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(import.meta.dirname, '../../..'), src = fs.readFileSync(ROOT + '/js/say.js', 'utf8'), py = fs.readFileSync(ROOT + '/tools/phon_join.py', 'utf8');
const P = JSON.parse(fs.readFileSync(ROOT + '/data/v2/phon.json')), phon = w => P.w[w] || null, cut = (a, b) => src.slice(src.indexOf(a), src.indexOf(b));
const byWord = new Function('phon', cut('const tokens = fr', 'export function wordByWord') + '; return byWord;')(phon);
let bad = 0; const is = (fr, want) => { const got = byWord(fr); if (got !== want) { bad++; console.log('BAD', fr, '|', got, '| should be', want); } };
is('les amis', 'layz ah-MEE'); is('Les enfants, ils aident.', 'layz ahn-FAHN eelz ehd'); is('un ami et un enfant', 'uhnn ah-MEE ay uhnn ahn-FAHN'); is('chez nous, il', 'shay noo eel');
is('nous et vous', 'noo ay voo'); is('vos yeux', 'vohz yuh'); is('dans un sac', 'dahnz uhn sahk'); is('quand on parle', 'kahnt ohn pahrl'); is('neuf heures', 'nuhv uhr'); is('à dix heures', 'ah deez uhr'); is('dix minutes', 'dee mee-NÜT'); is('six', 'sees');
is('tous les jours', 'too lay zhoor'); is('en plus, un ami', 'ahn plüs uhnn ah-MEE'); is('plus agréable', 'plüz ah-gray-AHBL'); is('vas-y', 'vah-ZEE'); is('Dort-il ?', 'dohr-TEEL');
for (const w of ['haut', 'hockey', 'onze', 'huit']) if (P.w[w] && /^\S*z /.test(byWord('les ' + w))) { bad++; console.log('BAD', 'les ' + w, byWord('les ' + w)); }
is('vingt ans', 'vant ahn'); is('vingt et un', 'vant ay uhn'); is('Comment allez-vous ?', 'koh-MAHNt ah-lay-VOO'); is('Comment est-il ?', 'koh-MAHN eh-TEEL'); is('tout à coup', 'toot ah koo'); is('tout et rien', 'too ay ryan'); is('eux autres', 'uhz ohtr'); is('trente-deux ans', 'trahnt-DUHz ahn'); is('Tu as raison.', 'tü ah reh-ZOHN'); is('je me sens bien', 'zhuh muh sahn byan'); is('Moins vingt ? Oh non !', 'mwan van oh nohn'); is('un bon à', 'uhn bohn ah');
// One word shows one line everywhere: the app's own line wins over one written by hand.
{ const line = new Function('phon', 'byWord', 'spelled', src.slice(src.indexOf('export function soundLine'), src.indexOf('export function pronHtml')).replace('export ', '') + '; return soundLine;')(phon, byWord, s => s);
  for (const [fr, hand, want] of [['le soleil', 'luh soh-LAY', 'luh soh-LEHY'], ['une maison', 'ün may-ZOHN', 'ün meh-ZOHN'], ['quatre', 'KAT-ruh', 'KAHTR'], ['le client / la cliente', 'x', 'luh klee-AHN / lah klee-AHNT'], ["l'uniforme (m.)", 'x', 'lü-nee-FOHRM'], ['un xyzzy', 'uhn ZIH-zee', 'uhn ZIH-zee'], ['é', 'ay', 'ay']]) if (line(fr, hand) !== want) { bad++; console.log('BAD', fr, '|', line(fr, hand), '| should be', want); }
}
// A sentence with digits: the numbers are read, too.
{ const numbers = new Function('phon', src.slice(src.indexOf('export const U ='), src.indexOf('const nep = ')).replace(/export /g, '') + '; return spelled;')(phon);
  for (const [a, b] of [["J'ai 30 ans.", "J'ai trente ans."], ['le 1er mai', 'le premier mai'], ['à 10 h 30', 'à dix heures trente'], ['à 1 h', 'à une heure'], ['à 21 h', 'à vingt et une heures'], ['à 14 h 01', 'à quatorze heures une'], ['à 11 h 11', 'à onze heures onze'], ['25 $ et 50 %', 'vingt-cinq dollars et cinquante pour cent'], ['en 1960', 'en mille neuf cent soixante'], ['97 pages', 'quatre-vingts dix-sept pages'], ['huit heures', 'huit heures']]) if (numbers(a) !== b) { bad++; console.log('BAD', a, '|', numbers(a), '| should be', b); } }
// The app and the tool that makes the Devanagari lines must link the same words.
const L = JSON.stringify(['les des aux ces mes tes ses nos vos leurs nous vous ils elles chers deux trois dans sans chez très plus', 'un en on mon ton son', 'est quand vingt cent grand', 'petits grands gros bons beaux nouveaux vieux mauvais premiers derniers prochains anciens plusieurs'].map(x => src.includes(`'${x}'`) && py.includes(`'${x}'`))); if (/false/.test(L)) { bad++; console.log('BAD the lists in js/say.js and tools/phon_join.py differ', L); }
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
