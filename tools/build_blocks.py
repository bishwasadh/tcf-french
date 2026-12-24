"""tools/blocks-src.txt -> data/v2/blocks.json (sentence building). Run: python3 tools/build_blocks.py"""
import json, os, re
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B = []; bad = []
ids = {l['id'] for l in json.load(open(os.path.join(R, 'data/v2/zero.json'), encoding='utf-8'))['lessons']}
for ln in open(os.path.join(R, 'tools/blocks-src.txt'), encoding='utf-8'):
    ln = ln.strip()
    if ln.startswith('## '):
        i, a, t = [x.strip() for x in ln[3:].split('|')]; B.append({'id': i, 'after': a, 'title': t, 'why': '', 'f': [], 'p': []})
        if a not in ids: bad.append(i + ' unknown lesson')
    elif ln.startswith('why:'): B[-1]['why'] = ln[4:].strip()
    elif ln[:2] in ('f:', 'p:'):
        x = [y.strip() for y in ln[2:].split('|')]; B[-1][ln[0]].append(x)
        if len(x) != 2 or (ln[0] == 'f' and not all(y.count('{}') == 1 for y in x)): bad.append(ln)
json.dump({'blocks': B}, open(os.path.join(R, 'data/v2/blocks.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('PASS' if not bad and all(b['why'] and len(b['f']) == 3 and len(b['p']) >= 4 for b in B) else ('PROBLEMS', bad), len(B), 'blocks', sum(len(b['f']) * len(b['p']) for b in B), 'sentences')
