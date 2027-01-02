"""Pictures of the detective game (js/detective.js): the people of data/v2/live.json in the light of the night, with their eleven mouths and closed eyes, dark places, photos for the wall.
python3 tools/pictures/case.py    (needs pillow)    writes data/pic/case/ and the "pics" part of data/v2/case-media.json. A changed picture gets a new name."""
import hashlib, io, json, math, os
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); L = json.load(open(R + '/data/v2/live.json')); D = R + '/' + L['dir']; O = R + '/data/pic/case/'; os.makedirs(O, exist_ok=True)
SHAPES = 'PFSTJKAEIOU'; H = 1150; AMBER, BLUE, RED, SKY = (255, 200, 125), (105, 160, 255), (255, 70, 80), (80, 140, 255)
LIGHT = {'night': ((255, 228, 202), .95, [(AMBER, -8), (BLUE, 11)]), 'police': ((255, 232, 222), .9, [(RED, -13), (SKY, 14)])}
WHO = {'tremblay': 'tremblay', 'lea': 'lea-out', 'gilles': 'gilles', 'karim': 'karim', 'carole': 'carole', 'luc': 'luc', 'sophie': 'sophie-out', 'tom': 'tom', 'henri': 'henri-out', 'nadia': 'nadia', 'diane': 'diane-out', 'paul': 'paul-out'}
TALK = [(n, 'night') for n in ('tremblay', 'lea', 'gilles', 'karim', 'carole', 'luc', 'sophie', 'tom')] + [(n, 'police') for n in ('luc', 'sophie', 'tom')]
used = set()
def put(name, im, q=86):
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, alpha_quality=92, method=6); n = f'{name}-{hashlib.md5(b.getvalue()).hexdigest()[:8]}.webp'; open(O + n, 'wb').write(b.getvalue()); used.add(n); return n
part = lambda q, k: Image.open(D + q[k][0]).convert('RGBA')
def whole(q, extra=None):
    im = Image.new('RGBA', (960, 720)); [im.alpha_composite(part(q, k), tuple(map(int, q[k][1:3]))) for k in ('body', 'head')]; bb = im.getbbox()
    if extra: im.alpha_composite(*extra)
    im = im.crop(bb); return im, bb
tint = lambda im, c, s: ImageChops.multiply(ImageEnhance.Color(im.convert('RGB')).enhance(s), Image.new('RGB', im.size, c))
def rim(p, c, dx, w):
    a = p.getchannel('A'); e = ImageChops.subtract(a, ImageChops.offset(a, dx, 4)).filter(ImageFilter.GaussianBlur(w)); x = Image.new('RGBA', p.size, c + (0,)); x.putalpha(ImageChops.multiply(e, a)); return x
def lit(p, light):
    c, s, rims = LIGHT[light]; q = tint(p, c, s).convert('RGBA'); q.putalpha(p.getchannel('A')); [q.alpha_composite(rim(p, k, dx, 3)) for k, dx in rims]; return q
def person(n, light):
    q = L['people'][WHO[n]]; p, bb = whole(q); z = H / p.height; size = (round(p.width * z), H); base = lit(p.resize(size, Image.LANCZOS), light)
    def sheet(k, cells, cols):
        f, x, y, w, h = q[k]; im = part(q, k); X, Y = max(0, int((x - bb[0]) * z)), max(0, int((y - bb[1]) * z)); W, HH = min(int(w * z), size[0] - X), min(int(h * z), H - Y); out = Image.new('RGBA', (W * cols, HH * math.ceil(cells / cols)))
        for i in range(cells):
            cell = im.crop((i % cols * w, i // cols * h, i % cols * w + w, i // cols * h + h)); full = lit(whole(q, (cell, (int(x), int(y))))[0].resize(size, Image.LANCZOS), light); out.paste(full.crop((X, Y, X + W, Y + HH)), (i % cols * W, i // cols * HH))
        return [put(f'{n}-{light}-{k[0]}', out, 88), X, Y, W, HH]
    return {'img': put(f'{n}-{light}', base), 'w': size[0], 'h': H, 'mouth': sheet('mouth', 11, 4), 'eyes': sheet('eyes', 2, 2)}
def fill(f, w, h, cx=.5):
    im = Image.open(f).convert('RGB'); s = max(w / im.width, h / im.height); im = im.resize((math.ceil(im.width * s), math.ceil(im.height * s)), Image.LANCZOS); x, y = int((im.width - w) * cx), (im.height - h) // 2; return im.crop((x, y, x + w, y + h))
def dark(n, light=((255, 190, 95), (120, 170, 255))):
    p = whole(L['people'][WHO[n]])[0]; p = p.resize((round(p.width * H / p.height), H), Image.LANCZOS); q = Image.new('RGBA', p.size, (7, 10, 15, 255)); q.putalpha(p.getchannel('A')); [q.alpha_composite(rim(p, c, dx, 4)) for c, dx in zip(light, (-11, 10))]; return q
def standing(n):
    # the clothes are the clue (a dress is only a dress when the skirt can be seen), so the person is shown down to the hips
    p = whole(L['people'][WHO[n]])[0]; p = p.resize((round(p.width * 272 / p.height), 272), Image.LANCZOS); a = Image.new('RGBA', (320, 280), (212, 205, 189, 255)); a.alpha_composite(p, ((320 - p.width) // 2, 8)); return a.convert('RGB')
def mug(n, h=750):
    p = whole(L['people'][WHO[n]])[0]; p = p.resize((round(p.width * h / p.height), h), Image.LANCZOS); a = Image.new('RGBA', (280, 320), (212, 205, 189, 255)); bb = p.crop((0, 0, p.width, h * 165 // 750)).getbbox(); x = 140 - (bb[0] + bb[2]) // 2
    a.alpha_composite(p.crop((max(0, -x), 0, min(p.width, 280 - x), 300)), (max(0, x), 20)); return a.convert('RGB')
if __name__ == '__main__':
    B = lambda p: D + L['places'][p]['bg']; city = json.load(open(R + '/data/v2/city.json')); W = 900
    M = {'dir': 'data/pic/case/', 'who': {f'{n}.{l}': person(n, l) for n, l in TALK}, 'shade': {n: put(n + '-dark', dark(n)) for n in ('luc', 'sophie', 'tom')}, 'mug': {n: put(n + '-photo', mug(n), 84) for n in WHO}, 'wide': {n: put(n + '-wide', standing(n), 86) for n in ('tremblay', 'lea', 'diane', 'sophie', 'nadia', 'carole')},
         'bg': {'street': put('street', tint(fill(B('s02'), W, 1000, .45), (62, 80, 125), .7), 80), 'cafe': put('cafe', tint(fill(B('s06'), W, 1000, .5), (150, 112, 100), .9), 80), 'station': put('station', tint(fill(B('r20'), W, 1000, .3), (88, 104, 132), .6), 80), 'police': put('police', tint(fill(B('s02'), W, 1000, .8), (44, 52, 92), .7), 80),
                'on': put('city-on', tint(fill(D + city['on'], W, 1050, .62), (150, 165, 215), .95), 82), 'off': put('city-off', tint(fill(D + city['off'], W, 1050, .62), (110, 125, 185), .9), 82)}}
    F = R + '/data/v2/case-media.json'; J = json.load(open(F)) if os.path.exists(F) else {}; J['pics'] = M; json.dump(J, open(F, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    [os.remove(O + f) for f in os.listdir(O) if f not in used]; print(len(used), 'pictures,', sum(os.path.getsize(O + f) for f in used) // 1024, 'KB')
