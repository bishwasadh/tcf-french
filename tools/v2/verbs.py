"""Build six-person paradigms for the twenty requested verbs."""
import json
from pathlib import Path

# infinitive | English | present | participle | auxiliary | conditional stem
DATA = """
être|to be|suis es est sommes êtes sont|été|avoir|ser
avoir|to have|ai as a avons avez ont|eu|avoir|aur
aller|to go|vais vas va allons allez vont|allé|être|ir
faire|to do; to make|fais fais fait faisons faites font|fait|avoir|fer
pouvoir|to be able to|peux peux peut pouvons pouvez peuvent|pu|avoir|pourr
vouloir|to want|veux veux veut voulons voulez veulent|voulu|avoir|voudr
devoir|to have to|dois dois doit devons devez doivent|dû|avoir|devr
savoir|to know|sais sais sait savons savez savent|su|avoir|saur
prendre|to take|prends prends prend prenons prenez prennent|pris|avoir|prendr
venir|to come|viens viens vient venons venez viennent|venu|être|viendr
dire|to say|dis dis dit disons dites disent|dit|avoir|dir
parler|to speak|parle parles parle parlons parlez parlent|parlé|avoir|parler
mettre|to put|mets mets met mettons mettez mettent|mis|avoir|mettr
voir|to see|vois vois voit voyons voyez voient|vu|avoir|verr
trouver|to find|trouve trouves trouve trouvons trouvez trouvent|trouvé|avoir|trouver
donner|to give|donne donnes donne donnons donnez donnent|donné|avoir|donner
partir|to leave|pars pars part partons partez partent|parti|être|partir
habiter|to live|habite habites habite habitons habitez habitent|habité|avoir|habiter
travailler|to work|travaille travailles travaille travaillons travaillez travaillent|travaillé|avoir|travailler
comprendre|to understand|comprends comprends comprend comprenons comprenez comprennent|compris|avoir|comprendr
"""

SUBJECTS = ["je", "tu", "il/elle", "nous", "vous", "ils/elles"]
AVOIR = "ai as a avons avez ont".split()
ETRE = "suis es est sommes êtes sont".split()
ALLER = "vais vas va allons allez vont".split()
ENDINGS = ["ais", "ais", "ait", "ions", "iez", "aient"]


def full(subject, verb):
    if subject == "je" and verb[0] in "aàâeéèêëiîïoôuùûüyh":
        return "j’" + verb
    return subject + " " + verb


def main():
    verbs = []
    for line in DATA.strip().splitlines():
        inf, en, present, pp, aux, stem = line.split("|")
        p = present.split()
        assert len(p) == 6
        past = []
        for i, subject in enumerate(SUBJECTS):
            participle = pp
            if aux == "être" and i == 2:
                past.append(f"il est {pp} / elle est {pp}e")
                continue
            if aux == "être" and i == 5:
                past.append(f"ils sont {pp}s / elles sont {pp}es")
                continue
            if aux == "être" and i in (0, 1, 3, 4):
                participle += " (e)" if i in (0, 1) else " (e)(s)"
            past.append(full(subject, (AVOIR if aux == "avoir" else ETRE)[i]) + " " + participle)
        entry = {
            "id": inf.replace("ê", "e").replace("î", "i"), "inf": inf, "en": en,
            "present": [full(s, v) for s, v in zip(SUBJECTS, p)],
            "passe_compose": past,
            "futur_proche": [full(s, v) + " " + inf for s, v in zip(SUBJECTS, ALLER)],
            "conditionnel": [full(s, stem + e) for s, e in zip(SUBJECTS, ENDINGS)],
        }
        if aux == "être":
            entry["note"] = "With être, the participle agrees with the subject. Parentheses show possible agreement endings."
        verbs.append(entry)
    out = Path(__file__).resolve().parents[2] / "data/v2/verbs.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps({"verbs": verbs}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
