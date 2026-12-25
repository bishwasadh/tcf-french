// Marks a text: mistakes with the reason in simple English, a corrected version, what went well, and a rough level.
// Mistakes come from LanguageTool (a free public service, asked only after a tap) and from a few rules of our own for things beginners write.
import { signs } from './sounds-like.js';
import { TYPICAL } from './typical.js';
const API = 'https://api.languagetool.org/v2/check';

// ================= Reasons in simple English =================
// [name, which LanguageTool rules, title, reason, grammar lesson]. The first line that fits is used. small = a detail, shown last.
const KINDS = [
  ['space', /WHITESPACE|ESPACE|^POINTS?_|TIRET|FLECHES|APOS_TYP/, 'Spaces', 'French puts a space before ? ! : and ;', '', true],
  ['comma', /VIRG|PLACE_DE_LA_VIRGULE|COMMA|PUNCTUATION_PARAGRAPH/, 'Comma', 'A comma helps here, for example before “mais” and “car”.', '', true],
  ['capital', /UPPERCASE|MAJUSC|^PRONOMS_PERSONNELS_MINUSCULE|^DET_MAJ/, 'Capital letter', 'A sentence starts with a capital letter. Days, months and languages do not take one.', '', true],
  ['oe', /^OE$/, 'œ', 'o and e are written as one letter here: sœur, cœur, œuf.', '', true],
  ['elision', /^ELISION(?!_NAME)|^EL_|^JUSQUE|^CONJONCTIONS$|^ELISION_/, 'Two vowels meet', 'je, le, la, me, te, se, ne, de and que lose their last letter before a vowel: j\'habite, l\'ami, qu\'il.', 'g15'],
  ['contraction', /^(A_LE|DE_LE|A_LES|DE_LES|AU_LE)/, 'à + le, de + le', 'Two small words melt together: à + le = au, à + les = aux, de + le = du, de + les = des.', 'g26'],
  ['country', /PREP_PAYS|EN_PAYS|AU_PAYS/, 'In a country or a city', 'au Canada, en France, à Toronto: the small word changes with the country. Cities take à.', 'g28'],
  ['have', /^WRONG_ETRE_VPPA$|^OWN_HAVE$/, 'avoir or être', '', 'g09'],
  ['participle', /^(AUX_AVOIR|AUX_ETRE|R_VAVOIR|ETRE_VPPA|VPPA|AVOIR_VPPA|ACCORD_V_PPA|DU_VPPA)|PARTICIPE|_VPPA$(?<!FAIRE_VPPA)/, 'Past form', '', 'g33'],
  ['infinitive', /^(FAIRE_VPPA|CONF_N_V|A_INFINITIF|CONFUSION_PARLEZ_PARLER|POUR_INFINITIF|DE_INFINITIF|V_INF|SONT_INF)|INFINITI|_VINF/, 'Basic verb form', 'After another verb, and after à, de and pour, use the basic form: je veux manger, pour travailler.', 'g41'],
  ['verb', /^(ACCORD_R_PERS_VERBE|ACCORD_SUJET_VERBE|JE_VERBE|ACCORD_PLURIEL|QUI_ACCORD|ACCORD_.*VERBE|AGREEMENT_SUBJ|SUJET_AUXILIAIRE|PRONSUJ|ON_VERBE|TU_)|CONJUGAISON|_AS$/, 'Verb and person', 'The end of the verb changes with the person: je parle, nous parlons, ils parlent.', 'g10'],
  ['subjunctive', /SUBJ/, 'A special verb form', 'After “il faut que”, “je veux que” and feelings like “content que”, the verb takes a special form: que j\'aille, que tu sois.', 'g88'],
  ['si', /^SI$|SI_COND/, 'Sentences with si', 'After “si”, no -rais: si j\'avais le temps, je viendrais.', 'g86'],
  ['polite', /J_AIMERAI|VOUDRAI/, 'je voudrais', 'The polite form ends in -rais: je voudrais, j\'aimerais.', 'g40'],
  ['negation', /^P_V_PAS|NEGATION|^N_|_PAS$|^NE_|OWN_NE/, 'ne … pas', 'In writing, “not” has two parts around the verb: je ne mange pas.', 'g14'],
  ['accentA', /^A_ACCENT|^OU_|^LA_ACCENT|^A_A_/, 'a or à', '“a” means has. “à” means to, at or in. “ou” means or, “où” means where.', 'g25'],
  ['noun', /^(D_N|D_J|D_A_J|D_VPPA|D_JSP|MON_NFS|CE_CET|CET_CE|LES_|UN_|NOM_|DU_|AGREEMENT|ARTICLE|MES_|GENRE)/, 'The small word and the noun', 'le, la, les, un, une, mon, ma, mes must fit the noun.', 'g03'],
  ['adjective', /^(J_N|N_J|ADJ|SONT_SON|TOUT)|POSTPONED/, 'Describing word', 'The describing word fits the noun: un grand parc, une grande maison, deux grandes maisons.', 'g21'],
  ['question', /EST_CE|INTERROG|TRAIT_D_UNION|HYPHEN|QUESTION/, 'Little lines and questions', 'Some words are joined with a little line: est-ce que, avez-vous, peut-être.', 'g17'],
  ['better', /^PLUS_BON|MEILLEUR|MIEUX/, 'bon, meilleur', '“More good” does not exist: bon becomes meilleur, bien becomes mieux.', 'g80'],
  ['quantity', /^OWN_QUANT|BEAUCOUP/, 'After beaucoup', 'After beaucoup, un peu, trop and assez comes a simple “de”: beaucoup de gens.', 'g32'],
  ['small word', /^OWN_PREP/, 'Small word', '', ''],
  // the names of the rules in typical.js; each brings its own reason
  ['one verb', /^OWN_ONEVERB$/, 'One verb is enough', '', 'g10'], ['infinitive', /^OWN_INF$/, 'Basic verb form', '', 'g41'], ['people', /^OWN_VISIT$/, 'Visiting people', '', ''], ['date', /^OWN_DATE$/, 'Days and dates', '', ''], ['missing', /^OWN_MISS$/, 'I miss you', '', ''],
  ['wording', /^OWN_WORD$/, 'Looks English', '', ''], ['quantity', /^OWN_NONE$/, 'Not any: pas de', '', 'g16'], ['cest', /^OWN_CEST$/, 'c’est or il est', '', 'g66'], ['since', /^OWN_SINCE$/, 'depuis', '', 'g75'], ['adjective', /^OWN_FEM$/, 'Describing word', '', 'g21'], ['have', /^OWN_MOVE$/, 'être in the past', '', 'g36'], ['subjunctive', /^OWN_SUBJ$/, 'A special verb form', '', 'g87'],
  ['repeat', /REPEATED|REPETITION/, 'Same word again', 'You use this word several times. Try another one.', '', true],
];
const FEM = /^(la|une|ma|ta|sa|cette|quelle|toute|aucune)$/i, MASC = /^(le|un|mon|ton|son|ce|cet|quel|tout|aucun|du|au)$/i, PLUR = /^(les|des|mes|tes|ses|nos|vos|leurs|ces|aux|quels|quelles|plusieurs|deux|trois|quatre|cinq|six|sept|huit|neuf|dix)$/i;
const bare = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
// m = { rule, cat, bad, good }. Returns { kind, title, why, lesson, small }.
export function explain(m) {
  const { rule, cat, bad, good } = m; const g = (good || '').split(/\s+/), b = bad.trim().split(/\s+/);
  if (/^\d+$/.test(bad.trim()) && good) return { kind: 'number', title: 'Number', why: `Small numbers are better in words: ${good}.`, lesson: '', small: true };
  if (/^tout$/i.test(bad.trim()) && /^tous$/i.test(good || '')) return { kind: 'adjective', title: 'tout, tous', why: 'Before les, tout becomes tous: tous les jours.', lesson: '' };
  if (/SPELL|MORFOLOGIK/.test(rule) || cat === 'TYPOS' || (good && bad.length > 2 && good !== bad && bare(good) === bare(bad))) return good && bare(good) === bare(bad) ? { kind: 'accents', title: 'Accent', why: `The letters are right, only the accent is missing or different: ${good}.`, lesson: '' } : { kind: 'spelling', title: 'Spelling', why: good ? `This word is written “${good}”.` : 'The checker does not know this word. If it is a name, all is well.', lesson: '' };
  const K = KINDS.find(k => k[1].test(rule)) || (cat === 'AGREEMENT' ? KINDS.find(k => k[0] === 'noun') : /TYPOGRAPHIE|MISC/.test(cat) ? KINDS[0] : /VIRGULE|POINT|PUNCT/.test(cat) ? KINDS[1] : /CASING|MAJUSC/.test(cat) ? KINDS[2] : null);
  if (!K) {
    if (/HOMONYM/.test(cat)) return { kind: 'sound-alike', title: 'Sounds the same', why: good ? `Two French words sound alike here. This is the other one: ${good}.` : 'Two French words sound alike here.', lesson: '' };
    if (/TOURS|STYLE|REDONDANCES|PLEONASM/.test(cat)) return { kind: 'wording', title: 'Better wording', why: good ? `French people say “${good}”.` : 'French people say this another way.', lesson: '' };
    return { kind: 'grammar', title: 'Grammar', why: good ? `Write “${good}” here.` : 'Something does not fit here. Look at this part again.', lesson: '' };
  }
  let [kind, , title, why, lesson, small] = K; if (m.why) return { kind, title, why: m.why, lesson: m.lesson ?? lesson, small: !!small };
  if (kind === 'have') { if (/\bsuis\b|\best\b|\bes\b|\bêtes\b|\bsommes\b|\bsont\b/i.test(bad)) why = 'French says “I have” for age, hunger, thirst and fear: j\'ai 25 ans, j\'ai faim.'; else { why = 'aller, venir, arriver, partir, sortir, rester and a few others make their past with être: je suis allé.'; lesson = 'g36'; title = 'être in the past'; } }
  if (kind === 'participle') {
    if (/^(ETRE_VPPA|ACCORD_V_PPA)/.test(rule) && good && (bare(good).startsWith(bare(bad)) || bare(bad).startsWith(bare(good)) || bare(good).slice(0, 4) === bare(bad).slice(0, 4))) { why = `After être, the word fits the person or thing: il est content, elle est contente. Here: ${good}.`; lesson = 'g58'; title = 'Match the person'; }
    else if (/^AUX_AVOIR$/.test(rule)) { why = 'After avoir, the past word does not change: ils ont mangé, elle a mangé.'; }
    else why = `After ${/ETRE/.test(rule) ? 'être' : 'avoir'}, use the past form: j'ai mangé, je suis allé, j'ai fini.`;
  }
  if (kind === 'verb' && good) { const v = bare(good); if (/^(suis|es|est|sommes|etes|sont)$/.test(g.at(-1)) || /\b(suis|es|est|sommes|etes|sont)\b/.test(v)) lesson = 'g05'; else if (/\b(ai|as|a|avons|avez|ont)\b/.test(v)) lesson = 'g07'; else if (/\b(peu[tx]|peuvent|pouv\w+|doi[st]|doivent|dev\w+)$/.test(v)) lesson = 'g41'; else if (/\b(veu[tx]|veulent|voul\w+)$/.test(v)) lesson = 'g40'; else if (/\b(vais|vas|va|vont)$/.test(v)) lesson = 'g38'; else if (/\b(fais|fait|font|faites)$/.test(v)) lesson = 'g71'; else if (/ons$|ez$|ent$/.test(v)) lesson = 'g11'; else if (!/es?$/.test(v)) lesson = ''; why = `The end of the verb changes with the person. Here: ${good}.`; }
  if (kind === 'noun' && good && g.length > 1) {
    const d = g[0], n = g.slice(1).join(' ');
    if (d.toLowerCase() === b[0].toLowerCase()) { why = PLUR.test(d) ? `“${d}” means more than one, so the noun takes an ending: ${n}. You do not hear it.` : `The noun must fit “${d}”: ${n}.`; lesson = 'g04'; }
    else if (/^(mon|ton|son)$/i.test(d) && FEM.test(b[0])) { why = `Before a vowel, ma becomes mon, so that it is easier to say: ${good}.`; lesson = 'g63'; }
    else if (FEM.test(d)) { why = `“${n}” is feminine, so it takes ${d.toLowerCase()}: ${good}.`; lesson = /^(ma|ta|sa)$/i.test(d) ? 'g63' : 'g02'; }
    else if (/^cet$/i.test(d)) { why = `Before a vowel or h, ce becomes cet: ${good}.`; lesson = 'g69'; }
    else if (MASC.test(d)) { why = `“${n}” is masculine, so it takes ${d.toLowerCase()}: ${good}.`; lesson = /^(mon|ton|son)$/i.test(d) ? 'g63' : 'g01'; }
    else if (PLUR.test(d)) { why = `More than one, so: ${good}.`; lesson = 'g04'; }
  }
  if (rule === 'CE_CET') { why = 'Before a vowel or h, ce becomes cet: cet homme, cet appartement.'; lesson = 'g69'; }
  if (/^CET_CE/.test(rule)) lesson = 'g69';
  return { kind, title, why, lesson, small: !!small };
}

