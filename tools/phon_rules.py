"""French spelling -> sounds by rule, for words that phon.json does not know yet and when the sound engine (piper-tts) is not there.
Measured against the 7,000 words the engine has read: run python3 tools/phon_rules.py to see how many come out the same (95.6%).
After tools/build_glossary.py: python3 tools/phon_rules.py add. tools/build_phon.py (with piper-tts) makes them all again from the engine.
sounds(word, lemma) gives the IPA line, line(word, lemma) gives [English style, Devanagari] in the writing of phon.py."""
import json, os, re, sys, types
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
try: import phon
except ModuleNotFoundError:      # phon.py asks for piper-tts; its writing part works without
    m = types.ModuleType('piper.phonemize_espeak'); m.EspeakPhonemizer = lambda: types.SimpleNamespace(phonemize=lambda lang, t: [['']]); sys.modules['piper'] = types.ModuleType('piper'); sys.modules['piper.phonemize_espeak'] = m
    import phon
VO = 'aàâäeéèêëiîïoôöuùûüyœ'; C = f'[^{VO}\\W]'; NV = f'(?![{VO}hnm])'; END = '(?:e?s?$)'
VERB = re.compile(r'(?:er|ir|re|oir)$')
HARD = 'mer fer hiver cher amer hier enfer fier ver cancer super laser hamster cuiller éther revolver poker leader'.split()      # -er is said "air"
ILL = re.compile(r'(?:v|tranqu|dist|osc|vac|_m)ill')      # "eel", not "ee-y"
RULES = [(re.compile(p), s) for p, s in [
    (r'ompt', 'ɔ̃t'), (r'ingt', 'ɛ̃t'), (r'(?<=cond)amn', 'an'),
    (r'eaux?', 'o'), (r'aux$', 'o'), (r'aud$|aut$|auds$|auts$', 'o'), (r'au', 'o'),
    (r'(?<=[cg])ueill?', 'œj'), (r'ouill', 'uj'), (r'ouil$', 'uj'), (r'(?:euill|ueill|œill)', 'œj'), (r'(?:euil|ueil|œil)', 'œj'), (r'eill', 'ɛj'), (r'eil(?=s?$)', 'ɛj'), (r'aill', 'aj'), (r'ail(?=s?$)', 'aj'), (r'uill', 'yij'),
    (r'ouin', 'wɛ̃'), (r'oin' + NV, 'wɛ̃'), (r'oy(?=[' + VO + '])', 'waj'), (r'o[iîy]', 'wa'), (r'ou(?=[' + VO.replace('e', '') + '])', 'w'), (r'ou(?=e[^su$])', 'w'), (r'o[uùû]', 'u'),
    (r'(?<=^p)ays', 'ɛiz'), (r'ay(?=[' + VO + '])', 'ɛj'), (r'uy(?=[' + VO + '])', 'yij'), (r'ey(?=[' + VO + '])', 'ɛj'),
    (r'(?:ain|aim|ein|eim)' + NV, 'ɛ̃'), (r'yen' + NV, 'jɛ̃'), (r'ien(?=s?$|dr|dra|[gst])' + NV, 'jɛ̃'), (r'éen(?=s?$)', 'eɛ̃'), (r'(?:in|im|în|yn|ym|ïn)' + NV, 'ɛ̃'), (r'(?:an|am|en|em|ân)' + NV, 'ɑ̃'), (r'(?:on|om)' + NV, 'ɔ̃'), (r'(?:un|um)' + NV, 'œ̃'),
    (r'emm(?=ent?$)', 'am'), (r'emm(?=[a])', 'am'), (r'enn(?=uy|iv)', 'ɑ̃n'), (r'emm(?=[êeé]n)', 'ɑ̃m'),
    (r'(?:œu|eu|eû)', 'œ'), (r'œ', 'e'), (r'aî|ai|ei|aë', 'ɛ'), (r'aï', 'ai'), (r'aü', 'ay'), (r'[èêë]', 'ɛ'), (r'é', 'e'), (r'[aàâä]', 'a'), (r'[oôö]', 'o'),
    (r'ch(?=[rln]|olog|ol[eé]|est|iatr)', 'k'), (r'sh', 'ʃ'), (r'sch', 'ʃ'), (r'(?<=psy)ch', 'k'), (r'ch', 'ʃ'), (r'ph', 'f'), (r'th', 't'), (r'rh', 'ʁ'), (r'gn(?=[' + VO + '])(?!es?$)', 'nj'), (r'gn', 'ɲ'), (r'gu(?=is[tm])', 'ɡy'), (r'g(?=ueil)', 'ɡ'), (r'gu(?=ai|[eéèêiîy])', 'ɡ'), (r'geu', 'ʒœ'), (r'ge(?=[aoâôu])', 'ʒ'), (r'gg(?=[eéèi])', 'ɡʒ'), (r'gg', 'ɡ'), (r'g(?=[eéèêiîy])', 'ʒ'), (r'g', 'ɡ'),
    (r'cc(?=[eéèêiîy])', 'ks'), (r'cc?(?=ueil)', 'k'), (r'cc|cqu|ck', 'k'), (r'sc(?=[eéèêiîy])', 's'), (r'c(?=[eéèêiîyœ])|ç', 's'), (r'c', 'k'), (r'qu|q', 'k'),
    (r'(?<=s)ti(?=on)', 'tj'), (r'mn(?=[eé](?:e?s?|r|z|nt)?$)', 'n'), (r'ti(?=on(?!s$)|ons?$|onn|ell?e?s?$|eux|euse|aire|al|aux|en[ct])', 'sj'), (r'ss', 's'), (r'xc(?=[eéèi])', 'ks'), (r'x', 'ks'), (r'j', 'ʒ'), (r'h', ''), (r'w', 'w'), (r'z', 'z'),
    (r'bb', 'b'), (r'dd', 'd'), (r'ff', 'f'), (r'll', 'l'), (r'mm', 'm'), (r'nn', 'n'), (r'pp', 'p'), (r'rr', 'ʁ'), (r'tt', 't'), (r'r', 'ʁ'), (r's', 's'), (r'([bdfklmnptv])', None)]]
