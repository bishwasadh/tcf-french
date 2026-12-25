"""Builds data/v2/core-words.json from tools/core-src.txt: the words for NCLC 5 that no lesson and no other card teaches yet, in sets of eight (js/sets.js).
Every example has the word in [brackets], so the same line can be used as a gap. Run: python3 tools/build_core.py
Checks: 32 words in each list, nothing twice, nothing that is a card already, the word is in its example, an article for every noun, every word of the examples has a meaning.
Card ids are the words themselves (cw-...) and never change: the progress is saved under them."""
import collections, glob, json, os, re, sys, unicodedata
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import phon_rules, phon_join
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); J = lambda f: json.load(open(os.path.join(R, f), encoding='utf-8'))
G = J('data/v2/glossary.json')['entries']; bad = []; packs = []; words = []
flat = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s) if not unicodedata.combining(c))
EL = re.compile(r"^(?:l|d|j|m|t|s|n|c|qu|jusqu|lorsqu|puisqu)'", re.I)
def lemma(w):
    w = w.lower().replace('’', "'").strip("'-")
    for t in (w, EL.sub('', w), re.sub(r'-(?:t-)?(?:je|tu|il|elle|on|nous|vous|ils|elles|moi|toi|la|le|les|lui|en|y|ci|là)$', '', w)):
        if t in G: return G[t]['lemma'].lower()
tok = lambda s: re.findall(r"[^\W\d_][\w'’-]*", s)
have = {}                                                      # what is a card already
for x in J('data/words.json')['words'] + J('data/v2/exam-words.json')['words']: have[x['fr'].lower()] = 'word card'
for f in ('zero', 'middle'):
    for l in J(f'data/v2/{f}.json')['lessons']:
        for i in l['items']: have.setdefault(i['fr'].lower(), 'lesson ' + l['id'])
for t in J('data/v2/themes.json')['themes']:
    for k in ('need', 'good', 'but'):
        for x in t[k]: have.setdefault(x[0].lower(), 'theme ' + t['id'])
lem_have = {}
for k, v in have.items():
    L = [lemma(w) for w in tok(k)]; L = [x for x in L if x and len(x) > 1 and x not in 'le la les un une des du de se à'.split()]
    if len(L) == 1: lem_have.setdefault(L[0], (k, v))
no = collections.defaultdict(list); soft = []
for ln in open(os.path.join(R, 'tools/core-src.txt'), encoding='utf-8'):
    ln = ln.strip()
    if not ln or ln.startswith('#'): continue
    p = [x.strip() for x in ln.split('|')]
    if ln.startswith('= '): packs.append({'id': p[0][2:].strip(), 'name': p[1], 'can': p[2]}); continue
    if len(p) not in (4, 5): bad.append(f'{len(p)} parts: {ln}'); continue
    fr, en, ex, exen = p[:4]; m = re.search(r'\[(.+?)\]', ex)
    if not m: bad.append('no brackets: ' + ln); continue
    if fr.lower() in have: bad.append(f'{fr}: is a card already ({have[fr.lower()]})')
    core = re.sub(r"^(?:(?:une|un|des|du|de la|le|la|les|se)\s+|l'|s')", '', fr)
    a = {lemma(w) for w in tok(m[1])} - {None}; b = {lemma(w) for w in tok(core)} - {None}
    if not (a & b) and flat(core[:4].lower()) != flat(m[1][:4].lower()): soft.append(f'{fr} / {m[1]}')
    lm = [x for x in b if len(x) > 1]
    if len(lm) == 1 and lm[0] in lem_have: soft.append(f'{fr}: nearly the card "{lem_have[lm[0]][0]}" ({lem_have[lm[0]][1]})')
    if en.startswith('to ') and re.match(r'(?:un|une|le|la|des|du) ', fr): bad.append('verb with an article: ' + fr)
    n = len(tok(ex))
    if not 2 <= n <= 12: bad.append(f'{fr}: example with {n} words')
    if ex[-1] not in '.!?' or exen[-1] not in '.!?': bad.append(f'{fr}: example has no end')
    for w in tok(ex.replace('[', '').replace(']', '')) + tok(re.sub(r'\(.*?\)', '', fr)):
        if not lemma(w): no[w.lower().replace('’', "'")].append(fr)
    pos = 'v' if en.startswith('to ') else 'n' if re.match(r"(?:un|une|le|la|les|des|du|de la|de l') ?|l'", fr) and not fr.startswith('la plupart') else 'x'
    if pos == 'x' and ' ' not in fr and fr != 'quelques-uns' and lemma(fr) and re.search(r"^(?:a |an )", en): bad.append('noun without an article? ' + fr)
    x = {'id': 'cw-' + re.sub(r"[ '’/]+", '-', core.strip()).strip('-').lower(), 'pack': packs[-1]['id'], 'fr': fr, 'en': en, 'ex': ex.replace('[', '').replace(']', ''), 'exEn': exen, 'gap': m[1], 'pos': pos}
    if len(p) == 5: x['note'] = p[4]
    if any(y['id'] == x['id'] for y in words): x['id'] += '-' + pos      # un prêt (a loan), prêt (ready)
    words.append(x)
