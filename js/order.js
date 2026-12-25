// Words put in order: "demain je ne travaille pas" is as right as "je ne travaille pas demain". A time or a "s'il vous plaît" may stand at the start,
// at the end, or between two parts of the sentence, always as one piece: "le samedi", never "samedi" alone. Everything else has one order. Used by js/zero.js and js/grammar.js.
const DAY = 'lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche', MONTH = 'janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre', LONG = '(?:un|une|deux|trois|quatre|cinq|six|dix|quelques)\\s(?:ans?|mois|semaines?|jours?|heures?|minutes?)';
const FREE = new RegExp(`^(?:(?:(?:hier|demain|${DAY})(?:\\s(?:matin|soir|midi))?)|aujourd'hui|maintenant|ici|ce (?:soir|matin|midi|week-end)|cet (?:après-midi|été|hiver)|cette (?:semaine|année)|le (?:${DAY}|matin|soir|week-end)|tous les (?:jours|matins|soirs)|en (?:${MONTH}|été|hiver|automne|\\d{4})|(?:depuis|pendant|dans) ${LONG}|(?:depuis|dès|avant|après) (?:${DAY}|hier)|s'il (?:vous|te) plaît)$`, 'i');
// After these a new part can't begin: "je | demain", "le | demain", "ne | demain"
const OPEN = /(?:^|\s)(?:je|tu|il|elle|on|nous|vous|ils|elles|ne|me|te|se|le|la|les|un|une|des|du|de|au|aux|à|en|dans|chez|avec|pour|sur|mon|ma|mes|ton|ta|tes|son|sa|ses|notre|nos|votre|vos|leurs?|ce|cet|cette|ces|que|qui|très|trop|plus|est-ce|si|quand|et|ou|mais|suis|es|est|sommes|êtes|sont|ai|as|a|avons|avez|ont|vais|vas|va|allons|allez|vont)$|['’]$/i;
const PART = /^(?:dans|à|au|aux|chez|avec|pour|en|sur|depuis|pendant|parce|j'|je|nous|vous|on|il|elle)$/i;
// The piece goes on: "demain | matin", "samedi | prochain". Then it is not a piece.
const MORE = /^(?:matin|soir|midi|prochaine?|derniers?|dernière|passée?|\d+|et|ou|à|au|de|du)$/i, HOOK = /(?:^|\s)(?:depuis|dès|pour|avant|après|jusqu'à|vers|chaque|tous|toute|toutes|autre|autres|même)$/i;
// A new part of the sentence begins here. Nothing moves over it: "je reste ici | parce que je suis malade".
const EDGE = /^(?:parce|car|quand|si|s'ils?|qui|que|qu'.*|dont|où|comme|mais|et|ou|donc|pourtant|puis|alors)$/i, asks = w => /^(?:qu')?est-ce$/i.test(w || '');
const low = s => s.toLowerCase().replace(/’/g, "'").replace(/,$/, '');
const crosses = (rest, i, k) => rest.slice(Math.min(i, k), Math.max(i, k)).some((w, x) => { const at = Math.min(i, k) + x; return EDGE.test(w) && !(at === 0 && /^qui$/i.test(w)) && !(/^que$|^qu'/i.test(w) && (asks(w) || asks(rest[at - 1]) || at === 0)); });

/** got, want: lists of words. True when they are the same, or when only a time (or "ici", "s'il vous plaît") stands in another good place. */
export function sameOrder(got, want) {
  const G = got.map(low), W = want.map(low), n = W.length; if (G.length !== n) return false; if (G.join(' ') === W.join(' ')) return true;
  if (want.slice(0, -1).some(w => /[.?!:]$/.test(w))) return false;      // two sentences: each word stays in its own
  for (let len = 1; len <= 4; len++) for (let i = 0; i + len <= n; i++) {
    const part = W.slice(i, i + len).join(' '); if (!FREE.test(part)) continue;
    if (i && (OPEN.test(W[i - 1]) || HOOK.test(W[i - 1]))) continue; if (i + len < n && !want[i + len - 1].endsWith(',') && MORE.test(W[i + len])) continue;      // only a part of the piece
    if (!i && !want[len - 1].endsWith(',')) continue;      // "Cet hiver est très froid": here it is what the sentence is about
    const rest = [...W.slice(0, i), ...W.slice(i + len)]; if (rest.length < 2) continue;
    for (let k = 0; k <= rest.length; k++) {
      if (k === i || [...rest.slice(0, k), part, ...rest.slice(k)].join(' ') !== G.join(' ') || crosses(rest, i, k)) continue;
      if (part === 'ici' && k !== rest.length && !(k ? /^(?:depuis|pendant|avec|en)$/ : /^(?:il|on)$/).test(rest[k])) return false;
      return k === 0 || k === rest.length || (!OPEN.test(rest[k - 1]) && PART.test(rest[k]));
    }
  }
  return false;
}
