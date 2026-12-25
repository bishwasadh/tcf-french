"""Builds data/v2/zero.json ("Start from zero" course) from tools/zero-src.txt. Run: python3 tools/build_zero.py
Lesson:  # id | unit | title | kind      (kind: letter, sound, dialog or empty = words)
Text:    > English paragraph
To hear: >> French = English | French = English      (words of the paragraph above, to tap and hear; only words that have a clip of both voices)
Item:    French | English | how to say it | optional note      (letter lessons: LETTER | sound | note | what the voice says | optional real word = meaning)
Quiz:    ? question :: right answer :: wrong :: wrong
Phrase:  + French | English | how to say it | optional note      (something to use the same day, at the end of a letter lesson; taught again later)"""
import json, os, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
L, bad = [], []
for n, ln in enumerate(open(os.path.join(R, 'tools', 'zero-src.txt'), encoding='utf-8'), 1):
    ln = ln.strip()
    if not ln: continue
    if ln[0] == '#':
        p = [x.strip() for x in ln[1:].split('|')]
        L.append({'id': p[0], 'unit': p[1], 'title': p[2], 'kind': p[3] if len(p) > 3 else 'words', 'intro': [], 'items': [], 'quiz': []})
    elif ln.startswith('>>'): L[-1].setdefault('hear', {})[len(L[-1]['intro']) - 1] = [[y.strip() for y in x.split(' = ')] for x in ln[2:].split('|')]
    elif ln[0] == '>': L[-1]['intro'].append(ln[1:].strip())
    elif ln[0] == '+':
        p = [x.strip() for x in ln[1:].split('|')]
        if len(p) < 3: bad.append(f'line {n}: phrase needs French | English | sound'); continue
        L[-1].setdefault('phrases', []).append({'fr': p[0], 'en': p[1], 'pron': p[2], **({'note': p[3]} if len(p) > 3 else {}), 'use': 1})
    elif ln[0] == '?' and '::' in ln:
        p = [x.strip() for x in ln[1:].split('::')]
        if len(p) < 3: bad.append(f'line {n}: quiz needs a right and a wrong answer')
        L[-1]['quiz'].append({'q': p[0], 'ch': p[1:]})  # first choice is right; the app shuffles
    else:
        p = [x.strip() for x in ln.split('|')]
        if len(p) < 3: bad.append(f'line {n}: item needs French | English | sound'); continue
        it = {'fr': p[0], 'en': p[1], 'pron': p[2]}
        if L[-1]['kind'] == 'letter': it = {'fr': p[0], 'en': p[1], 'note': p[2], 'say': p[3], **({'ex': [x.strip() for x in p[4].split('=')]} if len(p) > 4 else {})}
        elif len(p) > 3: it['note'] = p[3]
        L[-1]['items'].append(it)
for x in L:
    if len(x['items']) < 4: bad.append(f'{x["id"]}: too few items')
    if len({i['fr'] for i in x['items']}) != len(x['items']): bad.append(f'{x["id"]}: repeated item')
    if not x['intro'] or not x['quiz']: bad.append(f'{x["id"]}: needs intro and quiz')
if len({x['id'] for x in L}) != len(L): bad.append('duplicate lesson id')
if bad: print('PROBLEMS:\n' + '\n'.join(bad)); sys.exit(1)
json.dump({'lessons': L}, open(os.path.join(R, 'data', 'v2', 'zero.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(f'PASS zero.json: {len(L)} lessons, {sum(len(x["items"]) for x in L)} items, {sum(len(x["quiz"]) for x in L)} written questions')
