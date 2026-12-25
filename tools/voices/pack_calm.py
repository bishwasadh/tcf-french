"""Puts the slower sentences (calm.py) in the app, entry by entry.   python pack_calm.py TAKES [--skip skip.json] [--try]
A take goes in when the right words were heard, the single sounds are about as good as before, and it is clearly slower or repairs a clip that said something else.
skip.json: ["m|C'est trop grand.", ...] takes turned down by another check. --try only counts."""
import argparse, glob, hashlib, json, os, sys
import soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
from finish import finish
R = os.path.dirname(os.path.dirname(H)); VF = os.path.join(R, 'data/v2/voices.json')
ap = argparse.ArgumentParser(); ap.add_argument('takes'); ap.add_argument('--skip'); ap.add_argument('--try', dest='dry', action='store_true'); A = ap.parse_args()
V = json.load(open(VF, encoding='utf-8')); SKIP = set(json.load(open(A.skip, encoding='utf-8'))) if A.skip else set(); MAX = {'w': 18.5, 'm': 17.5}
def good(v, o, n):
    if n.get('wrong', 0) >= o.get('wrong', 0) + 2: return False                              # sounds swallowed
    clock = any(c.isdigit() for c in n['heard']) and n['s'] >= max(.7, o['s'] - .001)      # "8h15": the right words, written another way
    if n['s'] < .95 and not clock or n['rate'] < 8 or n['gap'] > .8: return False
    if n['rate'] > MAX[v] and not (n['rate'] <= 20 and n['rate'] < o['rate'] - 2.5): return False          # still quick, but clearly slower than before
    if o['s'] < .9 and not clock: return n['fit'] > max(o['fit'] - 2.5, -7)                  # the old clip said something else
    return n['fit'] > max(o['fit'] - 1.8, -7.5) and (n['rate'] < o['rate'] - 1.5 or n['fit'] > o['fit'] + 1.5)
C = {'w': [0, 0, 0], 'm': [0, 0, 0]}; left = []
for f in sorted(glob.glob(os.path.join(A.takes, 'calm-*.json'))):
    v = os.path.basename(f).split('-')[1]; F = V[v]['files']
    for k, r in json.load(open(f, encoding='utf-8')).items():
        o, n = r.get('old'), r.get('new'); C[v][0] += 1
        if not n or k not in F or f'{v}|{k}' in SKIP or not good(v, o, n): left.append((v, k, o and (o['s'], o['fit'], o['rate']), n and (n['s'], n['fit'], n['rate'], n['heard']))); continue
        C[v][1] += 1
        if A.dry: continue
        a, sr = sf.read(os.path.join(A.takes, f"{v}-{hashlib.md5(k.encode()).hexdigest()[:12]}.wav")); b = finish(a, sr, v); name = hashlib.md5(b).hexdigest()[:10] + '.mp3'; old = F[k]
        open(os.path.join(R, V[v]['dir'], name), 'wb').write(b); F[k] = name
        if old != name and '/' not in old and old not in F.values(): os.remove(os.path.join(R, V[v]['dir'], old))
if not A.dry: json.dump(V, open(VF, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print({v: f'{c[1]} of {c[0]}' for v, c in C.items()}); [print(*x) for x in left]
