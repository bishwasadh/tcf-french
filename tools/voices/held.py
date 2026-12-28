"""Single sounds and tricky letter names, spoken long by the voice itself (stretching a short clip sounds robotic).
  python held.py WORKDIR --voice w --part 1/6 --minutes 30     (on GitHub: workflow voice-held.yml)
Keeps the best takes of each sound as WORKDIR/<voice>_<sound>_<n>.wav with a list held-*.json. pick_held.py puts the chosen ones in the app."""
import argparse, json, os, subprocess, sys, time
import numpy as np, parselmouth as pm, soundfile as sf
ap = argparse.ArgumentParser(); ap.add_argument('work'); ap.add_argument('--voice'); ap.add_argument('--part', default='1/1'); ap.add_argument('--minutes', type=float, default=30)
ap.add_argument('--least', type=float, default=.3, help='shortest take in seconds'); ap.add_argument('--only', help='some sounds: ou,an,on'); ap.add_argument('--seed', type=int, default=0, help='another number gives other takes'); A = ap.parse_args(); v = A.voice; me, of = map(int, A.part.split('/')); os.makedirs(A.work, exist_ok=True); H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
import check; from check import *
from clearer import heard
from pick_held import one
from voxcpm import VoxCPM
TB = {k: list(x) for k, x in VOWELS.items()}; TB.update({'oi': ['wa'], 'gé': [NFD('ʒe')], 'ji': ['ʒi'], 'ache': [NFD('aʃ')], 'erre': [NFD('ɛʁ')], 'ku': ['ky'], 'bé': ['be'], 'ka': ['ka'], 'wou': ['wu'], 'té': ['te']}); W = Words(TB)
V = json.load(open(os.path.join(R, 'data/v2/voices.json'), encoding='utf-8')); LOST = {'eau': ['Eau...', "L'eau... l'eau... eau...", 'Ô...'], 'est': ['Est...', 'Haie...', 'Ait...'], 'nain': ['Un nain... un nain...', 'Nain...'], 'tu': ['Tu...', 'Tu vas... tu...', 'Tue...'], 'œufs': ['Eux...', 'Deux... œufs...'], 'es': ['Est...', 'Haie...'], 'peu': ['Peu... peu...', 'Un peu... un peu...', 'Peu.']}
MORE = {'ou': ['Où... où...', 'Hou !', 'Houx... houx...'], 'eu': ['Eux... eux...', 'Euh... euh...', 'Œufs... œufs...'], 'o': ['Oh... oh...', 'Eau... eau...', 'Haut... haut...'], 'u': ['Eu... eu...', 'Hue ! Hue !', 'U... u...'], 'i': ['Y... y...', 'Hi ! Hi !', 'I... i...'], 'an': ['An... an...', 'En... en...', 'Hans... an...'], 'on': ['On... on...', 'Ont... ont...', 'Hon... hon...'], 'ji': ["J'y... j'y...", 'Gît... gît...'], 'gé': ["J'ai... j'ai...", 'Geai... gé...'], 'ache': ['Hache... hache...', 'H... hache...'], 'erre': ['Air... air...', 'Erre... erre...']}   # plain words, said after a slowed copy of the speaker
WW = Words({k: sounds(k) for k in {*[k for x in 'wm' for k in V[x]['files'] if short(k)], *LOST}})
# Texts with the letter written many times are the ones the voice holds; plain words come out short.
T = {'é': ['Éééééé...', 'Ééééé, éééé...', 'Hééééé...'], 'ou': ['Ouuuuuu...', 'Ouuuu, ouuuu...', 'Houuuuu...', 'Oouuuu...'], 'an': ['Aaaaan...', 'Aaaan, aaaan...', 'Eeeennn...', 'Haaaan...', 'Annn, annn...'], 'on': ['Oooonn...', 'Ooonn, ooonn...', 'Hooonn...', 'Onnnn...', 'Oooooon.'],
     'hein': ['Heiiiin...', 'Heeeein...', 'Hiiinnn...', 'Aiiin...'], 'è': ['Èèèèèè...', 'Èèèè, èèèè...', 'Êêêêê...'], 'eu': ['Euuuuuh...', 'Heuuuuu...', 'Euuuu, euuuu...', 'Œuuuu...'], 'u': ['Uuuuuu...', 'Huuuuu...', 'Uuuu, uuuu...', 'Ûûûûû...'], 'i': ['Iiiiii...', 'Iiii, iiii...', 'Hiiiii...', 'Îîîîî...'], 'o': ['Ôôôôôô...', 'Ooooooh...', 'Ôôôô, ôôôô...', 'Hooooo...'],
     'a': ['Aaaaaah...', 'Aaaa, aaaa...'], 'ji': ['Jiiiii...', 'Jiiii, jiiii...', 'Jîîîî...', 'Giiii...'], 'ku': ['Cuuuuu...', 'Quuuuu...', 'Cûûûûû...', 'Kuuuu, kuuuu...', 'Écuuuu...'], 'gé': ['Géééé...', 'Jéééé...'], 'ache': ['Aaaache...', 'Haaaache...'], 'erre': ['Èèèèrre...', 'Aiiiirre...'], 'oi': ['Ouaaaaah...', 'Oiiii...']} | LOST
