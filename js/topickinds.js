// The writing topics in groups: there are many topics, but only a few kinds of text. Learn a few beginnings for a kind and they fit every topic of it.
// Used by the list of all topics (js/app.js), by the page of one topic, and by the test tools/tests/fast/write.mjs (every topic stands in exactly one group).
import { esc } from './ui.js';
// [task, name, what these texts have in common, topics, beginnings: French | English]. A beginning has to fit EVERY topic of its group: go through them all when you add one.
const K = [
  ['t1', 'Invite one friend', 'What, when and where, then ask if it suits them.', '4 14 19', ['Est-ce que tu veux venir avec moi … ? | Do you want to come with me …?', 'On pourrait aller … | We could go …', 'Dis-moi si ça te va. | Tell me if that suits you.']],
  ['t1', 'Invite a group', 'What, when and where, then ask for an answer. Say vous, because they are several.', '2 15 22 25', ['Je vous invite à … | I invite you to …', 'Ça commence … | It starts …', "Répondez-moi avant …, s'il vous plaît. | Please answer me before …"]],
  ['t1', 'Ask for a booking, a meeting or information', 'Say what you want, then ask two or three questions.', '3 16 23 24 26', ['Je vous écris pour … | I am writing to you to …', "J'aimerais savoir si … | I would like to know if …", "Pouvez-vous me répondre avant …, s'il vous plaît ? | Can you answer me before …, please?"]],
  ['t1', 'Give your news or say thank you', 'What is new, one nice detail, then something for the other person.', '6 13 17', ["Je t'écris pour … | I am writing to you to …", "Ce que j'aime le plus, c'est … | What I like most is …", "J'espère te voir bientôt. | I hope to see you soon."]],
  ['t1', 'Help somebody with advice or the way', 'One step after the other, in the right order.', '9 18', ["D'abord, tu dois … | First you have to …", "Ensuite, n'oublie pas de … | Then don't forget to …", 'Si tu as un problème, appelle-moi. | If you have a problem, call me.']],
  ['t1', 'Say there is a problem, ask for help', 'What happened, and what the other person can do.', '1 5 7 8 12', ['Voici ce qui se passe : … | This is what is happening: …', "J'ai besoin d'aide pour … | I need help with …", "Merci d'avance ! | Thanks in advance!"]],
  ['t1', 'Write a note or an ad for everybody', 'What it is about, two or three facts, and how to reach you.', '10 11 20 21', ["C'est un … | It is a …", 'Écrivez-moi si … | Write to me if …', "Vous pouvez m'appeler après … | You can call me after …"]],
  ['t2', 'Tell what happened', 'First, then, in the end, and what you thought of it.', '1 2 7 13 15 16 20 21 22 23', ['Tout a commencé … | It all started …', "D'abord, … Ensuite, … | First … Then …", "Je n'oublierai jamais … | I will never forget …"]],
  ['t2', 'Complain politely', 'What you bought, what is wrong, and what you ask for.', '4', ["J'ai acheté …, mais … | I bought …, but …", "Le problème, c'est que … | The problem is that …", 'Je vous demande de … | I ask you to …']],
  ['t2', 'An experience that changed you', 'How it was in the beginning, what you learned, and how you are today.', '6 8 12 14 17 18 24', ['Au début, … | In the beginning, …', "Petit à petit, j'ai appris à … | Little by little I learned to …", "Aujourd'hui, je … | Today I …"]],
  ['t2', 'Present something you like', 'What it is, what you like, and what the reader should do.', '3 11 19 25 26', ['Je voudrais vous parler de … | I would like to tell you about …', "Ce que j'aime surtout, c'est … | What I like most is …", 'Je vous conseille de … | I advise you to …']],
  ['t2', 'Share a good habit', 'What you do, why it works, and how the reader can start.', '5 9 10', ['Chaque jour, je … | Every day I …', "C'est plus facile quand … | It is easier when …", 'Commencez par … | Start with …']],
  ['t3', 'Children and school', 'Think of pupils, parents and teachers.', '1 6 10 11 14 16 28', ['Les enfants ont besoin de … | Children need …', 'Les parents peuvent … | Parents can …', 'À mon avis, une règle simple suffit : … | In my opinion, one simple rule is enough: …']],
  ['t3', 'Work and learning', 'Think of your own job, and of what you have seen.', '5 9 12 19 22 23', ['Dans mon travail, … | In my job, …', "D'après mon expérience, … | In my experience, …", "Ce n'est pas pareil pour tout le monde. | It is not the same for everybody."]],
  ['t3', 'City, home and shopping', 'Think of money, time and noise.', '2 3 7 8 18 26', ['Dans mon quartier, … | In my neighbourhood, …', 'Ça coûte moins cher de … | It costs less to …', 'Tout dépend de … | It all depends on …']],
  ['t3', 'Nature and energy', 'Think of today, of the price and of our children.', '4 13 25 29 30', ['Il faut protéger … | We have to protect …', 'Ça coûte cher, mais … | It costs a lot, but …', 'Nos enfants vont … | Our children will …']],
  ['t3', 'Health, news and free time', 'Think of what is easy, and of what you lose.', '15 17 20 21 24 27', ["Le plus grand avantage, c'est … | The biggest advantage is …", 'Par contre, on perd … | On the other hand, you lose …', 'Moi, je préfère … | I prefer …']],
];
export const KINDS = K.map(([task, name, what, ids, say]) => ({ task, name, what, ids: ids.split(' ').map(n => `${task}-${n}`), say: say.map(s => s.split(' | ')) }));
export const kindOf = id => KINDS.find(k => k.ids.includes(id));
// The groups of one task with their topics. A topic without a group is never lost: it stands in a last one.
export function byKind(task) {
  const left = new Map(task.prompts.map(p => [p.id, p])), out = [];
  for (const k of KINDS.filter(k => k.task === task.id)) { const P = k.ids.map(i => left.get(i)).filter(Boolean); P.forEach(p => left.delete(p.id)); if (P.length) out.push({ ...k, topics: P }); }
  if (left.size) out.push({ task: task.id, name: 'More topics', what: '', say: [], topics: [...left.values()] });
  return out;
}
const lines = (k, put) => `<ul class="list ksay">${k.say.map(([f, e]) => `<li class="spread"><span><span lang="fr" class="tapfr">${esc(f)}</span><div class="small muted">${esc(e)}</div></span>${put ? `<button class="ghost" data-ins="${esc(f.replace(/ …$/, ''))}" aria-label="Insert">＋</button>` : ''}</li>`).join('')}</ul>`;
export const kindSentences = k => (k.say.length ? `<details class="ksay"><summary>Three beginnings that help</summary>${lines(k)}</details>` : '');
// On the page of one topic: which kind of text it is, and three beginnings. The plus puts one into the text, and the learner finishes it.
export function kindHtml(id) {
  const k = kindOf(id); if (!k) return '';
  return `<details class="card" style="margin-top:10px"><summary>Three beginnings that help</summary><p class="small muted"><b>${esc(k.name)}.</b> ${esc(k.what)} Finish them with your own ideas.</p>${lines(k, true)}</details>`;
}
// The self-check of one topic. A letter to a landlord ends in another way than one to a friend, and an ad has no greeting at all.
const WHO = [
  ['1 4 6 9 13 14 17 18 19', 'Greeting and goodbye: "Salut …" and "À bientôt"', 'Said "tu" the whole way, because you know this person well'],
  ['2 10 12 15 22 25', 'Greeting and goodbye: "Bonjour à tous" and "À bientôt"', 'Said "vous" the whole way, because you write to several people'],
  ['3 5 7 8 16 23 24 26', 'Greeting and goodbye: "Bonjour Madame" and "Cordialement"', 'Said "vous" the whole way, because this person is not a friend'],
  ['11 20 21', 'The first line says what it is, the last one how to reach you', 'Said "vous" the whole way, because anybody can read it'],
];
const SAID = {
  'Complain politely': 'Greeting, what is wrong, what I ask for, and "Cordialement"',
  'An experience that changed you': 'How it was before, what changed, and how I am today',
  'Present something you like': 'What it is, what I like about it, and what the reader should do',
  'Share a good habit': 'What I do, why it works, and how the reader can start',
};
export function checksOf(id, base) {
  const [task, n] = id.split('-'), out = [...base];
  if (task === 't1') { const w = WHO.find(w => w[0].split(' ').includes(n)); if (w) { out[0] = w[1]; out[2] = w[2]; } }
  if (task === 't2' && SAID[kindOf(id)?.name]) out[1] = SAID[kindOf(id).name];
  return out;
}
// Which of the ready phrases fit this kind of text best: they stand first. Only where they fit every topic of the kind.
const FIT = { 'Invite one friend': 'Inviter à une rencontre', 'Ask for a booking, a meeting or information': 'Demander des renseignements', 'Tell what happened': 'Raconter une activité', 'Complain politely': 'Signaler un problème' };
export const fitOf = id => FIT[kindOf(id)?.name];
