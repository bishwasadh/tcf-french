// How others did it (#/learners): people who began with little or no French and wrote about it on the open web. The list, then one page for each person.
// Our own words only, nothing is copied from their pages: a name, what they say about themselves, and a link. Every page was opened and compared on 2026-12-29.
// note = something the reader has to know about this result. No tip is a rule of the exam, and no result is a promise.
import { esc, render } from './ui.js';
import { thumb } from './art.js';
import { stage } from './path.js';
import { nextStop } from './road.js';

const TEF = 'The TEF Canada is another French exam that Canada accepts. It has the same four parts.', DELF = 'The DELF is another French exam, not the TCF Canada. B2 is an upper middle level.';
// id, name, picture, from, to, time, the exam in words, tips [what, how, address, name of the page], link, where it was written, note
export const LEARNERS = [
  { id: 'runal17', name: 'runal17', pic: ['stopw', 'sun'], from: 'Zero', to: 'TCF: level 7 or higher in all four parts', time: 'About 9 months', more: 'Beside college, and then beside work. Reading went best (603 of 699), then speaking (15 of 20) and writing (14 of 20). Listening was the weakest (480 of 699).', url: 'https://www.canadavisa.com/canada-immigration-discussion-board/threads/got-additional-french-points-by-learning-french-from-scratch-in-nine-months.790848/', at: 'the CanadaVisa forum, 2023',
    note: 'The levels are worked out from the points, with the table of Canada. Speaking was marked lower at first and went up after a second look.', tips: [
      ['First three months: the basics', 'Word cards, one easy podcast, films, and talking to yourself.', '#/words', 'Word cards'],
      ['Then talk with people', 'About 40 lessons with tutors in all, most of them just talking.', '#/talk', 'Ask and get answers'],
      ['Last month: only exam tasks', 'Write and speak like in the exam, and have it corrected.', '#/timed', 'Timed writing and speaking'],
      ['Do not stop listening', 'runal17 stopped in the last month, and thinks that cost points.', '#/ear', 'Listen without looking']] },
  { id: 'medo93', name: 'medo93', pic: ['radio', 'blue'], from: 'Zero', to: 'TCF Canada: level 9 in all four parts', time: 'About 3 years', more: 'The first try gave level 7 in listening, writing and speaking, and 6 in reading. The second try gave 9 everywhere.', url: 'https://www.canadavisa.com/canada-immigration-discussion-board/threads/my-experience-with-tcf-canada-2021-from-zero-to-clb-9.731512/', at: 'the CanadaVisa forum, 2021',
    note: 'One date on that page does not fit: the post is older than the second test it tells about. So we can’t say how long the second step took.', tips: [
      ['French radio every day', 'RFI, which also has news for learners.', '#/real', 'Free French radio'],
      ['Read newspaper articles', 'medo93 read Le Monde and Le Parisien. Start with short texts.', '#/reads', 'Reading, step by step'],
      ['Many exercises like the exam', 'Before the second try, above all listening and reading.', '#/listening', 'Listening questions'],
      ['A weak part can be repaired', 'Reading was the lowest, and it reached 9.', '#/mistakes', 'Mistakes to fix']] },
  { id: 'naomi', name: 'Naomi', pic: ['news', 'sand'], from: 'One French class at university', to: 'TCF: C2, the highest level', time: 'About 1 year', more: 'Beside a full-time job, with evening classes and two stays of two weeks in Québec City, in a family that spoke only French.', url: 'https://medium.com/@hellonaomichen/i-learned-french-in-a-year-here-are-8-things-that-actually-worked-990b29d4552e', at: 'Medium, 2025',
    note: 'This is very fast and very rare. Please don’t measure yourself against it. The page gives no points.', tips: [
      ['10 to 30 minutes every day', 'Tie it to something you do anyway, like breakfast.', 'next', ''],
      ['Hear the same thing 2 or 3 times', 'With the words in front of you.', '#/recordings', 'Long recordings'],
      ['Five minutes of words, several times a day', 'After waking up, while cooking, before bed.', '#/words', 'Word cards'],
      ['Last month: one practice test a day', 'Listening one day, reading the next.', '#/quicktest', 'Short timed test']] },
  { id: 'canadadreamer', name: 'Canada Dreamer', pic: ['leaf', 'red'], from: 'Zero', to: 'TEF Canada: level 7 in all four parts', time: '11 months to the first try', more: 'The first try gave level 7 or higher in three parts, and 6 in listening. The next session was booked two months later, and then listening was 7 too.', url: 'https://canadadreamer.com/tef-canada-my-experience-from-scratch-to-clb-7/', at: 'their own blog', note: TEF, tips: [
      ['Clear, slow radio every day', 'And French films, and news in French.', '#/real', 'Free French radio'],
      ['Set your phone to French', 'You see the same words all day long.', '#/examfr', 'The French on the screen'],
      ['One hard thing at a time', 'The past, the subjunctive and pronunciation, each on its own.', '#/grammar', 'Grammar lessons'],
      ['Train the weak part', 'Before the second try it was mostly listening.', '#/ladder', 'Listening, step by step']] },
  { id: 'wesley', name: 'Wesley Runnels', pic: ['talk', 'pink'], from: 'A few travel phrases', to: 'DELF B2: 86 of 100', time: 'About 13 months', more: 'About 100 hours of talking with French speakers in one year.', url: 'https://medium.com/@wesleyrunnels/how-i-learned-french-in-12-months-7274bf516b', at: 'Medium, 2020', note: DELF, tips: [
      ['Talk early', 'From the third month, with different people, about everyday things.', '#/scene', 'Scenes in Canada'],
      ['The most common words first', 'On cards that come back until you know them.', '#/sets', 'Learn new words'],
      ['Say it aloud after the speaker', 'Again and again: u, r, and the sounds through the nose.', '#/pairs', 'Sound pairs'],
      ['Listen without English under it', 'Cartoons for children are a good start.', '#/answer', 'Listen and answer']] },
  { id: 'carina', name: 'Carina Otero', pic: ['film', 'blue'], from: 'Three words', to: 'DELF B2: 71 of 100', time: 'Under 3 years', more: 'Listening and reading went very well. Writing was the weakest, 11 of 25. Carina already spoke English and Spanish.', url: 'https://www.sheisnotlost.com/blog/how-i-passed-the-french-b2-delf-in-less-than-three-years', at: 'the blog She Is Not Lost, 2025', note: DELF, tips: [
      ['Films you already know', 'In French. You know the story, so you can follow.', '#/story', 'A story to read and hear'],
      ['Books you already know', 'Read them again, in French.', '#/almost', 'Words you almost know'],
      ['First who, then what they do', 'When you speak, get these two right. The rest can wait.', '#/build', 'Build sentences'],
      ['Learn how the exam works, early', 'And practise writing fast enough.', '#/exam', 'The exam in plain words']] },
  { id: 'ba', name: 'B. A.', pic: ['pen', 'leaf'], from: 'Some French already', to: 'TCF Canada: passed on the third try', time: 'Not said', more: 'Two tries did not go well enough. B. A. went on, and the third one did. The page gives no points.', url: 'https://medium.com/@bsoltan785/my-path-to-pass-tcf-canada-bb990cc55cb3', at: 'Medium, 2025', tips: [
      ['Know the test first', 'How many questions, how many words, which tenses you need.', '#/exam', 'The exam in plain words'],
      ['Write a lot, about 50 texts', 'Correct each one, and read it again two or three days later.', '#/write', 'Write step by step'],
      ['Get ready for the usual questions', '10 to 15 for each topic.', '#/about', 'Talk about yourself'],
      ['Record yourself', 'Listen, find one mistake, say it again.', '#/questions', 'Speaking questions']] },
  { id: 'rosemary', name: 'Rosemary Twomey', pic: ['mug', 'sand'], group: 1, from: 'Enough to order a coffee', to: 'Learning in Montréal', time: '10 months in the city', more: 'Rosemary wrote for MTL Blog about what helped most so far.', url: 'https://www.mtlblog.com/learn-french-in-montreal', at: 'MTL Blog, 2024', tips: [
      ['Pick places for French only', 'The café and the food store. If they answer in English, go on in French.', '#/ask', 'Ask out loud'],
      ['Speak simply, like a child of five', 'A short sentence that works is a good sentence.', '#/build', 'Build sentences'],
      ['Start with children’s books', 'Few words on each page, and pictures.', '#/story', 'A story to read and hear'],
      ['Look for free classes', 'Québec has free French classes for newcomers.', '#/real', 'Free links']] },
  { id: 'nydia', name: 'Nydia Hadi', pic: ['mic', 'pink'], group: 1, from: 'A little school French', to: 'Can hold a simple conversation', time: 'Not said', more: 'Nydia moved to Montréal and wrote about it for CBC. The French is not perfect, but it works.', url: 'https://amp.cbc.ca/news/canada/montreal/learning-french-quebec-language-culture-1.6481927', at: 'CBC', tips: [
      ['Read aloud', 'Short articles, in your own voice.', '#/repeat', 'Repeat after me'],
      ['Keep a small diary in French', 'A few lines are enough.', '#/firsttext', 'Your first texts'],
      ['Record yourself', 'After some time you hear how far you have come.', '#/record', 'Weekly recording'],
      ['Begin in French', 'Also when the others change to English.', '#/challenge', 'One minute of talking']] },
  { id: 'mayank', name: 'Mayank Sehgal', pic: ['bread', 'sun'], group: 1, from: 'A1, the first level', to: 'Says B2', time: '3 years in France', more: 'Beside studies in English. The bakery and the metro were the first classroom.', url: 'https://www.mimineurope.com/blog/how-i-learnt-french', at: 'MiM in Europe, 2026', tips: [
      ['Small moments every day', 'Buy bread, buy a ticket, and stay in French.', '#/scene', 'Scenes in Canada'],
      ['One talk a week in a small group', 'About three people, only French.', '#/talk', 'Ask and get answers'],
      ['Children’s books first', 'Then a little harder ones.', '#/reads', 'Reading, step by step'],
      ['Keep your lessons after the middle level', 'Until B2 at least.', '#/middle', 'Everyday lessons']] },
];
// What several of them say. A tap opens the tip itself: what these people did, then a button that says where it goes (owner, 2026-12-29: a line that jumped to the home screen looked like an empty page).
// who = [person, what they did], now = what to do in the app, to and go = address and words of the button
const SAME = [
  { id: 'daily', pic: ['road', 'leaf'], name: 'A little every day', sub: 'Naomi: 10 to 30 minutes, but every day', who: [['naomi', 'Studied 10 to 30 minutes a day beside a full-time job, tied to things that happen every day anyway.'], ['medo93', 'Listened to French radio every day.'], ['ba', 'Practised every day, until it was a habit.']], now: 'One lesson takes about 8 minutes. Do one today, and one tomorrow at the same time of day.', to: 'next' },
  { id: 'listen', pic: ['head', 'sun'], name: 'Listen every day, until the exam', sub: 'medo93 did. runal17 stopped, and was sorry', who: [['medo93', 'Heard French radio daily. Listening went from level 7 to level 9.'], ['canadadreamer', 'Listening was too low at the first try. After mostly listening, it was level 7.'], ['runal17', 'Stopped listening in the last month, and listening became the weakest part.']], now: 'Listen on the way to work, or while you cook. You don’t have to look at the phone.', to: '#/ear', go: 'Listen without looking' },
  { id: 'speak', pic: ['mic', 'pink'], name: 'Speak early, also alone', sub: 'runal17 and Wesley began in the first months', who: [['runal17', 'Talked alone in French in the first three months, then with tutors.'], ['wesley', 'Began to talk with French speakers in the third month.'], ['nydia', 'Read aloud, and made recordings to listen to.']], now: 'Hear a short sentence, then say it. Nobody is marking you.', to: '#/repeat', go: 'Repeat after me' },
  { id: 'words', pic: ['cards', 'teal'], name: 'Let words come back', sub: 'runal17, Wesley and Naomi all used short reviews', who: [['wesley', 'Learned the most common words first, on cards that come back.'], ['runal17', 'Learned the first words with cards, too.'], ['naomi', 'Looked at words for five minutes, several times a day.']], now: 'The app brings each word back after some days, so that it stays. A few minutes are enough.', to: '#/words', go: 'Review my words' },
  { id: 'write', pic: ['pen', 'blue'], name: 'Write, correct, look again', sub: 'B. A. wrote about 50 texts', who: [['ba', 'Wrote about 50 texts, checked each one, and read it again two or three days later.'], ['runal17', 'Had texts corrected by a tutor in the last month.'], ['carina', 'Writing was the weakest part of the exam, 11 of 25.']], now: 'Start small, with one short message. The three tasks of the exam come later.', to: '#/firsttext', go: 'Your first texts', also: ['#/writing', 'Exam writing, for later'] },
  { id: 'exam', pic: ['exam', 'sand'], name: 'In the last month, practise like the exam', sub: 'Not at the start. First learn the French', who: [['naomi', 'Did at least one practice test a day in the last month.'], ['runal17', 'Did only exam tasks in the last month.'], ['carina', 'Learned early how the exam works.']], now: 'If you are new, you don’t need this yet. You can still open it at any time.', to: '#/exam', go: 'How the exam works', also: ['#/mock', 'Full mock test'] },
];
// "Your next lesson" is really that lesson. When the course is done, the home page knows what comes next.
const target = (h, name) => { if (h !== 'next') return [h, name]; const s = stage() === 0 && nextStop(); return s ? [s.href, `Your next lesson: ${s.title}`] : ['#/today', 'Go to the home page, to what comes next']; };
const row = (href, p, name, sub) => `<li><a class="zrow" href="${href}"><span class="thumb">${thumb(...p)}</span><span class="grow">${esc(name)}<span class="small muted sub">${esc(sub)}</span></span></a></li>`;
const person = x => row('#/learners/' + x.id, x.pic, x.name, `${x.from} → ${x.to}. ${x.time === 'Not said' ? '' : x.time}`.trim());
export const learnersRow = () => row('#/learners', ['medal', 'sun'], 'How others did it', `${LEARNERS.length} learners, and what helped them`);

