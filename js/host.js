// Somebody to talk to: a person in a room, and what they say in a speech bubble.
// The mouth moves while a voice is heard (body.sounding, js/wave.js). While you record, the person listens and nods (look.css).
import { state } from './store.js';
import { talker, TINT, asker, place, tintOf, hash, roomFor } from './art.js';
import { icon } from './icons.js';
import { waves } from './social.js';

const man = () => state.settings.teacher === 'm';
export const teacher = () => (man() ? 'p7' : 'p2');         // the voice the learner chose has a face
export const examiner = () => (man() ? 'p6' : 'p5');
export const face = n => `<span class="pface">${talker(n)}</span>`;
let seen = '';      // the face and the bubble come in once for each new line, not again when the screen is drawn again
// says = html, already safe · still = the same line with something filled in, so it stays where it is · mine = it is your line, so you stand on the right
export function host(says, { who = teacher(), tint = 'teal', name = '', long = false, mine = false, still = false } = {}) {
  const fresh = !still && seen !== who + says; seen = who + says;
  return `<div class="host ${mine ? 'mine' : ''} ${fresh ? 'fresh' : ''}" style="--c:${TINT[tint][0]};--c2:${TINT[tint][1]};--c3:${TINT[tint][2]}">${roomFor(says.replace(/<[^>]*>/g, ''))}<span class="hwho">${face(who)}${name ? `<b>${name}</b>` : ''}</span><div class="says ${long ? 'long' : ''}">${says}</div></div>`;
}

// The other person in a written talk has a face beside the last line they said, like in a chat app.
export function dress(root, who, photo) {
  root?.querySelectorAll('.chat').forEach(c => {
    c.classList.add('faces');
    c.querySelectorAll('.bub:not(.me)').forEach(b => { if (!b.nextElementSibling?.matches('.bub:not(.me)') && !b.querySelector('.ava')) b.insertAdjacentHTML('beforeend', `<span class="ava">${photo ? photo(talker(who)) : talker(who)}</span>`); });
  });
}

// ---------- A question ----------
// Somebody asks it: a person in a place, and in the speech bubble what the question is about: the voice, a French word, or what it means in English.
// The picture takes the room that is left, so the answers are always under the thumb. After the answer the person is glad or sorry.
// voice: the chosen voice is heard, so it is that person. Without a sound it is one of the others, and always the same one for the same question.
const FRIENDS = ['p1', 'p4', 'p8', 'p3', 'p6', 'p5'];
export const askScene = (says, { voice = false, key = '', mood = '', still = false } = {}) => {
  const who = voice ? teacher() : FRIENDS[hash(key) % FRIENDS.length], tint = tintOf('q' + key);
  return `<div class="asks ${mood} ${still || mood ? '' : 'fresh'}">${place(tint, key)}${asker(who, mood)}<div class="says ${voice ? 'aud' : says.length > 60 ? 'long' : ''}">${says}</div></div>`;
};
export const sayBubble = () => `<button class="primary" id="hear" aria-label="Listen again"><span class="play">${icon('play')}</span>${waves()}</button><button id="slow">Slower</button>`;
// "Which one means “I am”?" becomes a bubble with "I am" and the task "Which one means this?"
export function splitAsk(q) { const m = q.match(/^([^“”"]+?)[:,]?\s*[“"]([^“”"]+)[”"]\s*([?.])?$/); if (!m) return null; const head = m[1].trim(); return { about: m[2], task: /order$/i.test(head) ? head : `${head} this${m[3] || '?'}` }; }
