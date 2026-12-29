// Charts: the alphabet, the vowels, and small grammar tables. Tap anything to hear it, or press Play and repeat after
// each one: the one you hear grows, the others step back. The recordings are real people (data/v2/human.json); the few
// lines that only have a computer voice say so on the screen.
// Hints: "zh" is the s in measure, "ü" is ee with round lips. Nepali: झ़ = zh, ज़ = z.
import { pageThumb, wordThumb } from './art.js';
import { state, save } from './store.js';
import { C } from './content.js';
import { speak, stop, atPace, heard } from './speech.js';
import { $, esc, render, onLeave, shuffle, toast } from './ui.js';
import { icon } from './icons.js';
import { speedHtml, nosed } from './say.js';
import { ding } from './ding.js';
import { watch } from './wave.js';
import { flip } from './motion.js';
import { saveRound } from './learn.js';
import { stage as levelNow } from './path.js';

// key, English hint, Nepali hint, the name in human.json, [word, the part that has the sound, meaning, English, Nepali], tip, second word
const W = (fr, part, en, say, ne) => ({ fr, part, en, say, ne });
const L = (k, en, ne, snd, word, tip = '', word2 = null) => ({ k, en, ne, snd, word, tip, word2 });
export const LETTERS = [
  L('A', 'ah', 'आ', 'a', W('un arbre', 'a', 'a tree', 'uhn-NARBR', 'अँनार्ब्र्')),
  L('B', 'bay', 'बे', 'bé', W('une balle', 'b', 'a ball', 'ün BAHL', 'युन् बाल्')),
  L('C', 'say', 'से', 'cé', W('une cerise', 'c', 'a cherry', 'ün suh-REEZ', 'युन् सरिज़्'), 'Before e and i, c sounds like s. Before a, o and u it sounds like k.', W('un café', 'c', 'a coffee', 'uhn kah-FAY', 'अँ काफे')),
  L('D', 'day', 'दे', 'dé', W('un drapeau', 'd', 'a flag', 'uhn drah-POH', 'अँ द्रापो'), 'Tongue on the teeth: द, not ड.'),
  L('E', 'uh', 'अ', 'e', W('un melon', 'e', 'a melon', 'uhn muh-LOHN', 'अँ मलोँ'), 'Like the u in “up”, but with round lips.'),
  L('F', 'eff', 'एफ्', 'effe', W('une fleur', 'f', 'a flower', 'ün FLUHR', 'युन् फ्लर्')),
  L('G', 'zhay', 'झ़े', 'gé', W('une girafe', 'g', 'a giraffe', 'ün zhee-RAHF', 'युन् झ़िराफ्'), '“zh” is the s in “measure”. Before a, o and u, g is hard, like ग.', W('un garçon', 'g', 'a boy', 'uhn gahr-SOHN', 'अँ गार्सोँ')),
  L('H', 'ahsh', 'आश्', 'ache', W('un hôpital', 'h', 'a hospital', 'uhn-noh-pee-TAHL', 'अँनोपिताल्'), 'The letter has a name, but at the start of a word it is silent.'),
  L('I', 'ee', 'इ', 'i', W('une île', 'î', 'an island', 'ü-NEEL', 'युनिल्'), 'Always इ, never “eye”.'),
  L('J', 'zhee', 'झ़ि', 'ji', W('un jardin', 'j', 'a garden', 'uhn zhahr-DAN', 'अँ झ़ार्देँ'), 'G and J feel swapped: G is “zhay”, J is “zhee”.'),
  L('K', 'kah', 'का', 'ka', W('un kangourou', 'k', 'a kangaroo', 'uhn kahn-goo-ROO', 'अँ काँगुरु')),
  L('L', 'ell', 'एल्', 'elle', W('une lune', 'l', 'a moon', 'ün LÜN', 'युन् ल्युन्')),
  L('M', 'em', 'एम्', 'emme', W('une maison', 'm', 'a house', 'ün meh-ZOHN', 'युन् मेज़ोँ')),
  L('N', 'en', 'एन्', 'enne', W('un nuage', 'n', 'a cloud', 'uhn nü-AHZH', 'अँ न्युआझ़्')),
  L('O', 'oh', 'ओ', 'o', W('une moto', 'o', 'a motorcycle', 'ün moh-TOH', 'युन् मोतो')),
  L('P', 'pay', 'पे', 'pé', W('une pomme', 'p', 'an apple', 'ün POHM', 'युन् पोम्'), 'No puff of air: पे, not फे.'),
  L('Q', 'kü', 'क्यु', 'ku', W('quatre', 'qu', 'four', 'KAHTR', 'कात्र्'), 'Say “kee” with your lips in a circle. In words, qu sounds like k.'),
  L('R', 'air', 'एर्', 'erre', W('rouge', 'r', 'red', 'ROOZH', 'रुझ़्'), 'The r comes from the back of the throat, like a soft gargle.'),
  L('S', 'ess', 'एस्', 'esse', W('le soleil', 's', 'the sun', 'luh soh-LEHY', 'ल सोलेय्')),
  L('T', 'tay', 'ते', 'té', W('une table', 't', 'a table', 'ün TAHBL', 'युन् ताब्ल्'), 'Tongue on the teeth: त, not ट.'),
  L('U', 'ü', 'यु', 'u', W('un mur', 'u', 'a wall', 'uhn MÜR', 'अँ म्युर्'), 'Say “ee”, keep your tongue there, and make your lips round. English has no such sound, and यु is only close.'),
  L('V', 'vay', 'भे', 'vé', W('un vélo', 'v', 'a bike', 'uhn vay-LOH', 'अँ भेलो'), 'Teeth on the lower lip, like an English v.'),
  L('W', 'doo-bluh vay', 'दुब्ल् भे', 'double vé', W('un kiwi', 'w', 'a kiwi', 'uhn kee-WEE', 'अँ किवि'), 'The name means “double V”. Few French words have it.'),
  L('X', 'eeks', 'इक्स्', 'ixe', W('un taxi', 'x', 'a taxi', 'uhn tahk-SEE', 'अँ ताक्सि')),
  L('Y', 'ee grek', 'इ ग्रेक्', 'i grec', W('un stylo', 'y', 'a pen', 'uhn stee-LOH', 'अँ स्तिलो'), 'The name means “Greek I”. In a word it often sounds like इ.'),
  L('Z', 'zed', 'ज़ेद्', 'zède', W('un zèbre', 'z', 'a zebra', 'uhn ZEHBR', 'अँ ज़ेब्र्')),
];
// The same letters by the sound of their names. Easier to remember than A to Z.
export const FAMILIES = [['They end in “ay” ए', 'BCDGPTV'], ['They have “ah” आ', 'AHK'], ['They have “ee” इ', 'IJXY'], ['They start with “eh” ए', 'FLMNRS'], ['One of a kind', 'EOQUWZ']];
// The vowels: how a sound is WRITTEN and how it is SAID are kept apart, everywhere on the page.
// key, what is written on the tile, English hint, Nepali hint, sound, the ways to write it: [spelling, word], tip.
// The 16 sounds and their spellings follow the Office québécois de la langue française ("Les voyelles phonétiques"); oi is a glide and a vowel; the long ê is from descriptions of Quebec French.
// Example words were chosen for Quebec: "chat" ends in the deep â there, so it is not an example of a; "plume" has a relaxed u, so u has "tortue".
const V = (k, b, en, ne, snd, ways, tip = '') => ({ k, b, en, ne, snd, ways: ways.map(([w, x]) => ({ w, ...x })), word: ways[0][1], tip });
export const VOWEL_LETTERS = [
  V('A', 'a', 'ah', 'आ', 'a', [['a', W('une patte', 'a', 'a paw', 'ün PAHT', 'युन् पात्')], ['à', W('à midi', 'à', 'at noon', 'ah mee-DEE', 'आ मिदि')], ['â', W('des pâtes', 'â', 'pasta', 'day PAHT', 'दे पाऽत्')]], 'à sounds the same as a. â is deeper and longer.'),
  V('E', 'e', 'uh', 'अ', 'e', [['e', W('un genou', 'e', 'a knee', 'uhn zhuh-NOO', 'अँ झ़नु')], ['é', W('une école', 'é', 'a school', 'ü-nay-KOHL', 'युनेकोल्')], ['è', W('un zèbre', 'è', 'a zebra', 'uhn ZEHBR', 'अँ ज़ेब्र्')], ['ê', W('fête', 'ê', 'party, holiday', 'FEHT', 'फेऽत्')], ['ë', W('Noël', 'ë', 'Christmas', 'noh-EHL', 'नोएल्')]], 'The mark on top changes the sound. A plain e at the end of a longer word is usually silent.'),
  V('I', 'i', 'ee', 'इ', 'i', [['i', W('un taxi', 'i', 'a taxi', 'uhn tahk-SEE', 'अँ ताक्सि')], ['î', W('une île', 'î', 'an island', 'ü-NEEL', 'युनिल्')], ['ï', W('du maïs', 'ï', 'corn', 'dü mah-EES', 'द्यु माइस्')]], 'Always इ, never “eye”. The marks do not change the sound.'),
  V('O', 'o', 'oh', 'ओ', 'o', [['o', W('un piano', 'o', 'a piano', 'uhn pyah-NOH', 'अँ प्यानो')], ['ô', W('tantôt', 'ô', 'later, or earlier today', 'tahn-TOH', 'ताँतो')]], 'In many words a plain o is more open: see the second o below.'),
  V('U', 'u', 'ü', 'यु', 'u', [['u', W('une tortue', 'u', 'a turtle', 'ün tohr-TÜ', 'युन् तोर्त्यु')], ['ù', W('où', 'où', 'where', 'OO', 'उ')]], 'Say “ee” with round lips. The mark ù is only in one word: où.'),
  V('Y', 'y', 'ee', 'इ', 'i', [['y', W('un stylo', 'y', 'a pen', 'uhn stee-LOH', 'अँ स्तिलो')], ['y + vowel', W('les yeux', 'y', 'the eyes', 'lay ZYUH', 'ले ज़्य')]], 'Yes, y is a vowel in French. It sounds just like i. Before another vowel it sounds like the y in “yes”.'),
];
export const VOWEL_SOUNDS = [
  V('a', 'a', 'ah', 'आ', 'a', [['a', W('une patte', 'a', 'a paw', 'ün PAHT', 'युन् पात्')], ['à', W('à midi', 'à', 'at noon', 'ah mee-DEE', 'आ मिदि')]], 'Short, at the front of the mouth.'),
  V('â', 'â', 'aah, deep', 'आऽ', '+â', [['â', W('des pâtes', 'â', 'pasta', 'day PAHT', 'दे पाऽत्')], ['a at the end', W('les bas', 'a', 'socks', 'lay BAH', 'ले बाऽ')]], 'Deep, from the back of the mouth, like “ah” at the doctor. In Quebec most words that end in a have it: chat, Canada.'),
  V('é', 'é', 'ay', 'ए', '+é', [['é', W('une école', 'é', 'a school', 'ü-nay-KOHL', 'युनेकोल्')], ['er', W('parler', 'er', 'to speak', 'pahr-LAY', 'पार्\u200dले')], ['ez', W('assez', 'ez', 'enough', 'ah-SAY', 'आसे')], ['es', W('les yeux', 'es', 'the eyes', 'lay ZYUH', 'ले ज़्य')]], 'Mouth nearly closed, as in एक. parler and parlez sound the same.'),
  V('è', 'è', 'eh', 'ए', '+è', [['è', W('un zèbre', 'è', 'a zebra', 'uhn ZEHBR', 'अँ ज़ेब्र्')], ['e', W('des lunettes', 'e', 'glasses', 'day lü-NEHT', 'दे ल्युनेत्')], ['ai', W('une maison', 'ai', 'a house', 'ün meh-ZOHN', 'युन् मेज़ोँ')], ['ei', W('la neige', 'ei', 'the snow', 'lah NEHZH', 'ला नेझ़्')], ['et', W('poulet', 'et', 'chicken', 'poo-LEH', 'पुले')]], 'Like the e in “bed”: ए with the mouth more open.'),
  V('ê', 'ê', 'eh, long', 'एऽ', '+ê', [['ê', W('fête', 'ê', 'party, holiday', 'FEHT', 'फेऽत्')]], 'The same as è, but long. Quebec keeps this difference.'),
  V('i', 'i', 'ee', 'इ', 'i', [['i', W('un taxi', 'i', 'a taxi', 'uhn tahk-SEE', 'अँ ताक्सि')], ['î', W('une île', 'î', 'an island', 'ü-NEEL', 'युनिल्')], ['y', W('un stylo', 'y', 'a pen', 'uhn stee-LOH', 'अँ स्तिलो')]], 'In Quebec it is short and relaxed in words like vite, like the i in “sit”.'),
  V('o', 'o', 'oh', 'ओ', 'o', [['o', W('un piano', 'o', 'a piano', 'uhn pyah-NOH', 'अँ प्यानो')], ['ô', W('tantôt', 'ô', 'later, or earlier today', 'tahn-TOH', 'ताँतो')], ['au', W('jaune', 'au', 'yellow', 'ZHOHN', 'झ़ोन्')], ['eau', W('un gâteau', 'eau', 'a cake', 'uhn gah-TOH', 'अँ गातो')]], 'Lips round and nearly closed.'),
  V('o2', 'o', 'o in “or”', 'ऑ', '+ò', [['o', W('une porte', 'o', 'a door', 'ün POHRT', 'युन् पोर्\u200dत्')]], 'The open o. The mouth opens more. It usually comes when you hear a consonant after it: porte, pomme.'),
  V('ou', 'ou', 'oo', 'उ', '+ou', [['ou', W('une souris', 'ou', 'a mouse', 'ün soo-REE', 'युन् सुरि')], ['où', W('où', 'où', 'where', 'OO', 'उ')], ['oû', W('coûter', 'oû', 'to cost', 'koo-TAY', 'कुते')]], 'Two letters, one sound: उ. Not the same as u.'),
  V('u', 'u', 'ü', 'यु', 'u', [['u', W('une tortue', 'u', 'a turtle', 'ün tohr-TÜ', 'युन् तोर्त्यु')]], 'Say “ee”, keep your tongue there, and make your lips round. यु is only close.'),
  V('eu', 'eu', 'uh, closed', 'अ', '+eu', [['eu', W('un feu', 'eu', 'a fire', 'uhn FUH', 'अँ फ')], ['œu', W('des œufs', 'œu', 'eggs', 'day-ZUH', 'दे ज़')]], 'Say “ay” with your lips in a circle.'),
  V('eu2', 'eu', 'u in “fur”', 'अ', '+œ', [['eu', W('une fleur', 'eu', 'a flower', 'ün FLUHR', 'युन् फ्लर्')], ['œu', W('une sœur', 'œu', 'a sister', 'ün SUHR', 'युन् सर्')]], 'The open eu. The mouth opens more. It usually comes when you hear a consonant after it: fleur, neuf.'),
  V('e', 'e', 'uh', 'अ', 'e', [['e', W('un genou', 'e', 'a knee', 'uhn zhuh-NOO', 'अँ झ़नु')]], 'Like the u in “up”, with round lips. At the end of a longer word it is usually silent.'),
];
export const VOWEL_NOSE = [
  V('an', 'an', 'ahn', 'आँ', '+an', [['an', W('un enfant', 'an', 'a child', 'uhn-nahn-FAHN', 'अँनाँफाँ')], ['en', W('les dents', 'en', 'the teeth', 'lay DAHN', 'ले दाँ')], ['am', W('la chambre', 'am', 'the bedroom', 'lah SHAHNBR', 'ला शाँब्र्')], ['em', W('décembre', 'em', 'December', 'day-SAHNBR', 'देसाँब्र्')]], 'Through the nose. Do not say the n.'),
  V('on', 'on', 'ohn', 'ओँ', '+on', [['on', W('un bouton', 'on', 'a button', 'uhn boo-TOHN', 'अँ बुतोँ')], ['om', W('le nom', 'om', 'the name', 'luh NOHN', 'ल नोँ')]], 'Through the nose. Do not say the n.'),
  V('in', 'in', 'a in bank', 'एँ', '+in', [['in', W('un lapin', 'in', 'a rabbit', 'uhn lah-PAN', 'अँ लापेँ')], ['ain', W('une main', 'ain', 'a hand', 'ün MAN', 'युन् मेँ')], ['im', W('un timbre', 'im', 'a stamp', 'uhn TANBR', 'अँ तेँब्र्')], ['ein', W('une peinture', 'ein', 'a painting', 'ün pan-TÜR', 'युन् पेँत्युर्')], ['ym', W('symptôme', 'ym', 'symptom', 'san-TOHM', 'सेँतोम्')], ['ien', W('un chien', 'en', 'a dog', 'uhn SHYAN', 'अँ श्येँ')]], 'The a of “bank”, through the nose. Do not say the n.'),
  V('un', 'un', 'uhn', 'अँ', 'un', [['un', W('brun', 'un', 'brown', 'BRUHN', 'ब्रँ')]], 'Through the nose. The word un means “a” or “one”. um sounds the same: parfum. Quebec keeps un and in apart: brun is not brin.'),
];
export const VOWEL_MORE = [
  V('oi', 'oi', 'wah', 'वा', '+oi', [['oi', W('une étoile', 'oi', 'a star', 'ü-nay-TWAHL', 'युनेत्वाल्')]], 'Two sounds that slide together: w and a.'),
];
export const VOWELS = [...VOWEL_LETTERS, ...VOWEL_SOUNDS, ...VOWEL_NOSE, ...VOWEL_MORE];
const VOWEL_PARTS = [['The 6 vowel letters', 'This is what you write. Tap one to see its marks.', VOWEL_LETTERS, 'six'], ['The 16 vowel sounds', 'This is what you say. One sound can be written in many ways. First 12 with the mouth:', VOWEL_SOUNDS.filter(x => x.k !== 'ê'), 'three'],
  ['', 'And 4 through the nose:', VOWEL_NOSE, 'four'], ['Good to know in Quebec', 'The long ê, and oi, which is two sounds in one.', [...VOWEL_SOUNDS.filter(x => x.k === 'ê'), ...VOWEL_MORE], 'three']];
