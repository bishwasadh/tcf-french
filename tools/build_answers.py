"""Builds data/v2/answers.json (one possible answer for every question of speaking task 3) from tools/answers-src.txt.
Every topic of data/v2/question-bank.json has five answers, in the order of its questions, and every answer five lines. Run: python3 tools/build_answers.py"""
import json, os, re, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
Q = json.load(open(os.path.join(R, 'data/v2/question-bank.json'), encoding='utf-8'))['topics']
out, bad, cur = {}, [], None
for n, ln in enumerate(open(os.path.join(R, 'tools', 'answers-src.txt'), encoding='utf-8'), 1):
    ln = ln.strip()
    if ln.startswith('//'): continue
    if ln.startswith('# '): cur = out[ln[2:]] = [[]]; continue
    if not ln:
        if cur and cur[-1]: cur.append([])
        continue
    if ln.count(' | ') != 1: bad.append(f'line {n}: needs French | English'); continue
    f, e = ln.split(' | '); cur[-1].append([f, e])
    if not re.search(r'[.!?]$', f) or not re.search(r'[.!?]$', e): bad.append(f'line {n}: no full stop')
for t in out: out[t] = [a for a in out[t] if a]
if list(out) != [t['id'] for t in Q]: bad.append(f"topics: {set(out) ^ {t['id'] for t in Q}}")
words = []
for t, A in out.items():
    if len(A) != 5: bad.append(f'{t}: {len(A)} answers, not 5')
    for i, a in enumerate(A, 1):
        w = sum(len(re.findall(r"[^\W\d_]+(?:[-'’][^\W\d_]+)*", f)) for f, _ in a); words.append(w)
        if len(a) != 5 or not 40 <= w <= 100: bad.append(f'{t} {i}: {len(a)} lines, {w} words')
if bad: print('PROBLEMS:\n' + '\n'.join(bad)); sys.exit(1)
json.dump({'topics': out}, open(os.path.join(R, 'data/v2/answers.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(f'PASS answers.json: {len(words)} answers, {min(words)} to {max(words)} words, {sum(words) // len(words)} on average')
