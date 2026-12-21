"""Build original writing templates and check model lengths."""
import json
import re
from pathlib import Path

# ID, title, steps, phrase pairs and model are separated by newlines.
# Each block has five lines.
DATA = """
t1-invite|Inviter à une rencontre
Présentez la rencontre et la date.|Donnez le lieu et les détails pratiques.|Demandez une réponse.
Ça te dirait de… ?|Would you like to… ?|Peux-tu me confirmer… ?|Can you confirm… ?
Salut Camille, je t’invite à un petit repas chez moi samedi prochain. Nous allons commencer vers dix-huit heures, après notre promenade au parc. J’habite près de la station de métro, à cinq minutes à pied de la sortie principale. Je vais préparer une soupe et du pain chaud. Tu peux apporter un dessert si tu veux. Peux-tu me confirmer ta présence avant jeudi ? J’espère te voir bientôt !

t1-ask|Demander des renseignements
Expliquez ce que vous cherchez.|Posez deux questions précises.|Remerciez et signez.
Je voudrais savoir si…|I would like to know whether…|Pourriez-vous préciser… ?|Could you clarify… ?
Bonjour, je cherche un cours de conversation en français pour débutants. J’ai vu votre annonce à la bibliothèque et je suis disponible le samedi. Pourriez-vous me dire à quelle heure le cours commence et combien de personnes participent ? Je voudrais aussi savoir si le matériel est compris dans le prix. Merci pour votre aide. Je vous souhaite une bonne journée. Alex

t1-apology|Présenter des excuses
Nommez le problème.|Expliquez brièvement la raison.|Proposez une nouvelle solution.
Je suis désolé de…|I am sorry to…|Est-ce que nous pourrions… ?|Could we… ?
Bonjour Madame, je suis désolé de ne pas pouvoir venir à notre rendez-vous de demain matin. Je dois accompagner un membre de ma famille à un autre rendez-vous. Je suis libre jeudi après-midi ou vendredi matin. Est-ce que nous pourrions choisir une de ces heures ? Je vous remercie de votre compréhension et je m’excuse pour ce changement. Cordialement, Alex

t2-story|Raconter une activité
Situez l’événement.|Racontez les étapes et un petit problème.|Terminez par votre impression.
Au début…|At first…|Finalement…|In the end…
Samedi dernier, notre groupe de conversation a organisé une promenade au bord du lac. Nous nous sommes retrouvés devant la bibliothèque à dix heures. Au début, le ciel était gris, mais personne ne voulait annuler. Nous avons pris le bus jusqu’au parc et nous avons marché lentement en parlant français. Après une demi-heure, il a commencé à pleuvoir. Une participante a proposé de nous abriter dans un petit café. Nous avons commandé des boissons chaudes et chacun a raconté une histoire sur son quartier. Quand la pluie s’est arrêtée, nous sommes retournés à la bibliothèque. J’ai apprécié cette sortie parce que j’ai pu parler avec des personnes que je connaissais peu. Nous aimerions refaire une promenade au printemps, avec un trajet plus court.

t2-article|Présenter une initiative locale
Présentez le lieu et l’initiative.|Donnez des exemples concrets.|Expliquez son intérêt pour les habitants.
Cette initiative permet de…|This initiative makes it possible to…|Les habitants peuvent…|Residents can…
Depuis le début du mois, la bibliothèque du quartier propose un atelier de réparation de petits objets. Chaque mercredi soir, des bénévoles accueillent les habitants dans une salle au premier étage. On peut apporter une lampe, un sac ou un vêtement et apprendre à faire une réparation simple. La participation est gratuite, mais il faut réserver une place parce que la salle est petite. Lors de la première séance, plusieurs personnes ont appris à recoudre un bouton. Elles ont aussi échangé des conseils sur les magasins du quartier. Cette initiative permet de garder des objets plus longtemps et de rencontrer ses voisins. Les organisateurs souhaitent ajouter une séance le samedi si la demande augmente. Pour obtenir les horaires, consultez le tableau à l’entrée de la bibliothèque.

t2-complaint|Signaler un problème
Indiquez la date et le service concerné.|Décrivez le problème et ses effets.|Demandez une solution précise.
Je vous écris au sujet de…|I am writing about…|Je vous remercie de bien vouloir…|Please kindly…
Bonjour, je vous écris au sujet de la réservation de la salle communautaire pour samedi dernier. J’avais confirmé une salle avec des tables et une petite cuisine. À notre arrivée, la cuisine était fermée et deux tables manquaient. Nous avons dû modifier le repas prévu et demander aux invités de partager les places disponibles. Le personnel sur place a essayé de nous aider, mais il ne pouvait pas ouvrir la cuisine. Nous avons finalement servi des sandwichs froids et utilisé les chaises du couloir pour que tout le monde puisse s’asseoir. Je voudrais connaître la procédure pour obtenir un remboursement partiel. Je peux vous transmettre la confirmation de réservation et les photos prises à notre arrivée. Merci de me répondre par courriel cette semaine si possible. Cordialement, Alex

t3-transport|Comparer les transports
Résumez les deux avis.|Donnez votre préférence et deux raisons.|Reconnaissez une limite et concluez.
Certains pensent que…|Some think that…|Pour ma part…|For my part…
Certains habitants préfèrent prendre leur voiture pour se déplacer, car ils peuvent partir à l’heure qui leur convient. D’autres souhaitent utiliser davantage les transports en commun pour réduire la circulation et les dépenses. Pour ma part, je préfère le bus quand je vais au centre-ville. Je peux lire pendant le trajet et je n’ai pas besoin de chercher une place de stationnement. En hiver, cependant, attendre dehors est parfois difficile. Des horaires plus fréquents rendraient le service plus pratique. Je garde donc la possibilité de partager une voiture pour les trajets où le bus ne passe pas. À mon avis, le meilleur choix dépend surtout de la destination et des horaires disponibles.

t3-work|Parler du travail à distance
Présentez les avantages et les réserves.|Illustrez votre avis avec un exemple.|Proposez un équilibre.
D’un côté…|On one hand…|De l’autre…|On the other hand…
D’un côté, les personnes qui aiment travailler à distance apprécient le temps gagné sur les trajets. De l’autre, certains employés trouvent les échanges plus faciles au bureau. Je comprends ces deux points de vue. Quand je prépare un document, je préfère rester chez moi, car le calme m’aide à me concentrer. Pour discuter d’une nouvelle idée, j’aime mieux rencontrer mes collègues. Nous pouvons poser des questions rapidement et voir si tout le monde comprend le projet. À mon avis, une organisation qui prévoit quelques journées au bureau serait utile quand le poste le permet. Il faudrait choisir ces journées ensemble et prévenir les collègues assez tôt. Chacun pourrait ainsi mieux organiser son travail.

t3-library|Défendre les activités en bibliothèque
Résumez les opinions sur les usages de la bibliothèque.|Expliquez votre position avec des exemples.|Terminez par une proposition.
Il me semble que…|It seems to me that…|Par exemple…|For example…
Une partie des habitants souhaite que les bibliothèques restent surtout des lieux calmes pour lire. D’autres voudraient y trouver davantage d’ateliers et de rencontres. Il me semble que les deux usages peuvent coexister si les espaces sont bien organisés. Dans ma bibliothèque, je peux étudier tranquillement au deuxième étage. Au rez-de-chaussée, un atelier de conversation m’aide à pratiquer le français avec d’autres personnes. Les voix ne dérangent pas les lecteurs qui travaillent à l’étage. Je proposerais de garder une zone silencieuse et de réserver une salle aux groupes. Il serait aussi utile d’afficher les horaires des ateliers à l’entrée. Ainsi, chacun pourrait choisir l’espace qui répond à ses besoins.
"""

EXTRA = {
    "t3-transport": "Pour les visites dans les petites villes, je vérifie aussi si un train permet de faire une partie du trajet.",
    "t3-work": "Par exemple, nous pourrions nous retrouver le mardi pour planifier la semaine et travailler à distance le mercredi.",
    "t3-library": "Le personnel pourrait aussi proposer un formulaire simple pour recueillir les idées des habitants et préparer le programme.",
}
templates = []
for block in DATA.strip().split("\n\n"):
    heading, steps, phrases, model = block.splitlines()
    ident, title = heading.split("|")
    parts = phrases.split("|")
    assert len(parts) == 4
    task = ident[:2]
    if ident in EXTRA:
        model += " " + EXTRA[ident]
    count = len(re.findall(r"\S+", model))
    low, high = {"t1": (60, 120), "t2": (120, 150), "t3": (120, 180)}[task]
    assert low <= count <= high, (ident, count)
    templates.append({"id": ident, "task": task, "title": title, "steps": steps.split("|"),
                      "phrases": [parts[:2], parts[2:]], "model": model})
out = Path(__file__).resolve().parents[2] / "data/v2/writing-templates.json"
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps({"templates": templates}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
