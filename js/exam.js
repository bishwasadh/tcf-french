// "The exam in plain words" (#/exam): what happens, what you need, what to do before, on the day and after.
// Facts checked on 2026-12-25: canada.ca (score table, two years), Alliance Française Toronto and Calgary, Ashton Testing (price, 20 days,
// keyboard, ID, no new marking). They change, so the page says so and links to the official pages.
import { esc, render } from './ui.js';
import { TARGET } from './scoring.js';
import { monthThreeGoal } from './v2.js';
import { stopPic } from './social.js';
import { picture } from './art.js';

const PARTS = [
  ['listening', '🎧', 'Listening', '35 minutes, 39 questions', 'Each recording plays once. Easy ones come first, so take all the points at the start.', '#/listening'],
  ['reading', '📖', 'Reading', '60 minutes, 39 questions', 'You choose the order. Go back whenever you want until the time is up.', '#/reading'],
  ['writing', '✍️', 'Writing', '60 minutes, 3 texts', 'A message of 60 to 120 words, an article of 120 to 150, and two opinions compared in 120 to 180.', '#/writing'],
  ['speaking', '🗣️', 'Speaking', '12 minutes, 3 tasks', 'You talk about yourself, then you ask questions to get information, then you give your opinion.', '#/questions'],
];
const LISTS = [
  ['Points you can win without more French', [
    'Answer every question. A wrong answer costs nothing.',
    'Stay inside the number of words in each writing task. Count while you write.',
    'Expect an English keyboard (QWERTY). Practise typing é, è, ç and à before the day.',
    'Missed a recording? Pick an answer and let it go. The next one starts in a moment.',
  ]],
  ['Before you book', [
    'Expect to pay about $400. The centres we checked give no refund and no change of date.',
    'Places go fast. One centre had every date in the next two months full.',
    'You can try again, but at least 20 days must pass between two tries, in any city.',
    'All four parts belong to one test. Canada looks at each part by itself.',
  ]],
  ['On the day', [
    'Bring your valid ID with a photo, the real card and not a copy. Some centres ask for two.',
    'The name on your ID must match the name you booked with.',
    'Be early. Late people are not let in.',
    'Phone and watch stay outside the room, also in the breaks.',
  ]],
  ['After the test', [
    'Results take about 2 to 6 weeks, depending on the centre.',
    'For immigration they count for 2 years. They must still be valid on the day you apply.',
    'Since September 2026 you cannot ask for your test to be marked again.',
  ]],
];

export function screenExam() {
  const goal = monthThreeGoal() ? 7 : 5;
  render('The exam', `<div class="unitcover">${picture(['desk', ['bulb', 200, 128, 1.7]], { foot: true })}</div><section class="lead"><h2>The TCF Canada in plain words</h2><p>Four parts, a little under three hours, on a computer. You speak with a real person.</p></section>
    <section class="group"><h3>The four parts</h3><ul class="rows">${PARTS.map(([k, , n, t, d, href]) => `<li data-k="${k}"><a class="zrow" href="${href}">${stopPic({ kind: k })}<span class="grow">${n}<span class="small muted sub">${t}. ${d}</span></span></a></li>`).join('')}</ul></section>
    <section class="group"><h3>The score you need</h3><div class="card"><table class="sc"><thead><tr><th>Part</th><th>NCLC 5</th><th>NCLC 7</th></tr></thead><tbody>${PARTS.map(([k, , n]) => `<tr><td>${n}</td><td>${TARGET[k][5]}</td><td>${TARGET[k][7]}</td></tr>`).join('')}</tbody></table>
      <p class="small muted">Listening and reading go up to 699, writing and speaking up to 20. Your goal in this app is NCLC ${goal} in every part.</p></div></section>
    ${LISTS.map(([h, L]) => `<section class="group"><h3>${h}</h3><div class="card"><ul class="rules">${L.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></section>`).join('')}
    <a class="btn primary wide" href="#/mock">Try the full mock test</a>
    <p class="small muted">Checked in December 2026. Prices and rules can change, so look at your test centre's page before you pay. Official pages: <a href="https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/documents/language-test.html" target="_blank" rel="noopener">scores Canada accepts</a>, <a href="https://www.france-education-international.fr/test/tcf-canada?langue=en" target="_blank" rel="noopener">about the test</a>.</p>`, { back: '#/practice', tab: 'practice' });
}
