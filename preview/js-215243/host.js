// Somebody to talk to: a person in a room, and what they say in a speech bubble.
// The mouth moves while a voice is heard (body.sounding, js/wave.js). While you record, the person listens and nods (look.css).
import { state } from './store.js';
import { talker, TINT } from './art.js';

const man = () => state.settings.teacher === 'm';
export const teacher = () => (man() ? 'p7' : 'p2');         // the voice the learner chose has a face
export const examiner = () => (man() ? 'p6' : 'p5');
export const face = n => `<span class="pface">${talker(n)}</span>`;
let seen = '';      // the face and the bubble come in once for each new line, not again when the screen is drawn again
// says = html, already safe · still = the same line with something filled in, so it stays where it is · mine = it is your line, so you stand on the right
export function host(says, { who = teacher(), tint = 'teal', name = '', long = false, mine = false, still = false } = {}) {
  const fresh = !still && seen !== who + says; seen = who + says;
  return `<div class="host ${mine ? 'mine' : ''} ${fresh ? 'fresh' : ''}" style="--c:${TINT[tint][0]};--c2:${TINT[tint][1]};--c3:${TINT[tint][2]}"><span class="hwho">${face(who)}${name ? `<b>${name}</b>` : ''}</span><div class="says ${long ? 'long' : ''}">${says}</div></div>`;
}

// The other person in a written talk has a face beside the last line they said, like in a chat app.
export function dress(root, who) {
  root?.querySelectorAll('.chat').forEach(c => {
    c.classList.add('faces');
    c.querySelectorAll('.bub:not(.me)').forEach(b => { if (!b.nextElementSibling?.matches('.bub:not(.me)') && !b.querySelector('.ava')) b.insertAdjacentHTML('beforeend', `<span class="ava">${talker(who)}</span>`); });
  });
}
