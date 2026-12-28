"""Builds data/v2/pieces.json (the small pieces of a word: pour + boire = un pourboire) from tools/pieces-src.txt. Run: python3 tools/build_pieces.py"""
import json, os, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); J = lambda *p: json.load(open(os.path.join(R, 'data', *p), encoding='utf-8')); W, bad = {}, []
known = {w['fr'].split(' — ')[0] for f in (('v2', 'exam-words.json'), ('words.json',), ('v2', 'core-words.json')) for w in J(*f)['words']}
known |= {i['fr'] for f in ('zero.json', 'middle.json') for l in J('v2', f)['lessons'] for i in l['items']}
for n, ln in enumerate(open(os.path.join(R, 'tools', 'pieces-src.txt'), encoding='utf-8'), 1):
    ln = ln.strip()
    if not ln or ln[0] == '#': continue
    fr, *P = [x.strip() for x in ln.split(' | ')]; P = [p.split(' = ') for p in P]
    if fr in W: bad.append(f'line {n}: {fr} is there twice')
    if fr not in known: bad.append(f'line {n}: no list or lesson has "{fr}"')
    if not P or any(len(p) != 2 or not all(p) for p in P): bad.append(f'line {n}: word | piece = meaning | piece = meaning')
    W[fr] = P
if bad: print('\n'.join(bad)); sys.exit(1)
json.dump({'w': W}, open(os.path.join(R, 'data', 'v2', 'pieces.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(f'PASS pieces.json: {len(W)} words')
