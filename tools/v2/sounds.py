"""Build pairs for listening practice. Pronunciation can vary by region."""
import json
from pathlib import Path

GROUPS = [
    ("u/ou", "For u, say ee with rounded lips. For ou, round your lips for oo.",
     "rue|roue;tu|tout;su|sous;lu|loup;vu|vous;du|doux;bu|boue;fut|fou;pu|poux;sur|sourd;pur|pour;jus|joue;dessus|dessous"),
    ("an/on", "Both are nasal. For an, open the mouth more; for on, round the lips.",
     "banc|bon;temps|ton;vent|vont;rang|rond;sans|son;dent|don;lent|long;pan|pont;gant|gond"),
    ("an/in", "Both are nasal. For in, raise the front of the tongue more.",
     "banc|bain;vent|vin;rang|rein;sans|saint;dent|daim;lent|lin;pan|pain;temps|teint;gant|gain;blanc|blin"),
    ("on/in", "For on, round the lips. For in, keep them less rounded.",
     "bon|bain;ton|teint;vont|vin;rond|rein;son|sain;don|daim;pont|pain;long|lin;mon|main;nom|nain"),
    ("é/è", "For é, keep the mouth more closed. For è, open it a little more.",
     "été|était;mes|mais;des|dès;pré|prêt;fée|fait;nez|naît;clé|claie;chanté|chantait;parlé|parlait;donné|donnait"),
    ("eu/ou", "For eu, keep the tongue forward with rounded lips. For ou, move it back.",
     "peu|poux;feu|fou;deux|doux;queue|cou;ceux|sous;leur|lourd;peur|pour;beurre|bourg;jeu|joue"),
    ("r/l", "For French r, use the back of the tongue. For l, touch the ridge behind the teeth.",
     "riz|lit;rue|lue;roue|loup;rat|la;ratte|latte;rame|lame;raie|lait;rare|lard;robe|lobe;roux|loup"),
    ("final consonant", "Listen for the final consonant in the second word. In the first it is silent.",
     "petit|petite;gros|grosse;bas|basse;froid|froide;chaud|chaude;vert|verte;fort|forte"),
]

EXCLUDE = {"blanc|blin"}
EXTRA = {
    "u/ou": "bûche|bouche;bulle|boule",
    "an/on": "banc|bon",
    "an/in": "paon|pain;rang|rein",
    "eu/ou": "vœu|vous",
    "r/l": "car|cale;bar|balle;mare|malle;gare|gale",
}

# What each word means, so a beginner knows it is a real word. Shown on the "Sound pairs" screens.
MEAN = dict(x.split("=") for x in """rue=street;roue=wheel;tu=you (one friend);tout=all, everything;su=known;sous=under;lu=read (past);loup=wolf;vu=seen;vous=you (polite);du=some, of the;doux=soft, mild;bu=drunk (from: to drink);boue=mud
fut=was (in books);fou=crazy;pu=been able to;poux=lice;sur=on;sourd=deaf;pur=pure;pour=for;jus=juice;joue=cheek;dessus=on top;dessous=underneath;bûche=log;bouche=mouth;bulle=bubble;boule=ball
banc=bench;bon=good;temps=time, weather;ton=your (one friend);vent=wind;vont=(they) go;rang=row;rond=round;sans=without;son=his, her;dent=tooth;don=gift, donation;lent=slow;long=long;pan=section, flap;pont=bridge;gant=glove;gond=hinge
bain=bath;vin=wine;rein=kidney;saint=saint;daim=deer, suede;lin=linen;pain=bread;teint=skin colour;gain=gain;paon=peacock;sain=healthy;mon=my;main=hand;nom=name;nain=dwarf
été=summer;était=was;mes=my (several things);mais=but;des=some;dès=from, starting at;pré=meadow;prêt=ready;fée=fairy;fait=does, makes;nez=nose;naît=is born;clé=key;claie=wooden rack;chanté=sung;chantait=was singing;parlé=spoken;parlait=was speaking;donné=given;donnait=was giving
peu=little, not much;feu=fire;deux=two;queue=line-up, tail;cou=neck;ceux=those;leur=their;lourd=heavy;peur=fear;beurre=butter;bourg=small town;jeu=game;vœu=wish
riz=rice;lit=bed;lue=read (past, feminine);rat=rat;la=the (feminine);ratte=a small potato;latte=latte;rame=metro train, oar;lame=blade;raie=stripe;lait=milk;rare=rare;lard=bacon fat;robe=dress;lobe=earlobe;roux=red-haired;car=because;cale=wedge;bar=bar;balle=ball, bullet;mare=pond;malle=trunk;gare=train station;gale=scabies
petit=small (masculine);petite=small (feminine);gros=big (masculine);grosse=big (feminine);bas=low (masculine);basse=low (feminine);froid=cold (masculine);froide=cold (feminine);chaud=hot (masculine);chaude=hot (feminine);vert=green (masculine);verte=green (feminine);fort=strong (masculine);forte=strong (feminine)""".replace("\n", ";").split(";"))

rows = []
for sound, hint, pairs in GROUPS:
    seen = set()
    for pair in (pairs + ";" + EXTRA.get(sound, "")).split(";"):
        if not pair or pair in EXCLUDE or pair in seen:
            continue
        seen.add(pair)
        a, b = pair.split("|")
        rows.append({"id": f"s{len(rows)+1:02}", "sound": sound, "a": a, "b": b, "aEn": MEAN[a], "bEn": MEAN[b], "hint": hint})
out = Path(__file__).resolve().parents[2] / "data/v2/sounds.json"
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps({"pairs": rows}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
