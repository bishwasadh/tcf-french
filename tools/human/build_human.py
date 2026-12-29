"""Real people's recordings for the charts: 26 letter names (woman, man) and example words (woman).
Usage: python3 tools/human/build_human.py <gcompris-voices folder> <klettres folder>
Sources: github.com/gcompris/gcompris-voices and github.com/KDE/klettres. Licences: data/voice/human/README.txt.
Each clip: silence cut, very short ones stretched (never more than 1.7 times, same pitch), same loudness, soft edges.
Writes data/voice/human/{w,m}/*.mp3 and data/v2/human.json. A changed clip needs a new file name (phones keep old ones)."""
import json, os, subprocess, sys
import numpy as np
SR = 44100; ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = ROOT + '/data/voice/human/'
SAY = ['a', 'bé', 'cé', 'dé', 'e', 'effe', 'gé', 'ache', 'i', 'ji', 'ka', 'elle', 'emme', 'enne', 'o', 'pé', 'ku', 'erre', 'esse', 'té', 'u', 'vé', 'double vé', 'ixe', 'i grec', 'zède']   # as in zero.json
WORDS = {'un arbre': 'tree', 'une balle': 'ball', 'une cerise': 'cherry', 'un café': 'coffee', 'un drapeau': 'flag', 'un melon': 'melon', 'une fleur': 'flower', 'une girafe': 'giraffe',
  'un garçon': 'boy', 'un hôpital': 'hospital', 'une île': 'island', 'un jardin': 'garden', 'un kangourou': 'kangaroo', 'une lune': 'moon', 'une maison': 'house', 'un nuage': 'cloud', 'une moto': 'motorcycle',
  'une pomme': 'apple', 'quatre': '../alphabet/U0034', 'rouge': 'red', 'le soleil': 'sun', 'une table': 'table', 'un mur': 'wall', 'un vélo': 'bike', 'un kiwi': 'kiwi', 'un taxi': 'taxi', 'un stylo': 'pen', 'un zèbre': 'zebra',
  'un chat': 'cat', 'une école': 'school', 'une mère': 'mother', 'une fenêtre': 'window', 'un genou': 'knee', 'un lit': 'bed', 'un piano': 'piano', 'une plume': 'feather', 'une souris': 'mouse', 'un gâteau': 'cake',
  'une étoile': 'star', 'un feu': 'fire', 'un enfant': 'child', 'un bouton': 'button', 'un lapin': 'rabbit', 'un': '../alphabet/U0031', 'la tête': 'head', 'les yeux': 'eyes', 'des lunettes': 'glasses',
  'une patte': 'paw', 'une tortue': 'turtle', 'une sœur': 'sister', 'une porte': 'door', 'un chien': 'dog', 'un timbre': 'stamp', 'une main': 'hand', 'les dents': 'teeth', 'une baleine': 'whale'}