SAY = {'a': 'a', 'é': 'e', 'è': 'ɛ', 'i': 'i', 'o': 'o', 'ou': 'u', 'u': 'y', 'eu': 'ø', 'an': 'ɑ̃', 'on': 'ɔ̃', 'hein': 'ɛ̃', 'oi': 'wa', 'ku': 'ky', 'ji': 'ʒi', 'gé': 'ʒe', 'ache': 'aʃ', 'erre': 'ɛʁ'}
F2 = {'é': (1900, 2900), 'ou': (500, 1050), 'an': (850, 1700), 'on': (500, 1150), 'hein': (1450, 2450), 'è': (1550, 2500), 'eu': (1200, 1800), 'u': (1550, 2400), 'ku': (1550, 2400), 'i': (1950, 3200), 'ji': (1950, 3200), 'o': (600, 1150), 'gé': (1900, 2900)}
def voweled(k, a):
    "A second opinion from the resonances: the recogniser takes ou for u in ku."
    if k not in F2: return True
    s = pm.Sound(a, SR); fm = s.to_formant_burg(maximum_formant=5500 if v == 'w' else 5000); i = s.to_intensity(minimum_pitch=75); t = np.arange(.05, s.duration - .05, .01); I = np.array([i.get_value(x) or 0 for x in t]); t = t[I > np.nanmax(I) - 12]
    x = np.array([fm.get_value_at_time(2, q) for q in t[len(t) // 4:]]); x = x[~np.isnan(x)]; lo, hi = F2[k]; return len(x) > 8 and lo * .97 < np.median(x) < hi and ((x > lo * .85) & (x < hi * 1.15)).mean() > .75
# 2026-12-28: more ways to make the voice hold a sound (a call, a doubt, a song).
for _k, _x in {'è': ['Èèèèh bien...', 'Hèèèè !', 'Èèèèèèèè !'], 'o': ['Ôôôôôôôô !', 'Ooooh !', 'Hôôôô !'], 'oi': ['Ouaaaaaaah !', 'Ouaaaah, ouaaaah...', 'Oiiiiii !'], 'on': ['Onnnnnnn !', 'Hooooooon !', 'Oooooonnn, oooooonnn...'], 'an': ['Annnnnnn !', 'Aaaaaannnn !', 'Hannnnn, hannnnn...', 'Eeeeennnn !'],
               'hein': ['Hinnnnnn !', 'Heiiiiiiin !', 'Innnnn, innnnn...', 'Aiiiiinnnn !'], 'ji': ['Jiiiiiiii !', 'Gîîîîîî !'], 'eu': ['Euuuuuuuuh !', 'Euuuh, euuuuh, euuuuh...', 'Eûûûûûû...', 'Heuuuuuuu !'], 'ou': ['Ouuuuuuuuh !', 'Hououououou !', 'Oûûûûûû...'], 'i': ['Iiiiiiiiii !', 'Hîîîîîî !', 'Hihihiiiiii !'], 'ku': ['Cuuuuuuuuu !', 'Qûûûûûû...', 'Cuuuu, cuuuu, cuuuu...']}.items(): T[_k] = T[_k] + _x
MINE = (A.only.split(',') if A.only else list(T))[me - 1::of]
vox = VoxCPM.from_pretrained('openbmb/VoxCPM2', load_denoiser=False, optimize=False); SR = vox.tts_model.sample_rate; ref = os.path.join(H, 'ref', v); PT = open(ref + '.txt', encoding='utf-8').read()
def say(t, n):
    torch.manual_seed(5000 + 1000 * me + n + A.seed); k = dict(cfg_value=(2.0, 2.6)[n % 2], inference_timesteps=14, max_len=30, retry_badcase=False)
    if n % 4 == 2: return np.asarray(vox.generate(text='(very slow and clear, holding the vowel)' + t, reference_wav_path=ref + '.wav', **k), dtype=float)
    if n % 4 == 3: return np.asarray(vox.generate(text=t, prompt_wav_path=slow, prompt_text=PT, reference_wav_path=ref + '.wav', **k), dtype=float)      # follows the pace of the slowed copy
    return np.asarray(vox.generate(text=t, prompt_wav_path=ref + '.wav', prompt_text=PT, reference_wav_path=ref + '.wav', **k), dtype=float)
slow = os.path.join(A.work, 'slow.wav'); subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', ref + '.wav', '-af', 'atempo=0.6', slow], check=True)
def pieces(a):
    f = SR // 100; e = 20 * np.log10(np.sqrt((a[:len(a) // f * f].reshape(-1, f) ** 2).mean(1) + 1e-12)); on = np.where(e > e.max() - 36)[0]
    return [(a[max(0, (c[0] - 3) * f):(c[-1] + 12) * f], c[-1] < len(e) - 3) for c in np.split(on, np.where(np.diff(on) > 16)[0] + 1) if c[-1] - c[0] >= 25]
def worth(k, r): return min(r['margin'], 5) + .5 * max(r['fit'], -12) + 4 * min(r['sec'], .9 if k not in LOST else .5)
rep = {k: [] for k in MINE}; t0 = time.time(); n = 0
while time.time() - t0 < A.minutes * 60:
    for k in MINE:
        L = MORE[k] if n % 4 == 3 and k in MORE else T[k]
        for a, whole in pieces(say(' '.join([L[n // 2 % len(L)]] * (1 + n % 2 if k in LOST else 1)), n)):
            if not whole or len(a) / SR > 2.4: continue
            r = (WW if k in LOST else W).score(a, SR, k); r.update(sec=round(len(a) / SR, 2), text=L[n // 2 % len(L)], n=n)
            if not r['right'] or r['margin'] < .3 or not voweled(k, a): continue
            b = one(a, SR); sf.write(os.path.join(A.work, 'try.wav'), b, SR); h = NFD(heard(os.path.join(A.work, 'try.wav'))); r['heard'] = h; r['long'] = round(len(b) / SR, 2)
            if k in SAY and not re.fullmatch('(' + NFD(SAY[k]) + ')+', h) or r['long'] < A.least: continue      # the strictest check: the sounds as they are heard, nothing else
            r['worth'] = round(worth(k, r), 2); r['file'] = f'{v}_{k}_{n}_{int(1000 * time.time()) % 10 ** 7}.wav'; sf.write(os.path.join(A.work, r['file']), a, SR); rep[k] = sorted([*rep[k], r], key=lambda x: -x['worth'])
            for x in rep[k][6:]: os.remove(os.path.join(A.work, x['file']))
            rep[k] = rep[k][:6]
    n += 1; json.dump(rep, open(os.path.join(A.work, f'held-{v}-{me}.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0); print(n, round((time.time() - t0) / 60, 1), {k: [(x['sec'], x['margin']) for x in rep[k][:2]] for k in MINE}, flush=True)
