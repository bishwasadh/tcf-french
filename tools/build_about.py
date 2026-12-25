"""Builds data/v2/about.json ("Talk about yourself", speaking task 1) from tools/about-src.txt. Run: python3 tools/build_about.py
Checks that every topic has 3 questions, 7 lines and 2 follow-ups, that English and French have the same gaps, and adds the "how to say it" lines."""
import collections, json, os, re, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(R, 'tools'))
import phon_join, phon_rules
src = [l.rstrip() for l in open(os.path.join(R, 'tools', 'about-src.txt'), encoding='utf-8') if l.strip() and not l.startswith('//')]
after = {l['id'] for l in json.load(open(os.path.join(R, 'data/v2/zero.json'), encoding='utf-8'))['lessons']}
T, helps, bad, cur = [], [], [], None
cut = lambda s: [x.strip() for x in s.split(' | ')]
def slots(fr):
    out = []
    def one(m): out.append([[x.strip() for x in (o.split('=', 1) if '=' in o else (o, o))] for o in m[1].split('|')]); return '{%d}' % len(out)
    return re.sub(r'\{([^{}]*)\}', one, fr), out
for l in src:
    if l.startswith('# '):
        if l == '# help': cur = None; continue
        i, fr, en, want, aft = (cut(l[2:] + ' ') + [''])[:5]; aft = aft.strip('| ')
        if aft and aft not in after: bad.append(f'{i}: no lesson {aft}')
        cur = dict(id=i, title=fr, title_en=en, want=want.rstrip(' |'), after=aft, ask=[], lines=[], more=[]); T.append(cur)
    elif cur is None: helps.append(cut(l))
    elif l[0] == '?': cur['ask'].append(cut(l[1:]))
    elif l[0] == '>': cur['more'].append(cut(l[1:]))
    elif l[0] in '-+':
        # the choices also use |, so they are taken out first
        body = l[1:].strip(); hold = []; body = re.sub(r'\{[^{}]*\}', lambda m: hold.append(m[0]) or f'\0{len(hold) - 1}\0', body); goal, fr, en = cut(body)
        back = lambda s: re.sub('\0(\\d+)\0', lambda m: hold[int(m[1])], s); fr, S = slots(back(fr)); en = back(en)
        en = en.replace('{}', '{1}'); need = sorted(set(re.findall(r'\{(\d)\}', en)))
        if need != [str(k + 1) for k in range(len(S))]: bad.append(f"{cur['id']}: {goal}: the gaps of the English do not fit")
        for s in S:
            if not 3 <= len(s) <= 6 or len({x[0] for x in s}) != len(s): bad.append(f"{cur['id']}: {goal}: 3 to 6 different choices")
        cur['lines'].append(dict(goal=goal, fr=fr, en=en, s=S, **({'more': 1} if l[0] == '+' else {})))
    else: bad.append('what is this? ' + l)
fill = lambda t, S, pick: re.sub(r'\{(\d)\}', lambda m: S[int(m[1]) - 1][pick(int(m[1]) - 1)][0], t)
say = []
for t in T:
    if len(t['ask']) != 3 or any(len(x) != 2 for x in t['ask']): bad.append(f"{t['id']}: 3 questions")
    if len(t['lines']) != 7 or sum('more' in x for x in t['lines']) != 1: bad.append(f"{t['id']}: 6 lines and one longer one, not {len(t['lines'])}")
    if len(t['more']) != 2 or any(len(x) != 4 for x in t['more']): bad.append(f"{t['id']}: 2 questions that follow")
    for x in t['lines']:
        f = fill(x['fr'], x['s'], lambda k: 0)
        if len(f.split()) > 22: bad.append(f"{t['id']}: too long: {f}")
        # every choice is said at least once, so every word gets its sound; the app puts the lines together itself (js/say.js)
        say += [fill(x['fr'], x['s'], lambda k, n=n: min(n, len(x['s'][k]) - 1)) for n in range(max(map(len, x['s'])))]
    say += [q for q, _ in t['ask']] + [y for a in t['more'] for y in (a[0], a[2])]
say += [a for a, _ in helps]
if len({t['id'] for t in T}) != len(T) or len({t['want'] for t in T}) != len(T): bad.append('double id or double "what the examiner wants to know"')
if len(helps) != 6: bad.append('6 sentences that help')
if bad: print('PROBLEMS:\n' + '\n'.join(bad)); sys.exit(1)
json.dump({'topics': T, 'help': helps}, open(os.path.join(R, 'data/v2/about.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(f"PASS about.json: {len(T)} topics, {sum(len(t['lines']) for t in T)} lines, {sum(len(s) for t in T for x in t['lines'] for s in x['s'])} choices, {len(say)} sentences to say")
fixed = [q for t in T for q, _ in t['ask']] + [y for t in T for a in t['more'] for y in (a[0], a[2])] + [a for a, _ in helps]
F = os.path.join(R, 'data/v2/phon.json'); old = set(json.load(open(F, encoding='utf-8'))['t'])
new, missing = phon_join.add(say)
if missing: phon_rules.fill(missing); new, missing = phon_join.add(say)
# Only the questions and answers that never change keep a line of their own. The learner's own lines are put together in the app from their words (nepBy in js/say.js).
ph = json.load(open(F, encoding='utf-8')); ph['t'] = {k: v for k, v in ph['t'].items() if k in old or k in fixed}; new = len(ph['t']) - len(old)
json.dump(ph, open(F, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(f'phon.json: {new} new lines' + (f', no sound known for: {missing}' if missing else ''))
