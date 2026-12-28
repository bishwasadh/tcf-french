"""Builds data/listening-9.json (listening questions as long as in the exam) and its English, tools/en-src/listening-9.json, from tools/listening9-src.txt.
Run: python3 tools/build_listening9.py && python3 tools/build_en.py"""
import json, os, re, sys
from common import DATA, finish, dump
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); count = lambda s: len(re.findall(r"\w[\w'’-]*", s)); SIZE = {'B1': (50, 100), 'B2': (80, 135)}
src = '\n'.join(l for l in open(os.path.join(R, 'tools/listening9-src.txt'), encoding='utf-8').read().split('\n') if not l.startswith('//')); items, en, bad = [], {}, []
for n, part in enumerate(re.split(r'^# ', src, flags=re.M)[1:], 1):
    L = [x for x in part.strip().split('\n') if x.strip()]; lvl, acc, tag = [x.strip() for x in L[0].split('|')]; C = lambda x: [y.strip() for y in x[2:].split(' | ')]
    say = [(l[0], *[y.strip() for y in l[3:].split(' | ')]) for l in L if re.match('[ABN]: ', l)]; q = next(C(l) for l in L if l[0] == '?'); ch = [C(l) for l in L if l[0] in '=-']; ev = [int(x) - 1 for l in L if l[0] == '>' for x in l[1:].split()]
    w = sum(count(l[1]) for l in say)
    if any(len(l) != 3 for l in say) or len(q) != 2 or len(ch) != 4 or any(len(c) != 3 for c in ch) or not ev or max(ev) >= len(say) or [l[0] for l in L if l[0] in '=-'] != list('=---'): bad.append(f'{n}: a part is missing')
    if not SIZE[lvl][0] <= w <= SIZE[lvl][1]: bad.append(f'{n}: {w} words, {lvl} needs {SIZE[lvl]}')
    bad += [f'{n}: {count(l[1])} words are too many for one clip' for l in say if count(l[1]) > 52]
    items.append(dict(lvl=lvl, acc=acc, tag=tag, lines=[[l[0], l[1]] for l in say], q=q[0], ch=[c[0] for c in ch], a=0, ev=ev, why=[c[2] for c in ch])); en[n] = dict(l=[l[2] for l in say], q=q[1], c={c[0]: c[1] for c in ch})
if bad: print('PROBLEMS:\n' + '\n'.join(bad)); sys.exit(1)
out = finish(items, 'L9-'); dump(DATA + 'listening-9.json', dict(batch=9, items=out))
json.dump({x['id']: dict(en[n], c=[en[n]['c'][c] for c in x['ch']]) for n, x in enumerate(out, 1)}, open(os.path.join(R, 'tools/en-src/listening-9.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
rank = [0] * 4
for x in out:
    m = len(x['ch'][x['a']]); s = [len(c) for c in x['ch']]; f = sum(y > m for y in s); k = s.count(m)
    for j in range(f, f + k): rank[j] += 100 / len(out) / k
print(f'PASS listening-9.json: {len(out)} questions, {sum(count(l[1]) for x in out for l in x["lines"]) // len(out)} words on average; right answer longest to shortest {[round(r) for r in rank]} %')
