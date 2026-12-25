"""Writes data/files.json: a fingerprint (12 signs of SHA-256) of every file that the app keeps on the device.
sw.js compares it with the list of the version before and loads only the files that have changed. Run it as the last step before a release,
after CACHE in sw.js has the new number: python3 tools/stamp.py. tools/check.py says when it was forgotten. After a merge conflict in the list just run it again."""
import hashlib, json, os, re
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
read = lambda p: open(os.path.join(R, p), encoding='utf-8').read()
def files():
    sw = read('sw.js'); core = re.findall(r"'([^']+)'", sw[sw.index('const CORE = ['):].split('];')[0]); m = json.loads(read('data/manifest.json'))
    F = [f for f in core if f != './'] + [m['words'], m['placement'], m['speaking'], m['writing'], *m['listening'], *m['reading'], *m['mocks'], *m.get('v2', {}).values(), *m.get('later', {}).values()]
    return sorted({f for f in F if os.path.exists(os.path.join(R, f))})
def make():
    v = re.search(r"CACHE = 'tcf-french-v([^']+)'", read('sw.js'))[1]
    f = {p: hashlib.sha256(open(os.path.join(R, p), 'rb').read()).hexdigest()[:12] for p in files()}
    return json.dumps({'v': v, 'f': f}, indent=0) + '\n'
if __name__ == '__main__':
    t = make(); open(os.path.join(R, 'data/files.json'), 'w', encoding='utf-8').write(t); print('data/files.json:', t.count('": "') - 1, 'files, version', json.loads(t)['v'])
