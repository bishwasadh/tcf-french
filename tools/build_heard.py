"""Makes data/v2/heard.json: how about 25,000 French words sound, one sign for each sound. js/sounds-like.js compares what
the speech checker heard with what the learner wanted to say, so words that sound the same (ces / c'est, vert / verre) count as the same.
Needs: pip install piper-tts wordfreq. Words: the app's own words, then the most frequent French words (wordfreq, CC BY-SA 4.0). Sounds: espeak-ng."""
import json, re, os, sys, unicodedata
sys.path.insert(0, os.path.dirname(__file__))
import phon
from wordfreq import top_n_list
R = os.path.join(os.path.dirname(__file__), '..', 'data', 'v2') + os.sep
# IPA -> one sign. e/ɛ, o/ɔ, a/ɑ and the vowels of "peu, peur, le" are one class each: learners and dictionaries mix them freely.
S = {'ɑ̃': 'A', 'ɔ̃': 'O', 'ɛ̃': 'I', 'œ̃': 'I', 'a': 'a', 'ɑ': 'a', 'e': 'e', 'ɛ': 'e', 'i': 'i', 'o': 'o', 'ɔ': 'o', 'u': 'u', 'y': 'y', 'ø': 'x', 'œ': 'x', 'ə': 'x',
     'ʃ': 'c', 'ʒ': 'j', 'ɲ': 'N', 'ŋ': 'G', 'ɡ': 'g', 'g': 'g', 'ʁ': 'r', 'r': 'r', 'j': 'Y', 'w': 'w', 'ɥ': 'w', 'x': 'k', 'ð': 'd', 'h': '', **{c: c for c in 'pbtdkfvszmnl'}}
def signs(word):
    w = phon.RIGHT.get(word) or phon.raw(word); w = re.sub('[ˈˌː ʲ-]', '', w); out = ''; i = 0
    while i < len(w):
        c = w[i] + ('\u0303' if w[i + 1:i + 2] == '\u0303' else ''); i += len(c)
        if c not in S: return None
        out += S[c]
    return out
if __name__ == '__main__':
    words = set(json.load(open(R + 'phon.json'))['w'])
    for w in top_n_list('fr', 30000): words.add(w)
    ok = re.compile(r"[a-zàâäçéèêëîïôöùûüÿœæ]+"); D = {}
    for w in sorted(words):
        w = unicodedata.normalize('NFC', w.lower())
        if len(w) > 1 and ok.fullmatch(w):
            s = signs(w)
            if s: D[w] = s
    D |= {'plus': 'ply', 'tous': 'tu', 'os': 'os', 'y': 'i', 'à': 'a', 'a': 'a', 'ô': 'o', 'eu': 'y', 'eue': 'y', 'eus': 'y', 'eut': 'y', 'batteries': 'batri', 'porc': 'por', 'porcs': 'por'}
    json.dump({'about': 'Made by tools/build_heard.py. Sounds from espeak-ng; word list partly from wordfreq (CC BY-SA 4.0).', 'w': ' '.join(f'{k} {v}' for k, v in sorted(D.items()))}, open(R + 'heard.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    print(len(D), os.path.getsize(R + 'heard.json'))
