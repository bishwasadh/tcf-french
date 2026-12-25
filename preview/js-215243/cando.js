// What NCLC 5 means (#/cando): what a person can do in French at level 5 and at level 7, in plain words, each with a sentence and the page to practise it.
// Written in our own words after the "CLB/NCLC Overview of Competencies" of the Centre for Canadian Language Benchmarks (language.ca), read on 2026-12-25.
// The learner ticks what already works. A tick is a feeling and no score, and nothing in the app depends on it. Kept in state.zero under cd-<id>: { date, on }.
import { state, save, today } from './store.js';
import { $, esc, render } from './ui.js';
import { TARGET, MAX } from './scoring.js';
import { monthThreeGoal } from './v2.js';
import { art } from './social.js';
import { icon } from './icons.js';

const NAMES = { listening: 'Listening', speaking: 'Speaking', reading: 'Reading', writing: 'Writing' };
// [id, what you can do, a sentence of that level, its English, the page, what the page is called]
export const CAN = {
  5: {
    listening: [
      ['l1', 'You get the main point of a talk about everyday things, and some details.', 'Le bus est en retard, on se retrouve à dix-huit heures.', 'The bus is late, we meet at 6 p.m.', '#/ladder', 'Listening, step by step'],
      ['l2', 'You follow instructions with a few steps, one after the other.', "Remplissez le formulaire, puis attendez qu'on vous appelle.", 'Fill in the form, then wait until you are called.', '#/listening', 'Listening questions'],
      ['l3', 'You understand a phone message: who, what and when.', 'Votre rendez-vous de mardi est reporté à jeudi.', 'Your Tuesday appointment is moved to Thursday.', '#/recordings', 'Long recordings'],
      ['l4', 'You follow someone who tells what happened to them.', "J'ai raté mon train, alors j'ai pris un taxi.", 'I missed my train, so I took a taxi.', '#/story', 'Stories'],
    ],
    speaking: [
      ['s1', 'You talk about yourself, your family, your work and your day.', "J'habite ici depuis un an et je travaille dans un restaurant.", 'I have lived here for a year and I work in a restaurant.', '#/about', 'Talk about yourself'],
      ['s2', 'You ask for information and use the answer to ask more.', "C'est combien par mois ? Et le chauffage est inclus ?", 'How much is it a month? And is the heating included?', '#/talk', 'Role-plays'],
      ['s3', 'You tell what you did, what you do and what you will do, in the right order.', "D'abord, j'ai mangé. Ensuite, je suis sorti. Demain, je vais me reposer.", 'First I ate. Then I went out. Tomorrow I am going to rest.', '#/verbs', 'Verbs'],
      ['s4', 'You suggest something, or give simple advice, and say why.', 'Tu devrais prendre le métro, c’est plus rapide.', 'You should take the metro, it is faster.', '#/opinion', 'Give your opinion'],
    ],
    reading: [
      ['r1', 'You find one or two facts in an ad, a timetable or a form.', 'Ouvert du mardi au samedi, de 10 h à 18 h.', 'Open Tuesday to Saturday, 10 a.m. to 6 p.m.', '#/reads', 'Reading, step by step'],
      ['r2', 'You follow written instructions, step by step.', 'Coupez les légumes et faites-les cuire vingt minutes.', 'Cut the vegetables and cook them for twenty minutes.', '#/reading', 'Reading questions'],
      ['r3', 'You understand an email from a friend, a neighbour or your boss.', 'Je ne peux pas venir vendredi. On peut changer la date ?', 'I cannot come on Friday. Can we change the date?', '#/reading', 'Reading questions'],
      ['r4', 'You understand a short article on a topic you know, without every word.', 'La ville ouvre deux nouvelles patinoires cet hiver.', 'The city opens two new skating rinks this winter.', '#/long', 'Long texts'],
    ],
    writing: [
      ['w1', 'You write a short message to a friend, a neighbour or your boss.', 'Bonjour, je suis malade. Je reviens mercredi.', 'Hello, I am sick. I am back on Wednesday.', '#/writing/t1', 'Exam writing, task 1'],
      ['w2', 'You write a paragraph about something that happened, in the right order.', "Samedi, nous sommes allés au lac. L'après-midi, il a plu.", 'On Saturday we went to the lake. In the afternoon it rained.', '#/writing/t2', 'Exam writing, task 2'],
      ['w3', 'You fill in a form with your details.', 'Nom, prénom, date de naissance, adresse, code postal', 'Last name, first name, date of birth, address, postal code', '#/firsttext', 'Your first texts'],
      ['w4', 'You note the facts while you listen: a name, a time, a price.', 'Mme Roy, lundi, 14 h 30, 45 $', 'Mrs. Roy, Monday, 2:30 p.m., $45', '#/dictation', 'Type what you hear'],
    ],
  },
  7: {
    listening: [
      ['l1', 'You follow a longer talk, also when it jumps back and forth in time.', "Avant de partir, elle avait déjà vendu l'appartement.", 'Before she left, she had already sold the apartment.', '#/recordings', 'Long recordings'],
      ['l2', 'You hear what somebody feels: hope, thanks, disappointment.', "J'aurais aimé que ça se passe autrement.", 'I would have liked it to go another way.', '#/listening/B1', 'Listening questions, B1'],
      ['l3', 'You follow longer instructions for something you have never done.', 'Une fois le filtre retiré, rincez-le avant de le remettre.', 'Once the filter is out, rinse it before you put it back.', '#/listening/B2', 'Listening questions, B2'],
      ['l4', 'You follow a report on the radio about work, society or health.', 'Selon cette étude, le télétravail réduit le stress.', 'According to this study, working from home lowers stress.', '#/real', 'Real French'],
    ],
    speaking: [
      ['s1', 'You talk with ease in many everyday situations, also new ones.', 'Je vous appelle parce que je n’ai toujours pas reçu mon colis.', 'I am calling because I still have not received my parcel.', '#/talk', 'Role-plays'],
      ['s2', 'You give your opinion, and you show how sure you are.', "Je dirais que oui, même si je comprends l'autre avis.", 'I would say yes, even if I understand the other view.', '#/opinion', 'Give your opinion'],
      ['s3', 'You explain something in detail: how it works, what to watch out for.', 'Faites attention, car le contrat se renouvelle tout seul.', 'Be careful, because the contract renews by itself.', '#/questions', 'Exam questions'],
      ['s4', 'You talk about ideas, not only about things: freedom, work, the environment.', 'La liberté, pour moi, c’est de pouvoir choisir.', 'Freedom, for me, is being able to choose.', '#/challenge', 'One minute of talking'],
    ],
    reading: [
      ['r1', 'You put three or four facts from one text together.', 'Le prix, la durée et les dates changent selon le groupe.', 'The price, the length and the dates change with the group.', '#/long', 'Long texts'],
      ['r2', 'You understand longer reports, stories and letters.', 'Malgré les travaux, le quartier attire de nouvelles familles.', 'In spite of the works, the area attracts new families.', '#/reading/B1', 'Reading questions, B1'],
      ['r3', 'You see what the writer thinks, also when it is not said openly.', 'Reste à savoir qui paiera la facture.', 'It remains to be seen who will pay the bill.', '#/reading/B2', 'Reading questions, B2'],
      ['r4', 'You find and use what you need in a guide or on a public website.', "Pour être admissible, il faut habiter au pays depuis un an.", 'To qualify, you must have lived in the country for a year.', '#/real', 'Real French'],
    ],
    writing: [
      ['w1', 'You write formal and friendly letters, each in its own tone.', 'Je vous serais reconnaissant de me répondre avant lundi.', 'I would be grateful if you answered me before Monday.', '#/write', 'Write step by step'],
      ['w2', 'You write two or three paragraphs that belong together.', "D'une part, c'est pratique. D'autre part, ça coûte cher.", 'On the one hand it is practical. On the other hand it is expensive.', '#/join', 'Better sentences'],
      ['w3', 'You compare two things or two opinions, with reasons.', 'Le premier texte est pour, tandis que le second a des doutes.', 'The first text is in favour, while the second one has doubts.', '#/writing/t3', 'Exam writing, task 3'],
      ['w4', 'You say the main ideas of a text again in your own words.', "En bref, l'auteur pense qu'il faut agir plus tôt.", 'In short, the author thinks that one must act sooner.', '#/writeback', 'Write it back'],
    ],
  },
};
const LEVELS = [5, 7], key = (lvl, id) => `cd-${id[0]}${lvl}${id[1]}`, on = (lvl, id) => !!state.zero[key(lvl, id)]?.on, all = lvl => Object.values(CAN[lvl]).flat();
export const ticked = lvl => all(lvl).filter(x => on(lvl, x[0])).length;
export const canRow = () => `<ul class="rows"><li data-k="mock"><a class="zrow" href="#/cando">${art('medal', 'sun')}<span class="grow">What NCLC 5 means<span class="small muted sub">${ticked(5) ? `${ticked(5)} of ${all(5).length} things you can do already` : 'What you can do at that level, in plain words'}</span></span></a></li></ul>`;

