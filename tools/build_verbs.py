"""Builds the verbs (#/verbs, the drill "Verbs" and the dictionary) from tools/verbs-src.txt. Run: python3 tools/build_verbs.py
data/v2/verbs.json       loaded at the start: only the stems; js/verbforms.js makes all forms from them.
data/v2/verb-lines.json  read when the verb pages are opened: one sentence for each time, and the sound line of every form the app does not know yet.
It makes all forms a second time here, and stops when a sentence holds a form that does not exist."""
import json, os, re, sys, unicodedata
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(R, 'tools'))
TIMES = ['present', 'passe_compose', 'imparfait', 'futur_proche', 'futur', 'conditionnel', 'subjonctif']
EN = ['now', 'past', 'used', 'going', 'will', 'would', 'que']
AV, ET, AL = 'ai as a avons avez ont'.split(), 'suis es est sommes êtes sont'.split(), 'vais vas va allons allez vont'.split()
RE, VOW = ['me', 'te', 'se', 'nous', 'vous', 'se'], re.compile(r'[aeiouyhàâéèêëîïôûœ]')
END = {'imparfait': 'ais ais ait ions iez aient'.split(), 'futur': 'ai as a ons ez ont'.split(), 'conditionnel': 'ais ais ait ions iez aient'.split()}

def slug(s):
    s = ''.join(c for c in unicodedata.normalize('NFD', s) if not unicodedata.combining(c)); return re.sub(r"[ ']", '-', s)
def me(p, form):
    "The small word of a verb with se: me lève, t'appelles."
    r = RE[p]; return (r[0] + "'" if len(r) == 2 and VOW.match(form) else r + ' ') + form
def imp(stem, end):
    "mangeais but mangions, commençais but commencions"
    return (re.sub('ç$', 'c', re.sub('ge$', 'g', stem)) if end[0] == 'i' else stem) + end
def forms(v, t):
    "For each of the six persons every right spelling, without the subject."
    ends = [['', 'e'], ['', 'e'], ['', 'e'], ['s', 'es'], ['', 'e', 's', 'es'], ['s', 'es']]
    if t == 'present': F = [[x] for x in v['pres']]
    elif t == 'subjonctif': F = [[x] for x in v['subj']]
    elif t == 'imparfait': F = [[imp(v['imp'], e)] for e in END[t]]
    elif t in END: F = [[v['fut'] + e] for e in END[t]]
    elif t == 'futur_proche':
        inf = v['inf']
        if v.get('se'): inf = re.sub(r"^(?:se |s')", '', inf); return [[f'{AL[p]} {me(p, inf)}'] for p in range(6)]
        return [[f'{x} {inf}'] for x in AL]
    elif v['aux'] == 'a': return [[f"{x} {v['pp']}"] for x in AV]
    else: F = [[f"{ET[p]} {v['pp']}{e}" for e in ends[p]] for p in range(6)]
    return [[me(p, x) for x in L] for p, L in enumerate(F)] if v.get('se') else F

G, V, L, bad = [], [], {}, []
for n, ln in enumerate(open(os.path.join(R, 'tools/verbs-src.txt'), encoding='utf-8'), 1):
    ln = ln.strip()
    if ln.startswith('## '): a, b, c = [x.strip() for x in ln[3:].split('|')]; G.append({'id': a, 'name': b, 'tip': c}); continue
    if not ln or ln[0] == '#': continue
    if ln[0] == '@':
        P = [x.strip() for x in ln[1:].split('|')]; o = dict(x.strip().split('=', 1) for x in P[5].split(' ; ')) if len(P) > 5 else {}
        inf, pres, (aux, pp) = P[0], P[4].split(), P[3].split(); se = bool(re.match(r"se |s'", inf)); core = re.sub(r"^(?:se |s')", '', inf)
        if len(pres) != 6 or aux not in ('avoir', 'être') or 'en' not in o: bad.append(f'line {n}: {inf}: six forms, avoir or être, and the English'); continue
        base, past = [x.strip() for x in o['en'].split(',')]
        s = o.get('imp') or pres[3][:-3]; t = pres[5][:-3]                     # nous parl-ons, ils parl-ent
        sub = o['subj'].split() if 'subj' in o else [t + 'e', t + 'es', t + 'e', imp(s, 'ions'), imp(s, 'iez'), t + 'ent']
        e = {'now': f'I {base}', 'past': f'I {past}', 'used': f'I used to {base}', 'going': f'I am going to {base}', 'will': f'I will {base}', 'would': f'I would {base}', 'que': f'that I {base}'}; e.update({k: o[k] for k in EN if k in o})
        v = {'id': slug(inf), 'inf': inf, 'en': P[1], 'ne': P[2], 'g': G[-1]['id'], 'aux': 'a' if aux == 'avoir' else 'e', 'pp': pp, 'pres': pres, 'imp': s, 'fut': o.get('fut') or re.sub('e$', '', core), 'subj': sub, 'e': [e[k] for k in EN], **({'are': o['are']} if 'are' in o else {}), **({'se': 1} if se else {})}
        V.append(v); L[v['id']] = []; continue
    if ' = ' not in ln: bad.append(f'line {n}: no English: {ln}'); continue
    fr, en = ln.split(' = ', 1); m = re.fullmatch(r'([^\[\]]*)\[([^\[\]]+)\]([^\[\]]*)', fr); S = L[V[-1]['id']]
    if not m or len(S) > 6: bad.append(f'line {n}: one form in [ ], seven sentences for a verb: {fr}'); continue
    t = TIMES[len(S)]; f = m[2][0].lower() + m[2][1:]; who = [p for p, F in enumerate(forms(V[-1], t)) if f in F]
    w = re.findall(r"[^\W\d_]+'?", m[1].lower()); near = [0 if x in ('je', "j'") else 1 if x == 'tu' else 3 if x == 'nous' else 4 if x == 'vous' else 5 if x in ('ils', 'elles') else None for x in reversed(w)]
    if len(who) > 1: who = [p for p in near if p in who][:1] or [p for p in who if p == 2][:1] or who[:1]
    if not who: bad.append(f'line {n}: "{m[2]}" is no form of {V[-1]["inf"]} ({t}): {forms(V[-1], t)}'); continue
    if (f"{m[1][-2:]}" in ("j'", "J'", "n'", "N'", "m'", "t'")) != bool(VOW.match(f)) and m[1][-1:] == "'": bad.append(f'line {n}: ’ before a consonant: {fr}')
    if re.search(r"\b(?:je|que|ne|me|te) $", m[1].lower()) and VOW.match(f): bad.append(f'line {n}: j\', qu\', n\' is missing: {fr}')
    S.append([m[1], m[2], m[3], en, who[0]])
