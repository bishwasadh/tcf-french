from common import DATA, L, R, finish, dump
D = DATA #''

# ---------- Placement ----------
pl = [
L("A1","qc","number","A: Bonjour, c'est combien, le café ?|B: Deux dollars cinquante.","Combien coûte le café ?",["1,50 $","2,50 $","2,15 $","12,50 $"],1,[1],["She says 'deux', not 'un'.","'Deux dollars cinquante' = $2.50.","'Cinquante' is 50; 15 is 'quinze'.","'Deux', not 'douze' (12)."]),
L("A1","fr","detail","A: Vous habitez où ?|B: J'habite à Montréal, près du parc.","Où habite la personne ?",["À Montréal","À Québec","À Toronto","À Paris"],0,[1],["'J'habite à Montréal'.","Québec isn't mentioned.","Toronto isn't mentioned.","Paris isn't mentioned."]),
L("A2","mix","number","A: Le magasin ferme à quelle heure le samedi ?|B: Le samedi, on ferme à dix-sept heures. Le dimanche, à midi.","À quelle heure le magasin ferme-t-il le samedi ?",["À midi","À 7 h","À 17 h","À 16 h"],2,[1],["Noon is for Sunday.","'Dix-sept' is 17, not 7.","'Dix-sept heures' = 5 p.m. on Saturday.","16 h would be 'seize heures'."]),
L("A2","qc","gist","N: Attention, s'il vous plaît.|N: Le train pour Québec partira avec trente minutes de retard.|N: Nous nous excusons pour ce désagrément.","Que dit l'annonce ?",["Le train est annulé.","Le train part en avance.","Le train change de quai.","Le train est en retard."],3,[1],["It still leaves ('partira').","'En retard' is late, not early.","No platform ('quai') is mentioned.","'Trente minutes de retard' = 30 minutes late."]),
L("B1","qc","detail","A: Allô Julie, c'est Marc.|A: Je suis désolé, je ne peux pas venir au souper ce soir.|A: Ma fille est malade et je dois rester avec elle.|A: On peut remettre ça à samedi ?","Pourquoi Marc annule-t-il ?",["Il travaille tard.","Sa fille est malade.","Il est malade.","Il a oublié."],1,[2],["Work isn't mentioned.","'Ma fille est malade' = my daughter is sick.","It's his daughter who is sick.","He calls ahead; he didn't forget."]),
L("B1","mix","inference","A: Alors, ce nouvel appartement ?|B: Il est grand et pas cher… mais il est loin de tout. Je passe une heure dans l'autobus chaque matin.|A: Ah, c'est long !|B: Oui. Je pense déjà à déménager.","Que pense B de son appartement ?",["Il est parfait.","Il est trop cher.","Il est mal situé.","Il est trop petit."],2,[1,3],["He's already thinking of moving.","He says 'pas cher' (cheap).","'Loin de tout' and an hour on the bus: bad location.","He says it's 'grand'."]),
L("B2","fr","inference","N: Beaucoup de gens pensent que le télétravail rend les employés moins productifs.|N: Pourtant, plusieurs études récentes montrent le contraire : à la maison, on est moins souvent interrompu.|N: Le vrai défi, c'est plutôt l'isolement.","Selon la personne, quel est le principal problème du télétravail ?",["La baisse de productivité","Les interruptions","Le sentiment d'être seul","Le coût du matériel"],2,[2],["She says studies show the opposite.","There are fewer interruptions at home.","'L'isolement' = feeling isolated.","Cost isn't mentioned."]),
L("B2","qc","gist","N: À partir du premier mars, la Ville offrira le transport en commun gratuit aux personnes de soixante-cinq ans et plus.|N: Pour en profiter, il suffira de faire mettre à jour sa carte à un point de service.|N: La mesure vise à briser l'isolement des aînés.","Quel est le but principal de cette mesure ?",["Réduire la circulation au centre-ville","Aider les aînés à sortir","Moderniser les cartes de transport","Faire économiser de l'argent à la Ville"],1,[2],["Traffic isn't mentioned.","'Briser l'isolement des aînés' = help seniors get out more.","Updating the card is a step, not the goal.","Free transit costs the city money."]),
]
pr = [
R("A1","panneau","detail","MUSÉE DE LA VILLE\nFERMÉ LE LUNDI\nOuvert du mardi au dimanche, de 10 h à 18 h","Quand le musée est-il fermé ?",["Le dimanche","Le lundi","Le mardi","Le samedi"],1,"FERMÉ LE LUNDI",["Open Tuesday to Sunday.","'Fermé le lundi' = closed Monday.","Open from Tuesday.","Saturday is between Tuesday and Sunday."]),
R("A1","message","vocab","Salut Paul ! Je suis au dépanneur. Tu veux du lait ou du jus ? Texte-moi.\nLéa","Où est Léa ?",["À la maison","Au travail","Au magasin","À l'école de Paul"],2,"Je suis au dépanneur.",["She's out, at a store.","Work isn't mentioned.","'Dépanneur' = corner store in Quebec.","School isn't mentioned."]),
R("A2","annonce","detail","À louer : 3 ½, rue Bélanger.\nChauffé, éclairé. Près du métro.\n950 $/mois. Libre le 1er juillet.\nPas d'animaux.","Qu'est-ce qui est inclus dans le loyer ?",["Le chauffage et l'électricité","Les animaux","Une place de stationnement extérieure","Les meubles et la vaisselle"],0,"Chauffé, éclairé.",["'Chauffé, éclairé' = heat and electricity included.","'Pas d'animaux' = no pets.","Parking isn't mentioned.","Furniture isn't mentioned."]),
R("A2","courriel","gist","Bonjour Madame Tremblay,\nJe ne pourrai pas venir au cours de français jeudi, car j'ai un rendez-vous chez le médecin. Pouvez-vous m'envoyer les devoirs par courriel ?\nMerci,\nAmir","Que demande Amir ?",["Changer de cours","Recevoir les devoirs","Un rendez-vous","Un certificat médical"],1,"Pouvez-vous m'envoyer les devoirs par courriel ?",["He'll miss one class only.","He asks for the homework by email.","He already has a doctor's appointment.","He doesn't ask for a note."]),
R("B1","avis","detail","Avis aux résidents\nDes travaux auront lieu dans le stationnement souterrain du 3 au 7 juin. Pendant cette période, merci de garer votre véhicule dans la rue. Les voitures restées dans le stationnement pourront être remorquées à vos frais.","Que risquent les résidents qui laissent leur voiture dans le stationnement ?",["De recevoir une amende de la Ville","De payer pour son déplacement","De retrouver leur voiture abîmée par les travaux","De perdre leur place pour toute l'année"],1,"Les voitures restées dans le stationnement pourront être remorquées à vos frais.",["No city fine is mentioned.","'Remorquées à vos frais' = towed at your cost.","Damage isn't mentioned.","There is a risk: towing."]),
R("B1","article","gist","Le Québec compte de plus en plus de jardins communautaires. Ces petits terrains, loués pour une somme modeste, permettent aux citadins de cultiver leurs propres légumes. Mais pour beaucoup de participants, l'intérêt principal est ailleurs : on y rencontre ses voisins.","Selon le texte, quel est le principal avantage des jardins pour beaucoup de participants ?",["Économiser sur l'épicerie","Manger bio","Créer des liens avec les voisins","Faire du sport"],2,"on y rencontre ses voisins",["Growing vegetables is mentioned, but 'l'intérêt principal est ailleurs'.","Organic food isn't mentioned.","'On y rencontre ses voisins' = meeting neighbours.","Exercise isn't mentioned."]),
R("B2","article","inference","Si la semaine de quatre jours séduit de nombreux salariés, les employeurs restent prudents. Les premiers essais montrent pourtant une baisse de l'absentéisme sans perte de productivité. Reste à savoir si le modèle peut s'appliquer aux secteurs où la présence continue est indispensable, comme la santé.","Quelle réserve l'auteur exprime-t-il ?",["La productivité baisse dès les premiers mois.","Les salariés n'aiment pas du tout ce modèle.","Il ne convient peut-être pas partout.","L'absentéisme augmente."],2,"Reste à savoir si le modèle peut s'appliquer aux secteurs où la présence continue est indispensable, comme la santé.",["'Sans perte de productivité'.","Employees like it ('séduit').","'Reste à savoir si…' = it's unclear for sectors like health.","Absenteeism goes down."]),
R("B2","opinion","gist","On reproche souvent aux jeunes de passer trop de temps sur leur téléphone. Ce reproche n'est pas sans fondement, mais il oublie un point : les adultes donnent rarement l'exemple. Avant de sermonner les adolescents, peut-être faudrait-il regarder nos propres habitudes.","Quelle est la position de l'auteur ?",["Les jeunes n'utilisent pas trop leur téléphone.","Les adultes devraient d'abord changer leur comportement.","Il faut interdire les téléphones.","Les adolescents donnent le mauvais exemple."],1,"Avant de sermonner les adolescents, peut-être faudrait-il regarder nos propres habitudes.",["'Pas sans fondement' = the criticism is partly true.","Adults should look at their own habits first.","No ban is proposed.","It's adults who set a bad example."]),
]
dump(D+'placement.json', dict(
  listening=finish(pl,'P-L-'), reading=finish(pr,'P-R-'),
  selfWriting=["Write a short message to a friend (where, when, what)","Fill in a form with my personal details","Write 5–6 sentences about my daily routine","Give my opinion in writing with a reason ('parce que…')"],
  selfSpeaking=["Introduce myself for 30 seconds","Ask 5 simple questions using 'vous'","Talk about my work or studies for 1 minute","Give my opinion on a simple topic for 1 minute"]))

