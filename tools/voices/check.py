"""Says which word a short clip really sounds like. Used by redo.py.
A speech recogniser that knows French guesses the word it expects, so it can miss a wrong or unclear clip. This one writes down
the single sounds it hears (Cnam-LMSSC/wav2vec2-french-phonemizer, MIT) and compares the clip with every short word in the app.
Needs: torch transformers scipy numpy piper-tts huggingface_hub and ffmpeg."""
import glob, json, os, re, subprocess, unicodedata
import numpy as np, torch
from scipy.signal import resample_poly
from transformers import AutoModelForCTC
from piper.phonemize_espeak import EspeakPhonemizer
from huggingface_hub import snapshot_download
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); NFD = lambda s: unicodedata.normalize('NFD', s)
D = snapshot_download('Cnam-LMSSC/wav2vec2-french-phonemizer', allow_patterns=['*.json', '*.safetensors'])
net = AutoModelForCTC.from_pretrained(D).eval(); VOC = json.load(open(os.path.join(D, 'vocab.json'), encoding='utf-8')); BLANK = net.config.pad_token_id; _P = EspeakPhonemizer()
SAID = {'dos': 'do', 'roy': 'ʁwa', 'eau': 'o'}                       # words the phonemizer gets wrong
VOWELS = {k: [NFD(x)] for k, x in {'a': 'a', 'é': 'e', 'è': 'ɛ', 'i': 'i', 'o': 'o', 'ò': 'ɔ', 'ou': 'u', 'u': 'y', 'eu': 'ø', 'œ': 'œ', 'an': 'ɑ̃', 'on': 'ɔ̃', 'hein': 'ɛ̃', 'n': 'n', 'm': 'm', 'l': 'l'}.items()}
def sounds(t):
    "How the word may sound. Canadian ts / dz before i and u count as right."
    s = SAID.get(t) or ' '.join(''.join(x) for x in _P.phonemize('fr', t)); s = re.sub(r"[ˈˌ.,!?\-ː\s']", '', NFD(s))
    for a, b in (('r', 'ʁ'), ('ɹ', 'ʁ'), ('ɔɪ', 'wa'), ('ɥ', 'y'), ('g', 'ɡ')): s = s.replace(a, b)
    v = {s}; v |= {re.sub('t(?=[iyj])', 'ts', x) for x in v}; v |= {re.sub('d(?=[iyj])', 'dz', x) for x in v}; v |= {x[:-1] for x in v if x.endswith('ə') and len(x) > 3}; return sorted(v)
def load(f, sr=44100): return np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
class Words:
    def __init__(s, table):
        s.table = table; s.keys = list(table); s.own = []; T = []
        for i, k in enumerate(s.keys):
            for x in table[k]:
                if x and all(c in VOC for c in x): T.append([VOC[c] for c in x]); s.own.append(i)
        s.own = np.array(s.own); s.L = torch.tensor([len(t) for t in T]); s.T = torch.zeros(len(T), int(max(s.L)), dtype=torch.long)
        for i, t in enumerate(T): s.T[i, :len(t)] = torch.tensor(t)
    def score(s, a, sr, k):
        "right: is k the best match; margin: how far ahead of the next word; fit: how close to a perfect k (0 is perfect); near: the word it is closest to"
        from math import gcd; g = gcd(16000, sr); x = resample_poly(a, 16000 // g, sr // g); x = np.concatenate([np.zeros(4800), x, np.zeros(4800)]); x = (x - x.mean()) / (x.std() + 1e-7)
        with torch.no_grad(): P = torch.log_softmax(net(torch.tensor(x[None], dtype=torch.float32)).logits[0], -1)
        n = len(P); l = np.concatenate([-torch.nn.functional.ctc_loss(P[:, None].expand(-1, len(t), -1), t, torch.full((len(t),), n), L, blank=BLANK, reduction='none').numpy() for t, L in zip(s.T.split(300), s.L.split(300))])
        l[~np.isfinite(l)] = -1e4; b = np.full(len(s.keys), -1e4); np.maximum.at(b, s.own, l); me = set(s.table[k]); mine = b[s.keys.index(k)]
        for j in np.argsort(-b):
            if not me & set(s.table[s.keys[j]]): break
        return {'right': bool(mine >= b[j]), 'margin': round(float(mine - b[j]), 2), 'fit': round(float((mine - float(P.max(-1).values.sum())) / len(s.table[k][0])), 2), 'near': s.keys[j]}
def total(r): return min(r['margin'], 6) + max(r['fit'], -20) * .7
short = lambda k: k[0] != '~' and len(k) <= 13 and not re.search(r'[/,]', k)
def app_words():
    V = json.load(open(os.path.join(R, 'data/v2/voices.json'), encoding='utf-8')); return V, Words({k: sounds(k) for v in 'wm' for k in V[v]['files'] if short(k)})
