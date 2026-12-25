"""Builds data/v2/examfr.json ("The French of the exam") from tools/examfr-src.txt. Run: python3 tools/build_examfr.py"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import phon_join, phon_rules
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); L, bad = [], []
for n, ln in enumerate(open(os.path.join(R, 'tools', 'examfr-src.txt'), encoding='utf-8'), 1):
    ln = ln.strip()
    if ln.startswith('## '):
        i, title, fr, tip = ln[3:].split(' | '); L.append({'id': i, 'title': title, 'fr': fr, 'tip': tip, 'parts': []}); last = '?'; continue
    if not ln or ln[0] == '#': continue
    if ln[0] == '?':
        body, why = ln[2:].split(' >> '); p = [x.strip() for x in body.split(' | ')]; last = '?'
        if len(p) != 5 or len(set(p[2:])) != 3: bad.append(f'line {n}: a question, a text and three answers'); continue
        q = {'q': p[0], 'ch': p[2:], 'why': why, **({'note': p[1][1:]} if p[1][0] == '~' else {'fr': p[1]})}; L[-1]['parts'][-1]['ask'].append(q)      # ~ = the text is a remark in English, and the answers are in French
        if ('note' in q) != bool(re.search(r"[éèêç]|vous|Suivant|Valider", re.sub(r'"[^"]*"', '', ' '.join(p[2:])))): bad.append(f'line {n}: are the answers French or English?')
    else:
        p = [x.strip() for x in ln.split(' = ')]
        if len(p) != 3 or not all(p) or not re.search('[\u0900-\u097f]', p[2]): bad.append(f'line {n}: French = English = Nepali'); continue
        if last == '?': L[-1]['parts'].append({'rows': [], 'ask': []})
        L[-1]['parts'][-1]['rows'].append(p); last = '='
for x in L:
    if [(len(p['rows']), len(p['ask'])) for p in x['parts']] != [(10, 4), (10, 4)]: bad.append(f'{x["id"]}: twice ten lines and four questions, not {[(len(p["rows"]), len(p["ask"])) for p in x["parts"]]}')
    if any("'" not in s and s != s.strip() for s in (x['title'], x['fr'], x['tip'])): bad.append(x['id'])
if len({x['id'] for x in L}) != len(L): bad.append('an id is there twice')
if bad: print('PROBLEMS:\n' + '\n'.join(bad)); sys.exit(1)
json.dump({'lessons': L}, open(os.path.join(R, 'data', 'v2', 'examfr.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
say = [r[0] for x in L for p in x['parts'] for r in p['rows']]
new, missing = phon_join.add(say)
if missing: phon_rules.fill(missing); new, missing = phon_join.add(say)
ph = phon_join.load(); need = set()
for t in say:
    for w, _ in phon_join.words(t):
        w = w[:-1] if w[-1] in "'’" else w
        if len(w) < 3 or w in ph['w'] or (w + 'e') in ph['w']: continue
        if w in phon_join.DICT: ph['w'][w] = phon_join.DICT[w]
        else: need.add(w)
json.dump(ph, open(phon_join.F, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
if need: phon_rules.fill(sorted(need)); W = json.load(open(phon_join.F, encoding='utf-8'))['w']; print('sounds by rule:', {w: W[w] for w in sorted(need)})
print(f'PASS examfr.json: {len(L)} lessons, {len(say)} lines, {sum(len(p["ask"]) for x in L for p in x["parts"])} questions, {new} new sound lines')
