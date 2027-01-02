"""Makes and checks the exam listening clips: every line in exam-lines.json, in the voice that exam_cast.py chose.
  python exam_clips.py make WORK --shard 1/18 --minutes 300 --asr DIR    VoxCPM2 says each line, Whisper checks it, the best take is kept
  python exam_clips.py pack WORK                                       writes data/voice/exam/*.mp3 and data/v2/exam-voices.json (needs finish.py)
Runs on GitHub's free computers: .github/workflows/exam-voices.yml. Same model and speakers as make_clips.py."""
import argparse, difflib, glob, json, os, re, subprocess, sys, time, unicodedata
import numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(os.path.dirname(H)); sys.path.insert(0, H)
ap = argparse.ArgumentParser(); ap.add_argument('do'); ap.add_argument('work'); ap.add_argument('--shard', default='1/1'); ap.add_argument('--minutes', type=float, default=1e9); ap.add_argument('--takes', type=int, default=6); ap.add_argument('--first', type=int, default=1)
ap.add_argument('--asr', default=''); ap.add_argument('--only', default='', help='a file with keys to make again'); A = ap.parse_args()
LINES = json.load(open(os.path.join(H, 'exam-lines.json'), encoding='utf-8')); os.makedirs(A.work, exist_ok=True)

if A.do == 'pack':
    def slower(a, sr, f, ff):
        "Same pitch, more time (WSOLA, made for speech)."
        o = subprocess.run([ff, '-loglevel', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-af', f'atempo={f:.4f}', '-f', 'f32le', '-'], input=a.astype(np.float32).tobytes(), capture_output=True, check=True).stdout
        return np.frombuffer(o, np.float32).astype(np.float64)
    from finish import finish
    from exam_cast import items, cast, key
    import hashlib, imageio_ffmpeg; FF = imageio_ffmpeg.get_ffmpeg_exe(); d = 'data/voice/exam/'; os.makedirs(os.path.join(R, d), exist_ok=True)
    old = os.path.join(R, 'data/v2/exam-voices.json'); have = json.load(open(old, encoding='utf-8'))['clips'] if os.path.exists(old) else {}
    rep = {}; [rep.update(json.load(open(f, encoding='utf-8'))) for f in glob.glob(os.path.join(A.work, 'exam-report-*.json'))]
    refuse = set(open(os.path.join(H, 'exam-refuse.txt')).read().split())            # key:take of clips with a swallowed or wrong sound (sounds_check.py): never again; the next good take takes their place
    clips = {k: n for k, n in have.items() if k in LINES}            # clips that are live stay: a bad one is taken out of exam-voices.json when it is found, and a later good take has the same key
    CAP = {'A1': 14.5, 'A2': 15.5, 'B1': 16.5}; cap = {}                        # letters a second: the first questions of the exam are spoken slowly, and the man's voice tends to rush
    for x in items():
        for v, l in zip(cast(x), x['lines']): cap[key(v, l[1])] = min(cap.get(key(v, l[1]), 99), CAP.get(x['lvl'], 17.5))
    good = set(open(os.path.join(H, 'exam-accept.txt')).read().split())            # the recogniser wrote the same words another way (3,50 $), looked at by hand
    def fine(k):
        r = rep.get(k); return r and f"{k}:{r['take']}" not in refuse and (r['ok'] or k in good or r['s'] >= .97 and r['lost'] <= 2 and r['gap'] <= 1 and r['rate'] > 18)      # right words, only too fast: slowed down below
    for k, (v, t) in LINES.items():
        if fine(k):
            a, sr = sf.read(os.path.join(A.work, k + '.wav')); f = max(.72, min(1, cap.get(k, 15.5) / rep[k]['rate']))
            if f < .97 and len(t) >= 12: a = slower(a, sr, f, FF)
            b = finish(a, sr, v, FF); n = hashlib.md5(b).hexdigest()[:10] + '.mp3'
            clips[k] = n; open(os.path.join(R, d, n), 'wb').write(b)
    for f in set(os.listdir(os.path.join(R, d))) - set(clips.values()): os.remove(os.path.join(R, d, f))   # only this tool writes here
    its = {x['id']: [clips.get(key(v, l[1])) for v, l in zip(cast(x), x['lines'])] for x in items()}
    its = {i: c for i, c in its.items() if all(c) and not re.search(r'-[wm]$', i)}                              # one missing line = the whole talk stays with the device voice, so the voices never change in the middle
    json.dump({'dir': d, 'clips': clips, 'items': its}, open(old, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    bad = [(k, LINES[k], rep.get(k)) for k in LINES if k not in clips]; print(len(clips), 'clips,', len(bad), 'missing'); [print(b) for b in bad]; sys.exit()

import torch, sherpa_onnx
from sounds_check import look, heard, extra
from num2words import num2words
from voxcpm import VoxCPM
n, of = map(int, A.shard.split('/')); KEYS = sorted(LINES)
if A.only: KEYS = [k for k in KEYS if k in set(open(A.only).read().split())]
KEYS = KEYS[n - 1::of]; REP = os.path.join(A.work, f'exam-report-{n}.json'); rep = {}
vox = VoxCPM.from_pretrained('openbmb/VoxCPM2', load_denoiser=False, optimize=False); SR = vox.tts_model.sample_rate; q = os.path.join(A.asr, 'turbo-')
rec = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=q + 'encoder.int8.onnx', decoder=q + 'decoder.int8.onnx', tokens=q + 'tokens.txt', language='fr', num_threads=torch.get_num_threads())
def hear(a):
    x = np.interp(np.arange(0, len(a), SR / 16000), np.arange(len(a)), a).astype(np.float32); x = np.concatenate([np.zeros(4800, np.float32), x / (np.abs(x).max() + 1e-6) * .7, np.zeros(8000, np.float32)])
    s = rec.create_stream(); s.accept_waveform(16000, x); rec.decode_stream(s); return s.result.text.strip()
def norm(s):
    s = s.lower().replace('’', "'").replace('œ', 'oe'); s = re.sub(r'(\d+)\s*h\s*(\d+)', r'\1 heures \2', s); s = re.sub(r'(\d+)\s*h\b', r'\1 heures', s); s = re.sub(r'(\d)[ \u202f\xa0](\d{3})\b', r'\1\2', s).replace('%', ' pour cent ').replace('$', ' dollars ')
    for x, y in ((r'\bm\.', 'monsieur'), (r'\bmme\b\.?', 'madame'), (r'\bdr\b\.?', 'docteur'), (r'(?<=\d) ?cm\b', ' centimetres'), (r'(?<=\d) ?km\b', ' kilometres')): s = re.sub(x, y, s)      # the recogniser shortens these words
    s = re.sub(r'\b1er\b', 'premier', s); s = re.sub(r'(\d+),(\d+)', r'\1 virgule \2', s); s = re.sub(r'\d+', lambda m: ' ' + num2words(int(m[0]), lang='fr') + ' ', s)
    s = ''.join(c for c in unicodedata.normalize('NFD', s) if not unicodedata.combining(c)); return re.findall(r'[a-z]+', s)
def same(h, t):
    "How much of the line was heard: letters without spaces, and the worst missing word counts too."
    a, b = norm(h), norm(t); r = difflib.SequenceMatcher(None, ''.join(a), ''.join(b), autojunk=False).ratio(); m = difflib.SequenceMatcher(None, a, b, autojunk=False)
    lost = max([sum(map(len, b[j1:j2])) - sum(map(len, a[i1:i2])) for tag, i1, i2, j1, j2 in m.get_opcodes() if tag != 'equal'] + [0]); return r, lost
def trim(a):
    f = SR // 100; e = 20 * np.log10(np.sqrt((a[:len(a) // f * f].reshape(-1, f) ** 2).mean(1) + 1e-12)); on = np.where(e > e.max() - 40)[0]
    gap = int(np.diff(on).max()) / 100 if len(on) > 1 else 9; tail = (len(e) - 1 - on[-1]) / 100
    a = a[max(0, (on[0] - 4) * f):(on[-1] + 10) * f].copy(); k = SR // 200; a[:k] *= np.linspace(0, 1, k); a[-6 * k:] *= np.linspace(1, 0, 6 * k); return a, gap, tail
SAY = lambda t: t.replace('Docteure, est-ce', 'Docteur. Est-ce').replace('Docteure', 'Docteur').replace('4 ½', 'quatre et demi').replace('aux bornes', 'aux borne').replace('lgorithme', 'lgoritme').replace('Lionel-Groulx', 'Lionel-Grou')            # words it reads as English
LINE = lambda t: t[0].upper() + t[1:] + ('' if t[-1] in '.?!…' else '.')            # a bare word was read as the rest of the prompt: "réparer" began with "pwin"
def single(a, t):
    "The single sounds, for short lines: Whisper guesses the word it expects (sounds_check.py)."
    f = os.path.join(A.work, 'now.tmp.wav'); sf.write(f, a, SR); h = heard(f); b, s, _ = look(t, h); return b, s + .3 * extra(t, h)
def say(v, t, seed):
    torch.manual_seed(seed); r = os.path.join(H, 'ref', v); pr = r + '.wav'
    if v == 'm':                                                                          # he rushes: a slowed copy of him as the prompt makes him speak calmly (tested in calm.py), nothing is stretched
        pr = os.path.join(A.work, 'slow-m-prompt.wav')
        if not os.path.exists(pr): subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', r + '.wav', '-af', 'atempo=0.75', '-f', 'wav', pr], check=True)
    return np.asarray(vox.generate(text=t, prompt_wav_path=pr, prompt_text=open(r + '.txt', encoding='utf-8').read(), reference_wav_path=r + '.wav', cfg_value=2.0, inference_timesteps=10), dtype=np.float64)
t0 = time.time()
for take in range(A.first, A.first + A.takes):
    for k in KEYS:
        if rep.get(k, {}).get('ok') and (take > A.first + 1 or rep[k]['s'] - rep[k]['wrong'] >= .9): continue     # a second take when the first was only good
        if time.time() - t0 > A.minutes * 60: sys.exit(print('time is up'))
        v, t = LINES[k]; raw = say(v, LINE(SAY(t)).replace('« ', '').replace(' »', '').replace('«', '').replace('»', ''), take * 1000 + 7); a, gap, tail = trim(raw); h = hear(a); s, lost = same(h, t); sec = len(a) / SR
        rate = len(re.sub(r'[^\w]', '', t)) / sec                                            # letters a second: natural speech is about 9 to 18
        ok = s >= .93 and lost <= 3 and gap <= 1.0 and (7 <= rate <= 19 or len(t) < 25 and 4 <= rate <= 20); b, w = single(a, t) if ok and len(t) <= 60 else (0, 0); ok = ok and b <= 2 and w <= .25; r = {'ok': bool(ok), 'wrong': w, 's': round(s, 3), 'lost': lost, 'gap': gap, 'tail': tail, 'rate': round(rate, 1), 'sec': round(sec, 2), 'heard': h, 'take': take}
        if k not in rep or (r['ok'], r['s'] - w - max(0, gap - .6) * .1) > (rep[k]['ok'], rep[k]['s'] - rep[k]['wrong'] - max(0, rep[k]['gap'] - .6) * .1): rep[k] = r; sf.write(os.path.join(A.work, k + '.wav'), a, SR)
        json.dump(rep, open(REP, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print('take', take, 'passed', sum(r['ok'] for r in rep.values()), 'of', len(KEYS), round((time.time() - t0) / 60), 'min', flush=True)
