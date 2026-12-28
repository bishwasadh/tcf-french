"""Lets speak() use the clips of the everyday lessons, exam word cards, listening steps and themes: adds them to data/v2/voices.json (woman and man).
The clips stay in data/voice/exam, where exam_clips.py packs them; voices.json points to them with ../exam/.
Short words (up to 13 letters) must also pass check.py, because the recogniser guesses the word it expects. Never replaces a clip.
Run after exam-voices.json changes: python3 tools/voices/lesson_voices.py   (needs torch transformers scipy piper-tts huggingface_hub ffmpeg)"""
import json, os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(os.path.dirname(H)); sys.path.insert(0, H)
from exam_cast import items, key
P = os.path.join(R, 'data/v2/voices.json'); V = json.load(open(P, encoding='utf-8')); X = json.load(open(os.path.join(R, 'data/v2/exam-voices.json'), encoding='utf-8'))
was = {(v, t): n for v in 'wm' for t, n in V[v]['files'].items() if n.startswith('../exam/') and n[8:] != X['clips'].get(key(v, t))}            # clips that were taken out or made again
for v, t in was: del V[v]['files'][t]
plain = lambda t: re.sub(r'\s+', ' ', re.sub(r'\s*[.!…]+\s*$', '', t.lower().replace('’', "'")).replace('…', '')).strip()      # as in js/speech.js: "Bonjour !" uses the clip of "bonjour", not a second one
have = {v: {plain(t) for t in V[v]['files'] if t[0] != '~'} for v in 'wm'}
new = [(v, t, X['clips'][key(v, t)]) for x in items() if re.fullmatch(r'(m\d\d|rd|sq|xw|th|la|tq|ab|cw|ce|op|lw|ch|tm|js|ao|vb|vl|xe|gn|lk|rp|qb|wb|gr)-[wm]', x['id']) for v, t in ((s.lower(), t) for s, t in x['lines']) if t not in V[v]['files'] and plain(t) not in have[v] and key(v, t) in X['clips']]
S = [n for n in new if len(n[1]) <= 13]; good = [n for n in new if len(n[1]) > 13]; bad = []
if S:
    import check
    T = check.app_words()[1].table; T.update({t: check.sounds(t) for _, t, _ in S if t not in T}); W = check.Words(T)
    for v, t, n in S:
        r = W.score(check.load(os.path.join(R, X['dir'], n)), 44100, t); (good if r['right'] and check.total(r) >= -6 else bad).append((v, t, n, r))
for v, t, n, *_ in good: V[v]['files'][t] = '../exam/' + n
for v, t in was:                                                                       # no good clip yet: the other person says it, so that no word loses its voice
    o = V['m' if v == 'w' else 'w']['files'].get(t)
    if t not in V[v]['files'] and o: V[v]['files'][t] = o if o.startswith('../') else ('../m/' if v == 'w' else '../w/') + o
    elif t not in V[v]['files']: print('no clip any more:', v, t)
json.dump(V, open(P, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(good), 'added,', len(bad), 'left out (device voice)'); [print(b[0], b[1], b[3]) for b in bad]
if os.environ.get('SHOW'): [print('ok', g[0], g[1], g[3]) for g in good if len(g) > 3]
