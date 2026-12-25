"""Builds data/v2/readsteps.json (Reading, step by step) from tools/readsteps-src.txt. Run: python3 tools/build_readsteps.py, which also adds the 'how to say it' lines (tools/phon_join.py).
It checks that every question exists and is used once, that the proof stands in each text, that a question to "tap the line" has at least three lines, and that all English is there."""
import glob, json, os, re, sys
import phon_join
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); J = lambda f: json.load(open(os.path.join(R, f), encoding='utf-8'))
S, bad = [], []; cut = lambda s, by='|': [x.strip() for x in s.split(by)]
for n, ln in enumerate(open(os.path.join(R, 'tools', 'readsteps-src.txt'), encoding='utf-8'), 1):
    ln = ln.strip()
    if ln.startswith('## '):
        p = cut(ln[3:]); x = {'id': p[0], 'title': p[1], 'fr': p[2], 'lvl': p[3], **({'after': p[4]} if len(p) > 4 else {}), 'tip': '', 'words': []}; S.append(x); continue
    if not ln or ln[0] == '#': continue
    k, v = ln.split(':', 1); v = v.strip(); e = x.setdefault('ex', {}) if k in ('kind', 'text', 'en', 'q', 'ev', 'look', 'ch', 'why') else None
    if k == 'tip': x['tip'] = v
    elif k == 'word' and len(cut(v)) == 2: x['words'].append(cut(v))
    elif k in ('text', 'en'): e[k] = v.replace(' / ', '\n')
    elif k == 'q' and len(cut(v)) == 2: e['q'], e['q_en'] = cut(v)
    elif k in ('kind', 'ev', 'look', 'why'): e[k] = v
    elif k == 'ch':
        C = [cut(c) for c in cut(v, ' ; ')]
        if len(C) != 3 or any(len(c) != 2 for c in C) or [c[0][0] == '*' for c in C] != [True, False, False]: bad.append(f'line {n}: three answers with English, the right one first with a star'); continue
        C[0][0] = C[0][0][1:]; e['ch'] = C
    elif k in ('find', 'clock', 'mix'): x[k] = v.split()
    elif k == 'alone' and len(v.split()) == 1: x[k] = v
    else: bad.append(f'line {n}: cannot read "{ln[:60]}"')
Q = {i['id']: i for f in glob.glob(os.path.join(R, 'data/reading-*.json')) for i in json.load(open(f, encoding='utf-8'))['items']}
EN = J('data/v2/en-practice.json')['items']; zero = [l['id'] for l in J('data/v2/zero.json')['lessons']]; used = {}
KINDS = {i['kind'] for i in Q.values()}
def lines(t):
    "The pieces that can be tapped. The same rule is in js/readsteps.js (pieces)."
    return [s for ln in t.split('\n') for s in re.split(r'(?<=[.!?…])(?<!\bM\.)(?<!\bMme\.)\s+(?=[A-ZÀ-ÖØ-Ý«—–-])', ln) if s.strip()]
for x in S:
    if not x['tip']: bad.append(f'{x["id"]}: no tip')
    if (x['lvl'] == 'A1') != ('after' in x) or x.get('after', zero[0]) not in zero: bad.append(f'{x["id"]}: "after" is for A1 lessons and must be a lesson')
    if 'mix' in x: continue
    e = x.get('ex', {})
    for k in ('kind', 'text', 'en', 'q', 'q_en', 'ev', 'look', 'ch', 'why'):
        if not e.get(k): bad.append(f'{x["id"]}: the example has no {k}')
    if e.get('kind') not in KINDS: bad.append(f'{x["id"]}: kind {e.get("kind")}')
    if e.get('ev', '?') not in e.get('text', ''): bad.append(f'{x["id"]}: the proof is not in the example')
    if e.get('text', '').count('\n') != e.get('en', '').count('\n'): bad.append(f'{x["id"]}: the example and its English have different lines')
    if not 4 <= len(x['words']) <= 6: bad.append(f'{x["id"]}: {len(x["words"])} words')
    if len(x.get('find', [])) != 2 or not x.get('alone') or len(x.get('clock', [])) != 3: bad.append(f'{x["id"]}: needs two to find, one alone, three with the clock'); continue
    for i in [*x['find'], x['alone'], *x['clock']]:
        if i not in Q: bad.append(f'{x["id"]}: no question {i}'); continue
        if i in used: bad.append(f'{i} is used in {used[i]} and {x["id"]}')
        used[i] = x['id']
        if Q[i]['ev'] not in Q[i]['text']: bad.append(f'{i}: the proof is not in the text')
        if not all(EN.get(i, {}).get(k) for k in ('text', 'q')) or not (EN[i].get('ch') or all(re.search(r'\d', c) for c in Q[i]['ch'])): bad.append(f'{x["id"]}: {i} has no English')      # numbers need none
    for i in x['find']:
        if i in Q and len(lines(Q[i]['text'])) < 3: bad.append(f'{x["id"]}: {i} has only {len(lines(Q[i]["text"]))} lines to tap')
if len({x['id'] for x in S}) != len(S): bad.append('duplicate id')
if bad: print('PROBLEMS:\n' + '\n'.join(bad)); sys.exit(1)
json.dump({'steps': S}, open(os.path.join(R, 'data', 'v2', 'readsteps.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
new, missing = phon_join.add([w[0] for x in S for w in x['words']])
if missing: print('PROBLEMS: no sound for', missing); sys.exit(1)
print(f'PASS readsteps.json: {new} new sound lines; {len(S)} lessons, {len(used)} questions, {sum(len(x["words"]) for x in S)} words')