const R = (fr, en, say, ne, tip = '') => ({ fr, en, say, ne, tip });
export const TABLES = [
  { id: 'a', name: 'A and the', intro: 'Every French noun is masculine or feminine. The small word in front shows which.', rows: [
    R('un arbre', 'a tree', 'uhn-NARBR', 'अँनार्ब्र्', 'un = a, masculine'), R('une table', 'a table', 'ün TAHBL', 'युन् ताब्ल्', 'une = a, feminine'), R('des lunettes', 'glasses', 'day lü-NEHT', 'दे ल्युनेत्', 'des = some, more than one'),
    R('le soleil', 'the sun', 'luh soh-LEHY', 'ल सोलेय्', 'le = the, masculine'), R('la tête', 'the head', 'lah TEHT', 'ला तेत्', 'la = the, feminine'), R("l'eau", 'the water', 'LOH', 'लो', "l' = the, before a vowel sound"), R('les yeux', 'the eyes', 'lay ZYUH', 'ले ज़्य', 'les = the, more than one')] },
  { id: 'i', name: 'I, you, he, she', rows: [
    R('je', 'I', 'ZHUH', 'झ़'), R('tu', 'you, to a friend', 'TÜ', 'त्यु'), R('il', 'he, it', 'EEL', 'इल्'), R('elle', 'she, it', 'EHL', 'एल्'), R('on', 'we, people', 'OHN', 'ओँ', 'Very common in everyday speech for “we”.'),
    R('nous', 'we', 'NOO', 'नु', 'The s is silent.'), R('vous', 'you, polite or several people', 'VOO', 'भु', 'The s is silent.'), R('ils', 'they', 'EEL', 'इल्', 'Sounds just like il.'), R('elles', 'they, only women', 'EHL', 'एल्', 'Sounds just like elle.')] },
  { id: 'be', name: 'To be: être', rows: [
    R('je suis', 'I am', 'zhuh SWEE', 'झ़ स्वि'), R('tu es', 'you are', 'tü EH', 'त्यु ए'), R('il est', 'he is', 'ee-LEH', 'इले'), R('elle est', 'she is', 'eh-LEH', 'एले'), R('on est', 'we are, people are', 'ohn-NEH', 'ओँने', 'Very common in everyday speech for “we are”.'),
    R('nous sommes', 'we are', 'noo SUM', 'नु सोम्'), R('vous êtes', 'you are', 'voo-ZEHT', 'भुज़ेत्', 'The s of vous wakes up and sounds like z.'), R('ils sont', 'they are', 'eel SOHN', 'इल् सोँ', 'Only women: elles sont.')] },
  { id: 'have', name: 'To have: avoir', rows: [
    R("j'ai", 'I have', 'ZHAY', 'झ़े'), R('tu as', 'you have', 'tü AH', 'त्यु आ'), R('il a', 'he has', 'ee-LAH', 'इला'), R('elle a', 'she has', 'eh-LAH', 'एला'), R('on a', 'we have, people have', 'ohn-NAH', 'ओँना'),
    R('nous avons', 'we have', 'noo-zah-VOHN', 'नुज़ाभोँ'), R('vous avez', 'you have', 'voo-zah-VAY', 'भुज़ाभे'), R('ils ont', 'they have', 'eel-ZOHN', 'इल्ज़ोँ', 'With a z sound: they have. With an s sound, ils sont: they are. Only women: elles ont.')] },
];