# ---------- Speaking phrases ----------
def P(task, rows): return [dict(id=f'{task}-{i:02d}', fr=fr, en=en) for i, (fr, en) in enumerate(rows, 1)]
speaking = dict(tasks=[
 dict(id='t1', short='Task 1', name='Task 1 · Introduce yourself', info='2 minutes, no preparation. Talk about yourself; the examiner may ask follow-up questions.',
  model=dict(fr="Bonjour ! Je m'appelle [prénom]. J'ai [âge] ans et je viens de [pays]. J'habite à [ville] depuis [nombre] ans. Je travaille comme [métier]. J'apprends le français parce que je veux vivre et travailler en français au Canada. Dans mes temps libres, j'aime [loisir] et passer du temps avec ma famille. Merci !",
             en="Hello! My name is… I'm … years old and I come from… I've lived in … for … years. I work as a… I'm learning French because I want to live and work in French in Canada. In my free time, I like … and spending time with my family. Thank you!"),
  phrases=P('t1',[
   ("Je m'appelle Sam et j'ai trente ans.","My name is Sam and I'm thirty."),
   ("Je viens du Mexique.","I come from Mexico."),
   ("J'habite à Toronto depuis trois ans.","I've lived in Toronto for three years."),
   ("Je suis marié et j'ai deux enfants.","I'm married and I have two children."),
   ("Je travaille comme cuisinier dans un restaurant.","I work as a cook in a restaurant."),
   ("Je suis étudiant en informatique.","I'm a computer science student."),
   ("J'apprends le français depuis deux mois.","I've been learning French for two months."),
   ("J'apprends le français parce que je veux travailler au Canada.","I'm learning French because I want to work in Canada."),
   ("Dans mes temps libres, j'aime cuisiner et regarder des films.","In my free time, I like cooking and watching movies."),
   ("Le week-end, je fais du sport avec mes amis.","On weekends, I play sports with my friends."),
   ("Mon objectif, c'est d'obtenir le niveau cinq.","My goal is to reach level five."),
   ("Plus tard, je voudrais travailler dans un bureau.","Later, I would like to work in an office."),
   ("J'aime le Canada parce que les gens sont accueillants.","I like Canada because people are welcoming."),
   ("Pouvez-vous répéter la question, s'il vous plaît ?","Can you repeat the question, please?"),
   ("Pouvez-vous parler un peu plus lentement ?","Can you speak a little more slowly?"),
  ])),
 dict(id='t2', short='Task 2', name='Task 2 · Ask questions (role-play)', info="5 min 30 s, including 2 minutes of preparation. You get a situation and ask the examiner questions. Always use 'vous'. Mix the 3 ways of asking.",
  model=dict(fr="Bonjour, j'aimerais avoir des renseignements sur le cours de cuisine. Quels sont les horaires ? Est-ce que le cours est pour les débutants ? Combien coûte l'inscription ? Faut-il apporter du matériel ? Merci beaucoup, bonne journée !",
             en="Hello, I'd like some information about the cooking class. What's the schedule? Is the class for beginners? How much is registration? Do I need to bring equipment? Thank you very much, have a good day!"),
  phrases=P('t2',[
   ("Bonjour, j'aimerais avoir quelques renseignements, s'il vous plaît.","Hello, I'd like some information, please."),
   ("Est-ce que vous êtes ouverts le dimanche ?","Are you open on Sundays? ('est-ce que' form)"),
   ("Vous êtes ouverts le dimanche ?","You're open on Sundays? (rising voice)"),
   ("Êtes-vous ouverts le dimanche ?","Are you open on Sundays? (inverted, more formal)"),
   ("Combien coûte l'inscription ?","How much is registration?"),
   ("À quelle heure commence le cours ?","What time does the class start?"),
   ("Combien de temps dure le cours ?","How long does the class last?"),
   ("Où se trouve le centre, exactement ?","Where exactly is the centre?"),
   ("Est-ce qu'il y a un rabais pour les étudiants ?","Is there a student discount?"),
   ("Qu'est-ce qu'il faut apporter ?","What do I need to bring?"),
   ("Comment est-ce que je peux payer ?","How can I pay?"),
   ("Faut-il réserver à l'avance ?","Do I need to book ahead?"),
   ("Pourriez-vous me donner plus de détails ?","Could you give me more details?"),
   ("Est-ce que je peux annuler si je ne peux pas venir ?","Can I cancel if I can't come?"),
   ("Merci beaucoup pour ces informations. Bonne journée !","Thanks a lot for the information. Have a good day!"),
  ])),
 dict(id='t3', short='Task 3', name='Task 3 · Give your opinion', info='4 min 30 s, no preparation. Give your opinion on a question and defend it with reasons and examples.',
  model=dict(fr="À mon avis, il est préférable de vivre en ville. D'abord, il y a plus d'emplois et de services. Ensuite, on n'a pas besoin de voiture grâce au transport en commun. Bien sûr, la campagne est plus calme, mais pour moi, la ville offre plus de possibilités. En conclusion, je préfère la ville.",
             en="In my opinion, it's better to live in the city. First, there are more jobs and services. Next, you don't need a car thanks to public transit. Of course, the countryside is quieter, but for me the city offers more opportunities. In conclusion, I prefer the city."),
  phrases=P('t3',[
   ("À mon avis, c'est une bonne idée.","In my opinion, it's a good idea."),
   ("Je pense que c'est important parce que…","I think it's important because…"),
   ("D'abord… Ensuite… Enfin…","First… Next… Finally…"),
   ("Par exemple, dans ma ville…","For example, in my city…"),
   ("D'un côté… mais de l'autre côté…","On one hand… but on the other hand…"),
   ("Je suis d'accord avec cette idée.","I agree with this idea."),
   ("Je ne suis pas d'accord, parce que…","I don't agree, because…"),
   ("Il y a des avantages et des inconvénients.","There are advantages and disadvantages."),
   ("Le principal avantage, c'est que…","The main advantage is that…"),
   ("Le problème, c'est que…","The problem is that…"),
   ("Cependant, il faut faire attention.","However, we have to be careful."),
   ("Dans mon pays, c'est différent.","In my country, it's different."),
   ("C'est une bonne question. Laissez-moi réfléchir.","That's a good question. Let me think."),
   ("Pour conclure, je dirais que…","To conclude, I would say that…"),
   ("Donc, pour moi, c'est la meilleure solution.","So, for me, it's the best solution."),
  ])),
])
dump(D+'speaking.json', speaking)

