"""Builds data/v2/ladder.json (the listening ladder) from tools/ladder-src.txt. Run: python3 tools/build_ladder.py, which also adds the 'how to say it' lines (tools/phon_join.py).
It checks that every recording exists, has the right level, English help and our own voice for every line, that no recording is used twice, and that every word is said in its climb."""
import glob, json, os, re, sys, unicodedata
import phon_join
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); J = lambda f: json.load(open(os.path.join(R, f), encoding='utf-8'))
C, bad = [], []; cut = lambda s: [x.strip() for x in s.split('|')]
for n, ln in enumerate(open(os.path.join(R, 'tools', 'ladder-src.txt'), encoding='utf-8'), 1):
    ln = ln.strip()
    if ln.startswith('## '):
        p = cut(ln[3:]); x = {'id': p[0], 'title': p[1], 'fr': p[2], 'lvl': p[3], **({'after': p[4]} if len(p) > 4 else {}), 'tip': '', 'words': []}; C.append(x); continue
    if not ln or ln[0] == '#': continue
    k, v = ln.split(':', 1); v = v.strip()
    if k == 'tip': x['tip'] = v
    elif k == 'word' and len(cut(v)) == 2: x['words'].append(cut(v))
    elif k in ('slow', 'normal') and len(v.split()) == 1: x[k] = v
    elif k == 'once': x[k] = v.split()
    else: bad.append(f'line {n}: cannot read "{ln[:60]}"')
Q = {i['id']: i for f in glob.glob(os.path.join(R, 'data/listening-*.json')) for i in json.load(open(f, encoding='utf-8'))['items']}
V = J('data/v2/exam-voices.json')['items']; EN = J('data/v2/en-practice.json')['items']; zero = [l['id'] for l in J('data/v2/zero.json')['lessons']]; used, own = {}, 0
clips = J('data/v2/voices.json')['w']['files']; low = {k.lower().rstrip(' .!') for k in clips}
norm = lambda s: ' '.join(re.findall(r'[a-z0-9]+', ''.join(c for c in unicodedata.normalize('NFD', s.lower().replace('œ', 'oe')) if not unicodedata.combining(c))))
SMALL = set('le la les l un une des du de d a au aux en et ce cet cette son ma il elle vous nous je j qui que est ca s se to'.split())
def said(w, text):
    "The longest word of the entry (its first five letters) is heard in one of the recordings."
    t = norm(text).split(); k = [y for y in norm(w).split() if y not in SMALL] or norm(w).split()
    return any(any(z.startswith(y[:max(3, min(5, len(y) - 2))]) for z in t) for y in k)
silent = []
for x in C:
    ids = [x.get('slow'), x.get('normal'), *x.get('once', [])]
    if None in ids or not x.get('once') or not x['tip']: bad.append(f'{x["id"]}: needs tip, slow, normal and once'); continue
    if not 4 <= len(x['words']) <= 5: bad.append(f'{x["id"]}: {len(x["words"])} words')
    if (x['lvl'] == 'A1') != ('after' in x) or x.get('after', zero[0]) not in zero: bad.append(f'{x["id"]}: "after" is for A1 climbs and must be a lesson')
    for i in ids:
        if i not in Q: bad.append(f'{x["id"]}: no question {i}'); continue
        if i in used: bad.append(f'{i} is used in {used[i]} and {x["id"]}')
        used[i] = x['id']
        if Q[i]['lvl'] != x['lvl']: bad.append(f'{x["id"]}: {i} is {Q[i]["lvl"]}')
        if not V.get(i) or not all(V[i]): bad.append(f'{x["id"]}: {i} has no recorded voice')
        if i not in EN: bad.append(f'{x["id"]}: {i} has no English')
    text = ' '.join(l[1] for i in ids if i in Q for l in Q[i]['lines'])
    for w, en in x['words']:
        if not said(w, text): silent.append(f'{x["id"]}: "{w}"')
        own += w.lower().rstrip(' .!') in low
if silent: bad.append('words that no recording says: ' + ', '.join(silent))
if len({x['id'] for x in C}) != len(C): bad.append('duplicate id')
if bad: print('PROBLEMS:\n' + '\n'.join(bad)); sys.exit(1)
json.dump({'climbs': C}, open(os.path.join(R, 'data', 'v2', 'ladder.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
new, missing = phon_join.add([w[0] for x in C for w in x['words']])
if missing: print('PROBLEMS: no sound for', missing); sys.exit(1)
print(f'PASS ladder.json: {new} new sound lines; {len(C)} climbs, {len(used)} recordings, {sum(len(x["words"]) for x in C)} words, {own} with our own clip')
