"""Makes slower, calmer takes of the lesson sentences that are spoken too fast, and new takes of clips that may say the wrong words (calm-suspects.json).
  python calm.py WORKDIR --voice m --shard 1/9 --minutes 240 --asr DIR      (on GitHub: workflow voice-calm.yml)
The sentences are spoken again, never stretched: the model hears a slowed copy of the speaker first (prompt) (asking it in words to speak slowly gave extra words and a duller sound), and follows that pace.
--pilot N: every way of asking for N sentences, all takes kept, to compare by ear and by numbers."""
import argparse, difflib, glob, hashlib, json, os, re, subprocess, sys, time, unicodedata
import numpy as np, soundfile as sf
ap = argparse.ArgumentParser(); ap.add_argument('work'); ap.add_argument('--voice'); ap.add_argument('--shard', default='1/1'); ap.add_argument('--minutes', type=float, default=240); ap.add_argument('--takes', type=int, default=8); ap.add_argument('--asr'); ap.add_argument('--pilot', type=int, default=0); ap.add_argument('--seed', type=int, default=500); ap.add_argument('--ways', default='slow75,slow65,slow85')
A = ap.parse_args(); v = A.voice; me, of = map(int, A.shard.split('/')); os.makedirs(A.work, exist_ok=True); H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
from check import *
import sherpa_onnx
from clearer import wrong
from num2words import num2words
V = json.load(open(os.path.join(R, 'data/v2/voices.json'), encoding='utf-8')); T0 = time.time(); left = lambda: A.minutes * 60 - (time.time() - T0)
MAX = {'w': 18.5, 'm': 17.5}[v]; AIM = 14
q = os.path.join(A.asr, 'turbo-'); rec = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=q + 'encoder.int8.onnx', decoder=q + 'decoder.int8.onnx', tokens=q + 'tokens.txt', language='fr', num_threads=torch.get_num_threads())
def edges(a, sr):
    f = sr // 100; e = 20 * np.log10(np.sqrt((a[:len(a) // f * f].reshape(-1, f) ** 2).mean(1) + 1e-12)); on = np.where(e > e.max() - 40)[0]; return on, f
def trim(a, sr):
    on, f = edges(a, sr); a = a[max(0, (on[0] - 4) * f):(on[-1] + 10) * f].copy(); k = sr // 200; a[:k] *= np.linspace(0, 1, k); a[-6 * k:] *= np.linspace(1, 0, 6 * k); return a
