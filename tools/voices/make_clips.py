"""Makes the woman's and the man's clips for every word and sentence in the app. Stop and start it any time: finished clips are kept.
  python make_clips.py WORKDIR            makes and checks everything, writes WORKDIR/report.json
  python make_clips.py WORKDIR --pack     writes data/voice/{w,m}/*.mp3 and data/v2/voices.json from the clips that passed
Voice: VoxCPM2 (openbmb/VoxCPM2, Apache 2.0). ref/ holds two Common Voice speakers (CC0). Checker: Whisper large-v3-turbo.
On a processor with 4 cores: about 15 s a sentence, no graphics card needed; use --minutes to work in parts.
Needs: voxcpm soundfile numpy num2words transformers imageio-ffmpeg, and torch with CUDA (a processor alone is very slow)."""
import argparse, difflib, glob, hashlib, json, os, re, subprocess, sys, time, unicodedata
import numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(os.path.dirname(H))
J = lambda f: json.load(open(os.path.join(R, f), encoding='utf-8'))
ap = argparse.ArgumentParser(); ap.add_argument('work'); ap.add_argument('--pack', action='store_true'); ap.add_argument('--limit', type=int, default=0)
ap.add_argument('--shard', default='1/1', help='2/10 = the second of ten parts'); ap.add_argument('--voices', default='w,m'); ap.add_argument('--missing', action='store_true', help='only texts that have no clip yet (one voice at a time), with new takes'); ap.add_argument('--takes', type=int, default=7); ap.add_argument('--minutes', type=float, default=1e9, help='stop after this long; start again to go on'); ap.add_argument('--vox', default='openbmb/VoxCPM2'); ap.add_argument('--asr', default='openai/whisper-large-v3-turbo')
A = ap.parse_args(); os.makedirs(A.work, exist_ok=True); SH = [int(x) for x in A.shard.split('/')]; REP = os.path.join(A.work, 'report.json' if SH[1] == 1 else f'report-{A.voices}-{SH[0]}.json')
clean = lambda t: re.sub(r'\s*/\s*', ', ', re.sub(r'\(.*?\)', '', t.split('—')[0]).replace('…', '')).strip()   # same as sayText() in js/tap.js
plain = lambda t: re.sub(r'\s*[.!…]+\s*$', '', t.lower().replace('’', "'")).strip()                              # same as plain() in js/speech.js
PAIRS = [clean(x[s]) for x in J('data/v2/sounds.json')['pairs'] for s in 'ab']; STRICT = {plain(t) for t in PAIRS}   # the two words of a pair must be told apart, so these need a perfect match
REPEAT = next(x for x in J('data/v2/repeat.json').values() if isinstance(x, list))
def texts():
    Z = J('data/v2/zero.json')['lessons']
    T = [i.get('say') or clean(i['fr']) for l in Z if l.get('kind') != 'letter' for i in l['items']] + [x['fr'] for s in J('data/v2/scenes.json')['scenes'] for x in s['lines']] \
      + [y for b in J('data/v2/blocks.json')['blocks'] for f in b['f'] for p in b['p'] for y in (f[0].replace('{}', p[0]), p[0])] + [x['fr'] for x in J('data/v2/quebec.json')['words']] \
      + [re.sub(r'^le/la\s', '', clean(x['fr'])) for x in J('data/words.json')['words']] + [i['ex'][0] for l in Z for i in l['items'] if i.get('ex')] + PAIRS + [x['fr'] for x in REPEAT if x['lvl'] in ('A1', 'A2')] \
      + [x['ex'] for x in J('data/words.json')['words'] if x.get('ex')] + [y for x in J('data/v2/first-texts.json')['texts'] for y in [x['model']] + [clean(u[0]) for u in x['use']]]
    T += [x[-1] if len(x) > 2 else x[0] for l in J('data/v2/grammar.json')['lessons'] for x in l['examples'] + l['t']]
    T += [x for s in J('data/v2/ask.json')['sets'] for q in s['q'] for x in [q['fr'], q['a']['fr'], *q['alt']]]      # Ask out loud
    T += [re.sub(r'\s+', ' ', x.replace('…', '')).strip() for c in J('data/v2/ladder.json')['climbs'] for x, _ in c['words']]      # Listening, step by step
    T += [re.sub(r'\s+', ' ', x.replace('…', '')).strip() for c in J('data/v2/themes.json')['themes'] for x, _ in c['need'] + c['good'] + c['but'] + c['talk'] + c['ask']]      # Words by theme
    # the "Word by word" buttons say one word of a sentence at a time (tokens() in js/say.js)
    T += [w.lower() for t in [clean(i['fr']) for l in Z if l.get('kind') != 'letter' for i in l['items']] + [x['fr'] for s in J('data/v2/scenes.json')['scenes'] for x in s['lines']] for w in (re.sub(r'^[«"(]+|[»".,!?:;)]+$', '', w) for w in t.split()) if re.search(r'[^\W\d_]', w)]
    out = {}
    for t in T:
        k = plain(t)
        if (len(k) > 1 or k in 'àay') and k and (k not in out or (out[k][0].islower() and t[0].isupper() and t[-1] in '.!?')): out[k] = t
    return out