// ---------- Sound ----------
// One player for the whole page: iPhones let it go on by itself after the first tap.
const player = watch(new Audio()); player.preload = 'auto'; let ended = null, token = 0;
const human = () => C.v2.human || {};
const who = () => (state.settings.teacher === 'm' ? 'm' : 'w');
// A word has only the woman's recording, so the man's letters are followed by her words.
const urlOf = t => { const h = human(); for (const k of [who(), 'w']) if (h[k]?.files[t]) return h[k].dir + h[k].files[t]; return C.v2.lingualibre?.audio?.[t]?.url || null; };   // exact words only: "l'eau" must not play "eau"
// Sounds spoken long by the woman's or the man's computer voice ("~~é" in voices.json), because the real recordings of a single sound last a third of a second.
// A new long clip is used as soon as it is in voices.json. Only these files are passed over, so a remade clip (new file name) takes its place by itself:
// the woman's è, o, on, gé, ache and erre last no longer than the real person saying the same, so the real person is better.
const SKIP = ['8fc3b89bfa', '23515b1ada', 'a6795a3e25', '22716af130', 'bf64f552d9', '6662e4c898'];
const longKey = t => ({ '+ay': 'é', '+in': 'hein' }[t] || t.replace('+', ''));
export const longOf = t => { const v = C.v2.voices?.[who()], f = v?.files['~~' + longKey(t)]; return f && !SKIP.includes(f.replace('.mp3', '')) ? v.dir + f : null; };
const isHuman = t => !!urlOf(t);
export function halt() { token++; stop(); player.pause(); ended?.(false); }
function playFile(url, rate) {   // true = played to the end, false = stopped, null = could not play
  ended?.(false);
  return new Promise(res => {
    let guard; const fin = r => { if (ended !== fin) return; ended = null; clearTimeout(guard); player.onended = player.onerror = null; res(r); };
    ended = fin; player.onended = () => fin(true); player.onerror = () => fin(null); guard = setTimeout(() => fin(null), 9000);
    player.src = url; atPace(player, rate);
    player.play().catch(e => fin(e.name === 'NotAllowedError' ? 'blocked' : null));
  });
}
let told = 0;
// slow: .7 = the 0.7 speed of the daily drill. held = the long version if there is one, at its own speed: it is slow already.
export async function sound(t, slow = 1, held = false) {
  const long = held && longOf(t), u = long || urlOf(t); if (long) slow = 1; if (!u) return speak(t, { rate: .8 * slow });
  heard(() => { halt(); sound(t, slow, held); }); const r = await playFile(u, slow);
  if (r === null && !u.startsWith('data/')) return speak(t, { rate: .8 * slow });   // a recording on Wikimedia that does not load: our own voice
  if (r === null && Date.now() - told > 8000) { told = Date.now(); toast('This sound needs the internet the first time.'); }
  return r;
}
export const wait = ms => new Promise(r => setTimeout(r, ms));
// Saves the clips of this page on the phone, so they also play without a connection.
export function keepClips(list) { if (navigator.onLine !== false) for (const u of new Set(list.flatMap(t => [urlOf(t), longOf(t)]))) if (u?.startsWith('data/')) fetch(u).catch(() => { }); }

