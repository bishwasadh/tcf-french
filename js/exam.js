// "The exam in plain words" (#/exam): what happens, what you need, what to do before, on the day and after.
// Checked again on 2027-01-02: canada.ca (the whole score table, two years, NCLC 7 in all four parts for the French rounds), Centre Yves-Thériault, Collège ELC, UQAC and UQAT
// (price, 20 or 30 days, change of date, keyboard, results, no new marking until autumn 2027, TCF Canada or TCF Québec). First checked on 2026-12-25: canada.ca (score table, two years), Alliance Française Toronto and Calgary, Ashton Testing (price, 20 days,
// keyboard, ID), Concordia (French Canadian keyboard, no new marking until autumn 2027), Université de Sherbrooke (paper there; each recording once, the question only after it, easy to hard),
// and the makers' own handbook, "Manuel du candidat", version Q, September 2026, on the site of the UQAT (first listening questions, what counts as A1 not reached, two markers, leaving the room). They change, so the page says so and links to the official pages.
import { esc, render } from './ui.js';
import { TARGET } from './scoring.js';
import { monthThreeGoal } from './v2.js';
import { stopPic, art } from './social.js';
import { picture } from './art.js';
import { C } from './content.js';
import { firstRow } from './ladder.js';
import { frRow } from './examfr.js';
import { canRow } from './cando.js';

const PARTS = [
  ['listening', '🎧', 'Listening', '35 minutes, 39 questions', 'Talks, phone calls, announcements, then radio and TV. Each recording plays once, and the question comes after it. The first ones have nothing to read: you only hear the answers. They get harder, so take all the points at the start.', '#/listening'],
  ['reading', '📖', 'Reading', '60 minutes, 39 questions', 'You choose the order. Go back whenever you want until the time is up.', '#/reading'],
  ['writing', '✍️', 'Writing', '60 minutes, 3 texts', 'A message of 60 to 120 words, an article of 120 to 150, and two opinions compared in 120 to 180.', '#/writing'],
  ['speaking', '🗣️', 'Speaking', '12 minutes, 3 tasks', 'You talk about yourself, then you ask questions to get information, then you give your opinion.', '#/questions'],
];
const LISTS = [
  ['Points you can win without more French', [
    'Answer every question. A wrong answer costs nothing.',
    'Write all three texts, and stay inside the number of words. One text that is too short, too long, missing or about something else can put your whole writing part below A1.',
    'Write and speak in your own words. Whole sentences copied from the task, or a text learned by heart, can also put that part below A1. So learn ideas, words and short sentences, and put them together new each time.',
    'Ask your centre which keyboard it has. Some have an English one, many a French Canadian one, and some also show the French letters on the screen. Practise typing é, è, ç and à on it before the day.',
    'The first listening questions show a picture, or nothing at all, and you hear four answers, A to D. Listen for the one word that decides.',
    'Missed a recording? Pick an answer and let it go. The next one starts in a moment.',
    'In the second speaking task, look at who the examiner plays. Say tu to a friend, and vous to everybody else.',
  ]],
  ['Before you book', [
    'Book the TCF Canada, not the TCF Québec or the TCF tout public. They look alike, but Express Entry does not accept those two.',
    'Expect to pay about $400. The centres we checked give no refund. Most do not change your date either. A few do it for a fee if you ask early.',
    'Places go fast. One centre had every date in the next two months full.',
    'You can try again, but at least 20 days must pass between two tries, in any city. Some centres ask for 30.',
    'Need more time or other help for a health reason? Ask your centre at least two months before.',
    'All four parts belong to one test. Canada looks at each part by itself. For the French rounds of Express Entry you need NCLC 7 in all four.',
  ]],
  ['On the day', [
    'Bring your valid ID with a photo, the real card and not a copy. Some centres ask for two.',
    'The name on your ID must match the name you booked with.',
    'Be early. Late people are not let in.',
    'Nobody may leave the room during the listening part, so go to the toilet before.',
    'Phone and watch stay outside the room, also in the breaks. Some centres do not allow coats or hoodies in the room either.',
  ]],
  ['After the test', [
    'Two people mark your writing and your speaking. If they do not agree, a third one looks at it.',
    'Results take about 2 to 6 weeks, depending on the centre.',
    'For immigration they count for 2 years. They must still be valid on the day you make your profile and on the day you apply.',
    'Asking for your test to be marked again is stopped for now, for tests since September 2026. It should come back in autumn 2027.',
  ]],
];

// Links to the exam makers' own samples. Nothing of theirs is copied into the app.
export const sampleLinks = () => (C.v2.links?.links || []).filter(x => ['fei-samples', 'tv5-tcf'].includes(x.id));
const samples = () => { const L = sampleLinks(); return L.length ? `<section class="group"><h3>Hear the real thing</h3><ul class="rows">${L.map(x => `<li><a class="zrow" href="${esc(x.url)}" target="_blank" rel="noopener"><span class="ico">🔗</span><span class="grow">${esc(x.name)}<span class="small muted sub">${esc(x.what)}</span></span></a></li>`).join('')}</ul><p class="small muted">They open on their own websites and need internet.</p></section>` : ''; };

export function screenExam() {
  const goal = monthThreeGoal() ? 7 : 5;
  render('The exam', `<div class="unitcover">${picture(['desk', ['bulb', 200, 128, 1.7]], { foot: true })}</div><section class="lead"><h2>The TCF Canada in plain words</h2><p>Four parts, a little under three hours. Most centres use a computer, a few use paper. You speak with a real person.</p></section>
    <section class="group"><h3>The four parts</h3><ul class="rows long">${PARTS.map(([k, , n, t, d, href]) => `<li data-k="${k}"><a class="zrow" href="${href}">${stopPic({ kind: k })}<span class="grow">${n}<span class="small muted sub">${t}. ${d}</span></span></a></li>`).join('')}</ul></section>
    <section class="group"><h3>The score you need</h3><div class="card"><table class="sc"><thead><tr><th>Part</th><th>NCLC 5</th><th>NCLC 7</th></tr></thead><tbody>${PARTS.map(([k, , n]) => `<tr><td>${n}</td><td>${TARGET[k][5]}</td><td>${TARGET[k][7]}</td></tr>`).join('')}</tbody></table>
      <p class="small muted">Listening and reading go up to 699, writing and speaking up to 20. Your goal in this app is NCLC ${goal} in every part.</p></div>${canRow()}</section>
    ${samples()}
    ${frRow()}${firstRow()}<ul class="rows"><li><a class="zrow" href="#/typing">${art('keys', 'teal')}<span class="grow">Type like in the exam<span class="small muted sub">The French Canadian keyboard, with a clock</span></span></a></li></ul>
    ${LISTS.map(([h, L]) => `<section class="group"><h3>${h}</h3><div class="card"><ul class="rules">${L.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></section>`).join('')}
    <a class="btn primary wide" href="#/mock">Try the full mock test</a>
    <p class="small muted">Checked in January 2027. Prices and rules can change, so look at your test centre's page before you pay. Official pages: <a href="https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/documents/language-test.html" target="_blank" rel="noopener">scores Canada accepts</a>, <a href="https://www.france-education-international.fr/test/tcf-canada?langue=en" target="_blank" rel="noopener">about the test</a>.</p>`, { back: '#/practice', tab: 'practice' });
}
