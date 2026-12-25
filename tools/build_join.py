"""Builds data/v2/join.json ("Better sentences") from tools/join-src.txt. Run: python3 tools/build_join.py"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import phon_join, phon_rules
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); P, bad, pics = [], [], {}; it = None
lessons = {l['id'] for l in json.load(open(os.path.join(R, 'data', 'v2', 'grammar.json'), encoding='utf-8'))['lessons']}
split = lambda t, by: [x.strip() for x in t.split(by) if x.strip()]
glue = lambda p: re.sub(r"(['’]) ", r'\1', ' '.join(p))      # avant d' + écouter
plain = lambda t: t.replace('*', '')
for n, ln in enumerate(open(os.path.join(R, 'tools', 'join-src.txt'), encoding='utf-8'), 1):
    ln = ln.strip()
    if ln.startswith('== '): i, t = split(ln[3:], '|'); P.append({'id': i, 'title': t, 'items': []}); pics[i] = []; continue
    if not ln or ln[0] == '#': continue
    if ln[0] == '@':
        p = [x.strip() for x in ln[1:].split('|')]
        if len(p) != 5: bad.append(f'line {n}: id | picture | grammar lesson | title | French title'); continue
        it = {'id': p[0], 'title': p[3], 'fr': p[4], 'q': []}; pics[P[-1]['id']].append(p[1]); P[-1]['items'].append(it)
        if p[2]: it['g'] = p[2]
        if p[2] and p[2] not in lessons: bad.append(f'line {n}: no grammar lesson {p[2]}')
        continue
    m = re.match(r'(two|one|en|why|ne): (.+)$', ln)
    if m: it[m[1]] = split(m[2], ' | ') if m[1] == 'two' else m[2]; continue
    m = re.match(r'- (.+?) => (.+?) = (.+)$', ln)
    if not m: bad.append(f'line {n}: not understood: {ln[:70]}'); continue
    two, one, rest = split(m[1], ' | '), m[2], m[3]; k = len(it['q']); same = P[-1]['id'] == 'same'
    en = re.split(r' (?:#|!|\|\|) ', rest)[0]; q = {'two': two, 'en': en}
    if k == 2:
        q['t'] = 'order'; q['p'] = split(plain(one), '/'); q['one'] = glue(split(one, '/'))
        if not 3 <= len(q['p']) <= 6: bad.append(f'line {n}: three to six pieces')
    else:
        q['one'] = one
        if '/' in one: bad.append(f'line {n}: pieces only in the third line')
        if same or k < 2:
            q['t'] = 'same' if same else 'gap'; q['no'] = split(rest.split(' # ')[1], '|') if ' # ' in rest else []
            if len(q['no']) != 2 or len({*q['no'], plain(one)}) != 3: bad.append(f'line {n}: two others after #')
            if not same and one.count('*') != 2: bad.append(f'line {n}: one linking word between stars')
        elif k == 3:
            q['t'] = 'pick'; q['no'] = [rest.split(' ! ')[1]] if ' ! ' in rest else []
            if len(q['no']) != 1 or q['no'][0] == plain(one): bad.append(f'line {n}: the wrong one after !')
        else:
            q['t'] = 'write'; a = rest.split(' || ')[1:]
            if a: q['also'] = a
    if len(two) != (1 if same else 2): bad.append(f'line {n}: {len(two)} sentences on the left')
    for t in [*two, plain(q['one']), en, *(q['no'] if q['t'] in ('same', 'pick') else []), *q.get('also', [])]:
        if not re.search(r'[.?!]$', t) or re.search(r'  | ,|\*', t): bad.append(f'line {n}: {t}')
    it['q'].append(q)
I = [x for p in P for x in p['items']]
for x in I:
    for k in ('two', 'one', 'en', 'why'):
        if not x.get(k): bad.append(f'{x["id"]}: no {k}')
    if len(x['q']) != 5: bad.append(f'{x["id"]}: five lines, not {len(x["q"])}')
    if len(x.get('why', '')) > 280: bad.append(f'{x["id"]}: why is too long ({len(x["why"])})')
if [x['id'] for x in I] != [f'jn{k:02}' for k in range(1, 21)] + [f'sy{k:02}' for k in range(1, 11)]: bad.append('ids: jn01 to jn20, then sy01 to sy10')
src = open(os.path.join(R, 'js', 'art.js'), encoding='utf-8').read()
for k, name in (('join', 'JOIN'), ('same', 'SAME')):
    if f"{name} = '{' '.join(pics[k])}'" not in src: bad.append(f"js/art.js: {name} = '{' '.join(pics[k])}'")
say = [plain(x['one']) for x in I] + [plain(q['one']) for x in I for q in x['q']]
if len(set(say)) != len(say): bad.append('twice: ' + ', '.join(sorted({t for t in say if say.count(t) > 1})))
if bad: print('PROBLEMS:\n' + '\n'.join(bad)); sys.exit(1)
json.dump({'parts': P}, open(os.path.join(R, 'data', 'v2', 'join.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
head = [plain(x['one']) for x in I]; new, missing = phon_join.add(head)
if missing: phon_rules.fill(missing); new, missing = phon_join.add(head)
print(f'PASS join.json: {len(I)} lessons, {len(say)} sentences, {new} new sound lines')
