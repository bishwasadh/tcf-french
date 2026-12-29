"""How to say a new word or phrase, put together from the words that data/v2/phon.json and dict.json already know. No sound engine needed.
add([texts]) puts the missing texts into phon.json: the Devanagari line of each text, and single words the app does not know yet.
tools/build_phon.py (with piper-tts) makes all of them again from the sound of the whole phrase; run it when you can."""
import json, os, re
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); F = os.path.join(R, 'data/v2/phon.json')
SIGN = {'अ': '', 'आ': 'ा', 'इ': 'ि', 'ई': 'ी', 'उ': 'ु', 'ऊ': 'ू', 'ए': 'े', 'ऐ': 'ै', 'ओ': 'ो', 'औ': 'ौ'}
CON = {"l": ('ल', 'l'), "d": ('द', 'd'), "j": ('झ़', 'zh'), "n": ('न', 'n'), "s": ('स', 's'), "c": ('स', 's'), "m": ('म', 'm'), "t": ('त', 't'), "qu": ('क', 'k')}
LINK = {'eux': 'ज़्', 'quant': 'त्', 'tout': 'त्', 'comment': 'त्', **dict.fromkeys('les des aux ces mes tes ses nos vos leurs nous vous ils elles chers deux trois dans sans chez très plus'.split(), 'ज़्'), **dict.fromkeys('un en on mon ton son'.split(), 'न्'), **dict.fromkeys('est quand vingt cent grand'.split(), 'त्'), **dict.fromkeys('petits grands gros bons beaux nouveaux vieux mauvais premiers derniers prochains anciens plusieurs'.split(), 'ज़्')}      # the last letter is heard before a vowel
# Never linked: et, ou, onze, oui and words with an "aspirated" h; and some pairs. The same lists are in js/say.js.
ALONE = re.compile(r"(?:et|ou|onze|onzième|oui|huit|huitième|hiérarchie|hasard|haricots?|héros|haut|haute|hauts|hautes|hauteur|hockey|hamburgers?|honte|hors|halls?|halte|handicap\w*|hausse|haine|harcèlement|homards?|housse|huées?|hublot|hibou|hâte|hollandais\w*|hongrois\w*|y(?!eux|vette|ves)\w+)\b")
APART = re.compile(r"(?:nous|vous|ils|elles|un|on) (?:à|au|aux|en)\b|(?:ils|elles) aussi\b|son est\b|plus (?:à|au|aux|il|elle|on|un|une)\b")
# Before a noun these are said like the word for "she": un petit appartement = petite, le premier étage = première. Not before small words.
SHE = {'petit': 'petite', 'bon': 'bonne', 'premier': 'première', 'dernier': 'dernière', 'prochain': 'prochaine', 'plein': 'pleine', 'ancien': 'ancienne'}
SMALL = re.compile(r"(?:petit|bon|premier|dernier|prochain|plein|ancien|grand|petits|grands|gros|bons|beaux|nouveaux|vieux|mauvais|premiers|derniers|prochains|anciens|plusieurs) (?:à|au|aux|en|avec|est|était|étaient|ont|a|ai|as|avait|avaient|aura|il|ils|elle|elles|on|un|une|après|avant|aussi|alors|ici|encore|entre|assez|y|où|août|avril|octobre)\b")
def linked(rest):
    "rest = the text from a word on. True when its last letter is heard in the next word: only a space between them, and a vowel next."
    m = re.match(r"[^\W\d_]+ ([aeiouyhàâéèêëîïôûœ].*)", rest); return bool(re.match(r'(?:vingt et|eux autres|petit à)\b|comment allez', rest)) or bool(m) and not (rest.startswith('comment ') and not m[1].startswith('allez')) and not SMALL.match(rest) and not ALONE.match(m[1]) and not APART.match(rest)
