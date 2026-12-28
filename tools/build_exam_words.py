"""Builds data/v2/exam-words.json: the words that the exam questions use most and that no lesson, scene or word card teaches yet.
Each word gets its meaning from the dictionary and an example line from an easy practice question (never from a mock test).
Run after changing questions or lessons: python3 tools/build_exam_words.py"""
import collections, glob, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from phon import say
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); J = lambda f: json.load(open(os.path.join(R, f), encoding='utf-8'))
G = J('data/v2/glossary.json')['entries']; D = {r[0]: r for r in J('data/v2/dict.json')['rows']}; EN = J('data/v2/en-practice.json')['items']
tok = lambda s: re.findall(r"[a-zà-ÿœæ]+(?:-[a-zà-ÿœæ]+)*", s.lower().replace('’', "'")); lem = lambda w: (G.get(w) or {}).get('lemma', w)
T = [i['fr'] for l in J('data/v2/zero.json')['lessons'] if l['kind'] != 'letter' for i in l['items']] + [i['fr'] for l in J('data/v2/middle.json')['lessons'] for i in l['items'] if not i.get('s')]
T += [x['fr'] for s in J('data/v2/scenes.json')['scenes'] for x in s['lines']] + [y for b in J('data/v2/blocks.json')['blocks'] for y in [f[0] for f in b['f']] + [p[0] for p in b['p']]] + [w['fr'] for w in J('data/words.json')['words']]
known = {lem(w) for t in T for w in tok(t)} | {w for t in T for w in tok(t)}
# Looked through by hand: words left out (number words, forms of other words, meanings that do not fit the examples) ...
SKIP = set("""zoé marc léa julie sophie montréal québec laval canada paris hein bof euh ouf hé bis reste réduit ouverte change première chaude secondes prochaine nombreuses certains messieurs routière revenu coucou centrale
veille garde port quarante-deux quarante-cinq vingt-quatre pompe charge aux internet suivi convenir téléphoner présenter agiter auprès hors arrivant vanter constant tant meilleur maximum express déconnexion bonnet petit-déjeuner messieurs""".split())
# ... and words whose article or meaning in the dictionary is not the one the exam needs.
FIX = {'personne': ('une personne', 'a person'), 'roman': ('un roman', 'a novel'), 'chocolat': ('du chocolat', 'chocolate'), 'adulte': ('un adulte', 'an adult'), 'sujet': ('un sujet', 'a subject; au sujet de = about'), 'bénévole': ('un bénévole', 'a volunteer (a woman: une bénévole)'),
 'orange': ('une orange', 'an orange'), 'natation': ('la natation', 'swimming'), 'musique': ('la musique', 'music'), 'yoga': ('le yoga', 'yoga'), 'monde': ('le monde', 'the world; tout le monde = everybody'), 'ménage': ('le ménage', 'housework'), 'télétravail': ('le télétravail', 'working from home'),
 'croissant': ('un croissant', 'a croissant'), 'pâte': ('des pâtes', 'pasta'), 'entretien': ('un entretien', 'an interview (in Québec: une entrevue); also maintenance'), 'page': ('une page', 'a page'), 'œuvre': ('une œuvre', 'a work of art'), 'période': ('une période', 'a period of time'), 'montant': ('un montant', 'an amount'),
 'politique': ('une politique', 'a policy; also politics'), 'invité': ('un invité', 'a guest'), 'personnel': ('le personnel', 'the staff'), 'nord': ('le nord', 'the north'), 'chaleur': ('la chaleur', 'heat'), 'fatigue': ('la fatigue', 'tiredness'), 'sécurité': ('la sécurité', 'safety, security'), 'covoiturage': ('le covoiturage', 'carpooling'),
 'local': ('local', 'local (plural: locaux)'), 'lieu': ('un lieu', 'a place; au lieu de = instead of'), 'conseil': ('un conseil', 'a piece of advice'), 'quotidien': ('quotidien', 'daily; au quotidien = in daily life'), 'scolaire': ('scolaire', 'of school'), 'pratique': ('pratique', 'practical, handy'), 'huile': ("de l'huile", 'oil'),
 'contre': ('contre', 'against; par contre = on the other hand'), 'long': ('long', 'long; le long de = along'), 'docteur': ('un docteur', 'a doctor (a woman: une docteure)'), 'micro-onde': ('un micro-ondes', 'a microwave'), 'garderie': ('une garderie', 'a daycare'), 'classe': ('une classe', 'a class'), 'lors': ('lors de', 'during'),
 'conseiller': ('conseiller', 'to advise, to recommend'), 'domicile': ('un domicile', 'a home; à domicile = at your home'), 'inscrire': ("s'inscrire", 'to register, to sign up'), 'promener': ('se promener', 'to go for a walk'), 'entendre': ('entendre', "to hear; s'entendre bien = to get along"), 'bus': ('un bus', 'a bus (in Québec: un autobus)'),
 'ouvrable': ('un jour ouvrable', 'a business day'), 'clientèle': ('la clientèle', 'the customers'), 'puis': ('puis', 'then'), 'moyen': ('un moyen', 'a way, a means'), 'connaître': ('connaître', 'to know (a person, a place)'), 'direction': ('une direction', 'a direction; also the management'),
 'accueil': ("l'accueil", 'the reception desk; also welcome'), 'bénévolat': ('le bénévolat', 'volunteering'), 'matériel': ('du matériel', 'equipment'), 'autonomie': ("l'autonomie", 'independence'), 'rapidité': ('la rapidité', 'speed'), 'madame': ('madame', "Mrs., ma'am"), 'monsieur': ('monsieur', 'Mr., sir'),
 'extérieur': ('extérieur', 'outdoor, outside'), 'inutile': ('inutile', 'useless, unnecessary'),
 'peur': ('la peur', 'fear; avoir peur = to be afraid'), 'impôt': ('les impôts', 'taxes (in Québec, income tax)'), 'émission': ('une émission', 'a TV or radio show'), 'automne': ("l'automne", 'fall, autumn'), 'course': ('une course', 'a race; faire des courses = to go shopping'), 'au-delà': ('au-delà de', 'beyond'), 'objet': ('un objet', 'an object; also the subject of an email')}