ALL = texts(); KEYS = list(ALL); FIRST = 1
if A.missing and not A.pack:
    have = {plain(t) for t in J('data/v2/voices.json')[A.voices]['files']}; KEYS = [k for k in KEYS if k not in have and '  ' not in k]; FIRST = 8
KEYS = KEYS[SH[0] - 1::SH[1]][:A.limit or None]
name = lambda k: hashlib.md5(k.encode()).hexdigest()[:12]
wav = lambda v, k: os.path.join(A.work, v, name(k) + '.wav')
rep = {}
for f in (glob.glob(os.path.join(A.work, 'report*.json')) if A.pack else [REP] if os.path.exists(REP) else []): rep.update(json.load(open(f, encoding='utf-8')))
def save(): json.dump(rep, open(REP + '.tmp', 'w', encoding='utf-8'), ensure_ascii=False, indent=0); os.replace(REP + '.tmp', REP)

if A.pack:
    from finish import finish
    import imageio_ffmpeg; FF = imageio_ffmpeg.get_ffmpeg_exe(); O = J('data/v2/voices.json') if os.path.exists(os.path.join(R, 'data/v2/voices.json')) else {}
    O['credit'] = 'Two computer voices, made with VoxCPM2 (OpenBMB, Apache 2.0) from recordings that anonymous Canadian speakers gave to Mozilla Common Voice (CC0).'
    for v in ('w', 'm'):
        d = f'data/voice/{v}/'; os.makedirs(os.path.join(R, d), exist_ok=True); F = {t: n for t, n in O.get(v, {}).get('files', {}).items() if t[0] == '~' or plain(t) in ALL}
        for k, t in ALL.items():
            r = rep.get(v + '|' + k)
            if not (r and r['ok']): continue
            a, sr = sf.read(wav(v, k)); b = finish(a, sr, v, FF)
            for x in [x for x in F if plain(x) == k and x[0] != '~']: del F[x]
            n = hashlib.md5(b).hexdigest()[:10] + '.mp3'; F[t] = n; open(os.path.join(R, d, n), 'wb').write(b)
        for f in set(os.listdir(os.path.join(R, d))) - set(F.values()): os.remove(os.path.join(R, d, f))   # only this tool writes here
        O[v] = {'dir': d, 'files': F}; print(v, len(F), 'clips')
    json.dump(O, open(os.path.join(R, 'data/v2/voices.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':')); sys.exit()

import torch
from num2words import num2words
from voxcpm import VoxCPM
GPU = torch.cuda.is_available(); print('graphics card:', torch.cuda.get_device_name(0) if GPU else 'none', '| texts', len(KEYS), flush=True)
vox = VoxCPM.from_pretrained(A.vox, load_denoiser=False, optimize=False) if not os.path.isdir(A.vox) else VoxCPM(A.vox, enable_denoiser=False, optimize=False)
SR = vox.tts_model.sample_rate
if os.path.exists(os.path.join(A.asr, 'turbo-tokens.txt')):   # sherpa-onnx-whisper-turbo (GitHub k2-fsa/sherpa-onnx, tag asr-models): good on a processor
    import sherpa_onnx; q = os.path.join(A.asr, 'turbo-'); rec = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=q + 'encoder.int8.onnx', decoder=q + 'decoder.int8.onnx', tokens=q + 'tokens.txt', language='fr', num_threads=torch.get_num_threads())
    def hear(x): s = rec.create_stream(); s.accept_waveform(16000, x); rec.decode_stream(s); return s.result.text.strip()
else:
    from transformers import pipeline
    asr = pipeline('automatic-speech-recognition', A.asr, device=0 if GPU else -1, dtype=torch.float16 if GPU else torch.float32)
    def hear(x): return asr({'raw': x, 'sampling_rate': 16000}, generate_kwargs={'language': 'french', 'task': 'transcribe', 'max_new_tokens': 100})['text'].strip()
PH = J('data/v2/phon.json')['w']; bare = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s) if not unicodedata.combining(c))
def sound(s):
    """How it sounds, so that words said the same way (il est / il ait, deux / 2) count as the same."""
    s = re.sub(r'\d+', lambda m: num2words(int(m[0]), lang='fr'), s.lower().replace('’', "'"))
    return ''.join(PH[w][1] if w in PH and PH[w][1] else bare(w) for w in re.findall(r"[\w'\-]+", s))