// ---------- Small pieces ----------
const mode = () => state.settings.pron || 'both';
const hints = x => `${mode() !== 'ne' ? `<span class="en">${nosed(x.en, x.ne)}</span>` : ''}${mode() !== 'en' ? `<span class="ne" lang="ne">${esc(x.ne)}</span>` : ''}`;
const say = x => `<span class="pron">${mode() !== 'ne' ? `<span>${nosed(x.say, x.ne)}</span>` : ''}${mode() !== 'en' ? `<span lang="ne">${esc(x.ne)}</span>` : ''}</span>`;
function marked(w) {   // colours the part that has the sound; the article in front stays plain
  const at = w.fr.lastIndexOf(' ') + 1; let i = w.fr.indexOf(w.part, at); if (i < 0) i = w.fr.indexOf(w.part); if (i < 0) return esc(w.fr);
  return `${esc(w.fr.slice(0, i))}<mark>${esc(w.part)}</mark>${esc(w.fr.slice(i + w.part.length))}`;
}
const wordBtn = (w, n) => `<button class="cword" data-word="${n}">${(t => (t ? `<span class="thumb">${t}<i>${icon('sound')}</i></span>` : icon('sound')))(wordThumb({ fr: w.fr, en: w.en }))}<span><b lang="fr">${marked(w)}</b> <span class="cmean">${esc(w.en)}</span>${say(w)}</span></button>`;
const PREF = 'tcf-french-charts'; const pref = (() => { try { return JSON.parse(localStorage.getItem(PREF)) || {}; } catch { return {}; } })();
const setPref = (k, v) => { pref[k] = v; try { localStorage.setItem(PREF, JSON.stringify(pref)); } catch { } };