# The question's example shows another meaning ("main-d'œuvre", "risque de" as a verb): an example of our own.
OWN = {'promener': ('Nous aimons nous promener au bord du fleuve.', 'We like to go for a walk by the river.'),
 'arrivée': ('Appelez-moi à votre arrivée.', 'Call me when you arrive.'),
 'casque': ('Mets ton casque avant de prendre ton vélo.', 'Put on your helmet before you take your bike.'),
 'œuvre': ('Cette œuvre est au musée de Québec.', 'This work of art is in the museum in Québec City.'),
 'vide': ("Le frigo est vide, il faut faire l'épicerie.", 'The fridge is empty, we need to buy groceries.'),
 'risque': ('Il y a un risque de pluie ce soir.', 'There is a risk of rain tonight.'),
 'lieu': ("C'est un lieu calme pour étudier.", "It's a quiet place to study."),
 'court': ('Le film est court : une heure seulement.', 'The film is short: only one hour.'),
 'revenir': ('Je reviens dans dix minutes.', "I'll be back in ten minutes."),
 'consulter': ("Consultez l'horaire sur notre site.", 'Check the schedule on our website.')}
# A noun that is a verb in the example ("je vous demande") is the wrong example.
AS_VERB = r"""(?:\bje|\bj'|\btu|\bil|\belle|\bon|\bnous|\bvous|\bpropriétaire|\bqui|\bne|\bn')\s*(?:(?:vous|te|me|nous|lui|se|leur) )?%s\b"""
ORDER = {'A1': 0, 'A2': 1, 'B1': 2, 'B2': 3}; C = collections.Counter(); first = {}; S = collections.defaultdict(list)
for f in sorted(glob.glob(os.path.join(R, 'data/listening-*.json')) + glob.glob(os.path.join(R, 'data/reading-*.json')) + glob.glob(os.path.join(R, 'data/mock-*.json'))):
    d = json.load(open(f, encoding='utf-8')); mock = 'mock' in f
    for x in (d.get('items') or d['listening'] + d['reading']):
        if x['lvl'] not in ORDER: continue
        for w in tok((' '.join(l[1] for l in x['lines']) if 'lines' in x else x['text']) + ' ' + x['q'] + ' ' + ' '.join(x['ch'])): C[lem(w)] += 1; first[lem(w)] = min(first.get(lem(w), 9), ORDER[x['lvl']])
        if mock: continue
        e = EN.get(x['id'], {}); P = list(zip([l[1] for l in x['lines']], e.get('lines', []))) if 'lines' in x else list(zip(x['text'].split('\n'), e.get('text', '').split('\n'))) if x['text'].count('\n') == e.get('text', '').count('\n') else []
        for fr, en in P:
            A, B = [re.split(r'(?<=[.!?…]) +(?=[A-ZÀ-ÝŒ«])', t) for t in (fr, en)]
            for a, b in (zip(A, B) if len(A) == len(B) else [(fr, en)]):
                n = len(a.split())
                if 4 <= n <= 15 and a[-1] in '.!?…' and a[0].isupper(): S[ORDER[x['lvl']]].append((n, a, b))
