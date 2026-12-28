"""Checks the Version 2 content files in data/v2/. Run: python tools/check_v2.py
Prints PASS, or a list of problems. Missing files are reported as 'not yet' (not an error),
so it can be run while the work is still in progress. Formats: AI Hub Claude/Projects/TCF-French-V2.md."""
import json, os, re, sys, collections
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
V2 = os.path.join(ROOT, 'data', 'v2')
problems, status = [], []
LEVELS = {'A1', 'A2', 'B1', 'B2'}
URL = re.compile(r'^https://[^\s]+$')

def load(name):
    p = os.path.join(V2, name)
    if not os.path.exists(p):
        status.append(f'not yet: {name}'); return None
    try:
        return json.load(open(p, encoding='utf-8'))
    except Exception as e:
        problems.append(f'{name}: not valid JSON ({e})'); return None

def need(obj, keys, where):
    for k in keys:
        if obj.get(k) in (None, '', []): problems.append(f'{where}: missing "{k}"')

def ids(items, name):
    c = collections.Counter(x.get('id') for x in items)
    problems.extend(f'{name}: duplicate id {i}' for i, n in c.items() if n > 1)

def count(name, items, minimum):
    status.append(f'{name}: {len(items)} (target {minimum}+)')
    if len(items) < minimum: problems.append(f'{name}: only {len(items)}, need {minimum}')

d = load('zero.json')
if d:
    Z = d['lessons']; ids(Z, 'zero'); count('beginner lessons', Z, 40)
    for x in Z:
        need(x, ['id', 'unit', 'title', 'kind', 'intro', 'items', 'quiz'], f'zero {x.get("id")}')
        for q in x['quiz']:
            if len(set(q['ch'])) != len(q['ch']) or len(q['ch']) < 2: problems.append(f'zero {x["id"]}: bad quiz question "{q["q"]}"')

# Version 4 files
CL = (load('clips.json') or {}).get('files', {}); PH = load('phon.json') or {'w': {}, 't': {}}
Zids = [x['id'] for x in (load('zero.json') or {'lessons': []})['lessons']]
def said(t, where):
    if t not in CL or not os.path.exists(os.path.join(ROOT, 'data', 'audio', CL[t])): problems.append(f'{where}: no backup sound for "{t}"')
    if not PH['t'].get(t) and t not in PH['w']: problems.append(f'{where}: no Nepali for "{t}"')
d = load('scenes.json')
if d:
    count('scenes', d['scenes'], 16); ids(d['scenes'], 'scenes')
    for x in d['scenes']:
        if x['after'] not in Zids: problems.append(f'scene {x["id"]}: unknown lesson')
        for l in x['lines']: need(l, ['who', 'fr', 'en', 'pron'], f'scene {x["id"]}'); said(l['fr'], f'scene {x["id"]}')
d = load('middle.json')
if d:
    count('middle lessons', d['lessons'], 25); ids(d['lessons'], 'middle')
    for x in d['lessons']:
        need(x, ['id', 'unit', 'title', 'lvl', 'can', 'intro', 'items', 'talk', 'text'], f'middle {x.get("id")}')
        for i in x['items']:
            if not PH['t'].get(i['fr']): problems.append(f'middle {x["id"]}: no Nepali for "{i["fr"]}"')
        for p in (x['talk'], x['text']):
            if len(p['lines']) != len(p['en']): problems.append(f'{p["id"]}: lines and English do not match')
d = load('stories.json')
if d:
    count('story chapters', d['chapters'], 12); ids(d['chapters'], 'stories')
    for x in d['chapters']:
        if not len(x['lines']) == len(x['en']) == len(x['talk']): problems.append(f'story {x["id"]}: lines and English do not match')
d = load('writing-examples.json')
if d:
    count('writing examples', list(d['examples']), 82); have = {p['id'] for t in json.load(open(os.path.join(ROOT, 'data/writing.json'), encoding='utf-8'))['tasks'] for p in t['prompts']} | {x['id'] for x in d['topics']}
    if have != set(d['examples']): problems.append(f'writing examples: {have ^ set(d["examples"])}')
d = load('writing-simple.json')
if d:
    count('simple writing examples', list(d['texts']), 82)
d = load('answers.json')
if d:
    A = [a for t in d['topics'].values() for a in t]; count('possible answers', A, 75)
    if any(len(a) != 5 for a in A): problems.append('answers: five lines each')
d = load('long.json')
if d:
    count('long texts', d['texts'], 28); ids(d['texts'], 'long')
    for x in d['texts']:
        whole = '\n'.join(x['fr'])
        if len(x['fr']) != len(x['en']) or len(x['words']) != 6 or len(x['q']) != 3: problems.append(f'long {x["id"]}: paragraphs, words or questions are missing')
        for q in x['q']:
            if q['ev'] not in whole or len(set(q['ch'])) != 4 or not (len(q['ch']) == len(q['en']) == len(q['why']) == 4) or not 0 <= q['a'] < 4: problems.append(f'long {q["id"]}: proof, answers or reasons are wrong')
