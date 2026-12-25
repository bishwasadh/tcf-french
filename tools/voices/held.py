"""Single sounds and tricky letter names, spoken long by the voice itself (stretching a short clip sounds robotic).
  python held.py WORKDIR --voice w --part 1/6 --minutes 30     (on GitHub: workflow voice-held.yml)
Keeps the best takes of each sound as WORKDIR/<voice>_<sound>_<n>.wav with a list held-*.json. pick_held.py puts the chosen ones in the app."""
import argparse, json, os, sys, time
import numpy as np, soundfile as sf
ap = argparse.ArgumentParser(); ap.add_argument('work'); ap.add_argument('--voice'); ap.add_argument('--part', default='1/1'); ap.add_argument('--minutes', type=float, default=30)
A = ap.parse_args(); v = A.voice; me, of = map(int, A.part.split('/')); os.makedirs(A.work, exist_ok=True); H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
import check; from check import *
from voxcpm import VoxCPM
TB = {k: list(x) for k, x in VOWELS.items()}; TB.update({'oi': ['wa'], 'gé': [NFD('ʒe')], 'ji': ['ʒi'], 'ache': [NFD('aʃ')], 'erre': [NFD('ɛʁ')], 'ku': ['ky'], 'bé': ['be'], 'ka': ['ka'], 'wou': ['wu'], 'té': ['te']}); W = Words(TB)
V = json.load(open(os.path.join(R, 'data/v2/voices.json'), encoding='utf-8')); LOST = {'eau': ['Eau...', "L'eau... l'eau... eau...", 'Ô...'], 'est': ['Est...', 'Haie...', 'Ait...'], 'nain': ['Un nain... un nain...', 'Nain...'], 'tu': ['Tu...', 'Tu vas... tu...', 'Tue...'], 'œufs': ['Eux...', 'Deux... œufs...'], 'es': ['Est...', 'Haie...']}
WW = Words({k: sounds(k) for k in {*[k for x in 'wm' for k in V[x]['files'] if short(k)], *LOST}})
T = {'é': ['Éééé...', 'Hééé...', 'Hé !', 'Et...'], 'ou': ['Ouuuu...', 'Houuu...', 'Où ?', 'Ouh !'], 'an': ['Aaaan...', 'Hannn...', 'En...', 'Ah, en...'], 'on': ['Ooonn...', 'Honnn...', 'On...', 'Honte... on...'], 'hein': ['Heiiin...', 'Hein ?', 'Hein...', 'Hinnn...'], 'è': ['Èèèè...', 'Haiii...', 'Euh... haie...', 'Eh...'],
     'a': ['Aaaah...', 'Ah...', 'Haaa...'], 'i': ['Iiii...', 'Hiii...', 'Hi hi...', 'Y...'], 'o': ['Ooooh...', 'Ôôôô...', 'Oh !', 'Haut...'], 'u': ['Uuuu...', 'Huuu...', 'Hue...', 'Eu...'], 'eu': ['Euuuh...', 'Heuuu...', 'Euh...', 'Eux...'], 'oi': ['Ouaaah...', 'Ouah...', 'Oie...', 'Ouais, oie...'],
     'gé': ['Gééé...', 'Géé...', 'Jé...'], 'ji': ['Jiii...', 'Gîîî...', 'J’y...'], 'ache': ['Aaache...', 'Haaache...', 'Hache...'], 'erre': ['Èèèrre...', 'Aiiirrr...', 'Aire...'], 'ku': ['Quuu...', 'Kuuu...', 'Cul-de... cul...']} | LOST
MINE = list(T)[me - 1::of]
vox = VoxCPM.from_pretrained('openbmb/VoxCPM2', load_denoiser=False, optimize=False); SR = vox.tts_model.sample_rate; ref = os.path.join(H, 'ref', v); PT = open(ref + '.txt', encoding='utf-8').read()
def say(t, n):
    torch.manual_seed(1000 * me + n); k = dict(cfg_value=(2.0, 2.6)[n % 2], inference_timesteps=14, max_len=40, retry_badcase=False)
    if n % 4 >= 2: return np.asarray(vox.generate(text='(very slow and clear, holding the vowel)' + t, reference_wav_path=ref + '.wav', **k), dtype=float)
    return np.asarray(vox.generate(text=t, prompt_wav_path=ref + '.wav', prompt_text=PT, reference_wav_path=ref + '.wav', **k), dtype=float)
def pieces(a):
    f = SR // 100; e = 20 * np.log10(np.sqrt((a[:len(a) // f * f].reshape(-1, f) ** 2).mean(1) + 1e-12)); on = np.where(e > e.max() - 36)[0]
    return [(a[max(0, (c[0] - 3) * f):(c[-1] + 12) * f], c[-1] < len(e) - 3) for c in np.split(on, np.where(np.diff(on) > 16)[0] + 1) if c[-1] - c[0] >= 25]
def worth(k, r): return min(r['margin'], 5) + .5 * max(r['fit'], -12) + 4 * min(r['sec'], .9 if k not in LOST else .5)
rep = {k: [] for k in MINE}; t0 = time.time(); n = 0
while time.time() - t0 < A.minutes * 60:
    for k in MINE:
        L = T[k]
        for a, whole in pieces(say(' '.join([L[n // 4 % len(L)]] * (1 + n % 2)), n)):
            if not whole or len(a) / SR > 1.7: continue
            r = (WW if k in LOST else W).score(a, SR, k); r.update(sec=round(len(a) / SR, 2), text=L[n // 4 % len(L)], n=n)
            if not r['right']: continue
            r['worth'] = round(worth(k, r), 2); r['file'] = f'{v}_{k}_{n}_{int(1000 * time.time()) % 10 ** 7}.wav'; sf.write(os.path.join(A.work, r['file']), a, SR); rep[k] = sorted([*rep[k], r], key=lambda x: -x['worth'])
            for x in rep[k][6:]: os.remove(os.path.join(A.work, x['file']))
            rep[k] = rep[k][:6]
    n += 1; json.dump(rep, open(os.path.join(A.work, f'held-{v}-{me}.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0); print(n, round((time.time() - t0) / 60, 1), {k: [(x['sec'], x['margin']) for x in rep[k][:2]] for k in MINE}, flush=True)
