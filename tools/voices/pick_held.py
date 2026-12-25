"""Puts the chosen long sounds (held.py) in the app.   python pick_held.py TAKES picks.json
picks.json: {"w|é": "w_é_0_0.wav", ...}. Sounds go under "~~é" in voices.json (the long version; "~é" stays the short one). Words go under their own text."""
import hashlib, json, os, sys
import numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from finish import finish
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); VF = os.path.join(R, 'data/v2/voices.json')
WORDS = {'eau', 'est', 'nain', 'tu', 'œufs', 'es', 'peu'}
def one(a, sr, dip=.07):
    "Only the longest part without a pause, with a soft end."
    f = sr // 100; e = 20 * np.log10(np.sqrt((a[:len(a) // f * f].reshape(-1, f) ** 2).mean(1)) + 1e-9); on = np.where(e > e.max() - 24)[0]
    c = max(np.split(on, np.where(np.diff(on) > dip * 100)[0] + 1), key=len); b = a[max(0, (c[0] - 4) * f):(c[-1] + 8) * f].copy(); n = int(.012 * sr); m = int(.07 * sr); b[:n] *= np.linspace(0, 1, n); b[-m:] *= np.cos(np.linspace(0, np.pi / 2, m)) ** 2; return b
if __name__ == '__main__':
    V = json.load(open(VF, encoding='utf-8'))
    for id, f in json.load(open(sys.argv[2], encoding='utf-8')).items():
        v, k = id.split('|'); a, sr = sf.read(os.path.join(sys.argv[1], f)); b = finish(one(a, sr), sr, v); n = hashlib.md5(b).hexdigest()[:10] + '.mp3'; key = k if k in WORDS else '~~' + k
        F = V[v]['files']; old = F.get(key); open(os.path.join(R, V[v]['dir'], n), 'wb').write(b); F[key] = n
        if old and old != n and '/' not in old and old not in F.values(): os.remove(os.path.join(R, V[v]['dir'], old))
        print(id, round(len(one(a, sr)) / sr, 2), 's')
    json.dump(V, open(VF, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
