"""data/v2/nepali.json: the Nepali meaning of every word card, {french: nepali}.
Sources: tools/nepali-cards-src.txt first, then the dictionary (data/v2/dict.json). Run it after the lessons, the word lists or the dictionary changed; tools/tests/fast/nepali.mjs says when a card has none."""
import json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
J = lambda f: json.load(open(os.path.join(ROOT, f), encoding='utf-8'))
own = {}
for l in open(os.path.join(ROOT, 'tools/nepali-cards-src.txt'), encoding='utf-8'):
    l = l.strip()
    if not l or l[0] == '#': continue
    fr, ne = l.split('|'); assert fr not in own, f'twice: {fr}'; own[fr] = ne
D = {r[0]: r[2] for r in J('data/v2/dict.json')['rows'] if r[2]}
W = dict.fromkeys(w['fr'] for w in J('data/words.json')['words'])
for f in ('zero', 'middle'):
    for L in J(f'data/v2/{f}.json')['lessons']:
        if L.get('kind') not in ('letter', 'dialog'): W.update(dict.fromkeys(x['fr'] for x in L['items'] if not (f == 'middle' and x.get('s'))))
W.update(dict.fromkeys(w['fr'] for f in ('core-words', 'exam-words') for w in J(f'data/v2/{f}.json')['words']))
ART = re.compile(r"^(?:les |la |le |une |un |des |du |de la |l['’]|se |s['’])", re.I)
def find(fr):
    if fr in own: return own[fr]
    b = re.sub(r'[!?.…]+$', '', fr).strip()
    for k in (fr, b.lower(), b, ART.sub('', b), ART.sub('', b.lower())):
        if k in D: return re.sub(r'\s*\([^)]*(?:=|se |s[\'’])[^)]*\)\s*', ' ', D[k]).strip()      # "(se reposer) आराम गर्नु" stands under the verb already
out = {fr: find(fr) for fr in W}
none = [k for k, v in out.items() if not v]
assert not none, f'no Nepali for {none}: add them to tools/nepali-cards-src.txt'
lost = [k for k in own if k not in W]
if lost: print('no card any more:', lost)
json.dump({'note': 'Nepali meanings of the word cards, written by AI, not checked by a person', 'w': out}, open(os.path.join(ROOT, 'data/v2/nepali.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('PASS', len(out), 'cards', len(own), 'with their own line')
