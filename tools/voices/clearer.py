"""Compares the clips of two versions of voices.json and keeps the clearer one.   python clearer.py OLD_COMMIT [--write]
For every text whose clip changed: write down the single sounds that are really heard (no guessing of words) and count how many differ
from what should be heard. When the new clip has two or more wrong sounds more than the old one, the old clip comes back.
This finds swallowed sounds that a normal speech recogniser does not notice, because it guesses the sentence."""
import json, os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from check import *
inv = {i: c for c, i in VOC.items()}; git = lambda x: subprocess.run(['git', '-C', R, 'show', x], capture_output=True, check=True).stdout
def heard(f):
    a = load(f, 16000); x = np.concatenate([np.zeros(4800), a, np.zeros(4800)]); x = (x - x.mean()) / x.std()
    with torch.no_grad(): i = net(torch.tensor(x[None], dtype=torch.float32)).logits[0].argmax(-1).tolist()
    return ''.join(inv[c] for j, c in enumerate(i) if c != BLANK and (j == 0 or i[j - 1] != c)).replace(' ', '').replace('|', '')
def differ(a, b):
    d = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        p, d[0] = d[0], i
        for j, y in enumerate(b, 1): p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (x != y))
    return d[-1]
wrong = lambda t, f: min(differ(x, heard(f)) for x in sounds(t))
if __name__ == '__main__':
    P = os.path.join(R, 'data/v2/voices.json'); N = json.load(open(P, encoding='utf-8')); O = json.loads(git(sys.argv[1] + ':data/v2/voices.json')); out = {}
    for v in 'wm':
        F, d = N[v]['files'], N[v]['dir']; back = []; n = [0, 0, 0]
        for k, new in list(F.items()):
            old = O[v]['files'].get(k)
            if k[0] == '~' or not old or old == new or not os.path.exists(os.path.join(R, d, new)): continue
            b = git(f"{sys.argv[1]}:" + os.path.normpath(O[v]['dir'] + old).replace(os.sep, '/')); open('/tmp/clearer.mp3', 'wb').write(b); a, c = wrong(k, '/tmp/clearer.mp3'), wrong(k, os.path.join(R, d, new)); n[0] += 1; n[1] += a; n[2] += c
            if c >= a + 2: back.append((k, a, c)); out[f'{v}|{k}'] = [a, c]
            if back and back[-1][0] == k and '--write' in sys.argv:
                open(os.path.join(R, d, old), 'wb').write(b); F[k] = old
                if '/' not in new and new not in F.values(): os.remove(os.path.join(R, d, new))
        print(v, 'changed', n[0], 'wrong sounds in all: old', n[1], 'new', n[2], 'old clip back:', len(back)); [print('  ', *x) for x in back]
    if '--write' in sys.argv: json.dump(N, open(P, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
