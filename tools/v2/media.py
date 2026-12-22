"""Builds data/v2/lingualibre.json (real recordings, links to Wikimedia Commons) and data/v2/tatoeba.json
(real sentences) from recordings-src.txt and tatoeba-src.txt. Run: python3 tools/v2/media.py"""
import hashlib, json, os, sys, urllib.parse
H = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(H, '..', '..', 'data', 'v2')
dump = lambda o, f: json.dump(o, open(os.path.join(D, f), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
sp, audio, bad = [], {}, []
for ln in open(os.path.join(H, 'recordings-src.txt'), encoding='utf-8'):
    ln = ln.strip()
    if ln.startswith('@'): sp = ln[1:].split(','); continue
    if not ln or ln[0] == '#': continue
    for p in ln.split(';'):
        w, s, lic, hx = p.split(',')
        name = f'LL-Q150 (fra)-{sp[int(s)]}-{w}.wav'.replace(' ', '_')
        m = hashlib.md5(name.encode()).hexdigest()
        if m[:2] != hx: bad.append(f'{w}: path {m[:2]} does not match {hx}')
        q = urllib.parse.quote(name)
        audio[w] = {'url': f'https://upload.wikimedia.org/wikipedia/commons/{m[0]}/{m[:2]}/{q}', 'speaker': sp[int(s)],
                    'license': 'CC ' + (lic or 'BY-SA 4.0'), 'page': f'https://commons.wikimedia.org/wiki/File:{q}'}
sent = {}
for ln in open(os.path.join(H, 'tatoeba-src.txt'), encoding='utf-8'):
    if ln.strip():
        i, f, e, a, b = ln.strip().split('|'); sent['w-' + i] = {'fr': f, 'en': e, 'fr_id': int(a), 'en_id': int(b)}
if bad: print('\n'.join(bad)); sys.exit(1)
dump({'audio': audio}, 'lingualibre.json'); dump({'sentences': sent}, 'tatoeba.json')
print(f'PASS {len(audio)} recordings, {len(sent)} sentences')
