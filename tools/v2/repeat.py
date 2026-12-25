"""Build short original repeat-after-me sentences."""
import json
from pathlib import Path

DATA = """
@A1|work
Je travaille le lundi.|I work on Mondays.
Mon bureau est au deuxième étage.|My office is on the second floor.
Voici ma collègue Léa.|This is my coworker Léa.
La réunion commence à neuf heures.|The meeting starts at nine.
Je prends une pause à midi.|I take a break at noon.
Vous avez un courriel.|You have an email.
Le patron est dans son bureau.|The boss is in the office.
Je cherche un stylo.|I am looking for a pen.
Nous parlons français ici.|We speak French here.
Je finis à cinq heures.|I finish at five.
Mon sac est sous la table.|My bag is under the table.
Je vais au travail en bus.|I go to work by bus.
Elle prépare un café.|She is making coffee.
Nous avons une petite équipe.|We have a small team.
Vous pouvez entrer.|You may come in.
Le cours est demain.|The class is tomorrow.
J’écoute une question.|I listen to a question.
Je note votre nom.|I write down your name.
@A1|home
J’habite à Ottawa.|I live in Ottawa.
Ma chambre est petite.|My bedroom is small.
La porte est ouverte.|The door is open.
Voici les clés.|Here are the keys.
Le chat est sur le lit.|The cat is on the bed.
Nous avons deux chaises.|We have two chairs.
La cuisine est à droite.|The kitchen is on the right.
Il fait froid dehors.|It is cold outside.
Je ferme la fenêtre.|I close the window.
Le loyer est cher.|The rent is expensive.
Il y a un balcon.|There is a balcony.
Ma voisine est ici.|My neighbor is here.
Je range mon manteau.|I put away my coat.
Le salon est calme.|The living room is quiet.
Je cherche mon téléphone.|I am looking for my phone.
La lampe est allumée.|The lamp is on.
Nous mangeons à la maison.|We eat at home.
La salle de bains est libre.|The bathroom is free.
@A1|food
Je voudrais un thé.|I would like tea.
Elle boit de l’eau.|She drinks water.
Nous achetons du pain.|We buy bread.
Le lait est dans le frigo.|The milk is in the fridge.
Tu aimes les pommes.|You like apples.
La soupe est chaude.|The soup is hot.
Je prends une salade.|I will have a salad.
Il manque du sel.|We are out of salt.
Le marché ouvre à huit heures.|The market opens at eight.
Deux cafés, s’il vous plaît.|Two coffees, please.
Je coupe une tomate.|I cut a tomato.
Vous voulez du riz ?|Would you like rice?
Le fromage est bon.|The cheese is good.
Nous faisons le dîner.|We make dinner. (In Québec, dîner is the meal at noon.)
Elle mange une poire.|She eats a pear.
Je paie à la caisse.|I pay at the checkout.
La tasse est sur la table.|The cup is on the table.
Le jus est froid.|The juice is cold.
@A1|travel
Où est la gare ?|Where is the station?
Je vais à Montréal.|I am going to Montreal.
Le bus arrive bientôt.|The bus is arriving soon.
J’ai un billet de train.|I have a train ticket.
Nous partons demain.|We leave tomorrow.
Le métro est rapide.|The subway is fast.
Je prends un taxi.|I take a taxi.
Mon sac est lourd.|My bag is heavy.
La rue est à gauche.|The street is on the left.
Vous allez où ?|Where are you going?
Le train est à quai.|The train is at the platform.
Je marche jusqu’au parc.|I walk to the park.
Il neige ce matin.|It is snowing this morning.
Nous attendons ici.|We wait here.
Voici mon passeport.|Here is my passport.
La route est longue.|The road is long.
Je loue un vélo.|I rent a bicycle.
Le vol part à midi.|The flight leaves at noon.
@A2|health
Je voudrais prendre rendez-vous à la clinique.|I would like to make an appointment at the clinic.
J’ai mal à la tête depuis ce matin.|I have had a headache since this morning.
Est-ce que vous avez de la fièvre ?|Do you have a fever?
La pharmacie ferme à six heures.|The pharmacy closes at six.
Je dois boire plus d’eau.|I need to drink more water.
Mon rendez-vous a été déplacé à jeudi.|My appointment was moved to Thursday.
Elle s’est reposée après le travail.|She rested after work.
Je voudrais parler à une pharmacienne.|I would like to speak to a pharmacist.
J’ai oublié mon ordonnance à la maison.|I forgot my prescription at home.
Le médecin me reçoit demain matin.|The doctor is seeing me tomorrow morning.
Je ne peux pas venir cet après-midi.|I cannot come this afternoon.
La salle d’attente est au rez-de-chaussée.|The waiting room is on the ground floor.
Nous avons appelé la clinique hier.|We called the clinic yesterday.
Il a pris une journée de congé.|He took a day off.
Je me sens mieux aujourd’hui.|I feel better today.
Mon frère a un rendez-vous chez le dentiste.|My brother has a dentist appointment.
Elle marche un peu chaque jour.|She walks a little every day.
Je voudrais connaître les heures d’ouverture.|I would like to know the opening hours.
@A2|shopping
Est-ce que cette veste existe en bleu ?|Does this jacket come in blue?
Je cherche une paire de chaussures pour l’hiver.|I am looking for winter shoes.
Le prix est affiché sur la boîte.|The price is shown on the box.
J’ai gardé le reçu dans mon sac.|I kept the receipt in my bag.
Puis-je payer par carte ?|May I pay by card?
Ce chandail est trop grand pour moi.|This sweater is too big for me.
Nous avons trouvé un bon rabais.|We found a good discount.
Je voudrais essayer cette chemise.|I would like to try on this shirt.
La caisse est près de l’entrée.|The checkout is near the entrance.
Je vais acheter les légumes au marché.|I am going to buy vegetables at the market.
Vous pouvez échanger le produit demain.|You can exchange the product tomorrow.
Elle a comparé les prix de deux magasins.|She compared prices at two stores.
Il me faut un panier plus grand.|I need a bigger basket.
La boutique ouvre plus tard le dimanche.|The shop opens later on Sundays.
J’ai payé comptant cette fois-ci.|I paid cash this time.
Je préfère prendre le petit format.|I prefer to take the small size.
Nous cherchons un cadeau pour notre amie.|We are looking for a gift for our friend.
Cette lampe est moins chère que l’autre.|This lamp is cheaper than the other one.
@A2|family
Ma sœur vient nous voir ce week-end.|My sister is coming to see us this weekend.
Nous allons dîner chez mes parents.|We are going to have dinner at my parents’ house. (In Québec, dîner is the meal at noon.)
J’ai appelé mon cousin hier soir.|I called my cousin last night.
Elle habite près de son frère.|She lives near her brother.
Les enfants jouent dans le jardin.|The children are playing in the garden.
Mon père aime préparer la soupe.|My father likes making soup.
Je garde ma nièce samedi matin.|I am looking after my niece on Saturday morning.
Nous célébrons son anniversaire dimanche.|We are celebrating her birthday on Sunday.
Ma mère prend le train pour venir.|My mother is taking the train here.
Je vais envoyer une photo à ma tante.|I am going to send my aunt a photo.
Son mari travaille le samedi.|Her husband works on Saturdays.
Nous partageons le repas en famille.|We share the meal as a family.
Mon fils commence un cours de natation.|My son is starting a swimming class.
Ma fille préfère lire à la maison.|My daughter prefers reading at home.
Nous avons passé la soirée ensemble.|We spent the evening together.
Elle prépare une fête pour sa sœur.|She is preparing a party for her sister.
Je vais demander à mon oncle de venir.|I will ask my uncle to come.
Les cousins arrivent après le déjeuner.|The cousins are arriving after lunch. (In Québec, déjeuner is breakfast.)
@A2|technology
Mon téléphone n’a plus de batterie.|My phone is out of battery.
Je dois envoyer ce fichier ce soir.|I need to send this file tonight.
La connexion est lente aujourd’hui.|The connection is slow today.
Vous pouvez ouvrir le document ici.|You can open the document here.
J’ai oublié mon chargeur au bureau.|I forgot my charger at the office.
Elle a reçu mon message ce matin.|She received my message this morning.
Je préfère écrire un courriel court.|I prefer to write a short email.
Le cours en ligne commence à dix heures.|The online class starts at ten.
Nous utilisons un écran plus grand.|We use a bigger screen.
Je vais imprimer la première page.|I am going to print the first page.
Le son est trop faible.|The sound is too quiet.
Pouvez-vous répéter la dernière phrase ?|Could you repeat the last sentence?
J’ai enregistré le travail sur mon ordinateur.|I saved the work on my computer.
Il faut fermer cette fenêtre.|We need to close this window.
Je lis les nouvelles sur ma tablette.|I read the news on my tablet.
Elle montre une photo à son ami.|She shows a photo to her friend.
Mon clavier est près de la souris.|My keyboard is near the mouse.
Je vais vérifier mon calendrier numérique.|I will check my digital calendar.
@B1|housing
Le quartier est pratique, même si le loyer est élevé.|The neighborhood is convenient, even though the rent is high.
J’aimerais visiter l’appartement avant de décider.|I would like to view the apartment before deciding.
Le propriétaire nous a proposé une autre date.|The landlord offered us another date.
Nous cherchons un logement qui accepte les animaux.|We are looking for a pet-friendly home.
Depuis notre arrivée, nous connaissons mieux le quartier.|Since arriving, we have gotten to know the neighborhood better.
La fenêtre ferme mal depuis quelques jours.|The window has not closed properly for a few days.
Je vous écris pour signaler un problème de chauffage.|I am writing to report a heating problem.
Pourriez-vous envoyer quelqu’un cette semaine ?|Could you send someone this week?
Le bruit me dérange surtout le soir.|The noise bothers me mainly in the evening.
Nous partageons les tâches pour gagner du temps.|We share the chores to save time.
Je préfère un balcon à une grande cuisine.|I prefer a balcony to a large kitchen.
Il faut prévoir les frais de déménagement.|We need to plan for moving costs.
La visite m’a permis de poser plusieurs questions.|The viewing allowed me to ask several questions.
Même sans voiture, on peut faire les courses facilement.|Even without a car, shopping is easy.
Je voudrais connaître les règles de l’immeuble.|I would like to know the building rules.
Nous avons comparé les logements près du métro.|We compared apartments near the subway.
Un voisin nous a aidés à porter les boîtes.|A neighbor helped us carry the boxes.
La lumière entre dans le salon le matin.|The sunlight enters the living room in the morning.
@B1|work
Je vous remercie de m’avoir reçu en entrevue.|Thank you for meeting with me for the interview.
J’aimerais mieux comprendre les horaires proposés.|I would like to understand the proposed hours better.
Nous avons terminé le rapport plus tôt que prévu.|We finished the report earlier than expected.
Si vous êtes disponible, nous pouvons discuter du projet demain.|If you are available, we can discuss the project tomorrow.
Je préfère préparer mes questions avant la réunion.|I prefer to prepare my questions before the meeting.
Notre équipe a trouvé une solution simple.|Our team found a simple solution.
Il me reste deux tâches à terminer.|I still have two tasks to finish.
Ma collègue m’a montré comment remplir le formulaire.|My coworker showed me how to fill out the form.
Bien que le trajet soit long, je prends le train.|Although the journey is long, I take the train.
Je peux remplacer mon collègue vendredi, si nécessaire.|I can cover for my coworker on Friday if needed.
Nous avons réparti les tâches selon les disponibilités.|We divided the tasks according to availability.
Je vous enverrai les détails après le cours.|I will send you the details after class.
Cette formation m’aide à communiquer plus clairement.|This training helps me communicate more clearly.
Il serait utile de confirmer la date par courriel.|It would be useful to confirm the date by email.
J’ai proposé de commencer la réunion plus tôt.|I suggested starting the meeting earlier.
Nous avons discuté des avantages de chaque option.|We discussed the advantages of each option.
Je prendrai une pause dès que j’aurai fini cette page.|I will take a break as soon as I finish this page.
En cas de retard, je préviendrai mon responsable.|If I am late, I will let my manager know.
@B1|life-canada
En hiver, je vérifie la météo avant de sortir.|In winter, I check the weather before going out.
J’ai découvert une bibliothèque près de chez moi.|I discovered a library near my home.
Les voisins organisent un repas pour accueillir les nouveaux résidents.|The neighbors are organizing a meal to welcome new residents.
Je trouve que les transports publics sont assez pratiques ici.|I find public transit fairly convenient here.
Nous avons profité du soleil pour marcher au bord du lac.|We enjoyed the sunshine by walking along the lake.
Je pratique le français lorsque je fais mes courses.|I practice French while shopping.
La fête du quartier a été déplacée à cause de la pluie.|The neighborhood festival was moved because of rain.
J’aimerais découvrir les sentiers accessibles en autobus.|I would like to explore trails accessible by bus.
On peut emprunter des livres à la bibliothèque du quartier.|You can borrow books from the neighborhood library.
Je préfère préparer des repas à l’avance pendant la semaine.|I prefer to prepare meals ahead during the week.
Mon amie m’a conseillé un cours de conversation.|My friend recommended a conversation class.
Nous avons demandé notre chemin à une passante.|We asked a passerby for directions.
Je comprends mieux les annonces quand je suis reposé.|I understand announcements better when I am rested.
Même si le bus est en retard, je peux arriver à l’heure.|Even if the bus is late, I can arrive on time.
À mon avis, les activités locales facilitent les rencontres.|In my opinion, local activities help people meet.
Je participe à un atelier pour pratiquer la conversation.|I attend a workshop to practice conversation.
Nous avons choisi une promenade courte à cause du froid.|We chose a short walk because of the cold.
J’ai appris une nouvelle expression en discutant avec ma voisine.|I learned a new expression while talking with my neighbor.
Je vérifie les horaires avant de quitter la maison.|I check the schedules before leaving home.
La bibliothèque propose des activités gratuites le samedi.|The library offers free activities on Saturdays.
J’aimerais participer à une fête locale cet été.|I would like to attend a local festival this summer.
Nous avons demandé si la salle était accessible.|We asked whether the room was accessible.
Je prends des notes pour retenir les expressions utiles.|I take notes to remember useful expressions.
Il vaut mieux réserver une place à l’avance.|It is better to book a spot in advance.
"""

rows = []
for line in DATA.strip().splitlines():
    if line.startswith("@"):
        level, topic = line[1:].split("|")
    else:
        fr, en = line.split("|")
        rows.append({"id": f"r{len(rows)+1:03}", "lvl": level, "fr": fr, "en": en, "topic": topic})
out = Path(__file__).resolve().parents[2] / "data/v2/repeat.json"
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps({"sentences": rows}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
