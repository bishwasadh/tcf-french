"""French text -> how to say it, for English readers and in Devanagari for Nepali readers.
Sounds come from espeak-ng (through piper-tts). Used by tools/build_phon.py."""
import re
from piper.phonemize_espeak import EspeakPhonemizer
_P = EspeakPhonemizer()
V = {'a': ('ah', 'आ', 'ा'), 'ɑ': ('ah', 'आ', 'ा'), 'e': ('ay', 'ए', 'े'), 'ɛ': ('eh', 'ए', 'े'), 'i': ('ee', 'इ', 'ि'), 'o': ('oh', 'ओ', 'ो'), 'ɔ': ('oh', 'ओ', 'ो'),
     'u': ('oo', 'उ', 'ु'), 'y': ('ü', 'यु', '्यु'), 'ø': ('uh', 'अ', ''), 'œ': ('uh', 'अ', ''), 'ə': ('uh', 'अ', ''),
     'ɑ̃': ('ahn', 'आँ', 'ाँ'), 'ɔ̃': ('ohn', 'ओँ', 'ोँ'), 'ɛ̃': ('an', 'एँ', 'ेँ'), 'œ̃': ('uhn', 'अँ', 'ँ')}
K = {'p': ('p', 'प'), 'b': ('b', 'ब'), 't': ('t', 'त'), 'd': ('d', 'द'), 'k': ('k', 'क'), 'g': ('g', 'ग'), 'ɡ': ('g', 'ग'), 'f': ('f', 'फ'), 'v': ('v', 'भ'), 's': ('s', 'स'),
     'z': ('z', 'ज़'), 'ʃ': ('sh', 'श'), 'ʒ': ('zh', 'झ़'), 'm': ('m', 'म'), 'n': ('n', 'न'), 'ɲ': ('ny', 'न्य'), 'ŋ': ('ng', 'ङ'), 'l': ('l', 'ल'), 'ʁ': ('r', 'र'), 'r': ('r', 'र'),
     'j': ('y', 'य'), 'w': ('w', 'व'), 'ɥ': ('w', 'व'), 'h': ('h', 'ह'), 'x': ('k', 'ख'), 'ð': ('th', 'द')}
def raw(text):
    return ' '.join(''.join(s) for s in _P.phonemize('fr', text))