d = load('write.json')
if d:
    count('guided writing', d['guides'], 12); ids(d['guides'], 'write')
    for x in d['guides']:
        if x['task'] not in ('t1', 't2', 't3') or len(x['words']) != 6 or len(x['q']) != 3 or not all(p['l'] and p['do'] and p['start'] and p['fr'] for p in x['parts']): problems.append(f'write {x["id"]}: phrases, questions or parts are missing')
d = load('about.json')
if d:
    count('talk about yourself', d['topics'], 12); ids(d['topics'], 'about')
    for x in d['topics']:
        if len(x['ask']) != 3 or len(x['lines']) != 7 or len(x['more']) != 2 or not x['want']: problems.append(f'about {x["id"]}: questions or sentences are missing')
        for l in x['lines']:
            if any(f'{{{k + 1}}}' not in l[t] for t in ('fr', 'en') for k in range(len(l['s']))) or not all(3 <= len(s) <= 6 and all(len(o) == 2 and all(o) for o in s) for s in l['s']): problems.append(f'about {x["id"]}: {l["goal"]}: gaps or choices are wrong')
d = load('examfr.json')
if d:
    count('the French of the exam', d['lessons'], 4); ids(d['lessons'], 'examfr')
    for x in d['lessons']:
        if [(len(p['rows']), len(p['ask'])) for p in x['parts']] != [(10, 4)] * 2 or any(len(r) != 3 or not all(r) for p in x['parts'] for r in p['rows']) or any(len(set(q['ch'])) != 3 or not q['why'] or ('fr' in q) == ('note' in q) for p in x['parts'] for q in p['ask']): problems.append(f'examfr {x["id"]}: a line or a question is not complete')
d = load('almost.json')
if d:
    count('words you almost know', d['lessons'], 10); ids(d['lessons'], 'almost')
    for x in d['lessons']:
        if len(x['words']) != 8 or any(len(w) != 3 or not all(w) for w in x['words']) or any(len(set(q['ch'])) != 3 or not q['why'] for q in x['ask']): problems.append(f'almost {x["id"]}: a word or a question is not complete')
d = load('repair.json')
if d:
    I = [x for g in d['groups'] for x in g['items']]; count('typical mistakes', I, 30); ids(I, 'repair')
    for x in I:
        if ['w' in s for s in x['s']] != [True, True, True, False, True, True] or not all(x.get(k) for k in ('title', 'wrong', 'right', 'en', 'why')) or any(s.get('w') == s.get('r', 0) for s in x['s']): problems.append(f'repair {x["id"]}: a sentence is not complete')
d = load('change.json')
if d:
    count('sentences to change', d['items'], 33); ids(d['items'], 'change')
d = load('join.json')
if d:
    I = [x for p in d['parts'] for x in p['items']]; count('better sentences', I, 30); ids(I, 'join')
    for x in I:
        if [q['t'] for q in x['q']] not in (['gap', 'gap', 'order', 'pick', 'write'], ['same', 'same', 'order', 'same', 'same']) or not all(x.get(k) for k in ('title', 'two', 'one', 'en', 'why')): problems.append(f'join {x["id"]}: a question is not complete')
d = load('firstear.json')
if d:
    count('the first listening questions', d['sets'], 12); ids(d['sets'], 'firstear')
    for x in d['sets']:
        for k, q in enumerate(x['q']):
            if len(q['s']) != 4 or len(set(q['s'])) != 4 or not q['why'] or q['who'] not in ('w', 'm', 'wm') or ('pic' in q) != (k < 4) or ('ask' in q) != (k > 3) or any(not d['en'].get(s) for s in q['s'] + ([q['ask']] if 'ask' in q else [])): problems.append(f'firstear {x["id"]}: question {k + 1}: a sentence, its English or its picture is missing')
        if len(x['q']) != 8: problems.append(f'firstear {x["id"]}: not eight questions')
d = load('readsteps.json')
if d:
    count('reading, step by step', d['steps'], 15); ids(d['steps'], 'readsteps')
    for x in d['steps']:
        if 'mix' in x: continue
        if not x['tip'] or not 4 <= len(x['words']) <= 6 or x['ex']['ev'] not in x['ex']['text'] or len(x['ex']['ch']) != 3 or len(x['find']) != 2 or len(x['clock']) != 3: problems.append(f'readsteps {x["id"]}: a part of the lesson is missing')
