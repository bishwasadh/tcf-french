"""The English voice of the lessons for the ears (js/ear.js): data/voice/en/<list>-<hash>.mp3, one file for each list, and data/v2/en-audio.json with the place of every text in it.
A computer voice: Kokoro-82M (Apache 2.0). All files have the same shape as our French clips (mp3, 44.1 kHz, mono, 80 kbit/s), so that js/track.js can put them together without a decoder.
  pip install kokoro-onnx soundfile numpy; the two model files are on github.com/thewh1teagle/kokoro-onnx (release model-files-v1.0)
  python tools/voices/english.py <folder of the model> [--part 1/3]      Lists that did not change are left alone. With --only co36,co37 just these lists are made, all other files stay as they are.
      A part only fills the cache; the last call without --part writes the files."""
import argparse, hashlib, json, os, re, subprocess, sys
import numpy as np
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); D = os.path.join(R, 'data/voice/en'); INDEX = os.path.join(R, 'data/v2/en-audio.json')
CACHE = os.path.expanduser('~/.cache/tcf-en'); os.makedirs(CACHE, exist_ok=True); os.makedirs(D, exist_ok=True); VOICE = 'af_heart'
J = lambda f: json.load(open(os.path.join(R, 'data/v2', f + '.json'), encoding='utf-8'))
bare = lambda t: re.sub(r'\s+', ' ', re.sub(r'\(.*?\)', '', t)).strip()                   # the same as bareEn() in js/ear.js
SAY = {'intro': 'Listen first. Later you hear only the English. Then say it in French, before the answer comes.', 'end': 'That was the last one. Well done.',
       'whole': "First, listen to all of it. You don't have to understand everything.", 'line': 'Now one sentence at a time, with the English.', 'again': 'And now all of it again.'}      # whole conversations and long recordings
def spoken(t):
    "What the English voice says: no French words (\"against; par contre = on the other hand\"), no signs."
    P = [x for x in t.split(';') if '=' not in x]; t = ';'.join(P) if P else t
    return re.sub(r'\bno\. (?=\d)', 'number ', re.sub(r'\s*/\s*', ', or ', t)).replace(' .', '.').replace('IT ', 'I.T. ').strip()
def lists():
    "id -> the English texts of a list, in the order in which they are first needed"
    L = {'all': list(SAY.values())}
    for l in J('zero')['lessons']:
        if l['kind'] != 'letter': L[l['id']] = [i['en'] for i in l['items']]
    for l in J('middle')['lessons']: L[l['id']] = [i['en'] for i in l['items']]
    for x in [y for l in J('middle')['lessons'] for y in (l['talk'], l['text'])] + J('recordings')['items']: L[x['id']] = x['en']
    for l in J('grammar')['lessons']: L[l['id']] = [x[1] for x in l['examples']]
    for x in J('scenes')['scenes']: L['sc-' + x['id']] = [l['en'] for l in x['lines']]
    for f in ('core-words', 'exam-words'):
        d = J(f)
        for p in d['packs']: L[p['id']] = [t for w in d['words'] if w['pack'] == p['id'] for t in (w['en'], w['exEn'])]
    for c in J('stories')['chapters']: L[c['id']] = c['en']
    for x in J('repeat')['sentences']: L.setdefault('rp-' + x['topic'], []).append(x['en'])
    for t in json.load(open(os.path.join(R, 'data/speaking.json'), encoding='utf-8'))['tasks']: L['sp-' + t['id']] = [x['en'] for x in t['phrases']]
    return {k: list(dict.fromkeys(t for t in map(bare, v) if t)) for k, v in L.items()}
def frames(b):
    "Only the sound: without the tag in front and without the first frame that describes the file"
    i = 10 + (b[6] << 21 | b[7] << 14 | b[8] << 7 | b[9]) if b[:3] == b'ID3' else 0; out = []
    while i + 4 <= len(b) and b[i] == 255 and b[i + 1] >> 5 == 7:
        assert b[i + 1] == 0xFB and b[i + 2] >> 4 == 6 and (b[i + 2] >> 2 & 3) == 0, 'another shape'
        n = 261 + (b[i + 2] >> 1 & 1); out.append(b[i:i + n]); i += n
    return out[1:] if b'Info' in out[0] or b'Xing' in out[0] else out
def loud(a, sr):
    f = sr // 50; e = np.sqrt((a[:len(a) // f * f].reshape(-1, f) ** 2).mean(1)); return np.sqrt((e[e > e.max() * .2] ** 2).mean())
def clip(t):
    t = spoken(t)
    p = os.path.join(CACHE, hashlib.md5((VOICE + t).encode()).hexdigest() + '.mp3')
    if not os.path.exists(p):
        a, sr = say(t); a = np.asarray(a, dtype=float); on = np.where(np.abs(a) > .01 * np.abs(a).max())[0]; a = a[max(0, on[0] - int(.03 * sr)):on[-1] + int(.12 * sr)]
        a *= min(.125 / loud(a, sr), .95 / np.abs(a).max()); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-ar', '44100', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '80k', p + '.part.mp3'], input=a.astype('<f4').tobytes(), check=True); os.replace(p + '.part.mp3', p)
    return open(p, 'rb').read()
def say(t, m=[]):
    if not m:
        from kokoro_onnx import Kokoro; m.append(Kokoro(os.path.join(A.model, 'kokoro-v1.0.onnx'), os.path.join(A.model, 'voices-v1.0.bin')))
    return m[0].create(t, voice=VOICE, speed=.95, lang='en-us')
if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('model'); ap.add_argument('--part'); ap.add_argument('--only'); A = ap.parse_args(); L = lists()
    if A.part:
        a, n = map(int, A.part.split('/')); T = list(dict.fromkeys(t for v in L.values() for t in v)); print(len(T), 'texts')
        for i, t in enumerate(T[a - 1::n]): clip(t); i % 200 or print(i, flush=True)
        sys.exit()
    X = json.load(open(INDEX, encoding='utf-8')) if A.only else {}
    for k, T in L.items():
        if A.only and k not in A.only.split(','): continue
        at = 0; I = {}; out = b''
        for t in T: F = frames(clip(t)); I[t] = [at, len(F)]; at += len(F); out += b''.join(F)
        f = f'{k}-{hashlib.md5(out).hexdigest()[:8]}.mp3'; X[k] = {'f': f, 't': I}; open(os.path.join(D, f), 'wb').write(out)      # a changed file gets another name: phones keep sounds for ever
    for f in os.listdir(D):
        if f not in {x['f'] for x in X.values()}: os.remove(os.path.join(D, f))
    json.dump(X, open(INDEX, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':')); print(len(L), 'lists', sum(len(x['t']) for x in X.values()), 'texts', round(sum(os.path.getsize(os.path.join(D, f)) for f in os.listdir(D)) / 1e6, 1), 'MB')