def listen(a):
    x = np.interp(np.arange(0, len(a), SR / 16000), np.arange(len(a)), a).astype(np.float32); x = np.concatenate([np.zeros(4800, np.float32), x / (np.abs(x).max() + 1e-6) * .7, np.zeros(8000, np.float32)])
    return hear(x)
def spell(w):
    "Spelling without the silent end, for words that phon.json does not know: poux = pou, sers = ser, écoutez = écouter."
    w = re.sub(r'(er|ez|ée?s?)$', '1', w.replace('œ', 'oe')) if len(w) > 3 else w.replace('œ', 'oe'); w = re.sub(r'(.)\1', r'\1', w)
    return re.sub(r'e(s|nt)?$', '+', w) if re.search(r'[^aeiouy1]e(s|nt)?$', w) and len(w) > 3 else re.sub(r'[sxtdpz]+$', '', w)
def match(h, k):
    "The best score over the ways the checker may write it: 8h30 = huit heures et demie, 1er = premier; it also sometimes writes a sentence twice."
    nb = lambda x: 'une' if x == '1' else num2words(int(x), lang='fr'); H = {h}; h = re.sub(r'\b1(er|re)\b', 'premier', h); H.add(h)
    for m in ({}, {'30': 'et demie', '15': 'et quart'}): H.add(re.sub(r'\b(\d+)\s*h\b\s*(\d*)|\b(\d+)h(\d+)', lambda x: nb(x[1] or x[3]) + (' heure ' if (x[1] or x[3]) == '1' else ' heures ') + (lambda q: m.get(q) or (num2words(int(q), lang='fr') if q else ''))(x[2] or x[4] or ''), h))
    for x in list(H):
        w = x.split(); n = len(k.split())
        if k not in STRICT and len(w) > n and ' '.join(w[n:])[:4].lower() == x[:4].lower(): H.add(' '.join(w[:n]))
    return max(match1(x, k) for x in H)
def match1(h, k):
    n = lambda s: ' '.join(re.findall(r'\w+', s.lower()))
    if k in STRICT: w = lambda s: [PH.get(x) or x for x in re.findall(r"[\w'\-]+", s.lower())]; return float(n(h) == n(k) or w(h) == w(k) or [spell(x) for x in n(h).split()] == [spell(x) for x in n(k).split()])
    return max(difflib.SequenceMatcher(None, sound(h), sound(k)).ratio(), difflib.SequenceMatcher(None, n(h), n(k)).ratio(), .95 * ([spell(x) for x in n(h).split()] == [spell(x) for x in n(k).split()]))