MORE = {'brisé': ['bree-ZAY', 'ब्रिज़े'], 'climatique': ['klee-mah-TEEK', 'क्लिमातिक्'], 'malades': ['mah-LAHD', 'मालाद्'], 'occupés': ['oh-kü-PAY', 'ओक्युपे'], 'officielles': ['oh-fee-SYEHL', 'ओफिस्येल्'],
        'rangent': ['RAHNZH', 'राँझ़्'], 'sous-titres': ['soo-TEETR', 'सुतित्र्'], 'souvient': ['soo-VYAN', 'सुभ्येँ'], 'm': ['EHM', 'एम्'], 's': ['EHS', 'एस्'], 'tcf': ['tay-say-EHF', 'तेसेएफ्'], 'transporte': ['trahns-POHRT', 'त्राँस्पोर्‍त्']}             # words that neither list has: English style, Devanagari
def glue(con, ne):
    "A consonant in front of a word: before a vowel it carries the vowel sign."
    return con + SIGN[ne[0]] + ne[1:] if ne and ne[0] in SIGN else con + '्' + ne if ne else con
DICT = {}
def words(t):
    "Every word, and the text from it on."
    t = re.sub(r'\(.*?\)', '', t.replace('…', ' ')).lower(); return [(m[0], t[m.start():]) for m in re.finditer(r"[^\W\d_]+(?:-[^\W\d_]+)*['’]?", t)]
def load():
    ph = json.load(open(F, encoding='utf-8')); ph['w'].update({k: v for k, v in MORE.items() if k not in ph['w']}); DICT.update({r[0]: [r[4], r[5]] for r in json.load(open(os.path.join(R, 'data/v2/dict.json'), encoding='utf-8'))['rows']}); return ph
SPECIAL = re.compile(r"\btous (?=les|ces|mes|tes|ses|nos|vos|leurs)|\bneuf (?=heures|ans)|\ben plus\b|\b(?:six|dix) (?=[bcdfgjklmnpqrstvwxz])")
def beside(w, was, rest):
    "Words that sound different next to some other words. The same rule is in js/say.js. rest = the text from this word on."
    if w == 'tous' and re.match(r'tous (les|ces|mes|tes|ses|nos|vos|leurs)\b', rest): return 'तु'
    if w == 'sens' and was in ('me', 'te'): return 'साँ'
    if w == 'plus' and was == 'en': return 'प्ल्युस्'
    if w in ('neuf', 'dix-neuf') and re.match(r'\S+ (heures|ans)\b', rest): return 'नभ्' if w == 'neuf' else 'दिज़्नभ्'
    if w in ('six', 'dix') and linked(rest): return 'सिज़्' if w == 'six' else 'दिज़्'
    if w in ('six', 'dix') and re.match(r'(six|dix) [bcdfgjklmnpqrstvwxz]', rest): return 'सि' if w == 'six' else 'दि'
    return ''
def ne(t, ph, missing):
    out, pre, link = [], '', ''; was = ''
    for w, rest in words(t):
        before, was = was, w; other = beside(w, before, rest)
        if w[-1] in "'’":
            k = w[:-1]
            if k in CON: pre = CON[k][0]; continue
            w = k + 'e' if k + 'e' in ph['w'] else k
        if w not in ph['w'] and w in DICT: ph['w'][w] = DICT[w]
        if w in SHE and linked(rest): w = SHE[w]
        s = other or ph['w'].get(w, ['', ''])[1]
        if not s: missing.add(w); continue
        if pre: s = glue(pre, s)
        elif link: out[-1] += link
        out.append(s); pre = ''; link = LINK.get(w, '') if linked(rest) and not (w == 'plus' and before == 'en') else ''
    return ' '.join(out)
def add(texts):
    ph = load(); missing, new = set(), 0
    for t in texts:
        old = ph['t'].get(t)
        if old and not SPECIAL.search(t.lower()): continue
        gap = set(); v = ne(t, ph, gap); missing |= gap
        if v and v != old and not gap: ph['t'][t] = v; new += 1
    json.dump(ph, open(F, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':')); return new, sorted(missing)
