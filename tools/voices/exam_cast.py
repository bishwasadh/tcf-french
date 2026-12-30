"""Who says each line of the exam listening (practice, mock tests, starting test): the woman (w) or the man (m).
Two people in one conversation always get two different voices. Writes tools/voices/exam-lines.json, which exam_clips.py reads.
Run again after a listening text changes: lines that stay the same keep their clip."""
import itertools, glob, hashlib, json, os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
FIRST_MAN = """L1-022 L1-028 L1-033 L2-019 L2-014 L3-009 L3-023 L4-009 L5-009 L5-017 L6-009 L7-017 M1-L-010 M1-L-011 M2-L-005 M2-L-009 M3-L-013 M4-L-005 M4-L-013 P-L-005
M1-L-012 M1-L-030 M1-L-036 M3-L-036 L1-001 L1-002 L1-007 L1-013 L1-014 L1-017 L1-029 L2-020 M1-L-005 M1-L-021 M2-L-013 P-L-001
M5-L-012 M5-L-014 M5-L-020 M5-L-032 M5-L-033 M5-L-036 M5-L-037""".split()   # the first speaker is a man (names, il / elle, or "he" in the explanation)
FIRST_WOMAN = "L7-009 L1-009 L1-011 L1-023 L1-037 L6-022 M1-L-018 P-L-007 M5-L-004 M5-L-013 M5-L-017 M5-L-027 M5-L-029 M5-L-031 M5-L-038".split()
def items():
    for f in sorted(glob.glob(os.path.join(R, 'data/listening-*.json'))) + sorted(glob.glob(os.path.join(R, 'data/mock-*.json'))) + [os.path.join(R, 'data/placement.json')]:
        d = json.load(open(f, encoding='utf-8')); yield from d.get('items') or d['listening']
    yield from json.load(open(os.path.join(R, 'data/v2/stories.json'), encoding='utf-8'))['chapters']            # W and M in the source say who reads
    yield from json.load(open(os.path.join(R, 'data/v2/talks.json'), encoding='utf-8'))['talks']
    # the everyday lessons: conversation (W and M say who speaks), text (one reader), and the lesson's words and sentences in both voices
    for n, l in enumerate(json.load(open(os.path.join(R, 'data/v2/middle.json'), encoding='utf-8'))['lessons']):
        yield l['talk']; yield {**l['text'], 'lines': [['wm'[n % 2].upper(), t] for _, t in l['text']['lines']]}
        for v in 'WM': yield {'id': f"{l['id']}-{v.lower()}", 'lvl': 'A1', 'lines': [[v, re.sub(r'\(.*?\)', '', i['fr']).strip()] for i in l['items']]}
    # exam word cards, "Listening, step by step" and "Words by theme": every line in both voices, for speak()
    J = lambda f: json.load(open(os.path.join(R, 'data/v2', f), encoding='utf-8')); clean = lambda t: re.sub(r'\s+', ' ', t.replace('…', '')).strip()
    X = [('xw', [x['fr'] for x in J('exam-words.json')['words']]), ('th', [x for t in J('themes.json')['themes'] for x, _ in t['need'] + t['good'] + t['but'] + t['talk']]), ('la', [x for c in J('ladder.json')['climbs'] for x, _ in c['words']]), ('tq', [x for t in J('themes.json')['themes'] for x, _ in t['ask']]),
         ('ab', [q for t in J('about.json')['topics'] for q in [x[0] for x in t['ask']] + [y for x in t['more'] for y in (x[0], x[2])]] + [x[0] for x in J('about.json')['help']])]
    for i, T in X:
        for v in 'WM': yield {'id': f'{i}-{v.lower()}', 'lvl': 'A1', 'lines': [[v, clean(t)] for t in dict.fromkeys(T)]}
    CC = {}; [CC.setdefault(v, []).append(t) for v, _, t in __import__('case_clips').lines().values()]      # the detective game
    CC['w'].append("J'ai vu quelqu'un avec du sirop, il y a dix minutes.")
    for v in 'WM': yield {'id': f'dt-{v.lower()}', 'lvl': 'A1', 'lines': [[v, t] for t in dict.fromkeys(CC[v.lower()])]}
    AG = json.load(open(os.path.join(R, 'tools/voices/again.json'), encoding='utf-8'))      # clips of the first lessons that were wrong and are made again
    for v in 'WM': yield {'id': f'rd-{v.lower()}', 'lvl': 'A1', 'lines': [[v, t] for t in AG[v.lower()]]}
    # the 960 words: each word in both voices, its example sentence in one (they take turns; speak() uses the other person's clip when its own is missing)
    CW = J('core-words.json')['words']
    for v in 'WM': yield {'id': f'cw-{v.lower()}', 'lvl': 'A1', 'lines': [[v, clean(x['fr'])] for x in CW]}; yield {'id': f'ce-{v.lower()}', 'lvl': 'A2', 'lines': [[v, clean(x['ex'])] for x in CW['WM'.index(v)::2]]}
    # "Give your opinion": one person says a whole talk (they take turns by topic), the other one is the examiner. Reasons are heard alone and after "D'abord", "En plus", "Enfin".
    O = J('opinion.json'); say = {'W': [], 'M': []}
    for n, t in enumerate(O['topics']):
        me, ex = ('W', 'M') if n % 2 == 0 else ('M', 'W'); say[ex].append(t['q'][0]); say[me] += [w for w, _ in t['words']]
        for s in t['sides']:
            say[me] += [s['pos'][0], s['but'][0], s['end'][0]]; say[ex] += [q[0] for q in s['ask']]; say[me] += [q[2] for q in s['ask']]
            for k, r in enumerate(s['r']): say[me] += [r[0], r[2]] + [f + r[0] for f in (("D'abord, ",), ("D'abord, ", 'En plus, '), ('En plus, ', 'Enfin, '))[k]]
    for n, q in enumerate(O['more']): say['WM'[n % 2]].append(q[0]); say['MW'[n % 2]].append(q[2])
    for n, h in enumerate(O['help']): say['WM'[n % 2]].append(h[0])
    for v in 'WM': yield {'id': f'op-{v.lower()}', 'lvl': 'B1', 'lines': [[v, clean(t)] for t in dict.fromkeys(say[v])]}
    # the six words before each long text, in both voices
    for v in 'WM': yield {'id': f'lw-{v.lower()}', 'lvl': 'A2', 'lines': [[v, t] for t in dict.fromkeys(clean(w) for t in J('long.json')['texts'] for w, _ in t['words'])]}
    # Lines the learner says and then compares with. One voice for each line, woman and man take turns: "Change the sentence" (by sentence), the right sentences of "Typical mistakes" and
    # "Better sentences", "Ask out loud" (the other person answers), the present of the first three groups of verbs, and the example sentences of all verbs.
    S = {i: {'W': [], 'M': []} for i in ('ch', 'tm', 'js', 'ao', 'vb', 'vl')}; two = lambda n: 'WM' if n % 2 == 0 else 'MW'
    for n, x in enumerate(J('change.json')['items']): S['ch'][two(n)[0]] += [x['fr']] + [t[1] for t in x['to']]
    for n, x in enumerate(x for g in J('repair.json')['groups'] for x in g['items']): S['tm'][two(n)[0]].append(x['right'])
    for n, x in enumerate(x for g in J('join.json')['parts'] for x in g['items']): S['js'][two(n)[1]].append(x['one'].replace('*', ''))
    for n, q in enumerate(q for g in J('ask.json')['sets'] for q in g['q']): S['ao'][two(n)[0]] += [q['fr'], *q['alt']]; S['ao'][two(n)[1]].append(q['a']['fr'])
    VB = J('verbs.json'); G = [g['id'] for g in VB['groups'][:3]]
    for n, x in enumerate(x for x in VB['verbs'] if x['g'] in G): S['vb'][two(n)[0]] += [("j'" if w == 'je' and re.match('[aeiouyhàâéèêëîïôûœ]', f) else w + ' ') + f for w, f in zip(('je', 'tu', 'il', 'nous', 'vous', 'ils'), x['pres'])]
    for n, x in enumerate(J('verb-lines.json')['lines'].values()): S['vl'][two(n)[1]] += [''.join(l[:3]) for l in x]
    # The last practice pages: examples of the exam words, "un or une", linking words, "Repeat after me", the speaking questions and the simple writing examples ("Write it back")
    # grammar: only the few sentences that have no clip from the first voices (tools/voices/grammar-left.json)
    for v in 'WM': yield {'id': f'gr-{v.lower()}', 'lvl': 'A2', 'lines': [[v, t] for t in json.load(open(os.path.join(R, 'tools/voices/grammar-left.json'), encoding='utf-8'))]}
    S |= {i: {'W': [], 'M': []} for i in ('xe', 'gn', 'lk', 'rp', 'qb', 'wb')}; S['tm']['M'].append("J'ai 30 ans."); q = lambda t: t.replace('’', "'")
    for n, x in enumerate(J('exam-words.json')['words']): S['xe'][two(n)[0]].append(x['ex'])
    for n, x in enumerate(J('gender.json')['nouns']): S['gn'][two(n)[1]].append(q(x['noun']))
    for n, x in enumerate(J('linking.json')['words']): S['lk'][two(n)[0]] += [q(x['fr']), q(x['ex'])]
    for n, x in enumerate(J('repeat.json')['sentences']): S['rp'][two(n)[1]].append(q(x['fr']))
    for n, x in enumerate(x for t in J('question-bank.json')['topics'] for x in t['task2'] + t['task3']): S['qb'][two(n)[0]].append(q(x))
    for n, x in enumerate(J('writing-simple.json')['texts'].values()): S['wb'][two(n)[0]] += [t for p in x['fr'] for t in re.split(r'(?<=[.!?…])\s+(?=[A-ZÀÂÇÉÈÊÎÔÛ«])', q(p)) if re.search('[a-z]', t)]
    for i, T in S.items():
        for v in 'WM': yield {'id': f'{i}-{v.lower()}', 'lvl': 'A2', 'lines': [[v, clean(t)] for t in dict.fromkeys(T[v])]}
    # What still had no voice of its own (counted on 2026-12-28): the 45 phrases for the speaking exam in both voices; the learner's own answers for speaking task 1, every choice (woman and man take turns
    # by topic); the exam's own words and instructions; the phrases of the guided texts; the words before each way of reading.
    out = lambda t: re.sub(r'[\s,]+$', '', clean(q(t))); U = {'W': [], 'M': []}
    P = [x['fr'] for t in json.load(open(os.path.join(R, 'data/speaking.json'), encoding='utf-8'))['tasks'] for x in t['phrases']]; TASK1 = re.findall(r"\['((?:[^'\\\\]|\\\\.)*)', '", re.search(r'TASK1 = (.*?);\n', open(os.path.join(R, 'js/v2.js'), encoding='utf-8').read(), re.S)[1])
    for v in 'WM': U[v] += P + [t.replace("\\'", "'") for t in TASK1]
    for n, t in enumerate(J('about.json')['topics']):
        for x in t['lines']:
            for c in itertools.product(*(x.get('s') or [])): U['WM'[n % 2]].append(re.sub(r'\{(\d)\}', lambda m: c[int(m[1]) - 1][0], x['fr']))
    for n, r in enumerate(r for l in J('examfr.json')['lessons'] for p in l['parts'] for r in p.get('rows', [])): U[two(n)[0]].append(r[0])
    G = J('write.json')['guides']
    for n, t in enumerate(dict.fromkeys([w for g in G for w, _ in g['words']] + [x for g in G for p in g['parts'] for x in p['start']] + [w for r in J('readsteps.json')['steps'] for w, _ in r.get('words', [])])): U[two(n)[1]].append(t)
    for v in 'WM': yield {'id': f'sq-{v.lower()}', 'lvl': 'A2', 'lines': [[v, t] for t in dict.fromkeys(map(out, U[v])) if len(t) > 1]}
    # "Long recordings": A is a woman, B a man, N a radio voice (the one who does not speak otherwise; alone, woman and man take turns)
    for n, x in enumerate(J('recordings.json')['items']):
        who = {l[0] for l in x['lines']}; N = 'W' if 'B' in who else 'M' if 'A' in who else 'WM'[n % 2]
        yield {**x, 'lines': [[{'A': 'W', 'B': 'M', 'N': N}[l[0]], l[1]] for l in x['lines']]}
