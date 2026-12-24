"""Makes data/audio/*.mp3 + data/v2/clips.json: backup voice for devices that have NO French voice at all.
Voice: Piper fr_FR-siwis-medium (France; CC BY 4.0, SIWIS database). The app uses the device's Canadian voice first.
Run: python3 -W ignore tools/build_clips.py /path/fr_FR-siwis-medium.onnx   (needs piper-tts and ffmpeg)"""
import hashlib, io, json, os, re, subprocess, sys, wave
from piper import PiperVoice, SynthesisConfig
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
J = lambda f: json.load(open(os.path.join(R, f), encoding='utf-8'))
clean = lambda t: re.sub(r'\s*/\s*', ', ', re.sub(r'\(.*?\)', '', t.split('—')[0]).replace('…', '')).strip()   # same as sayText() in js/tap.js
T = [i.get('say') or clean(i['fr']) for l in J('data/v2/zero.json')['lessons'] for i in l['items']] + [x['fr'] for s in J('data/v2/scenes.json')['scenes'] for x in s['lines']] \
  + [y for b in J('data/v2/blocks.json')['blocks'] for f in b['f'] for p in b['p'] for y in (f[0].replace('{}', p[0]), p[0])] \
  + [x['fr'] for x in J('data/v2/quebec.json')['words']] \
  + [re.sub(r'^le/la\s', '', clean(x['fr'])) for x in J('data/words.json')['words']]
v = PiperVoice.load(sys.argv[1]); os.makedirs(os.path.join(R, 'data/audio'), exist_ok=True); m = {}
for t in dict.fromkeys(T):
    n = hashlib.md5(t.encode()).hexdigest()[:10] + '.mp3'; m[t] = n; p = os.path.join(R, 'data/audio', n)
    if os.path.exists(p): continue
    b = io.BytesIO()
    with wave.open(b, 'wb') as w: v.synthesize_wav(t if t[-1] in '.!?' else t + '.', w, syn_config=SynthesisConfig(length_scale=1.15))
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', 'pipe:0', '-ac', '1', '-b:a', '32k', p], input=b.getvalue(), check=True)
# Single sounds and letter names: long and clear, from exact phonemes. A phone reads a lone "é" as "e accent aigu", so these are used on every device.
V = {'a': 'a', 'é': 'e', 'i': 'i', 'o': 'o', 'ou': 'u', 'an': 'ɑ̃', 'on': 'ɔ̃', 'hein': 'ɛ̃', 'e': 'ø', 'u': 'y', 'bé': 'be', 'cé': 'se', 'dé': 'de', 'effe': 'ɛf', 'gé': 'ʒe', 'ache': 'aʃ', 'ji': 'ʒi', 'ka': 'ka', 'elle': 'ɛl', 'emme': 'ɛm', 'enne': 'ɛn',
     'pé': 'pe', 'ku': 'ky', 'erre': 'ɛʁ', 'esse': 'ɛs', 'té': 'te', 'vé': 've', 'double vé': 'dublə ve', 'ixe': 'iks', 'i grec': 'i ɡʁɛk', 'zède': 'zɛd'}
for t in dict.fromkeys(i['say'] for l in J('data/v2/zero.json')['lessons'] if l['kind'] == 'letter' for i in l['items']):
    q = V[t]; q = 'ˈ' + q + ('ː' if q[-1] in 'aeiouyø\u0303' else '') + '.'; key = '~' + t
    n = 's' + hashlib.md5((t + q).encode()).hexdigest()[:9] + '.mp3'; m[key] = n; p = os.path.join(R, 'data/audio', n)
    if os.path.exists(p): continue
    a = v.phoneme_ids_to_audio(v.phonemes_to_ids(list(q)), SynthesisConfig(length_scale=2.1 if len(V[t]) < 4 else 1.7, noise_scale=.3, noise_w_scale=.3)); a = a[0] if isinstance(a, tuple) else a
    b = io.BytesIO()
    with wave.open(b, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(v.config.sample_rate); w.writeframes((a.ravel() / max(1e-6, abs(a).max()) * 26000).astype('<i2').tobytes())
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', 'pipe:0', '-ac', '1', '-b:a', '48k', p], input=b.getvalue(), check=True)
keep = set(m.values())
for f in os.listdir(os.path.join(R, 'data/audio')):
    if f not in keep: os.remove(os.path.join(R, 'data/audio', f))
json.dump({'files': m}, open(os.path.join(R, 'data/v2/clips.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(f'{len(m)} clips')