SOUND = 'aeɛiouyœə\u0303'
def part(w, lemma):
    verb = bool(VERB.search(lemma or '')) and lemma != w
    if verb and re.search('(?<!a)ient$', w) and lemma.endswith('enir'): w = w[:-1]
    elif verb and re.search(r'.ai$', w): w = w[:-2] + 'é'
    elif w.endswith('ent') and verb: w = w[:-3] if re.search(r'(?:[aeoi]i|[uo]y)ent$', w) else w[:-3] + 'e'
    if re.search(r'.er$', w) and w not in HARD: w = w[:-2] + 'é'
    w = re.sub(r'ers$', 'és', w) if re.search(r'(?:[iy]|g|ch|ul)ers$', w) else w
    w = re.sub(r'ez$', 'é', w); w = re.sub(r'(?<=[a-zà-ÿ]{2})ed$', 'é', w); w = re.sub(r'(?<=.)et(s?)$', r'èt\1', w); w = re.sub(r'^(les|des|mes|tes|ses|ces|est)$', 'é', w)
    w = re.sub(r'(?<=[a-zà-ÿœ])(?:mpts|mpt|ps|pt|pts|ts|ds|gs|t|d|s|x|z|p)$', lambda m: 'm' if m[0].startswith('m') else '', w) if not re.search(r'(?:[^aeio]us|is|as|os|xt|ct|st|[ia]x|ept)$', w) or re.search(r'(?:ais|ois|uis|[bdfglmnprtv]is|as|os|oix|aix|eux|ix)$', w) or verb else w
    w = re.sub(r'(?:ngt?|nc)$', 'n', w)
    out, i = '', 0
    while i < len(w):
        ch = w[i]; rest = w[i:]; prev = w[i - 1] if i else ''; nxt = w[i + 1] if i + 1 < len(w) else ''
        if ch == 'i' and rest.startswith('ill') and prev and prev not in VO:
            flat = ILL.search(('_' + w)[max(0, i - 6):i + 4]); out += 'il' if flat else 'ij'; i += 3; continue
        if ch == 's' and nxt != 's' and prev and prev in VO and nxt and nxt in VO: out += 'z'; i += 1; continue
        if ch == 'x' and prev == 'e' and (i == 1 or w[:4] == 'inex') and nxt in VO + 'h': out += 'ɡz'; i += 1; continue
        if ch == 'e':
            if len(rest) == 1: i += 1; continue
            m = re.match(r'e(?:' + '|'.join(['eau', 'eu', 'ei', 'en', 'em', 'emm', 'enn', 'ey', 'ein'])[0:0] + ')?', rest)
            hit = next((s for p, s in RULES[:50] if (k := p.match(rest)) and k[0][0] == 'e'), None)
            if not hit:
                if re.match(r'e(?:chn|([bcdfglmnprstvz])\1|x|[lrsbcpmnfgt][bcçdfgjkmnpqstvxz]|r[lr]|s[lr])', rest) and not re.match(r'e(?:ch(?!n)|ph|th|gn|cr)', rest) or re.match(r'e[lrcfptm]$', rest) or re.match(r'e[lrcfn](?:s|t)?$', rest): out += 'e' if re.match(r'e(?:ff|ss|sc[eéi]|ll[^e]|rr[^e]|xx)', rest) and i == 0 else 'ɛ'
                elif re.search(f'[{SOUND}][^{SOUND}\u0303]$', out) and re.match(f'e(?:[bcdfgjklmnpqstvz][rl]?|ch|qu|ss|r)[{VO}]', rest) and not re.match('e[lmnr]i[eo]', rest): pass      # facil(e)ment, sam(e)di: not said between two single consonants
                else: out += 'ə'
                i += 1; continue
        if ch in 'iîïy':
            hit = next((1 for p, s in RULES if p.match(rest) and p.match(rest)[0][0] == ch and len(p.match(rest)[0]) > 1), None)
            if not hit:
                if nxt and nxt in VO.replace('y', '') and not (nxt == 'e' and re.match(r'.es?$', rest)): out += ('i' if re.search(r'[bcdfgptv][lr]$', w[:i]) else 'j' if prev else 'i')
                else: out += 'i'
                i += 1; continue
        if ch in 'uùûü':
            hit = re.match(r'ueil', rest) or re.match(r'u(?:n|m)' + NV, rest) or re.match(r'uill|uy[' + VO + ']', rest)
            if not hit:
                out += 'y'
                i += 1; continue
        for p, s in RULES:
            m = p.match(w, i)
            if m: out += m[0] if s is None else s; i = m.end(); break
        else: i += 1
    return out
