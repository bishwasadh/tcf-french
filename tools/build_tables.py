"""tools/tables-src.txt -> data/v2/tables.json: the tables on the Charts page (js/tables.js). Adds the sound lines that are missing to phon.json.
Run after build_zero.py: python3 tools/build_tables.py   (needs pip install piper-tts only when a word has no sound line yet)"""
import json, os, re, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); J = lambda f: json.load(open(os.path.join(R, f), encoding='utf-8'))
P, bad, T = [], [], None
ids = {l['id'] for l in J('data/v2/zero.json')['lessons']} | {l['id'] for l in J('data/v2/grammar.json')['lessons']}
for n, line in enumerate(open(os.path.join(R, 'tools/tables-src.txt'), encoding='utf-8'), 1):
    line = line.strip()
    if not line or n < 7: continue
    p = [x.strip() for x in line.lstrip('# ').split('|')]
    if line.startswith('## '): T = {'id': p[0], 'name': p[1], 'rows': [], **({'intro': p[2]} if len(p) > 2 else {})}; P[-1]['tables'].append(T)
    elif line[0] == '#':
        if len(p) != 4: bad.append(f'line {n}: a page needs 4 parts')
        P.append({'id': p[0], 'name': p[1], 'sub': p[2], 'learn': p[3].split(), 'tables': []}); bad += [f'line {n}: no lesson {x}' for x in P[-1]['learn'] if x not in ids]
    else:
        if len(p) not in (2, 3): bad.append(f'line {n}: French | English | tip'); continue
        k, fr = p[0].split(' ~ ') if ' ~ ' in p[0] else ('', p[0])
        if k and k not in fr: bad.append(f'line {n}: no {k} in {fr}')
        T['rows'].append({'fr': fr, 'en': p[1], **({'k': k} if k else {}), **({'tip': p[2]} if len(p) > 2 else {})})
for g in P:
    for t in g['tables']:
        L = [(r.get('k'), r['fr']) for r in t['rows']]
        if len(L) != len(set(L)): bad.append(f'{g["id"]}/{t["id"]}: a line stands twice')
if bad: sys.exit('PROBLEMS:\n' + '\n'.join(bad))
D = J('data/v2/phon.json'); new = []
for r in [r for g in P for t in g['tables'] for r in t['rows']]:
    miss = [w for w in re.findall(r"[\w-]+(?:['’](?=\s|$))?", re.sub(r"\b(?:j|n|d|l|qu|s|m|t|c)['’]", '', r['fr'].lower())) if w not in D['w'] and not w.isdigit()]
    if miss or r['fr'] not in D['t']:
        from phon import say
        for w in miss: D['w'][w] = list(say(w)); new.append(w)
        D['t'].setdefault(r['fr'], say(r['fr'])[1])
json.dump(D, open(os.path.join(R, 'data/v2/phon.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
json.dump({'pages': P}, open(os.path.join(R, 'data/v2/tables.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(f'PASS tables.json: {len(P)} pages, {sum(len(g["tables"]) for g in P)} tables, {sum(len(t["rows"]) for g in P for t in g["tables"])} lines; new sound lines for: {new}')
