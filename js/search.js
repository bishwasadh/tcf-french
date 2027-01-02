// The search button: finds pages, lessons and words from one box, and the dictionary (French, English, Nepali).
// #/search = everything, #/dictionary = words only, #/word/<french> = one word. Works offline.
// The word list (data/v2/dict.json, made by tools/build_dict.py) is loaded the first time it is needed, so the app still opens fast.
import { loopBtn } from './loop.js';
import { pageThumb, stopThumb, wordArt, wordThumb, wordPicture } from './art.js';
import { stopPic } from './social.js';
import { state, save, keepWord } from './store.js';
import { C } from './content.js';
import { speak, stop } from './speech.js';
import { $, esc, render, toast, onLeave } from './ui.js';
import { lookup, sayText, recording, playRecording } from './tap.js';
import { pronHtml, nosed, speedHtml, wordByWord, wireWords } from './say.js';
import { piecesHtml } from './pieces.js';
import { zeroLessons } from './path.js';
import { middleLessons } from './middle.js';

// ---------- What can be found ----------
// name, extra words people may type (English, French, Nepali), address, icon, colour. New page in the app? Add a line.
const PAGES = [
  ['Path', 'home today practice road plan start daily next lesson aaja आज', '#/today', '📍', 'extra'],
  ['Tests', 'exam tcf canada mock test short timed level practice for each part परीक्षा', '#/tests', '📝', 'mock'],
  ['Game', 'detective play fun case thief story listen syrup notebook police khel खेल', '#/game', '🎮', 'extra'],
  ['Feed', 'scroll videos quebec words', '#/feed', '📻', 'extra'],
  ['Library', 'practice extra look up', '#/practice', '📖', 'extra'],
  ['Dictionary', 'word meaning translate nepali french english sabdakosh शब्दकोश', '#/dictionary', '📖', 'words'],
  ['The whole path', 'road beginner course lessons alphabet letters sounds zero start sikai पाठ वर्णमाला', '#/zero', '🔤', 'grammar'],
  ['Everyday lessons', 'middle lessons after the beginner course a2 b1 daily life work home shopping doctor apartment job quebec conversation reading', '#/middle', '🏙️', 'grammar'],
  ['Ask and get answers', 'talk conversation dialogue speaking task 2 two way role play question answer kurakani कुराकानी', '#/talk', '💬', 'speaking'],
  ['Stories', 'story read listen book chapters carnet rouge histoire lire katha कथा', '#/story', '📕', 'reading'],
  ['Long recordings', 'listening long recording interview news radio lecture exam b1 b2 c1 one minute once only comprehension orale सुन्ने परीक्षा', '#/recordings', '🎧', 'listening'],
  ['Long texts', 'reading long article essay opinion exam b1 b2 c1 c2 proof traps comprehension ecrite lire texte padhnu पढ्नु', '#/long', '📝', 'reading'],
  ['Charts', 'tap hear table picture alphabet vowels grammar तालिका चार्ट', '#/charts', '🔤', 'grammar'],
  ['Alphabet chart', 'letters abc a to z names spell pronunciation real person varnamala वर्णमाला अक्षर उच्चारण', '#/charts/alphabet', '🔤', 'grammar'],
  ['Vowel chart', 'vowels sounds a à â é è ê e i o u y ou au eau ai eu œu oi an en on in ain un nose write say spelling quebec swar स्वर उच्चारण', '#/charts/vowels', '🔊', 'listening'],
  ['Accents and letter teams', 'accent aigu grave circonflexe trema cedille ch gn qu ph silent letters spelling hijje हिज्जे', '#/charts/spelling', '✏️', 'grammar'],
  ['Number tables', 'numbers count 0 to 100 70 80 90 first second third ordinal sankhya संख्या अंक', '#/charts/numbers', '🔢', 'grammar'],
  ['Days, months and time', 'days week months seasons clock today yesterday tomorrow बार महिना समय', '#/charts/days', '📅', 'grammar'],
  ['Small grammar tables', 'all tables grammar vyakaran व्याकरण', '#/charts/grammar', '📐', 'grammar'],
  ['Table: a, the, some', 'articles un une le la les du de la des au aux masculine feminine', '#/charts/articles', '📐', 'grammar'],
  ['Table: I, you, he, she', 'pronouns je tu il elle on nous vous ils elles moi toi lui me te le la les y en सर्वनाम', '#/charts/pronouns', '📐', 'grammar'],
  ['Table: my, your, this', 'possessive mon ma mes ton son notre votre leur ce cet cette ces मेरो', '#/charts/mine', '📐', 'grammar'],
  ['Table: question words', 'qui quoi ou quand comment pourquoi combien quel who what where when how why प्रश्न', '#/charts/questions', '❓', 'grammar'],
  ['Table: small words', 'prepositions dans sur sous devant a de en avec sans pour ne pas negation', '#/charts/small', '📐', 'grammar'],
  ['Table: describing words', 'adjectives petit petite grand beau belle nouveau vieux feminine विशेषण', '#/charts/describing', '📐', 'grammar'],
  ['Table: first verbs', 'etre avoir aller faire parler finir attendre to be to have to go to do present क्रियापद', '#/charts/verbs', '📐', 'grammar'],
  ['Tricky letters', 'daily drill practice g j h r u q pronunciation repeat hard sounds two minutes उच्चारण अभ्यास', '#/tricky', '🔁', 'speaking'],
  ['Word cards', 'review flashcards vocabulary memory शब्द', '#/words', '🃏', 'words'],
  ['All words', 'word list vocabulary my words saved शब्द', '#/wordlist', '🃏', 'words'],
  ['Words you miss', 'mistakes wrong missed difficult', '#/missed', '🔁', 'words'],
  ['Listen and answer', 'listening quiz hear सुन्ने', '#/answer', '🎧', 'listening'],
  ['Sound pairs', 'sounds difference u ou an on pronunciation hear उच्चारण', '#/pairs', '👂', 'listening'],
  ['Scenes in Canada', 'dialogue conversation talk shop doctor bus कुराकानी', '#/scene', '💬', 'listening'],
  ['Listen without looking', 'hands-free audio walking bus ear podcast lock pocket headphones सुन्ने', '#/ear', '🎧', 'listening'],
  ['Type what you hear', 'dictation spelling write dictée लेख्ने', '#/dictation', '✍️', 'writing'],
  ['Build sentences', 'sentence order pieces grammar वाक्य', '#/build', '🔗', 'grammar'],
  ['Your first texts', 'write message email लेख्ने', '#/firsttext', '📝', 'writing'],
  ['Repeat after me', 'speaking record pronunciation say बोल्ने उच्चारण', '#/repeat', '🔁', 'speaking'],
  ['One minute of talking', 'speaking record challenge बोल्ने', '#/challenge', '🎤', 'speaking'],
  ['Grammar lessons', 'rules verbs articles le la un une व्याकरण', '#/grammar', '📐', 'grammar'],
  ['Verbs', 'conjugation conjugate tense tenses forms present past future conditionnel subjonctif imparfait futur etre avoir aller faire table kriyapad क्रियापद काल', '#/verbs', '🔤', 'grammar'],
  ['Drills', 'practice exercises gender verbs numbers linking', '#/drills', '🎯', 'grammar'],
  ['Change the sentence', 'transform sentence out loud speaking pattern drill fsi negative question past future conditional subjunctive pronouns say it another way वाक्य बदल्ने बोल्ने', '#/drill/change', '🔄', 'grammar'],
  ['Mixed grammar', 'review repeat rules mix ten questions practice grammar lessons done test vyakaran व्याकरण', '#/drill/mix', '🧩', 'grammar'],
  ['Listening practice', 'exam tcf questions audio सुन्ने परीक्षा', '#/listening', '🎧', 'listening'],
  ['Listening, step by step', 'slow normal once only ladder exam tcf audio easy listening practice sunne सुन्ने परीक्षा', '#/ladder', '🎧', 'listening'],
  ['The French of the exam', 'instructions consignes screen buttons suivant valider question words examiner writing task what do they ask understand exam tcf nirdeshan निर्देशन परीक्षा', '#/examfr', '📝', 'reading'],
  ['Words you almost know', 'cognates english words look alike same similar guess meaning unknown word ending tion ment vocabulary false friends faux amis अङ्ग्रेजी शब्द', '#/almost', '🔑', 'reading'],
  ['Better sentences', 'join sentences linking words connectors connecteurs mots de liaison longer complex rephrase paraphrase own words reformuler task 3 synonyms copy writing jodne जोड्ने वाक्य लेख्ने परीक्षा', '#/join', '🔗', 'writing'],
  ['What NCLC 5 means', 'level levels clb nclc 5 7 b1 b2 can do goal what do i need to know tick list checklist स्तर लक्ष्य परीक्षा', '#/cando', '🎯', 'mock'],
  ['My texts', 'my saved writing old texts all history mero lekh मेरो लेख', '#/mytexts', '✉️', 'writing'],
  ['Write it back', 'translate translation back into french reverse english to french rewrite again sentences text writing practice anubad अनुवाद लेख्ने परीक्षा', '#/writeback', '✍️', 'writing'],
  ['Typical mistakes', 'common errors repair correct fix sentence grammar writing je suis ans avoir être faux amis english speakers galti गल्ती सच्याउने लेख्ने परीक्षा', '#/repair', '✏️', 'writing'],
  ['The first listening questions', 'first questions exam tcf picture image four sentences spoken answers a b c d only hear listening easy handbook sunne सुन्ने परीक्षा चित्र', '#/firstear', '🎧', 'listening'],
  ['First listening questions, like in the exam', 'ten questions each plays once picture spoken answers round test listening', '#/firstear/exam', '🎧', 'listening'],
  ['Reading, step by step', 'how to read exam tcf find the answer line tricks signs ads messages prices hours main idea unknown word clock speed padhnu पढ्ने परीक्षा', '#/reads', '📖', 'reading'],
  ['Reading practice', 'exam tcf questions text पढ्ने परीक्षा', '#/reading', '📖', 'reading'],
  ['Speaking questions', 'exam tcf task oral examiner बोल्ने परीक्षा', '#/questions', '🗣️', 'speaking'],
  ['Words by theme', 'vocabulary themes speaking task 3 opinion long talk words travel family work housing health food sport technology environment school shopping canada culture बोल्ने शब्द परीक्षा', '#/theme', '🃏', 'speaking'],
  ['Speaking phrases', 'exam useful sentences opinion', '#/speaking', '💬', 'speaking'],
  ['Type like in the exam', 'keyboard typing accents clavier canadian french qwerty csa speed words per minute wpm é è ç à clavier canadien टाइप किबोर्ड', '#/typing', '⌨️', 'writing'],
  ['Writing', 'exam tcf task text correction लेख्ने परीक्षा', '#/writing', '✍️', 'writing'],
  ['Learn new words', 'vocabulary words nclc 5 b1 sets of eight lists cards coverage शब्द', '#/sets', '🃏', 'words'],
  ['Talk about yourself', 'speaking task 1 exam oral about me introduce yourself family work day hobbies interview answers questions examiner मेरो बारेमा परिचय बोल्ने परीक्षा', '#/about', '🗣️', 'speaking'],
  ['The interview', 'speaking task 1 examiner questions about me practice oral', '#/about/interview', '🎤', 'speaking'],
  ['Give your opinion', 'speaking task 3 opinion point of view argue reasons examples debate yes no agree disagree long talk oral examiner विचार बोल्ने परीक्षा', '#/opinion', '🗣️', 'speaking'],
  ['When you need time', 'speaking exam sentences to think good question polite disagree help examiner opinion', '#/opinion/help', '🗣️', 'speaking'],
  ['Write step by step', 'exam tcf writing task 1 2 3 guided plan phrases how to start message article two opinions documents example examiners लेख्ने परीक्षा', '#/write', '✍️', 'writing'],
  ['Short timed test', 'exam quick test 15 minutes परीक्षा', '#/quicktest', '🎯', 'mock'],
  ['Full mock test', 'exam tcf canada score nclc clb परीक्षा', '#/mock', '📝', 'mock'],
  ['Timed writing and speaking', 'exam tcf task clock timer practice लेख्ने बोल्ने परीक्षा', '#/timed', '⏱', 'writing'],
  ['Ask out loud', 'ask questions speaking task 2 oral situation shop clinic rent directions prices answer bolne sodhne सोध्ने प्रश्न बोल्ने', '#/ask', '🎤', 'speaking'],
  ['The exam in plain words', 'tcf canada information price cost book date bring id passport keyboard results valid score needed how long parts minutes rules day परीक्षा', '#/exam', '💡', 'mock'],
  ['Placement test', 'level find my level start', '#/placement', '🎯', 'mock'],
  ['Mistakes to fix', 'wrong answers errors notebook गल्ती', '#/mistakes', '📒', 'writing'],
  ['Weekly recording', 'record voice speaking month', '#/record', '🎙️', 'speaking'],
  ['Real French', 'links radio news podcast rfi radio-canada', '#/real', '📻', 'listening'],
  ['Shadowing', 'speak along clip repeat', '#/shadow', '🗣️', 'speaking'],
  ['Progress', 'score level chart streak results nclc प्रगति', '#/progress', '⭐', 'extra'],
  ['How others did it', 'learners stories success successful tips advice beginner zero passed exam experience people motivation how long अनुभव सफल सुझाव', '#/learners', '🏅', 'extra'],
  ['From zero to the exam', 'how long road plan months', '#/road', '📍', 'extra'],
  ['Profile', 'me more account progress settings name email', '#/settings', '💡', 'extra'],
  ['Settings', 'voice right wrong sounds ding woman man speed theme light dark evening day english help account sync backup sign in reset update version', '#/settings', '💡', 'extra'],
  ['Credits', 'licence sources voices', '#/credits', '📋', 'extra'],
];
const no = id => zeroLessons().findIndex(l => l.id === id) + 1;
let appList = null;
function appItems() {
  if (appList) return appList;
  const out = PAGES.map(([name, more, href, ico, k]) => ({ name, more, href, ico, k, sub: '', page: true }));
  const add = (name, more, href, ico, k, sub, after) => out.push({ name, more, href, ico, k, sub, after });
  zeroLessons().forEach((l, i) => add(l.title, l.items.map(x => `${x.fr} ${x.en}`).join(' '), '#/zero/' + l.id, '🔤', 'grammar', `Beginner course, lesson ${i + 1}`));
  middleLessons().forEach((l, i) => add(l.title, `${l.can} ` + l.items.map(x => `${x.fr} ${x.en}`).join(' '), '#/middle/' + l.id, '🏙️', 'grammar', `Everyday lesson ${i + 1}`));
  (C.v2.grammar?.lessons || []).forEach(l => add(l.title_en || l.title, `${l.title} ${l.explain.replace(/\*/g, '')}`, '#/lesson/' + l.id, '📐', 'grammar', `Grammar lesson, ${l.lvl}`));
  (C.v2.verbs?.verbs || []).forEach(x => { add(`${x.inf}: all forms`, `${x.en} ${x.ne} ${['present', 'passe_compose', 'imparfait', 'futur', 'conditionnel', 'subjonctif'].map(t => x[t]?.join(' ')).join(' ')}`, '#/verb/' + x.id, '🔤', 'grammar', 'Verbs'); out.at(-1).forms = new Set(['present', 'imparfait', 'futur', 'conditionnel', 'subjonctif'].flatMap(t => (x[t] || []).map(f => norm(f).split(/[ ']/).at(-1)))); });      // voudrais finds vouloir
  (C.v2.blocks?.blocks || []).forEach(b => add(b.title, b.f.map(f => f.join(' ')).join(' ') + ' ' + b.p.map(p => p.join(' ')).join(' '), '#/build/' + b.id, '🔗', 'grammar', 'Build sentences', b.after));
  (C.v2.scenes?.scenes || []).forEach(s => add(s.title, s.where + ' ' + s.lines.map(l => `${l.fr} ${l.en}`).join(' '), '#/scene/' + s.id, '💬', 'listening', 'Scene', s.after));
  (C.v2.ladder?.climbs || []).forEach(c => add(c.title, c.fr + ' ' + c.words.map(w => w.join(' ')).join(' '), '#/ladder/' + c.id, '🎧', 'listening', 'Listening, step by step', c.after));
  (C.v2.examfr?.lessons || []).forEach(l => add(l.title, `${l.fr} ${l.tip} ` + l.parts.flatMap(p => p.rows.map(r => r.join(' '))).join(' '), '#/examfr/' + l.id, '📝', 'reading', 'The French of the exam'));
  (C.v2.almost?.lessons || []).forEach(l => add(l.title, `${l.en} ${l.fr} ${l.tip} ` + l.words.map(w => w.join(' ')).join(' ') + ' ' + l.ask.map(q => q.k === 'n' ? q.q.replace(/[[\]]/g, '') + ' ' + q.ch[0] : q.ch[0]).join(' '), '#/almost/' + l.id, '🔑', 'reading', 'Words you almost know', l.after));
  (C.v2.join?.parts || []).flatMap(p => p.items).forEach(x => add(x.title, `${x.fr} ${x.two.join(' ')} ${x.one.replace(/\*/g, '')} ${x.en} ${x.why}`, '#/join/' + x.id, '🔗', 'writing', 'Better sentences'));
  (C.v2.repair?.groups || []).flatMap(g => g.items).forEach(x => add(x.title, `${x.fr} ${x.wrong} ${x.right} ${x.en} ${x.why}`, '#/repair/' + x.id, '✏️', 'writing', 'Typical mistakes'));
  (C.v2.firstear?.sets || []).forEach(s => add(s.title, s.q.map(q => `${q.ask || ''} ${q.s[0]} ${C.v2.firstear.en[q.s[0]] || ''}`).join(' '), '#/firstear/' + s.id, '🎧', 'listening', 'The first listening questions', s.after));
  (C.v2.readsteps?.steps || []).forEach(s => add(s.title, `${s.fr} ${s.tip.replace(/\*/g, '')} ` + s.words.map(w => w.join(' ')).join(' '), '#/reads/' + s.id, '📖', 'reading', 'Reading, step by step', s.after));
  (C.v2.themes?.themes || []).forEach(t => add('Words: ' + t.title, t.fr + ' ' + [...t.need, ...t.good, ...t.but].map(w => w.join(' ')).join(' '), '#/theme/' + t.id, '🃏', 'speaking', 'Words by theme'));
  (C.v2.talks?.talks || []).forEach(t => add(t.title, `${t.sit} ${t.role} ${t.goals.map(g => `${g.want} ${g.q}`).join(' ')}`, '#/talk/' + t.id, '💬', 'speaking', 'You ask, the app answers'));
  (C.v2.opinion?.topics || []).forEach(t => add('Your opinion: ' + t.title_en, `${t.title} ${t.q.join(' ')} ${t.words.map(w => w.join(' ')).join(' ')}`, '#/opinion/' + t.id, '🗣️', 'speaking', 'Give your opinion'));
  (C.v2.recordings?.items || []).forEach(t => add(t.title_en, `${t.title} ${t.theme} ` + t.words.map(w => w.join(' ')).join(' '), '#/recordings/' + t.id, '🎧', 'listening', `Long recording, ${t.lvl}`));
  (C.v2.long?.texts || []).forEach(t => add(t.title_en, `${t.title} ${t.theme} ` + t.words.map(w => w.join(' ')).join(' '), '#/long/' + t.id, '📝', 'reading', `Long text, ${t.lvl}`));
  (C.v2.write?.guides || []).forEach(g => add('Write: ' + g.title_en, g.title + ' ' + g.words.map(w => w.join(' ')).join(' '), '#/write/' + g.id, '✍️', 'writing', `Step by step, writing task ${g.task[1]}`));
  (C.v2.about?.topics || []).forEach(t => add('About you: ' + t.title_en, `${t.title} ${t.ask.map(a => a.join(' ')).join(' ')} ${t.lines.map(l => l.goal).join(' ')}`, '#/about/' + t.id, '🗣️', 'speaking', 'Talk about yourself', t.after));
  (C.v2.ask?.sets || []).forEach(s => add(s.title, s.q.map(q => `${q.fr} ${q.en} ${q.sit}`).join(' '), '#/ask/' + s.id, '🎤', 'speaking', 'Ask out loud', s.after));
  (C.v2['question-bank']?.topics || []).forEach(t => add(t.en, t.topic, `#/questions/${t.id}/task2`, '🗣️', 'speaking', 'Speaking questions'));
  (C.v2['first-texts']?.texts || []).forEach(t => add(t.title, t.en, '#/firsttext/' + t.id, '📝', 'writing', 'Your first texts', t.after));
  out.forEach(x => { x.n = norm(x.name); x.m = ' ' + norm(x.more).replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ') + ' '; });
  return (appList = out);
}

// ---------- Comparing what was typed ----------
// French: no accents needed. Nepali: different spellings of one word count as the same (पानी / पानि), and it can be typed in English letters (pani).
const norm = s => String(s).toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/[’‘`]/g, "'").normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').replace(/\s+/g, ' ').trim();
const isNe = s => /[\u0900-\u097f]/.test(s);
const nep = s => s.normalize('NFC').replace(/[\u200c\u200d।]/g, '').replace(/ी/g, 'ि').replace(/ू/g, 'ु').replace(/ई/g, 'इ').replace(/ऊ/g, 'उ').replace(/[ङञणनम]्(?=[क-ह])/g, '').replace(/[ँं]/g, '').replace(/[शष]/g, 'स').replace(/व/g, 'ब').replace(/्(?=\s|$)/g, '').replace(/\s+/g, ' ').trim();
const CON = { क: 'k', ख: 'kh', ग: 'g', घ: 'gh', ङ: 'n', च: 'ch', छ: 'chh', ज: 'j', झ: 'jh', ञ: 'n', ट: 't', ठ: 'th', ड: 'd', ढ: 'dh', ण: 'n', त: 't', थ: 'th', द: 'd', ध: 'dh', न: 'n', प: 'p', फ: 'ph', ब: 'b', भ: 'bh', म: 'm', य: 'y', र: 'r', ल: 'l', व: 'w', श: 'sh', ष: 'sh', स: 's', ह: 'h' };
const VOW = { अ: 'a', आ: 'a', इ: 'i', ई: 'i', उ: 'u', ऊ: 'u', ऋ: 'ri', ए: 'e', ऐ: 'ai', ओ: 'o', औ: 'au' }; const SIGN = { 'ा': 'a', 'ि': 'i', 'ी': 'i', 'ु': 'u', 'ू': 'u', 'ृ': 'ri', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au' };
const loose = s => s.replace(/chh/g, 'ch').replace(/aa+/g, 'a').replace(/ee+/g, 'i').replace(/oo+/g, 'u').replace(/ph/g, 'f').replace(/sh/g, 's').replace(/[vw]/g, 'b').replace(/z/g, 'j').replace(/a(?=\s|$)/g, '');   // pani = paani, samaya = samay
function roman(s) {
  let o = ''; const c = [...s];
  c.forEach((x, i) => { const nx = c[i + 1]; if (CON[x]) o += CON[x] + (nx && (SIGN[nx] || nx === '्' || nx === '़') ? '' : 'a'); else if (VOW[x]) o += VOW[x]; else if (SIGN[x]) o += SIGN[x]; else if (x === 'ँ' || x === 'ं') o += /[पफबभम]/.test(nx || '') ? 'm' : 'n'; else if (/\s/.test(x)) o += ' '; });
  return loose(o.trim());
}

// ---------- The dictionary ----------
let D = null, loading = null;
export function loadDict() {
  return loading ||= fetch('data/v2/dict.json', { signal: AbortSignal.timeout?.(40000) }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(j => {
    const parts = s => s.replace(/\([^)]*\)/g, ' ').split(/[,/]/).map(x => x.trim()).filter(Boolean);
    D = j.rows.map(([fr, en, ne, type, pe, pn, src], i) => ({ i, fr, en, ne, type, pe, pn, src: src ? 1 : 0, wik: src === 1, qc: /Quebec/.test(en), f: norm(fr), e: parts(en).map(x => norm(x).replace(/^(?:to|the|an?) /, '')), n: parts(ne).map(nep), r: parts(ne).map(roman) }));
    return D;
  }).catch(e => { loading = null; throw e; });
}
const ART = /^(?:les?|la|une?|des|du|the|an?|to)\s+(?=\S)|^l'(?=\S)/;
// 1 letter wrong, missing, extra or swapped
function near(a, b) {
  if (Math.abs(a.length - b.length) > 1 || a === b) return a === b;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}
const best = (list, q) => { let s = 0; for (const x of list) { if (x === q) return 3; if (x.startsWith(q)) s = Math.max(s, x[q.length] === ' ' ? 2 : 1.5); else if (x.includes(' ' + q)) s = Math.max(s, 1); } return s; };
export function findWords(raw) {
  const q0 = norm(raw); if (!q0 || !D) return [];
  const hits = new Map(); const put = (w, s, why = '') => { const o = hits.get(w); if (!o || o.s < s) hits.set(w, { w, s, why: why || o?.why || '' }); };
  if (isNe(raw)) { const q = nep(raw); if (q) for (const w of D) { const b = best(w.n, q); if (b) put(w, b * 10); } }
  else {
    const q = q0.replace(ART, ''), rq = loose(q), exactAcc = raw.toLowerCase().trim().normalize('NFC');
    for (const w of D) {
      let s = 0;
      if (w.f === q || w.f === q0) s = 40; else if (w.f.startsWith(q)) s = 16 - Math.min(5, (w.f.length - q.length) / 2); else if (q.length > 2 && w.f.includes(' ' + q)) s = 8;
      const e = best(w.e, q); if (e === 3) s = Math.max(s, 38 - w.e.indexOf(q)); else if (e) s = Math.max(s, e * 5);
      if (w.fr.toLowerCase() === exactAcc) s += 3;
      if (s) put(w, s - (w.src ? 5 : 0));       // rare words after everyday ones: "water" is eau first
      if (rq.length > 2 && w.r.length) { const n = best(w.r, rq); if (n === 3) put(w, 22 - w.r.indexOf(rq)); else if (n && !s) put(w, n * 3); }
    }
    // a form of a word: "mangeons" or "belles" leads to manger, beau
    const L = lookup(raw.trim()); if (L.lemma && norm(L.lemma) !== q) D.filter(w => w.fr === L.lemma && !w.src).forEach(w => put(w, 39, `${raw.trim()} is a form of ${w.fr}`));
    if (!hits.size && q.length > 3) for (const w of D) if (near(w.f, q) || w.e.some(x => near(x, q)) || w.r.some(x => near(x, rq))) put(w, 5, 'close to what you typed');
  }
  return [...hits.values()].sort((a, b) => b.s - a.s || a.w.src - b.w.src || a.w.fr.length - b.w.fr.length || a.w.i - b.w.i);
}
export const dictRow = fr => D?.find(w => w.fr === fr) || null;
function findApp(raw) {
  const q = isNe(raw) ? raw.trim() : norm(raw).replace(ART, ''); if (q.length < 2) return [];
  const words = q.split(' ').filter(Boolean);
  return appItems().map(x => {
    let s = x.n === q ? 30 : x.n.startsWith(q) ? 20 : x.forms?.has(q) ? 18 : words.every(w => (' ' + x.n).includes(' ' + w)) ? 15 : words.every(w => (' ' + x.n + x.m).includes(' ' + w)) ? 6 : 0;
    if (s && x.page) s += 4; return { x, s };
  }).filter(h => h.s).sort((a, b) => b.s - a.s).map(h => h.x);
}

// ---------- The search screen ----------
const RECENT = 'tcf-french-searches';     // on this device only
const recent = () => { try { return JSON.parse(localStorage.getItem(RECENT)) || []; } catch { return []; } };
const remember = q => { q = q.trim(); if (q.length < 2) return; try { localStorage.setItem(RECENT, JSON.stringify([q, ...recent().filter(x => x.toLowerCase() !== q.toLowerCase())].slice(0, 8))); } catch { } };
let typed = '', scrollY0 = 0, inside = false;
const NOUN = /^(m|f|mf)$/;
const TYPES = { m: 'masculine, le', f: 'feminine, la', mf: 'le or la', v: 'verb', adj: 'describing word', adv: 'adverb', prep: 'small linking word', conj: 'linking word', intj: 'exclamation', pron: 'pronoun' };
const wordRow = ({ w, why }) => `<li class="wrow"><a href="#/word/${encodeURIComponent(w.fr)}"><span class="wfr" lang="fr">${esc(w.fr)}</span>${w.qc ? '<span class="qc">Quebec</span>' : ''}<span class="wen">${esc(w.en)}</span>${w.ne ? `<span class="wne" lang="ne">${esc(w.ne)}</span>` : ''}${why ? `<span class="small muted">${esc(why)}</span>` : ''}</a><button class="ghost" data-hear="${esc(w.fr)}" aria-label="Listen to ${esc(w.fr)}">🔊</button></li>`;
const appRow = x => { const pic = pageThumb(x.href.replace(/\/$/, '')) || (x.stop ? stopThumb(x.stop) : '');
  return `<li data-k="${x.k}"><a class="zrow" href="${x.href}">${pic ? `<span class="thumb">${pic}</span>` : `<span class="ico">${x.ico}</span>`}<span class="grow">${esc(x.name)}${x.sub ? `<span class="small muted sub">${esc(x.sub)}</span>` : ''}</span></a></li>`; };
const say = (t, r) => { stop(); const clean = sayText(t); return speak(clean, { rate: r || Math.min(state.settings.rate, .85) }); };

// iPhones only open the keyboard when a box gets the focus during the tap itself. This box takes it until the real one is there.
export function initSearch() {
  const b = document.getElementById('findBtn'); if (!b) return;
  b.addEventListener('click', () => {
    if (/^#\/(search|dictionary)$/.test(location.hash)) { $('#sq')?.focus(); return; }
    typed = '';
    const t = document.createElement('input'); t.className = 'fakebox'; t.setAttribute('aria-hidden', 'true'); document.body.append(t); t.focus(); setTimeout(() => t.remove(), 900);
  });
  addEventListener('hashchange', e => { const was = new URL(e.oldURL).hash || '#/today'; if (!/^#\/(search|dictionary|word)\b/.test(was)) { if (!location.hash.startsWith('#/word')) scrollY0 = 0; } });
}
export function screenSearch() { box(false); }
export function screenDictionary() { box(true); }
function box(only) {
  const wanted = document.activeElement?.classList.contains('fakebox'); let more = 8, all = false; inside = only;
  render(only ? 'Dictionary' : 'Search', `<div class="sbox" role="search"><span class="sico">🔎</span><input type="search" id="sq" value="${esc(typed)}" placeholder="${only ? 'French, English or Nepali' : 'A word, a lesson, anything'}" aria-label="${only ? 'Search the dictionary' : 'Search the app and the dictionary'}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="search"><button class="ghost" id="sx" aria-label="Clear" hidden>✕</button></div><div id="sr" aria-live="polite"></div>`, { back: '#/today', tab: '' });
  const inp = $('#sq'), out = $('#sr');
  const draw = () => {
    if (!out.isConnected) return; const q = inp.value; typed = q; $('#sx').hidden = !q;
    if (!q.trim()) { out.innerHTML = empty(only); wire(); return; }
    const W = D ? findWords(q) : null, A = only ? [] : findApp(q);
    const words = W === null ? '<p class="muted center">Opening the dictionary…</p>' : W.length ? `<section class="group"><h3>Words</h3>${speedHtml()}<ul class="rows list words">${W.slice(0, more).map(wordRow).join('')}</ul>${W.length > more ? `<button class="wide" id="mw">More words (${W.length - more})</button>` : ''}</section>` : '';
    const lim = all ? 60 : 5, app = A.length ? `<section class="group"><h3>In the app</h3><ul class="rows list">${A.slice(0, lim).map(appRow).join('')}</ul>${A.length > lim && !all ? `<button class="wide" id="ma">More from the app (${Math.min(60, A.length) - lim})</button>` : ''}</section>` : '';
    // a page whose name fits comes first, otherwise the words
    const pageFirst = A[0] && norm(A[0].name).startsWith(norm(q)) && !(W?.[0]?.s >= 38);
    out.innerHTML = (pageFirst ? app + words : words + app) || `<section class="lead center"><h2>Nothing found</h2><p>Check the spelling, or try the word in another language: French, English or Nepali.</p></section>`;
    wire();
  };
  const wire = () => {
    out.querySelectorAll('[data-hear]').forEach(b => b.onclick = () => { say(b.dataset.hear); });
    out.querySelectorAll('a[href]').forEach(a => a.addEventListener('click', () => { if (inp.value) remember(inp.value); scrollY0 = scrollY; }));
    out.querySelectorAll('[data-try]').forEach(b => b.onclick = () => { inp.value = b.dataset.try; more = 8; all = false; draw(); });
    const mw = $('#mw'); if (mw) mw.onclick = () => { more += 30; draw(); }; const ma = $('#ma'); if (ma) ma.onclick = () => { all = true; draw(); };
    const cl = $('#clr'); if (cl) cl.onclick = () => { localStorage.removeItem(RECENT); draw(); };
  };
  inp.oninput = () => { more = 8; all = false; draw(); };
  inp.onkeydown = e => { if (e.key === 'Enter') { remember(inp.value); inp.blur(); } };
  $('#sx').onclick = () => { inp.value = ''; draw(); inp.focus(); };
  onLeave(stop); draw(); if (typed && scrollY0) scrollTo(0, scrollY0);
  if (wanted || (!typed && matchMedia('(pointer:fine)').matches)) inp.focus({ preventScroll: true });
  loadDict().then(draw).catch(() => { if (out.isConnected) out.innerHTML = '<div class="note">The dictionary could not be opened. Connect to the internet once and try again.</div>'; });
}
// Nine words with a picture, other ones every day. A tap opens the word.
function wall() {
  if (!D) return ''; const seen = new Set(), day = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
  const L = zeroLessons().filter(l => l.kind !== 'letter').flatMap(l => l.items).filter(i => wordArt(i) && wordArt(i)[0] !== 'num').map(i => ({ i, w: dictRow(sayText(i.fr).toLowerCase().replace(ART, '')) })).filter(x => x.w && !seen.has(x.w.fr) && seen.add(x.w.fr));
  const n = Math.min(9, L.length - L.length % 3), seg = Math.floor(L.length / Math.max(1, n));      // one from each ninth of the course, and never the same picture twice
  const used = new Set(), nine = Array.from({ length: n }, (_, k) => { const S = Array.from({ length: seg }, (_, j) => L[k * seg + (day + k * 3 + j) % seg]), x = S.find(y => !used.has(wordArt(y.i)[0])) || S[0]; used.add(wordArt(x.i)[0]); return x; });
  return n ? `<section class="group"><h3>Nine words for today</h3><div class="wgrid" lang="fr">${nine.map(x => `<a href="#/word/${encodeURIComponent(x.w.fr)}">${wordThumb(x.i)}<span class="w">${esc(x.w.fr)}</span></a>`).join('')}</div></section>` : '';
}
function empty(only) {
  const r = recent(); const chip = t => `<button data-try="${esc(t)}"${isNe(t) ? ' lang="ne"' : ''}>${esc(t)}</button>`;
  return `${r.length ? `<section class="group"><h3>Last searches</h3><div class="chips">${r.map(chip).join('')}</div><button class="ghost small" id="clr">Clear the list</button></section>` : ''}
    <section class="group"><h3>Try one</h3><div class="chips">${(only ? ['bonjour', 'water', 'पानी', 'pani', 'dépanneur'] : ['bonjour', 'water', 'पानी', 'numbers', 'grammar', 'settings']).map(chip).join('')}</div></section>
    <p class="muted">Type in French, English or Nepali. You can leave out the accents, and you can write Nepali with English letters.</p>
    ${only ? wall() : `<section class="group"><h3>Go to</h3><ul class="rows list">${appItems().filter(x => ['#/dictionary', '#/zero', '#/grammar', '#/mock', '#/progress'].includes(x.href)).map(appRow).join('')}</ul></section>`}`;
}

// ---------- One word ----------
let sentences = null;
function allSentences() {
  if (sentences) return sentences; const out = [], seen = new Set();
  const add = (fr, en, pron) => { if (!fr || !en || seen.has(fr) || !/\s/.test(fr.trim()) || /[…/]/.test(fr)) return; seen.add(fr); out.push({ fr, en, pron, set: new Set(fr.toLowerCase().replace(/’/g, "'").split(/[^\p{L}'-]+/u).filter(Boolean).flatMap(t => { const L = lookup(t); return [t, L.form, L.lemma]; })) }); };
  [...zeroLessons(), ...middleLessons()].forEach(l => l.kind !== 'letter' && l.items.forEach(i => add(i.fr, i.en, i.pron)));
  (C.v2.scenes?.scenes || []).forEach(s => s.lines.forEach(l => add(l.fr, l.en, l.pron)));
  (C.v2.repeat?.sentences || []).forEach(s => add(s.fr, s.en));
  C.words.forEach(w => add(w.ex, w.exEn)); (C.v2.linking?.words || []).forEach(w => add(w.ex, w.exEn));
  (C.v2.grammar?.lessons || []).forEach(l => l.examples.forEach(([f, e]) => add(f, e)));
  return (sentences = out);
}
export async function screenWord(fr) {
  const back = inside ? '#/dictionary' : '#/search';
  try { await loadDict(); } catch { render('Dictionary', '<div class="note">The dictionary could not be opened. Connect to the internet once and try again.</div>', { back: '#/search', side: null }); return; }
  const at = location.hash.replace(/^#\/word\//, ''); let word = at; try { word = decodeURIComponent(at); } catch { } if (at !== encodeURIComponent(fr) && word !== fr) return;      // left again while it was loading
  const W = D.filter(w => w.fr === fr); if (!W.length) { typed = fr || ''; location.hash = '#/search'; return; }
  const w = W[0]; const lemma = w.fr.toLowerCase(); const phrase = /\s/.test(lemma);
  const S = allSentences().filter(s => (phrase ? s.fr.toLowerCase().replace(/’/g, "'").includes(lemma) : s.set.has(lemma))).sort((a, b) => a.fr.length - b.fr.length).slice(0, 4);
  const verb = (C.v2.verbs?.verbs || []).find(v => v.inf === w.fr); const quebec = (C.v2.quebec?.words || []).find(x => norm(x.fr).replace(ART, '').replace(/^m[ao]n? /, '') === norm(w.fr));
  const inL = zeroLessons().filter(l => l.kind !== 'letter' && l.items.some(i => norm(sayText(i.fr)).replace(ART, '') === norm(w.fr))).slice(0, 3);
  const id = 'my-' + w.fr.replace(/\s+/g, '_'); const has = () => !!state.myWords[id] || C.words.some(x => state.cards[x.id] && norm(sayText(x.fr)).replace(ART, '') === norm(w.fr));
  const rec = recording(w.fr); const type = TYPES[w.type];
  const pron = w.pe ? `<div class="pron">${(state.settings.pron || 'both') !== 'ne' ? `<span>${nosed(w.pe, w.pn || '')}</span>` : ''}${state.settings.pron !== 'en' ? `<span lang="ne">${esc(w.pn)}</span>` : ''}</div>` : pronHtml(w.fr);
  const pic = wordPicture({ fr: w.fr, en: w.en, g: NOUN.test(w.type) && w.type }, null, { foot: true });
  render('Dictionary', `<section class="learncard wordcard">${pic ? `<div class="wpic low">${pic}</div>` : ''}<div class="zword" lang="fr">${esc(w.fr)}</div>${pron}
      ${W.map(x => `<div class="mean"><span class="lang">English</span><div class="zen">${esc(x.en)}</div><span class="lang">Nepali</span><div class="zen" ${x.ne ? 'lang="ne"' : ''}>${x.ne ? esc(x.ne) : '<span class="muted small">Not in the list yet</span>'}</div></div>`).join('')}
      <p class="small muted">${[type && type, w.qc && 'used in Quebec'].filter(Boolean).map(esc).join(', ')}</p>
      ${piecesHtml(w.fr)}<div class="row hearrow"><button class="primary" id="hear">🔊 Listen</button><button id="slow">🐢 Slower</button>${loopBtn()}${rec ? '<button id="real">🎙 Real person</button>' : ''}</div>${speedHtml()}</section>
    <button class="wide primary startbtn" id="sv" ${has() ? 'disabled' : ''}>${has() ? '✓ In your word cards' : 'Add to my word cards'}</button>
    ${quebec ? `<div class="note" style="margin-top:14px">🍁 ${esc(quebec.note)}</div>` : ''}
    ${S.length ? `<section class="group" style="margin-top:26px"><h3>In a sentence</h3><ul class="rows list">${S.map(s => `<li class="srow"><button class="ghost" data-hear="${esc(s.fr)}" aria-label="Listen">🔊</button><span><span lang="fr" class="tapfr">${esc(s.fr)}</span><span class="muted">${esc(s.en)}</span></span></li>`).join('')}</ul></section>` : ''}
    ${verb ? `<section class="group"><h3>Now (present tense)</h3><ul class="rows list">${verb.present.map(p => `<li class="srow"><button class="ghost" data-hear="${esc(p.replace(/^(ils?)\/elles?/, '$1'))}" aria-label="Listen">🔊</button><span lang="fr">${esc(p)}</span></li>`).join('')}</ul><a class="btn wide" href="#/verb/${verb.id}">Past, future and all other forms</a></section>` : ''}
    ${phrase ? wordByWord(w.fr) : ''}
    ${inL.length ? `<section class="group"><h3>You learn it in</h3><ul class="rows list">${inL.map(l => `<li data-k="grammar"><a class="zrow" href="#/zero/${l.id}">${stopPic({ kind: 'lesson', id: l.id })}<span class="grow">${esc(l.title)}<span class="small muted sub">Lesson ${no(l.id)}</span></span></a></li>`).join('')}</ul></section>` : ''}
    <p class="small muted">${w.wik ? 'Meaning from <a href="https://en.wiktionary.org/wiki/' + encodeURIComponent(w.fr) + '#French" target="_blank" rel="noopener">Wiktionary</a> (CC BY-SA 4.0).' + (w.ne ? ' The Nepali was written by AI. No person has checked it yet.' : '') : `The ${w.src ? 'meanings were' : 'Nepali was'} written by AI. No person has checked ${w.src ? 'them' : 'it'} yet.`}</p>`, { back, side: null });
  $('#hear').onclick = () => say(w.fr); $('#slow').onclick = () => say(w.fr, .55); if (rec) $('#real').onclick = () => { stop(); playRecording(rec, () => say(w.fr)); };
  $('#view').querySelectorAll('[data-hear]').forEach(b => b.onclick = () => say(b.dataset.hear)); wireWords($('#view'));
  $('#sv').onclick = e => { keepWord({ id, fr: w.fr, form: w.fr, en: w.en + (w.ne ? ` · ${w.ne}` : ''), ex: S[0]?.fr || '' }); save(); toast('Added to your word cards ✓'); e.target.disabled = true; e.target.textContent = '✓ In your word cards'; };
  onLeave(stop);
}
