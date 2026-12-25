"""Builds data/v2/firstear.json from tools/firstear-src.txt. Every line must have a clip of our own voices, and its English is taken from the lessons where it comes from.
Run: python3 tools/build_firstear.py"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import phon_join, phon_rules
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = lambda *p: os.path.join(R, 'data', *p)
V = json.load(open(D('v2', 'voices.json'), encoding='utf-8'))
plain = lambda t: re.sub(r'\s*[.!…]+\s*$', '', t.lower().replace('’', "'")).strip()          # like plain() in js/speech.js
have = {k: {x for t in V[k]['files'] for x in (t, plain(t))} for k in 'wm'}
EN = {}
def walk(o):
    if isinstance(o, dict):
        for f, e in (('fr', 'en'), ('ex', 'exEn'), ('fr', 'mean')):
            if isinstance(o.get(f), str) and isinstance(o.get(e), str): EN.setdefault(plain(o[f]), o[e])
        for f, e in (('lines', 'en'),):
            L, E = o.get(f), o.get(e); E = E.get('lines') if isinstance(E, dict) else E
            if isinstance(L, list) and isinstance(E, list) and len(L) == len(E):
                for a, b in zip(L, E):
                    a = a[1] if isinstance(a, list) and len(a) > 1 else a
                    if isinstance(a, str) and isinstance(b, str): EN.setdefault(plain(a), b)
        for x in o.values(): walk(x)
    elif isinstance(o, list):
        if len(o) >= 2 and all(isinstance(x, str) for x in o[:2]): EN.setdefault(plain(o[0]), o[1])
        for x in o: walk(x)
for f in ['zero', 'middle', 'stories', 'grammar', 'repeat', 'ask', 'scenes', 'ladder', 'themes', 'blocks', 'first-texts', 'core-words', 'exam-words', 'verbs', 'shadowing', 'recordings', 'talks']:
    if os.path.exists(D('v2', f + '.json')): walk(json.load(open(D('v2', f + '.json'), encoding='utf-8')))
walk(json.load(open(D('words.json'), encoding='utf-8')))
cap = lambda s: s[:1].upper() + s[1:]
def clean(fr, en):          # the word lists write "it's cold" and "how much is it? (short)": here they are whole sentences
    en = cap(re.sub(r'\s*\((short|polite)\)', '', en).strip())
    return en if en[-1] in '.?!' else en + (fr.rstrip()[-1] if fr.rstrip()[-1] in '.?!' else '.')
sets, bad, miss, cur, seen = [], [], [], None, set()
src = open(os.path.join(R, 'tools', 'firstear-src.txt'), encoding='utf-8').read().split('\n')
for ln in src:
    if ln.startswith('en: '): f, e = ln[4:].split(' = ', 1); EN[plain(f)] = e
for n, ln in enumerate(src, 1):
    ln = ln.strip()
    if ln.startswith('## '): i, t, *a = ln[3:].split(' | '); cur = {'id': i, 'title': t, **({'after': a[0]} if a else {}), 'q': []}; sets.append(cur); continue          # after = the beginner lesson it follows on the road
    if not ln or ln[0] == '#' or ln.startswith('en: '): continue
    body, why = ln.split(' >> '); p = [x.strip() for x in body.split(' | ')]; kind = p[0].split()
    L = [cap(x) for x in p[1:]]; q = {'s': L[-4:], 'why': why}
    if kind[0] == 'pic': q['pic'] = kind[1:]
    else: q['ask'] = L[0]
    if len(L) != (4 if kind[0] == 'pic' else 5) or len(set(L)) != len(L): bad.append(f'line {n}: wrong number of sentences')
    for x in L:
        if plain(x) not in have['w'] and x not in have['w'] and plain(x) not in have['m']: bad.append(f'line {n}: no clip for "{x}"')
        if plain(x) not in EN: miss.append(x)
    who = [k for k in 'wm' if all(x in have[k] or plain(x) in have[k] for x in q['s'])]          # one person says all four answers
    if not who: bad.append(f'line {n}: nobody says all four')
    if 'ask' in q:                                                    # and the other one asks: who = the pairs that can do it, the one who answers
        who = [k for k in who if q['ask'] in have['m' if k == 'w' else 'w'] or plain(q['ask']) in have['m' if k == 'w' else 'w']]
        if not who: bad.append(f'line {n}: nobody else can ask "{q["ask"]}"')
    q['who'] = ''.join(who); cur['q'].append(q)
    seen.update(L)
for s in sets:
    if [bool(q.get('pic')) for q in s['q']] != [True] * 4 + [False] * 4: bad.append(s['id'] + ': four pictures, then four questions')
if miss: bad.append('no English:\n  ' + '\n  '.join(sorted(set(miss))))
if bad: print('PROBLEMS:\n' + '\n'.join(bad)); sys.exit(1)
en = {x: clean(x, EN[plain(x)]) for x in sorted(seen)}
json.dump({'sets': sets, 'en': en}, open(D('v2', 'firstear.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
new, missing = phon_join.add(list(en))      # how to say each sentence
if missing: phon_rules.fill(missing); new, missing = phon_join.add(list(en))
ph = phon_join.load(); need = set()          # and each word, for the line in English style
for t in en:
    for w, _ in phon_join.words(t):
        w = w[:-1] if w[-1] in "'’" else w
        if len(w) < 3 or w in ph['w'] or (w + 'e') in ph['w']: continue
        if w in phon_join.DICT: ph['w'][w] = phon_join.DICT[w]; new += 1
        else: need.add(w)
json.dump(ph, open(phon_join.F, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
if need: phon_rules.fill(sorted(need)); print('sounds by rule:', sorted(need))
if missing: print('PROBLEMS: no sound for', missing); sys.exit(1)
if '-v' in sys.argv: print('\n'.join(f'{a} = {b}' for a, b in sorted(en.items())))
print(f'PASS firstear.json: {len(sets)} sets, {sum(len(s["q"]) for s in sets)} questions, {len(en)} sentences, {new} new sound lines')