for v in V:
    if len(L[v['id']]) != 7: bad.append(f"{v['inf']}: {len(L[v['id']])} sentences, 7 wanted")
if len({v['id'] for v in V}) != len(V): bad.append('two verbs with the same id')
if bad: print('PROBLEMS:\n' + '\n'.join(bad)); sys.exit(1)

# How to say it: the words of all forms that data/v2/phon.json does not know. The lines are made by rule (tools/phon_rules.py) and kept in verb-lines.json, so that the app does not load them at the start.
import phon_rules
J = lambda f: json.load(open(os.path.join(R, 'data/v2', f), encoding='utf-8')); W = J('phon.json')['w']; phon_rules.KNOWN.update(W); new = {}
for v in V:
    core = re.sub(r"^(?:se |s')", '', v['inf'])
    for t in TIMES:
        for F in forms(v, t):
            for w in re.findall(r"[^\W\d_]+", F[0].lower()):
                if len(w) > 1 and w not in W and w not in new: new[w] = phon_rules.line(w, core)
# The rules hear every word alone. Forms of one verb belong together, so their lines are made alike here:
#   -tions is said "tyohn" in a verb (partions), not "syohn" as in a noun · -iez sounds like -ions with another end · the seven ends of futur and conditionnel hang on the same stem, and -rais is "reh", not "ray".
say = lambda w: new.get(w) or W.get(w)
def put(w, en, ne):
    if w in new: new[w] = [en, ne]
    elif w in W and W[w] != [en, ne]: other.append((w, W[w], [en, ne]))
other = []; ODD = {'faisions': ['fuh-ZYOHN', 'फज़्योँ'], 'paierai': ['peh-RAY', 'पेरे'], 'paierions': ['peh-RYOHN', 'पेर्‍योँ'], 'recevrai': ['ruh-suh-VRAY', 'रसभ्रे'], 'recevrions': ['ruh-suh-vree-OHN', 'रसभ्रिओँ']}
for v in V:
    for w in [x for x in ODD if x[:4] == {'faire': 'fais', 'payer': 'paie', 'recevoir': 'rece'}.get(v['inf'])]: put(w, *ODD[w])
    s, f = v['imp'], v['fut']; a, b = imp(s, 'ions'), imp(s, 'iez')
    if a.endswith('tions'): e, n = say(b); put(a, e[:-2] + 'OHN', n[:-1] + 'ोँ')
    e, n = say(a); put(b, e[:-3] + 'AY', n[:-2] + 'े' if n.endswith('ोँ') else n[:-2] + 'ए')
    e, n = say(f + 'ai')
    assert e.endswith('RAY') and n.endswith('रे'), (v['inf'], e, n)
    for x, (p, q) in {'as': ('AH', 'ा'), 'a': ('AH', 'ा'), 'ons': ('OHN', 'ोँ'), 'ez': ('AY', 'े'), 'ont': ('OHN', 'ोँ'), 'ais': ('EH', 'े'), 'ait': ('EH', 'े'), 'aient': ('EH', 'े')}.items(): put(f + x, e[:-2] + p, n[:-1] + q)
    e, n = say(f + 'ions'); put(f + 'iez', e[:-3] + 'AY', n[:-2] + 'े' if n.endswith('ोँ') else n[:-2] + 'ए')
if other: print('phon.json says these in another way:'); [print('  ', *x) for x in other]
lost = [w for w, x in new.items() if not all(x)]
if lost: print('PROBLEMS: no sound for', lost); sys.exit(1)
json.dump({'groups': G, 'verbs': V}, open(os.path.join(R, 'data/v2/verbs.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
json.dump({'lines': L, 'w': new}, open(os.path.join(R, 'data/v2/verb-lines.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(f'PASS {len(V)} verbs in {len(G)} groups, {sum(map(len, L.values()))} sentences, {len(new)} new sound lines')
if sys.argv[1:] == ['show']:
    for w, x in new.items(): print(w, *x)
