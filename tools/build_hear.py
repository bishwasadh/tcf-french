"""Builds data/v2/recordings.json ("Long recordings", js/recordings.js) from tools/hear-src.txt. Run: python3 tools/build_hear.py
Checks: the number of words per level, no line that is too long to say, 4 different answers with a reason, the proof points at real lines,
and that the right answer cannot be guessed from its length. Every question also becomes an ordinary listening question for the mistake notebook (js/content.js)."""
import collections, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import shuffle_item
import phon_join, phon_rules
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SIZE = {'B1': (80, 130), 'B2': (130, 200), 'C1': (180, 280)}
TAGS = {'detail', 'gist', 'inference', 'vocab', 'number'}
count = lambda s: len(re.findall(r"\w[\w'’-]*", s))
src = '\n'.join(l for l in open(os.path.join(R, 'tools', 'hear-src.txt'), encoding='utf-8').read().split('\n') if not l.startswith('//'))
T, bad = [], []
for part in re.split(r'^# ', src, flags=re.M)[1:]:
    head, rest = part.split('\n', 1); h = [x.strip() for x in head.split('|')]
    if len(h) != 7: bad.append(f'{head[:40]}: # id | level | kind | theme | French title | English title | accent'); continue
    i, lvl, kind, theme, title, title_en, acc = h; top, *qs = re.split(r'^\? ', rest, flags=re.M)
    w = re.search(r'^w: (.*)$', top, flags=re.M)[1]; words = [[y.strip() for y in x.split('=', 1)] for x in w.split(' ; ')]
    rows = [re.match(r'([ABN]): (.*?) \| (.*)$', l) for l in top.split('\n') if re.match(r'[ABN]:', l)]
    if None in rows: bad.append(f'{i}: a line needs "A: French | English"'); continue
    lines = [[m[1], m[2].strip()] for m in rows]; en = [m[3].strip() for m in rows]; n = sum(count(l) for _, l in lines)
    if len(words) != 6 or any(len(x) != 2 for x in words): bad.append(f'{i}: needs 6 words with a meaning')
    if acc not in ('qc', 'fr'): bad.append(f'{i}: accent qc or fr')
    if not SIZE[lvl][0] <= n <= SIZE[lvl][1]: bad.append(f'{i}: {n} words, {lvl} needs {SIZE[lvl]}')
    for k, (_, l) in enumerate(lines, 1):
        if count(l) > 45: bad.append(f'{i} line {k}: {count(l)} words are too many for one clip')
    t = dict(id=i, lvl=lvl, kind=kind, theme=theme, title=title, title_en=title_en, acc=acc, n=n, words=words, lines=lines, en=en, q=[], **({'man': 1} if lines[0][0] == 'B' else {}))
    for k, blk in enumerate(qs, 1):
        L = [x for x in blk.strip().split('\n') if x.strip()]; q = [x.strip() for x in L[0].split('|')]
        ch = [(x[0], [y.strip() for y in x[2:].split('|')]) for x in L[1:] if x[0] in '=-']; ev = [int(y) - 1 for x in L if x.startswith('> ') for y in x[2:].split()]
        if len(q) != 3 or q[0] not in TAGS: bad.append(f'{i} question {k}: ? tag | question | English'); continue
        if len(ch) != 4 or any(len(c) != 3 or not all(c) for _, c in ch) or ch[0][0] != '=' or [s for s, _ in ch].count('=') != 1: bad.append(f'{i} question {k}: needs = and three -, each with French | English | reason'); continue
        if not ev or not all(0 <= e < len(lines) for e in ev): bad.append(f'{i} question {k}: which lines prove it?')
        if len({c[0] for _, c in ch}) != 4: bad.append(f'{i} question {k}: two answers are the same')
        it = shuffle_item({'id': f'{i}-{k}', 'tag': q[0], 'q': q[1], 'q_en': q[2], 'ch': [c for _, c in ch], 'why': [c[2] for _, c in ch], 'a': 0, 'ev': ev})
        it['en'] = [c[1] for c in it['ch']]; it['ch'] = [c[0] for c in it['ch']]; t['q'].append(it)
    if len(t['q']) != 3: bad.append(f'{i}: {len(t["q"])} questions, needs 3')
    T.append(t)
if len({t['id'] for t in T}) != len(T): bad.append('double id')
Q = [q for t in T for q in t['q']]; rank = [0] * 4
for q in Q:
    n = [len(c) for c in q['ch']]; m = n[q['a']]; first = sum(x > m for x in n); same = n.count(m)
    for k in range(first, first + same): rank[k] += 100 / len(Q) / same
if max(rank) > 36: bad.append(f'the length of the answer gives it away: longest to shortest {[round(x) for x in rank]} %')
if '-l' in sys.argv: print('\n'.join(f"{q['id']} right {len(q['ch'][q['a']])}, others {sorted((len(c) for k, c in enumerate(q['ch']) if k != q['a']), reverse=True)} {q['ch'][q['a']]}" for q in Q))
if bad: print('PROBLEMS:\n' + '\n'.join(bad)); sys.exit(1)
json.dump({'items': T}, open(os.path.join(R, 'data', 'v2', 'recordings.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(f'PASS recordings.json: {len(T)} recordings, {sum(len(t["lines"]) for t in T)} lines, {sum(t["n"] for t in T)} words, {len(Q)} questions; right answer longest to shortest {[round(x) for x in rank]} %; places {dict(collections.Counter(q["a"] for q in Q))}')
say = [w for t in T for w, _ in t['words']]; new, missing = phon_join.add(say)
if missing: phon_rules.fill(missing); new, missing = phon_join.add(say)
print(f'phon.json: {new} new lines' + (f', no sound known for: {missing}' if missing else ''))
