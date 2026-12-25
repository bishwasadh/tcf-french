// Pictures for the words by theme, the long texts, the long recordings and Listening step by step. Drawn like the ones in art.js: around the point 0,0, inside 100 x 100.
// TALK_WORDS says which word shows which picture: 'object tint|word|word'. A word without a clear picture is left out: a wrong picture teaches a wrong meaning.
export const forTalk = ({ K, p, c, e, r, l, at, T, O, who }) => ({
  sad: () => who({ s: 1, sad: 1, t: K.blue }) + p('#7fc4f0', 'M-13-24q7 9 0 13-7-4 0-13z'),
  bored: () => who({ s: 0, sad: 1, h: '#8a4a22', t: K.leafd }) + r('#f3c6a0', -15, -36, 30, 5) + l(K.ink, 2.8, 'M-14-32h9M5-32h9') + p('#f3c6a0', 'M16-14q14-2 14 10l-6 30h-14l4-26z'),
  warn: () => p(K.yel, 'M-7-38q7-10 14 0l36 62q5 12-8 13h-70q-13-1-8-13z') + r(K.ink, -4, -16, 8, 28, 4) + c(K.ink, 0, 23, 5),
  photo: () => at(0, 0, 1, r(K.white, -36, -42, 72, 84, 5) + r(K.sky, -29, -35, 58, 52) + c(K.yel, 14, -20, 8) + p(K.leaf, 'M-29 17V2q16-16 30-2t28-8v25z') + p(K.red, 'M0 37q-11-6-9-12t9-1q7-5 9 1t-9 12z'), -7),
  plaster: () => at(0, 0, 1, r('#eebb8f', -46, -17, 92, 34, 17) + r('#d99c6a', -17, -17, 34, 34, 2) + [[-7, -7], [7, -7], [-7, 7], [7, 7], [0, 0]].map(([x, y]) => c('#eebb8f', x, y, 2.4)).join(''), -35),
  tools: () => at(0, 0, 1, r(K.wood, -5, -18, 10, 62, 4) + p(K.grey, 'M-24-40h34q12 2 16 14l-14-4v10h-36z'), -38) + at(0, 0, 1, r(K.red, -5, 0, 10, 40, 5) + r(K.grey, -3, -38, 6, 40, 2), 40),
  parking: () => r(K.blue, -40, -40, 80, 80, 14) + l(K.white, 5, 'M-32-32h64v64h-64z') + T(K.white, 0, 20, 56, 'P', 800),
  rocket: () => at(0, 0, 1, p('#ffb23d', 'M-9 26q9 24 18 0z') + p(K.red, 'M-13 6l-15 18 3 8 15-8zM13 6l15 18-3 8-15-8z') + p(K.white, 'M0-48q20 22 13 74h-26Q-20-26 0-48z') + p(K.red, 'M0-48q9 9 12 22h-24q3-13 12-22z') + c(K.blue, 0, -8, 7), 32),
  bell: () => c(K.woodd, 0, 34, 8) + p(K.gold, 'M-36 28q10-10 10-34 0-30 26-30t26 30q0 24 10 34z') + p(K.yel, 'M-20 14q4-10 4-24 2-16 14-18-6 20-4 42z') + r(K.woodd, -4, -46, 8, 12, 4),
  umbrella: () => l(K.ink, 5, 'M0-34v66q0 12 11 12 9 0 9-9') + p(K.red, 'M-45 2q2-42 45-42t45 42q-8-9-15 0-7-9-15 0-7-9-15 0-7-9-15 0-7-9-15 0-7-9-15 0z') + p(K.deep, 'M-15 2q2-30 15-42 13 12 15 42-7-9-15 0-7-9-15 0z'),
  lighthouse: () => p(K.yel, 'M-10-32l-36-12v24zM10-32l36-12v24z') + p(K.white, 'M-12-20h24l7 58h-38z') + p(K.red, 'M-14-6h28l2 15h-32zM-18 24h36l1 14h-38z') + r(K.navy, -13, -26, 26, 6, 2) + r(K.lit, -9, -38, 18, 12) + p(K.red, 'M-13-38Q0-52 13-38z') + e(K.blue, 0, 41, 40, 6),
  bench: () => l(K.navy, 5, 'M-32-22v60M32-22v60') + r(K.wood, -44, -26, 88, 9, 3) + r(K.wood, -44, -12, 88, 9, 3) + r(K.woodd, -46, 8, 92, 11, 3),
  kettle: () => l(K.ink, 6, 'M-20-20q0-22 20-22t20 22') + p(K.red, 'M-32 36q-6-54 32-56 38 2 32 56z') + p(K.red, 'M28 0l18-14 4 6-18 26z') + e(K.deep, 0, -20, 15, 5) + c(K.ink, 0, -25, 4) + p('#ff9376', 'M-22 22q-2-26 12-32-8 12-6 32z'),
  wallet: () => r(K.leaf, -30, -26, 54, 20, 2) + r(K.wood, -42, -18, 80, 54, 8) + r(K.woodd, -42, -18, 80, 10, 5) + r('#dfa274', 14, 0, 32, 20, 8) + c(K.yel, 26, 10, 4.5),
  stamp: () => r(K.white, -34, -40, 68, 80, 3) + [-34, -20, -6, 8, 22, 34].map(x => c(K.pale, x, -40, 4) + c(K.pale, x, 40, 4)).join('') + r(K.mint, -26, -31, 52, 62) + at(0, 2, .56, O.leaf()),
  broken: () => c(K.white, 0, 0, 40) + c('#e6eef0', 0, 0, 26) + l(K.ink, 4, 'M4-40l-10 20 13 12-11 15 9 13-8 20') + p(K.grey, 'M34-32l12-10 4 18-12 6z'),
  lift: () => r(K.grey, -36, -44, 72, 88, 4) + r(K.white, -28, -26, 27, 70) + r(K.white, 1, -26, 27, 70) + p(K.leaf, 'M-14-31l7-8 7 8z') + p(K.red, 'M0-39h14l-7 8z') + l(K.grey, 3, 'M0-26v70'),
  frame: () => r(K.gold, -45, -36, 90, 72, 3) + r(K.woodd, -38, -29, 76, 58) + r('#1d5f86', -35, -26, 70, 52) + c(K.yel, 17, -11, 9) + p(K.leafd, 'M-35 26V8q18-18 34-2t36-6v26z') + l(K.white, 2.5, 'M-28-16q9-7 16 0t15-2M-22-5q8-6 14 0'),
  board: () => r(K.woodd, -46, -36, 92, 64, 4) + r(K.leafd, -40, -30, 80, 52, 2) + T(K.white, 0, 5, 27, 'a é i', 600) + r(K.wood, -46, 26, 92, 7, 2) + r(K.white, 14, 23, 16, 4, 1),
  tray: () => r(K.ink, -44, -30, 88, 62, 9) + r('#3a4a52', -38, -24, 42, 50, 6) + r('#3a4a52', 9, -24, 29, 23, 5) + r('#3a4a52', 9, 4, 29, 22, 5) + e(K.gold, -17, -5, 15, 10) + e(K.red, -17, 13, 15, 8) + c(K.leaf, 18, -13, 6) + c(K.leaf, 28, -11, 6) + c('#f28a2e', 18, 15, 5) + c('#f28a2e', 29, 15, 5),
  shovel: () => at(0, 0, 1, r(K.woodd, -4, -46, 8, 58, 3) + r(K.woodd, -13, -48, 26, 8, 4) + p(K.red, 'M-20 8h40v24q0 12-20 14-20-2-20-14z') + p(K.white, 'M-17 34q17-14 34-2l-2 6q-7 7-15 8-14-1-17-12z'), 28) + c(K.white, -30, 32, 6) + c(K.white, -20, 41, 5),
  weights: () => r(K.grey, -40, -4, 80, 8, 3) + r(K.navy, -36, -24, 12, 48, 5) + r(K.navy, 24, -24, 12, 48, 5) + r(K.red, -46, -16, 10, 32, 4) + r(K.red, 36, -16, 10, 32, 4),
  rackets: () => [-20, 20].map(x => at(x, 0, 1, e(K.wood, 0, -8, 17, 32) + e(K.cream, 0, -8, 12, 27) + l(K.wood, 2, 'M-11-18h22M-12-6h24M-10 6h20M-4-32v48M4-32v48') + l(K.wood, 6, 'M0 24v20'), x / 2.4)).join(''),
  jam3: () => at(-20, -18, .56, O.car()) + at(20, 2, .56, O.bus()) + at(-20, 24, .56, O.car()),
  truck: () => r(K.white, -46, -26, 56, 48, 4) + p(K.red, 'M14-14h16q6 0 9 7l7 13v16H14z') + p(K.pale, 'M20-8h10q3 0 5 5l4 8H20z') + r(K.teal, -46, 6, 56, 6) + c(K.ink, -26, 26, 10) + c(K.ink, 28, 26, 10) + c(K.grey, -26, 26, 4) + c(K.grey, 28, 26, 4),
  crowd: () => at(-30, -10, .5, O.p3()) + at(2, -14, .5, O.p5()) + at(32, -8, .5, O.p7()) + at(-18, 12, .58, O.p4()) + at(18, 14, .58, O.p2()) + at(-40, 24, .5, O.p6()) + at(42, 26, .5, O.p8()) + at(0, 32, .6, O.p1()),
  langs: () => p(K.white, 'M-46-40h58q6 0 6 6v28q0 6-6 6h-34l-12 13V0h-12q-6 0-6-6v-28q0-6 6-6z') + T(K.teald, -14, -10, 26, 'fr', 800) + p(K.navy, 'M-10 2h50q6 0 6 6v24q0 6-6 6h-4v11L22 38H-10q-6 0-6-6V8q0-6 6-6z') + T(K.white, 15, 28, 24, 'en', 800),
});
export const TALK_WORDS = `suitcase teal|voyager seul|un nouvel arrivant
plane teal|partir en vacances
group sun|voyager en groupe|l'esprit d'équipe|rencontrer des gens
hotel blue|un séjour|une auberge
bus red|les transports|le transport en commun|un autocar
map leaf|découvrir
dove blue|la liberté
sun teal|profiter de|prendre congé|cet été
suitcase sun|les vacances
sad sand|se sentir seul|être isolé|se décourager|avoir le mal du pays|déçu|décourager
pricey teal|coûter cher|coûteux|un loyer élevé
warn blue|dangereux|un accident
list teal|prévoir|tout organiser|une liste d'attente
plate pink|partager un repas
family leaf|les proches|loin de sa famille
broom sun|les tâches ménagères
kids sun|élever un enfant|une garderie|garder les enfants
talk pink|se parler
help blue|s'entraider|un bénévole|faire du bénévolat|soutenir
photo sand|un bon souvenir
heart sun|être proche de|émouvant
storm sand|une dispute
hurry teal|être occupé|être pressé
phoner red|à distance|rester en contact|rappeler|rester en ligne
phone teal|joindre quelqu'un
timer sun|manquer de temps|perdre du temps|la pression
laptop leaf|le télétravail|apprendre en ligne|un logiciel
timer teal|attendre
clock blue|les heures de travail|la même heure|quelle heure
worker teal|un métier
student leaf|un stage
stopw pink|gagner du temps
rocket blue|être motivé|motivant
cal sand|un horaire flexible|son horaire
headache teal|le stress
plug pink|se déconnecter
coins navy|être mal payé|le budget|économiser|le pourboire
house teal|acheter une maison|se loger|rester à la maison
city sun|vivre au centre-ville
houses pink|la banlieue|le quartier
shop leaf|les services|un petit commerce
walk sun|tout faire à pied|un trottoir|à pied
shoes sun|flâner
pin teal|être bien situé|un emplacement
door leaf|plus d'espace|portes ouvertes|s'ouvrir aux autres
megaphone sun|bruyant|protester
smoke sand|la pollution|polluer
far leaf|loin de tout|loin du travail
weights red|faire de l'exercice|un entraînement
mug teal|prendre une pause
again sun|une habitude|d'habitude|avoir l'habitude de|renouveler
arm sun|être en forme
bath pink|se détendre
battery leaf|avoir de l'énergie
bed navy|mieux dormir
ill teal|tomber malade
chair teal|rester assis
desk navy|trop travailler
tired sand|revenir fatigué|avoir sommeil
pot sand|un repas fait maison|un repas chaud
cook teal|cuisiner
eggs red|les ingrédients
tray sun|un plat préparé
apple teal|bon pour la santé
look leaf|savoir ce qu'on mange|chercher une information|comparer les prix|vérifier
spoon red|goûter
salt pink|trop salé
soap blue|faire la vaisselle
trash leaf|gaspiller|le gaspillage|les emballages
ball sun|le sport en équipe
medal teal|une compétition|un classement
badge leaf|s'inscrire à un club|s'inscrire à|réservé à
two teal|se faire des amis|connaître ses voisins|ensemble
stairs leaf|progresser|une étape|une marche
scales teal|respecter les règles
plaster teal|se blesser|un pansement
arrowdown red|perdre un match|échouer|un échec
phone sun|le temps d'écran
swipe pink|les réseaux sociaux
printer teal|un appareil
yes leaf|facile à utiliser|être d'accord
chain sand|dépendre de|relier
lock sun|la vie privée
eyes red|fatiguer les yeux
planet navy|la planète
solar sun|l'énergie
greentree blue|protéger la nature
nose teal|respirer
recycle leaf|réutiliser|de seconde main
tap sand|un geste simple
tap blue|une fuite|une fuite d'eau
jam3 sand|les embouteillages|un bouchon
hot navy|le changement climatique|la chaleur|étouffant
books sun|une matière
board sun|un cours
teacher teal|un enseignant
diploma leaf|réussir un examen|une formation
bulb red|comprendre la leçon
handshake sun|la confiance|trouver un emploi|recruter|en échange
ask teal|poser des questions
slow sun|à son rythme
bored sun|s'ennuyer|ennuyeux
pencil pink|trop de devoirs
field blue|la campagne
building teal|une grande ville
church leaf|un village
forest blue|la nature
sea sand|le calme|la mer
wind teal|l'air pur|du vent
film leaf|beaucoup d'activités|les sous-titres|le film commence
car sand|avoir besoin d'une voiture|le covoiturage
crowd sand|la foule|trop de monde|une foule|une file
puzzle teal|s'adapter|s'intégrer|apprendre en s'amusant
bags leaf|faire des achats
parcel teal|la livraison|un colis|recevoir
cart teal|une commande
star navy|de bonne qualité
shirt teal|essayer un vêtement
bubble sun|un bon conseil|un conseil|conseiller
card pink|trop dépenser
broken teal|un défaut|brisé
bill sun|les frais|une facture|un reçu|la facture d'électricité
cal red|un jour férié
party sun|fêter
tree leaf|une tradition
plane sun|changer d'air
tent leaf|en plein air
women leaf|passer du temps avec
guitar sun|un bon moment
map sand|une province
talk sun|parler plusieurs langues
langs blue|les deux langues officielles
kids leaf|la diversité
cold teal|le froid
mountain sun|un défi|grimper
frame teal|une exposition
mask pink|un spectacle
palette teal|un artiste
ticketbox teal|le prix d'entrée|un billet
dunno leaf|difficile à suivre|hésiter|douter
tools sun|un outil|réparer
worker sand|un atelier
bill teal|une amende
sun navy|le lever du soleil
rackets blue|des raquettes
no sun|annuler|annulé|interdit|fermé aux voitures
house leaf|un toit|le toit
basket sun|récolter
feather teal|léger
plant sun|une graine|pousser
swim sun|nager
bread red|un boulanger|la boulangerie
chart sun|un bilan|augmenter
bike sun|une piste cyclable|le vélo|faire du vélo
parking sand|le stationnement
pharm sun|soulager
lamp teal|éteindre
bell teal|une cloche
lighthouse navy|un phare
seller sun|une caisse|les caisses|un serveur, une serveuse
nurse leaf|une aide-soignante|une infirmière
flour red|pétrir
cloud blue|la brume
mail teal|le destinataire|envoyer|par la poste
parcel leaf|une boîte
houses teal|déménager
truck sun|le camion|un camion
shovel blue|le déneigement|déneiger
ring pink|se marier
sun sand|tôt|le matin
door teal|un invité
fire sand|le chauffage|chauffage compris
umbrella sun|un parapluie|l'assurance
cone teal|des travaux|les travaux
kettle sand|la bouilloire
mic sun|enregistrer
music pink|une maison de disques
bench leaf|un banc
bird sun|une espèce
book sun|un mode d'emploi
exam sun|une note
tag teal|moins cher
key sun|le propriétaire
p2 sun|une sœur|la voisine
p5 teal|ma tante
driver teal|un chauffeur
gift blue|l'anniversaire
cal leaf|prendre rendez-vous|quel jour
timer red|la date limite
cat sand|les animaux
passport sun|une pièce d'identité
list sand|un bail
wallet teal|un portefeuille
stamp sun|un timbre
lift blue|un ascenseur
window blue|la vue
sun red|lumineux
moon navy|hier soir|sombre
money sun|rembourser
coins teal|un remboursement
desk teal|un poste
help sand|j'ai besoin de|avoir besoin de
wave sun|accueillant|l'accueil
shirt blue|un chandail
teacup sun|un thé
milk blue|du lait
pie sand|une tarte aux pommes
glass sun|boire
station sun|le quai
train teal|la voie
stopw sun|une course|rapide
chair sun|la salle d'attente|de la place
cat teal|un animal
heart pink|s'occuper de|rapprocher
sun pink|se lever tôt|le temps libre
bed blue|se coucher tard
cal teal|la journée
tired teal|être fatigué
no pink|interdire
warn sand|une urgence
p7 sun|tout seul
eraser teal|une erreur
again leaf|pratiquer|remplacer
bus teal|les transports en commun
pie teal|partager
broom teal|le ménage
books teal|les études
money pink|gagner de l'argent
help leaf|le bénévolat
sofa blue|se reposer
mail sand|donner des nouvelles
two sun|en personne
p4 sun|être heureux
heart leaf|le bonheur
headache leaf|s'inquiéter
printer sun|une machine`;
