"""Better meanings for the rarer words of the dictionary: reads tools/rare-src.txt and puts the Nepali, the English and the type into the rows of data/v2/dict.json.
The last field of a row says where the English is from: 0 = this app, 1 = Wiktionary, 2 = a rarer word whose English was written new here.
Run: python3 tools/dict_rare.py    (tools/build_dict.py calls better() by itself)"""
import json, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def source():
    words, types = {}, {}
    for ln in open(os.path.join(R, 'tools/rare-src.txt'), encoding='utf-8'):
        if ln.startswith('#') or not ln.strip(): continue
        if ln[0] == '@':
            t, *w = ln[1:].split(); types.update({x: t for x in w}); continue
        for p in ln.strip().split(';'):
            if not p: continue
            fr, ne, *en = p.split(':', 2); assert fr not in words, fr + ' is there twice'; words[fr] = (ne, en[0] if en else '')
    return words, types
def better(rows):
    words, types = source(); rare = {r[0] for r in rows if r[6]}
    lost = [w for w in words if w not in rare]; assert not lost, f'not a rarer word of the dictionary: {lost[:10]}'
    for r in rows:
        if not r[6] or r[0] not in words: continue
        ne, en = words[r[0]]
        if ne: r[2] = ne
        if en: r[1] = en; r[6] = 2
        if r[0] in types: r[3] = types[r[0]]
    return rows
if __name__ == '__main__':
    F = os.path.join(R, 'data/v2/dict.json'); d = json.load(open(F, encoding='utf-8')); better(d['rows'])
    json.dump(d, open(F, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(f"PASS dict.json: {len(d['rows'])} words, {sum(1 for r in d['rows'] if not r[2])} without Nepali, {sum(1 for r in d['rows'] if r[6] == 2)} rarer words with a new English meaning")