def run(*a, data=None): return subprocess.run(['ffmpeg', '-v', 'error', '-y', *a], input=data, capture_output=True, check=True).stdout
def load(f): return np.frombuffer(run('-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'), np.float32)
def level(x, n=441): return 20 * np.log10(np.array([np.sqrt((x[i:i + n] ** 2).mean() + 1e-12) for i in range(0, max(1, len(x) - n), n)]))
def clean(f, least):
    x = load(f); db = level(x); on = np.where(db > db.max() - 34)[0]
    x = x[max(0, on[0] - 2) * 441:min(len(x), (on[-1] + 5) * 441)].copy(); d = len(x) / SR
    if d < least:
        k = max(d / least, 1 / 1.7)
        x = np.frombuffer(run('-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'rubberband=tempo={k:.3f}:formant=preserved:transients=crisp', '-f', 'f32le', '-', data=x.tobytes()), np.float32).copy()
    a, b = int(.004 * SR), int(.03 * SR); x[:a] *= np.linspace(0, 1, a); x[-b:] *= np.linspace(1, 0, b) ** 2
    db = level(x); g = 10 ** ((-17 - 10 * np.log10(np.mean(10 ** (db[db > db.max() - 20] / 10)))) / 20); x *= g
    top = np.abs(x).max(); x *= min(1, .89 / top)
    return np.concatenate([np.zeros(int(.05 * SR), np.float32), x, np.zeros(int(.14 * SR), np.float32)])
def write(x, f): run('-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '96k', f, data=x.astype(np.float32).tobytes())
# Parts of a letter's name for the daily drill (js/tricky.js), cut out of the finished clips: seconds from, to.
PIECES = {'+zh': ('g', {'w': (.09, .42), 'm': (.11, .25)}), '+ay': ('g', {'w': (.48, .80), 'm': (.28, .43)}), '+sh': ('h', {'w': (.33, .68), 'm': (.19, .41)})}
# Vowels said alone, for the vowel chart, and her long “sh” for the drill: the open end of one of the woman's words (seconds from, to, in the original file); é also from the man's P.
# Cut points were chosen with a recogniser that writes down single sounds (Cnam-LMSSC/wav2vec2-french-phonemizer): each piece is nearest to its own vowel.
VOWELS = {'+sh': ('cabbage', .20, .58), '+é': ('coffee', .63, .83), '+è': ('milk', .27, .47), '+ou': ('hole', .495, .62), '+eu': ('tail', .505, .66), '+oi': ('goose', .205, .52), '+an': ('glove', .39, .70), '+on': ('bridge', .555, .74), '+in': ('rabbit', .50, .70), '+ò': ('rope', .53, .72)}
VOWEL_FILE = {'+sh': 'v-sh', '+é': 'v-e1', '+è': 'v-e2', '+ou': 'v-ou', '+eu': 'v-eu', '+oi': 'v-oi', '+an': 'v-an', '+on': 'v-on', '+in': 'v-in', '+ò': 'v-o2'}
def piece(x, a, b, least=.34):
    x = x[int(a * SR):int(b * SR)].copy(); k = max((b - a) / least, 1 / 1.7)
    if k < 1: x = np.frombuffer(run('-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'rubberband=tempo={k:.3f}:formant=preserved', '-f', 'f32le', '-', data=x.tobytes()), np.float32).copy()
    n = int(.025 * SR); x[:n] *= np.linspace(0, 1, n); x[-2 * n:] *= np.linspace(1, 0, 2 * n)
    x *= 10 ** (-19 / 20) / np.sqrt((x ** 2).mean()); x *= min(1, .89 / np.abs(x).max())
    return np.concatenate([np.zeros(int(.05 * SR), np.float32), x, np.zeros(int(.1 * SR), np.float32)])
def main(gc, kl):
    res = {'credit': 'Letter names and example words, woman: Zohra Coudoin, for GCompris (GNU GPL 3). Letter names, man: Ludovic Grossard, for KLettres by KDE (GNU GPL 2 or later). Real people. Silence was cut, very short clips were made a little longer, and the loudness was evened out.'}
    for k in 'wm': os.makedirs(OUT + k, exist_ok=True)
    for who in 'wm':
        files = {}
        for i, s in enumerate(SAY):
            src = f'{gc}/fr/alphabet/U{0x61 + i:04X}.ogg' if who == 'w' else f'{kl}/sounds/fr/alpha/a-{i}.ogg'
            files[s] = f'{chr(97 + i)}.mp3'; write(clean(src, .45), OUT + who + '/' + files[s])
        for name, (src, cut) in PIECES.items():
            files[name] = f'p-{name[1:]}.mp3'; write(piece(load(OUT + who + '/' + src + '.mp3'), *cut[who]), OUT + who + '/' + files[name])
        if who == 'm': files['+é'] = 'v-e1.mp3'; write(piece(load(OUT + 'm/p.mp3'), .23, .37), OUT + 'm/v-e1.mp3')
        if who == 'w':
            for name, (en, a, b) in VOWELS.items(): files[name] = VOWEL_FILE[name] + '.mp3'; write(piece(load(f'{gc}/fr/words/{en}.ogg'), a, b), OUT + 'w/' + files[name])
            for n, (fr, en) in enumerate(WORDS.items()):
                files[fr] = f'w{n:02d}.mp3'; write(clean(f'{gc}/fr/words/{en}.ogg', .4), OUT + 'w/' + files[fr])
        res[who] = {'dir': f'data/voice/human/{who}/', 'files': files}
    json.dump(res, open(ROOT + '/data/v2/human.json', 'w'), ensure_ascii=False, separators=(',', ':'))
if __name__ == '__main__': main(*sys.argv[1:3])