# Words the engine reads wrongly (often as English): word -> its real sounds. Final -ct is silent in aspect, respect, suspect; "correct" is said the Québec way.
RIGHT = {k: v for l in '''ferment fɛʁm;août u;dos do;calgary kalɡaʁi;fils fis;roy ʁwa;bruns bʁœ̃;emprunts ɑ̃pʁœ̃;jouent ʒu;échouent eʃu;floues flu;flouer flue;consomment kɔ̃sɔm;roulent ʁul;paravent paʁavɑ̃;jeun ʒœ̃
ben bɛ̃;avant-hier avɑ̃tjɛʁ;aspect aspɛ;respect ʁɛspɛ;suspect syspɛ;suspects syspɛ;correct koʁɛk;feta feta;fun fɔn;muffin mɔfin;solder sɔlde;fjord fjɔʁd;camping kɑ̃piŋ;jogging dʒɔɡiŋ
shopping ʃɔpiŋ;lunch lœnʃ;puzzle pœzl;stress stʁɛs;anti-stress ɑ̃tistʁɛs;express ɛkspʁɛs;ferry fɛʁi;smoothie smuði;hull œl;duluth dylyt;jarry ʒaʁi;mary maʁi;montmorency mɔ̃moʁɑ̃si
sherbrooke ʃɛʁbʁuk;sainte-foy sɛ̃tfwa;wellington wɛliŋtɔn;winnipeg winipɛɡ
basketball baskɛtbɔl;football futbɔl;pull pyl;tee-shirt tiʃœʁt;t-shirt tiʃœʁt;volleyball vɔlebɔl;design dizajn;parking paʁkiŋ;bull byl;punk pœnk;poker pokɛʁ;stone ston;streaming stʁimiŋ;light lajt
country kuntʁi;footballeur futbɔlœʁ;troll tʁɔl;british bʁitiʃ;book buk;spot spɔt;ring ʁiŋ;coke kɔk;email imɛl;leadership lidœʁʃip;planning planiŋ;round ʁawnd;thriller sʁilœʁ;whisky wiski;rush ʁœʃ;steak stɛk
rallye ʁali;wallon walɔ̃;shop ʃɔp;body bɔdi;cookie kuki;lobby lɔbi;folk fɔlk;joker ʒokɛʁ;stream stʁim;timing tajmiŋ;feeling filiŋ;building bildiŋ;quick kwik;remake ʁimɛk;curry kyʁi;screen skʁin;shot ʃɔt
copyright kɔpiʁajt;running ʁœniŋ;yacht jɔt;must mœst;flow flo;holding ɔldiŋ;punch pœnʃ;string stʁiŋ;fitness fitnɛs;trading tʁɛdiŋ;wiki wiki;cake kɛk;overdose ovœʁdoz;same sam;joke dʒok;trust tʁœst;bowling boliŋ
swing swiŋ;bunker bunkɛʁ;discount diskawnt;méthane metan;cherry ʃɛʁi;ketchup kɛtʃœp;standing stɑ̃diŋ;strike stʁajk;lobbying lɔbiiŋ;viking vikiŋ;underground œndœʁɡʁawnd;living liviŋ;slow slo;gamer ɡɛmœʁ
scotch skɔtʃ;crowdfunding kʁawdfœndiŋ;oued wɛd;pressing pʁesiŋ;freelance fʁilɑ̃s;shooting ʃutiŋ;brunch bʁœnʃ;goal ɡol;plug plœɡ;smiley smajlɛ;grill ɡʁil;hobby ɔbi;wilaya vilaja;calife kalif;freestyle fʁistajl
pontife pɔ̃tif;winchester winʃɛstɛʁ;root ʁut;thrace tʁas;snowboard snobɔʁd;pitbull pitbul;boomerang bumʁɑ̃ɡ;dumping dœmpiŋ;follow fɔlo;mammouth mamut;éther etɛʁ;dancing dɑ̃siŋ;funky fœnki;rock'n'roll ʁɔkɛnʁɔl
récup ʁekyp;smoking smɔkiŋ;won wɔn;scrabble skʁabœl;groove ɡʁuv;liner lajnœʁ;tory tɔʁi;toast tost;karting kaʁtiŋ;kidnapping kidnapiŋ;piercing piʁsiŋ;sponsoring spɔ̃sɔʁiŋ;insipide ɛ̃sipid;dressing dʁɛsiŋ
maghrébin maɡʁebɛ̃;éthanol etanɔl;curling kœʁliŋ;habitions abitjɔ̃
laid lɛ;tofu tofu;goyave ɡojav;jean dʒin;jeans dʒin;badminton badmintɔn;single siŋɡœl;derby dɛʁbi;cocktail kɔktɛl;barbecue baʁbəkju;mas ma;designer dizajnœʁ;scooter skutœʁ;bacon bekɔn;spencer spɛnsœʁ;handball ɑ̃dbal
chut ʃyt;dilemme dilɛm;suspens syspɑ̃;ace ɛs;hit it;mile majl;tempo tɛmpo;chantilly ʃɑ̃tiji;gentleman dʒɛntlœman;ciao tʃao;skate skɛt;djihad dʒiad;fœtus fetys;joug ʒu;haïtien aisjɛ̃;beurk bœʁk;ouïe wi;barman baʁman
millet mijɛ;raz ʁa;capillaire kapilɛʁ;libyen libjɛ̃;psyché psiʃe;cognitif kɔɡnitif;summum sɔmɔm;skipper skipœʁ;yin jin;dual dɥal;hardware aʁdwɛʁ;dandy dɑ̃di;kiwi kiwi;flamenco flamɛnko;prouesse pʁuɛs;waters watɛʁ
pizza pidza;dipesh dipɛʃ;gilles ʒil;gurung ɡuʁuŋ;kayak kajak;leïla leila;remerciements ʁəmɛʁsimɑ̃;rai ʁaj;rajesh ʁaʒɛʃ;sunil sunil;l'est lɛst;cantons-de-l'est kɑ̃tɔ̃dəlɛst;emmène ɑ̃mɛn;eut y;faisons-nous fəzɔ̃nu;foot fut;haddad adad;hindi indi;oublierai ubliʁe;n'oublierai nubliʁe;vérifiera veʁifiʁa;porc pɔʁ;vingt-huit vɛ̃tyit;benjamin bɛ̃ʒamɛ̃;tournevis tuʁnəvis;miam mjam;album albɔm;agenda aʒɛ̃da;anaïs anais;caoutchouc kautʃu;clown klun;clowns klun;cool kul;couscous kuskus;alcool alkɔl;emmènerai ɑ̃mɛnʁe;gym ʒim;garderais ɡaʁdəʁɛ;paiera pɛʁa;pizzas pidza;pouding pudiŋ
ressemblait ʁəsɑ̃blɛ;s'asseoir saswaʁ;sculpture skyltyʁ;sculptures skyltyʁ;stricts stʁikt;félix feliks;vietnam vjɛtnam;zoo zo;zoos zo;eh e;deuxièmement døzjɛmmɑ̃;soixantaine swasɑ̃tɛn;cerf-volant sɛʁvɔlɑ̃;cerfs-volants sɛʁvɔlɑ̃;faisiez fəzje
anorexie anoʁɛksi;speaker spikœʁ;contresens kɔ̃tʁəsɑ̃s;cutter kœtœʁ'''.replace('\n', ';').split(';') for k, v in [l.split(' ')]}
bare = lambda s: re.sub('[ˈˌː-]', '', s)
WRONG = {k: bare(raw(k)) for k in RIGHT}
RESPELL = [(r'\bquatre-vingt-', 'quatre-vin-'),          # the t is silent in 81 to 99
           (r'(?i)\ballons-y\b', 'allon-zi'), (r'(?i)\bvas-y\b', 'va-zi'), (r'(?i)\bsent-il\b', 'san-til'), (r'(?i)\b(\w*(?:r|vien))[td]-(il|elle|on)\b', r'\1-t\2'), (r'(?i)\bdix-neuf (?=heures|ans)', 'diz-neuf '),      # y was read as the name of the letter
           (r'\bneuf heures\b', 'neuve heures'), (r"\b(heure|minute|habite|commence|cour|dor|avantage|personne|pomme)s (?=[aeiouyàéêh])", r'\1 ')]     # no z sound is carried over here