for k, n in collections.Counter(x['pack'] for x in words).items():
    if n != 32: bad.append(f'{k}: {n} words')
for f in ('id', 'fr', 'ex'):
    bad += [f'twice ({f}): {k}' for k, n in collections.Counter(x[f].lower() for x in words).items() if n > 1]
print(len(packs), 'lists,', len(words), 'words;', collections.Counter(x['pos'] for x in words))
if soft: print('LOOK AT:'); print('\n'.join('  ' + s for s in soft))
if no: bad.append('no meaning in the dictionary: ' + ' '.join(f'{k}[{v[0]}]' for k, v in sorted(no.items())))
print('\n'.join(bad) if bad else 'PASS core-words.json')
if bad: sys.exit(1)
new, missing = phon_join.add([x['fr'] for x in words])      # the "how to say it" lines
if missing: phon_rules.fill(missing); new, missing = phon_join.add([x['fr'] for x in words])
W = J('data/v2/phon.json')['w']
def english(fr):
    "The line under the word: UHN shuh-VAHL."
    return ' '.join(W.get(w, phon_rules.line(w))[0] for w in re.findall(r"[^\W\d_]+(?:-[^\W\d_]+)*", fr.lower()) if len(w) > 1 or w == 'à')
print('phon.json:', new, 'new lines', missing or '')
# How often each word stands in the practice exams (questions, mock tests, long texts): js/sets.js counts how much of them the learner knows.
FR = re.compile(r"\\b(?:le|la|les|un|une|des|je|vous|il|elle|on|est|et|à|de|du|pour|dans|nous)\\b".replace('\\\\', '\\')); KEEP_OUT = {'en', 'textEn', 'exEn', 'why', 'explain', 'pron', 'id', 't', 'note', 'title_en', 'q_en', 'kind', 'lvl', 'ev'}
def strings(o):
    if isinstance(o, str): yield o
    elif isinstance(o, list): yield from (s for x in o for s in strings(x))
    elif isinstance(o, dict): yield from (s for k, x in o.items() if k not in KEEP_OUT for s in strings(x))
C = collections.Counter()
for f in sorted(glob.glob(os.path.join(R, 'data/listening-*.json')) + glob.glob(os.path.join(R, 'data/reading-*.json')) + glob.glob(os.path.join(R, 'data/mock-*.json'))) + [os.path.join(R, 'data/v2/long.json')]:
    for s in strings(json.load(open(f, encoding='utf-8'))):
        if FR.search(s): C.update(l for l in map(lemma, tok(s)) if l)
tot = sum(C.values()); taught = {lemma(w) for k in have for w in tok(k)}; new = taught | {lemma(w) for x in words for w in tok(x['fr'])}
print(f'{tot} words in the practice exams; known with all lessons and cards: {sum(n for l, n in C.items() if l in taught) / tot:.1%} before, {sum(n for l, n in C.items() if l in new) / tot:.1%} with these')
cover = {'total': tot, 'n': {l: n for l, n in C.most_common() if n > 2}}
json.dump({'packs': packs, 'words': words, 'cover': cover}, open(os.path.join(R, 'data/v2/core-words.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
