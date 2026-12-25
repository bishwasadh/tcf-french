"""Builds data/v2/ask.json ("Ask out loud", js/ask.js) from tools/ask-src.txt. Run: python3 tools/build_ask.py
Also gives every new sentence a Devanagari line in data/v2/phon.json, put together from its words, until tools/build_phon.py is run again."""
import json, os, re, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
J = lambda f: json.load(open(os.path.join(R, f), encoding='utf-8'))
lessons = [l['id'] for l in J('data/v2/zero.json')['lessons']]
S, bad = [], []
for n, ln in enumerate(open(os.path.join(R, 'tools', 'ask-src.txt'), encoding='utf-8'), 1):
    ln = ln.strip()
    if ln.startswith('## '):
        p = [x.strip() for x in ln[3:].split('|')]
        if len(p) != 3 or p[1] not in lessons: bad.append(f'line {n}: ## id | lesson | title'); continue
        S.append({'id': p[0], 'after': p[1], 'title': p[2], 'q': []})
    elif ln.startswith('q:'):
        p = [x.strip() for x in ln[2:].split('|')]
        if len(p) != 6 or not all(p): bad.append(f'line {n}: q needs 6 parts'); continue
        sit, fr, en, pron, start, more = p
        if not fr.lower().startswith(start.lower().rstrip(',')): bad.append(f'line {n}: the first words are not the start of the question')
        S[-1]['q'].append({'sit': sit, 'fr': fr, 'en': en, 'pron': pron, 'start': start, 'alt': [x.strip() for x in more.split(';')]})
    elif ln.startswith('a:'):
        p = [x.strip() for x in ln[2:].split('|')]
        if len(p) != 4 or len(set(p[1:])) != 3: bad.append(f'line {n}: a needs the answer and 3 different meanings'); continue
        S[-1]['q'][-1]['a'] = {'fr': p[0], 'ch': p[1:]}
for s in S:
    if len(s['q']) != 3 or not all('a' in q for q in s['q']): bad.append(f'{s["id"]}: needs 3 questions with their answers')
if len({s['id'] for s in S}) != len(S): bad.append('double id')
if [lessons.index(s['after']) for s in S] != sorted(lessons.index(s['after']) for s in S): bad.append('not in the order of the lessons')
if bad: print('PROBLEMS:\n' + '\n'.join(bad)); sys.exit(1)
json.dump({'sets': S}, open(os.path.join(R, 'data', 'v2', 'ask.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))

ph = J('data/v2/phon.json'); W = ph['w']; EL = {"c'": 'स', "s'": 'स', "j'": 'झ़', "m'": 'म', "d'": 'द', "l'": 'ल', "qu'": 'क', "n'": 'न', "t'": 'त'}; VOW = {'आ': 'ा', 'इ': 'ि', 'ए': 'े', 'ओ': 'ो', 'उ': 'ु', 'यु': '्यु', 'अ': ''}
def word(w):
    if w in W: return W[w][1]
    m = re.match(r"(qu'|[csjmdlnt]')(.+)", w)
    if m and m[2] in W:
        x = W[m[2]][1]
        for v in sorted(VOW, key=len, reverse=True):
            if x.startswith(v): return EL[m[1]] + VOW[v] + x[len(v):]
        return EL[m[1]] + '्' + x
    if '-' in w: L = [word(y) for y in w.split('-') if y]; return ''.join(L) if all(L) else None
    return None
# Known pieces first ("vous êtes" is said with a z in the middle), then word by word.
KNOWN = {**{re.sub(r"[^\w' -]", '', k.lower().replace('’', "'")).strip(): v for k, v in ph['t'].items()}, 'vous ouvrez': 'भुज़ुभ्रे', 'ouvrez-vous': 'उभ्रेभु', "qu'il y a": 'किल्या', "est-ce qu'il y a": 'एस्किल्या', 'où est-ce que vous': 'उ एस्क भु', 'est-ce que': 'एस्क', 'quand est-ce que': 'काँतेस्क', 'il y a': 'इल्या',
         'deux heures': 'द ज़र्', 'dix heures': 'दि ज़र्', 'six heures': 'सि ज़र्', 'vingt-deux heures': 'भेँत्द ज़र्', 'vos heures': 'भो ज़र्', 'quelle heure': 'केलर्'}
def line(t):
    L = re.findall(r"[\w'-]+", t.lower().replace('’', "'")); out = []; i = 0
    while i < len(L):
        for k in range(min(7, len(L) - i), 0, -1):
            x = KNOWN.get(' '.join(L[i:i + k])) if k > 1 else word(L[i])
            if x: out.append(x); i += k; break
        else: return None
    return ' '.join(out)
new, none = 0, []
for s in S:
    for q in s['q']:
        for t in [q['fr'], q['a']['fr'], *q['alt']]:
            if t in ph['t']: continue
            x = line(t)
            if x: ph['t'][t] = x; new += 1
            else: none.append(t)
json.dump(ph, open(os.path.join(R, 'data', 'v2', 'phon.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(f'PASS ask.json: {len(S)} sets, {sum(len(s["q"]) for s in S)} questions; {new} new Devanagari lines, without one: {none}')