DROPPED = {}                                             # sounds left out because no table below knows them: must stay empty
def ipa(text):
    t = text
    for a, b in RESPELL: t = re.sub(a, b, t)
    s = raw(t)
    for k in RIGHT:
        if re.search(r'(?<![\w-])' + re.escape(k) + r'(?![\w-])', text.lower()):
            s = ''.join(RIGHT[k] if bare(x) == WRONG[k] else x for x in re.split(r'([\s?!.,;:…«»"]+)', s))
    return s
def units(word):
    word = word.replace('ː', '').replace('-', '').replace('ˌ', '').replace('ˈ', '')
    out, i = [], 0
    while i < len(word):
        c = word[i]
        if i + 1 < len(word) and word[i + 1] == '\u0303': c += '\u0303'; i += 1
        i += 1
        if c in V: out.append(('V', c))
        elif c in K: out.append(('K', c))
        elif c not in 'ʲ\u0303': DROPPED.setdefault(c, set()).add(word)
    return out
def english(word):
    u = units(word); n = len(u)
    if not u: return ''
    vs = [i for i, x in enumerate(u) if x[0] == 'V']
    if not vs: return ''.join(K[c][0] for _, c in u)
    cuts = []                                   # syllable starts: one consonant (or consonant + l/r/glide) goes with the next vowel
    for a, b in zip(vs, vs[1:]):
        gap = b - a - 1; s = b
        if gap >= 1: s = b - 1
        if gap >= 2 and u[b - 1][1] in 'lʁrjwɥ' and u[b - 2][1] not in 'lʁrjwɥmnɲ': s = b - 2
        if gap >= 2 and u[b - 1][1] in 'jwɥ' and u[b - 2][1] in 'lʁrmnɲ': s = b - 3 if gap >= 3 and u[b - 2][1] in 'lʁr' and u[b - 3][1] in 'pbtdkɡgfv' else b - 2      # em-ploi, en-droit, ma-té-riel, pa-nier: the r, l, m or n goes with the next vowel ("pahn-yay" would read as a nasal sound)
        if gap == 1: s = b - 1
        cuts.append(s)
    syl, st = [], 0
    for c in cuts + [n]: syl.append(u[st:c]); st = c
    r = [''.join((V if t == 'V' else K)[c][0] for t, c in s) for s in syl]
    r[-1] = r[-1].upper().replace('Ü', 'Ü')
    return '-'.join(r)
def nepali(word):
    u = units(word); s = ''
    for i, (t, c) in enumerate(u):
        if t == 'K':
            nxt = u[i + 1] if i + 1 < len(u) else None
            s += K[c][1]
            if nxt is None or nxt[0] == 'K': s += '्' + ('\u200d' if c in 'ʁr' and nxt else '')
            elif c in 'ʁr' and nxt[1] == 'y': s += '्\u200dयु'; u[i + 1] = ('S', '')
        elif t == 'V': s += V[c][2] if i and u[i - 1][0] == 'K' else V[c][1]
    return s
def say(text, sep=' '):
    if text == 'y': return 'EE', 'इ'          # the word y (there), not the letter
    parts = [w for w in re.split(r'[\s?!.,;:…«»"]+', ipa(text)) if units(w)]
    return sep.join(filter(None, map(english, parts))), sep.join(filter(None, map(nepali, parts)))