export function screenCanDo(pick) {
  const lvl = LEVELS.includes(+pick) ? +pick : monthThreeGoal() ? 7 : 5, n = all(lvl).length;
  const say = () => { const k = ticked(lvl); return k === n ? `You ticked all ${n}` : k ? `${k} of ${n} already` : 'Tick what you can do already'; };
  render(`What NCLC ${lvl} means`, `<section class="lead"><h2 id="cdn">${say()}</h2><p>${lvl === 5 ? 'At level 5 you manage everyday life in French, when people speak clearly and the topic is one you know.' : 'At level 7 you manage most of daily life and work in French, also with topics that are new to you.'} Your ticks are for you, they are not a score. Only a test shows where you really are.</p><a class="btn wide" id="cdmock" href="#/mock"${ticked(lvl) === n ? '' : ' hidden'}>Try a whole mock test</a></section>
    <div class="tabs2">${LEVELS.map(l => `<button class="${l === lvl ? 'on' : ''}" data-l="${l}">NCLC ${l}</button>`).join('')}</div>
    ${Object.entries(CAN[lvl]).map(([sk, L]) => `<section class="group cando"><h3>${NAMES[sk]} <span class="muted">${TARGET[sk][lvl]} of ${MAX[sk]} in the TCF Canada</span></h3><ul>${L.map(([id, t, fr, en, href, name]) => `<li><button class="cdtick" role="checkbox" aria-checked="${on(lvl, id)}" data-id="${id}"><i>${icon('check')}</i><span>${esc(t)}</span></button><p class="cdex"><span lang="fr" class="tapfr">${esc(fr)}</span><span class="small muted sub">${esc(en)}</span><a class="fb-more" href="${href}">${esc(name)}</a></p></li>`).join('')}</ul></section>`).join('')}
    <p class="small muted">In our own words, after the Canadian language levels of the <a href="https://www.language.ca" target="_blank" rel="noopener">Centre for Canadian Language Benchmarks</a>. The numbers are what Canada asks for in the TCF Canada.</p>`, { back: '#/exam', tab: 'tests' });
  document.querySelectorAll('#view [data-l]').forEach(b => b.onclick = () => { location.hash = '#/cando/' + b.dataset.l; });
  document.querySelectorAll('#view .cdtick').forEach(b => b.onclick = () => { const k = key(lvl, b.dataset.id), now = !state.zero[k]?.on; state.zero[k] = { date: today(), on: now }; b.setAttribute('aria-checked', now); $('#cdn').textContent = say(); $('#cdmock').hidden = ticked(lvl) < n; save(); });
}
