"""Puts the better takes from redo.py into the app and gives every clip the last step (finish.py). Run once per batch of takes.
  python pack_redo.py TAKES [--all] [--weak weak.json]      TAKES = the folder from the branch clear-sounds-takes; --all = also finish the clips that stay (once only)
weak.json = takes that are cut off, too short or distorted, {"w|qui": [reasons]}: they are used only when the clip in the app says the wrong word
A clip that is still wrong and has no good new take is taken out: the app then uses the other person's clip."""
import glob, hashlib, json, os, sys
from concurrent.futures import ThreadPoolExecutor
import soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from finish import finish
from check import load, R
T, ALL = sys.argv[1], '--all' in sys.argv; VF = os.path.join(R, 'data/v2/voices.json'); V = json.load(open(VF, encoding='utf-8'))
if ALL and V.get('finished'): sys.exit('the clips are finished already')
WEAK = json.load(open(sys.argv[sys.argv.index('--weak') + 1], encoding='utf-8')) if '--weak' in sys.argv else {}
rep = {v: {} for v in 'wm'}
for f in glob.glob(os.path.join(T, 'redo-*.json')): rep[os.path.basename(f).split('-')[1]].update(json.load(open(f, encoding='utf-8')))
for v in 'wm':
    d = os.path.join(R, V[v]['dir']); F = V[v]['files']; jobs = {}; out = []
    for k, r in rep[v].items():
        n, o = r.get('new'), r.get('old'); fine = lambda x: x and x['fit'] > -9 and (x['right'] or x['margin'] > -1.5)
        if k[0] == '~':
            if n and n['right']: jobs[k] = 'new'
        elif n and fine(n) and (not o or n['t'] > o['t'] + .5) and (v + '|' + k not in WEAK or (o and not fine(o) and all(w.startswith('sound') for w in WEAK[v + '|' + k]))): jobs[k] = 'new'
        elif o and not fine(o): out.append(k)
    if ALL:
        for k in F: jobs.setdefault(k, 'old')
    def make(k):
        if jobs[k] == 'new': a, sr = sf.read(os.path.join(T, v + '-' + hashlib.md5(k.encode()).hexdigest()[:12] + '.wav'))
        else: a, sr = load(os.path.join(d, F[k])), 44100
        b = finish(a, sr, v); n = hashlib.md5(b).hexdigest()[:10] + '.mp3'; return k, n, b
    with ThreadPoolExecutor(4) as X: done = list(X.map(make, jobs))
    for k, n, b in done: open(os.path.join(d, n), 'wb').write(b); F[k] = n
    for k in out: F.pop(k, None)
    for f in set(os.listdir(d)) - set(F.values()): os.remove(os.path.join(d, f))   # only these tools write here
    print(v, 'new', sum(x == 'new' for x in jobs.values()), '| taken out', len(out), out, '| clips', len(F))
if ALL: V['finished'] = 1
json.dump(V, open(VF, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
