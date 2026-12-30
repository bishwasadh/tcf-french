"""The voices of the detective game (data/v2/cases.json).
  python tools/voices/case_clips.py lines            adds its lines to exam-lines.json and writes exam-only.txt (for a recording round on the branch exam-voices)
  python tools/voices/case_clips.py pack WORK        WORK = the unzipped results of that round (<key>.wav, exam-report-*.json): makes data/voice/case/*.mp3, a little deeper or higher for some people, and the "voice" part of case-media.json
  python tools/voices/case_clips.py lips MODEL       the "mouths" part of case-media.json (MODEL and what it needs: see tools/mouths/mouths.py)
Every line of a person has the voice of this person; what the learner says and the title have both voices. A clip that is there already stays."""
import json, os, sys, hashlib, subprocess, re
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(os.path.dirname(H)); D = json.load(open(R + '/data/v2/cases.json', encoding='utf-8')); P = D['people']
key = lambda v, t: hashlib.md5((v + '|' + t).encode()).hexdigest()[:12]
def lines():      # (voice, tone, text)
    L = {}
    def add(v, t, tone=1): L[f'{v}{"" if tone == 1 else tone}|{t}'] = (v, tone, t)
    def by(who, t): add(P[who]['v'], t, P[who].get('tone', 1))
    for c in D['cases']:
        for v in 'wm': add(v, c['fr'])
        for s in c['steps']:
            if s['t'] in ('talk', 'ask', 'catch'): [by(s['who'], l[0]) for l in s['lines']]
            if s['t'] == 'duo': [by(w, l[0]) for w, l in zip(s['who'], s['lines'])]
            if s['t'] == 'note': [add(s['v'], l[0]) for l in s['lines']]
            if s['t'] == 'chase': [add(s['v'], l[0]) for l in [s['say'], *s['turns']]]
            if s['t'] == 'board': [add(v, s['clue'][0]) for v in 'wm']
            if s['t'] == 'ask': [add(v, o[0]) for v in 'wm' for o in s['o']]
            if s['t'] == 'tiles': [add(v, s['fr']) for v in 'wm']
            if s.get('last'): by(s.get('hero') or s['shade'], s['last'][0])
    return L
if __name__ == '__main__':
    L = lines()
    if sys.argv[1] == 'lines':
        f = H + '/exam-lines.json'; J = json.load(open(f, encoding='utf-8')); K = sorted({key(v, t) for v, _, t in L.values()}); J.update({key(v, t): [v, t] for v, _, t in L.values()})
        json.dump(J, open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=0); open(H + '/exam-only.txt', 'w').write('\n'.join(K) + '\n'); print(len(K), 'lines')
    MF = R + '/data/v2/case-media.json'; M = json.load(open(MF, encoding='utf-8')); O = R + '/data/voice/case/'; V = M.setdefault('voice', {'dir': 'data/voice/case/', 'files': {}})
    save = lambda: json.dump(M, open(MF, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    if sys.argv[1] == 'pack':
        import glob, numpy as np, soundfile as sf, imageio_ffmpeg; sys.path.insert(0, H); from finish import finish
        FF = imageio_ffmpeg.get_ffmpeg_exe(); os.makedirs(O, exist_ok=True); W = sys.argv[2]; rep = {}; [rep.update(json.load(open(f, encoding='utf-8'))) for f in glob.glob(W + '/exam-report-*.json')]
        level = {t: c['lvl'] for c in reversed(D['cases']) for t in re.findall(r'"([^"]+)"', json.dumps(c, ensure_ascii=False))}; bad = []
        for k, (v, tone, t) in L.items():
            if k in V['files'] and os.path.exists(O + V['files'][k]): continue
            r = rep.get(key(v, t)); 
            if not r or not (r['ok'] or r['s'] >= .97 and r['lost'] <= 2 and r['gap'] <= 1): bad.append((k, r)); continue
            a, sr = sf.read(f'{W}/{key(v, t)}.wav'); slow = max(.72, min(1, {'A1': 14.5, 'A1+': 15, 'A2': 15.5}[level.get(t, 'A1')] / r['rate'])) if len(t) >= 12 else 1; fl = []
            if tone != 1: fl += [f'asetrate={round(sr * tone)}', f'aresample={sr}']; slow /= tone
            if abs(slow - 1) > .02: fl.append(f'atempo={slow:.4f}')
            if fl: a = np.frombuffer(subprocess.run([FF, '-loglevel', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-af', ','.join(fl), '-f', 'f32le', '-ar', str(sr), '-'], input=a.astype(np.float32).tobytes(), capture_output=True, check=True).stdout, np.float32).astype(np.float64)
            b = finish(a, sr, v, FF); n = hashlib.md5(b).hexdigest()[:10] + '.mp3'; open(O + n, 'wb').write(b); V['files'][k] = n
        save(); print(len(V['files']), 'of', len(L), 'clips'); [print('MISSING', *b) for b in bad]
    if sys.argv[1] == 'lips':      # the same measuring as for all the other clips
        src = open(R + '/tools/mouths/mouths.py', encoding='utf-8').read().split("voices=json.load(")[0]; sys.argv = ['x', sys.argv[2]]; G = {'__file__': R + '/tools/mouths/mouths.py', '__name__': 'mouths'}; exec(src, G)
        E = G['EspeakBackend']('fr-fr', preserve_punctuation=False, with_stress=False); old = M.get('mouths', {}); M['mouths'] = {}
        for k, n in V['files'].items():
            m = old.get(n) or G['mouth'](O + n, E.phonemize([k.split('|', 1)[1]], strip=True)[0])
            if m: M['mouths'][n] = m
        save(); print(len(M['mouths']), 'of', len(set(V['files'].values())), 'clips have lips')