// ---------- The list of charts ----------
const CHARTS = [['alphabet', 'letters', 'The alphabet', '26 letters, each with a word', 'grammar'], ['vowels', 'sound', 'The vowels', '6 letters you write, 16 sounds you say', 'listening'], ['grammar', 'rule', 'Small grammar tables', 'a and the, I and you, to be, to have', 'speaking']];
export function screenCharts(id) {
  if (id === 'alphabet') return letterChart({ title: 'The alphabet', items: LETTERS, game: true, families: true });
  if (id === 'vowels') return letterChart({ title: 'The vowels', items: VOWELS, vowels: true });
  if (id === 'grammar') return screenTables();
  render('Charts', `<section class="lead"><h2>See it, tap it, say it</h2><p>Tap anything to hear it. Or press Play and repeat after each one.</p></section>
    <ul class="rows list">${CHARTS.map(([a, i, n, s, k]) => `<li data-k="${k}"><a class="zrow" href="#/charts/${a}"><span class="thumb">${pageThumb(`#/charts/${a}`)}</span><span class="grow">${n}<span class="small muted sub">${s}</span></span></a></li>`).join('')}<li data-k="writing"><a class="zrow" href="#/tricky"><span class="thumb">${pageThumb('#/tricky')}</span><span class="grow">Tricky letters<span class="small muted sub">G and J, H, R, U, Q. Two minutes a day</span></span></a></li></ul>`, { back: '#/practice', tab: 'practice' });
}

