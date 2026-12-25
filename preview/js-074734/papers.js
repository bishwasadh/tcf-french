// The reading texts look like what they are: an email, a text message, a menu, a poster, a newspaper page …
// Only the look changes. The words stay exactly as they are in the question, and every word can still be tapped.
import { thumb } from './art.js';

const KIND = { article: 'news', courriel: 'mail', annonce: 'ad', avis: 'notice', message: 'sticky', panneau: 'sign', menu: 'card', texto: 'sms', 'carte postale': 'post', 'étiquette': 'tag', horaire: 'hours', 'témoignage': 'talk', 'règlement': 'notice', lettre: 'letter', 'publicité': 'promo', forum: 'talk', opinion: 'talk', 'courrier des lecteurs': 'talk', affiche: 'poster' };
const TITLE = /^(article|annonce|avis|panneau|menu|étiquette|horaire|règlement|publicité|affiche)$/, SIGNED = /^(message|texto|courriel|carte postale|lettre|forum|avis)$/;
// A small picture that fits the subject. The first match wins.
const ABOUT = [[/natation|piscine|\bnage/, 'swim', 'blue'], [/guitare|jazz|concert|musique|chorale/, 'music', 'pink'], [/peinture|poterie|dessin/, 'palette', 'sun'], [/yoga|danse|entrainement|sport|tennis|courir|course/, 'medal', 'leaf'], [/\bvelos?\b|cycl/, 'bike', 'teal'],
  [/marche fermier|legume|epicerie|jardin|parcelle|semence|confiture/, 'veg', 'leaf'], [/livre|bibliotheque|librairie|\blire\b/, 'books', 'red'], [/boulangerie|\bpain\b|biscuit/, 'bread', 'sand'], [/soupe/, 'soup', 'sun'], [/petit chat|\bminou/, 'cat', 'pink'], [/cafe|bistro|\bthe\b/, 'mug', 'sand'], [/crepe|cuisine|restaurant|sandwich/, 'plate', 'sun'],
  [/dentaire|dents/, 'teeth', 'teal'], [/clinique|medical|hopita/, 'steth', 'teal'], [/pharmacie/, 'pharm', 'leaf'], [/poste|colis|livraison/, 'parcel', 'sun'], [/cinema|\bfilm/, 'film', 'blue'], [/musee/, 'bank', 'sand'], [/photo/, 'look', 'pink'], [/fumer/, 'no', 'sun'], [/manteau/, 'coat', 'blue'], [/laine|chandail/, 'shirt', 'red'], [/savon/, 'hand', 'teal'], [/lait|jus/, 'milk', 'blue'],
  [/bagage/, 'bags', 'sun'], [/coiffure/, 'p2', 'red'], [/table|bureau en|chaise|meuble|encombrant/, 'table', 'leaf'], [/studio|appartement|locataire|immeuble|logement|resident|communautaire/, 'houses', 'blue'], [/camp\b|parc|arbre|sentier/, 'tree', 'leaf'], [/ascenseur/, 'up', 'sun'], [/\bbus\b|autobus|abribus|transports/, 'bus', 'blue'], [/metro|train|gare|ferree/, 'train', 'teal'],
  [/forfait|mobile|telephone|application/, 'phone', 'teal'], [/ecole|cours|etude|examen|universit|diplome|etudiant/, 'school', 'sun'], [/neige|hiver/, 'snowman', 'blue'], [/fete/, 'party', 'pink'], [/entreprise|travail|serveu|employ|salaire|main-d/, 'worker', 'sun'], [/ruche|jeunes|municipalit|quartier|ville|\brue\b/, 'city', 'teal']];
const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const about = (kind, t) => { const s = plain(t), m = ABOUT.find(a => a[0].test(s)); return m ? thumb(m[1], m[2]) : ({ news: thumb('news', 'sand'), notice: thumb('list', 'sun'), ad: thumb('tag', 'pink'), hours: thumb('clock', 'sun'), poster: thumb('flag', 'red') })[kind] || ''; };
export const topicArt = t => about('', t);
const SHOW = { courriel: ['mail', 'blue'], forum: ['bubble', 'teal'], 'témoignage': ['talk', 'sun'], opinion: ['pen', 'pink'], 'courrier des lecteurs': ['mail', 'leaf'] };
const whole = h => (h.match(/<mark/g) || []).length === (h.match(/<\/mark/g) || []).length;      // a piece never cuts the marked proof in two
let seen = '';

// html = the text of the question, already safe, perhaps with the proof marked.
export function paperHtml(it, html) {
  const k = it.long ? '' : KIND[it.kind]; if (!k) return `<div class="text tapfr" lang="fr">${html}</div>`;
  let h = html, L = h.split('\n'), n = L.length;
  const subject = /^Objet : /.test(it.text), named = (TITLE.test(it.kind) && n > 1 && it.text.split('\n')[0].length < 78) || subject, last = it.text.split('\n').pop();
  const signed = SIGNED.test(it.kind) && n > 1 && last.length < 38 && !/[.!?:]$/.test(last.replace(/^(M|Mme|[A-Z])\. /, ''));
  if (signed && whole(L[n - 1])) h = L.slice(0, -1).join('\n') + `\n<span class="sig">${L[n - 1]}</span>`;
  if (named && whole(L[0])) h = `<b class="ttl">${L[0]}\n</b>` + h.slice(L[0].length + 1);
  h = h.replace(/(\d) (?=[h$%])/g, '$1\u00a0');      // "8 h" and "15 $" stay together
  const say = SHOW[it.kind], pic = say ? '' : k === 'post' ? '' : TITLE.test(it.kind) ? about(k, named ? it.text.split('\n')[0] : it.text) : '', fresh = seen !== it.id; seen = it.id;
  const stamp = k === 'post' ? `<span class="stamp" aria-hidden="true">${thumb(['mountain', 'city', 'leaf', 'snowman'][it.id.length + it.id.charCodeAt(it.id.length - 1) & 3], ['blue', 'sun', 'pink', 'teal'][it.id.charCodeAt(it.id.length - 1) & 3])}</span>` : '';
  return `<div class="paper ${k} ${named ? 'named' : ''} ${fresh ? 'fresh' : ''}">${say ? `<p class="from"><span class="thumb round">${thumb(...say)}</span><b lang="fr">${it.kind[0].toUpperCase() + it.kind.slice(1)}</b></p>` : ''}${stamp}${pic ? `<span class="topic" aria-hidden="true">${pic}</span>` : ''}<div class="text tapfr" lang="fr">${h}</div></div>`;
}
