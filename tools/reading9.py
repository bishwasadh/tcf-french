"""Builds data/reading-9.json and tools/en-src/reading-9.json from tools/reading9-src.txt, and the same for later files.
Run: python3 tools/reading9.py (or: python3 tools/reading9.py 10), then python3 tools/build_en.py"""
import json, os, re, sys
from common import DATA, R, finish, dump
HERE = os.path.dirname(os.path.abspath(__file__))
LEN = {'A2': (45, 75), 'B1': (75, 125), 'B2': (105, 145)}      # words of a text
N = sys.argv[1] if len(sys.argv) > 1 else '9'
items, en, bad = [], [], []
for block in open(os.path.join(HERE, f'reading{N}-src.txt'), encoding='utf-8').read().split('\n@ ')[1:]:
    head, *lines = block.strip('\n').split('\n'); lvl, *kind, tag = head.split(' '); kind = ' '.join(kind)
    cut = lines.index('='); q = next(i for i, l in enumerate(lines) if l.startswith('? '))
    fr, e = '\n'.join(lines[:cut]), '\n'.join(lines[cut + 1:q]); part = lambda l: [x.strip() for x in l[2:].split(' | ')]
    ask = part(lines[q]); ch = [part(l) for l in lines[q + 1:] if l[:2] in ('+ ', '- ')]; right = [i for i, l in enumerate(lines[q + 1:]) if l.startswith('+ ')]; ev = lines[-1][2:]
    n = len(re.findall(r"[^\W\d_][\w'’-]*", fr)); lo, hi = LEN[lvl]
    if not lo <= n <= hi: bad.append(f'{fr[:40]!r} has {n} words, not {lo} to {hi}')
    if len(ch) != 4 or right != [0] or any(len(c) != 3 for c in ch) or len({c[0] for c in ch}) != 4 or not lines[-1].startswith('! '): bad.append(f'{fr[:40]!r}: four answers, the right one first, each with English and a reason')
    if fr.count('\n') != e.count('\n'): bad.append(f'{fr[:40]!r}: the English has other lines')
    items.append(R(lvl, kind, tag, fr, ask[0], [c[0] + ' | ' + c[1] for c in ch], 0, ev, [c[2] for c in ch])); en.append((e, ask[1]))
if bad: print('PROBLEMS\n' + '\n'.join(bad)); sys.exit(1)
out, eng = finish(items, f'R{N}-'), {}
PLACES = [2, 0, 3, 1, 1, 3, 0, 2, 3, 1, 2, 0]      # every place as often as the others
for n, (it, (e, q)) in enumerate(zip(out, en)):
    to, a = PLACES[n % 12], it['a']
    for k in ('ch', 'why'): it[k][to], it[k][a] = it[k][a], it[k][to]
    it['a'] = to
    eng[it['id']] = {'x': e, 'q': q, 'c': [c.split(' | ')[1] for c in it['ch']]}; it['ch'] = [c.split(' | ')[0] for c in it['ch']]
dump(DATA + f'reading-{N}.json', dict(batch=int(N), items=out))
dump(os.path.join(HERE, 'en-src', f'reading-{N}.json'), eng)
longest = sum(len(it['ch'][it['a']]) == max(map(len, it['ch'])) for it in out)
print(f'PASS reading-{N}.json:', len(out), 'questions, right answer longest in', longest, '| place of the right answer', [sum(it['a'] == k for it in out) for k in range(4)])
