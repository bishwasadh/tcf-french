"""Builds data/v2/en-practice.json from tools/en-src/<file>.json (one per practice file).
Source format per item id: {"l": [English per dialogue line], "x": "reading text", "t": "title",
"q": "question", "c": [English per choice; leave out when choices are numbers/times]}.
Checks every id exists and the line/choice counts match. Run: python3 tools/build_en.py"""
import json, glob, os, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
items, bad = {}, []
src_items = {}
for f in glob.glob(os.path.join(root, 'data', '*-*.json')):
    n = os.path.basename(f)
    if n.startswith(('listening-', 'reading-')):
        for it in json.load(open(f, encoding='utf-8'))['items']: src_items[it['id']] = it
for f in sorted(glob.glob(os.path.join(root, 'tools', 'en-src', '*.json'))):
    for iid, e in json.load(open(f, encoding='utf-8')).items():
        it = src_items.get(iid)
        if not it: bad.append(f'{iid}: no such item'); continue
        out = {'q': e['q']}
        if 'l' in e:
            if len(e['l']) != len(it.get('lines', [])): bad.append(f'{iid}: {len(e["l"])} lines, expected {len(it.get("lines", []))}')
            out['lines'] = e['l']
        if 'x' in e: out['text'] = e['x']
        if 't' in e: out['title'] = e['t']
        if 'c' in e:
            if len(e['c']) != len(it['ch']): bad.append(f'{iid}: {len(e["c"])} choices, expected {len(it["ch"])}')
            out['ch'] = e['c']
        if 'lines' in it and 'l' not in e: bad.append(f'{iid}: missing lines')
        if 'text' in it and 'x' not in e: bad.append(f'{iid}: missing text')
        items[iid] = out
if bad: print('PROBLEMS:\n' + '\n'.join(bad)); sys.exit(1)
json.dump({'source': 'English help written for this app (original translations)', 'items': items},
          open(os.path.join(root, 'data', 'v2', 'en-practice.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(f'PASS en-practice.json: {len(items)} of {len(src_items)} practice questions have English')