def rate(t, a, sr): return len(re.sub(r'[^\w]', '', t)) / (len(edges(a, sr)[0]) / 100)               # letters a second, pauses not counted
def hear(a, sr):
    from math import gcd; g = gcd(16000, sr); x = resample_poly(a, 16000 // g, sr // g); x = np.concatenate([np.zeros(4800), x / (np.abs(x).max() + 1e-6) * .7, np.zeros(8000)]).astype(np.float32); s = rec.create_stream(); s.accept_waveform(16000, x); rec.decode_stream(s); return s.result.text.strip()
def norm(s):
    s = s.lower().replace('’', "'").replace('œ', 'oe'); s = re.sub(r'(\d+)\s*h\s*(\d+)', r'\1 heures \2', s); s = re.sub(r'(\d+)\s*h\b', r'\1 heures', s); s = s.replace('$', ' dollars ').replace('%', ' pour cent '); s = re.sub(r'\d+', lambda m: ' ' + num2words(int(m[0]), lang='fr') + ' ', s)
    s = ''.join(c for c in unicodedata.normalize('NFD', s) if not unicodedata.combining(c)); return ''.join(re.findall(r'[a-z]+', s))
def judge(t, a, sr, old=None):
    h = hear(a, sr); on, _ = edges(a, sr); r = {'heard': h, 's': round(difflib.SequenceMatcher(None, norm(h), norm(t), autojunk=False).ratio(), 3), 'rate': round(rate(t, a, sr), 1), 'gap': int(np.diff(on).max()) / 100}
    try: r['fit'] = Words({t: sounds(t)}).score(a, sr, t)['fit']                                   # the single sounds: 0 is perfect
    except Exception: r['fit'] = -9
    sf.write(os.path.join(A.work, 'judge.wav'), a, sr); r['wrong'] = wrong(t, os.path.join(A.work, 'judge.wav'))      # single sounds heard wrong or swallowed
    r['ok'] = bool(r['wrong'] <= (old['wrong'] if old else 0) + (len(t) > 30) and r['s'] >= .95 and r['fit'] > min(-3, old['fit'] - .3 if old and old['s'] >= .95 else -3) and 9 <= r['rate'] <= MAX - 1 and r['gap'] <= .7); r['t'] = round(-1.5 * r['wrong'] + 20 * min(r['s'], .99) + 2 * max(r['fit'], -6) - .35 * max(0, abs(r['rate'] - AIM) - 1) - 4 * max(0, r['gap'] - .45), 2); return r
sus = set(json.load(open(os.path.join(H, 'calm-suspects.json'), encoding='utf-8'))[v]); rep = {}
for k in sorted(k for k, n in V[v]['files'].items() if k[0] != '~' and (k in sus or len(k) > 13)):
    a = load(os.path.join(R, V[v]['dir'], V[v]['files'][k])); r = rate(k, a, 44100)
    if k in sus or r > MAX: rep[k] = {}
KEYS = sorted(rep, key=lambda k: hashlib.md5(k.encode()).hexdigest())[me - 1::of]; rep = {k: {} for k in KEYS}; KEYS = KEYS[:A.pilot or None]; rep = {k: {} for k in KEYS}; print('to make', len(KEYS), flush=True)
def save(): json.dump(rep, open(os.path.join(A.work, f'calm-{v}-{me}.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
for k in KEYS: rep[k]['old'] = judge(k, load(os.path.join(R, V[v]['dir'], V[v]['files'][k])), 44100)
save()
from voxcpm import VoxCPM
vox = VoxCPM.from_pretrained('openbmb/VoxCPM2', load_denoiser=False, optimize=False); SR = vox.tts_model.sample_rate; ref = os.path.join(H, 'ref', v); words = open(ref + '.txt', encoding='utf-8').read()
def prompt(p):
    f = os.path.join(A.work, f'prompt{p}.wav')
    if not os.path.exists(f): subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', ref + '.wav', '-af', f'atempo={p / 100}', f], check=True)
    return f
def say(t, way, seed):
    torch.manual_seed(seed); kw = dict(reference_wav_path=ref + '.wav', cfg_value=2.0, inference_timesteps=12)
    if way == 'ask': t = '(speaking slowly and clearly, calm teacher)' + t
    elif way == 'askfr': t = '(voix calme, parle lentement et articule bien)' + t
    else: kw.update(prompt_wav_path=prompt(int(way[4:])), prompt_text=words)
    return np.asarray(vox.generate(text=t, **kw), dtype=np.float64)
W = A.ways.split(','); cap = lambda k: k[0].upper() + k[1:] + ('' if k[-1] in '.?!…' else '.')
for take in range(A.takes):
    L = [k for k in KEYS if A.pilot or not rep[k].get('new', {}).get('ok') or (take == 1 and rep[k]['new']['t'] < 13.5)]; print('take', take, 'left', len(L), round((time.time() - T0) / 60), 'min', flush=True)
    for k in L:
        if left() < 0: break
        way = W[take % len(W)]; a = trim(say(cap(k), way, A.seed + take), SR); r = judge(k, a, SR, rep[k]['old']); r.update(way=way, take=take); n = f'{v}-{hashlib.md5(k.encode()).hexdigest()[:12]}'
        if A.pilot: rep[k].setdefault('all', []).append(r); sf.write(os.path.join(A.work, f'{n}-{take}.wav'), a, SR)
        elif 'new' not in rep[k] or (r['ok'], r['t']) > (rep[k]['new']['ok'], rep[k]['new']['t']): rep[k]['new'] = r; sf.write(os.path.join(A.work, n + '.wav'), a, SR)
        save()
print('done', sum(bool(x.get('new', {}).get('ok')) for x in rep.values()), 'of', len(KEYS))
