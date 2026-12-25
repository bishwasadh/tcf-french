"""Builds data/v2/repair.json ("Typical mistakes") from tools/repair-src.txt. Run: python3 tools/build_repair.py"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import phon_join, phon_rules
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); G, bad, pics = [], [], []; it = None
lessons = {l['id'] for l in json.load(open(os.path.join(R, 'data', 'v2', 'grammar.json'), encoding='utf-8'))['lessons']}
for n, ln in enumerate(open(os.path.join(R, 'tools', 'repair-src.txt'), encoding='utf-8'), 1):
    ln = ln.strip()
    if ln.startswith('== '): G.append({'title': ln[3:], 'items': []}); continue
    if not ln or ln[0] == '#': continue
    if ln[0] == '@':
        p = [x.strip() for x in ln[1:].split('|')]
        if len(p) != 5: bad.append(f'line {n}: id | picture | grammar lesson | title | French title'); continue
        pics.append(p[1]); it = {'id': p[0], 'title': p[3], 'fr': p[4], 's': []}; G[-1]['items'].append(it)
        if p[2]: it['g'] = p[2]
        if p[2] and p[2] not in lessons: bad.append(f'line {n}: no grammar lesson {p[2]}')
        continue
    m = re.match(r'(wrong|right|en|why|ne): (.+)$', ln)
    if m: it[m[1]] = m[2]; continue
    m = re.match(r'- (.+?) = (.+)$', ln)
    if not m: bad.append(f'line {n}: not understood: {ln[:60]}'); continue
    fr, en = m[1], m[2]; c = re.match(r'([^{}]*)\{([^{}|]+)\|([^{}]+)\}([^{}]*)$', fr)
    if c:
        w, r = c[2], c[3].split('|'); s = {'a': c[1], 'w': w, 'r': r[0], 'z': c[4], 'en': en}
        if len(r) > 1: s['o'] = r[1:]
        if w in r: bad.append(f'line {n}: wrong and right are the same')
    elif '{' in fr: bad.append(f'line {n}: the braces'); continue
    else: s = {'a': fr, 'en': en}
    if not re.search(r'[.?!]$', fr) or not re.search(r'[.?!]$', en): bad.append(f'line {n}: a sentence ends with a sign')
    it['s'].append(s)
I = [x for g in G for x in g['items']]
for x in I:
    for k in ('wrong', 'right', 'en', 'why'):
        if not x.get(k): bad.append(f'{x["id"]}: no {k}')
    if ['w' in s for s in x['s']] != [True, True, True, False, True, True]: bad.append(f'{x["id"]}: six sentences, and only the fourth is right as it stands')
    if x.get('ne') and not re.search('[\u0900-\u097f]', x['ne']) and 'Nepali' not in x['ne']: bad.append(f'{x["id"]}: ne')
    if len(x.get('why', '')) > 260: bad.append(f'{x["id"]}: why is too long ({len(x["why"])})')
if [x['id'] for x in I] != [f'tm{k:02}' for k in range(1, len(I) + 1)]: bad.append('ids: tm01, tm02 and so on')
if f"const REPAIR = '{' '.join(pics)}'" not in open(os.path.join(R, 'js', 'art.js'), encoding='utf-8').read(): bad.append('js/art.js: REPAIR has other pictures than this file')
full = lambda s, k='r': s['a'] + (s[k] + s['z'] if 'w' in s else '')
say = [x['right'] for x in I] + [full(s) for x in I for s in x['s']]
if len(set(say)) != len(say): bad.append('twice: ' + ', '.join(sorted({t for t in say if say.count(t) > 1})))
if bad: print('PROBLEMS:\n' + '\n'.join(bad)); sys.exit(1)
json.dump({'groups': G}, open(os.path.join(R, 'data', 'v2', 'repair.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
new, missing = phon_join.add(say)
if missing: phon_rules.fill(missing); new, missing = phon_join.add(say)
print(f'PASS repair.json: {len(I)} mistakes in {len(G)} groups, {len(say)} right sentences, {new} new sound lines')
