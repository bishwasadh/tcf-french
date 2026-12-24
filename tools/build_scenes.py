"""Builds data/v2/scenes.json (everyday Canadian scenes) from tools/scenes-src.txt. Run: python3 tools/build_scenes.py
Scene:  # id | title | opens after lesson | situation        Line:  A or S | French | English | sound   (S = the learner)
Quiz:   ? question :: right :: wrong :: wrong"""
import json, os, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
zero = {l['id'] for l in json.load(open(os.path.join(R, 'data/v2/zero.json'), encoding='utf-8'))['lessons']}
S, bad = [], []
for n, ln in enumerate(open(os.path.join(R, 'tools/scenes-src.txt'), encoding='utf-8'), 1):
    ln = ln.strip()
    if not ln: continue
    if ln[0] == '#':
        i, t, a, s = [x.strip() for x in ln[1:].split('|')]
        if a not in zero: bad.append(f'line {n}: no lesson {a}')
        S.append({'id': i, 'title': t, 'after': a, 'where': s, 'lines': [], 'quiz': []})
    elif ln[0] == '?':
        p = [x.strip() for x in ln[1:].split('::')]; S[-1]['quiz'].append({'q': p[0], 'ch': p[1:]})
        if len(set(p[1:])) != 3: bad.append(f'line {n}: quiz needs 3 different answers')
    else:
        p = [x.strip() for x in ln.split('|')]
        if len(p) != 4 or p[0] not in 'AS': bad.append(f'line {n}: {ln[:40]}'); continue
        S[-1]['lines'].append({'who': p[0], 'fr': p[1], 'en': p[2], 'pron': p[3]})
if bad: print('PROBLEMS\n' + '\n'.join(bad)); sys.exit(1)
json.dump({'scenes': S}, open(os.path.join(R, 'data/v2/scenes.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(f'PASS scenes.json: {len(S)} scenes, {sum(len(s["lines"]) for s in S)} lines, {sum(len(s["quiz"]) for s in S)} questions')