d = load('opinion.json')
if d:
    count('give your opinion', d['topics'], 30); ids(d['topics'], 'opinion')
    for x in d['topics']:
        if len(x['q']) != 2 or len(x['words']) != 4 or not x['about'] or [s['k'] for s in x['sides']] != ['yes', 'no']: problems.append(f'opinion {x["id"]}: question, words or sides are missing')
        for s in x['sides']:
            if any(len(s[k]) != 2 for k in ('say', 'pos', 'but', 'end')) or [len(r) for r in s['r']] != [4, 4, 4] or [len(a) for a in s['ask']] != [4, 4]: problems.append(f'opinion {x["id"]} {s["k"]}: a part of the talk is missing')
    if len(d['more']) != 5 or len(d['help']) != 8: problems.append('opinion: questions for every topic, or the sentences that help')
d = load('recordings.json')
if d:
    count('long recordings', d['items'], 32); ids(d['items'], 'recordings')
    for x in d['items']:
        if len(x['lines']) != len(x['en']) or len(x['words']) != 6 or len(x['q']) != 3: problems.append(f'recordings {x["id"]}: lines, words or questions are missing')
        for q in x['q']:
            if not q['ev'] or not all(0 <= e < len(x['lines']) for e in q['ev']) or len(set(q['ch'])) != 4 or not (len(q['ch']) == len(q['en']) == len(q['why']) == 4) or not 0 <= q['a'] < 4: problems.append(f'recordings {q["id"]}: proof, answers or reasons are wrong')
d = load('core-words.json')
if d:
    count('words for NCLC 5', d['words'], 1184); ids(d['words'], 'core')
    for x in d['words']:
        if x['gap'] not in x['ex'] or x['pack'] not in {p['id'] for p in d['packs']}: problems.append(f'core {x["id"]}: the word is not in its example')
d = load('ask.json')
if d:
    count('ask out loud', d['sets'], 12); ids(d['sets'], 'ask')
    for x in d['sets']:
        if x['after'] not in Zids: problems.append(f'ask {x["id"]}: unknown lesson')
        for q in x['q']:
            for t in [q['fr'], q['a']['fr']]:
                if t not in PH['t']: problems.append(f'ask {x["id"]}: no Devanagari line for {t}')
d = load('exam-words.json')
if d:
    count('exam words', d['words'], 400); ids(d['words'], 'exam words'); P = {p['id'] for p in d['packs']}
    for x in d['words']:
        need(x, ['fr', 'en', 'pron', 'ex', 'exEn', 'pack'], f'exam word {x.get("id")}')
        if x['pack'] not in P: problems.append(f'exam word {x["id"]}: unknown pack')
        if not PH['t'].get(x['fr']): problems.append(f'exam word {x["id"]}: no Nepali')
d = load('blocks.json')
if d:
    count('sentence blocks', d['blocks'], 19); ids(d['blocks'], 'blocks')
    for b in d['blocks']:
        if b['after'] not in Zids: problems.append(f'block {b["id"]}: unknown lesson')
        for f in b['f']:
            for p in b['p']: said(f[0].replace('{}', p[0]), f'block {b["id"]}')
d = load('quebec.json')
if d:
    count('Quebec words', d['words'], 20)
    for x in d['words']: need(x, ['fr', 'en', 'note'], 'quebec'); said(x['fr'], 'quebec')

d = load('grammar.json')
if d:
    L = d['lessons']; ids(L, 'grammar'); count('grammar lessons', L, 40)
    for x in L:
        need(x, ['id', 'lvl', 'title', 'explain', 'examples', 'check'], f'grammar {x.get("id")}')
        for q in x.get('check', []):
            if len(q.get('ch', [])) < 2 or not 0 <= q.get('a', -1) < len(q.get('ch', [])): problems.append(f'grammar {x["id"]}: bad check question')

d = load('verbs.json')
if d:
    V = d['verbs']; ids(V, 'verbs'); count('verbs', V, 65)
    for v in V:                      # the stems; js/verbforms.js makes the forms, tools/tests/fast/verbs.mjs checks them
        need(v, ['id', 'inf', 'en', 'ne', 'g', 'aux', 'pp', 'pres', 'imp', 'fut', 'subj', 'e'], f'verb {v.get("id")}')
        for t, n in [('pres', 6), ('subj', 6), ('e', 7)]:
            if len(v.get(t, [])) != n: problems.append(f'verb {v.get("id")} {t}: needs {n}')

d = load('gender.json')
if d:
    N = d['nouns']; ids(N, 'gender'); count('gender nouns', N, 200)
    for n in N:
        need(n, ['id', 'noun', 'g', 'en'], f'gender {n.get("id")}')
        if n.get('g') not in ('m', 'f'): problems.append(f'gender {n.get("id")}: g must be m or f')