def sounds(w, lemma=''):
    w = w.lower().replace('’', "'"); keep = phon.RIGHT.get(w)
    if keep: return keep
    m = re.match(r'(.+?)(?:-t)?-(il|elle|on|ils|elles)$', w)
    if m and not m[1].endswith('-ce'): a = part(m[1], lemma); return (a if re.search('e(?:nt)?$', m[1]) else a.rstrip('t')) + 't' + part(m[2], '')
    return ''.join('lə' if x == 'le' else part(x, lemma if '-' not in w else '') for x in re.split(r"[-']", w) if x)
KNOWN = {}
ODD = dict(x.split(' ') for x in 'remettent ʁəmɛt;soignent swaɲ;veulent-ils vœltil;montrent-ils mɔ̃tʁətil;ment mɑ̃;mentions mɑ̃tjɔ̃;orienté ɔʁjɑ̃te;quelques-uns kɛlkəzœ̃;inexacts inɛɡza;gang ɡaŋ;chum tʃɔm;yogourt joɡuʁ;prêts-à-cuisiner pʁɛtakyizine'.split(';'))      # words that no rule gets right
ODD.update({k: phon.RIGHT[k] for k in "pizza dipesh gilles gurung kayak leïla remerciements rai rajesh sunil l'est cantons-de-l'est emmène eut faisons-nous foot haddad hindi oublierai n'oublierai vérifiera porc vingt-huit benjamin tournevis miam album agenda anaïs caoutchouc clown clowns cool couscous alcool emmènerai gym garderais paiera pizzas pouding ressemblait s'asseoir sculpture sculptures stricts félix vietnam zoo zoos eh deuxièmement soixantaine cerf-volant cerfs-volants faisiez".split()})
def same(w, lemma):
    "Other forms of the word that sound the same (parle, parles, parlent): the engine may have read one of them."
    out = [w[:-1]] if re.search('[sx]$', w) and len(w) > 3 else []
    if VERB.search(lemma or '') and len(w) > 4 and not w.endswith('ai'):
        if re.search(r'(?<!ai)(?<!oi)(?<!ui)(?<!i)ent$', w): out += [w[:-2], w[:-2] + 's']
        for E in (('é', 'ée', 'és', 'ées', 'er', 'ez'), ('ais', 'ait', 'aient'), ('i', 'ie', 'is', 'ies', 'it'), ('u', 'ue', 'us', 'ues', 'ut'), ('e', 'es')):
            for e in E:
                if w.endswith(e) and len(w) > len(e) + 1: out += [w[:-len(e)] + x for x in E if x != e and not (e in ('is', 'us', 'it', 'ut') and x in ('ie', 'ue') and False)]
    elif re.search('é(e|s|es)?$', w): out += [re.sub('é(e|s|es)?$', x, w) for x in ('é', 'ée', 'és', 'er')]
    return [x for x in out if x != w]