def inlist(h, g):
    "Which words of a slow list were heard, in order. Heard together they are recognised far better than one by one."
    W = re.findall(r"[\w'’\-]+", h); out = []; i = 0
    for k in g:
        n = len(re.findall(r"[\w'’\-]+", k)); best = (0, '', i)
        for j in range(i, min(len(W), i + 4)):
            for m in range(max(1, n - 1), n + 3):
                p = ' '.join(W[j:j + m]); s = match(p, k)
                if p and s > best[0]: best = (s, p, j + m)
        out.append(best[:2]); i = best[2] if best[0] >= .6 else i
    return out
def edges(a, gap=None):
    f = SR // 100; e = 20 * np.log10(np.sqrt((a[:len(a) // f * f].reshape(-1, f) ** 2).mean(1) + 1e-12)); on = np.where(e > e.max() - 38)[0]
    cut = np.split(on, np.where(np.diff(on) > (gap * 100 if gap else 1e9))[0] + 1); return [a[max(0, (c[0] - 3) * f):(c[-1] + 7) * f] for c in cut if c[-1] - c[0] >= 6]
def fade(a): a = a.copy(); n = SR // 200; a[:n] *= np.linspace(0, 1, n); a[-4 * n:] *= np.linspace(1, 0, 4 * n); return a
def say(v, t, seed):
    torch.manual_seed(seed); r = os.path.join(H, 'ref', v); return np.asarray(vox.generate(text=t, prompt_wav_path=r + '.wav', prompt_text=open(r + '.txt', encoding='utf-8').read(), reference_wav_path=r + '.wav', cfg_value=2.0, inference_timesteps=10), dtype=np.float64)
def keep(v, k, a, take, got=None):
    if not got: h = listen(a); got = (match(h, k), h)
    s, h = got; d = len(a) / SR; n = max(1, len(re.findall(r'[aeiouyàâéèêëîïôöùûüœ]+', k))); id = v + '|' + k; old = rep.get(id)
    ok = s >= (.999 if k in STRICT else .88) and .09 * n + .1 <= d <= .55 * n + 1.2
    if not old or (ok, s) > (old['ok'], old['s']): sf.write(wav(v, k), fade(a), SR); rep[id] = {'ok': ok, 's': round(s, 3), 'heard': h, 'sec': round(d, 2), 'take': take}
t0 = time.time()
for v in A.voices.split(','):
    os.makedirs(os.path.join(A.work, v), exist_ok=True); short = [k for k in KEYS if len(k) <= 13 and '?' not in k and ALL[k][-1] not in '!?']; long = [k for k in KEYS if k not in set(short)]
    todo = lambda L: [k for k in L if not rep.get(v + '|' + k, {}).get('ok')]
    for take in range(FIRST, FIRST + A.takes):
        L = todo(short); np.random.default_rng(take).shuffle(L)      # short words are said as a slow list, then cut apart: alone they come out rushed
        for i in range(0, len(L), 6):
            if time.time() - t0 > A.minutes * 60: sys.exit(print('time is up, passed', sum(r['ok'] for r in rep.values())))
            g = L[i:i + 6]; g += [k for k in ('merci', 'bonjour', 'une table') if k not in g][:max(0, 3 - len(g))]
            P = edges(say(v, ' '.join(k[0].upper() + k[1:] + '...' for k in g), 100 * take + i), .16)
            if len(P) == len(g):
                for k, a, got in zip(g, P, inlist(listen(np.concatenate([np.concatenate([p, np.zeros(SR // 4)]) for p in P])), g)):
                    if k in KEYS: keep(v, k, a, take, got)
            save()
        L = todo(long)
        for k in L:
            if time.time() - t0 > A.minutes * 60: sys.exit(print('time is up, passed', sum(r['ok'] for r in rep.values())))
            t = ALL[k]; t = t[0].upper() + t[1:] + ('' if t[-1] in '.!?' else '.')
            P = edges(say(v, t, take))
            if P: keep(v, k, P[0], take)
            save()
        print(v, 'take', take, '| still to fix', len(todo(KEYS)), '|', round((time.time() - t0) / 60, 1), 'min', flush=True)
        if not todo(KEYS): break
bad = [i for i in rep if not rep[i]['ok']]; print('done. passed', len(rep) - len(bad), 'not passed', len(bad)); [print('  ', i, rep[i]) for i in bad[:60]]
