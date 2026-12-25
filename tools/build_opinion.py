"""Builds data/v2/opinion.json ("Give your opinion", speaking task 3) from tools/opinion-src.txt. Run: python3 tools/build_opinion.py
Checks that every question has four words and two sides, and every side one opinion, three reasons with an example, the other side, an end and two questions back.
The "how to say it" lines are put together in the app from the words (nepBy in js/say.js), so only words that are missing go into phon.json."""
import json, os, re, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(R, 'tools'))
import phon_join, phon_rules
src = [l.rstrip() for l in open(os.path.join(R, 'tools', 'opinion-src.txt'), encoding='utf-8') if l.strip() and not l.startswith('//')]
T, more, helps, bad, cur, side, part, group = [], [], [], [], None, None, '', ''
def cut(s, n, what):
    x = [y.strip() for y in s.split(' | ')]
    if len(x) != n or not all(x): bad.append(f'{what}: {n} parts, not {len(x)}: {s[:70]}')
    return x
for l in src:
    where = f"{cur['id'] if cur else part} {side['k'] if side else ''}".strip()
    if l in ('# more', '# help'): part, cur, side = l[2:], None, None
    elif l.startswith('* '): group = l[2:]
    elif l.startswith('# '):
        i, fr, en, ab = cut(l[2:], 4, l); cur = dict(id=i, g=group, title=fr, title_en=en, about=ab, q=[], words=[], sides=[]); side = None; T.append(cur)
    elif cur is None: (more if part == 'more' else helps).append(cut(l, 4 if part == 'more' else 2, part))
    elif l[0] == '?': cur['q'] = cut(l[1:], 2, where)
    elif l[:2] == 'w ': cur['words'].append(cut(l[2:], 2, where))
    elif l[0] == '@': k, fr, en = cut(l[1:].strip(), 3, where); side = dict(k=k, say=[fr, en], pos=[], r=[], but=[], end=[], ask=[]); cur['sides'].append(side)
    elif l[0] == '=': side['pos'] = cut(l[1:], 2, where)
    elif l[0] == '-': a, b = l[1:].split(' || '); side['r'].append(cut(a, 2, where) + cut(b, 2, where))
    elif l[0] == '~': side['but'] = cut(l[1:], 2, where)
    elif l[0] == '.': side['end'] = cut(l[1:], 2, where)
    elif l[0] == '!': side['ask'].append(cut(l[1:], 4, where))
    else: bad.append('what is this? ' + l)
say, W = [], lambda s: len(s.split())
for t in T:
    if len(t['words']) != 4 or len(t['q']) != 2 or [s['k'] for s in t['sides']] != ['yes', 'no']: bad.append(f"{t['id']}: a question, four words and two sides")
    say += [t['q'][0]] + [w for w, _ in t['words']]
    for s in t['sides']:
        n = f"{t['id']} {s['k']}"
        if not (s['pos'] and len(s['r']) == 3 and s['but'] and s['end'] and len(s['ask']) == 2): bad.append(n + ': something is missing')
        for fr, en, ex, exen in s['r']:
            if fr[0].isupper() and not fr.startswith('Internet') or en[0].isupper() and not en.startswith('I'): bad.append(f'{n}: a reason starts with a small letter: {fr}')
            if not ex.startswith('Par exemple, ') or not exen.startswith('For example, '): bad.append(f'{n}: an example starts with Par exemple: {ex}')
            say += ["D'abord, " + fr, 'En plus, ' + fr, 'Enfin, ' + fr, ex]
        if not re.match(r"(C'est vrai qu|Bien sûr, )", s['but'][0]) or ', mais ' not in s['but'][0]: bad.append(n + ': the other side starts with C\'est vrai or Bien sûr and has a mais')
        if not re.match(r'(Pour conclure|En conclusion), ', s['end'][0]): bad.append(n + ': the end')
        for x in [s['pos'][0], s['but'][0], s['end'][0]] + [y for r in s['r'] for y in (r[0], r[2])]:
            if W(x) > 21: bad.append(f'{n}: {W(x)} words are too many to say: {x}')
        for q in s['ask']:
            if not q[0].endswith('?') or W(q[2]) > 24: bad.append(f'{n}: question or answer: {q[0]} {W(q[2])}')
        say += [s['say'][0], s['pos'][0], s['but'][0], s['end'][0]] + [y for q in s['ask'] for y in (q[0], q[2])]
say += [y for m in more for y in (m[0], m[2])] + [h for h, _ in helps]
for x in say:
    if re.search(r"’|  |[a-zé][?!:;]", x): bad.append('sign or space: ' + x)
if len({t['id'] for t in T}) != 24 or len(T) != 24 or len({t['about'] for t in T}) != 24 or not all(t['g'] for t in T) or len(more) != 5 or len(helps) != 8: bad.append('24 questions in groups, 5 that fit every topic, 8 sentences that help')
if bad: print('PROBLEMS:\n' + '\n'.join(bad)); sys.exit(1)
json.dump({'topics': T, 'more': more, 'help': helps}, open(os.path.join(R, 'data/v2/opinion.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(f"PASS opinion.json: {len(T)} questions, {sum(len(t['sides']) for t in T)} sides, {len(set(say))} sentences to say")
F = os.path.join(R, 'data/v2/phon.json'); before = json.load(open(F, encoding='utf-8'))['t']
new, missing = phon_join.add(say)
if missing: print('new words:', ' '.join(sorted(missing))); phon_rules.fill(missing); new, missing = phon_join.add(say)
ph = json.load(open(F, encoding='utf-8')); ph['t'] = before
json.dump(ph, open(F, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('no sound known for: ' + str(missing) if missing else 'every word has a sound')