def line(w, lemma='', use=True):
    w = w.lower()
    if use:
        for x in same(w, lemma):
            if x in KNOWN: return KNOWN[x]
    s = ODD.get(w) or sounds(w, lemma); return [phon.english(s), phon.nepali(s)]
def fill(more=()):
    "Adds a sound line to phon.json for every word of the glossary that has none, and for the words in more."
    P = os.path.join(R, 'data/v2/phon.json'); ph = json.load(open(P, encoding='utf-8')); G = json.load(open(os.path.join(R, 'data/v2/glossary.json'), encoding='utf-8'))['entries']
    KNOWN.update(ph['w']); new = {k: line(k, G[k]['lemma']) for k in G if k not in ph['w'] and len(k) > 1 and not re.search(r'\d', k)}; new.update({k: line(k) for k in more if k not in ph['w'] and k not in new})
    assert all(a and b for a, b in new.values()), [k for k, v in new.items() if not all(v)]
    ph['w'].update(new); json.dump(ph, open(P, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':')); return len(new)
if __name__ == '__main__' and sys.argv[1:] == ['add']: print(fill(), 'words got a sound line')
elif __name__ == '__main__':
    J = lambda f: json.load(open(os.path.join(R, 'data/v2', f), encoding='utf-8')); G = J('glossary.json')['entries']; W = J('phon.json')['w']; bad = []; n = 0
    for k, v in W.items():
        if k not in G or len(k) < 2 or "'" in k: continue
        n += 1
        try: x = line(k, G[k]['lemma'], False)
        except Exception as e: x = ['!' + repr(e), '']
        if x[0].replace('-', '') != v[0].replace('-', ''): bad.append((k, G[k]['lemma'], v[0], x[0]))
    print(f'{n - len(bad)} of {n} the same, {100 * (n - len(bad)) / n:.1f}%')
    if len(sys.argv) > 1:
        import random; random.Random(int(sys.argv[1])).shuffle(bad)
        for b in bad[:90]: print(*b)
    if len(sys.argv) > 1:
        KNOWN.update(W); new = [k for k in G if k not in W and len(k) > 1]; print(len(new), 'words of the glossary have no sound yet')
        for k in new: v = line(k, G[k]['lemma']); print(k, *v, '' if any(x in W for x in same(k, G[k]['lemma'])) else '*', sep=' ')
