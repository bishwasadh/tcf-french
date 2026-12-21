"""Build original speaking prompts for information requests and opinions."""
import json
from pathlib import Path

DATA = """
@travel|Les voyages|Travel
À quelle heure partez-vous demain ?|Voyager seul est-il préférable à voyager en groupe ?
Quel moyen de transport conseillez-vous pour ce trajet ?|Les voyages en train devraient-ils être moins chers ?
Pouvez-vous me montrer le trajet sur une carte ?|Est-il utile de préparer chaque journée avant un voyage ?
Combien de temps restez-vous dans cette ville ?|Les petits villages sont-ils intéressants pour les touristes ?
Où avez-vous acheté votre billet ?|Faut-il toujours parler la langue du pays que l’on visite ?
@family|La famille|Family
À quelle fréquence voyez-vous votre famille ?|Est-il important de partager un repas en famille ?
Qu’aimez-vous faire avec vos enfants ?|Les grands-parents devraient-ils participer davantage à la vie des enfants ?
Comment organisez-vous les fêtes de famille ?|Est-il facile de rester proche de sa famille à distance ?
Pouvez-vous me dire qui habite près de chez vous ?|Les tâches ménagères doivent-elles être partagées ?
Quand recevez-vous vos cousins ?|Vaut-il mieux vivre près de sa famille ou près de son travail ?
@work|Le travail|Work
Quels horaires proposez-vous pour ce poste ?|Le télétravail améliore-t-il la vie des employés ?
Comment formez-vous les nouveaux employés ?|Les réunions sont-elles toujours utiles ?
Pouvez-vous décrire une journée dans votre équipe ?|Faut-il privilégier le salaire ou les horaires quand on choisit un emploi ?
À qui souhaitez-vous que j’envoie ma candidature ?|Est-il préférable de travailler seul ou en équipe ?
Offrez-vous des possibilités de formation ?|Les stages aident-ils à trouver un premier emploi ?
@housing|Le logement|Housing
Pouvez-vous me préciser le montant du loyer mensuel ?|Vaut-il mieux louer un logement ou en acheter un ?
Pouvez-vous me faire visiter la cuisine ?|Un petit logement peut-il être agréable pour une famille ?
Quand pouvez-vous remettre les clés ?|Les logements devraient-ils être plus proches des transports ?
Incluez-vous le chauffage dans le loyer ?|Est-il préférable d’habiter au centre-ville ?
Comment souhaitez-vous que je signale une réparation ?|Le calme est-il le critère principal pour choisir un logement ?
@health|La santé|Health
Pouvez-vous me proposer un rendez-vous cette semaine ?|Les activités de plein air favorisent-elles une vie saine ?
À quelle heure ouvrez-vous la clinique ?|Est-il important de prendre des pauses au travail ?
Quels documents devez-vous recevoir avant la visite ?|Les cours de cuisine sont-ils utiles pour mieux manger ?
Pouvez-vous déplacer mon rendez-vous ?|Faut-il encourager les adultes à faire du sport ensemble ?
Pouvez-vous m’indiquer où se trouve la salle d’attente ?|Les horaires flexibles aident-ils à mieux se reposer ?
@food|La cuisine|Food
Quels plats préparez-vous le dimanche ?|Les repas faits maison sont-ils toujours préférables ?
Pouvez-vous me dire ce que contient cette soupe ?|Est-il utile de cuisiner pour plusieurs jours à la fois ?
Où achetez-vous vos légumes frais ?|Les marchés locaux devraient-ils être plus nombreux ?
Comment préparez-vous ce plat ?|Les enfants devraient-ils apprendre à cuisiner à l’école ?
À quelle heure servez-vous le déjeuner ?|Manger au restaurant est-il une bonne façon de découvrir une région ?
@sport|Le sport|Sport
Quels cours de sport proposez-vous le soir ?|Le sport en équipe est-il plus motivant que le sport individuel ?
Pouvez-vous me prêter du matériel pour le cours ?|Les installations sportives devraient-elles être gratuites ?
À quelle fréquence vous entraînez-vous ?|Est-il nécessaire de participer à des compétitions ?
Pouvez-vous m’expliquer comment m’inscrire au club ?|La marche suffit-elle comme activité physique quotidienne ?
Où organisez-vous les matchs ?|Faut-il proposer plus de sport à l’école ?
@technology|La technologie|Technology
Pouvez-vous me montrer comment fonctionne cette tablette ?|Les outils numériques facilitent-ils toujours l’apprentissage ?
Quels services proposez-vous en ligne ?|Devrait-on limiter le temps passé devant les écrans ?
Pouvez-vous m’envoyer le document numérique ?|Est-il utile de suivre des cours à distance ?
À quelle heure êtes-vous disponible pour expliquer le logiciel ?|Les téléphones ont-ils leur place en classe ?
Pouvez-vous me conseiller un appareil simple à utiliser ?|Les bibliothèques devraient-elles prêter des ordinateurs ?
@environment|L’environnement|Environment
Comment organisez-vous le recyclage dans votre immeuble ?|Les transports publics peuvent-ils réduire la pollution en ville ?
Pouvez-vous me montrer où déposer les vieux objets ?|Les villes devraient-elles planter davantage d’arbres ?
Quels sentiers conseillez-vous près d’ici ?|Faut-il limiter les emballages dans les magasins ?
Quand organisez-vous le nettoyage du parc ?|Les jardins partagés sont-ils utiles aux habitants ?
Pouvez-vous m’expliquer comment participer à votre activité écologique ?|Est-il facile de réduire ses déchets au quotidien ?
@school|L’école|School
Quels cours proposez-vous le samedi ?|Les devoirs à la maison sont-ils nécessaires ?
Pouvez-vous m’expliquer comment choisir un niveau ?|Apprendre en groupe est-il plus efficace ?
Pouvez-vous me dire à quelle heure commence votre cours de français ?|Les cours devraient-ils inclure davantage de projets pratiques ?
Pouvez-vous me donner mon horaire ?|Est-il utile d’apprendre une deuxième langue dès l’enfance ?
Quels livres recommandez-vous pour débuter ?|Les examens sont-ils une bonne façon de mesurer les progrès ?
@city-country|La ville et la campagne|City and country
Depuis combien de temps habitez-vous à la campagne ?|La vie à la campagne est-elle plus agréable que la vie en ville ?
Quels services trouvez-vous près de chez vous ?|Peut-on vivre facilement sans voiture hors des grandes villes ?
Comment allez-vous au travail depuis votre village ?|Les villes offrent-elles davantage de possibilités aux jeunes ?
Pouvez-vous me décrire votre quartier ?|Le coût du logement doit-il influencer le choix d’une ville ?
Où aimez-vous passer vos fins de semaine ?|Les petites villes sont-elles plus conviviales ?
@shopping|Les achats|Shopping
Pouvez-vous me dire combien coûte cette veste ?|Vaut-il mieux acheter en ligne ou en magasin ?
Pouvez-vous me montrer une taille plus grande ?|Les achats de seconde main sont-ils intéressants ?
Pouvez-vous m’expliquer comment échanger cet article ?|Les promotions poussent-elles les gens à acheter trop de choses ?
À quelle heure fermez-vous samedi ?|Est-il utile de comparer les prix avant chaque achat ?
Acceptez-vous les paiements par carte ?|Les petits commerces rendent-ils un quartier plus vivant ?
@holidays|Les vacances et les fêtes|Holidays
Comment passez-vous les jours fériés ?|Faut-il voyager pendant les vacances pour se reposer ?
Quels événements organisez-vous cet été ?|Les fêtes locales renforcent-elles les liens entre voisins ?
Pouvez-vous me dire quand commence le festival ?|Est-il préférable de prendre de longues vacances ou plusieurs courtes pauses ?
Où avez-vous passé vos dernières vacances ?|Les vacances en famille demandent-elles trop d’organisation ?
Pouvez-vous m’aider à réserver une place pour la fête ?|Les festivals gratuits attirent-ils un public plus varié ?
@canada|La vie au Canada|Life in Canada
Pouvez-vous me parler des services de votre quartier ?|Les activités de quartier aident-elles les nouveaux arrivants à se faire des amis ?
Comment conseillez-vous de se déplacer en hiver ?|Les bibliothèques sont-elles importantes pour la vie locale ?
Pouvez-vous m’indiquer où suivre des cours de français ?|Est-il utile de parler plusieurs langues au Canada ?
Pouvez-vous m’indiquer où trouver un centre communautaire ?|Les activités hivernales rendent-elles la saison plus agréable ?
Quels événements locaux recommandez-vous ?|Les transports en commun devraient-ils être plus fréquents le soir ?
@culture|La culture|Culture
Quels spectacles présentez-vous ce mois-ci ?|Les musées devraient-ils proposer une entrée gratuite certains jours ?
Pouvez-vous me recommander un livre simple ?|Les films sont-ils un bon moyen d’apprendre une langue ?
Comment choisissez-vous les œuvres de cette exposition ?|La musique locale mérite-t-elle plus de soutien ?
Pouvez-vous me dire à quelle heure commence la visite guidée ?|Les enfants devraient-ils visiter davantage de lieux culturels ?
Où avez-vous acheté vos billets de théâtre ?|Les festivals permettent-ils de mieux comprendre une région ?
"""

topics = []
for line in DATA.strip().splitlines():
    if line.startswith("@"):
        ident, topic, en = line[1:].split("|")
        current = {"id": ident, "topic": topic, "en": en, "task2": [], "task3": []}
        topics.append(current)
    else:
        request, opinion = line.split("|")
        current["task2"].append(request)
        current["task3"].append(opinion)
out = Path(__file__).resolve().parents[2] / "data/v2/question-bank.json"
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps({"topics": topics}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
