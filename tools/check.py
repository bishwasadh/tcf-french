"""Checks every content file listed in data/manifest.json. Run: python tools/check.py
Prints PASS or the list of problems. Run it after adding any new batch."""
import json, os, sys, collections
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
def load(p): return json.load(open(os.path.join(ROOT, p), encoding='utf-8'))
man = load('data/manifest.json')
problems, ids = [], collections.Counter()
LEVELS = {'A1', 'A2', 'B1', 'B2', 'C1', 'C2'}
TAGS = {'detail', 'number', 'vocab', 'gist', 'inference', 'speed'}
LAYOUT = ['A1']*4 + ['A2']*6 + ['B1']*9 + ['B2']*10 + ['C1']*6 + ['C2']*4

def item(it, skill, where):
    i = it.get('id', '?'); ids[i] += 1
    for k in ['id', 'lvl', 'tag', 'q', 'ch', 'a', 'ev', 'why']:
        if k not in it: problems.append(f'{where} {i}: missing {k}')
    if it.get('lvl') not in LEVELS: problems.append(f'{where} {i}: bad level {it.get("lvl")}')
    if it.get('tag') not in TAGS: problems.append(f'{where} {i}: bad tag {it.get("tag")}')
    if len(it.get('ch', [])) != 4 or len(it.get('why', [])) != 4: problems.append(f'{where} {i}: needs 4 choices and 4 whys')
    if not isinstance(it.get('a'), int) or not 0 <= it['a'] < 4: problems.append(f'{where} {i}: bad answer index')
    if len(set(it.get('ch', []))) != len(it.get('ch', [])): problems.append(f'{where} {i}: duplicate choices')
    if skill == 'listening':
        if it.get('acc') not in {'qc', 'fr', 'mix'}: problems.append(f'{where} {i}: bad acc')
        n = len(it.get('lines', []))
        if not n: problems.append(f'{where} {i}: no lines')
        if not it.get('ev') or any(not isinstance(e, int) or not 0 <= e < n for e in it['ev']): problems.append(f'{where} {i}: ev must be line numbers')
    else:
        if not isinstance(it.get('ev'), str) or it['ev'] not in it.get('text', ''): problems.append(f'{where} {i}: ev text not found in passage')

for f in man['listening']:
    for it in load(f)['items']: item(it, 'listening', f)
for f in man['reading']:
    for it in load(f)['items']: item(it, 'reading', f)
pl = load(man['placement'])
for it in pl['listening']: item(it, 'listening', 'placement')
for it in pl['reading']: item(it, 'reading', 'placement')
mock_ids = set()
for f in man['mocks']:
    m = load(f)
    if m.get('id') in mock_ids: problems.append(f'{f}: duplicate mock id {m.get("id")}')
    mock_ids.add(m.get('id'))
    for sec in ['listening', 'reading']:
        lv = [x.get('lvl') for x in m.get(sec, [])]
        if lv != LAYOUT: problems.append(f'{f} {sec}: must be 39 questions in level order 4 A1, 6 A2, 9 B1, 10 B2, 6 C1, 4 C2')
        for it in m.get(sec, []): item(it, sec, f)
    if len(m.get('writing', [])) != 3 or len(m.get('speaking', [])) != 3: problems.append(f'{f}: needs 3 writing and 3 speaking tasks')
for i, n in ids.items():
    if n > 1: problems.append(f'duplicate id {i}')
w = load(man['words']); wid = collections.Counter(x['id'] for x in w['words'])
problems += [f'duplicate word id {i}' for i, n in wid.items() if n > 1]
problems += [f'word {x["id"]}: missing field' for x in w['words'] if not all(x.get(k) for k in ['fr', 'en', 'pron', 'qc', 'ex', 'exEn', 'pack'])]

# The length of an answer must not give it away: always picking the longest (or 2nd, 3rd, shortest) must stay below NCLC 4, about 330 points.
PTS = {'A1': 3, 'A2': 9, 'B1': 15, 'B2': 21, 'C1': 26, 'C2': 33}
def by_length(items, pts):
    out = [0] * 4
    for it in items:
        n = [len(c) for c in it['ch']]; mine = n[it['a']]; first = sum(x > mine for x in n); same = n.count(mine)
        for k in range(first, first + same): out[k] += pts(it) / same
    return out
for f in man['mocks']:
    m = load(f)
    for sec in ['listening', 'reading']:
        s = by_length(m[sec], lambda it: PTS[it['lvl']])
        if max(s) > 300: problems.append(f'{f} {sec}: answers can be guessed by length: {[round(x) for x in s]}')
for sec in ['listening', 'reading']:
    its = [it for f in man[sec] for it in load(f)['items']]; s = by_length(its, lambda it: 100 / len(its))
    if max(s) > 33: problems.append(f'{sec} practice: answers can be guessed by length: {[round(x) for x in s]} %')

# The woman's and the man's clips: a listed clip without its file is silent in the app.
for who, x in load('data/v2/voices.json').items():
    if who in 'wm': problems += [f'voices.json: no file for {who} {k}' for k, n in x['files'].items() if not os.path.exists(os.path.join(ROOT, x['dir'], n))]

# The app opens from its saved copy: both version numbers must change together, and every file the page asks for must be saved.
import re
def text(p): return open(os.path.join(ROOT, p), encoding='utf-8').read()
sw, v = text('sw.js'), re.search(r"VERSION = '([^']+)'", text('js/app.js')).group(1)
import stamp
if stamp.make() != text('data/files.json'): problems.append('data/files.json is old: run python3 tools/stamp.py, the last step before a release')
if f"CACHE = 'tcf-french-v{v}'" not in sw: problems.append(f'sw.js: CACHE does not match VERSION {v} in js/app.js')
for f in sorted({f'js/{n}' for n in os.listdir(os.path.join(ROOT, 'js'))} | set(re.findall(r'(?:href|src)="([\w./-]+)"', text('index.html')))):
    if f"'{f}'" not in sw: problems.append(f'sw.js: {f} is missing from CORE')
    elif not os.path.exists(os.path.join(ROOT, f)): problems.append(f'index.html: {f} does not exist')

# "How to say it" lines: a line without a vowel means the engine read the word as English (see RIGHT in tools/phon.py).
ph = load('data/v2/phon.json')['w']; said = {**{k: v[0] for k, v in ph.items()}, **{r[0]: r[4] for r in load('data/v2/dict.json')['rows']}}
mute = [k for k, v in said.items() if not re.search('[aeiouüAEIOUÜ]', v)]
if mute != ['qu'] : problems.append(f'how to say it: no vowel in {mute}')
if ph['dos'][0] != 'DOH' or ph['fils'][0] != 'FEES': problems.append('how to say it: dos and fils are wrong, run tools/build_phon.py')

print('PASS' if not problems else 'PROBLEMS:\n' + '\n'.join(problems))
print(f'{sum(len(load(f)["items"]) for f in man["listening"])} listening, {sum(len(load(f)["items"]) for f in man["reading"])} reading practice, {len(man["mocks"])} mocks, {len(w["words"])} words')
# Version 2 content (data/v2/): missing files are fine, broken ones are not.
import subprocess
print('--- Version 2 files ---')
v2 = subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'check_v2.py')]).returncode
sys.exit(1 if problems or v2 else 0)