// ---------- Alphabet and vowels ----------
function letterChart({ title, items, game = false, families = false, vowels = false, cls = '' }) {
  const step = game && levelNow() === 0;      // a step of the course: say what to do
  const opt = { back: step ? '#/today' : '#/charts', tab: 'practice' }; const byKey = Object.fromEntries(items.map(x => [x.k, x]));
  let cur = items[0], pick = 0, playing = false, find = null; const way = () => cur.ways[pick] || cur.ways[0];
  const order = () => (families && pref.order === 'sound' ? FAMILIES.flatMap(f => [...f[1]]).map(k => byKey[k]) : items);
  const said = x => `<span class="csaid">${hints(x)}</span>`;
  const vtile = x => `<button class="ctile vt" data-l="${esc(x.k)}" aria-label="Written ${esc(x.b)}, said ${esc(x.en)}"><b lang="fr">${esc(x.b)}</b>${/[A-Z]/.test(x.k) ? '' : `<small lang="fr">${[...x.ways.filter(w => w.w !== x.b && w.w.length < 4).map(w => esc(w.w)), ...(/2$/.test(x.k) ? [`in ${esc(x.word.fr.split(' ').pop())}`] : [])].join(' ') || '&nbsp;'}</small>`}${said(x)}</button>`;
  const tile = x => vowels ? vtile(x) : `<button class="ctile" data-l="${esc(x.k)}" aria-label="${esc(x.k)}, ${esc(x.en)}"><b lang="fr">${esc(x.k)}</b>${hints(x)}</button>`;
  const grid = list => `<div class="cgrid ${cls}">${list.map(tile).join('')}</div>`;
  const draw = () => {
    render(title, `<section class="cstage" id="stage"></section>
      <div class="cbar"><button class="primary" id="play"></button>${game ? `<button id="find">${icon('ear')} Find it</button>` : ''}</div>${speedHtml()}
      <div class="cset">${families ? `<div class="teacher" role="group" aria-label="Order">${[['az', 'A to Z'], ['sound', 'By sound']].map(([k, n]) => `<button data-order="${k}" aria-pressed="${(pref.order || 'az') === k}">${n}</button>`).join('')}</div>` : ''}
      <label class="ccheck"><input type="checkbox" id="withword" ${pref.word ? 'checked' : ''}> Say the word too</label></div>
      ${vowels ? `<div class="ckey"><p><b lang="fr">eau</b> <span>Black: how you <b>write</b> it.</span></p><p><span class="csaid">${hints({ en: 'oh', ne: 'ओ' })}</span> <span>Red: how you <b>say</b> it. Never write this one.</span></p></div>` : ''}
      ${step ? '<p class="cstep">Tap a letter to hear it. Then tap <b>Find it</b>: you hear 8 letters and tap the right ones. You can also go on without the game.</p>' : ''}<div id="grid"></div>
      ${step ? '<button class="primary wide startbtn" data-course="on">Next step</button>' : ''}<p class="small muted cnote">${vowels ? 'Tap a vowel for the sound alone. Tap a spelling to hear it in a word. The screen shows who is speaking: a real person or a computer voice. The 16 sounds and their spellings follow the Office québécois de la langue française. No French teacher has checked this page yet.' : 'Letters and words are said by real people: a woman and a man for the letters, the woman for the words. They are French speakers, not confirmed as Canadian. The letter names are the same in Canada.'}</p>`, opt);
    drawGrid(); stage(); buttons();
    $('#play').onclick = () => (playing ? halt() : playAll());
    if ($('#find')) $('#find').onclick = () => (find ? endFind() : startFind());
    document.querySelectorAll('[data-order]').forEach(b => b.onclick = () => { halt(); setPref('order', b.dataset.order); document.querySelectorAll('[data-order]').forEach(x => x.setAttribute('aria-pressed', x === b)); drawGrid(); });
    $('#withword').onchange = e => setPref('word', e.target.checked);
  };
  const drawGrid = () => {
    const g = $('#grid'); g.classList.toggle('quiz', !!find); const set = document.querySelector('.cset'); if (set) set.hidden = !!find;
    if (vowels) g.innerHTML = VOWEL_PARTS.map(([n, d, list, c]) => `${n ? `<h3 class="cfam">${n}</h3>` : ''}<p class="muted cpart">${d}</p><div class="cgrid ${c}">${list.map(tile).join('')}</div>`).join('');
    else g.innerHTML = families && pref.order === 'sound' && !find ? FAMILIES.map(([n, k]) => `<h3 class="cfam">${n}</h3>${grid([...k].map(c => byKey[c]))}`).join('') : grid(items);
    g.querySelectorAll('[data-l]').forEach(b => {
      const x = byKey[b.dataset.l]; b.onclick = () => (find ? guess(x, b) : one(x));
      let t; b.onpointerenter = e => { if (e.pointerType === 'mouse' && !playing && !find) t = setTimeout(() => one(x, true), 140); }; b.onpointerleave = () => clearTimeout(t); b.onpointerdown = () => clearTimeout(t);
    });
  };
  const buttons = () => { const b = $('#play'); if (!b) return; b.hidden = !!find; b.innerHTML = playing ? `${icon('stop')} Stop` : `${icon('play')} Play all`; if ($('#find')) { $('#find').hidden = playing; $('#find').innerHTML = find ? `${icon('cross')} Stop the game` : `${icon('ear')} Find it`; } };
  const whoSays = () => { const e = document.querySelector('.cwho'); if (e) e.textContent = longOf(cur.snd) ? 'Computer voice' : 'Real person'; };
  const wordBy = w => `<small class="cwho">${isHuman(w.fr) ? 'Real person' : 'Computer voice'}</small>`;
  // The big letter on top. .turn is the time to repeat.
  const stage = (note = '') => {
    const s = $('#stage'); if (!s) return;
    s.innerHTML = `<button class="cbig" id="hear" aria-label="Listen to ${esc(cur.b || cur.k)}"><b lang="fr">${esc(cur.b || cur.k)}${!vowels && cur.k === cur.k.toUpperCase() ? `<i>${esc(cur.k.toLowerCase())}</i>` : ''}</b><span class="chint${vowels ? ' csaid' : ''}">${hints(cur)}</span>${vowels ? '<small class="cwho"></small>' : ''}</button>
      <div class="cside">${note || `${vowels ? `<div class="cways" role="group" aria-label="Ways to write it"><span>You write</span>${cur.ways.map((w, i) => `<button data-way="${i}" aria-pressed="${w === way()}" lang="fr">${esc(w.w)}</button>`).join('')}</div>` : cur.word ? '<p class="cin">In a word</p>' : ''}${vowels ? wordBtn(way(), 1) + wordBy(way()) : cur.word ? wordBtn(cur.word, 1) : ''}${cur.word2 ? wordBtn(cur.word2, 2) : ''}${cur.tip ? `<p class="ctip">${esc(cur.tip)}</p>` : ''}`}</div><div class="turn" id="turn"><i></i><span>Your turn</span></div>`;
    s.querySelectorAll('[data-way]').forEach(b => b.onclick = () => { pick = +b.dataset.way; halt(); stage(); $('[data-word="1"]')?.click(); });
    whoSays(); $('#hear').onclick = () => { if (find) return; one(cur); };
    s.querySelectorAll('[data-word]').forEach(b => b.onclick = async () => { halt(); const me = token; b.classList.add('on'); await sound(b.dataset.word === '2' ? cur.word2.fr : (vowels ? way() : cur.word).fr); if (me === token || b.isConnected) b.classList.remove('on'); });
  };
  const light = (x, on) => { $('#grid')?.querySelectorAll('.on').forEach(b => { b.classList.remove('on'); if (!on || b.dataset.l !== x.k) flip(b, false); }); const b = on && [...document.querySelectorAll('[data-l]')].find(e => e.dataset.l === x.k); if (b) { b.classList.add('on'); flip(b, true); } return b; };
  const lightWord = on => $('#stage')?.querySelector('[data-word="1"]')?.classList.toggle('on', on);
  // One item: the sound, then (when asked for) the word.
  const sayItem = async (x, withWord, me) => {
    if (x.snd) { const r = await sound(x.snd, 1, vowels); if (me !== token) return false; if (r === 'blocked') return r; }
    if (x.word && (withWord || !x.snd)) { if (x.snd) { await wait(350); if (me !== token) return false; } lightWord(true); const r = await sound(x.word.fr); lightWord(false); if (me !== token) return false; if (r === 'blocked') return r; }
    return true;
  };
  const one = async (x, hover = false) => {
    if (hover && cur === x && document.querySelector('.ctile.on')?.dataset.l === x.k) return;
    halt(); const me = token; if (cur !== x) pick = 0; cur = x; stage(); light(x, true);
    const r = await sayItem(x, false, me); if (me !== token) return;
    light(x, false); if (r === 'blocked' && hover) toast('Click once anywhere, then the mouse plays the sounds.');
  };
  const playAll = async () => {
    halt(); const me = token; playing = true; buttons(); $('#grid').classList.add('playing');
    const list = order(); const from = Math.max(0, list.indexOf(cur)); let left = list.slice(from === list.length - 1 ? 0 : from);
    for (const x of left) {
      cur = x; pick = 0; stage(); const b = light(x, true); b?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      const t0 = performance.now(); const r = await sayItem(x, pref.word, me); if (r !== true) break;
      const ms = Math.max(1300, Math.min(3200, (performance.now() - t0) * 1.15 + 500)); turn(ms); await wait(ms); if (me !== token) break;
      b?.classList.add('done');
    }
    playing = false; const g = $('#grid'); if (!g?.isConnected) return; g.classList.remove('playing'); light(null, false); buttons(); $('#turn')?.classList.remove('on');
    if (me === token) { cur = list[0]; stage(`<p class="cdone">You went through all ${list.length}.</p>${game ? '<p class="ctip">Now try “Find it”: you hear a letter and tap it.</p>' : ''}`); }
    setTimeout(() => { if (!playing) g.querySelectorAll('.done').forEach(b => b.classList.remove('done')); }, 1200);
  };
  const turn = ms => { const t = $('#turn'); if (!t) return; t.style.setProperty('--ms', ms + 'ms'); t.classList.remove('on'); t.offsetWidth; t.classList.add('on'); };

  // ---------- Find it: hear a letter, tap it. The letters people mix up come in the same round. ----------
  const MIX = ['GJ', 'EI', 'IY', 'QU', 'BPDT', 'AHK', 'MN', 'FS', 'VW', 'CS', 'EA'];
  const startFind = () => {
    halt(); const pickd = [...new Set(shuffle(MIX).slice(0, 3).flatMap(s => shuffle([...s]).slice(0, 2)).concat(shuffle(items.map(x => x.k))))].slice(0, 8);
    find = { list: shuffle(pickd).map(k => byKey[k]), i: 0, right: 0, tried: false, lock: false }; drawGrid(); buttons(); ask();
  };
  const ask = (text = 'Which letter do you hear?') => {
    const x = find.list[find.i]; const s = $('#stage'); find.lock = false;
    s.innerHTML = `<button class="cbig ask" id="hear" aria-label="Listen again">${icon('sound')}<span class="chint"><span>Listen again</span></span></button><div class="cside"><p class="cdone">${text}</p><p class="ctip">${find.i + 1} of ${find.list.length}</p></div>`;
    $('#hear').onclick = () => { halt(); sound(x.snd); }; halt(); sound(x.snd);
  };
  const guess = async (x, b) => {
    if (find.lock) return; const f = find, want = f.list[f.i]; halt();
    if (x === want) {
      f.lock = true; if (!f.tried) f.right++; f.tried = false; b.classList.add('right'); cur = x; stage(); ding(true); await wait(420); if (find !== f) return; await sound(x.snd); await wait(700); if (find !== f || !$('#grid')) return;
      b.classList.remove('right'); f.i++; if (f.i < f.list.length) return ask();
      const n = f.right, of = f.list.length; find = null; saveRound('chart', n, of, { g: 'alphabet' }); save(); drawGrid(); buttons();
      stage(`<p class="cdone">${n} of ${of} on the first try.</p><p class="ctip">${n === of ? 'You know these.' : 'The ones you mix up get easier each round.'}</p>${step ? '<button class="primary" data-course="on">Next step</button><button id="again">Play again</button>' : '<button class="primary" id="again">Play again</button><a class="btn" href="#/today">Back to your path</a>'}`); $('#again').onclick = startFind;
    } else {
      f.tried = true; f.lock = true; b.classList.add('wrong'); $('#stage .cside').innerHTML = `<p class="cdone">That one is ${esc(x.k)}, “${esc(x.en)}”.</p><p class="ctip">Hear the difference, then try again.</p>`;
      const me = token; ding(false); await wait(520); if (find !== f || me !== token) return; await sound(x.snd); await wait(450); b.classList.remove('wrong'); if (find !== f || me !== token || !$('#grid')) { f.lock = false; return; } ask('Now this one again. Which is it?');
    }
  };
  const endFind = () => { halt(); find = null; drawGrid(); buttons(); stage(); };
  onLeave(() => { find = null; halt(); }); draw(); keepClips(items.flatMap(x => [x.snd, x.word?.fr, x.word2?.fr, ...(x.ways || []).map(w => w.fr)].filter(Boolean)));
}

