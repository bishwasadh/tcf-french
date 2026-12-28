// The owl for a passed test: a snowy owl, the bird of Québec, that opens its wings. A real photo ("owl" in tools/pictures/photos.csv); the drawing with a tuque is shown when the photo can't be loaded.
import { photoOf, hasPhoto } from './photos.js';
// It is a reward for one moment, not a figure that follows the learner through the app. Put owlHtml() on top of a result.
const star = (x, y, s, n) => `<path class="ostar" style="--n:${n}" fill="#ffd35c" transform="translate(${x} ${y}) scale(${s})" d="M0-10 2.600-2.600 10 0 2.600 2.600 0 10-2.600 2.600-10 0-2.600-2.600z"/>`;
const wing = side => `<g class="owing ${side}"><path fill="#e4def6" d="M52 108c-26 6-38 30-32 58 3 8 12 6 15-1 2 7 11 6 13-2 3 5 11 3 11-5z"/><path fill="none" stroke="#8d86b8" stroke-width="3" stroke-linecap="round" d="M34 134l7 4M31 148l7 3"/></g>`;
const drawn = () => `<svg viewBox="0 0 200 214" aria-hidden="true">
  ${star(24, 52, 1, 0)}${star(178, 60, 1.25, 1)}${star(170, 22, .75, 2)}${star(36, 18, .8, 3)}
  <ellipse class="oshade" cx="100" cy="205" rx="46" ry="6" fill="#0b0a28" opacity=".35"/>
  <g class="obody">${wing('l')}<g transform="matrix(-1 0 0 1 200 0)">${wing('r')}</g>
    <path fill="#ff8f35" d="M78 194c-6 0-10 8-4 9 3-3 5-3 7 0 3-3 6-3 9 0 5-1 2-9-4-9zM114 194c-6 0-10 8-4 9 3-3 5-3 7 0 3-3 6-3 9 0 5-1 2-9-4-9z"/>
    <path fill="#fff" d="M100 40c38 0 56 28 56 70 0 52-20 88-56 88s-56-36-56-88c0-42 18-70 56-70z"/>
    <path fill="none" stroke="#b9b2da" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round" d="M76 154l6 5 6-5M112 154l6 5 6-5M94 166l6 5 6-5M78 178l6 5 6-5M110 178l6 5 6-5"/>
    <path fill="#ece6fb" d="M100 78c10-14 44-12 46 16 1 24-34 32-46 14-12 18-47 10-46-14 2-28 36-30 46-16z"/>
    <g class="oeyes"><circle cx="78" cy="94" r="16" fill="#ffc93d"/><circle cx="122" cy="94" r="16" fill="#ffc93d"/><circle cx="80" cy="94" r="9" fill="#1b1740"/><circle cx="120" cy="94" r="9" fill="#1b1740"/><circle cx="83" cy="90" r="3.200" fill="#fff"/><circle cx="123" cy="90" r="3.200" fill="#fff"/></g>
    <path fill="#ff8f35" d="M92 103q8-6 16 0-2 13-8 17-6-4-8-17z"/><path fill="#ff9fca" opacity=".7" d="M54 112a7 5 0 1 0 14 0 7 5 0 1 0-14 0zM132 112a7 5 0 1 0 14 0 7 5 0 1 0-14 0z"/>
    <path fill="#e0609a" d="M50 128c30 16 70 16 100 0l3 13c-32 18-74 18-106 0z"/><path class="oscarf" fill="#c94c86" d="M122 138l16-5 8 34-17 4z"/>
    <path fill="#3fa3f2" d="M58 64c0-34 20-48 42-48s42 14 42 48c-26-10-58-10-84 0z"/><path fill="#1f6fc0" d="M53 62c28-14 66-14 94 0q4 7 0 14c-28-13-66-13-94 0q-4-7 0-14z"/><circle class="opom" cx="100" cy="14" r="11" fill="#fff"/>
  </g></svg>`;
export const owlHtml = () => `<div class="owl${hasPhoto('owl') ? ' real' : ''}" role="img" aria-label="A snowy owl opens its wings">${photoOf('owl', drawn())}</div>`;
