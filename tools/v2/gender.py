"""Build a practical noun list. Articles are represented by the gender field."""
import json
from pathlib import Path

DATA = """
m|travail=work;emploi=job;bureau=office;collègue=coworker;patron=boss;salaire=salary;contrat=contract;horaire=schedule;poste=position;entretien=interview;dossier=file;projet=project;rapport=report;courriel=email;congé=leave;stage=internship;diplôme=diploma;service=department
f|entreprise=company;équipe=team;réunion=meeting;collègue=coworker;patronne=boss;paie=pay;carrière=career;formation=training;candidature=application;entrevue=interview;tâche=task;responsabilité=responsibility;pause=break;expérience=experience;promotion=promotion;évaluation=evaluation;présentation=presentation;profession=profession
m|logement=accommodation;appartement=apartment;immeuble=building;loyer=rent;quartier=neighborhood;voisin=neighbor;salon=living room;plafond=ceiling;mur=wall;sol=floor;balcon=balcony;garage=garage;meuble=piece of furniture;lit=bed;frigo=fridge;four=oven;chauffage=heating;déménagement=move
f|maison=house;chambre=bedroom;cuisine=kitchen;salle de bains=bathroom;porte=door;fenêtre=window;clé=key;table=table;chaise=chair;lampe=lamp;douche=shower;baignoire=bathtub;serviette=towel;prise=socket;facture=bill;adresse=address;location=rental;caution=deposit
m|médecin=doctor;dentiste=dentist;pharmacien=pharmacist;rendez-vous=appointment;symptôme=symptom;rhume=cold;mal de tête=headache;dos=back;bras=arm;genou=knee;pied=foot;ventre=belly;traitement=treatment;médicament=medication;comprimé=tablet;sommeil=sleep;stress=stress;repos=rest
f|clinique=clinic;infirmière=nurse;pharmacie=pharmacy;urgence=emergency;douleur=pain;fièvre=fever;toux=cough;allergie=allergy;tête=head;main=hand;jambе=leg;gorge=throat;dent=tooth;ordonnance=prescription;assurance=insurance;santé=health;fatigue=tiredness;consultation=consultation
m|voyage=trip;trajet=journey;billet=ticket;train=train;bus=bus;avion=plane;vélo=bicycle;métro=subway;taxi=taxi;aéroport=airport;passeport=passport;bagage=luggage;siège=seat;départ=departure;retard=delay;hôtel=hotel;plan=map;carrefour=intersection
f|gare=station;station=stop;route=road;rue=street;autoroute=highway;valise=suitcase;réservation=reservation;arrivée=arrival;destination=destination;frontière=border;carte=map;direction=direction;correspondance=connection;douane=customs;plage=beach;visite=visit;excursion=excursion;assurance voyage=travel insurance
m|pain=bread;fromage=cheese;lait=milk;beurre=butter;riz=rice;sel=salt;sucre=sugar;café=coffee;thé=tea;jus=juice;poulet=chicken;poisson=fish;œuf=egg;fruit=fruit;légume=vegetable;repas=meal;déjeuner=lunch;dîner=dinner
f|pomme=apple;banane=banana;orange=orange;fraise=strawberry;poire=pear;pêche=peach;carotte=carrot;pomme de terre=potato;salade=salad;soupe=soup;pâte=dough;farine=flour;viande=meat;eau=water;bière=beer;assiette=plate;fourchette=fork;cuillère=spoon
m|magasin=store;prix=price;panier=basket;chariot=shopping cart;ticket=receipt;rabais=discount;achat=purchase;client=customer;vendeur=salesperson;marché=market;rayon=aisle;comptant=cash;budget=budget;vêtement=clothing;chandail=sweater;pantalon=pants;chapeau=hat;cadeau=gift
f|caisse=checkout;carte bancaire=bank card;monnaie=change;réduction=discount;vente=sale;cliente=customer;vendeuse=salesperson;boutique=shop;épicerie=grocery store;taille=size;chemise=shirt;veste=jacket;robe=dress;chaussure=shoe;chaussette=sock;couleur=color;qualité=quality;garantie=warranty
m|cours=class;professeur=teacher;élève=pupil;étudiant=student;cahier=notebook;livre=book;stylo=pen;crayon=pencil;devoir=homework;examen=exam;test=test;résultat=result;mot=word;texte=text;exemple=example;dictionnaire=dictionary;ordinateur=computer;écran=screen
f|école=school;classe=classroom;leçon=lesson;professeure=teacher;étudiante=student;question=question;réponse=answer;page=page;phrase=sentence;lettre=letter;gomme=eraser;règle=ruler;note=grade;lecture=reading;bibliothèque=library;salle=room;imprimante=printer;souris=mouse
"""

rows = []
for line in DATA.strip().splitlines():
    gender, entries = line.split("|", 1)
    for entry in entries.split(";"):
        noun, en = entry.split("=", 1)
        noun = noun.replace("jambе", "jambe")
        row = {"id": f"n{len(rows)+1:03}", "noun": noun, "g": gender, "en": en}
        if gender == "f" and noun.endswith("tion"):
            row["rule"] = "Nouns ending in -tion are usually feminine."
        rows.append(row)
out = Path(__file__).resolve().parents[2] / "data/v2/gender.json"
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps({"nouns": rows}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
