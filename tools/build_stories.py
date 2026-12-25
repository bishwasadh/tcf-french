"""Builds data/v2/stories.json (a story in chapters) from tools/stories-src.txt. Run: python3 tools/build_stories.py, then python3 tools/voices/exam_cast.py."""
import json, os, re, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S, bad = [], []
for n, ln in enumerate(open(os.path.join(R, 'tools', 'stories-src.txt'), encoding='utf-8'), 1):
    ln = ln.strip()
    if ln.startswith('## '):
        i, title, lvl, en = [x.strip() for x in ln[3:].split('|')]; x = {'id': i, 'title': title, 'title_en': en, 'lvl': lvl, 'acc': 'qc', 'words': [], 'lines': [], 'en': [], 'talk': [], 'quiz': []}; S.append(x); continue
    if not ln or ln[0] == '#': continue
    m = re.match(r'([WM])([:-]) (.*?) \| (.*)', ln)
    if m: x['lines'].append([m[1], m[3]]); x['en'].append(m[4]); x['talk'].append(int(m[2] == '-'))
    elif ln[0] == '*': f, e = [y.strip() for y in ln[1:].split('|')]; x['words'].append([f, e])
    elif ln[0] == '?': c = [y.strip() for y in ln[1:].split('::')]; x['quiz'].append({'q': c[0], 'ch': c[1:]})
    else: bad.append(f'line {n}: cannot read "{ln[:50]}"')
for x in S:
    w = sum(len(t.split()) for _, t in x['lines'])
    if not 80 <= w <= 190: bad.append(f'{x["id"]}: {w} words')
    if len(x['quiz']) < 2 or any(len(set(q['ch'])) != 3 for q in x['quiz']): bad.append(f'{x["id"]}: needs two questions with three answers')
    for q in x['quiz']:
        if len(q['ch'][0]) > 1.5 * max(map(len, q['ch'][1:])): bad.append(f'{x["id"]}: the right answer stands out: "{q["q"]}"')
if len({x['id'] for x in S}) != len(S): bad.append('duplicate id')
if bad: print('PROBLEMS:\n' + '\n'.join(bad)); sys.exit(1)
json.dump({'title': 'Le carnet rouge', 'title_en': 'The red notebook', 'chapters': S}, open(os.path.join(R, 'data', 'v2', 'stories.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(f'PASS stories.json: {len(S)} chapters, {sum(len(x["lines"]) for x in S)} lines, {sum(len(t.split()) for x in S for _, t in x["lines"])} words')
