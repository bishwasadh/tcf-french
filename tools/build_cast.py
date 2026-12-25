"""js/cast.js: in which listening questions the first person is the man. The picture above the recording (js/onair.js) then shows the right people.
The voices themselves are chosen in tools/voices/exam_cast.py; run this again after a change there. --check only compares."""
import collections, glob, json, os, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(R, 'tools/voices'))
from exam_cast import cast
M = collections.defaultdict(list)
for f in sorted(glob.glob(os.path.join(R, 'data/listening-*.json'))):
    for x in json.load(open(f, encoding='utf-8'))['items'] if isinstance(json.load(open(f, encoding='utf-8')), dict) else json.load(open(f, encoding='utf-8')):
        a, n = x['id'].split('-')
        if cast(x)[0] == 'm': M[a].append(str(int(n)))
out = ("// Made by tools/build_cast.py. In these listening questions the first person you hear is the man, in all others the woman.\n"
       "const M = {\n" + ''.join(f"  {a}: '{' '.join(L)}',\n" for a, L in sorted(M.items())) + "};\n"
       "export const manFirst = id => { const [a, n] = id.split('-'); return !!M[a]?.split(' ').includes(String(+n)); };\n")
p = os.path.join(R, 'js/cast.js')
if '--check' in sys.argv: sys.exit(0 if open(p, encoding='utf-8').read() == out else 'js/cast.js is out of date: python3 tools/build_cast.py')
open(p, 'w', encoding='utf-8').write(out); print(sum(map(len, M.values())), 'start with the man')
