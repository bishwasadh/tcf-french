"""Builds data/v2/phon.json: how to say every word (English style + Devanagari). Needs: pip install piper-tts
w = single words from the dictionary {word: [english, nepali]}   t = course items, scene lines, word cards {text: nepali}
Run after build_glossary.py, build_zero.py or build_scenes.py: python3 -W ignore tools/build_phon.py"""
import json, os, re
from phon import say, DROPPED
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
J = lambda f: json.load(open(os.path.join(R, f), encoding='utf-8'))
clean = lambda t: re.sub(r'\(.*?\)', '', t.split('—')[0]).replace('…', '').replace(' / ', ', ').replace('le/la ', '').strip()
w = {k: list(say(k)) for k in J('data/v2/glossary.json')['entries'] if len(k) > 1 or k in 'aày'}
t = {}
FIX = {'é': 'ए', 'M': 'एम्', 'soixante et onze': 'स्वासाँते ओँज़्'}
for l in J('data/v2/zero.json')['lessons']:
    for i in l['items']: t[i['fr']] = FIX.get(i['fr']) or say(i.get('say') or clean(i['fr']))[1]
for l in J('data/v2/middle.json')['lessons']:
    for i in l['items']: t.setdefault(i['fr'], say(clean(i['fr']))[1])
for s in J('data/v2/scenes.json')['scenes']:
    for x in s['lines']: t[x['fr']] = say(x['fr'])[1]
BL = [(f, p) for b in J('data/v2/blocks.json')['blocks'] for f in b['f'] for p in b['p']]
for f, p in BL:
    for x in (f[0].replace('{}', p[0]), p[0]): t.setdefault(x, say(x)[1])
for x in J('data/v2/quebec.json')['words']: t.setdefault(x['fr'], say(x['fr'])[1])
for x in J('data/words.json')['words']: t.setdefault(x['fr'], say(clean(x['fr']))[1])
for x in J('data/v2/exam-words.json')['words']: t.setdefault(x['fr'], say(x['fr'])[1])
for p in J('data/v2/sounds.json')['pairs']:
    for x in (p['a'], p['b']): w.setdefault(x, list(say(x)))
for x in J('data/v2/repeat.json')['sentences']:
    if x['lvl'] == 'A1': t.setdefault(x['fr'], say(x['fr'])[1])
for l in J('data/v2/grammar.json')['lessons']:
    for x in l['examples'] + l['t']: t.setdefault(x[-1] if len(x) > 2 else x[0], say(x[-1] if len(x) > 2 else x[0])[1])
for s in J('data/v2/ask.json')['sets']:
    for q in s['q']:
        for x in [q['fr'], q['a']['fr'], *q['alt']]: t.setdefault(x, say(x)[1])
for c in J('data/v2/ladder.json')['climbs']:
    for x, _ in c['words']: t.setdefault(x, say(clean(x))[1])
for c in J('data/v2/themes.json')['themes']:
    for x, _ in c['need'] + c['good'] + c['but'] + c['talk']: t.setdefault(x, say(clean(x))[1])
for x in J('data/v2/long.json')['texts']:
    for f, _ in x['words']: t.setdefault(f, say(clean(f))[1])
w['y'] = ['ee', 'इ']
json.dump({'w': w, 't': t}, open(os.path.join(R, 'data/v2/phon.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
bad = [k for k, v in t.items() if not v]
assert not DROPPED, f'sounds were left out, add these words to RIGHT in phon.py: {DROPPED}'
print(f'phon.json: {len(w)} words, {len(t)} texts, empty: {bad}')
