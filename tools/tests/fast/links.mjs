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
// The app and the tool that makes the Devanagari lines must link the same words.
const L = JSON.stringify(['les des aux ces mes tes ses nos vos leurs nous vous ils elles chers deux trois dans sans chez très plus', 'un en on mon ton son', 'est quand'].map(x => src.includes(`'${x}'`) && py.includes(`'${x}'`))); if (/false/.test(L)) { bad++; console.log('BAD the lists in js/say.js and tools/phon_join.py differ', L); }
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