export function screenLearners(id) {
  const x = LEARNERS.find(l => l.id === id), t = SAME.find(l => l.id === id); if (x) return screenLearner(x); if (t) return screenTip(t);
  render('How others did it', `<section class="lead"><h2>They began like you</h2><p>Real people who started with little or no French, and wrote down what helped. New to French? The first two lines are enough for now.</p></section>
    <section class="group"><h3>What many of them say</h3><ul class="rows list">${SAME.map(t => row('#/learners/' + t.id, t.pic, t.name, t.sub)).join('')}</ul></section>
    <section class="group"><h3>They passed an exam</h3><ul class="rows list">${LEARNERS.filter(l => !l.group).map(person).join('')}</ul></section>
    <section class="group"><h3>They use it every day <span class="muted">no exam</span></h3><ul class="rows list">${LEARNERS.filter(l => l.group).map(person).join('')}</ul></section>
    <p class="note">A first try below the goal is common. medo93, Canada Dreamer and B. A. all needed more than one.</p>
    <p class="small muted">These are their own reports. We can’t check their results, and people write more often when it went well. So take them as ideas, not as a promise. <a href="#/road">How long it usually takes</a></p>`, { back: '#/practice', tab: 'today' });
}
function screenTip(t) {
  const [h, n] = target(t.to, t.go), next = SAME[(SAME.indexOf(t) + 1) % SAME.length], who = id => LEARNERS.find(l => l.id === id);
  render('How others did it', `<section class="lead"><h2>${esc(t.name)}</h2></section>
    <section class="group"><h3>What they did</h3><ul class="rows list">${t.who.map(([id, what]) => row('#/learners/' + id, who(id).pic, who(id).name, what)).join('')}</ul></section>
    <section class="group"><h3>Now you</h3><p>${esc(t.now)}</p><a class="btn primary wide" href="${h}">${esc(n)}</a>${t.also ? `<a class="btn wide lalso" href="${t.also[0]}">${esc(t.also[1])}</a>` : ''}</section>
    <p><a class="ltry" href="#/learners/${next.id}">Next tip: ${esc(next.name)}</a></p>`, { back: '#/learners', tab: 'today', side: 'tip' });
}
function screenLearner(x) {
  const L = LEARNERS, next = L[(L.indexOf(x) + 1) % L.length];
  render(x.name, `<section class="lead"><h2>${esc(x.to)}</h2><p>${esc(x.more)}</p></section>
    <dl class="lfacts"><div><dt>Began with</dt><dd>${esc(x.from)}</dd></div><div><dt>Time</dt><dd>${esc(x.time)}</dd></div></dl>
    <section class="group"><h3>What helped</h3><ol class="steps ltips">${x.tips.map(([a, b, ...to]) => [a, b, ...target(...to)]).map(([a, b, h, n]) => `<li><b>${esc(a)}</b><span>${esc(b)}</span><a class="ltry" href="${h}">${esc(n)}</a></li>`).join('')}</ol></section>
    ${x.note ? `<p class="note">${esc(x.note)}</p>` : ''}
    <p class="small muted">In our own words, after what ${esc(x.name)} wrote on ${esc(x.at)}. <a href="${esc(x.url)}" target="_blank" rel="noopener">Read the whole story</a> (in English, needs internet)</p>
    <a class="btn wide" href="#/learners/${next.id}">Next: ${esc(next.name)}</a>`, { back: '#/learners', tab: 'today', side: 'learner' });
}
