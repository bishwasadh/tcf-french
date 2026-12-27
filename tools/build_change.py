"""Builds data/v2/change.json ("Change the sentence") from tools/change-src.txt. Run: python3 tools/build_change.py"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import phon_join, phon_rules
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); S, bad = [], []
cues = set(re.findall(r'^  (\w+): \[', open(os.path.join(R, 'js', 'drills.js'), encoding='utf-8').read().split('const CUES = {')[1].split('\n};')[0], re.M))
for n, ln in enumerate(open(os.path.join(R, 'tools', 'change-src.txt'), encoding='utf-8'), 1):
    ln = ln.strip()
    if not ln or ln[0] == '#': continue
    p = [x.strip() for x in ln[1:].split('|')]
    if ln[0] == '@' and len(p) == 4: S.append({'id': p[0], 'lvl': p[1], 'fr': p[2], 'en': p[3], 'to': []}); t = p[2:]
    elif ln[0] == '-' and len(p) == 3:
        c, _, w = p[0].partition(' = '); S[-1]['to'].append([c, p[1], p[2], *([w] if w else [])]); t = p[1:]
        if c not in cues: bad.append(f'line {n}: no cue {c}')
        if (c in ('small', 'by')) != bool(w) or (w and w.lower() not in S[-1]['fr'].lower()): bad.append(f'line {n}: the words after = must stand in the sentence')
    else: bad.append(f'line {n}: not understood: {ln[:70]}'); continue
    for x in t:
        if not re.search(r'[.?]$', x) or '  ' in x: bad.append(f'line {n}: {x}')
if [x['id'] for x in S] != [f'ch{k:02}' for k in range(1, len(S) + 1)]: bad.append('ids: ch01, ch02, ...')
for x in S:
    if not 3 <= len(x['to']) <= 5 or len({c[0] for c in x['to']}) != len(x['to']): bad.append(f'{x["id"]}: three to five different changes')
say = [t for x in S for t in (x['fr'], *(c[1] for c in x['to']))]
if len(set(say)) != len(say): bad.append('twice: ' + ', '.join(sorted({t for t in say if say.count(t) > 1})))
if bad: print('PROBLEMS:\n' + '\n'.join(bad)); sys.exit(1)
json.dump({'items': S}, open(os.path.join(R, 'data', 'v2', 'change.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
new, missing = phon_join.add(say)
if missing: print('new words:', ', '.join(missing)); phon_rules.fill(missing); new, missing = phon_join.add(say)
print(f'PASS change.json: {len(S)} sentences, {len(say) - len(S)} changes, {new} new sound lines')
