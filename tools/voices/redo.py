"""Makes new takes of short words that check.py finds wrong or unclear, and keeps a take only if it is clearly better than the clip in the app.
  python redo.py WORKDIR --voice w --shard 1/9 --minutes 60     (on GitHub: workflow voice-redo.yml)
Why: make_clips.py cuts slow lists of words apart and checked the whole list, so when a cut fell in the wrong place a clip could hold the neighbour's word."""
import argparse, json, os, sys, time, hashlib
import numpy as np, soundfile as sf
ap = argparse.ArgumentParser(); ap.add_argument('work'); ap.add_argument('--voice'); ap.add_argument('--shard', default='1/1'); ap.add_argument('--minutes', type=float, default=60); ap.add_argument('--takes', type=int, default=16); ap.add_argument('--limit', type=int)
A = ap.parse_args(); v = A.voice; me, of = map(int, A.shard.split('/')); os.makedirs(A.work, exist_ok=True); H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
import check; from check import *
from voxcpm import VoxCPM
V, W = app_words(); VW = Words(VOWELS); T0 = time.time(); left = lambda: A.minutes * 60 - (time.time() - T0)
vox = VoxCPM.from_pretrained('openbmb/VoxCPM2', load_denoiser=False, optimize=False); SR = vox.tts_model.sample_rate; ref = os.path.join(H, 'ref', v)
def say(t, seed):
    torch.manual_seed(seed); return np.asarray(vox.generate(text=t, prompt_wav_path=ref + '.wav', prompt_text=open(ref + '.txt', encoding='utf-8').read(), reference_wav_path=ref + '.wav', cfg_value=2.0, inference_timesteps=14), dtype=np.float64)
def pieces(a, gap):
    f = SR // 100; e = 20 * np.log10(np.sqrt((a[:len(a) // f * f].reshape(-1, f) ** 2).mean(1) + 1e-12)); on = np.where(e > e.max() - 38)[0]
    return [a[max(0, (c[0] - 3) * f):(c[-1] + 8) * f] for c in np.split(on, np.where(np.diff(on) > gap * 100)[0] + 1) if c[-1] - c[0] >= 8]
rep = {}; name = lambda k: v + '-' + hashlib.md5(k.encode()).hexdigest()[:12] + '.wav'
def offer(w, k, a, take, lo=.22, hi=1.5):
    if not lo <= len(a) / SR <= hi: return
    r = w.score(a, SR, k.lstrip('~')); r.update(sec=round(len(a) / SR, 2), take=take); r['t'] = round(total(r), 2)
    if k not in rep or 'new' not in rep[k] or r['t'] > rep[k]['new']['t']:
        rep.setdefault(k, {})['new'] = r; b = a.copy(); n = SR // 200; b[:n] *= np.linspace(0, 1, n); b[-6 * n:] *= np.linspace(1, 0, 6 * n); sf.write(os.path.join(A.work, name(k)), b, SR)
def save(): json.dump(rep, open(os.path.join(A.work, f'redo-{v}-{me}.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
# 1. the clips of today
todo = []
for k in [k for k in W.keys if k in V[v]['files']][me - 1::of]:
    r = W.score(load(os.path.join(R, V[v]['dir'], V[v]['files'][k])), 44100, k); r['t'] = round(total(r), 2)
    if not r['right'] or r['margin'] < 3 or r['fit'] < -7: rep[k] = {'old': r}; todo.append(k)
todo += [k for k in W.keys if k not in V[v]['files']][me - 1::of]; todo = todo[:A.limit]; save(); print('to redo', len(todo), flush=True)
good = lambda k: rep.get(k, {}).get('new', {}).get('right') and rep[k]['new']['margin'] >= 4 and rep[k]['new']['fit'] > -4.5
# 2. single sounds, the nose sounds first: they have no real recording
S = {'~é': ['Hé', 'Et', 'É'], '~ou': ['Où', 'Houx', 'Ou'], '~an': ['An', 'En', 'Han'], '~on': ['On', 'Ont', 'Honte, on'], '~hein': ['Hein', 'Un, hein', 'Hein hein']}
for k in list(S)[(me - 1) % 5::5]:
    for n in range(10):
        if left() < A.minutes * 30: break
        t = S[k][n % 3]
        for a in pieces(say('... '.join([t] * 4) + '...', 9000 + 10 * me + n), .14): offer(VW, k, a, n, .25, 1.4)
    save(); print(k, rep.get(k), flush=True)
# 3. words: in slow lists of five, every piece checked by itself, and alone
for take in range(A.takes):
    L = [k for k in todo if not good(k)]; np.random.default_rng(take + 50).shuffle(L); print('take', take, 'left', len(L), 'min', round((time.time() - T0) / 60), flush=True)
    cap = lambda k: k[0].upper() + k[1:]
    if take % 4 == 3:
        for k in L:
            if left() < 0: break
            P = pieces(say(cap(k) + ('' if k[-1] in '?!' else '.'), 700 + take), .3)
            if len(P) == 1: offer(W, k, P[0], take)
    else:
        for i in range(0, len(L), 5):
            if left() < 0: break
            g = L[i:i + 5]; g += [k for k in ('merci', 'bonjour', 'une table') if k not in g][:max(0, 3 - len(g))]
            P = pieces(say(' '.join(cap(k) + ('' if k[-1] in '?!' else '...') for k in g), 31 * take + i), .16)
            if len(P) != len(g): continue
            for k, a in zip(g, P):
                if k in todo: offer(W, k, a, take)
            save()
    save()
    if left() < 0 or not L: break
print('done', sum(bool(good(k)) for k in todo), 'of', len(todo))
