"""Builds data/v2/answers.json (possible answers: every question of speaking task 3, every writing and speaking task of the mock tests, the role-plays with the clock) from tools/answers-src.txt.
Every topic of data/v2/question-bank.json has five answers, in the order of its questions, and every answer five lines. Run: python3 tools/build_answers.py"""
import json, os, re, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
Q = json.load(open(os.path.join(R, 'data/v2/question-bank.json'), encoding='utf-8'))['topics']
out, tests, bad, cur = {}, {}, [], None
for n, ln in enumerate(open(os.path.join(R, 'tools', 'answers-src.txt'), encoding='utf-8'), 1):
    ln = ln.strip()
    if ln.startswith('//'): continue
    if re.match(r'# (m\d [ws]\d|role \d)$', ln): tests[ln[2:]] = []; cur = [tests[ln[2:]]]; continue
    if ln.startswith('# '): cur = out[ln[2:]] = [[]]; continue
    if not ln:
        if cur and cur[-1] and cur in out.values(): cur.append([])
        continue
    if ln.count(' | ') != 1: bad.append(f'line {n}: needs French | English'); continue
    f, e = ln.split(' | '); cur[-1].append([f, e])
    if cur in out.values() and not (re.search(r'[.!?]$', f) and re.search(r'[.!?]$', e)): bad.append(f'line {n}: no full stop')
for t in out: out[t] = [a for a in out[t] if a]
if list(out) != [t['id'] for t in Q]: bad.append(f"topics: {set(out) ^ {t['id'] for t in Q}}")
words = []
for t, A in out.items():
    if len(A) != 5: bad.append(f'{t}: {len(A)} answers, not 5')
    for i, a in enumerate(A, 1):
        w = sum(len(re.findall(r"[^\W\d_]+(?:[-'’][^\W\d_]+)*", f)) for f, _ in a); words.append(w)
        if len(a) != 5 or not 40 <= w <= 100: bad.append(f'{t} {i}: {len(a)} lines, {w} words')
# The tests: the number of words the task asks for (task 3: 40 to 60 words on the two opinions, then 80 to 120 of your own), and eight questions at least in a role-play
count = lambda L: sum(1 for x in ' '.join(f for f, _ in L).split() if re.search(r'\w', x))
want = {f'm{m} {p}{k}' for m in range(1, 6) for p in 'ws' for k in (1, 2, 3)} | {f'role {k}' for k in range(1, 9)}
if set(tests) != want: bad.append(f'tests: {set(tests) ^ want}')
for k, L in tests.items():
    m, p = k.split(); n = count(L)
    if p[0] == 'w':
        t = json.load(open(os.path.join(R, f'data/mock-{m[1]}.json'), encoding='utf-8'))['writing'][int(p[1]) - 1]
        if not t['min'] <= n <= t['max']: bad.append(f'{k}: {n} words, must be {t["min"]} to {t["max"]}')
        if p == 'w3' and not (40 <= count(L[:2]) <= 64 and 78 <= count(L[2:]) <= 120): bad.append(f'{k}: {count(L[:2])} and {count(L[2:])} words')
    elif (p == 's2' or m == 'role') and sum(f.count('?') > 0 for f, _ in L) < 8: bad.append(f'{k}: fewer than eight questions')
if bad: print('PROBLEMS:\n' + '\n'.join(bad)); sys.exit(1)
json.dump({'topics': out, 'tests': tests}, open(os.path.join(R, 'data/v2/answers.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(f'PASS answers.json: {len(tests)} for the tests, {len(words)} opinions, {min(words)} to {max(words)} words, {sum(words) // len(words)} on average')
