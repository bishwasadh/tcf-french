"""Builds data/v2/glossary.json (tap any French word -> English) from tools/glossary-src.txt.
Source: `lemma:english;` or `lemma=;` (same spelling in English). Section after a line `#FORMS`: `form=lemma:english;`
Section `#MAP`: `form=lemma;` (word form -> dictionary form, made once with simplemma).
Meanings were written for this app. Run: python3 tools/build_glossary.py"""
import json, os, re, sys, unicodedata
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
L, F, M, mode = {}, {}, {}, 'L'
for ln in open(os.path.join(R, 'tools', 'glossary-src.txt'), encoding='utf-8'):
    ln = ln.strip()
    if ln.startswith('#'): mode = {'#FORMS': 'F', '#MAP': 'M'}.get(ln, mode); continue
    for p in ln.split(';'):
        p = p.strip()
        if not p: continue
        if mode == 'L':
            if ':' in p: k, v = p.split(':', 1); L[k.strip()] = v.strip()
            elif p.endswith('='): L[p[:-1]] = ''.join(c for c in unicodedata.normalize('NFD', p[:-1]) if not unicodedata.combining(c))
            else: print('bad entry', p); sys.exit(1)
        elif mode == 'F':
            a, v = p.split(':', 1); k, lem = a.split('=', 1); F[k] = (lem, v)
        else:
            k, lem = p.split('='); M[k] = lem
NUM = {'zéro': 0, 'un': 1, 'deux': 2, 'trois': 3, 'quatre': 4, 'cinq': 5, 'six': 6, 'sept': 7, 'huit': 8, 'neuf': 9, 'dix': 10, 'onze': 11, 'douze': 12, 'treize': 13, 'quatorze': 14, 'quinze': 15, 'seize': 16, 'vingt': 20, 'trente': 30, 'quarante': 40, 'cinquante': 50, 'soixante': 60, 'cent': 100, 'mille': 1000}
def number(w):
    p = w.split('-')
    if not all(x.rstrip('s') in NUM or x in NUM for x in p): return None
    v = [NUM.get(x, NUM.get(x.rstrip('s'))) for x in p]
    if v[0] == 4 and len(v) > 1 and v[1] == 20: v = [80] + v[2:]
    return str(sum(v))
def meaning(lem):
    if lem in L: return lem, L[lem]
    for a, b in (('é', 'er'), ('ée', 'er'), ('és', 'er'), ('ées', 'er'), ('i', 'ir'), ('ie', 'ir'), ('u', 're'), ('ant', 'er'), ('e', 'er'), ('es', 'er'), ('e', ''), ('s', ''), ('es', ''), ('ive', 'if'), ('elle', 'el'), ('euse', 'eux'), ('ère', 'er'), ('enne', 'en'), ('aux', 'al')):
        if lem.endswith(a) and lem[:-len(a)] + b in L and len(lem) > 3: return lem[:-len(a)] + b, L[lem[:-len(a)] + b]
    return None
out, miss = {}, []
for w in sorted(set(M) | set(F) | set(L)):
    if w in F: out[w] = {'lemma': F[w][0], 'en': F[w][1]}; continue
    v = re.match(r"(.+?)-(?:t-)?(?:je|tu|il|elle|on|nous|vous|ils|elles|moi|les|lui)$", w)
    if v:  # verb + pronoun ("habite-t-il"): use the verb, not a noun that looks the same
        b = v.group(1)
        if b in F: out[w] = {'lemma': F[b][0], 'en': F[b][1]}; continue
        if M.get(w, '') + 'r' in L: out[w] = {'lemma': M[w] + 'r', 'en': L[M[w] + 'r']}; continue
    n = number(w)
    if n and w not in ('un',): out[w] = {'lemma': w, 'en': n}; continue
    if len(w) == 1 and w not in L: continue
    r = (w, L[w]) if w in L else meaning(M.get(w, w))
    if not r: miss.append(w); continue
    out[w] = {'lemma': r[0], 'en': r[1]}
json.dump({'source': 'Meanings written for this app', 'entries': out}, open(os.path.join(R, 'data', 'v2', 'glossary.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(f'glossary.json: {len(out)} words, {len(miss)} without a meaning'); print(' '.join(f'{m}({M.get(m)})' for m in miss))
