"""French text -> how to say it, for English readers and in Devanagari for Nepali readers.
Sounds come from espeak-ng (through piper-tts). Used by tools/build_phon.py."""
import re
from piper.phonemize_espeak import EspeakPhonemizer
_P = EspeakPhonemizer()
V = {'a': ('ah', 'आ', 'ा'), 'ɑ': ('ah', 'आ', 'ा'), 'e': ('ay', 'ए', 'े'), 'ɛ': ('eh', 'ए', 'े'), 'i': ('ee', 'इ', 'ि'), 'o': ('oh', 'ओ', 'ो'), 'ɔ': ('oh', 'ओ', 'ो'),
     'u': ('oo', 'उ', 'ु'), 'y': ('ü', 'यु', '्यु'), 'ø': ('uh', 'अ', ''), 'œ': ('uh', 'अ', ''), 'ə': ('uh', 'अ', ''),
     'ɑ̃': ('ahn', 'आँ', 'ाँ'), 'ɔ̃': ('ohn', 'ओँ', 'ोँ'), 'ɛ̃': ('an', 'एँ', 'ेँ'), 'œ̃': ('uhn', 'अँ', 'ँ')}
K = {'p': ('p', 'प'), 'b': ('b', 'ब'), 't': ('t', 'त'), 'd': ('d', 'द'), 'k': ('k', 'क'), 'g': ('g', 'ग'), 'ɡ': ('g', 'ग'), 'f': ('f', 'फ'), 'v': ('v', 'भ'), 's': ('s', 'स'),
     'z': ('z', 'ज़'), 'ʃ': ('sh', 'श'), 'ʒ': ('zh', 'झ़'), 'm': ('m', 'म'), 'n': ('n', 'न'), 'ɲ': ('ny', 'न्य'), 'ŋ': ('ng', 'ङ'), 'l': ('l', 'ल'), 'ʁ': ('r', 'र'), 'r': ('r', 'र'),
     'j': ('y', 'य'), 'w': ('w', 'व'), 'ɥ': ('w', 'व'), 'h': ('h', 'ह'), 'x': ('k', 'ख')}
def ipa(text):
    return ' '.join(''.join(s) for s in _P.phonemize('fr', text))
def units(word):
    word = word.replace('ː', '').replace('-', '').replace('ˌ', '').replace('ˈ', '')
    out, i = [], 0
    while i < len(word):
        c = word[i]
        if i + 1 < len(word) and word[i + 1] == '\u0303': c += '\u0303'; i += 1
        i += 1
        if c in V: out.append(('V', c))
        elif c in K: out.append(('K', c))
    return out
def english(word):
    u = units(word); n = len(u)
    if not u: return ''
    vs = [i for i, x in enumerate(u) if x[0] == 'V']
    if not vs: return ''.join(K[c][0] for _, c in u)
    cuts = []                                   # syllable starts: one consonant (or consonant + l/r/glide) goes with the next vowel
    for a, b in zip(vs, vs[1:]):
        gap = b - a - 1; s = b
        if gap >= 1: s = b - 1
        if gap >= 2 and u[b - 1][1] in 'lʁrjwɥ' and u[b - 2][1] not in 'lʁrjwɥmnɲ': s = b - 2
        if gap == 1: s = b - 1
        cuts.append(s)
    syl, st = [], 0
    for c in cuts + [n]: syl.append(u[st:c]); st = c
    r = [''.join((V if t == 'V' else K)[c][0] for t, c in s) for s in syl]
    r[-1] = r[-1].upper().replace('Ü', 'Ü')
    return '-'.join(r)
def nepali(word):
    u = units(word); s = ''
    for i, (t, c) in enumerate(u):
        if t == 'K':
            nxt = u[i + 1] if i + 1 < len(u) else None
            s += K[c][1]
            if nxt is None or nxt[0] == 'K': s += '्' + ('\u200d' if c in 'ʁr' and nxt else '')
            elif c in 'ʁr' and nxt[1] == 'y': s += '्\u200dयु'; u[i + 1] = ('S', '')
        elif t == 'V': s += V[c][2] if i and u[i - 1][0] == 'K' else V[c][1]
    return s
def say(text, sep=' '):
    parts = [w for w in re.split(r'[\s?!.,;:…«»"]+', ipa(text)) if units(w)]
    return sep.join(filter(None, map(english, parts))), sep.join(filter(None, map(nepali, parts)))
