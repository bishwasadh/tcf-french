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
# Single sounds and letter names ("~a", "~bé" ...) were made and checked one by one with tools/sounds/ (see README there). Keep them as they are.
m.update({k: n for k, n in J('data/v2/clips.json')['files'].items() if k[0] == '~'})
keep = set(m.values())
for f in os.listdir(os.path.join(R, 'data/audio')):
    if f not in keep: os.remove(os.path.join(R, 'data/audio', f))
json.dump({'files': m}, open(os.path.join(R, 'data/v2/clips.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(f'{len(m)} clips')