// ---------- Grammar tables ----------
function screenTables() {
  let playing = null;
  render('Small grammar tables', `<section class="lead"><h2>The words you need in every sentence</h2><p>Tap a line to hear it, or play a whole table and repeat after each line.</p></section>${speedHtml()}${TABLES.map(t => {
    const own = t.rows.filter(r => !isHuman(r.fr)); const all = own.length === t.rows.length;
    return `<section class="ctable" data-t="${t.id}"><div class="chead"><h3>${esc(t.name)}</h3><button class="cplay" data-play="${t.id}">${icon('play')} Play</button></div>${t.intro ? `<p class="muted">${esc(t.intro)}</p>` : ''}
      <div class="crows">${t.rows.map((r, i) => `<button class="crow" data-r="${i}"><span class="cfr"><b lang="fr">${esc(r.fr)}</b>${say(r)}</span><span class="cen">${esc(r.en)}${r.tip ? `<small>${esc(r.tip)}</small>` : ''}${!isHuman(r.fr) && !all ? '<small class="comp">Computer voice</small>' : ''}</span></button>`).join('')}</div>
      <p class="small muted">${all ? 'Computer voice: we have no real recordings of these lines yet.' : `Real people${own.length ? ', except where it says computer voice' : ''}.`}</p></section>`; }).join('')}`, { back: '#/charts', tab: 'practice' });
  const rowsOf = id => [...document.querySelectorAll(`[data-t="${id}"] .crow`)];
  const off = () => document.querySelectorAll('.crow.on,.ctable.playing').forEach(e => e.classList.remove('on', 'turning', 'playing'));
  const labels = () => document.querySelectorAll('[data-play]').forEach(b => { b.innerHTML = playing === b.dataset.play ? `${icon('stop')} Stop` : `${icon('play')} Play`; });
  const reset = () => { halt(); off(); playing = null; labels(); };
  const hear = async (r, b) => { reset(); const me = token; b.classList.add('on'); await sound(r.fr); if (me === token) off(); };
  TABLES.forEach(t => rowsOf(t.id).forEach((b, i) => {
    b.onclick = () => hear(t.rows[i], b); let h;
    b.onpointerenter = e => { if (e.pointerType === 'mouse' && !playing) h = setTimeout(() => hear(t.rows[i], b), 180); }; b.onpointerleave = b.onpointerdown = () => clearTimeout(h);
  }));
  document.querySelectorAll('[data-play]').forEach(b => b.onclick = async () => {
    const id = b.dataset.play, same = playing === id; reset(); if (same) return;
    const me = token, t = TABLES.find(x => x.id === id), els = rowsOf(id); playing = id; labels(); els[0].closest('.ctable').classList.add('playing');
    for (let i = 0; i < els.length; i++) {
      els.forEach(e => e.classList.remove('on', 'turning')); els[i].classList.add('on'); els[i].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      const t0 = performance.now(); await sound(t.rows[i].fr); if (me !== token) return;
      const ms = Math.max(1400, Math.min(3400, (performance.now() - t0) * 1.2 + 500)); els[i].style.setProperty('--ms', ms + 'ms'); els[i].classList.add('turning'); await wait(ms); if (me !== token) return;
    }
    reset();
  });
  onLeave(halt); keepClips(TABLES.flatMap(t => t.rows.map(r => r.fr)));
}
