"""Builds data/v2/talks.json (two-way talks) from tools/talks-src.txt. Run: python3 tools/build_talks.py, then python3 tools/voices/exam_cast.py.
It also checks that every model question finds its own answer, with the same rules as find() in js/asked.js."""
import json, os, re, sys, unicodedata
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T, bad = [], []; cut = lambda s: [x.strip() for x in s.split('|')]
for n, ln in enumerate(open(os.path.join(R, 'tools', 'talks-src.txt'), encoding='utf-8'), 1):
    ln = ln.strip()
    if ln.startswith('## '):
        i, t, lvl, who, sit, role = cut(ln[3:]); x = {'id': i, 'title': t, 'lvl': lvl, 'who': who, 'sit': sit, 'role': role, 'goals': [], 'ask': []}; T.append(x); continue
    if not ln or ln[0] == '#': continue
    k, p = ln.split(':', 1); p = cut(p)
    if k == 'goal' and len(p) == 6: x['goals'].append({'want': p[0], 'keys': [[re.sub(r'\.$', ' ', y.strip()) for y in a.split('+')] for a in p[1].split('/')], 'q': p[2], 'qEn': p[3], 'a': p[4], 'aEn': p[5]})
    elif k == 'ask' and len(p) == 2: x['ask'].append(p)
    elif k in ('open', 'end') and len(p) == 2: x[k] = p
    else: bad.append(f'line {n}: cannot read "{ln[:60]}"')
norm = lambda s: ' ' + ' '.join(re.findall(r'[a-z0-9]+', ''.join(c for c in unicodedata.normalize('NFD', s.lower().replace('œ', 'oe')) if not unicodedata.combining(c)))) + ' '
COUNTS = re.compile(r' combien (?:de|d) (?!argent |dollars? |frais |l |la )'); MONEY = {'prix', 'coute', 'tarif', 'loyer', 'salaire'}      # "combien de ..." counts something: never a price
def match(x, said, open_):
    s = norm(said); best = (0, None); counts = COUNTS.search(s)
    for k, g in enumerate(x['goals']):
        v = sum(max(len(y.strip()) for y in a if y[0] != '-') for a in g['keys'] if a[0][0] != '?' and all((' ' + y[1:] not in s) if y[0] == '-' else ' ' + y in s for y in a) and not (counts and any('combien' in y for y in a) and any(b[0] in MONEY for b in g['keys']))) + (.5 if k in open_ else 0)
        if v >= 1 and v > best[0]: best = (v, k)
    return best[1]
for x in T:
    if len(x['goals']) != 6 or len(x['ask']) != 2 or 'open' not in x or 'end' not in x: bad.append(f'{x["id"]}: needs 6 goals, 2 questions back, open and end')
    for k, g in enumerate(x['goals']):
        m = match(x, g['q'], range(6))
        if m != k: bad.append(f'{x["id"]}: "{g["q"]}" finds "{x["goals"][m]["want"] if m is not None else None}"')
if bad: print('PROBLEMS:\n' + '\n'.join(bad)); sys.exit(1)
for x in T:   # all lines of the app in one list, so playLines() and the voice tools can use them: open, 6 answers, 2 questions back, end, not understood, anything else
    x['lines'] = [[x['who'], t] for t in [x['open'][0]] + [g['a'] for g in x['goals']] + [a[0] for a in x['ask']] + [x['end'][0], "Pardon, je n'ai pas bien compris.", 'Autre chose ?']]; x['acc'] = 'qc'
json.dump({'talks': T}, open(os.path.join(R, 'data', 'v2', 'talks.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(f'PASS talks.json: {len(T)} talks, {sum(len(x["goals"]) for x in T)} things to find out')
