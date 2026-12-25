"""Builds data/v2/almost.json ("Words you almost know") from tools/almost-src.txt. Run: python3 tools/build_almost.py"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import phon_join, phon_rules
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); J = lambda f: json.load(open(os.path.join(R, 'data', 'v2', f), encoding='utf-8')); L, bad = [], []
V = J('voices.json'); CLIP = set(V['w']['files']) & set(V['m']['files']); ORDER = [l['id'] for l in J('zero.json')['lessons']]
for n, ln in enumerate(open(os.path.join(R, 'tools', 'almost-src.txt'), encoding='utf-8'), 1):
    ln = ln.strip()
    if ln.startswith('## '):
        i, title, en, fr, after, tip = ln[3:].split(' | '); L.append({'id': i, 'title': title, 'en': en, 'fr': fr, 'after': after, 'tip': tip, 'words': [], 'ask': []}); continue
    if not ln or ln[0] == '#': continue
    if ln[:2] in ('h ', 'n ', 'w '):
        body, why = ln[2:].split(' >> '); p = [x.strip() for x in body.split(' | ')]; q = {'k': ln[0], 'q': p[0], 'ch': p[1:], 'why': why}; L[-1]['ask'].append(q)
        if len(p) != 4 or len(set(p[1:])) != 3: bad.append(f'line {n}: the word and three different answers')
        if q['k'] == 'h' and p[0] not in [w[0] for w in L[-1]['words']]: bad.append(f'line {n}: "{p[0]}" is not in the list of this lesson')
        if (q['k'] == 'n') != bool(re.search(r'\[.+\]', p[0])): bad.append(f'line {n}: only a new word stands in [brackets]')
        if q['k'] == 'n' and re.search(r'\[(.+)\]', p[0])[1].lower() in ' '.join(w[0].lower() for w in L[-1]['words']).split(): bad.append(f'line {n}: this word is not new')
    else:
        p = [x.strip() for x in ln.split(' = ')]
        if len(p) != 3 or not all(p) or not re.search('[\u0900-\u097f]', p[2]): bad.append(f'line {n}: French = English = Nepali'); continue
        if p[0] not in CLIP: bad.append(f'line {n}: "{p[0]}" has no clip of both voices')
        L[-1]['words'].append(p)
for x in L:
    c = ''.join(q['k'] for q in x['ask'])
    if len(x['words']) != 8 or not re.fullmatch('hhhn{3,4}w{2}', c): bad.append(f'{x["id"]}: eight words, then 3 h, 3 or 4 n, 2 w, not {len(x["words"])} and {c}')
    if x['after'] not in ORDER: bad.append(f'{x["id"]}: no lesson {x["after"]}')
if [ORDER.index(x['after']) for x in L] != sorted(ORDER.index(x['after']) for x in L) or len({x['id'] for x in L}) != len(L): bad.append('the order or the ids')
if bad: print('PROBLEMS:\n' + '\n'.join(bad)); sys.exit(1)
json.dump({'lessons': L}, open(os.path.join(R, 'data', 'v2', 'almost.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
say = [w[0] for x in L for w in x['words']] + [q['q'].replace('[', '').replace(']', '') for x in L for q in x['ask'] if q['k'] == 'n'] + [q['ch'][0] for x in L for q in x['ask'] if q['k'] == 'w']
new, missing = phon_join.add(say)
if missing: phon_rules.fill(missing); new, missing = phon_join.add(say)
print(f'PASS almost.json: {len(L)} lessons, {sum(len(x["words"]) for x in L)} words, {sum(len(x["ask"]) for x in L)} questions, {new} new sound lines', missing or '')
