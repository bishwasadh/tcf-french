"""The voices of the detective game (data/v2/cases.json).
  python tools/voices/case_clips.py lines            adds its lines to exam-lines.json and writes exam-only.txt (for a recording round on the branch exam-voices)
  python tools/voices/case_clips.py pack FOLDER      FOLDER = data/voice/exam of the branch with the result, beside its exam-voices.json: copies the clips here, a little deeper or higher for some people
Every line of a person has the voice of this person; what the learner says and the title have both voices."""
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
