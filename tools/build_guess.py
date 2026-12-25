"""tools/guess-src.txt -> data/v2/guesses.json (the small guesses inside the beginner lessons). Run after build_zero.py."""
import json, os, re, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
lessons = {l['id']: l for l in json.load(open(os.path.join(ROOT, 'data/v2/zero.json'), encoding='utf-8'))['lessons']}
out, bad, cur = {}, [], None
for n, line in enumerate(open(os.path.join(ROOT, 'tools/guess-src.txt'), encoding='utf-8'), 1):
    line = line.strip()
    if not line or line[0] == '#': continue
    if line[0] == '@':
        cur = line[1:]; out[cur] = []
        if cur not in lessons: bad.append(f'line {n}: no lesson {cur}')
        continue
    parts = [p.strip() for p in line.split(' |')]
    if len(parts) != 4: bad.append(f'line {n}: needs 4 parts, has {len(parts)}'); continue
    fr, pieces, q, ch = parts; ch = [c.strip() for c in ch.split(' / ')]
    if fr not in [i['fr'] for i in lessons.get(cur, {'items': []})['items']]: bad.append(f'line {n}: "{fr}" is not a word of {cur}')
    if len(ch) != 3 or len(set(ch)) != 3: bad.append(f'line {n}: needs 3 different answers')
    P = []
    for p in pieces.split(';'):
        m = re.match(r'(.+?) ([=~]) (.+)$', p.strip())
        P.append({'fr': m[1], ('en' if m[2] == '=' else 'snd'): m[3]} if m else {'txt': p.strip()})
    out[cur].append({'fr': fr, 'p': P, **({'q': q} if q else {}), 'ch': ch})
bad += [f'{i}: no guess' for i in lessons if not out.get(i)]
if bad: sys.exit('PROBLEMS:\n' + '\n'.join(bad))
json.dump({'lessons': out}, open(os.path.join(ROOT, 'data/v2/guesses.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(f'PASS guesses.json: {len(out)} lessons, {sum(map(len, out.values()))} guesses')