d = load('sounds.json')
if d:
    P = d['pairs']; ids(P, 'sounds'); count('sound pairs', P, 60)
    for p in P: need(p, ['id', 'sound', 'a', 'b', 'aEn', 'bEn', 'hint'], f'sounds {p.get("id")}')

d = load('linking.json')
if d:
    W = d['words']; count('linking words', W, 20)
    for w in W:
        need(w, ['fr', 'en', 'use', 'ex', 'exEn'], f'linking {w.get("fr")}')
        for x in w.get('more', []):      # more sentences for the drill: [French, English], the word is in it once
            if len(x) != 2 or not all(x) or len(re.findall(rf"(?<!\w){re.escape(w['fr'])}(?!\w)", x[0], re.I)) != 1: problems.append(f'linking {w["fr"]}: {x}')

d = load('repeat.json')
if d:
    S = d['sentences']; ids(S, 'repeat'); count('repeat sentences', S, 200)
    for s in S:
        need(s, ['id', 'lvl', 'fr', 'en'], f'repeat {s.get("id")}')
        if s.get('lvl') not in LEVELS: problems.append(f'repeat {s.get("id")}: bad lvl')

d = load('question-bank.json')
if d:
    T = d['topics']; count('question-bank topics', T, 15)
    for t in T:
        need(t, ['id', 'topic', 'en', 'task2', 'task3'], f'topic {t.get("id")}')
        if len(t.get('task2', [])) < 5 or len(t.get('task3', [])) < 5: problems.append(f'topic {t.get("id")}: needs 5+ task2 and 5+ task3 items')

d = load('writing-templates.json')
if d:
    T = d['templates']; count('writing templates', T, 9)
    for t in T:
        need(t, ['id', 'task', 'title', 'steps', 'phrases'], f'template {t.get("id")}')
        if t.get('task') not in ('t1', 't2', 't3'): problems.append(f'template {t.get("id")}: task must be t1/t2/t3')

d = load('first-texts.json')
if d:
    T = d['texts']; ids(T, 'first texts'); count('first texts', T, 5)
    for t in T: need(t, ['id', 'after', 'title', 'min', 'en', 'fr', 'use', 'check', 'model', 'modelEn'], f'first text {t.get("id")}')

d = load('links.json')
if d:
    K = d['links']; count('links', K, 10)
    for k in K:
        need(k, ['id', 'section', 'name', 'url', 'what'], f'link {k.get("id")}')
        if k.get('url') and not URL.match(k['url']): problems.append(f'link {k.get("id")}: url must start with https://')
        if k.get('section') not in ('listening', 'reading', 'speaking', 'writing', 'tests', 'words'): problems.append(f'link {k.get("id")}: bad section')

d = load('shadowing.json')
if d:
    S = d['items']; ids(S, 'shadowing'); count('shadowing items', S, 20)
    for s in S:
        need(s, ['id', 'source', 'title', 'url', 'minutes', 'accent', 'checked'], f'shadowing {s.get("id")}')
        if s.get('url') and not URL.match(s['url']): problems.append(f'shadowing {s.get("id")}: url must start with https://')

d = load('lingualibre.json')
if d:
    A = d['audio']; status.append(f'Lingua Libre recordings: {len(A)}')
    for wid, a in A.items():
        need(a, ['url', 'speaker', 'license', 'page'], f'lingualibre {wid}')
        if a.get('license') not in ('CC BY-SA 4.0', 'CC BY-SA 3.0', 'CC BY 4.0', 'CC0'): problems.append(f'lingualibre {wid}: licence not allowed ({a.get("license")})')

d = load('tatoeba.json')
if d:
    S = d['sentences']; status.append(f'Tatoeba sentences: {len(S)}')
    for wid, s in S.items():
        need(s, ['fr', 'en', 'fr_id', 'en_id'], f'tatoeba {wid}')
        au = s.get('audio')
        if au: need(au, ['url', 'author', 'license'], f'tatoeba audio {wid}')
        if au and au.get('license') not in ('CC BY 4.0', 'CC BY 3.0', 'CC BY-SA 4.0', 'CC BY-SA 3.0', 'CC BY 2.0 FR', 'CC0'): problems.append(f'tatoeba {wid}: audio licence not allowed')

d = load('glossary.json')
if d:
    G = d['entries']; status.append(f'glossary entries: {len(G)}')
    if len(G) < 1500: problems.append(f'glossary: only {len(G)} entries, need 1500+')
    for form, e in list(G.items())[:50000]:
        if not e.get('en'): problems.append(f'glossary "{form}": missing en'); break

print('\n'.join(status))
print('PASS' if not problems else 'PROBLEMS:\n' + '\n'.join(problems[:200]))
sys.exit(1 if problems else 0)
