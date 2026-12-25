"""Builds data/v2/long.json ("Long texts", js/long.js) from tools/long-src.txt. Run: python3 tools/build_long.py
Checks: the proof is really in the text, 4 different answers, a reason for each, the number of words per level, as many English paragraphs as French ones,
and that the right answer cannot be guessed from its length."""
import json, os, re, sys, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import shuffle_item
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SIZE = {'B1': (110, 200), 'B2': (220, 330), 'C1': (300, 430), 'C2': (300, 450)}
TAGS = {'detail', 'gist', 'inference', 'vocab', 'number'}
src = '\n'.join(l for l in open(os.path.join(R, 'tools', 'long-src.txt'), encoding='utf-8').read().split('\n') if not l.startswith('//'))
T, bad = [], []
paras = lambda s: [p.strip() for p in re.split(r'\n\s*\n', s.strip()) if p.strip()]
for part in re.split(r'^# ', src, flags=re.M)[1:]:
    head, rest = part.split('\n', 1); h = [x.strip() for x in head.split('|')]
    if len(h) != 6: bad.append(f'{head[:40]}: # id | level | kind | theme | French title | English title'); continue
    i, lvl, kind, theme, title, title_en = h
    w, rest = rest.split('\n', 1); fr, en, qs = [x.strip('\n') for x in re.split(r'^---$', rest, flags=re.M)]
    words = [[y.strip() for y in x.split('=', 1)] for x in w.removeprefix('w:').split(' ; ')]
    P, E = paras(fr), paras(en); n = len(' '.join(P).split())
    if len(words) != 6 or any(len(x) != 2 for x in words): bad.append(f'{i}: needs 6 words with a meaning')
    if len(P) != len(E): bad.append(f'{i}: {len(P)} French and {len(E)} English paragraphs')
    if not SIZE[lvl][0] <= n <= SIZE[lvl][1]: bad.append(f'{i}: {n} words, {lvl} needs {SIZE[lvl]}')
    t = {'id': i, 'lvl': lvl, 'kind': kind, 'theme': theme, 'title': title, 'title_en': title_en, 'n': n, 'words': words, 'fr': P, 'en': E, 'q': []}
    for k, blk in enumerate(re.split(r'^\? ', qs, flags=re.M)[1:], 1):
        L = [x for x in blk.strip().split('\n') if x.strip()]; q = [x.strip() for x in L[0].split('|')]
        if len(q) != 3 or q[0] not in TAGS: bad.append(f'{i} question {k}: ? tag | question | English'); continue
        ch = [(x[0], [y.strip() for y in x[2:].split('|')]) for x in L[1:] if x[0] in '=-']; ev = [x[2:].strip() for x in L if x.startswith('> ')]
        if len(ch) != 4 or any(len(c) != 3 or not all(c) for _, c in ch) or [s for s, _ in ch].count('=') != 1 or ch[0][0] != '=': bad.append(f'{i} question {k}: needs = and three -, each with French | English | reason'); continue
        if len(ev) != 1 or not any(ev[0] in p for p in P): bad.append(f'{i} question {k}: the proof is not in the text: {ev}'); continue
        if len({c[0] for _, c in ch}) != 4: bad.append(f'{i} question {k}: two answers are the same')
        it = shuffle_item({'id': f'{i}-{k}', 'tag': q[0], 'q': q[1], 'q_en': q[2], 'ch': [c for _, c in ch], 'why': [c[2] for _, c in ch], 'a': 0, 'ev': ev[0]})
        it['en'] = [c[1] for c in it['ch']]; it['ch'] = [c[0] for c in it['ch']]; t['q'].append(it)
    if len(t['q']) != 3: bad.append(f'{i}: {len(t["q"])} questions, needs 3')
    T.append(t)
if len({t['id'] for t in T}) != len(T): bad.append('double id')
rank = [0] * 4; Q = [q for t in T for q in t['q']]
for q in Q:
    n = [len(c) for c in q['ch']]; m = n[q['a']]; first = sum(x > m for x in n); same = n.count(m)
    for k in range(first, first + same): rank[k] += 100 / len(Q) / same
if max(rank) > 36: bad.append(f'the length of the answer gives it away: longest to shortest {[round(x) for x in rank]} %')
pos = collections.Counter(q['a'] for q in Q)
if "-l" in sys.argv: print("\n".join(f"{q["id"]} {len(q["ch"][q["a"]])} vs {sorted((len(c) for k, c in enumerate(q["ch"]) if k != q["a"]), reverse=True)} {q["ch"][q["a"]]}" for q in Q if len(q["ch"][q["a"]]) == max(map(len, q["ch"]))))
if bad: print('PROBLEMS:\n' + '\n'.join(bad)); sys.exit(1)
json.dump({'texts': T}, open(os.path.join(R, 'data', 'v2', 'long.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(f'PASS long.json: {len(T)} texts, {len(Q)} questions; words {dict((l, [t["n"] for t in T if t["lvl"] == l]) for l in SIZE)}; right answer longest to shortest {[round(x) for x in rank]} %; places {dict(pos)}')
import phon_join, phon_rules      # the "how to say it" lines of the six words
new, missing = phon_join.add([w for t in T for w, _ in t['words']])
if missing: phon_rules.fill(missing); new, missing = phon_join.add([w for t in T for w, _ in t['words']])
print(f'phon.json: {new} new lines' + (f', no sound known for: {missing}' if missing else ''))