# ---------- Writing prompts ----------
def WP(task, rows): return [dict(id=f'{task}-{i}', fr=fr, en=en) for i, (fr, en) in enumerate(rows, 1)]
writing = dict(
 tasks=[
  dict(id='t1', short='Task 1', name='Task 1 · Short message', min=60, max=120, prompts=WP('t1',[
   ("Écrivez un message à un collègue pour lui dire que vous serez absent(e) demain. Expliquez pourquoi et ce qu'il doit faire à votre place.","Message a coworker: you'll be absent tomorrow. Say why and what they should do for you."),
   ("Invitez vos voisins à une petite fête chez vous samedi. Donnez la date, l'heure et ce qu'ils peuvent apporter.","Invite your neighbours to a small party on Saturday: date, time, what to bring."),
   ("Écrivez à votre professeur de français pour demander un rendez-vous. Expliquez la raison.","Write to your French teacher asking for a meeting. Explain why."),
   ("Un ami arrive dans votre ville la semaine prochaine. Écrivez-lui pour lui proposer un programme pour la journée.","A friend visits next week. Suggest a plan for the day."),
   ("Écrivez un message à votre propriétaire : quelque chose ne fonctionne pas dans votre logement.","Message your landlord: something in your apartment doesn't work."),
   ("Écrivez à un ami pour le remercier d'un cadeau et lui proposer de vous voir bientôt.","Thank a friend for a gift and suggest meeting soon."),
  ])),
  dict(id='t2', short='Task 2', name='Task 2 · Article or story', min=120, max=150, prompts=WP('t2',[
   ("Racontez dans un blogue votre première semaine dans un nouvel emploi ou une nouvelle ville. Qu'avez-vous aimé ? Qu'est-ce qui était difficile ?","Blog: your first week in a new job or city. What did you like? What was hard?"),
   ("Pour le journal de votre quartier, racontez une fête ou un événement auquel vous avez participé, et donnez votre avis.","Neighbourhood paper: tell about an event you attended and give your opinion."),
   ("Sur un forum de voyage, décrivez un endroit que vous avez visité et dites si vous le recommandez.","Travel forum: describe a place you visited and say if you recommend it."),
   ("Écrivez un courriel à une entreprise pour vous plaindre d'un produit ou d'un service. Expliquez le problème et ce que vous demandez.","Complaint email to a company: explain the problem and what you want."),
   ("Racontez dans un blogue comment vous apprenez le français : vos méthodes, vos difficultés et vos progrès.","Blog: how you're learning French — methods, difficulties, progress."),
   ("Décrivez une personne qui vous a beaucoup aidé(e) dans votre vie et expliquez pourquoi.","Describe someone who helped you a lot, and explain why."),
  ])),
  dict(id='t3', short='Task 3', name='Task 3 · Compare two points of view', min=120, max=180, prompts=WP('t3',[
   ("Document 1 : « Les cellulaires devraient être interdits à l'école : ils empêchent les élèves de se concentrer. » Document 2 : « Le cellulaire est un outil d'apprentissage utile, s'il est bien utilisé. » Présentez les deux points de vue, puis donnez votre opinion.","Phones at school: banned (distraction) vs useful learning tool. Present both, then your opinion."),
   ("Document 1 : « La ville offre plus d'emplois, de services et d'activités. » Document 2 : « La campagne permet une vie plus calme, plus saine et moins chère. » Présentez les deux points de vue, puis donnez votre opinion.","City (jobs, services) vs countryside (calm, healthy, cheaper). Present both, then your opinion."),
   ("Document 1 : « Acheter une maison, c'est investir pour l'avenir. » Document 2 : « Louer donne plus de liberté et moins de soucis. » Présentez les deux points de vue, puis donnez votre opinion.","Buying (investment) vs renting (freedom). Present both, then your opinion."),
   ("Document 1 : « Il faudrait limiter les voyages en avion pour protéger l'environnement. » Document 2 : « Voyager permet de découvrir d'autres cultures et ne doit pas être réservé aux riches. » Présentez les deux points de vue, puis donnez votre opinion.","Limit flights (environment) vs travel opens minds and shouldn't be only for the rich. Both views, then yours."),
   ("Document 1 : « Travailler au bureau crée de meilleures équipes. » Document 2 : « Le télétravail rend les employés plus heureux. » Présentez les deux points de vue, puis donnez votre opinion.","Office work (better teams) vs remote work (happier employees). Both views, then yours."),
   ("Document 1 : « Les enfants devraient apprendre deux langues dès la maternelle. » Document 2 : « Il vaut mieux bien maîtriser une langue avant d'en apprendre une autre. » Présentez les deux points de vue, puis donnez votre opinion.","Two languages from kindergarten vs master one language first. Both views, then yours."),
  ])),
 ],
 checklist=dict(
  t1=["Greeting and goodbye (Salut … À bientôt, or Bonjour Madame … Cordialement)","Answered every point in the task","Used 'tu' OR 'vous' the whole way, not both","Verbs correct: present, passé composé, futur proche","Checked le/la and accents","Between 60 and 120 words"],
  t2=["Clear beginning, middle and end","Told what happened (passé composé) and gave my opinion","Linking words: d'abord, ensuite, mais, parce que, donc","No word repeated too often","Between 120 and 150 words"],
  t3=["Short introduction of the topic","Document 1's view in my own words","Document 2's view in my own words","My opinion with at least 2 reasons","Linking words: d'un côté… de l'autre, cependant, à mon avis","Short conclusion","Between 120 and 180 words"],
 ))
dump(D+'writing.json', writing)
print('ok')
