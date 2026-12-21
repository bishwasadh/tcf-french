"""Build linking words with original examples."""
import json
from pathlib import Path

DATA = """
mais|but|contrast|Le logement est petit, mais il est calme.|The apartment is small, but it is quiet.
donc|so|result|Le bus est en retard, donc je vais marcher.|The bus is late, so I will walk.
parce que|because|reason|Je reste chez moi parce que je suis fatigué.|I am staying home because I am tired.
pourtant|yet|contrast|Il pleut. Pourtant, les enfants jouent dehors.|It is raining. Yet the children are playing outside.
d’abord|first|sequence|D’abord, je prépare mon sac.|First, I pack my bag.
ensuite|next|sequence|Ensuite, nous prenons le métro.|Next, we take the subway.
enfin|finally|sequence|Enfin, nous arrivons à la maison.|Finally, we arrive home.
cependant|however|contrast|Le trajet est long. Cependant, il est agréable.|The journey is long. However, it is pleasant.
par contre|on the other hand|contrast|La chambre est petite. Par contre, elle est lumineuse.|The room is small. On the other hand, it is bright.
en plus|in addition|addition|Le magasin est proche. En plus, il ferme tard.|The store is close. In addition, it closes late.
alors|then|result|Je termine mon cours, alors je t’appelle.|I finish class, then I call you.
puisque|since|reason|Puisque vous êtes ici, entrons ensemble.|Since you are here, let us go in together.
même si|even if|concession|Je marche même s’il fait froid.|I walk even if it is cold.
car|because|reason|Je prends un taxi, car il est tard.|I am taking a taxi because it is late.
ou|or|choice|Tu préfères le thé ou le café ?|Do you prefer tea or coffee?
et|and|addition|Elle lit et son frère écrit.|She reads and her brother writes.
aussi|also|addition|Je parle aussi anglais au travail.|I also speak English at work.
de plus|moreover|addition|Le cours est pratique. De plus, il est gratuit.|The class is practical. Moreover, it is free.
par exemple|for example|example|On peut bouger dehors, par exemple en marchant.|We can be active outside, for example by walking.
en revanche|by contrast|contrast|Le train coûte plus cher. En revanche, il est rapide.|The train costs more. By contrast, it is fast.
ainsi|thus|result|Nous partageons les frais. Ainsi, chacun paie moins.|We share the costs. Thus, everyone pays less.
c’est pourquoi|that is why|result|Mon vélo est cassé. C’est pourquoi je prends le bus.|My bicycle is broken. That is why I take the bus.
avant de|before|sequence|Je vérifie l’heure avant de partir.|I check the time before leaving.
après avoir|after having|sequence|Après avoir mangé, je fais la vaisselle.|After eating, I do the dishes.
si|if|condition|Si vous avez une question, appelez-moi.|If you have a question, call me.
malgré|despite|concession|Malgré la neige, le magasin est ouvert.|Despite the snow, the store is open.
pendant que|while|time|Je lis pendant que tu prépares le repas.|I read while you prepare the meal.
depuis que|since|time|Je marche davantage depuis que je travaille ici.|I walk more since I started working here.
enfin bref|in short|summary|Enfin bref, nous avons trouvé une solution.|In short, we found a solution.
en conclusion|in conclusion|summary|En conclusion, ce projet semble utile.|In conclusion, this project seems useful.
"""
words = []
for line in DATA.strip().splitlines():
    fr, en, use, ex, ex_en = line.split("|")
    words.append({"fr": fr, "en": en, "use": use, "ex": ex, "exEn": ex_en})
out = Path(__file__).resolve().parents[2] / "data/v2/linking.json"
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps({"words": words}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
