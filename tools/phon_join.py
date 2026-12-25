"""How to say a new word or phrase, put together from the words that data/v2/phon.json and dict.json already know. No sound engine needed.
add([texts]) puts the missing texts into phon.json: the Devanagari line of each text, and single words the app does not know yet.
tools/build_phon.py (with piper-tts) makes all of them again from the sound of the whole phrase; run it when you can."""
import json, os, re
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); F = os.path.join(R, 'data/v2/phon.json')
SIGN = {'अ': '', 'आ': 'ा', 'इ': 'ि', 'ई': 'ी', 'उ': 'ु', 'ऊ': 'ू', 'ए': 'े', 'ऐ': 'ै', 'ओ': 'ो', 'औ': 'ौ'}
CON = {"l": ('ल', 'l'), "d": ('द', 'd'), "j": ('झ़', 'zh'), "n": ('न', 'n'), "s": ('स', 's'), "c": ('स', 's'), "m": ('म', 'm'), "t": ('त', 't'), "qu": ('क', 'k')}
LINK = {**dict.fromkeys('les des aux ses mes nous vous chers deux trois'.split(), 'ज़्'), **dict.fromkeys('un en on'.split(), 'न्'), 'est': 'त्'}      # the last letter is heard before a vowel
MORE = {'brisé': ['bree-ZAY', 'ब्रिज़े'], 'climatique': ['klee-mah-TEEK', 'क्लिमातिक्'], 'malades': ['mah-LAHD', 'मालाद्'], 'occupés': ['oh-kü-PAY', 'ओक्युपे'], 'officielles': ['oh-fee-SYEHL', 'ओफिस्येल्'],
        'rangent': ['RAHNZH', 'राँझ़्'], 'sous-titres': ['soo-TEETR', 'सुतित्र्'], 'souvient': ['soo-VYAN', 'सुभ्येँ'], 'transporte': ['trahns-POHRT', 'त्राँस्पोर्‍त्']}             # words that neither list has: English style, Devanagari
def glue(con, ne):
    "A consonant in front of a word: before a vowel it carries the vowel sign."
    return con + SIGN[ne[0]] + ne[1:] if ne and ne[0] in SIGN else con + '्' + ne if ne else con
DICT = {}
def words(t): return re.findall(r"[^\W\d_]+(?:-[^\W\d_]+)*['’]?", re.sub(r'\(.*?\)', '', t.replace('…', ' ')).lower())
def load():
    ph = json.load(open(F, encoding='utf-8')); ph['w'].update({k: v for k, v in MORE.items() if k not in ph['w']}); DICT.update({r[0]: [r[4], r[5]] for r in json.load(open(os.path.join(R, 'data/v2/dict.json'), encoding='utf-8'))['rows']}); return ph
SPECIAL = re.compile(r"\btous (?=les|ces|mes|tes|ses|nos|vos|leurs)|\ben plus\b|\b(?:six|dix) (?=[bcdfgjklmnpqrstvwxz])")
def beside(w, was, rest):
    "Words that sound different next to some other words. The same rule is in js/say.js. rest = the text from this word on."
    if w == 'tous' and re.match(r'tous (les|ces|mes|tes|ses|nos|vos|leurs)\b', rest): return 'तु'
    if w == 'plus' and was == 'en': return 'प्ल्युस्'
    if w in ('six', 'dix') and re.match(r'(six|dix) [bcdfgjklmnpqrstvwxz]', rest): return 'सि' if w == 'six' else 'दि'
    return ''
def ne(t, ph, missing):
    out, pre, link = [], '', ''; low, at, was = t.lower(), 0, ''
    for w in words(t):
        at = max(low.find(w, at), at); before, was = was, w; other = beside(w, before, low[at:])
        if w[-1] in "'’":
            k = w[:-1]
            if k in CON: pre = CON[k][0]; continue
            w = k + 'e' if k + 'e' in ph['w'] else k
        if w not in ph['w'] and w in DICT: ph['w'][w] = DICT[w]
        s = other or ph['w'].get(w, ['', ''])[1]
        if not s: missing.add(w); continue
        vowel = s[0] in SIGN and not w.startswith(('y', 'oui', 'onz', 'huit', 'h'))
        if pre: s = glue(pre, s)
        elif link and vowel: out[-1] += link
        out.append(s); pre = ''; link = LINK.get(w, '')
    return ' '.join(out)
def add(texts):
    ph = load(); missing, new = set(), 0
    for t in texts:
        old = ph['t'].get(t)
        if old and not SPECIAL.search(t.lower()): continue
        gap = set(); v = ne(t, ph, gap); missing |= gap
        if v and v != old and not gap: ph['t'][t] = v; new += 1
    json.dump(ph, open(F, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':')); return new, sorted(missing)