// ================= Our own rules =================
// Only things that are wrong in nearly every case. Each: [rule, pattern, right form or function, reason, lesson].
const L = '(?<![\\p{L}\'’-])', L2 = '(?<![\\p{L}-])', R = '(?![\\p{L}-])', VOW = '[aeiouyàâéèêëîïôûh]';
const NOSUIS = 'mangé|parlé|travaillé|étudié|acheté|joué|visité|commencé|habité|téléphoné|cuisiné|dormi|bu|appris|eu';                      // never right after "je suis"
const SUISOK = 'regardé|trouvé|aimé|écouté|fini|choisi|vu|lu|pris|compris|fait|écrit|dit|reçu';                                      // can be right (je suis pris ce soir), but not with a thing after it
const own = [
  ['OWN_ACCENT', `${L}(t)res${R}`, m => `${m[1]}rès`, '', ''],
  ['OWN_HAVE', `${L}(j[e'’]?\\s*)suis\\s+(${NOSUIS}|(?:${SUISOK})(?=\\s+(?:mon|ma|mes|un|une)${R}|\\s+(?:le|la|les|cette?)\\s+(?!lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|matin|midi|soir|nuit|semaine|week-end|jour|mois|fin|même|plus)))${R}(?!\\s+par${R})`, m => `J'ai ${m[2]}`, 'Most verbs make their past with avoir: j\'ai mangé, j\'ai travaillé.', 'g33'],
  ['ELISION_NAME', `${L}(j)e\\s+(?:m['’]?|me\\s+)ap+el+e?${R}(?<!m['’]appelle)`, m => `${m[1]}e m'appelle`, 'My name is: je m\'appelle, with a small line before the vowel and two p, two l.', ''],
  ['D_N', `${L2}((?:apprendre|apprends|apprend|apprenons|étudie[rsz]?|étudions)\\s+)(français|anglais|espagnol|népalais|hindi)${R}(?!\\s+et${R})`, m => `${m[1]}le ${m[2]}`, 'A language takes le after apprendre and étudier: apprendre le français. Only parler goes without: je parle français.', 'g03', false, 'tm11'],
  ['FAIRE_VPPA', `${L}((?:pour|sans)\\s+)(travaill|mang|habit|étudi|achet|écout|cherch|trouv|commenc|prépar|gagn)(?:e|é|ée|ez)${R}`, m => `${m[1]}${m[2]}er`, '', 'g41', false, 'tm25'],
  ['ACCORD_SUJET_VERBE', `(?<=(?:^|[.!?;:,]\\s|\\n|${L}(?:et|que|car|mais|quand|si)\\s)\\s*)((?:les|mes|tes|ses|nos|vos|leurs|ces)\\s+\\p{L}+[sx]\\s+)(va|est|a|avait|était|peut|veut|doit|fait|aime|habite|travaille|mange|parle|joue)${R}`, m => (/^\p{L}+\s+\p{Lu}/u.test(m[1]) ? m[1] + m[2] : m[1] + ({ va: 'vont', est: 'sont', a: 'ont', avait: 'avaient', était: 'étaient', peut: 'peuvent', veut: 'veulent', doit: 'doivent', fait: 'font' }[m[2].toLowerCase()] || m[2] + 'nt')), 'More than one person or thing, so the verb changes too: les enfants vont, les enfants jouent.', 'g11', false, 'tm24'],
  // "J'en ai assez du bruit", "il joue beaucoup du piano", "je prends un peu du gâteau" are right: only after a verb that takes a plain thing, and "un peu" only with a few words
  ['OWN_QUANT', `(?<=${L2}(?<!en\\s+)(?:ai|as|a|avons|avez|ont|avais|avait|avoir|mang\\p{L}*|bois|boit|buv\\p{L}*|boiv\\p{L}*|boire|bu|achèt\\p{L}*|achet\\p{L}*|fais|fait|faire|faisons|faites|font|vois|voit|voir|vu|connais|connaît|connaissons|connaître|lis|lit|lire|gagn\\p{L}*|veux|veut|voulons|faut|trouv\\p{L}*|cherch\\p{L}*|rencontr\\p{L}*|invit\\p{L}*)\\s+(?:pas\\s+)?)(?:(beaucoup|trop|assez)\\s+(?:des|du|de les)\\s+(?!deux|trois|autres|mêmes)(\\p{L}+)|(un peu)\\s+du\\s+(temps|travail|courage|repos|vent|soleil|bruit))${R}(?!\\s+(?:\\p{L}+\\s+)?(?:de|du|des|d['’]|qui|que|qu['’]|dont|où))`, m => { const w = m[2] || m[4]; return `${m[1] || m[3]} ${new RegExp('^' + VOW, 'i').test(w) ? "d'" : 'de '}${w}`; }, '', 'g32', false, 'tm14'],
  ['OWN_QUANT', `(?<=^|[.!?\\n]\\s*)(beaucoup|trop)\\s+des\\s+(gens|personnes)${R}(?!\\s+(?:\\p{L}+\\s+)?(?:de|du|des|d['’]|qui|que|qu['’]|dont|où|présent|invité))`, m => `${m[1]} de ${m[2]}`, '', 'g32', false, 'tm14'],
  ['OWN_PREP', `${L}besoin\\s+(un|une)${R}`, m => `besoin d'${m[1]}`, 'avoir besoin always comes with de: j\'ai besoin d\'un stylo.', ''],
  ['OWN_PREP', `(?<=${L}(?:suis|es|est|sommes|êtes|sont|étais|était|étaient)\\s+)en train\\s+(?=\\p{L}+(?:er|ir|re)${R})`, () => 'en train de ', '“en train de” needs its de: je suis en train de travailler.', '', true],
  ['OWN_PREP', `${L}(cherche[sz]?|cherchent|cherchons|chercher|cherché)\\s+pour\\s+(?=(?:(?:un|une|le|la|les|des|mon|ma|mes)\\s+|l['’])(?:nouvel(?:le)?\\s+|nouveau\\s+|autre\\s+|bon(?:ne)?\\s+|petite?\\s+)?(?:travail|emploi|boulot|job|appartement|logement|maison|chambre|colocataire|école|garderie|cours|livre|stylo|clés?|clefs?|téléphone|magasin|médecin|dentiste|gare|hôtel|restaurant|voiture|solution|adresse)${R}(?!\\s+(?:une?|des|le|la|les)${R}))`, m => `${m[1]} `, 'chercher already means “to look for”, so no pour.', '', true, 'tm05'],
  ['OWN_PREP', `${L2}(?<!(?:suis|es|est|sommes|êtes|sont|être|été|étais|était)\\s+)(attend[sz]?|attendons|attendent|attendre|attendu)\\s+pour\\s+(?=(?:(?:un|une|le|la|les|mon|ma|mes)\\s+|l['’])(?:bus|autobus|train|métro|taxi|avion|réponse|amie?s?|résultats?|médecin|colis)${R})`, m => `${m[1]} `, 'attendre already means “to wait for”, so no pour.', '', true, 'tm05'],
  ['OWN_PREP', `(?<=${L}(?:je|tu|il|elle|on|nous|vous|ils|elles|aim\\p{L}+|veux|veut|vais|va|pas|(?:mon|ma|mes)\\s+\\p{L}+)\\s+(?:beaucoup\\s+)?|${L}j['’](?:ai\\s+)?)(regarde[sz]?|regardent|regardons|regarder|regardé|écoute[sz]?|écoutent|écoutons|écouter|écouté)\\s+(?:à\\s+la|au|à\\s+l['’])\\s*(télé|télévision|film|musique|radio|match|spectacle)${R}(?=(?:\\s+(?:le (?:soir|matin|week-end)|tous les (?:jours|soirs|matins)|chaque (?:jour|soir|matin)))?\\s*(?:[.!?;:]|$))(?<!${L}(?:que|qu['’]|quoi|rien|dont)[^.!?;\\n]*)`, m => `${m[1]} ${/film|match|spectacle/i.test(m[2]) ? 'le' : 'la'} ${m[2]}`, 'regarder means “to look at” and écouter means “to listen to”, so no à.', '', false, 'tm05'],
  ['OWN_PREP', `${L}(joue[sz]?|jouent|jouons|jouer|joué)\\s+(?:le\\s+|la\\s+)?(football|soccer|hockey|tennis|basket|volley|badminton|golf|cricket)${R}`, m => `${m[1]} au ${m[2]}`, 'You play a sport with à: jouer au soccer, jouer au hockey.', 'g71'],
  ['OWN_PREP', `${L}(fait|faisait)\\s+du\\s+(froid|chaud)${R}(?!\\s+et${R})`, m => `${m[1]} ${m[2]}`, 'The weather has no du here: il fait froid, il fait chaud.', 'g71'],
  ['D_N', `${L}(q)uelle\\s+(est|était)\\s+((?:ton|mon|son|votre|notre|leur|le)\\s+(?:nom|prénom|numéro|travail|métier|âge|problème|prix|jour|film|sport|plat))${R}`, m => `${m[1]}uel ${m[2]} ${m[3]}`, 'Quel fits the noun after it, and this noun is masculine.', ''],
  ['ACCORD_R_PERS_VERBE', `${L}(j)e\\s+travail${R}`, m => `${m[1]}e travaille`, 'The verb is je travaille. “Le travail” is the noun, the work.', 'g10', false, 'tm24'],
  ['D_N', `(?<!${L}(?:je|tu|il|elle|on|nous|vous|qui|ne)\\s+)${L}(mon|ton|son|le|un|ce|notre|votre)\\s+travaille${R}`, m => `${m[1]} travail`, 'The noun, the work, is le travail. “Je travaille” is the verb.', ''],
  ['OWN_NE', `(?<=(?<!(?:que|si)\\s+|qu['’]|s['’])${L}(?:je|tu|il|elle|on|nous|vous|ils|elles)\\s+)(?<!${L}(?:personne|rien|aucune?|nul(?:le)?|jamais|ni|guère|point)${R}[^.!?;\\n]*)(ne\\s+|n['’])(?!(?:pas|plus|jamais|rien|que|peu[tx]|pouv\\p{L}*|pourr\\p{L}*|pu|sai[st]|sav\\p{L}*|saur\\p{L}*|os\\p{L}+|cess\\p{L}*)${R})(\\p{L}+)(?!-)(?=\\s+(?:de|du|des|le|la|les|un|une|au|à|dans|viande|pain|lait|café|français|anglais|beaucoup|bien|mon|ma|mes)${R})(?![^.!?;\\n]*${L}(?:pas|plus|jamais|rien|personne|que|qu['’]|aucune?|nul(?:le)?|nulle part|ni|guère|point)${R})`, m => `${m[1]}${m[2]} pas${/^\s+(viande|pain|lait|café)/i.test(m.input.slice(m.index + m[0].length)) ? ' de' : ''}`, '', 'g14', false, 'tm21'],
  ...TYPICAL,
].map(([rule, re, fix, why, lesson, tail, tm]) => ({ rule, re: new RegExp(re, 'giu'), fix, why, lesson, tail, tm }));
export function ownMistakes(text) {
  const out = [];
  for (const r of own) for (const m of text.matchAll(r.re)) { let good = r.fix(m), bad = m[0]; if (/^\p{Lu}/u.test(bad)) good = good[0].toUpperCase() + good.slice(1); else if (/^J'ai/.test(good)) good = 'j' + good.slice(1); if (r.tail) { const n = bad.length - bad.trimEnd().length; bad = bad.trimEnd(); if (n) good = good.trimEnd(); } if (bad.replace(/\s+/g, ' ') !== good) out.push({ at: m.index, len: bad.length, bad, good, rule: r.rule, cat: 'OWN', why: r.why, lesson: r.lesson, ...(r.tm ? { tm: r.tm } : {}) }); }
  return out.filter((m, i) => !out.some((x, j) => j < i && x.at < m.at + m.len && m.at < x.at + x.len));      // two rules for one place: the first one counts
}

// ================= Asking LanguageTool =================
const asked = [];
export async function askChecker(text, url = API) {
  const now = Date.now(); while (asked.length && now - asked[0] > 60000) asked.shift();
  if (asked.length >= 18) throw new Error('Too many checks in one minute. Wait a little and try again.');
  asked.push(now); const stopper = typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(20000) : undefined; let r;
  try { r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ text, language: 'fr' }), signal: stopper }); } catch { throw new Error('The free checker did not answer. Check your internet and try again.'); }
  if (!r.ok) throw new Error(r.status === 429 ? 'The free checker is busy. Try again in a minute.' : 'The free checker has a problem right now (' + r.status + '). Try again later.');
  return (await r.json()).matches || [];
}
const steps = (a, b) => { let p = Array.from({ length: b.length + 1 }, (_, j) => j); for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = q; } return p[b.length]; };
// The suggestion closest to what was written: "Les maison" becomes "Les maisons", not "La maison".
const closest = (bad, list, rule) => list.map((v, i) => [v, steps(bare(bad), bare(v)) * 2 + steps(bad, v) + i * .1 + (v.split(' ')[0].toLowerCase() === bad.split(' ')[0].toLowerCase() ? 0 : /^(ACCORD_R_PERS|A_INFINITIF)/.test(rule) ? 9 : .5)]).sort((x, y) => x[1] - y[1])[0]?.[0] ?? '';
// "achete" can be achète or acheté. After avoir and être it is the past form, and "mon sport préféré" is one too. Everywhere else it is the verb.
const AUX = /(?:^|[\s'’])(?:ai|as|a|avons|avez|ont|avait|avais|suis|es|est|sommes|êtes|sont|était|été|avoir|être)\s+(?:(?:pas|bien|déjà|beaucoup|aussi|toujours|jamais|vraiment|très|trop)\s+)?$/iu;
function accented(text, at, bad, list) {
  const same = list.filter(v => bare(v) === bare(bad)); if (same.length < 2) return '';
  const after = text.slice(at + bad.length), past = AUX.test(text.slice(0, at)) || (/^pr[eé]f[eé]re$/i.test(bad) && /^\s*(?:est|sont|était|c['’]est|[,.:;!?]|$)/i.test(after));
  return same.find(v => /é$/.test(v) === past) || '';
}
// These LanguageTool rules are often wrong in simple texts, or only about style.
const SKIP = /^(SUJET_AUXILIAIRE|PRONSUJ_NONVERBE|VIRG_NON_TROUVEE|COND_VS_FUTUR|OU_LEQUEL|PLACE_ADJ|AIT_AIE_AIES_EST|REMERCIER_POUR|REP_.*|FRENCH_WORD_REPEAT.*)$/;
// A word with a capital inside a sentence, or after "je m'appelle", is a name.
const isName = (text, at, w) => /^\p{Lu}/u.test(w) && (/(?:appelle|suis|nom est|avec|Monsieur|Madame|Mme|M\.|cher|chère|bonjour|salut),?\s+$/iu.test(text.slice(0, at)) || !/(^|[.!?…:\n]\s*)$/u.test(text.slice(0, at)) || /^\s*(,|$|\n)|^(?:\s+\p{Lu}[\p{L}-]*)+\s*$/u.test(text.slice(at + w.length)));
// "Premierement, ..." and "Malheureusment, ..." open a sentence: no names, although they have a capital and a comma.
const OPENERS = /^(?:\p{L}+ment|bonjour|bonsoir|salut|merci|coucou|cependant|pourtant|ensuite|enfin|puis|alors|donc|après|avant|aujourd'hui|hier|demain|maintenant|parfois|souvent|quelquefois|toutefois|néanmoins|bref|désolée?|d'abord|peut-être)$/iu;
const opener = (text, m) => m.bad.length > 3 && (bare(m.good) === bare(m.bad) || OPENERS.test(m.good)) && /(^|[.!?…:]\s+|\n\s*)$/u.test(text.slice(0, m.at)) && /^\s*,\s*\p{L}/u.test(text.slice(m.at + m.len));
export function toMistakes(text, matches) {
  const theirs = matches.map(m => { const bad = text.slice(m.offset, m.offset + m.length); return { at: m.offset, len: m.length, bad, good: accented(text, m.offset, bad, (m.replacements || []).slice(0, 8).map(r => r.value)) || (m.rule.id === 'FR_SPELLING_RULE' && /^\p{Lu}/u.test(bad) && (m.replacements || []).slice(0, 5).map(r => r.value).find(v => OPENERS.test(v))) || closest(bad, (m.replacements || []).slice(0, 8).map(r => r.value), m.rule.id), rule: m.rule.id, cat: m.rule.category?.id || '', fr: m.message }; })
    .filter(m => !(/SPELL|MORFOLOGIK/.test(m.rule) && isName(text, m.at, m.bad) && !opener(text, m)) && !(m.rule === 'TRES' && /^très$/i.test(m.bad)) && !SKIP.test(m.rule));
  const mine = ownMistakes(text), hit = (a, b) => a.at < b.at + b.len && b.at < a.at + a.len;
  const all = [...mine, ...theirs.filter(t => !mine.some(o => hit(o, t)))].sort((a, b) => a.at - b.at || b.len - a.len); const out = [];
  for (const m of all) if (!out.length || m.at >= out[out.length - 1].at + out[out.length - 1].len) out.push({ ...m, ...explain(m) });
  return out;
}
export const applyFixes = (text, M) => { let s = '', p = 0; for (const m of M) { if (!m.good && !/VIRG|WHITESPACE|ESPACE|REPET/.test(m.rule)) continue; if (m.kind === 'repeat') continue; s += text.slice(p, m.at) + m.good; p = m.at + m.len; } return s + text.slice(p); };

// Everything about one text. The corrected text is checked again, because one repair often shows the next one (Je suis 25 ans, Je ai 25 ans, J'ai 25 ans).
export async function markText(text, ask = askChecker, rounds = 3) {
  const first = toMistakes(text, await ask(text)); let better = applyFixes(text, first), offline = false; const later = [];
  for (let k = 1, last = first; k < rounds && last.length && better !== text; k++) {
    let M; try { M = toMistakes(better, await ask(better)); } catch { offline = true; break; }
    const next = applyFixes(better, M); if (next === better) break;
    // The second look changed a word that the first look had changed (tu veut, tu veux, que tu veuilles): show the last form and its reason.
    for (const m of M) { const f = !m.small && m.good && better.split(m.bad).length === 2 && first.find(x => x.good === m.bad); if (f) Object.assign(f, { good: m.good, rule: m.rule, cat: m.cat }, explain({ ...m, bad: f.bad })); }
    later.push(...M.filter(m => !m.small && m.good && text.includes(m.bad) && !first.some(f => f.good && f.good.includes(m.bad)))); better = next; last = M;
  }
  return { mistakes: first, later, better, offline, level: writingLevel(text, first.length + later.length) };
}
// The words of the new text, each with new: true if it was not there before.
export function changes(from, to) {
  const cut = t => t.match(/\s+|[^\s]+/g) || [], a = cut(from).filter(x => /\S/.test(x)), b = cut(to), w = b.filter(x => /\S/.test(x)); const n = a.length, m = w.length, D = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) D[i][j] = a[i] === w[j] ? D[i + 1][j + 1] + 1 : Math.max(D[i + 1][j], D[i][j + 1]);
  const same = new Set(); for (let i = 0, j = 0; i < n && j < m;) if (a[i] === w[j]) { same.add(j); i++; j++; } else if (D[i + 1][j] >= D[i][j + 1]) i++; else j++;
  let k = -1; return b.map(t => (/\S/.test(t) ? (k++, { t, new: !same.has(k) }) : { t, new: false }));
}

// ================= Rough level =================
// Based on TCFLE-8, 6,569 texts that people wrote in the real TCF, each marked by two examiners (Wilkens and others, EMNLP 2023).
// The number of mistakes LanguageTool finds for each word follows the level more closely than anything else they measured (-0.77).
// Middle values and spreads for A1 to C2, read from their Figure 2 and Table 1. How we combine them is our own.
export const LV = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const STUDY = {
  err: [[.388, .288, .196, .131, .097, .083], [.096, .104, .085, .067, .058, .057], 1],          // mistakes for each word
  rich: [[30, 37.5, 50.4, 59.5, 62, 63.7], [9.4, 13.3, 16.3, 15.2, 14.8, 16.9], .6],                // different words, squared, divided by all words
  long: [[1.248, 1.304, 1.367, 1.415, 1.454, 1.49], [.11, .11, .097, .1, .103, .107], .6],          // syllables in a word
};
const MARK = [1, 4, 7.5, 11.5, 15.5, 19];                              // out of 20: A1 1, A2 2-5, B1 6-9, B2 10-13, C1 14-17, C2 18-20
export const textWords = t => (t.toLowerCase().replace(/’/g, "'").match(/\p{L}+'|\p{L}+(?:-\p{L}+)*/gu) || []);
export const syllables = w => Math.max(1, (signs(w).match(/[aeiouyxAOI]/g) || []).length);
export function writingLevel(text, mistakes) {
  const W = textWords(text), n = W.length; if (n < 40) return null;
  const x = { err: mistakes / n, rich: new Set(W).size ** 2 / n, long: W.reduce((a, w) => a + (w.endsWith("'") ? 0 : syllables(w)), 0) / W.filter(w => !w.endsWith("'")).length };
  const lp = LV.map((_, i) => Object.entries(STUDY).reduce((a, [k, [mid, sd, weight]]) => a - weight * (((x[k] - mid[i]) / sd[i]) ** 2 / 2 + Math.log(sd[i])), 0)); const top = Math.max(...lp); const p = lp.map(v => Math.exp(v - top)), sum = p.reduce((a, b) => a + b, 0);
  const share = p.map(v => v / sum), at = share.indexOf(Math.max(...share)), side = (share[at - 1] || 0) > (share[at + 1] || 0) ? at - 1 : at + 1, top2 = ceiling(text);
  // Few mistakes alone are not a high level: a simple text without mistakes stays a simple text.
  const pair = (share[side] > .25 ? [Math.min(at, side), Math.max(at, side)] : [at, at]).map(i => Math.min(i, top2));
  const mark = Math.min([1, 5, 8, 12][top2], share.reduce((a, v, i) => a + v * MARK[i], 0));
  return { level: [...new Set(pair)].map(i => LV[i]), mark: Math.max(1, Math.round(mark)), per100: Math.round(x.err * 100), words: n, held: Math.max(at, 0) > top2, share, x };
}
// The highest level the sentences themselves can show, after the European descriptions of the levels: A2 simple sentences, B1 joined ideas about
// the past, plans and reasons, B2 a developed text with finer links and verb forms. Never above B2: a machine cannot judge ideas and style.
const RE = (words, f = 'iu') => new RegExp(`(?<!\\p{L})(?:${words})(?!\\p{L})`, f);
export function ceiling(text) {
  const t = text.toLowerCase().replace(/’/g, "'"), links = linksIn(text), n = textWords(text).length;
  const past = PAST.test(t) || RE('\\p{L}{2,}(?:ais|ait|aient|ions|iez)').test(t), plans = FUTURE.test(t), join = RE("qui|que|qu'|où|dont|quand|si|parce que|parce qu'|pour que").test(t);
  const fine = ['cependant', 'pourtant', 'd\'un côté', 'd\'une part', 'en effet', 'par contre', 'c\'est pourquoi', 'malgré', 'même si', 'tandis que', 'afin de', 'de plus', 'grâce à'].filter(l => links.includes(l)).length;
  const forms = [RE('\\p{L}{2,}(?:rais|rait|raient|rions|riez)'), RE('soit|soient|sois|puisse|puissent|fasse|fassent|aille|aillent|ait|aient|sache'), RE('dont|lequel|laquelle|auquel|ce qui|ce que|en \\p{L}{2,}ant')].filter(r => r.test(t)).length;
  return fine >= 1 && forms >= 1 && links.length >= 3 && n >= 90 ? 3 : (past || plans || VIEW.test(t)) && join && links.length >= 2 && n >= 55 ? 2 : 1;
}

// ================= What went well =================
const PAST = /(?<!\p{L})(?:ai|as|a|avons|avez|ont|suis|es|est|sommes|êtes|sont)\s+(?:(?:pas|bien|déjà|beaucoup|aussi|tous|toujours|jamais|vraiment)\s+)?(?:\p{L}{2,}(?:é|és|ée|ées)|(?:fini|choisi|parti|sorti|dormi|servi|réussi|pris|mis|appris|compris|fait|dit|écrit|vu|lu|bu|eu|reçu|venu|devenu|revenu|voulu|pu|su|connu|perdu|attendu|entendu|répondu|vendu|ouvert|offert|découvert)(?:e|s|es)?)(?!\p{L})/u;
const VIEW = /à mon avis|à mon sens|à mes yeux|je (?:pense|crois|trouve|dirais) qu|j'estime qu|il me semble|selon moi|d'après moi|pour moi,|pour ma part|en ce qui me concerne|personnellement|je suis (?:plutôt |tout à fait )?(?:d'accord|favorable|pour |contre )/;
const FUTURE = /(?<!\p{L})(?:(?:vais|vas|va|allons|allez|vont)\s+(?:me |te |se |vous |nous )?\p{L}+(?:er|ir|re|oir)|\p{L}{2,}(?:erai|erons|erez|eront|irai|rai))(?!\p{L})/u;
export const LINKS = ['parce que', 'parce qu\'', 'mais', 'donc', 'alors', 'car', 'cependant', 'pourtant', 'd\'abord', 'ensuite', 'puis', 'enfin', 'finalement', 'par exemple', 'en effet', 'par contre', 'de plus', 'aussi', 'quand', 'si', 'd\'un côté', 'de l\'autre', 'd\'une part', 'd\'autre part', 'en conclusion', 'pour conclure', 'c\'est pourquoi', 'grâce à', 'malgré', 'même si', 'surtout', 'tandis que', 'afin de'];
export function linksIn(text) { const t = ' ' + text.toLowerCase().replace(/’/g, "'").replace(/[^\p{L}' -]/gu, ' ').replace(/\s+/g, ' ') + ' '; return LINKS.filter(l => t.includes(' ' + l + (l.endsWith("'") ? '' : ' '))).map(l => l.replace(/ qu'$/, ' que')).filter((l, i, a) => a.indexOf(l) === i); }
export function goodThings(text, { min = 0, max = 0, id = '' } = {}, mistakes = []) {
  const t = text.toLowerCase().replace(/’/g, "'"), n = (text.trim().match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) || []).length, out = [], links = linksIn(text), all = textWords(text).length;
  if (min && n >= min && n <= max) out.push(`The length is right: ${n} words.`);
  if (links.length > 1) out.push(`You join your ideas: ${links.slice(0, 5).join(', ')}.`);
  if (PAST.test(t)) out.push('You talk about the past.');
  if (FUTURE.test(t)) out.push('You talk about the future.');
  if (VIEW.test(t)) out.push('You give your opinion clearly.');
  if (id === 't1' && /^(bonjour|salut|cher|chère|chers|coucou|allô|madame|monsieur)/.test(t)) out.push('You start with a greeting.');
  if (all > 20 && !mistakes.filter(m => !m.small).length) out.push('The checker found no mistake in your grammar or spelling.');
  return out.slice(0, 4);
}
