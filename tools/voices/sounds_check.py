"""Looks for swallowed or wrong parts in the clips of data/voice/exam. Whisper guesses whole sentences and can miss them; heard() writes down single sounds.
  HF_HUB_DISABLE_XET=1 python3 -W ignore tools/voices/sounds_check.py [CACHE.json]      about 3 clips a second
Prints the clips where three or more sounds in a row are missing or different, or more than a quarter of all sounds. Read the list, then put the
names of the bad ones in exam-refuse.txt: the next pack leaves them out. Speech is not spelling: "je suis" said "chu" is fine."""
import json, os, re, sys, difflib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from check import R, sounds
from clearer import heard
SAME = [('tʃ', 'ʃ'), ('ts', 't'), ('dz', 'd'), ('ɔ̃', 'ɑ̃'), ('œ̃', 'ɛ̃'), ('ɔ', 'o'), ('ɛ̃', '1'), ('ɑ̃', '2'), ('ɛ', 'e'), ('ø', 'ə'), ('œ', 'ə'), ('ɑ', 'a'), ('ɲ', 'nj'), ('ŋ', 'n'), ('w', 'u'), ('ɥ', 'y'), ('j', 'i'), ('ə', '')]
def plain(s):
    for a, b in SAME: s = s.replace(a, b)
    return re.sub(r'(.)\1+', r'\1', s)
def look(t, h):
    "(longest wrong stretch, share of wrong sounds, what is wrong)"
    w, h = plain(sounds(re.sub("ujourd['’]hui", 'ujourdui', t))[0]), plain(h); best = 0; n = 0; what = []
    for tag, i, j, k, l in difflib.SequenceMatcher(None, w, h, autojunk=False).get_opcodes():
        if tag == 'equal': continue
        d = max(j - i, l - k); n += d
        if d >= 3: what.append(f'{w[i:j]}>{h[k:l]}')
        best = max(best, d)
    return best, round(n / max(1, len(w)), 2), what
def extra(t, h):
    "An extra sound before a short line, such as p-allumer: the voice was still saying the end of its example text."
    w, h = plain(sounds(t)[0]), plain(h); tag, i, j, k, l = difflib.SequenceMatcher(None, w, h, autojunk=False).get_opcodes()[0]
    return len(t) <= 25 and tag != 'equal' and l - k > j - i
if __name__ == '__main__':
    X = json.load(open(os.path.join(R, 'data/v2/exam-voices.json'), encoding='utf-8')); L = json.load(open(os.path.join(R, 'tools/voices/exam-lines.json'), encoding='utf-8'))
    C = sys.argv[1] if len(sys.argv) > 1 else '/tmp/heard.json'; H = json.load(open(C, encoding='utf-8')) if os.path.exists(C) else {}; out = []
    for k, f in X['clips'].items():
        if f not in H: H[f] = heard(os.path.join(R, X['dir'], f))
        b, s, what = look(L[k][1], H[f])
        if b >= 3 or s > .25 or extra(L[k][1], H[f]): out.append((b, s, f, *L[k], what))
    json.dump(H, open(C, 'w', encoding='utf-8'), ensure_ascii=False); print(len(out), 'of', len(X['clips']), 'to look at')
    for o in sorted(out, key=lambda o: (-o[0], -o[1])): print(*o)
