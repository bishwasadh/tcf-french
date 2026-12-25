// Words put in order: "demain je ne travaille pas" is as right as "je ne travaille pas demain". A time, a "s'il vous plaît" or "ici" may stand
// at the start, at the end, or between two parts of the sentence. Everything else has one order. Used by js/zero.js and js/grammar.js.
const DAY = 'lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche', MONTH = 'janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre', LONG = '(?:un|une|deux|trois|quatre|cinq|six|dix|quelques)\\s(?:ans?|mois|semaines?|jours?|heures?|minutes?)';
const FREE = new RegExp(`^(?:(?:(?:hier|demain|${DAY})(?:\\s(?:matin|soir|midi))?)|aujourd'hui|maintenant|ici|ce (?:soir|matin|midi|week-end)|cet (?:après-midi|été|hiver)|cette (?:semaine|année)|le (?:${DAY}|matin|soir|week-end)|tous les (?:jours|matins|soirs)|en (?:${MONTH}|été|hiver|automne|\\d{4})|(?:depuis|pendant|dans) ${LONG}|(?:depuis|dès|avant|après) (?:${DAY}|hier)|s'il (?:vous|te) plaît)$`, 'i');
// After these a new part can't begin: "je | demain", "le | demain", "ne | demain"
const OPEN = /(?:^|\s)(?:je|tu|il|elle|on|nous|vous|ils|elles|ne|me|te|se|le|la|les|un|une|des|du|de|au|aux|à|en|dans|chez|avec|pour|sur|mon|ma|mes|ton|ta|tes|son|sa|ses|notre|nos|votre|vos|leurs?|ce|cet|cette|ces|que|qui|très|trop|plus|est-ce|si|quand|et|ou|mais|suis|es|est|sommes|êtes|sont|ai|as|a|avons|avez|ont|vais|vas|va|allons|allez|vont)$|['’]$/i;
const PART = /^(?:dans|à|au|aux|chez|avec|pour|en|sur|depuis|pendant|parce|j'|je|nous|vous|on|il|elle)$/i;
const low = s => s.toLowerCase().replace(/’/g, "'").replace(/,$/, '');

/** got, want: lists of words. True when they are the same, or when only a time (or "ici", "s'il vous plaît") stands in another good place. */
export function sameOrder(got, want) {
  const G = got.map(low), W = want.map(low), n = W.length; if (G.length !== n) return false; if (G.join(' ') === W.join(' ')) return true;
  for (let len = 1; len <= 4; len++) for (let i = 0; i + len <= n; i++) {
    const part = W.slice(i, i + len).join(' '); if (!FREE.test(part)) continue; const rest = [...W.slice(0, i), ...W.slice(i + len)]; if (rest.length < 2) continue;
    for (let k = 0; k <= rest.length; k++) {
      if (k === i || [...rest.slice(0, k), part, ...rest.slice(k)].join(' ') !== G.join(' ')) continue;
      return k === 0 || k === rest.length || (!OPEN.test(rest[k - 1]) && PART.test(rest[k]));
    }
  }
  return false;
}
