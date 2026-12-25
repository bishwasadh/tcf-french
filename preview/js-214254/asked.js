// Understanding a typed or spoken question in the two-way talks (talks.js): what is it about, is it a question at all, and how was it asked? No screen here, so the tests can use it.
export const plain = s => ' ' + (s.toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[a-z0-9]+/g) || []).join(' ') + ' ';
// "Combien" alone asks for the price. "Combien de (enfants, temps, jours)" counts something, so it never counts for a price, a rent or a pay.
const COUNTS = / combien (?:de|d) (?!argent |dollars? |frais |l |la )/, MONEY = /^(prix|coute|tarif|loyer|salaire)$/;
// Hello, thank you and goodbye are no question, and "je n'ai pas compris" wants the last line again. They go first, so that "bonne journée" never asks for the days.
const WEEK = 'lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche';
const POLITE = new RegExp(` (?:bonjour|bonsoir|salut|allo|coucou|merci(?: (?:beaucoup|bien|infiniment))?|bonne (?:journee|soiree|nuit|fin de semaine)|au revoir|a (?:bientot|demain|plus tard|la prochaine)|s il (?:vous|te) plait|excuse[zr]? moi|pardon|d accord|parfait|genial|super|ok|oui|non|tres bien|c est (?:bon|note|tout|gentil)|un (?:instant|moment))(?= )`, 'g');
const AGAIN = / (?:(?:vous |tu )?(?:pouvez|pourriez|peux|pourrais) (?:vous |tu )?)?(?:repeter?\w*|parler plus lentement|plus lentement|moins vite|(?:je )?(?:ne )?comprends? (?:pas|rien)|(?:je )?(?:n )?ai (?:pas|rien) (?:bien |tout )?compris)(?= )/g;
const BYE = new RegExp(` (?:au revoir|bonne (?:journee|soiree|nuit)|c est tout|a (?:bientot|la prochaine)) |^ (?:.* )?merci (?:.* )?a (?:${WEEK}) $|^ a (?:${WEEK}) $`);
// "J'habite ici depuis un an" tells something. With a question word, a "?" or "je voudrais" it is a question.
const TELLS = /^ (?:je (?:cherche|suis|parle|travaille|vais|reviens|vous|te|viens|vis|n)|j (?:habite|ai|etudie|aime|arrive|adore)|mon|ma|mes|nous|il fait|c est (?:bien|beau|parfait|super)) /, ASKS = / (?:est ce|combien|quand|quels?|quelles?|ou|comment|pourquoi|quoi|qui|qu|possible|probleme|ca va|besoin|peux|peut|puis|dois|faut|voudrais|aimerais|veux|savoir) /, OPENS = / (?:renseignements?|informations?|(?:une|des|quelques) questions?) /;
// Questions that no talk is about. The other person does not know what the learner means.
const OFF = / (?:quelle heure est il|il est quelle heure|ou (?:est|sont) (?:la gare|les toilettes|la toilette)|vous appelez vous|tu t appelles|vous vous appelez|(?:plat|film|couleur|livre|sport) prefere|(?:vous avez|avez vous|tu as|as tu) des enfants|premier ministre) /;
const has = (s, y) => s.includes(' ' + y), clean = said => plain(said).replace(AGAIN, ' ').replace(POLITE, ' ').replace(/\s+/g, ' ').replace(/^ (?:alors|et|mais|donc) (?=\S+ \S)/, ' ').replace(new RegExp(`^ a (?:${WEEK}) $`), ' ');
// The longest key word wins; something not asked yet wins a tie. "cher " is a whole word, "-garer" must not be there, "?venir" alone is not sure. Same rules as tools/build_talks.py.
function find(t, s, open, unsure) {
  const counts = COUNTS.test(s); let best = 0, at = -1;
  t.goals.forEach((g, k) => {
    const not = counts && g.keys.some(a => MONEY.test(a[0])), v = g.keys.filter(a => (unsure || a[0][0] !== '?') && a.every(y => (y[0] === '-' ? !has(s, y.slice(1)) : has(s, y.replace('?', '')))) && !(not && a.some(y => y.includes('combien'))))
      .reduce((n, a) => n + Math.max(...a.map(y => (y[0] === '-' ? 0 : y.replace('?', '').trim().length))), 0) + (open.has(k) ? .5 : 0);
    if (v >= 1 && v > best) { best = v; at = k; }
  });
  return at;
}
// What did the learner want? k: this thing, for sure. maybe: this thing, but better ask. again: the last line once more. bye, chat: no question at all.
export function hear(t, said, open) {
  const all = plain(said), s = clean(said), empty = !s.trim(), off = OFF.test(s), tells = !said.includes('?') && TELLS.test(s) && !ASKS.test(s), sure = empty || off ? -1 : find(t, s, open);
  const k = tells ? -1 : sure, again = k < 0 && (all.search(AGAIN) >= 0 || /^ (?:pardon|comment|quoi|hein) $/.test(all)), maybe = k >= 0 || again || empty || off ? -1 : sure >= 0 ? sure : find(t, s, open, true);
  return { k, maybe, again, bye: k < 0 && !again && maybe < 0 && (empty || tells) && BYE.test(all), chat: k < 0 && !again && maybe < 0 && (empty || tells || OPENS.test(s)) };
}
export const match = (t, said, open) => hear(t, said, open).k;
// The ways to ask that the learner used. In the exam six questions with six different beginnings sound much better than six times "est-ce que".
export const WAYS = [['combien', /\bcombien\b/], ['quand', /\bquand\b/], ['où', /(^|[^\p{L}])où(?!\p{L})|^ou est/u], ['comment', /\bcomment\b/], ['pourquoi', /\bpourquoi\b/], ['qui', /(^|\b(?:avec|chez|pour|à|de) )qui\b/], ['quel, quelle', /\bquel(le)?s?\b/], ['qu\'est-ce que', /qu'est[- ]ce qu/], ['est-ce que', /(^|[^'’])est[- ]ce qu/]];
export const waysIn = said => WAYS.filter(([, rx]) => said.some(s => rx.test(s.toLowerCase().replace(/’/g, "'").trim()))).map(w => w[0]);
// Tu or vous? Everybody in a talk says one of the two all the time (tools/tests/fast/talks.mjs checks it), so that is what the learner should say too. The examiner listens for it.
// The Québec question word -tu ("C'est-tu loin ?") is not the pronoun. "Vous" to a friend can also mean several people, so talks.js says that one more softly.
const TU = /(?<![\p{L}-])(?:tu|toi|te|ton|ta|tes)(?!\p{L})|(?<=\p{L}-)(?:tu|toi)(?!\p{L})|(?<![\p{L}-])t['’](?=\p{L})/iu, VOUS = /(?<!\p{L})(?:vous|votre|vos)(?!\p{L})/iu, QC = /(?<!\p{L})(?:c['’]est|y a|(?:ça|il|elle|on) \p{L}+)-tu(?!\p{L})/giu;
export const saysTu = s => TU.test(s.replace(QC, ' ')), saysVous = s => VOUS.test(s.replace(/rendez[- ]vous/giu, ' '));
export const manner = t => { const L = [...t.lines.map(l => l[1]), ...t.goals.map(g => g.q)]; return L.filter(saysTu).length > L.filter(saysVous).length ? 'tu' : 'vous'; };
