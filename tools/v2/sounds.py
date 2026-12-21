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

rows = []
for sound, hint, pairs in GROUPS:
    seen = set()
    for pair in (pairs + ";" + EXTRA.get(sound, "")).split(";"):
        if not pair or pair in EXCLUDE or pair in seen:
            continue
        seen.add(pair)
        a, b = pair.split("|")
        rows.append({"id": f"s{len(rows)+1:02}", "sound": sound, "a": a, "b": b, "hint": hint})
out = Path(__file__).resolve().parents[2] / "data/v2/sounds.json"
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps({"pairs": rows}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
