"""tools/grammar-src.txt -> data/v2/grammar.json. Run: python3 tools/build_grammar.py, then build_phon.py (Nepali letters).
Stops with a list of problems if a lesson is incomplete. The format is explained at the top of grammar-src.txt."""
import json, os, re, sys, zlib
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
zero = {l['id'] for l in json.load(open(os.path.join(R, 'data/v2/zero.json'), encoding='utf-8'))['lessons']}
L, bad, part = [], [], None
for n, ln in enumerate(open(os.path.join(R, 'tools/grammar-src.txt'), encoding='utf-8'), 1):
    ln = ln.strip()
    if not ln or ln.startswith('# '): continue
    if '’' in ln: bad.append(f"line {n}: use ' and not ’")
    if ln[0] == '@':
        no, name, lvl = [x.strip() for x in ln[1:].split('|')]; part = (int(no), name, lvl); continue
    if ln.startswith('## '):
        p = [x.strip() for x in ln[3:].split('|')]
        L.append({'id': p[0], 'lvl': part[2], 'part': part[1], 'title': p[2], 'title_en': p[1], 'explain': '', 't': [], 'examples': [], 'check': []})
        if len(p) > 3:
            L[-1]['after'] = p[3]
            if p[3] not in zero: bad.append(f'line {n}: unknown lesson {p[3]}')
        continue
    k, v = ln.split(':', 1); v = v.strip(); x = L[-1]
    if k == 'why': x['explain'] = v
    elif k == 'ne': x['ne'] = v
    elif k in ('t', 'x', 'qc'):
        c = [y.strip() for y in v.split('|')]
        if len(c) != (3 if k == 'qc' else 2) or not all(c): bad.append(f'line {n}: {v}')
        if k == 'qc': x['qc'] = c
        else: x['t' if k == 't' else 'examples'].append(c + ([c[0].split(' : ')[1]] if k == 't' and ' : ' in c[0] else []))   # 'à + le : au bureau' says only 'au bureau'
    elif k == 'q':
        q, *ch = [y.strip() for y in v.split('~')]
        if len(ch) != 3 or len(set(ch)) != 3 or not all(ch): bad.append(f'line {n}: needs 3 different answers')
        s = zlib.crc32((x['id'] + q).encode()) % 3; mix = ch[s:] + ch[:s]
        x['check'].append({'q': q, 'ch': mix, 'a': mix.index(ch[0])})
    else: bad.append(f'line {n}: unknown "{k}"')
for x in L:
    if not x['explain'] or len(x['examples']) < 4 or len(x['check']) < 3: bad.append(f'{x["id"]}: needs why, 4 examples and 3 questions')
    if not any(4 <= len(re.findall(r"[\w'’-]+", e[0])) <= 8 for e in x['examples']): bad.append(f'{x["id"]}: no example short enough to put together')
for x in L:
    k = [e[0].lower().rstrip(' .!?') for e in x['examples']]; m = [e[1].lower().replace("it's", 'it is') for e in x['examples']]
    if len(set(k)) != len(k) or len(set(m)) != len(m): bad.append(f'{x["id"]}: two examples are the same')
if len({x['id'] for x in L}) != len(L): bad.append('the same id twice')
if bad: sys.exit('PROBLEMS:\n' + '\n'.join(bad))
json.dump({'lessons': L}, open(os.path.join(R, 'data/v2/grammar.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('PASS', len(L), 'lessons,', sum(len(x['examples']) + len(x['t']) for x in L), 'things to hear,', sum(len(x['check']) for x in L), 'questions')
