"""Builds data/v2/dict.json, the dictionary (French, English, Nepali) behind the search button (js/search.js).
Sources: glossary.json (the app's own words) + tools/nepali-src.txt, tools/dict-src.txt (extra everyday words),
and tools/wiktionary-src.tsv (rarer words, word types, genders; CC BY-SA 4.0), corrected by tools/rare-src.txt (see dict_rare.py).
Row: [french, english, nepali, type, say it in English letters, in Nepali letters, source (0 = this app, 1 = Wiktionary, 2 = this app, a rarer word)].
type: m f mf (noun and its gender) n v adj adv prep conj intj pron or ''.  Needs: pip install piper-tts
Run after build_glossary.py: python3 -W ignore tools/build_dict.py"""
import json, os, re
from phon import say, DROPPED
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
J = lambda f: json.load(open(os.path.join(R, f), encoding='utf-8'))
def entries(f):
    t = ''.join(l for l in open(os.path.join(R, 'tools', f), encoding='utf-8') if not l.startswith('#')).replace('\n', '')
    return [p.split(':') for p in t.split(';') if p.strip()]
NUM = dict(zip('un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize dix-sept dix-huit dix-neuf vingt vingt-deux vingt-trois vingt-quatre vingt-cinq trente trente-quatre trente-cinq trente-six quarante quarante-deux quarante-quatre quarante-cinq quarante-huit cinquante cinquante-quatre cinquante-cinq cinquante-six soixante soixante-trois soixante-cinq soixante-huit soixante-neuf soixante-dix soixante-quinze quatre-vingts quatre-vingt-deux quatre-vingt-cinq quatre-vingt-dix quatre-vingt-douze quatre-vingt-quinze cent mille zéro'.split(),
  'एक दुई तीन चार पाँच छ सात आठ नौ दस एघार बाह्र तेह्र चौध पन्ध्र सोह्र सत्र अठार उन्नाइस बीस बाइस तेइस चौबीस पच्चीस तीस चौँतीस पैँतीस छत्तीस चालीस बयालीस चवालीस पैँतालीस अठचालीस पचास चवन्न पचपन्न छपन्न साठी त्रिसट्ठी पैँसट्ठी अठसट्ठी उनन्सत्तरी सत्तरी पचहत्तर असी बयासी पचासी नब्बे बयानब्बे पन्चानब्बे सय हजार शून्य'.split()))
g = J('data/v2/glossary.json')['entries']
en = {}
for k, v in g.items(): en.setdefault(v['lemma'], v['en'])
for k, v in g.items():
    if k == v['lemma']: en[k] = v['en']
ne = {k: v for k, v in entries('nepali-src.txt')}
same = {}
for k, v in ne.items(): same.setdefault(en.get(k), v)          # "blanche" gets the Nepali of "blanc"
typ, rare = {}, []
for ln in open(os.path.join(R, 'tools/wiktionary-src.tsv'), encoding='utf-8'):
    if ln.startswith('#'): continue
    w, p, gd, e, n = ln.rstrip('\n').split('\t')
    t = (gd or 'n') if p == 'n' else p
    if e: rare.append([w, e, n, t])
    else: typ[w] = t
rows, seen = [], set()
def add(fr, e, n, t, src, always=False):
    if fr in seen and not always: return
    seen.add(fr); a, b = say(fr); rows.append([fr, e, n, t, a, b, src])
for k, e in sorted(en.items()):
    if re.match(r'\((a |letter|composer|name|verb ending)', e) or len(k) < 2 and k not in 'àyh': continue      # names and letters
    if k in ('aujourd', 'hui', 'main-d', 'parce', 'lunette', 'cents'): continue                      # halves of words
    t = 'v' if e.startswith('to ') and re.search(r'(er|ir|re)$', k) else typ.get(k, '')
    if k in NUM: e = f'{e} ({k})' if not e.isdigit() else e; add(k, e, NUM[k], '', 0); continue
    add(k, e, ne.get(k) or same.get(e, ''), t, 0)
for fr, e, n in entries('dict-src.txt'): add(fr, e, n, 'v' if e.startswith('to ') and ' ' not in fr else typ.get(fr, ''), 0, always=fr in g)
for w, e, n, t in rare: add(w, e, n, t, 1)
from dict_rare import better
better(rows)      # better meanings for the rarer words: tools/rare-src.txt
assert not DROPPED, f'sounds were left out, add these words to RIGHT in phon.py: {DROPPED}'
json.dump({'source': 'French and Nepali meanings written for this app; rarer words from Wiktionary (CC BY-SA 4.0)', 'rows': rows}, open(os.path.join(R, 'data/v2/dict.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
own = [r for r in rows if not r[6]]
print(f'dict.json: {len(rows)} words, {len(own)} everyday words of our own; no Nepali: {len([r for r in rows if not r[2]])}, of our own: {[r[0] for r in own if not r[2]]}; no sound: {[r[0] for r in rows if not r[5]][:20]}')