def first(x):
    if x['id'] in FIRST_MAN: return 'm'
    if x['id'] in FIRST_WOMAN: return 'w'
    if x['lines'][0][0] == 'A' and (re.search(r'\bB\b.*-(t-)?il\b', x['q']) or re.search(r'\b(he|his|him)\b', ' '.join(x['why']), re.I)): return 'w'   # B is a man
    if x['id'].startswith('L9-') and x['lines'][0][0] != 'N': return 'w' if x['lines'][0][0] == 'A' else 'm'      # tools/listening9-src.txt: A is the woman, B the man
    if x['id'] == 'L9-009': return 'm'
    return 'wm'[int(hashlib.md5(x['id'].encode()).hexdigest(), 16) % 2]
def cast(x):
    if x['lines'][0][0] in 'WM': return [sp.lower() for sp, _ in x['lines']]
    a = first(x); b = 'm' if a == 'w' else 'w'; one = x['lines'][0][0]
    return [a if sp == one else b for sp, _ in x['lines']]
key = lambda v, t: hashlib.md5((v + '|' + t).encode()).hexdigest()[:12]
if __name__ == '__main__':
    L = {}
    for x in items():
        for v, (_, t) in zip(cast(x), x['lines']): L[key(v, t)] = [v, t]
    json.dump(L, open(os.path.join(R, 'tools/voices/exam-lines.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0); print(len(L), 'lines', sum(v == 'w' for v, _ in L.values()), 'woman')
