"""Builds data/v2/themes.json (words by theme, before the long talk) from tools/themes-src.txt. Run: python3 tools/build_themes.py. The format is on top of the source file.
It checks that the questions are exactly those of the question bank, that no word is taught twice, and that the model talk really uses the words of its theme."""
import json, os, re, sys, unicodedata
import phon_join
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); J = lambda f: json.load(open(os.path.join(R, f), encoding='utf-8'))
T, bad = [], []; cut = lambda s: [x.strip() for x in s.split('|')]
for n, ln in enumerate(open(os.path.join(R, 'tools', 'themes-src.txt'), encoding='utf-8'), 1):
    ln = ln.strip()
    if ln.startswith('## '): x = {'id': ln[3:].strip(), 'need': [], 'good': [], 'but': [], 'ask': [], 'talk': []}; T.append(x); continue
    if not ln or ln[0] == '#': continue
    k, v = ln.split(':', 1); p = cut(v)
    if k in x and k != 'id' and len(p) == 2: x[k].append(p)
    else: bad.append(f'line {n}: cannot read "{ln[:60]}"')
BANK = {t['id']: t for t in J('data/v2/question-bank.json')['topics']}; norm = lambda s: ' '.join(re.findall(r'[a-z0-9]+', ''.join(c for c in unicodedata.normalize('NFD', s.lower().replace('œ', 'oe')) if not unicodedata.combining(c))))
SMALL = set('le la les l un une des du de d a au aux en et se s etre avoir faire plus trop bien bon bonne on qu ce son sa ses avec loin'.split()); seen = {}
old = {i['fr'].lower(): l['id'] for f in ('zero', 'middle') for l in J(f'data/v2/{f}.json')['lessons'] for i in l['items']}
def used(w, talk): k = [y for y in norm(w).split() if y not in SMALL] or norm(w).split(); return all(any(z.startswith(y[:max(3, len(y) - 2)]) for z in talk) for y in k)
for x in T:
    if x['id'] not in BANK: bad.append(f'{x["id"]}: not a theme of the question bank'); continue
    if [len(x[k]) for k in ('need', 'good', 'but', 'talk', 'ask')] != [4, 4, 4, 6, 5]: bad.append(f'{x["id"]}: needs 4 + 4 + 4 words, 6 lines, 5 questions')
    if {q for q, _ in x['ask']} != set(BANK[x['id']]['task3']): bad.append(f'{x["id"]}: questions differ from the bank: {({q for q, _ in x["ask"]} ^ set(BANK[x["id"]]["task3"]))}')
    x['fr'], x['title'] = BANK[x['id']]['topic'], BANK[x['id']]['en']
    for w, _ in x['need'] + x['good'] + x['but']:
        if w in seen: bad.append(f'{x["id"]}: "{w}" is already in {seen[w]}')
        if w.lower() in old: bad.append(f'{x["id"]}: "{w}" is already taught in lesson {old[w.lower()]}')
        seen[w] = x['id']
    talk = norm(' '.join(l[0] for l in x['talk'])).split(); u = [w for w, _ in x['need'] + x['good'] + x['but'] if used(w, talk)]
    if len(u) < 6: bad.append(f'{x["id"]}: the model talk uses only {len(u)} of its words: {u}')
    if not 65 <= len(talk) <= 125: bad.append(f'{x["id"]}: model talk has {len(talk)} words')
    START = [None, "D'abord,", 'En plus,', 'Par exemple,', 'Par contre,', 'Pour conclure,']
    for s, (l, _) in zip(START, x['talk']):
        if s and not l.startswith(s): bad.append(f'{x["id"]}: a line should start with "{s}": {l[:40]}')
if [x['id'] for x in T] != list(BANK): bad.append('themes are not in the order of the question bank')
if bad: print('PROBLEMS:\n' + '\n'.join(bad)); sys.exit(1)
new, missing = phon_join.add(list(seen) + [l[0] for x in T for l in x['talk']])
if missing: print('PROBLEMS: no sound for', missing); sys.exit(1)
json.dump({'themes': T}, open(os.path.join(R, 'data', 'v2', 'themes.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(f'PASS themes.json: {len(T)} themes, {len(seen)} words, {sum(len(x["ask"]) for x in T)} questions with English, {new} new sound lines')
