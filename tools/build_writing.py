"""Builds data/v2/writing-examples.json from tools/writing-src.txt: a plan and a good example for every writing topic, plus new topics.
Run: python3 tools/build_writing.py. The number of words must fit the task, like in the exam."""
import json, os, re, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W = json.load(open(os.path.join(R, 'data/writing.json'), encoding='utf-8'))['tasks']; LIM = {t['id']: (t['min'], t['max']) for t in W}; old = {p['id'] for t in W for p in t['prompts']}
X, new, bad, cur = {}, [], [], None
for n, ln in enumerate(open(os.path.join(R, 'tools', 'writing-src.txt'), encoding='utf-8'), 1):
    ln = ln.strip()
    if ln.startswith('## '):
        p = [y.strip() for y in ln[3:].split('|')]; cur = X[p[0]] = {'plan': [], 'text': [], 'look': []}
        if len(p) == 3: new.append({'id': p[0], 'fr': p[1], 'en': p[2]})
        elif p[0] not in old: bad.append(f'line {n}: unknown topic {p[0]}')
    elif not ln or ln[0] == '#': continue
    elif ln.startswith('title: '): cur['title'] = ln[7:]
    elif ln.startswith('plan: '): cur['plan'] = [y.strip() for y in ln[6:].split(' ; ')]
    elif ln.startswith('look: '): cur['look'].append([y.strip() for y in ln[6:].split('|')])
    else: cur['text'].append(ln)
wc = lambda t: len([w for w in re.split(r"[\s]+", t) if re.search(r'\w', w)])          # like wc() in the app
for i, x in X.items():
    lo, hi = LIM[i.split('-')[0]]; t = '\n'.join(x['text']); w = wc(t)
    if not lo <= w <= hi: bad.append(f'{i}: {w} words, must be {lo} to {hi}')
    if not x.get('title') or len(x['title']) > 30: bad.append(f'{i}: needs a short title')
    if not x['plan'] or not x['look']: bad.append(f'{i}: needs a plan and something to look at')
    for f, _ in x['look']:
        for part in re.split(r'…|,? ?/ ?', f):
            for y in part.split(', ') if f.count(', ') > 1 and '…' not in f else [part]:
                if y.strip(' ?.,') and y.strip(' ?.,').lower() not in t.lower(): bad.append(f'{i}: "{y.strip()}" is not in the text')
    x['text'] = t
for i in old - set(X): bad.append(f'{i}: no example')
# The same topics in short and simple sentences, with the English of every paragraph (tools/writing-simple-src.txt)
E, cur = {}, None
for n, ln in enumerate(open(os.path.join(R, 'tools', 'writing-simple-src.txt'), encoding='utf-8'), 1):
    ln = ln.strip()
    if ln.startswith('## '): cur = E[ln[3:]] = {'fr': [], 'en': []}
    elif not ln or ln[0] == '#': continue
    elif ln.count(' || ') != 1: bad.append(f'simple, line {n}: needs French || English')
    else: f, e = ln.split(' || '); cur['fr'].append(f); cur['en'].append(e)
if set(E) != set(X): bad.append(f'simple: {set(E) ^ set(X)}')
for i, x in E.items():
    lo, hi = LIM[i.split('-')[0]]; w = wc('\n'.join(x['fr']))
    if not lo <= w <= hi: bad.append(f'simple {i}: {w} words, must be {lo} to {hi}')
if bad: print('PROBLEMS:\n' + '\n'.join(bad)); sys.exit(1)
json.dump({'topics': new, 'examples': X}, open(os.path.join(R, 'data/v2/writing-examples.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
json.dump({'texts': E}, open(os.path.join(R, 'data/v2/writing-simple.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(f'PASS writing-examples.json: {len(X)} examples, {len(new)} new topics')
