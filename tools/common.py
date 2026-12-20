import json, random, hashlib, os
DATA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data') + os.sep
def shuffle_item(it):
    """Shuffle answer choices deterministically (seeded by id) so the right answer isn't always in the same spot."""
    n = len(it['ch']); order = list(range(n))
    random.Random(int(hashlib.md5(it['id'].encode()).hexdigest(), 16)).shuffle(order)
    it['ch'] = [it['ch'][i] for i in order]; it['why'] = [it['why'][i] for i in order]
    it['a'] = order.index(it['a'])
    return it
def L(lvl, acc, tag, script, q, ch, a, ev, why, title=None):
    lines = []
    for part in script.split('|'):
        sp, txt = part.split(':', 1)
        lines.append([sp.strip(), txt.strip()])
    assert len(ch) == 4 and len(why) == 4, q
    assert all(0 <= e < len(lines) for e in ev), q
    d = dict(lvl=lvl, acc=acc, tag=tag, lines=lines, q=q, ch=ch, a=a, ev=ev, why=why)
    if title: d['title'] = title
    return d
def R(lvl, kind, tag, text, q, ch, a, ev, why, title=None):
    assert ev in text, (q, ev)
    assert len(ch) == 4 and len(why) == 4, q
    d = dict(lvl=lvl, kind=kind, tag=tag, text=text, q=q, ch=ch, a=a, ev=ev, why=why)
    if title: d['title'] = title
    return d
def finish(items, prefix):
    out = []
    for i, it in enumerate(items, 1):
        it = dict(id=f'{prefix}{i:03d}', **it)
        out.append(shuffle_item(it))
    return out
def dump(path, obj):
    with open(path, 'w', encoding='utf-8') as f: json.dump(obj, f, ensure_ascii=False, indent=1)
