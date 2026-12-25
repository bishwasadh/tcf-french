"""Builds data/v2/write.json ("Write it step by step") from tools/write-src.txt. Run: python3 tools/build_write.py
Checks the number of words of every example against the exam (task 3 also 40 to 60 and 80 to 120), that every step has a start of a sentence,
and that the length of an answer gives nothing away. Also adds the "how to say it" lines of the phrases (tools/phon_join.py)."""
import collections, hashlib, json, os, random, re, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SIZE = {'t1': (60, 120), 't2': (120, 150), 't3': (120, 180)}
count = lambda s: len([w for w in re.split(r'\s+', s) if re.search(r'[\w]', w)])          # the same way as wc() in js/ui.js
src = '\n'.join(l for l in open(os.path.join(R, 'tools', 'write-src.txt'), encoding='utf-8').read().split('\n') if not l.startswith('//'))
G, bad = [], []; rank = [0] * 3
for part in re.split(r'^# ', src, flags=re.M)[1:]:
    head, rest = part.split('\n', 1); i, task, title, title_en = [x.strip() for x in head.split('|')]
    top, *steps = re.split(r'^\+ ', rest, flags=re.M); g = dict(id=i, task=task, title=title, title_en=title_en, docs=[], q=[])
    for l in filter(None, map(str.strip, top.split('\n'))):
        k, v = l.split(':', 1); v = v.strip()
        if k == 'p': g['fr'] = v
        elif k == 'e': g['en'] = v
        elif k == 'need': g['need'] = [x.strip() for x in v.split(' ; ')]
        elif k == 'd': g['docs'].append([x.strip() for x in v.split(' = ')])
        elif k == 'w': g['words'] = [[x.strip() for x in y.split(' = ')] for y in v.split(' ; ')]
        elif k == 'q':
            q, *ch, why = [x.strip() for x in v.split(' | ')]
            if len(ch) != 3 or len(set(ch)) != 3: bad.append(f'{i}: {q}: 3 different answers are needed')
            n = [len(c) for c in ch]; rank[sorted(n, reverse=True).index(n[0])] += 1; order = [0, 1, 2]; random.Random(int(hashlib.md5((i + q).encode()).hexdigest(), 16)).shuffle(order)
            g['q'].append(dict(q=q, ch=[ch[x] for x in order], a=order.index(0), why=why, **({'en': 1} if q.endswith(('What does it mean?', 'Where does this go?')) else {})))
        else: bad.append(f'{i}: what is {k}?')
    g['parts'] = []
    for s in steps:
        h, fr = s.split('\n', 1); h = [x.strip() for x in h.split(' | ')]
        if len(h) != 3 or not fr.strip(): bad.append(f'{i}: {h[0]}: label | what to write | how it can start, then the example'); continue
        g['parts'].append(dict(l=h[0], do=h[1], start=[x.strip() for x in re.split(r' / ', h[2])], fr=fr.strip()))
    n = [count(p['fr']) for p in g['parts']]; g['n'] = sum(n); lo, hi = SIZE[task]
    if not lo <= g['n'] <= hi: bad.append(f'{i}: the example has {g["n"]} words, the task {lo} to {hi}')
    if task == 't3' and not (40 <= sum(n[:3]) <= 60 and 80 <= sum(n[3:]) <= 120): bad.append(f'{i}: {sum(n[:3])} words about the documents and {sum(n[3:])} for the opinion')
    if (task == 't3') != (len(g['docs']) == 2) or any(len(x) != 2 for x in g['docs'] + g['words']): bad.append(f'{i}: documents or phrases')
    if len(g['words']) != 6 or len(g['q']) != 3 or not 5 <= len(g['parts']) <= 7 or not g['need']: bad.append(f'{i}: 6 phrases, 3 questions, 5 to 7 steps')
    G.append(g); print(i, task, g['n'], 'words', n)
if len({g['id'] for g in G}) != len(G): bad.append('double id')
if max(rank) > 18: bad.append(f'the length of the answer gives it away: longest to shortest {rank}')
if bad: print('PROBLEMS:\n' + '\n'.join(bad)); sys.exit(1)
json.dump({'guides': G}, open(os.path.join(R, 'data', 'v2', 'write.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(f'PASS write.json: {len(G)} guides; right answer longest to shortest {rank}; places {dict(collections.Counter(q["a"] for g in G for q in g["q"]))}')
import phon_join, phon_rules
new, missing = phon_join.add([w for g in G for w, _ in g['words']])
if missing: phon_rules.fill(missing); new, missing = phon_join.add([w for g in G for w, _ in g['words']])
print(f'phon.json: {new} new lines' + (f', no sound known for: {missing}' if missing else ''))
