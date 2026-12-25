"""Builds data/v2/middle.json (the lessons between the beginner course and the exam questions) from tools/middle-src.txt.
Run: python3 tools/build_middle.py, then python3 tools/voices/exam_cast.py and python3 -W ignore tools/build_phon.py. The format is explained on top of the source file."""
import json, os, re, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
L, bad = [], []
cut = lambda s: [x.strip() for x in s.split('|')]
for n, ln in enumerate(open(os.path.join(R, 'tools', 'middle-src.txt'), encoding='utf-8'), 1):
    ln = ln.strip()
    if ln.startswith('## '):
        i, unit, title, lvl, can = cut(ln[3:]); x = {'id': i, 'unit': unit, 'title': title, 'lvl': lvl, 'can': can, 'kind': 'words', 'intro': [], 'items': [], 'quiz': [], 'g': [],
            'talk': {'id': i + '-talk', 'lvl': lvl, 'acc': 'qc', 'lines': [], 'en': [], 'quiz': []}, 'text': {'id': i + '-text', 'lvl': lvl, 'acc': 'qc', 'title': '', 'lines': [], 'en': [], 'quiz': []}}
        L.append(x); part = None; continue
    if not ln or ln[0] == '#': continue
    m = re.match(r'(word|say|W|M|text|t|g): (.*)', ln); k = m[1] if m else ln[0]; p = cut(m[2] if m else ln[1:])
    if ln.startswith('>>'): x.setdefault('hear', {})[len(x['intro']) - 1] = [[y.strip() for y in z.split(' = ')] for z in cut(ln[2:])]
    elif k == '>': x['intro'].append(p[0])
    elif k in ('word', 'say') and len(p) >= 2: x['items'].append({'fr': p[0], 'en': p[1], **({'note': p[2]} if len(p) > 2 else {}), **({'s': 1} if k == 'say' else {})})
    elif k in 'WM' and len(p) == 2: part = x['talk']; part['lines'].append([k, p[0]]); part['en'].append(p[1])
    elif k == 'text': part = x['text']; part['title'] = p[0]
    elif k == 't' and len(p) == 2: part['lines'].append(['A', p[0]]); part['en'].append(p[1])
    elif k == 'g': x['g'] = p[0].split()
    elif k == '?' and part:
        c = [y.strip() for y in ln[1:].split('::')]; part['quiz'].append({'q': c[0], 'ch': c[1:]})
    else: bad.append(f'line {n}: cannot read "{ln[:50]}"')
seen, longest, total = {}, 0, 0
for x in L:
    if not 10 <= len(x['items']) <= 13: bad.append(f'{x["id"]}: {len(x["items"])} items')
    if len(x['intro']) < 2: bad.append(f'{x["id"]}: needs two tips')
    if len({l[0] for l in x['talk']['lines']}) != 2 or not 6 <= len(x['talk']['lines']) <= 9: bad.append(f'{x["id"]}: the conversation needs two people and 6 to 9 lines')
    w = sum(len(l[1].split()) for l in x['text']['lines'])
    if not 30 <= w <= 95: bad.append(f'{x["id"]}: text has {w} words')
    for it in x['items']:
        if it['fr'] in seen: bad.append(f'{x["id"]}: "{it["fr"]}" was already taught in {seen[it["fr"]]}')
        seen[it['fr']] = x['id']
    for q in x['talk']['quiz'] + x['text']['quiz']:
        c = q['ch']; total += 1; longest += len(c[0]) > max(map(len, c[1:]))
        if len(c) != 3 or len(set(c)) != 3: bad.append(f'{x["id"]}: bad question "{q["q"]}"')
        if len(c[0]) > 1.6 * max(map(len, c[1:])): bad.append(f'{x["id"]}: the right answer stands out: "{q["q"]}"')
    if len(x['talk']['quiz']) < 2 or len(x['text']['quiz']) < 2: bad.append(f'{x["id"]}: needs two questions for each part')
if len({x['id'] for x in L}) != len(L): bad.append('duplicate lesson id')
if longest > total * .4: bad.append(f'the right answer is the longest in {longest} of {total} questions')
if bad: print('PROBLEMS:\n' + '\n'.join(bad)); sys.exit(1)
json.dump({'lessons': L}, open(os.path.join(R, 'data', 'v2', 'middle.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
old = {i['fr'].lower(): l['id'] for l in json.load(open(os.path.join(R, 'data/v2/zero.json'), encoding='utf-8'))['lessons'] for i in l['items']}
print('also in the beginner course:', ', '.join(f'{k} ({v}, {old[k.lower()]})' for k, v in seen.items() if k.lower() in old) or 'nothing')
print(f'PASS middle.json: {len(L)} lessons, {len(seen)} words and sentences, {total} questions, right answer longest in {longest}')