ex = collections.defaultdict(list)
for l in S:
    for n, a, b in S[l]:
        for t in set(re.findall(r"(?<![\w-])[a-zà-ÿœæ]+(?:-[a-zà-ÿœæ]+)*(?![\w-])", a[0].lower() + a[1:])): ex[lem(t)].append((l, abs(n - 8), a, b, t))
        for t in set(re.findall(r"(?<=['’])[a-zà-ÿœæ]+", a)): ex[lem(t)].append((l, abs(n - 8), a, b, t))
out = []
VOWEL = re.compile(r'^[aeiouyhâàéèêëîïôöûùœ]')
for w, n in C.most_common():
    r = D.get(w)
    if n < 4 or w in known or w in SKIP or not r or len(w) < 3 or not ex.get(w) or not r[1]: continue
    pos = r[3]; fr = w; E = ex[w] if pos == 'v' else [e for e in ex[w] if e[4] in (w, w + 's', w + 'x', w + 'e', w + 'es', w[:-1] + 'ux')]; E = [e for e in E if not re.search(r'au lieu de |Par contre|à court de|le long du|Lumière', e[2])] or E; E = [e for e in E if pos not in ('m', 'f', 'mf') or not re.search(AS_VERB % re.escape(e[4]), e[2], re.I)]   # the example must show the word itself
    if not E: continue
    if pos in ('m', 'f'): fr = {'m': 'un ', 'f': 'une '}[pos] + w
    elif pos == 'mf': fr = 'un ' + w
    l, _, a, b, _ = min(E); a, b = OWN.get(w, (a, b)); f = FIX.get(w, (fr, r[1])); out.append({'fr': f[0], 'en': f[1], 'ne': r[2], 'n': n, 'ex': a, 'exEn': b, 'lvl': first[w], 'pos': pos})
out.sort(key=lambda x: (-x['n'] // 1 if x['lvl'] < 2 else -x['n'] * .6))
# Cards keep their id for ever (the progress is saved under it), so the id is the word itself. Packs of about 100, the most useful words first.
for i, x in enumerate(out): x['id'] = 'xw-' + re.sub(r"^(?:une?|les?|la|des|du|de l'|l'|se |s')\s*", '', x['fr']).replace(' ', '-'); x['pron'] = say(x['fr'])[0]; x['pack'] = f'exam{i * 4 // len(out) + 1}'
assert len({x['id'] for x in out}) == len(out), 'two cards with one id'
json.dump({'packs': [{'id': f'exam{k}', 'name': f'Exam words {k}'} for k in (1, 2, 3, 4)], 'words': [{k: v for k, v in x.items() if k in ('id', 'pack', 'fr', 'en', 'pron', 'ex', 'exEn')} for x in out]}, open(os.path.join(R, 'data/v2/exam-words.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
tot = sum(C.values()); k = sum(n for w, n in C.items() if w in known or len(w) < 2); print(f'PASS exam-words.json: {len(out)} words; words known in the questions (A1 to B2): {k / tot:.0%} before, {(k + sum(x["n"] for x in out)) / tot:.0%} with them')
if os.environ.get('SHOW'):
    for x in out: print(x['n'], x['pos'], x['fr'], '|', x['en'], '|', x['ex'], '|', x['exEn'])
