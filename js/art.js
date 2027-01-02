// All pictures of the app, drawn here with a few shapes: no image files, nothing to download, sharp at every size.
// An object is drawn around the point 0,0 and fits into 100 x 100. A picture puts objects on a backdrop of 400 x 300.
// Colours that change between day and night are variables (--a-...) from look.css. The rest stay the same, like a photo.
import { stillOf, thumbOf, photoOf, photoSrc, hasPhoto, hasLive, soloHtml, roomOf, signOf, keepDrawn, cutOf } from './photos.js';
import { more, MORE_WORDS } from './art-more.js';
import { forTalk, TALK_WORDS } from './art-talk.js';
import { forCards, CARD_WORDS } from './art-cards.js';
import { makeSets, wordThings, wordPlace } from './art-sets.js';
const K = { red: '#ef5b3c', deep: '#c23f25', yel: '#ffc93d', gold: '#e8a013', teal: '#0f8289', teald: '#0b5a60', mint: '#8edbe0', pale: '#d8f1f2', navy: '#173b52', leaf: '#54ad6b', leafd: '#2f7f49', pink: '#f6a3b8', rose: '#e0607a', cream: '#fff2d8', wood: '#c58350', woodd: '#8d5632', white: '#fff', ink: '#16262e', grey: '#a9bac2', blue: '#3f8fd8',
  sky: 'var(--a-sky)', sun: 'var(--a-sun)', hill: 'var(--a-hill)', far: 'var(--a-far)', roof: 'var(--a-roof)', tree: 'var(--a-tree)', snow: 'var(--a-snow)', lit: 'var(--a-lit)' };
const p = (f, d) => `<path fill="${f}" d="${d}"/>`, c = (f, x, y, r) => `<circle fill="${f}" cx="${x}" cy="${y}" r="${r}"/>`, e = (f, x, y, a, b) => `<ellipse fill="${f}" cx="${x}" cy="${y}" rx="${a}" ry="${b}"/>`;
const r = (f, x, y, w, h, q = 0) => `<rect fill="${f}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}"/>`, l = (s, w, d) => `<path fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;
const at = (x, y, s, b, rot = 0) => `<g transform="translate(${x} ${y})${rot ? ` rotate(${rot})` : ''} scale(${s})">${b}</g>`;
const T = (f, x, y, size, s, w = 700, lang = '') => `<text fill="${f}" x="${x}" y="${y}" font-size="${size}" font-weight="${w}" text-anchor="middle" ${lang}>${s}</text>`;

// ---------- People: head and shoulders ----------
const SK = ['#f3c6a0', '#d69a6c', '#a86b43', '#74452b'];
const who = (o = {}) => {
  const s = SK[o.s ?? 1], h = o.h || '#2b1d18', t = o.t || K.teal, st = o.st || 'short';
  const back = st === 'long' ? p(h, 'M-31-32c0-27 13-39 31-39s31 12 31 39c0 16 3 28 6 38h-74c3-10 6-22 6-38z') : st === 'bun' ? c(h, 0, -72, 13) : st === 'curly' ? [[-22, -44, 14], [22, -44, 14], [-14, -60, 15], [14, -60, 15], [0, -66, 14], [-26, -28, 11], [26, -28, 11]].map(a => c(h, ...a)).join('') : '';
  const front = st === 'long' || st === 'bun' ? p(h, 'M-25-32c-1-22 9-32 25-32s26 10 25 32c-6-12-14-17-26-18-7 9-15 13-24 18z') : st === 'curly' ? p(h, 'M-24-38c2-18 10-24 24-24s22 6 24 24c-8-8-14-10-24-10s-16 2-24 10z') : st === 'bald' ? '' : p(h, 'M-26-36c-3-22 9-31 26-31s29 9 26 31c-4-9-9-14-16-15-12 3-24 2-30-1-3 4-5 9-6 16z');
  return back + p(t, 'M-52 60c0-40 20-56 52-56s52 16 52 56z') + p(s, 'M-10-14h20v18q-10 11-20 0z') + e(s, 0, -34, 24, 27) + front
    + (o.joy ? l(K.ink, 2.8, 'M-14-30q5-6 10 0M4-30q5-6 10 0') + p('#7d2418', 'M-10-23h20q-1 13-10 13t-10-13z') + p(K.white, 'M-8-23h16v3.500H-8z') : c(K.ink, -9, -32, 2.8) + c(K.ink, 9, -32, 2.8)) + (o.joy ? '' : o.sad ? l(K.ink, 2.8, 'M-7-17q7-6 14 0') : o.talk ? p('#7d2418', 'M-7-21h14q-1 9-7 9t-7-9z') : l(K.ink, 2.8, 'M-8-21q8 8 16 0')) + (o.g ? l(K.ink, 2, 'M-17-32a8 7 0 1 0 16 0 8 7 0 1 0-16 0M1-32a8 7 0 1 0 16 0 8 7 0 1 0-16 0') : '')
    + (o.beard ? p(h, 'M-22-28q2 26 22 26t22-26q-4 14-10 13-12-4-24 0-6 1-10-13z') + l(K.ink, 2.6, 'M-6-15q6 4 12 0') : '')
    + (o.hat ? p(o.hat, 'M-27-42c0-20 11-30 27-30s27 10 27 30z') + r(K.white, -30, -48, 60, 11, 5.5) + c(K.white, 0, -76, 8) : '') + (o.chef ? p(K.white, 'M-24-50c-14-4-12-22 2-22 4-12 40-12 44 0 14 0 16 18 2 22v12h-48z') : '') + (o.scarf ? p(o.scarf, 'M-24 0q24 12 48 0l2 12q-26 12-52 0zM10 8l14-2 4 34-13 2z') : '') + (o.cross ? r(K.white, -26, -62, 52, 15, 4) + p(K.red, 'M-3-60h6v4h4v5h-4v4h-6v-4h-4v-5h4z') : '');
};
const kid = o => at(0, 14, .74, who(o));

// ---------- Objects ----------
const cloud = (f, x = 0, y = 0) => p(f, `M${x - 34} ${y + 16}c-16 0-18-22-2-24 0-18 24-24 32-10 12-8 28 0 26 14 14 2 12 20-2 20z`);
const tile = (f, ink, s, size = 58) => r(f, -44, -44, 88, 90, 16) + p('rgba(17,27,33,.16)', 'M-44 24v6q0 16 16 16h56q16 0 16-16v-6q0 16-16 16h-56q-16 0-16-16z') + T(ink, 0, size * .35, size, s, 700, 'lang="fr"');
const hands = (h, m) => { const a = (h % 12 + m / 60) * 30 - 90, b = m * 6 - 90, q = (d, n) => `${(Math.cos(d * Math.PI / 180) * n).toFixed(1)} ${(Math.sin(d * Math.PI / 180) * n).toFixed(1)}`; return l(K.ink, 6, `M0 0L${q(a, 20)}`) + l(K.ink, 4, `M0 0L${q(b, 30)}`) + c(K.red, 0, 0, 4.5); };
const arrow = d => at(0, 0, 1, r(K.white, -44, -44, 88, 88, 16) + p(K.teal, 'M0-32 28-2H11v32h-22V-2h-17z'), d);
const box = p(K.wood, 'M-26-4h52v40h-52z') + p(K.woodd, 'M-26-4h52v9h-52z');
const O = {
  swim: () => c('#d69a6c', 12, -14, 12) + p(K.red, 'M0-16c0-10 6-15 13-15 8 0 13 6 12 14z') + l('#d69a6c', 9, 'M-34 4-12-14 6 4') + l(K.white, 6, 'M-44 14q11-10 22 0t22 0 22 0 22 0') + l(K.blue, 6, 'M-44 30q11-10 22 0t22 0 22 0 22 0'),
  music: () => l(K.navy, 7, 'M-16 22v-50l38-10v48') + e(K.navy, -25, 24, 12, 9) + e(K.navy, 13, 12, 12, 9) + l(K.red, 8, 'M-16-20 22-30'),
  teeth: () => p(K.white, 'M-28-28c8-12 20-6 28-6s20-6 28 6c8 13 2 27-4 37-4 9-3 27-12 27-7 0-5-21-12-21s-5 21-12 21c-9 0-8-18-12-27-6-10-12-24-4-37z') + l(K.mint, 5, 'M-14-20q-6 5-4 14'),
  palette: () => p(K.wood, 'M0-38c26 0 44 16 44 38 0 14-10 18-20 16-10-3-14 4-10 12 4 9-4 14-14 14-26 0-44-18-44-40s18-40 44-40z') + c(K.red, -20, -10, 7) + c(K.yel, -4, -23, 7) + c(K.blue, 16, -18, 7) + c(K.leaf, -22, 12, 7),
  sun: () => c(K.yel, 0, 0, 27) + l(K.yel, 7, 'M0-46v6M0 40v6M-46 0h6M40 0h6M-32-32l4 4M28 28l4 4M-32 32l4-4M28-28l4-4'),
  hello: () => c(K.yel, 0, 0, 40) + c(K.ink, -13, -8, 4.5) + c(K.ink, 13, -8, 4.5) + p('#7d2418', 'M-18 8h36q-3 20-18 20t-18-20z'),
  moon: () => p('#fff0b8', 'M12-42a42 42 0 1 0 30 58A36 36 0 0 1 12-42z') + p(K.white, 'M28-34l3 7 7 3-7 3-3 7-3-7-7-3 7-3zM40-6l2 5 5 2-5 2-2 5-2-5-5-2 5-2z'),
  heart: () => p(K.red, 'M0 40C-60 0-42-40-18-36-6-34 0-22 0-22s6-12 18-14C42-40 60 0 0 40z') + p('#ff9a80', 'M-26-22q-10 8-4 20-8-8-6-15t10-5z'),
  yes: () => c(K.leaf, 0, 0, 42) + l(K.white, 10, 'M-19 1l13 13 26-27'), no: () => c(K.red, 0, 0, 42) + l(K.white, 10, 'M-15-15l30 30M15-15l-30 30'),
  bubble: () => p(K.white, 'M-46-34q0-10 10-10h72q10 0 10 10v46q0 10-10 10H-8l-20 20V22h-8q-10 0-10-10z') + l(K.teal, 7, 'M-24-20h48M-24-2h30'),
  talk: () => p(K.white, 'M-48-36q0-10 10-10h50q10 0 10 10v26q0 10-10 10h-34L-36 14V0h-2q-10 0-10-10z') + p(K.yel, 'M48-6q0-10-10-10H-6q-10 0-10 10v28q0 10 10 10h28l16 16V32q10 0 10-10z') + l(K.teal, 6, 'M-32-26h38M-32-14h22') + l(K.woodd, 6, 'M2 2h30M2 16h18'),
  ask: () => p(K.white, 'M-46-34q0-10 10-10h72q10 0 10 10v46q0 10-10 10H-8l-20 20V22h-8q-10 0-10-10z') + T(K.red, 0, 10, 58, '?'),
  aa: ([a, b] = 'Aé') => at(-20, -8, .72, tile(K.white, K.teal, a), -8) + at(24, 14, .66, tile(K.yel, K.ink, b), 9),
  mug: () => l(K.white, 9, 'M30-8c22-4 22 30-2 28') + p(K.white, 'M-34-18h66v32q0 24-24 24h-18q-24 0-24-24z') + p(K.red, 'M-34-4h66v10h-66z') + e(K.woodd, -1, -18, 33, 6) + l(K.white, 5, 'M-14-34q6-6 0-14M4-34q6-6 0-14') + e(K.grey, -1, 42, 44, 5),
  glass: () => p(K.pale, 'M-24-40h48l-6 80h-36z') + p('#5cb8dd', 'M-22-14h44l-4 50h-36z') + r(K.white, -8, -6, 14, 14, 3), milk: () => p(K.white, 'M-24-20l10-20h28l10 20v60h-48z') + p(K.blue, 'M-24 0h48v20h-48z') + p(K.pale, 'M-14-40h28v-6h-28z') + T(K.white, 0, 15, 14, 'LAIT', 700, 'lang="fr"'),
  wine: () => p(K.pale, 'M-22-42h44q4 40-22 42-26-2-22-42z') + p('#a5284a', 'M-21-26h42q0 24-21 26-21-2-21-26z') + r(K.pale, -3, 0, 6, 32) + e(K.pale, 0, 36, 20, 5),
  house: () => p(K.cream, 'M-34-8 0-38 34-8v48h-68z') + p(K.red, 'M-46-4 0-46 46-4l-7 8L0-31-39 4z') + p(K.white, 'M-46-4 0-46 46-4l-3 4L0-39-43 0z') + r(K.teal, -10, 10, 20, 30, 2) + r(K.yel, -28, 8, 13, 14, 1) + r(K.yel, 15, 8, 13, 14, 1),
  houses: () => at(-22, 4, .62, O.house()) + at(26, 0, .72, p(K.pink, 'M-30-34h60v74h-60z') + p(K.navy, 'M-34-42h68v10h-68z') + [[-18, -20], [6, -20], [-18, 2], [6, 2]].map(([x, y]) => r(K.yel, x, y, 12, 14, 1)).join('') + r(K.navy, -6, 22, 14, 18)),
  city: () => p(K.navy, 'M-46 40v-54h24v54zM22 40v-40h24v40z') + p(K.teal, 'M-22 40v-78h22v78z') + p(K.red, 'M0 40v-58h22v58z') + [[-40, -6], [-30, -6], [-40, 10], [-30, 10], [-16, -28], [-7, -28], [-16, -12], [-7, -12], [-16, 6], [-7, 6], [5, -8], [13, -8], [5, 8], [13, 8], [28, 8], [37, 8]].map(([x, y]) => r(K.yel, x, y, 5, 8)).join(''),
  tower: () => l(K.navy, 5, 'M-26 42q20-24 24-84h4q4 60 24 84M-17 18h34M-11-8h22') + r(K.navy, -20, 16, 40, 6, 2) + r(K.navy, -13, -9, 26, 5, 2) + l(K.navy, 5, 'M0-42v-6'),
  leaf: () => p(K.red, 'M0-46l9 17 10-6-4 20 14-14 3 9 13-3-6 13 7 5-26 20 3 9-20-3v25h-6V21l-20 3 3-9-26-20 7-5-6-13 13 3 3-9 14 14-4-20 10 6z'),
  flag: () => r(K.woodd, -40, -44, 6, 90, 3) + p(K.blue, 'M-34-40h28v46h-28z') + p(K.white, 'M-6-40h26v46H-6z') + p(K.red, 'M20-40h26v46H20z'),
  book: () => p(K.deep, 'M-46-28q24-10 46 4 22-14 46-4v62q-24-10-46 4-22-14-46-4z') + p(K.white, 'M-40-30q22-8 38 4v54q-18-10-38-4zM40-30Q18-38 2-26v54q18-10 38-4z') + l(K.grey, 3, 'M-32-16q12-3 24 2M-32-4q12-3 24 2M-32 8q12-3 24 2M32-16q-12-3-24 2M32-4q-12-3-24 2'),
  books: () => r(K.red, -40, 18, 76, 18, 3) + r(K.yel, -34, 0, 70, 18, 3) + r(K.teal, -40, -18, 72, 18, 3) + r(K.white, -30, 22, 60, 4) + r(K.white, -26, 4, 50, 4) + at(4, -34, .4, O.mug()),
  phone: () => r(K.ink, -24, -44, 48, 88, 10) + r(K.mint, -19, -34, 38, 64, 3) + p(K.white, 'M-13-24q0-4 4-4h18q4 0 4 4v12q0 4-4 4H-3l-6 6v-6q-4 0-4-4z') + r(K.yel, -6, 2, 20, 12, 5) + c(K.grey, 0, 37, 3.5),
  table: () => r(K.wood, -46, -14, 92, 12, 4) + p(K.woodd, 'M-38-2h9l-4 42h-7zM29-2h9l2 42h-7z') + at(0, -30, .38, O.mug()),
  car: () => p(K.red, 'M-46 16v-14q0-8 10-9l10-15q4-6 12-6h22q8 0 13 6l11 15q14 1 14 12v11z') + p(K.pale, 'M-20-8l8-11q2-3 6-3h4v14zM4-22h8q5 0 8 4l8 10H4z') + c(K.ink, -24, 18, 10) + c(K.ink, 24, 18, 10) + c(K.grey, -24, 18, 4) + c(K.grey, 24, 18, 4) + r(K.yel, 40, 2, 6, 6, 2),
  bus: () => r(K.yel, -46, -34, 92, 62, 10) + [[-38], [-15], [8]].map(([x]) => r(K.navy, x, -24, 19, 20, 3)).join('') + r(K.navy, 31, -24, 11, 36, 3) + r(K.gold, -46, 6, 77, 7) + c(K.ink, -24, 30, 10) + c(K.ink, 24, 30, 10) + c(K.grey, -24, 30, 4) + c(K.grey, 24, 30, 4),
  train: () => r(K.blue, -36, -42, 72, 72, 16) + r(K.pale, -26, -30, 52, 26, 5) + c(K.yel, -20, 14, 6) + c(K.yel, 20, 14, 6) + r(K.white, -10, 8, 20, 5, 2) + l(K.navy, 5, 'M-22 32l-10 12M22 32l10 12M-28 40h56'),
  bike: () => l(K.ink, 5, 'M-44 18a18 18 0 1 0 36 0 18 18 0 1 0-36 0M8 18a18 18 0 1 0 36 0 18 18 0 1 0-36 0') + l(K.red, 6, 'M-26 18l14-32H16l10 32M-12-14L2 18h-28M2 18l14-32M16-14l-4-12h12') + l(K.ink, 6, 'M-18-22h14'),
  clock: (o = {}) => c(o.m24 ? K.navy : K.red, 0, 0, 44) + c(K.white, 0, 0, 36) + Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return c(K.grey, +(Math.sin(a) * 30).toFixed(1), +(Math.cos(a) * 30).toFixed(1), i % 3 ? 1.6 : 2.8); }).join('') + hands(o.h ?? 10, o.m ?? 10),
  cal: (o = {}) => r(K.white, -40, -36, 80, 78, 10) + p(K.red, 'M-40-12v-14q0-10 10-10h60q10 0 10 10v14z') + l(K.ink, 6, 'M-20-44v14M20-44v14') + T(K.ink, 0, o.t ? 25 : 28, o.t?.length > 4 ? 19 : o.t?.length > 3 ? 23 : o.t ? 28 : 38, o.t || '7', 700, 'lang="fr"'),
  num: (o = {}) => { const s = String(o.n ?? '1 2 3'); return at(0, 0, 1, r(K.white, -46, -40, 92, 80, 18) + T(K.teal, 0, [21, 21, 19, 15, 11][s.length] ?? 14, [0, 60, 54, 41, 32][s.length] || 30, s)); },
  bread: () => at(0, 0, 1, p(K.gold, 'M-44 10c-4-14 6-24 20-26C-10-26 16-32 34-26c14 4 16 20 6 28-14 12-34 14-50 18-16 4-30 2-34-10z') + l('#fbd98d', 6, 'M-24-6l8 12M-6-14l8 14M14-20l8 14'), -8),
  cheese: () => p(K.yel, 'M-44 6 30-30q14 8 14 36z') + p(K.gold, 'M-44 6h88v26h-88z') + c('#fff0b8', -14, 20, 6) + c('#fff0b8', 16, 18, 4) + c(K.gold, 18, -8, 5), meat: () => p('#b23a3a', 'M-36 10c-10-26 10-44 38-40s42 24 28 44-54 24-66-4z') + p('#e88a7d', 'M-24 6c-6-16 8-28 26-26s28 16 20 28-38 16-46-2z') + c(K.cream, 6, -6, 8),
  hen: () => p(K.gold, 'M-34-4c0-22 20-34 38-28 16 4 24 22 16 38-6 14-24 20-36 14-10-4-18-12-18-24z') + l(K.cream, 9, 'M18 16l16 16') + c(K.cream, 38, 30, 6) + c(K.cream, 32, 38, 6) + l('#fbd98d', 5, 'M-20-8q4-12 16-14'),
  veg: () => p('#f28a2e', 'M-34 40-14-14q10-8 18 2z') + l(K.leaf, 7, 'M-8-18q-4-14-14-18M-4-18q2-16 0-24') + c(K.red, 24, 18, 20) + p(K.leafd, 'M24-4l4 6 8-2-6 7 2 7-8-4-8 4 2-7-6-7 8 2z'),
  apple: () => p(K.red, 'M0-16c10-12 38-8 38 18 0 24-18 40-28 40-5 0-6-3-10-3s-5 3-10 3c-10 0-28-16-28-40 0-26 28-30 38-18z') + l(K.woodd, 6, 'M0-16q0-14 8-22') + p(K.leaf, 'M8-26q14-16 28-8-10 14-28 8z') + p('#ff9a80', 'M-26-2q2-12 12-12-8 6-8 16z'),
  eggs: () => e(K.cream, -18, 4, 19, 25) + e(K.white, 16, 2, 20, 27) + p(K.wood, 'M-46 16h92q-4 24-24 24h-44q-20 0-24-24z'),
  plate: () => e(K.white, 0, 6, 34, 32) + e(K.pale, 0, 6, 24, 22) + p(K.leaf, 'M-14 8q6-14 16-8t12 8q-4 10-14 9t-14-9z') + c(K.red, 4, 0, 7) + l(K.navy, 5, 'M-44-30v26M-44 4v32M44-30v66M-48-30v14q4 6 8 0v-14') + p(K.navy, 'M44-32q8 8 6 34h-8z'),
  soup: () => l(K.white, 5, 'M-12-26q6-8 0-16M8-26q6-8 0-16') + p(K.red, 'M-42-14h84q0 46-34 50H-8q-34-4-34-50z') + e(K.yel, 0, -14, 42, 9) + c(K.leaf, -10, -15, 4) + c('#f28a2e', 12, -13, 5),
  money: () => at(0, 0, 1, r(K.leaf, -44, -22, 80, 44, 6) + c('#bfe6c7', -4, 0, 13) + T(K.leafd, -4, 7, 20, '$'), -8) + c(K.yel, 28, 24, 16) + c(K.gold, 28, 24, 10), card: () => at(0, 0, 1, r(K.navy, -44, -28, 88, 56, 9) + r(K.ink, -44, -16, 88, 11) + r(K.yel, -34, 4, 18, 13, 3) + l(K.grey, 4, 'M4 14h28'), -8),
  bag: () => l(K.woodd, 6, 'M-16-18v-8a16 16 0 0 1 32 0v8') + p(K.yel, 'M-34-18h68l6 60h-80z') + p(K.gold, 'M-34-18h68l1 10h-70z'), bags: () => at(-18, 8, .7, O.bag()) + at(20, 2, .78, l(K.navy, 6, 'M-16-18v-8a16 16 0 0 1 32 0v8') + p(K.red, 'M-34-18h68l6 60h-80z')),
  tag: () => at(0, 0, 1, p(K.red, 'M-44-20 -20-36h56q8 0 8 8v36q0 8-8 8h-56l-24-16z') + c(K.white, -26, -10, 6) + T(K.white, 12, 0, 28, '%'), 14), pricey: () => c(K.yel, 0, 0, 42) + c(K.gold, 0, 0, 33) + T(K.white, 0, 18, 50, '$'),
  shop: () => r(K.cream, -40, -14, 80, 54) + p(K.red, 'M-46-34h92v16q-8 10-18 0-9 10-18 0-9 10-20 0-9 10-18 0-9 10-18 0z') + r(K.mint, -32, 2, 30, 24, 2) + r(K.teald, 8, 2, 22, 38, 2) + c(K.yel, 14, 22, 2.5),
  bank: () => p(K.navy, 'M0-44 46-18h-92z') + r(K.navy, -44, 32, 88, 10, 2) + [[-34], [-12], [10], [30]].map(([x]) => r(K.pale, x - 2, -14, 10, 44, 1)).join('') + c(K.yel, 0, -26, 6),
  pharm: () => r(K.white, -42, -30, 84, 72, 4) + r(K.leaf, -42, -30, 84, 14, 4) + p(K.leaf, 'M-7-8H7V4h12v14H7v12H-7V18h-12V4h12z'), hospital: () => r(K.white, -36, -40, 72, 82, 4) + p(K.red, 'M-5-34H5v8h8v10H5v8H-5v-8h-8v-10h8z') + [[-28, -4], [12, -4], [-28, 14], [12, 14]].map(([x, y]) => r(K.mint, x, y, 16, 11, 1)).join('') + r(K.teald, -8, 20, 16, 22),
  school: () => r(K.red, -44, -6, 88, 48) + p(K.deep, 'M-20-8 0-28 20-8z') + r(K.cream, -14, -10, 28, 52) + r(K.teald, -7, 18, 14, 24) + c(K.white, 0, 2, 7) + l(K.ink, 2, 'M0-2v4h3') + [[-38], [20]].map(([x]) => r(K.mint, x, 6, 16, 18, 1)).join('') + l(K.ink, 3, 'M0-28v-18') + p(K.yel, 'M0-46h16l-4 6 4 6H0z'),
  station: () => p(K.wood, 'M-46-8h92v50h-92z') + p(K.woodd, 'M-46-8 0-36 46-8z') + c(K.white, 0, -16, 9) + l(K.ink, 2.4, 'M0-21v5h4') + r(K.teald, -10, 12, 20, 30, 8) + r(K.yel, -36, 8, 16, 16, 1) + r(K.yel, 20, 8, 16, 16, 1),
  desk: () => r(K.wood, -46, 8, 92, 9, 3) + p(K.woodd, 'M-40 17h8v25h-8zM32 17h8v25h-8z') + r(K.navy, -20, -32, 44, 30, 4) + r(K.mint, -16, -28, 36, 22, 1) + p(K.navy, 'M-4-2H8l3 10H-7z') + at(-34, -2, .2, O.mug()),
  door: () => r(K.woodd, -28, -46, 56, 90, 3) + r(K.red, -22, -40, 44, 84, 2) + r(K.deep, -14, -32, 28, 26, 2) + r(K.deep, -14, 4, 28, 26, 2) + c(K.yel, 14, 0, 4), window: () => r(K.woodd, -42, -42, 84, 84, 4) + r(K.mint, -35, -35, 70, 70, 1) + p(K.white, 'M-35 35V16q18-10 36-2t34-4v25z') + c(K.white, -18, -18, 3) + c(K.white, 14, -22, 3) + c(K.white, 18, -4, 3) + c(K.white, -10, 2, 3) + r(K.woodd, -3, -38, 6, 76) + r(K.woodd, -38, -3, 76, 6) + r(K.wood, -46, 38, 92, 8, 3),
  key: () => at(0, 0, 1, l(K.gold, 11, 'M-40 0a14 14 0 1 0 28 0 14 14 0 1 0-28 0M-10 0h50M22 0v14M36 0v18'), -30), bed: () => r(K.woodd, -48, -30, 8, 66, 3) + r(K.woodd, 40, -6, 8, 42, 3) + r(K.white, -40, 2, 82, 14, 4) + p(K.teal, 'M-10-4h46q6 0 6 6v14h-60q0-20 8-20z') + r(K.white, -38, -12, 26, 16, 7) + r(K.wood, -44, 16, 90, 9, 2),
  sofa: () => r(K.teald, -40, -24, 80, 40, 12) + r(K.teal, -46, -2, 22, 34, 9) + r(K.teal, 24, -2, 22, 34, 9) + r(K.mint, -24, 6, 48, 16, 4) + p(K.woodd, 'M-36 32h8v8h-8zM28 32h8v8h-8z') + at(8, -8, .34, r(K.yel, -30, -30, 60, 60, 10)), bath: () => p(K.white, 'M-46 0h92q-2 34-24 34h-44q-22 0-24-34z') + r(K.pale, -48, -6, 96, 9, 4) + l(K.grey, 5, 'M-34-6v-26q0-10 10-10t10 9') + c(K.mint, 0, -14, 8) + c(K.pale, 14, -22, 6) + c(K.mint, 26, -12, 6) + p(K.grey, 'M-28 34h8l-3 8h-7zM20 34h8l2 8h-7z'),
  pot: () => l(K.white, 5, 'M-10-30q6-6 0-14M10-30q6-6 0-14') + r(K.navy, -34, -14, 68, 46, 8) + r(K.red, -38, -22, 76, 10, 5) + l(K.navy, 7, 'M-36 0h-10M36 0h10') + c(K.red, 0, -26, 5), bill: () => p(K.white, 'M-28-42h56v84l-9-7-9 7-10-7-10 7-9-7-9 7z') + l(K.grey, 4, 'M-18-26h26M-18-14h34M-18-2h20') + T(K.red, 6, 24, 24, '$'),
  coldc: () => cloud(K.white, 0, -14) + [[-24, 20], [0, 26], [24, 20], [-12, 38], [12, 40]].map(([x, y]) => l(K.white, 3.4, `M${x - 5} ${y}h10M${x} ${y - 5}v10M${x - 3.5} ${y - 3.5}l7 7M${x + 3.5} ${y - 3.5}l-7 7`)).join(''),
  rain: () => cloud(K.white, 0, -14) + l('#3f8fd8', 6, 'M-22 16l-6 14M0 16l-6 14M22 16l-6 14M-10 32l-4 9M12 32l-4 9'), wind: () => l(K.white, 8, 'M-44-14h56q14 0 14-12t-13-11q-9 1-9 9M-44 4h76q12 0 12 12t-12 11q-9 0-9-8M-30 22h34q10 0 10 9t-9 9'),
  cold: () => r(K.white, -11, -44, 22, 66, 11) + c(K.white, 0, 26, 18) + c(K.blue, 0, 26, 12) + r(K.blue, -4, 4, 8, 20, 3) + l(K.blue, 4, 'M18-34h10M18-20h8M18-6h10') + at(-32, -18, .5, l(K.white, 7, 'M-20 0h40M0-20v40M-14-14l28 28M14-14l-28 28')), hot: () => r(K.white, -11, -44, 22, 66, 11) + c(K.white, 0, 26, 18) + c(K.red, 0, 26, 12) + r(K.red, -4, -32, 8, 56, 4) + at(32, -22, .36, O.sun()),
  snowman: () => c(K.white, 0, 18, 26) + c(K.white, 0, -16, 18) + c(K.ink, -6, -19, 2.4) + c(K.ink, 6, -19, 2.4) + p('#f28a2e', 'M0-14l16 3-16 3z') + p(K.red, 'M-16-4q16 8 32 0l2 7q-18 8-36 0zM8 2l9-1 3 20-9 1z') + p(K.ink, 'M-13-32h26v-14h-26zM-19-34h38v5h-38z') + l(K.woodd, 4, 'M-24 12l-18-12M24 12l18-12') + c(K.ink, 0, 14, 2.4) + c(K.ink, 0, 26, 2.4),
  hand: () => p(SK[1], 'M-20 42c-14-14-22-30-24-40-1-7 8-9 12-2l8 12v-40c0-9 12-9 12 0v24-32c0-9 13-9 13 0v32-26c0-9 12-9 12 0v28-16c0-8 11-8 11 0v32c0 14-4 22-10 28z'), foot: () => p(SK[2], 'M-22-42h26v36c14 8 36 10 38 26 1 10-6 14-16 14h-48q-10 0-8-14z') + [[36, 8], [28, 3]].map(([x, y]) => c(SK[1], x, y + 6, 0)).join('') + p(K.white, 'M-24-42h30v14h-30z'),
  belly: () => at(0, 0, 1, p(K.teal, 'M-36 44c4-30-10-60 6-84h60c16 24 2 54 6 84z') + p(SK[1], 'M-24 18c0-18 48-18 48 0q0 14-24 14t-24-14z') + c('#a86b43', 0, 20, 2.6) + l(K.red, 4, 'M-10-8l4 6M10-8l-4 6M0-12v7')), back: () => at(0, 0, 1, p(K.yel, 'M-40 44c2-34 4-48 16-54h48c12 6 14 20 16 54z') + r(SK[1], -9, -22, 18, 16) + e('#2b1d18', 0, -34, 16, 17) + l(K.red, 5, 'M0 0v34M-14 10l6 4M14 10l-6 4M-14 26l6-4M14 26l-6-4')),
  ill: () => who({ sad: 1, s: 1, t: K.mint }) + r(K.white, -26, -58, 52, 13, 5) + l(K.white, 5, 'M4-18l20 10') + c(K.red, 25, -8, 5), headache: () => who({ sad: 1, s: 2, t: K.yel }) + l(K.red, 5, 'M-38-58l8 6M38-58l-8 6M0-80v9M-24-74l4 8M24-74l-4 8'),
  steth: () => l(K.navy, 7, 'M-26-40v20q0 22 20 22t20-22v-20M-6 2v14q0 22 20 22t20-22V6') + c(K.red, 34, -2, 10) + c(K.white, 34, -2, 4), pills: () => at(0, 0, 1, r(K.white, -20, -20, 40, 60, 6) + r(K.red, -22, -34, 44, 16, 4) + r(K.leaf, -20, 0, 40, 20) + p(K.white, 'M-3 3h6v4h4v6h-4v4h-6v-4h-4V7h4z')), help: () => c(K.red, 0, 0, 42) + c(K.white, 0, 0, 20) + p(K.white, 'M-8-42h16v24H-8zM-8 18h16v24H-8zM-42-8h24V8h-24zM18-8h24V8H18z') + c('#ffd9cc', 0, 0, 14),
  coat: () => p(K.red, 'M-16-42h32l24 14 6 50-14 4-6-28v44h-52V-2l-6 28-14-4 6-50z') + l(K.white, 4, 'M0-36v78') + p(K.cream, 'M-18-44h36l-6 14H-12z') + c(K.yel, 8, -10, 3) + c(K.yel, 8, 6, 3) + c(K.yel, 8, 22, 3), boots: () => [-24, 22].map(x => at(x, 0, .94, p(K.woodd, 'M-16-36h24v46q18 2 18 18v6h-42z') + r(K.ink, -17, 32, 44, 8, 3) + r(K.cream, -19, -42, 30, 12, 5) + l(K.yel, 3, 'M-10-14h12M-10-4h12'))).join(''),
  tuque: () => p(K.red, 'M-34 18c0-36 14-52 34-52s34 16 34 52z') + l(K.deep, 4, 'M-14-20q-8 14-8 34M14-20q8 14 8 34M0-30v44') + r(K.white, -40, 14, 80, 20, 10) + c(K.white, 0, -38, 12), gloves: () => [[-22, 1], [22, -1]].map(([x, s]) => `<g transform="translate(${x} 0) scale(${s} 1)">${p(K.teal, 'M-16 26v-44q0-14 14-14t14 14V-6l6-6q8-4 10 4L18 14v12z') + r(K.yel, -18, 24, 38, 14, 4)}</g>`).join(''),
  pants: () => p(K.blue, 'M-26-42h52l6 84H8L0-10l-8 52h-24z') + p('#2f6fb0', 'M-26-42h52l1 10h-54z'), shirt: () => p(K.white, 'M-16-40h32l28 16-10 22-12-6v50h-44V-8l-12 6-10-22z') + p(K.mint, 'M-16-40h32L0-22z') + c(K.teal, 0, -8, 2.6) + c(K.teal, 0, 8, 2.6) + c(K.teal, 0, 24, 2.6), shoes: () => at(-4, -12, .9, p(K.navy, 'M-40-8h22q10 12 34 14 22 2 22 14v6h-78z') + r(K.white, -40, 24, 78, 7, 3) + l(K.white, 3, 'M-14-2l-6 8M-4 4l-6 8')) + at(8, 16, .9, p(K.red, 'M-40-8h22q10 12 34 14 22 2 22 14v6h-78z') + r(K.white, -40, 24, 78, 7, 3) + l(K.white, 3, 'M-14-2l-6 8M-4 4l-6 8')), toobig: () => at(0, 2, 1.06, O.coat()) + at(0, -46, .3, who({ s: 0 })),
  mail: () => r(K.white, -44, -28, 88, 60, 7) + l(K.teal, 5, 'M-40-22 0 8l40-30') + c(K.red, 40, -28, 12) + T(K.white, 40, -22, 17, '1'), gift: () => r(K.red, -36, -10, 72, 50, 4) + r(K.deep, -42, -20, 84, 14, 3) + r(K.yel, -7, -20, 14, 60) + l(K.yel, 7, 'M0-22c-24 2-28-22-14-22 10 0 14 22 14 22s4-22 14-22c14 0 10 24-14 22z'), tree: () => p(K.leafd, 'M0-46 20-18H11L28 6H15l19 24h-68l19-24h-13l17-24h-9z') + r(K.woodd, -6, 30, 12, 14) + p(K.yel, 'M0-50l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z') + [[-8, -12, K.red], [8, 2, K.yel], [-12, 16, K.mint], [14, 20, K.red], [0, 24, K.yel]].map(([x, y, f]) => c(f, x, y, 4)).join(''), party: () => at(-6, 6, 1, p(K.yel, 'M-34 38-10-18 22 14z') + l(K.red, 6, 'M-26 18l16 14M-18 0l24 22')) + [[16, -30, K.red], [34, -8, K.teal], [30, -36, K.leaf], [0, -38, K.blue], [40, 14, K.pink]].map(([x, y, f]) => c(f, x, y, 5)).join('') + l(K.red, 4, 'M12-16q4-14 16-10'),
  cat: () => p('#f0a04b', 'M-30-14-32-44-12-30q12-4 24 0l20-14-2 30q8 12 2 26-8 22-32 22T-32 12q-6-14 2-26z') + c(K.ink, -12, -4, 3.6) + c(K.ink, 12, -4, 3.6) + p(K.rose, 'M-4 6h8l-4 5z') + l(K.ink, 2.4, 'M0 11q-4 7-9 4M0 11q4 7 9 4M-42 4l14 3M-42 14l14-2M42 4 28 7M42 14l-14-2'), mountain: () => p(K.teald, 'M-48 36-14-34 20 36z') + p(K.teal, 'M-10 36 22-16 48 36z') + p(K.white, 'M-14-34-27-8l8-3 6 6 5-6 7 3zM22-16 13 0l6-2 4 4 4-4 5 2z'), hotel: () => r(K.pink, -32, -44, 64, 86, 4) + T(K.white, 0, -26, 17, 'HÔTEL', 700, 'lang="fr"') + [[-24, -16], [-6, -16], [12, -16], [-24, 2], [-6, 2], [12, 2]].map(([x, y]) => r(K.yel, x, y, 12, 12, 1)).join('') + r(K.teald, -9, 22, 18, 20),
  road: () => p(K.navy, 'M-14-44h28l32 86h-92z') + l(K.white, 5, 'M0-34v8M0-14v12M0 12v18'), wave: () => at(0, 4, .9, O.hand(), 14) + l(K.white, 5, 'M34-30q10 8 8 20M-40-36q-8 8-6 18'), handshake: () => p(K.teal, 'M-50-14h26l18 26-12 14-32-14z') + p(K.red, 'M50-14H24L-2 8l24 22 28-16z') + p(SK[1], 'M-24-12 0-18 26 14q0 10-8 10L-6 12q-10 2-8-6z') + p(SK[3], 'M24-12-2-16-14 0q2 8 10 4l8-6 22 22q8 0 6-8z'),
  slow: () => p(K.leafd, 'M-30 12c0-24 14-36 32-36s30 12 30 36z') + p('#8fd49e', 'M-12 8c0-12 6-20 14-20s12 8 12 20z') + p(K.leaf, 'M32 12h8q10-2 8-14t-14-6q-6 4-6 16zM-26 12h12v14h-12zM14 12h12v14H14zM-30 6l-14 8 14 2z') + c(K.ink, 40, -1, 2.6), again: () => l(K.white, 11, 'M-34-6a36 36 0 0 1 62-20M34 6a36 36 0 0 1-62 20') + p(K.white, 'M38-44v28H12zM-38 44V16h26z'), dunno: () => who({ s: 2, st: 'curly', t: K.yel }) + T(K.red, 38, -52, 40, '?') + T(K.red, -40, -42, 26, '?'),
  ear: () => c(K.cream, 0, 0, 44) + l(K.deep, 8, 'M-16-4c0-32 36-32 36-6 0 18-18 18-18 32 0 10-14 14-18 4') + l(K.deep, 6, 'M-4-4c0-12 12-12 12-2 0 6-6 8-8 12'), head: () => l(K.navy, 9, 'M-36 12V0a36 36 0 0 1 72 0v12') + r(K.red, -46, 4, 20, 36, 8) + r(K.red, 26, 4, 20, 36, 8), mic: () => r(K.red, -16, -46, 32, 56, 16) + l(K.white, 4, 'M-8-26h16M-8-14h16') + l(K.navy, 7, 'M-28-6a28 28 0 0 0 56 0M0 24v18M-16 42h32'),
  pen: () => at(-4, 6, .92, p(K.white, 'M-40-30h64v68h-64z') + l(K.grey, 4, 'M-30-16h40M-30-2h32M-30 12h22')) + at(18, -2, .9, p(K.yel, 'M-6-40H8v56L1 34l-7-18z') + p(K.red, 'M-6-46q7-6 14 0v10H-6z') + p(K.cream, 'M-6 16H8L1 34z') + p(K.ink, 'M-2 27h6l-3 8z'), 28),
  puzzle: () => p(K.yel, 'M-44-30h28c-6-18 20-18 14 0h20v24c18-8 18 20 0 14v22h-62z') + p(K.teal, 'M20-6v-2h26v50H-4V30h22V10c14 6 18-20 2-16z'), mask: () => at(-24, 10, .74, who({ s: 0, st: 'long', h: '#8a4a22', t: K.red, talk: 1 })) + at(26, 14, .74, who({ s: 3, t: K.yel })), cards: () => at(-6, 4, 1, r(K.teal, -30, -34, 54, 72, 8), -12) + at(8, 0, 1, r(K.white, -28, -36, 56, 74, 8) + T(K.ink, 0, 12, 30, 'un', 700, 'lang="fr"'), 7), lips: () => e(K.rose, 0, 0, 44, 28) + e('#5f1428', 0, 2, 28, 13) + p(K.white, 'M-20-6q20-6 40 0l-3 6h-34z'), blocks: () => r(K.red, -44, 2, 42, 42, 7) + r(K.yel, 2, 2, 42, 42, 7) + r(K.teal, -21, -42, 42, 42, 7) + T(K.white, -23, 32, 24, 'je', 700, 'lang="fr"') + T(K.ink, 23, 32, 24, 'tu', 700, 'lang="fr"') + T(K.white, 0, -12, 24, 'il', 700, 'lang="fr"'),
  look: () => l(K.white, 9, 'M-34-8a26 26 0 1 0 52 0 26 26 0 1 0-52 0') + c(K.mint, -8, -8, 22) + l(K.woodd, 12, 'M14 14l22 22'), eyes: () => [-22, 22].map(x => e(K.white, x, 0, 20, 24) + c(K.teald, x + 3, 2, 11) + c(K.ink, x + 3, 2, 6) + c(K.white, x + 6, -3, 3)).join(''), list: () => r(K.white, -34, -44, 68, 88, 8) + l(K.leaf, 5, 'M-24-24l5 5 9-10M-24 0l5 5 9-10') + l(K.grey, 5, 'M0-22h22M0 2h22M0 26h22M-22 26h10'), exam: () => r(K.wood, -36, -40, 72, 84, 8) + r(K.white, -29, -30, 58, 66, 3) + r(K.navy, -15, -46, 30, 14, 5) + l(K.leaf, 5, 'M-20-14l5 5 9-10M-20 6l5 5 9-10') + l(K.grey, 4, 'M2-12h18M2 8h18M2 26h18') + c(K.red, -14, 26, 5), timer: () => r(K.navy, -8, -48, 16, 12, 3) + c(K.navy, 0, 4, 40) + c(K.white, 0, 4, 31) + p(K.yel, 'M0 4V-27A31 31 0 0 1 31 4z') + c(K.navy, 0, 4, 5), medal: () => p(K.blue, 'M-22-46h18L6-10-12-4zM22-46H4L-6-10 12-4z') + c(K.yel, 0, 16, 28) + c(K.gold, 0, 16, 20) + p(K.white, 'M0 2l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z'), chart: () => r(K.red, -40, 6, 20, 34, 4) + r(K.yel, -10, -14, 20, 54, 4) + r(K.teal, 20, -38, 20, 78, 4), radio: () => l(K.navy, 5, 'M-10-24 26-46') + r(K.red, -46, -24, 92, 62, 10) + c(K.cream, -20, 7, 19) + c(K.navy, -20, 7, 8) + r(K.cream, 8, -10, 28, 10, 3) + c(K.yel, 14, 18, 6) + c(K.yel, 31, 18, 6), swipe: () => r(K.white, -26, -44, 52, 88, 9) + r(K.red, -20, -38, 40, 52, 4) + p(K.white, 'M-7-22v20L10-12z') + l(K.teal, 6, 'M0 38V22M-8 29l8-8 8 8'), pin: () => p(K.red, 'M0 44c-22-26-32-38-32-54a32 32 0 0 1 64 0c0 16-10 28-32 54z') + c(K.white, 0, -10, 12), map: () => p(K.leaf, 'M-46-28l30-10v68l-30 10z') + p(K.cream, 'M-16-38l32 10v68l-32-10z') + p(K.mint, 'M16-28l30-10v68L16 40z') + l(K.red, 5, 'M-34 14q14-22 26-8t24-12 18-6') + at(26, -22, .4, O.pin()),
  owl: () => p(K.white, 'M0-40c26 0 38 18 38 44S22 44 0 44-38 30-38 4s12-44 38-44z') + c(K.yel, -14, -10, 12) + c(K.yel, 14, -10, 12) + c(K.ink, -13, -10, 6) + c(K.ink, 13, -10, 6) + p(K.red, 'M-6-3h12l-6 11z') + l(K.grey, 3, 'M-14 20l5 4 5-4M4 20l5 4 5-4M-5 31l5 4 5-4') + p(K.teal, 'M-26-30c0-14 12-20 26-20s26 6 26 20z') + r(K.white, -29, -33, 58, 8, 4) + c(K.white, 0, -52, 6),
  bulb: () => c(K.yel, 0, -10, 32) + r(K.gold, -14, 18, 28, 8, 3) + r(K.navy, -12, 28, 24, 12, 4) + l(K.white, 5, 'M-10-4l10 10 10-10M0 6v14'), tv: () => r(K.navy, -46, -34, 92, 60, 7) + r(K.mint, -40, -28, 80, 48, 3) + p(K.white, 'M-8-16v24L14-4z') + r(K.navy, -20, 32, 40, 7, 3), chair: () => r(K.red, -24, -44, 48, 40, 8) + r(K.deep, -28, 0, 56, 12, 5) + l(K.navy, 6, 'M-22 14l-4 28M22 14l4 28'), empty: () => l(K.white, 6, 'M-34 0a34 34 0 1 0 68 0 34 34 0 1 0-68 0M-24 24 24-24'), film: () => r(K.navy, -44, -34, 88, 68, 6) + r(K.yel, -30, -22, 60, 44, 2) + [-26, -10, 6, 22].map(y => r(K.white, -41, y, 7, 7, 1) + r(K.white, 34, y, 7, 7, 1)).join(''), broom: () => l(K.woodd, 7, 'M20-44-8 6') + p(K.yel, 'M-16 0 6 12-8 42l-30-16z'), parcel: () => p(K.wood, 'M-40-16h80v54h-80z') + p(K.woodd, 'M-40-16l10-18h60l10 18z') + r(K.cream, -8, -34, 16, 36) + r(K.white, 10, 14, 22, 14, 2), leafs: () => p(K.leaf, 'M0 40C-44 24-44-20-4-44 34-20 40 18 0 40z') + l(K.leafd, 5, 'M-2-28v72M-2-6l-14-10M-2 12l16-14'), news: () => r(K.white, -42, -34, 84, 72, 4) + r(K.ink, -34, -26, 68, 11, 1) + r(K.mint, -34, -8, 32, 24, 1) + l(K.grey, 4, 'M8-6h26M8 4h26M8 14h26M-32 26h64'), cap: () => p(K.navy, 'M0-30 48-8 0 14-48-8z') + p(K.teald, 'M-26 6v20q26 16 52 0V6L0 18z') + l(K.yel, 4, 'M42-6v26') + c(K.yel, 42, 24, 5),
  blob: (o = {}) => p(o.f, 'M-6-44c26-6 50 12 44 38-4 18 4 24-6 38-10 12-26 4-38 10-18 8-36-4-38-24-1-14-6-20-1-34 5-16 21-24 39-28z') + p('rgba(255,255,255,.35)', 'M-22-20q6-12 18-12-12 6-14 18z'), bigs: () => at(-16, -2, .92, who({ s: 1, t: K.teal })) + at(34, 28, .5, who({ s: 0, h: '#8a4a22', t: K.yel })),
  inb: () => at(0, -14, .5, c(K.red, 0, 0, 30)) + p(K.wood, 'M-32-6h64v44h-64z') + p(K.woodd, 'M-32-6h64v8h-64z'), onb: () => at(0, 6, 1, box) + c(K.red, 0, -14, 15), under: () => r(K.wood, -40, -24, 80, 10, 3) + p(K.woodd, 'M-34-14h8v52h-8zM26-14h8v52h-8z') + c(K.red, 0, 23, 15), beside: () => at(-18, 0, 1, box) + c(K.red, 28, 22, 14), front: () => at(0, -10, 1.1, box) + c(K.red, 0, 24, 17), behind: () => c(K.red, 14, -14, 18) + at(0, 4, 1.1, box), face: () => at(-28, 6, .56, O.house()) + at(28, 6, .56, `<g transform="scale(-1 1)">${O.house()}</g>`) + l(K.white, 4, 'M-6 30h12'), near: () => at(-18, 4, .72, O.house()) + at(24, 12, .52, O.pin()), far: () => at(-32, 22, .3, O.house()) + l(K.white, 4, 'M-18 26q10-22 26-14t22-24') + at(34, -16, .52, O.pin()),
  left: () => arrow(-90), right: () => arrow(90), up: () => arrow(0),
  tile: (o = {}) => at(-3, 0, 1.06, tile(o.f || K.white, o.i || K.teal, o.t, o.t.length > 4 ? 25 : o.t.length > 3 ? 29 : o.t.length > 2 ? 34 : o.t.length > 1 ? 46 : 62)), stopw: () => O.timer(),
  p1: (o = {}) => who({ ...o, s: 1, hat: K.red, t: K.teal }), p2: (o = {}) => who({ ...o, s: 2, st: 'long', t: K.yel }), p3: (o = {}) => who({ ...o, s: 0, h: '#8a4a22', g: 1, t: K.navy }), p4: (o = {}) => who({ ...o, s: 3, st: 'curly', t: K.red }), p5: (o = {}) => who({ ...o, s: 0, h: '#c9cdd0', st: 'bun', g: 1, t: K.pink }), p6: (o = {}) => who({ ...o, s: 1, h: '#c9cdd0', beard: 1, t: K.leafd }), p7: (o = {}) => who({ ...o, s: 2, beard: 1, t: K.blue }), p8: (o = {}) => who({ ...o, s: 1, st: 'bun', h: '#5d2f18', t: K.leaf }),
  me: () => who({ s: 1, hat: K.red, t: K.teal }) + p(SK[1], 'M-6 24l22-10 4 8-20 12z'), two: () => at(-22, 6, .82, O.p1()) + at(24, 10, .82, O.p2()), men: () => at(-22, 6, .82, O.p7()) + at(24, 10, .82, O.p3()), women: () => at(-22, 6, .82, O.p2()) + at(24, 10, .82, O.p8()), group: () => at(-32, 6, .62, O.p4()) + at(32, 6, .62, O.p3()) + at(0, 14, .78, O.p8()), family: () => at(-24, -2, .74, O.p7()) + at(24, 0, .74, O.p2()) + at(0, 24, .54, who({ s: 2, st: 'curly', t: K.red })), kids: () => at(-22, 10, .72, who({ s: 0, h: '#8a4a22', st: 'long', t: K.pink })) + at(22, 10, .72, who({ s: 3, t: K.yel })), olds: () => at(-22, 6, .82, O.p6()) + at(24, 8, .82, O.p5()),
  boy: () => kid({ s: 2, t: K.yel }), girl: () => kid({ s: 1, st: 'long', t: K.pink }), cook: () => who({ s: 1, chef: 1, t: K.white }) + l(K.grey, 4, 'M0 16v36'), nurse: () => who({ s: 2, st: 'bun', cross: 1, t: K.mint }), teacher: () => who({ s: 0, g: 1, h: '#5d2f18', t: K.leafd }), driver: () => who({ s: 3, t: K.navy }) + p(K.navy, 'M-28-46c0-18 12-24 28-24s28 6 28 24z') + p(K.ink, 'M-30-48h60v7h-60z'), worker: () => who({ s: 1, t: '#f28a2e' }) + p(K.yel, 'M-30-44c0-22 14-30 30-30s30 8 30 30z') + r(K.gold, -34, -48, 68, 7, 3), seller: () => who({ s: 2, t: K.red }) + r(K.white, 14, 24, 24, 11, 2), student: () => who({ s: 2, st: 'long', t: K.blue }) + at(0, -58, .52, O.cap()), studentm: () => who({ s: 0, h: '#8a4a22', t: K.leaf }) + at(0, -60, .52, O.cap()), doctor: () => who({ s: 3, g: 1, t: K.white }) + l(K.navy, 5, 'M-14 10v14q0 10 14 10t14-10V10'), tired: () => who({ s: 1, sad: 1, t: K.navy }) + T(K.white, 40, -48, 30, 'z') + T(K.white, 52, -68, 20, 'z'), phoner: () => who({ s: 1, st: 'long', t: K.red, talk: 1 }) + at(27, -26, .34, O.phone(), 14), eater: () => at(0, -6, .92, who({ s: 2, talk: 1, t: K.yel })) + at(0, 40, .5, O.soup()),
};
for (const [n, f] of Object.entries(more({ K, p, c, e, r, l, at, T, O }))) O[n] ||= f;      // about 120 more, for the words for NCLC 5
Object.assign(O, {
  suitcase: () => l(K.ink, 6, 'M-13-24v-14h26v14') + r(K.red, -37, -26, 74, 60, 9) + r('#d14a2c', -25, -26, 7, 60, 0) + r('#d14a2c', 18, -26, 7, 60, 0) + r(K.yel, -8, -6, 16, 12, 3) + c(K.ink, -22, 38, 5) + c(K.ink, 22, 38, 5),
  banana: () => p(K.yel, 'M-34-26q-6 56 44 58 24 0 32-16 2-6-4-6-42 6-56-40-6-8-16 4z') + p(K.gold, 'M-34-26q-6 56 44 58 24 0 32-16-30 16-54-4-18-16-22-38z') + p(K.woodd, 'M-34-24l-4-14 11-3 7 12zM36 12l9-3 2 8-9 4z'),
  orange: () => c('#f28a2e', 0, 8, 34) + c('#f7a552', -11, -3, 9) + l(K.woodd, 5, 'M0-26v-9') + p(K.leaf, 'M2-30q12-16 30-10-8 18-30 10z'),
  strawberry: () => p(K.red, 'M0 44q-35-22-35-48 0-20 35-20t35 20q0 26-35 48z') + [[-16, -4], [0, 2], [16, -4], [-10, 14], [10, 14], [0, 27]].map(([x, y]) => e(K.yel, x, y, 2.2, 3.4)).join('') + p(K.leaf, 'M-28-28l19 2 9-14 9 14 19-2-13 15-15-5-15 5z'),
  hat: () => e(K.navy, 0, 24, 47, 11) + p(K.navy, 'M-27 24q-3-50 9-52 18 9 36 0 12 2 9 52z') + p(K.red, 'M-28 10q28 10 56 0l1 12q-29 11-58 0z'),
  basket: () => at(-14, -14, .44, O.apple()) + at(14, -16, .46, O.bread()) + p(K.wood, 'M-40-6h80l-9 44h-62z') + l(K.woodd, 4, 'M-37 8h74M-34 23h68M-14-6l3 44M14-6l-3 44') + l(K.woodd, 6, 'M-34-6q2-34 34-34t34 34'),
  cart: () => l(K.ink, 5, 'M-46-30h13l15 48h50') + p(K.teal, 'M-29-20h70l-9 30h-52z') + l(K.white, 3, 'M-23-10h60M-20 0h54M-6-20l3 30M14-20l-2 30') + c(K.ink, -12, 32, 6) + c(K.ink, 26, 32, 6),
  eraser: () => at(0, 0, 1, r(K.rose, -36, -17, 40, 34, 7) + r(K.blue, -8, -17, 44, 34, 5) + r(K.white, 6, -5, 20, 10, 2), -18),
  // the words of the alphabet page
  cherry: () => l(K.leafd, 5, 'M-17 12Q-12-20 12-36M18 14Q22-14 12-36') + p(K.leaf, 'M12-37q14-14 30-6-10 16-30 6z') + c(K.red, -17, 24, 17) + c(K.red, 19, 27, 17) + c('#ff9376', -22, 18, 4) + c('#ff9376', 14, 21, 4),
  melon: () => p('#7fb85c', 'M-46-14a46 46 0 0 0 92 0z') + p('#d8e6a0', 'M-39-14a39 39 0 0 0 78 0z') + p('#f7a552', 'M-34-14a34 34 0 0 0 68 0z') + [[-14, -4], [0, -2], [14, -4], [-7, 6], [7, 6]].map(([x, y]) => e(K.cream, x, y, 2.4, 4)).join(''),
  giraffe: () => p(K.gold, 'M0-14h22l4 62h-28z') + [[8, 2, 5], [17, 16, 5.5], [6, 26, 5], [17, 39, 5]].map(a => c(K.wood, ...a)).join('') + l(K.wood, 4, 'M4-38v-9M14-38v-9') + c(K.woodd, 4, -48, 4) + c(K.woodd, 14, -48, 4) + e(K.gold, 27, -32, 9, 5) + p(K.gold, 'M-36-20q0-11 13-13L2-40q20 0 20 18 0 14-17 14h-26q-15 0-15-12z') + e(K.cream, -27, -19, 9, 9) + c(K.woodd, -30, -21, 2) + c(K.ink, -1, -28, 3.4),
  kangaroo: () => e(K.wood, -11, -38, 6, 14) + e(K.wood, 11, -38, 6, 14) + e(K.rose, -11, -37, 2.8, 9) + e(K.rose, 11, -37, 2.8, 9) + p(K.wood, 'M-15-10h30q18 26 13 52h-56q-5-26 13-52z') + e(K.wood, 0, -19, 17, 14) + e(K.cream, 0, -13, 9, 6.5) + e(K.ink, 0, -16, 4, 2.8) + c(K.ink, -8, -22, 2.8) + c(K.ink, 8, -22, 2.8) + c(K.woodd, 0, 11, 8.5) + e(K.woodd, -6, 2, 3, 6) + e(K.woodd, 6, 2, 3, 6) + c(K.ink, -3, 10, 1.5) + c(K.ink, 3, 10, 1.5) + p(K.cream, 'M-16 16h32v8q0 15-16 15t-16-15z') + e(K.woodd, -17, 43, 13, 5) + e(K.woodd, 17, 43, 13, 5),
  moto: () => l(K.grey, 6, 'M18-14l12 36M-6 10l-22 12') + c(K.ink, -28, 22, 17) + c(K.ink, 30, 22, 17) + c(K.grey, -28, 22, 8) + c(K.grey, 30, 22, 8) + p(K.red, 'M-32 4q4-10 16-10h12l8-12h16l8 18-14 14h-30z') + p(K.ink, 'M-36-6q2-7 12-7h22l-5 9h-28z') + l(K.ink, 5, 'M19-16l-6-15h-11') + c(K.yel, 27, -13, 5),
  wall: () => r('#d0694a', -43, -32, 86, 68, 3) + l(K.cream, 4, 'M-43-15h86M-43 2h86M-43 19h86M-14-32v17M18-32v17M-28-15v17M4-15v17M32-15v17M-14 2v17M18 2v17M-28 19v17M4 19v17M32 19v17'),
  kiwi: () => c('#8a5a2c', 0, 2, 38) + c('#9bcb4a', 0, 2, 33) + e('#f3f6d0', 0, 2, 9, 11) + Array.from({ length: 14 }, (_, k) => at(17 * Math.cos(k * Math.PI / 7), 2 + 18 * Math.sin(k * Math.PI / 7), 1, e(K.ink, 0, 0, 1.8, 3.2), k * 180 / 7 + 90)).join(''),
  zebra: () => p(K.white, 'M-22-26l-8-18 17 7zM22-26l8-18-17 7z') + r(K.ink, -6, -47, 12, 22, 5) + p(K.white, 'M-24-26q24-14 48 0 4 26-7 44v14h-34V18q-11-18-7-44z') + l(K.ink, 5, 'M-23-14l13 5M23-14l-13 5M-22 0l12 4M22 0l-12 4M-18 13l9 2M18 13l-9 2M-5-28l5 10 5-10') + c(K.ink, -12, -4, 0) + e(K.ink, 0, 32, 19, 13) + c(K.grey, -7, 31, 2.6) + c(K.grey, 7, 31, 2.6) + c(K.white, -14, -5, 5) + c(K.white, 14, -5, 5) + c(K.ink, -14, -5, 3.2) + c(K.ink, 14, -5, 3.2),
  feather: () => p(K.blue, 'M32-44Q-36-32-28 26q8 6 15-3Q38 4 32-44z') + l(K.white, 3, 'M26-36Q-2-6-32 44') + l(K.pale, 3, 'M2-8l-16-6M-10 6l-14-3M4-9l14 4M-8 6l13 6M14-21l-13-7'),
  cake: () => e(K.white, 0, 36, 46, 9) + r('#f3c987', -34, 2, 68, 32, 4) + r(K.cream, -34, 16, 68, 6, 0) + p(K.pink, 'M-34 8V0q0-10 10-10h48q10 0 10 10v8q-5 9-11 0-6 9-12 0-5 9-11 0-6 9-12 0-5 9-11 0-6 9-11 0z') + [[-18, K.blue], [0, K.yel], [18, K.teal]].map(([x, f]) => r(f, x - 3, -28, 6, 19, 1) + p(K.gold, `M${x}-43q7 8 0 13-7-5 0-13z`)).join(''),
  building: () => r(K.woodd, -31, -44, 62, 8, 2) + r(K.red, -28, -38, 56, 82, 2) + [-28, -10, 8].map(y => [-19, -4, 11].map(x => r(K.cream, x, y, 9, 11, 1.5)).join('')).join('') + r(K.ink, -8, 27, 16, 17, 2) + e(K.leaf, -34, 40, 9, 7) + e(K.leaf, 34, 40, 9, 7),
  butter: () => e(K.white, 0, 26, 47, 10) + p('#fff0ae', 'M-32-4l12-12h48l-10 12z') + r(K.yel, -32, -4, 50, 27, 2) + p(K.gold, 'M18-4l10-12v27l-10 12z'),
  shower: () => l(K.grey, 6, 'M-32 42v-66q0-16 16-16h20') + p(K.grey, 'M-12-28q0-14 18-14t18 14z') + l(K.blue, 4.5, 'M-8-18v11M6-18v11M20-18v11M-14 2v11M0 2v11M14 2v11M28 2v11M-6 22v11M8 22v11M22 22v11'),
});
for (const [n, f] of Object.entries(forTalk({ K, p, c, e, r, l, at, T, O, who }))) O[n] ||= f;      // words by theme, long texts, long recordings
for (const [n, f] of Object.entries(forCards({ K, p, c, e, r, l, at, T, O, who }))) O[n] ||= f;      // the everyday words, the word cards, the words of the exam
export const object = (n, o) => (O[n] || (hasPhoto(n) ? () => '' : O.bubble))(o);      // some things have only a photo: without it the tile stays empty

for (const [n, f] of Object.entries(wordThings({ K, p, c, e, r, l, at, T }))) O[n] ||= f;      // things with a word on them
const SETS = makeSets({ K, p, c, e, r, l, at, T });      // where things stand: walls, floors, light

// ---------- Backdrops, 400 x 300. The ground is about y = 236 ----------
const flakes = (n, h, f = K.white) => Array.from({ length: n }, (_, i) => { const a = Math.sin(i * 12.9898) * 43758.5453, b = Math.sin(i * 78.233) * 12543.853; return c(f, +((a - Math.floor(a)) * 400).toFixed(0), +((b - Math.floor(b)) * h).toFixed(0), i % 3 ? 2 : 3); }).join('');
const pine = (x, y, s, f = K.tree) => at(x, y, s, p(f, 'M0-40 15-16H8L20 6H10l14 20h-48L-10 6h-10L-8-16h-7z'));
// The bank of snow at the foot is its own small picture, so it is there whole however much of the picture fits.
const bank = '<svg class="bank" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true"><path fill="var(--bg)" d="M0 24C70-2 130 20 210 12s120-22 190-6v36H0z"/></svg>';
const B = {
  hills: () => r(K.sky, 0, 0, 400, 300) + c(K.sun, 292, 92, 52) + p(K.far, 'M0 170c60-40 110-34 160-12s110 4 240-34v176H0z') + p(K.hill, 'M0 214c64-44 130-40 190-12s130 4 210-26v124H0z') + pine(30, 206, .9) + pine(62, 214, .7) + pine(352, 186, 1.1) + pine(382, 200, .8) + flakes(16, 170, K.snow),
  street: () => r(K.sky, 0, 0, 400, 300) + c(K.sun, 330, 60, 30) + [[0, 90, 66, K.red], [66, 62, 74, K.cream], [140, 104, 60, K.teal], [200, 74, 78, K.yel], [278, 98, 62, K.pink], [340, 70, 60, K.navy]].map(([x, y, w, f]) => r(f, x, y, w, 180) + p(K.snow, `M${x - 2} ${y + 3}q${w / 2}-13 ${w + 4} 0v7h-${w + 4}z`) + [0, 1].map(k => [14, w - 28].map(dx => r(K.lit, x + dx, y + 26 + k * 44, 14, 20, 2)).join('')).join('')).join('') + r(K.hill, 0, 226, 400, 74) + flakes(20, 220, K.snow),
  cafe: () => r('#ffdf9a', 0, 0, 400, 300) + r('#f3c56a', 0, 150, 400, 90) + r(K.woodd, 208, 26, 150, 122, 5) + r('#9adfe4', 216, 34, 134, 106, 2) + p(K.white, 'M216 140v-22q34-18 70-6t64-6v34z') + r(K.woodd, 279, 34, 7, 106) + flakes(0, 0) + l(K.woodd, 4, 'M76 0v36M140 0v24') + p(K.red, 'M52 60q0-26 24-26t24 26z') + p(K.teal, 'M118 46q0-24 22-24t22 24z') + r(K.wood, 0, 228, 400, 14) + r(K.woodd, 0, 242, 400, 58),
  room: () => r('#bfe6e2', 0, 0, 400, 300) + r('#f7ead2', 0, 226, 400, 74) + r(K.white, 0, 218, 400, 10) + at(80, 92, 1, O.window()) + r(K.yel, 292, 48, 62, 78, 3) + r(K.white, 300, 56, 46, 62, 1) + p(K.leaf, 'M300 118v-20l16-16 12 14 8-8 10 12v18z') + c(K.red, 334, 72, 6),
  metro: () => r('#cfe7ee', 0, 0, 400, 300) + r(K.blue, 0, 54, 400, 16) + r(K.white, 0, 76, 400, 5) + r(K.blue, 0, 96, 400, 100) + [16, 116, 216, 316].map(x => r(K.pale, x, 108, 72, 46, 7)).join('') + r(K.white, 0, 164, 400, 7) + r(K.navy, 0, 196, 400, 26) + r(K.yel, 0, 222, 400, 8) + r('#a9bac2', 0, 230, 400, 70),
  park: () => r(K.sky, 0, 0, 400, 300) + c(K.sun, 82, 72, 36) + p('#9fd8a6', 'M0 176q100-46 200-12t200-14v150H0z') + p(K.leaf, 'M0 220q120-34 230-6t170-10v96H0z') + [[336, 150, 40], [372, 172, 28], [28, 178, 26]].map(([x, y, q]) => r(K.woodd, x - 5, y, 10, 60) + c(K.leafd, x, y, q)).join(''),
  night: () => r('#123f52', 0, 0, 400, 300) + flakes(26, 150, '#fff0b8') + at(312, 74, 1, O.moon()) + p('#0d3040', 'M0 206q90-50 190-18t210-24v136H0z') + p(K.white, 'M0 236q110-34 210-10t190-12v86H0z') + at(82, 190, .9, O.house()),
  desk: () => r('#ffd7c7', 0, 0, 400, 300) + r(K.white, 40, 34, 120, 84, 5) + l(K.grey, 5, 'M58 58h70M58 76h84M58 94h48') + r(K.teal, 270, 118, 96, 9, 3) + r(K.red, 282, 76, 13, 42, 2) + r(K.yel, 297, 84, 12, 34, 2) + r(K.navy, 311, 72, 15, 46, 2) + r(K.leaf, 328, 82, 12, 36, 2) + r(K.wood, 0, 228, 400, 14) + r(K.woodd, 0, 242, 400, 58),
  flat: (o = {}) => SETS.big(o.c || TINT.teal, o.k || 0, o.n, o.cold),
};
export const TINT = { teal: ['#8edbe0', '#a9e6e9', '#5cc0c8'], sun: ['#ffd665', '#ffe08a', '#f6b92e'], red: ['#ff9376', '#ffa98f', '#ef6d4b'], leaf: ['#9ad8a4', '#b2e3b9', '#6cc07c'], pink: ['#f9b9c9', '#fccbd7', '#ee92aa'], navy: ['#1d4c66', '#265c79', '#123a50'], blue: ['#8fc4f2', '#aad3f7', '#5fa6e3'], sand: ['#f6dfb6', '#fbeacb', '#e9c582'] };
const TINTS = Object.keys(TINT); export const hash = s => { let h = 7; for (const x of s) h = (h * 31 + x.codePointAt(0)) >>> 0; return h; };
export const tintOf = s => TINTS[hash(s) % TINTS.length];

// One picture. spec = [backdrop, [object, x, y, size, options] ...]. foot: the picture ends in a bank of snow in the colour of the page.
// Shown as a photo when there is one: of the first thing in it, or, when it is about people, of two real-looking people in such a place (js/people.js).
export function picture(spec, o = {}) {
  const [bg, ...I] = spec, name = Array.isArray(bg) ? bg[0] : bg, d = drawing(spec, o); if (I.some(x => x[4])) return onSign(I, d, o.cls); if (!I.length) return d;
  const who = I.filter(x => TALL.test(x[0]) || x[0] === 'talk'), thing = I.find(x => !who.includes(x) && hasPhoto(x[0])), L = who.length && I.length > 1 ? (WHERE[name] || []).filter(hasLive) : [];
  if (L.length && (who.length > 1 || !thing)) return stillOf(L[hash(I.map(x => x[0]).join('')) % L.length], d);
  const one = thing || who.find(x => hasPhoto(x[0])); return one ? photoOf(one[0], d, false, o.cls) : d;
}
// A word, a letter or a number stands on a real thing: the words of the drawn things (I = [object, x, y, size, { t or n }] ...) on their photos. d = the drawing.
const INKS = { wsign: ['#fff'], wboard: ['#f4f4ec'], wcine: ['#17130f'], wbus: ['#ffb63d'], num: ['#fff'], cal: ['#1c262c'], tile1: ['#0d3f8a'], tile2: ['#a3160f', '#0d3f8a'], tile3: ['#a3160f', '#0d3f8a', '#12602a'] };
function onSign(I, d, cls = '', mini = false) {
  I = I.flatMap(x => (Array.isArray(x[4]) ? x[4].map(t => ['tile', 0, 0, 1, { t }]) : [x])); const W = I.filter(x => x[4]?.t != null || x[4]?.n != null).map(x => [x[0], String(x[4].t ?? x[4].n)]); if (!W.length) return d;
  let k = W[0][0], L = W.map(x => x[1]); const n = s => [...s].length;
  if (k === 'wsay') { const who = I.find(x => /^p\d$/.test(x[0]))?.[0]; if (!who || !hasPhoto(who)) return d; const key = keepDrawn(who + L[0] + mini, d);
    return `<svg class="art ${cls}" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><image data-sign="${esc(key)}" href="${photoSrc(who)}" x="-66" width="${66 + 400}" height="350" preserveAspectRatio="xMinYMin slice"/>${at(292, 118, 1.5, object('wsay', { t: L[0] }))}</svg>`; }
  if (k === 'wflags') { L = n(L[0]) < 4 ? [...L[0]] : L; k = 'tile'; }
  if (k === 'tile') k = L.length > 3 || L.some(x => n(x) > 3) ? 'wboard' : 'tile' + L.length;
  const S = signOf(k); if (!S || S.at.length !== L.length) return d;
  const key = keepDrawn(k + L.join(' ') + mini, d), x0 = Math.min(...S.at.map(a => a[0] - a[2] / 2)) * 400, x1 = Math.max(...S.at.map(a => a[0] + a[2] / 2)) * 400, y = S.at[0][1] * 300, side = Math.min(300, Math.max(150, (x1 - x0) * (k === 'cal' ? 1.5 : 1.2))), box = mini ? `${(x0 + x1 - side) / 2} ${Math.max(0, Math.min(300 - side, y - side / 2))} ${side} ${side}` : '0 0 400 300';
  return `<svg class="art ${mini ? 'mini ' : ''}${cls}" viewBox="${box}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><image data-sign="${esc(key)}" href="${S.src}" width="400" height="300" preserveAspectRatio="none"/>${S.at.map(([x, y, w, h], i) => { const f = Math.min(h * 300 * .92, w * (k === 'cal' ? 350 : 400) / (Math.max(1, n(L[i])) * .6)); return T(INKS[k][i], +(x * 400).toFixed(1), +(y * 300 + f * .35).toFixed(1), +f.toFixed(1), esc(L[i]), 700, 'lang="fr"'); }).join('')}</svg>`;
}
const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const WHERE = { cafe: ['s06', 'r08', 'r27'], street: ['s02', 's08', 'r25'], park: ['r25', 'r23'], room: ['s10', 'r01', 'r14'], desk: ['s03', 's01'], hills: ['s16', 'r05'], metro: ['s09'], flat: ['s02', 'r05'] };
function drawing([bg, ...items], { foot = false, cls = '' } = {}) {
  const [name, opt] = Array.isArray(bg) ? bg : [bg], hangs = items.some(x => !TALL.test(x[0]) && x[2] + 45 * (x[3] || 1) < 197); const pop = items.map(([n, x, y, s = 1, o]) => (name === 'flat' && !TALL.test(n) ? SETS.shade(x, y, s, hangs) : '') + at(x, y, s, `<g class="pop">${object(n, o)}</g>`)).join('');
  const low = name !== 'flat' && items.some(x => TALL.test(x[0])), up = foot && name === 'flat' ? 18 : 0;      // over a bank of snow, things stand a little higher
  return `<svg class="art ${cls}${name === 'flat' ? ' airy' : ''}" viewBox="0 ${up} 400 300" preserveAspectRatio="xMidY${low ? 'Max' : 'Mid'} slice" aria-hidden="true">${B[name]({ c: TINT[opt], k: hash(opt + items.map(x => x[0] + (x[4]?.t || '')).join('')), n: items[0]?.[0], cold: /teal|blue|navy/.test(opt) })}${pop}</svg>${foot ? bank : ''}`;
}
const TALL = /^(p\d|me|sad|bored|two|men|women|group|family|olds|cook|nurse|teacher|driver|worker|seller|student|studentm|doctor|tired|phoner|eater|ill|headache|dunno|toobig|bigs|boss|bald|thief|throat)$/;      // people are taller than things
// A face for the listening pictures. The open mouth is drawn on top and only shows while this person speaks.
export const talker = n => soloHtml(n, drawnTalker(n));
const drawnTalker = n => `<svg class="art mini" viewBox="0 0 100 100" aria-hidden="true">${at(50, 63, .64, object(n) + `<g class="mouth">${p('#7d2418', 'M-8-22h16q-1 11-8 11t-8-11z') + p(K.white, 'M-6-22h12v3H-6z')}</g>`)}</svg>`;
// Somebody who asks (js/host.js, asks): the person alone, big, with the mouth that opens while a voice is heard; and the place behind, without anybody in it.
export const asker = (n, mood = '') => soloHtml(n, drawnAsker(n, mood), { mood, cls: 'pp pop' });
const drawnAsker = (n, mood) => `<svg class="pp" viewBox="-62 -88 124 148" aria-hidden="true"><g class="pop">${object(n, mood ? { [mood]: 1 } : {})}${mood ? '' : `<g class="mouth">${p('#7d2418', 'M-8-22h16q-1 11-8 11t-8-11z') + p(K.white, 'M-6-22h12v3H-6z')}</g>`}</g></svg>`;
// A real room behind a person who talks (js/host.js, js/onair.js), or nothing.
export const roomFor = key => roomOf(hash('room' + key), '').replace('class="art ', 'class="art room ');
export const place = (tint, key) => roomOf(hash('room' + key), drawnPlace(tint, key));
const drawnPlace = (tint, key) => `<svg class="art" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${SETS.big(TINT[tint], hash(tint + key), 'p2')}</svg>`;
// A thing alone that stands on whatever is under it (the radio in the listening picture).
export const standing = n => cutOf(n, `<svg class="art mini" viewBox="0 0 100 100" aria-hidden="true">${at(50, 62, .84, object(n))}</svg>`);
// A small square picture for lists and circles: one object on one colour.
// A small picture: the real photo when there is one. With letters or a number on it (o) it is drawn.
export const thumb = (n, tint = 'teal', o) => (o?.t || o?.n || Array.isArray(o) ? onSign([[n, 0, 0, 1, o]], inkThumb(n, tint, o), '', true) : photoOf(n, inkThumb(n, tint, o), true));
const inkThumb = (n, tint = 'teal', o) => `<svg class="art mini" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${SETS.small(TINT[tint], hash(n + tint + (o?.t || '')), TALL.test(n))}${TALL.test(n) ? at(50, 63, .64, object(n, o)) : '<ellipse cx="50" cy="86" rx="29" ry="4" fill-opacity=".15"/>' + at(50, 50, .76, object(n, o))}</svg>`;

// The same with a real photo, for words and lessons. The buttons of the pages keep the drawings.
const small = (n, tint, o) => { const d = thumb(n, tint, o); return o ? d : photoOf(n, d, true); };

// ---------- Which picture belongs to what ----------
// Lessons: [object and colour for the small picture, the big picture]
const LES = {
  n01: ['ear', 'sun', ['hills', ['p1', 130, 218, 1.25], ['ear', 272, 170, 1.15]]], z02: ['aa', 'teal', [['flat', 'teal'], ['tile', 100, 150, 1, { t: 'A' }], ['tile', 200, 128, 1.05, { t: 'B', f: K.yel, i: K.ink }], ['tile', 300, 158, 1, { t: 'C', f: K.red, i: '#fff' }]], 'AB'], z03: ['aa', 'sun', [['flat', 'sun'], ['tile', 100, 158, 1, { t: 'J', f: K.teal, i: '#fff' }], ['tile', 200, 128, 1.05, { t: 'K' }], ['tile', 300, 150, 1, { t: 'L', f: K.red, i: '#fff' }]], 'JK'], z04: ['aa', 'pink', [['flat', 'pink'], ['tile', 100, 138, 1, { t: 'X' }], ['tile', 200, 160, 1.05, { t: 'Y', f: K.yel, i: K.ink }], ['tile', 300, 130, 1, { t: 'Z', f: K.teal, i: '#fff' }]], 'XY'],
  z01: ['wave', 'sun', ['hills', ['p1', 122, 220, 1.3], ['p2', 282, 224, 1.3], ['bubble', 200, 108, .68]]], z05: ['tile', 'red', [['flat', 'red'], ['tile', 104, 150, 1, { t: 'é' }], ['tile', 200, 126, 1.05, { t: 'è', f: K.yel, i: K.ink }], ['tile', 296, 156, 1, { t: 'ç', f: K.teal, i: '#fff' }]], { t: 'é' }], z06: ['lips', 'blue', [['flat', 'blue'], ['tile', 96, 140, 1, { t: 'ou' }], ['lips', 200, 170, 1.2], ['tile', 304, 140, 1, { t: 'oi', f: K.yel, i: K.ink }]]], z07: ['bread', 'leaf', ['cafe', ['bread', 130, 196, 1.3], ['p8', 288, 218, 1.2]]], z08: ['tower', 'sand', ['park', ['tower', 200, 150, 2.4], ['p3', 92, 232, 1]]],
  z41: ['tile', 'pink', [['flat', 'pink'], ['tile', 104, 150, 1, { t: 'ê' }], ['tile', 200, 126, 1.05, { t: 'œ', f: K.yel, i: K.ink }], ['tile', 296, 156, 1, { t: 'ï', f: K.teal, i: '#fff' }]], { t: 'ê' }], z42: ['tile', 'sun', [['flat', 'sun'], ['tile', 104, 150, 1, { t: 'eil' }], ['tile', 200, 126, 1.05, { t: 'ien', f: K.teal, i: '#fff' }], ['tile', 296, 156, 1, { t: 'oin', f: K.red, i: '#fff' }]], { t: 'oin' }], z43: ['tile', 'teal', [['flat', 'teal'], ['tile', 104, 150, 1, { t: 'c' }], ['tile', 200, 126, 1.05, { t: 'g', f: K.yel, i: K.ink }], ['tile', 296, 156, 1, { t: 's', f: K.red, i: '#fff' }]], { t: 'c' }], z44: ['leaf', 'red', ['hills', ['leaf', 104, 170, 1.2], ['p6', 282, 224, 1.3]]], z45: ['num', 'sand', [['flat', 'sand'], ['num', 92, 156, .9, { n: 71 }], ['num', 200, 126, 1, { n: 81 }], ['num', 308, 160, .9, { n: 91 }]], { n: 71 }],
  z09: ['p2', 'teal', ['street', ['p2', 126, 226, 1.3], ['p6', 284, 228, 1.3]]], z10: ['heart', 'pink', ['cafe', ['p4', 120, 214, 1.25], ['heart', 230, 86, .8], ['p3', 300, 218, 1.2]]], z11: ['num', 'sun', [['flat', 'sun'], ['num', 92, 156, .9, { n: 1 }], ['num', 200, 126, 1, { n: 2 }], ['num', 308, 160, .9, { n: 3 }]], { n: 7 }], z12: ['num', 'blue', [['flat', 'blue'], ['num', 92, 130, .9, { n: 11 }], ['num', 200, 160, 1, { n: 15 }], ['num', 308, 132, .9, { n: 20 }]], { n: 15 }],
  z13: ['group', 'leaf', ['park', ['p1', 84, 226, 1.1], ['p2', 170, 236, 1.15], ['p7', 256, 230, 1.12], ['p8', 336, 238, 1.05]]], z14: ['me', 'red', ['room', ['p1', 200, 214, 1.6]]], z15: ['book', 'teal', ['room', ['table', 122, 196, 1.4], ['book', 290, 190, 1.1]]], z16: ['door', 'sand', ['street', ['car', 270, 226, 1.3], ['p5', 104, 230, 1.15]]],
  z17: ['gift', 'pink', ['room', ['p4', 128, 218, 1.3], ['gift', 278, 200, 1.2]]], z18: ['bubble', 'blue', ['desk', ['p7', 122, 214, 1.3], ['bubble', 214, 70, .7], ['p2', 292, 216, 1.25]]], z19: ['family', 'sun', ['park', ['p7', 118, 218, 1.2], ['p2', 214, 218, 1.2], ['boy', 168, 246, 1.05], ['girl', 292, 236, 1.05]]], z20: ['worker', 'teal', ['street', ['worker', 92, 230, 1.15], ['cook', 200, 230, 1.2], ['nurse', 308, 230, 1.15]]], z21: ['cal', 'red', [['flat', 'red'], ['cal', 92, 150, .95, { t: 'LUN' }], ['cal', 200, 130, 1.05, { t: 'MAR' }], ['cal', 308, 156, .95, { t: 'MER' }]], { t: 'LUN' }],
  z22: ['leaf', 'sand', ['hills', ['tree', 96, 180, 1.2], ['snowman', 212, 194, 1.2], ['leaf', 314, 178, .9]]], z23: ['num', 'leaf', [['flat', 'leaf'], ['num', 92, 156, .9, { n: 20 }], ['num', 200, 126, 1, { n: 40 }], ['num', 308, 160, .9, { n: 60 }]], { n: 40 }], z24: ['num', 'pink', [['flat', 'pink'], ['num', 92, 130, .9, { n: 80 }], ['num', 200, 162, 1, { n: 100 }], ['num', 308, 134, .95, { n: 1000 }]], { n: 100 }], z25: ['clock', 'sun', ['room', ['clock', 200, 116, 1.6, { h: 8, m: 0 }], ['p3', 310, 236, 1.05]]],
  z26: ['apple', 'leaf', ['cafe', ['bread', 84, 198, 1], ['cheese', 176, 196, .9], ['apple', 262, 192, .9], ['milk', 338, 184, .95]]], z27: ['mug', 'sun', ['cafe', ['p8', 112, 214, 1.25], ['mug', 226, 192, 1], ['bill', 316, 182, .8]]], z28: ['palette', 'sand', [['flat', 'sand'], ['blob', 74, 130, .8, { f: K.red }], ['blob', 158, 170, .8, { f: K.yel }], ['blob', 242, 126, .8, { f: K.leaf }], ['blob', 326, 168, .8, { f: K.blue }]], { f: K.red }], z29: ['shop', 'blue', ['street', ['bank', 90, 196, 1.15], ['pharm', 208, 190, 1.15], ['school', 322, 198, 1.1]]], z30: ['map', 'teal', ['street', ['p1', 118, 228, 1.2], ['left', 232, 168, .64], ['right', 320, 168, .64], ['up', 276, 108, .64]]],
  z31: ['eater', 'red', ['cafe', ['eater', 122, 204, 1.2], ['p6', 288, 214, 1.2]]], z32: ['no', 'pink', ['street', ['p3', 128, 226, 1.3], ['no', 274, 146, 1]]], z33: ['ask', 'sun', [['flat', 'sun'], ['p4', 128, 218, 1.4], ['ask', 280, 120, 1.2]]], z34: ['bus', 'teal', ['street', ['bus', 210, 200, 1.9]]], z35: ['key', 'leaf', ['room', ['sofa', 206, 196, 1.6], ['cat', 316, 232, .6]]], z36: ['coldc', 'blue', ['hills', ['snowman', 118, 200, 1.3], ['p8', 270, 230, 1.15]]], z37: ['steth', 'teal', ['room', ['ill', 126, 218, 1.25], ['doctor', 286, 216, 1.3]]], z38: ['tuque', 'red', ['hills', ['coat', 98, 178, 1.1], ['tuque', 206, 160, 1], ['boots', 310, 190, 1]]], z39: ['leaf', 'sand', ['street', ['car', 122, 222, 1.3], ['p7', 292, 226, 1.25]]], z40: ['talk', 'leaf', ['cafe', ['p1', 110, 214, 1.25], ['talk', 206, 84, .9], ['p8', 298, 214, 1.25]]],
  m01: ['clock', 'teal', ['street', ['shop', 200, 178, 1.7]]], m02: ['train', 'blue', ['metro', ['p2', 118, 236, 1.2], ['p6', 290, 238, 1.2]]], m03: ['men', 'sun', ['park', ['men', 200, 200, 2]]], m04: ['veg', 'leaf', ['street', ['veg', 116, 200, 1.2], ['seller', 280, 226, 1.3]]], m05: ['soup', 'red', ['cafe', ['soup', 206, 184, 1.2], ['p3', 98, 214, 1.2], ['p4', 318, 214, 1.2]]], m06: ['parcel', 'sand', ['desk', ['parcel', 120, 182, 1.1], ['p5', 290, 214, 1.25]]], m07: ['key', 'teal', ['room', ['key', 200, 150, 1.6], ['p7', 86, 226, 1.1]]], m08: ['bath', 'blue', ['room', ['bath', 206, 194, 1.6]]], m09: ['pot', 'red', ['cafe', ['pot', 214, 178, 1.2], ['cook', 100, 210, 1.2]]], m10: ['school', 'sun', ['park', ['school', 216, 170, 1.8], ['boy', 76, 238, 1]]], m11: ['party', 'pink', ['room', ['family', 170, 204, 1.7], ['party', 322, 178, .9]]], m12: ['snowman', 'blue', ['hills', ['snowman', 160, 190, 1.5], ['girl', 286, 232, 1.2]]],
  m13: ['pharm', 'leaf', ['street', ['pharm', 200, 176, 1.7]]], m14: ['doctor', 'teal', ['room', ['doctor', 200, 208, 1.6]]], m15: ['bank', 'sand', ['street', ['bank', 200, 178, 1.8]]], m16: ['list', 'blue', ['desk', ['list', 126, 170, 1.2], ['pen', 280, 180, 1.1]]], m17: ['look', 'sun', ['desk', ['p4', 124, 214, 1.25], ['look', 276, 160, 1.1]]], m18: ['talk', 'red', ['desk', ['p3', 112, 214, 1.25], ['p2', 294, 214, 1.25]]], m19: ['worker', 'teal', ['street', ['worker', 200, 214, 1.6]]], m20: ['mail', 'pink', ['desk', ['mail', 126, 176, 1.1], ['phoner', 284, 214, 1.25]]], m21: ['book', 'leaf', ['park', ['book', 200, 200, 1.6]]], m22: ['news', 'sand', ['cafe', ['news', 206, 176, 1.2], ['p6', 92, 214, 1.2]]], m23: ['phone', 'blue', ['room', ['phone', 280, 166, 1.3], ['p1', 128, 218, 1.3]]], m24: ['leafs', 'leaf', ['park', ['tree', 208, 164, 1.6], ['bike', 98, 222, 1]]], m25: ['bubble', 'red', [['flat', 'red'], ['p8', 122, 218, 1.4], ['bubble', 276, 124, 1.2]]],
};
// the colour behind the small picture of a scene (s..) and a talk (r..): next to each other they differ, and the picture stands out
const GROUND = { r01: 'blue', r02: 'sun', r03: 'teal', r04: 'pink', r05: 'pink', r06: 'teal', r07: 'leaf', r08: 'blue', r09: 'red', r10: 'pink', r11: 'blue', r12: 'sun', r13: 'pink', r14: 'leaf', r15: 'sun', r16: 'teal', r17: 'blue', r18: 'leaf', r19: 'red', r20: 'sun', r21: 'blue', r22: 'teal', r23: 'leaf', r24: 'sun', r25: 'pink', r26: 'teal', r27: 'leaf', r28: 'blue', r29: 'sun', s01: 'sun', s02: 'pink', s03: 'leaf', s04: 'blue', s05: 'teal', s06: 'leaf', s07: 'red', s08: 'sun', s09: 'blue', s10: 'pink', s11: 'red', s12: 'teal', s13: 'leaf', s14: 'pink', s15: 'sun', s16: 'blue' };
const SCENE = { s01: 'houses', s02: 'dunno', s03: 'handshake', s04: 'boy', s05: 'phoner', s06: 'mug', s07: 'bread', s08: 'map', s09: 'bus', s10: 'key', s11: 'cook', s12: 'coldc', s13: 'pills', s14: 'nurse', s15: 'coat', s16: 'hockey' };
const TALK = { r01: 'key', r02: 'shoes', r03: 'book', r04: 'bike', r05: 'mountain', r06: 'worker', r07: 'kids', r08: 'party', r09: 'phone', r10: 'bag', r11: 'plane', r12: 'guitar', r13: 'city', r14: 'bed', r15: 'pot', r16: 'kids', r17: 'books', r18: 'car', r19: 'teeth', r20: 'train', r21: 'cat', r22: 'party', r23: 'school', r24: 'swim', r25: 'dog', r26: 'phone', r27: 'yoga', r28: 'whale', r29: 'bubble' }, STORY = { s01: 'book', s02: 'door', s03: 'bread', s04: 'mail', s05: 'hospital', s06: 'handshake', s07: 'mountain', s08: 'veg', s09: 'news', s10: 'train', s11: 'gift', s12: 'books' };
// Listening step by step, Ask out loud, Words by theme: what each one is about.
const HEAR = 'eggs family worker cal timer teacup bill signs cal2 train sun tree cal1 shop station door phoner clock tag key bag2 mail party train gift road desk house list heart radio phone city snowman chart mask talk exam'.split(' '), ASKS = 'help p6 map wave desk clock shop pin school door steth exam'.split(' ');
const THEME = { travel: 'train', family: 'family', work: 'worker', housing: 'key', health: 'steth', food: 'veg', sport: 'bike', technology: 'phone', environment: 'greentree', school: 'school', 'city-country': 'city', shopping: 'bags', holidays: 'party', canada: 'leaf', culture: 'mask' };
const BUILD = 'bulb beside bag house yes watch crepes toobig pin heart dunno cal road bike sun headache coat broom bubble'.split(' '), TEXT = 'wave bubble briefcase mug cal ill mail'.split(' ');
const PAIR = { first: 'a', e: 'é', u: 'u', eu: 'eu', anon: 'an', anin: 'in', onin: 'on', end: '...t', rl: 'r' };
// Grammar: the small word the lesson is about on a tile, or (with @) a thing.
const GRAM = {}; `g01 un g02 une g03 le g04 des g13 ils g05 je g06 nous g07 j'ai g08 vous g09 @party g63 mon g64 ton g65 moi g14 pas g15 n' g16 @no g10 -er g11 -ez g12 @house g17 @ask g18 où g19 @clock g20 @dunno g25 à g29 de g30 d'
  g66 @bubble g67 @map g21 -e g22 -s g23 @heart g24 @swipe g26 au g27 @school g28 en g31 @bread g32 @veg g41 @key g40 @mug g49 @handshake g68 @list g38 @road g39 @no g54 @cal g69 ce g70 on g71 @cook g48 @bath g72 @inb
  g33 ai g34 -i g35 @again g36 @train g58 -ée g37 @no g47 @timer g50 @olds g73 @snowman g74 @film g75 @clock g42 la g76 me g77 lui g43 y g44 en g79 @women g78 @gift g45 @toobig g80 @medal g46 @mountain g51 et g52 @bubble
  g53 qui g81 dont g56 pour g57 @list g59 @dunno g82 -ment g55 si g83 -ai g84 -ra g85 -ais g86 si g87 que g88 @heart g89 @yes g60 @news g90 @hand g91 -ant g92 @hand g93 @rain g61 @mail g62 @exam g94 -tu g95 @lips g96 @group g97 un g98 -tion g99 @lips g100 y g101 qui g102 quel g103 @bill g104 -ive g105 -er g106 -ir g107 @bed g108 @phone g109 @bulb g110 @no g111 la g112 @bag g113 @bath g114 @no g115 à g116 de g117 @handshake g118 se g119 @car`.split(/\s+/).forEach((x, i, A) => { if (i % 2) GRAM[A[i - 1]] = x; });
const INK = { teal: K.teal, sun: '#8a5a00', red: '#c23f25', leaf: '#1d6b3f', pink: '#a83562', navy: K.teal, blue: '#0f5f95', sand: '#8a5a00' };
const tileOn = (t, tint) => ['tile', tint, { t, i: INK[tint] }];
// Pages, for the search and for lists: the same picture as in the Library.
export const PAGE = { '#/cando': ['medal', 'sun'], '#/mytexts': ['mail', 'teal'], '#/writeback': ['again', 'leaf'], '#/verbs': ['blocks', 'sun'], '#/typing': ['keys', 'teal'], '#/today': ['road', 'leaf'], '#/tests': ['exam', 'sand'], '#/feed': ['swipe', 'red'], '#/practice': ['books', 'teal'], '#/dictionary': ['books', 'red'], '#/zero': ['road', 'leaf'], '#/middle': ['city', 'blue'], '#/talk': ['talk', 'pink'], '#/about': ['wave', 'teal'], '#/recordings': ['radio', 'blue'], '#/firstear': ['ear', 'pink'], '#/examfr': ['exam', 'sun'], '#/almost': ['key', 'sun'], '#/repair': ['trap', 'red'], '#/join': ['blocks', 'blue'], '#/opinion': ['bulb', 'blue'], '#/opinion/help': ['help', 'red'], '#/about/interview': ['talk', 'teal'], '#/story': ['book', 'red'], '#/charts': ['aa', 'blue'], '#/charts/alphabet': ['aa', 'blue'], '#/charts/vowels': ['lips', 'sun'], '#/charts/grammar': ['blocks', 'pink'], '#/charts/spelling': ['tile', 'red', { t: 'é' }], '#/charts/numbers': ['num', 'sun', { n: 7 }], '#/charts/days': ['cal', 'red', { t: 'LUN' }], '#/charts/articles': ['book', 'teal'], '#/charts/pronouns': ['group', 'leaf'], '#/charts/mine': ['key', 'sand'], '#/charts/questions': ['ask', 'sun'], '#/charts/small': ['map', 'teal'], '#/charts/describing': ['palette', 'sand', { f: '#d4483b' }], '#/charts/verbs': ['talk', 'leaf'], '#/tricky': ['lips', 'pink'], '#/words': ['cards', 'sun'], '#/wordlist': ['list', 'pink'], '#/missed': ['again', 'teal'], '#/answer': ['head', 'pink'], '#/pairs': ['ear', 'sun'], '#/scene': ['mask', 'teal'], '#/ear': ['bus', 'red'], '#/dictation': ['pen', 'sand'], '#/build': ['puzzle', 'red'], '#/firsttext': ['pen', 'pink'], '#/repeat': ['again', 'sun'], '#/challenge': ['stopw', 'sun'], '#/grammar': ['blocks', 'leaf'], '#/drills': ['num', 'blue', { n: '1 2' }], '#/listening': ['head', 'sun'], '#/ladder': ['up', 'leaf'], '#/reads': ['target', 'leaf'], '#/long': ['look', 'teal'], '#/reading': ['news', 'sand'], '#/questions': ['ask', 'teal'], '#/theme': ['cards', 'leaf'], '#/speaking': ['bubble', 'sun'], '#/writing': ['pen', 'blue'], '#/write': ['list', 'pink'], '#/quicktest': ['stopw', 'sun'], '#/mock': ['exam', 'red'], '#/timed': ['clock', 'pink'], '#/ask': ['ask', 'sun'], '#/exam': ['bulb', 'sand'], '#/placement': ['pin', 'blue'], '#/mistakes': ['look', 'pink'], '#/record': ['mic', 'red'], '#/real': ['radio', 'sand'], '#/progress': ['medal', 'sun'], '#/settings': ['key', 'sand'], '#/road': ['road', 'leaf'], '#/learners': ['medal', 'sun'] };
// The picture over a list page. ui.js puts it there by itself when a page starts with <section class="lead">.
const COVER = {
  '#/typing': [['flat', 'teal'], ['laptop', 134, 146, 1.5], ['keys', 276, 160, 1.2]],
  '#/cando': [['flat', 'sun'], ['medal', 138, 148, 1.3], ['list', 270, 150, 1.1]],
  '#/mytexts': [['flat', 'teal'], ['mail', 138, 148, 1.3], ['pen', 270, 150, 1.15]],
  '#/writeback': [['flat', 'leaf'], ['again', 138, 148, 1.3], ['pen', 270, 150, 1.15]],
  '#/join': [['flat', 'blue'], ['blocks', 138, 148, 1.35], ['pen', 270, 150, 1.15]],
  '#/repair': [['flat', 'red'], ['look', 138, 148, 1.35], ['pen', 270, 150, 1.15]],
  '#/verbs': [['flat', 'sun'], ['blocks', 136, 148, 1.3], ['talk', 270, 148, 1.05]],
  '#/mock': ['desk', ['exam', 140, 146, 1.42], ['stopw', 268, 154, 1.1]], '#/timed': ['desk', ['timer', 138, 148, 1.3], ['pen', 268, 150, 1.15]], '#/quicktest': ['desk', ['stopw', 200, 144, 1.4], ['pen', 312, 168, .8]],
  '#/write': ['desk', ['list', 142, 146, 1.3], ['pen', 270, 150, 1.15]], '#/long': ['desk', ['news', 148, 148, 1.4], ['mug', 276, 162, .9]], '#/firsttext': ['desk', ['pen', 144, 148, 1.3], ['mail', 272, 152, 1.1]], '#/build': [['flat', 'red'], ['puzzle', 138, 144, 1.3], ['blocks', 270, 150, 1.1]],
  '#/charts': [['flat', 'blue'], ['aa', 136, 146, 1.3], ['lips', 274, 150, 1.05]], '#/pairs': [['flat', 'sun'], ['ear', 138, 146, 1.25], ['lips', 270, 150, 1.05]], '#/theme': [['flat', 'pink'], ['cards', 138, 146, 1.3], ['bubble', 272, 146, 1.1]],
  '#/ear': [['flat', 'teal'], ['head', 138, 146, 1.3], ['mug', 270, 152, 1]], '#/ask': ['street', ['p4', 116, 236, 1.05], ['ask', 200, 178, .66], ['p7', 292, 238, 1]], '#/scene': ['cafe', ['p1', 116, 236, 1.05], ['talk', 204, 176, .66], ['p5', 292, 238, 1]],
  '#/talk': ['room', ['p8', 116, 236, 1.05], ['talk', 204, 176, .66], ['p3', 292, 238, 1]], '#/road': ['park', ['road', 200, 156, 1.3]], '#/learners': [['flat', 'sun'], ['medal', 138, 148, 1.3], ['bubble', 270, 146, 1.1]],
  '#/recordings': ['room', ['radio', 138, 178, 1.15], ['p3', 288, 236, 1.05]], '#/opinion': ['cafe', ['p4', 116, 236, 1.05], ['bulb', 204, 172, .66], ['p5', 292, 238, 1]], '#/about': ['cafe', ['p2', 116, 236, 1.05], ['talk', 204, 176, .66], ['p6', 292, 238, 1]], '#/mistakes': ['desk', ['list', 136, 146, 1.3], ['look', 272, 152, 1.15]], '#/placement': ['hills', ['p1', 122, 234, 1.05], ['pin', 258, 196, .92]], '#/drills': [['flat', 'blue'], ['num', 136, 148, 1.15, { n: '1 2' }], ['blocks', 270, 150, 1.1]],
  '#/shadow': [['flat', 'leaf'], ['radio', 138, 152, 1.25], ['bubble', 274, 146, 1.1]], '#/charts/grammar': [['flat', 'pink'], ['blocks', 138, 148, 1.3], ['head', 272, 150, 1.05]], '#/credits': [['flat', 'pink'], ['heart', 138, 148, 1.2], ['handshake', 272, 150, 1.05]],
  '#/sets': [['flat', 'leaf'], ['cards', 136, 146, 1.25], ['target', 270, 148, 1.1]], '#/real': ['room', ['tv', 142, 152, 1.25], ['radio', 286, 160, 1]], '#/wordlist': [['flat', 'sun'], ['cards', 136, 146, 1.25], ['list', 270, 150, 1.1]],
};
export const pageCover = h => (COVER[h] ? picture(COVER[h], { foot: true }) : '');
export const pageThumb = h => { const p = PAGE[h]; return p ? thumb(p[0], p[1], p[2]) : ''; };
const LONG = 'house books snowman train mail veg list driver houses school bike cal pharm clock apple map seller worker key bulb city heart book bubble tools steth bored greentree'.split(' ');
const WRITE = 'veg cal cat bag leaf hotel car talk house phone coat city'.split(' ');
const ABOUT = 'hello family worker soup clock book bike houses leaf film train mountain'.split(' ');
const OPIN = 'cat clock phone book car key student hand cal bubble coins teacher talk group worker road mail kids gamepad tv suitcase meat olds diploma swap family laptop timer bear baby'.split(' ');
const READS = 'shop coins tag phoner signs mail calc mask turn trap puzzle key bulb pen stopw'.split(' ');
const RECS = 'teeth parcel snowman party mug table bed veg desk coins houses car bread plug school music tree studentm dove books key bear bus apple steth cal tools bags building suitcase lips greentree'.split(' ');
const EXFR = 'laptop dunno pen talk'.split(' '), ALMOST = 'station plug school mail cake teacher armchair worker teeth books'.split(' ');
const JOIN = 'house ill bus teacher book city snowman diploma rain teeth cook station tuque houses mountain sun film worker radio bike'.split(' '), SAME = 'bubble mirror train tree recycle signs bench group mic tag'.split(' ');
const REPAIR = 'cake bowl laptop bulb busstop group week cal heart mask music tag car handshake briefcase planet school two film clock signs boots women kids bag ear door bike coins bank'.split(' ');
const FIRST = 'mug tuque bus steth bed laptop shirt cake bank suitcase baby trap'.split(' ');
const nth = (L, id) => { const n = L[(+String(id || '').slice(1) || 0) - 1]; return n && !/^p\d$/.test(n) ? n.replace(/\d$/, '') : n || ''; };
const about = s => (s.kind === 'listen' ? nth(HEAR, s.id) : s.kind === 'ask' ? nth(ASKS, s.id) : s.kind === 'theme' ? THEME[s.id] : s.kind === 'long' ? LONG[+String(s.id).slice(2) - 1] || 'news' : s.kind === 'write' ? WRITE[+String(s.id).slice(2) - 1] || 'pen' : s.kind === 'recording' ? RECS[+String(s.id).slice(2) - 1] || 'radio' : s.kind === 'examfr' ? EXFR[+String(s.id).slice(2) - 1] || 'exam' : s.kind === 'almost' ? ALMOST[+String(s.id).slice(2) - 1] || 'key' : s.kind === 'join' ? (String(s.id)[0] === 's' ? SAME : JOIN)[+String(s.id).slice(2) - 1] || 'blocks' : s.kind === 'repair' ? REPAIR[+String(s.id).slice(2) - 1] || 'puzzle' : s.kind === 'firstear' ? FIRST[+String(s.id).slice(2) - 1] || 'ear' : s.kind === 'reads' ? READS[+String(s.id).slice(2) - 1] || 'news' : s.kind === 'opinion' ? OPIN[+String(s.id).slice(2) - 1] || 'bulb' : s.kind === 'about' ? ABOUT[+String(s.id).slice(2) - 1] || 'talk' : s.kind === 'build' ? nth(BUILD, s.id) : s.kind === 'text' ? nth(TEXT, s.id) : (GRAM[s.id] || '')[0] === '@' ? GRAM[s.id].slice(1) : '');
// The person you talk to in a two-way talk. The face fits the recorded voice (data/v2/talks.json, who).
const TALKER = { r01: 'p8', r02: 'p7', r03: 'p5', r04: 'p1', r05: 'p2', r06: 'p6', r07: 'p8', r08: 'p3', r09: 'p4', r10: 'p7', r11: 'p2', r12: 'p1', r13: 'p5', r14: 'p3', r15: 'p4', r16: 'p2', r17: 'p5', r18: 'p6', r19: 'p8', r20: 'p7', r21: 'p4', r22: 'p6', r23: 'p2', r24: 'p1', r25: 'p8', r26: 'p7', r27: 'p5', r28: 'p3', r29: 'p2' }, PLACE = { r01: 'room', r02: 'street', r03: 'desk', r04: 'park', r05: 'hills', r06: 'desk', r07: 'park', r08: 'cafe', r09: 'street', r10: 'cafe', r11: 'desk', r12: 'park', r13: 'room', r14: 'room', r15: 'cafe', r16: 'room', r17: 'desk', r18: 'street', r19: 'desk', r20: 'cafe', r21: 'room', r22: 'street', r23: 'cafe', r24: 'park', r25: 'room', r26: 'desk', r27: 'desk', r28: 'hills', r29: 'cafe' };
// Every topic for writing has its picture (data/writing.json, data/v2/writing-examples.json).
const TOPIC = { 't1-1': 'ill', 't1-2': 'party', 't1-3': 'teacher', 't1-4': 'map', 't1-5': 'house', 't1-6': 'gift', 't1-7': 'bus', 't1-8': 'cal', 't1-9': 'bags', 't1-10': 'cat', 't2-1': 'city', 't2-2': 'music', 't2-3': 'mountain', 't2-4': 'phoner', 't2-5': 'book', 't2-6': 'handshake', 't2-7': 'rain', 't2-8': 'hand', 't2-9': 'tuque', 't2-10': 'recycle', 't3-1': 'phone', 't3-2': 'houses', 't3-3': 'key', 't3-4': 'plane', 't3-5': 'desk', 't3-6': 'kids', 't3-7': 'train', 't3-8': 'shop', 't3-9': 'worker', 't3-10': 'tv',
  't1-11': 'bed', 't1-12': 'parcel', 't1-13': 'houses', 't1-14': 'swim', 't1-15': 'cake', 't1-16': 'cabin', 't1-17': 'books', 't1-18': 'station', 't1-19': 'snowman', 't1-20': 'bike', 't2-11': 'circus', 't2-12': 'cow', 't2-13': 'cook', 't2-14': 'student', 't2-15': 'crosswalk', 't2-16': 'family', 't2-17': 'sofa', 't2-18': 'bread', 't2-19': 'kite', 't2-20': 'pocket', 't3-11': 'shirt', 't3-12': 'moon', 't3-13': 'giraffe', 't3-14': 'eyes', 't3-15': 'palette', 't3-16': 'pen', 't3-17': 'soup', 't3-18': 'car', 't3-19': 'interview', 't3-20': 'backpack',
  't1-21': 'rackets', 't1-22': 'picnic', 't1-23': 'building', 't1-24': 'group', 't1-25': 'flower', 't1-26': 'hotel', 't2-21': 'plaster', 't2-22': 'plane', 't2-23': 'gloves', 't2-24': 'teacup', 't2-25': 'tv', 't2-26': 'books', 't3-21': 'doctor', 't3-22': 'diploma', 't3-23': 'laptop', 't3-24': 'lock', 't3-25': 'bottle', 't3-26': 'armchair', 't3-27': 'news', 't3-28': 'sofa', 't3-29': 'planet', 't3-30': 'bulb' };
export const topicThumb = id => small(TOPIC[id] || 'pen', tintOf('w' + id));
export const topicPicture = id => { const n = TOPIC[id] || 'pen'; return picture([['flat', tintOf('w' + id)], TALL.test(n) ? [n, 200, 206, 1.7] : [n, 200, 148, 1.58]], { foot: true }); };
export const talkFace = id => TALKER[id] || 'p2';
const word1 = s => (s.kind === 'pairs' ? PAIR[s.id] || '' : s.kind === 'grammar' && GRAM[s.id]?.[0] !== '@' ? GRAM[s.id] || '' : '');
const KIND = { change: ['again', 'teal'], about: ['wave', 'teal'], opinion: ['bulb', 'blue'], recording: ['radio', 'blue'], firstear: ['ear', 'pink'], examfr: ['exam', 'sun'], almost: ['key', 'sun'], repair: ['trap', 'red'], join: ['blocks', 'blue'], listen: ['up', 'leaf'], mix: ['puzzle', 'red'], reads: ['target', 'leaf'], ask: ['ask', 'sun'], theme: ['cards', 'leaf'], words: ['cards', 'sun'], build: ['puzzle', 'red'], scene: ['mask', 'teal'], text: ['pen', 'pink'], pairs: ['ear', 'sun'], chart: ['aa', 'blue'], tricky: ['lips', 'pink'], grammar: ['blocks', 'leaf'], verb: ['blocks', 'sun'], middle: ['city', 'teal'], story: ['book', 'red'], listening: ['head', 'sun'], reading: ['news', 'sand'], speaking: ['mic', 'pink'], writing: ['pen', 'blue'], mock: ['exam', 'teal'], prac: ['ear', 'leaf'], ear: ['head', 'teal'], shadowing: ['radio', 'sand'], repeat: ['mic', 'pink'], placement: ['pin', 'red'], feed: ['swipe', 'red'] };
// stop = a stop of the path ({ kind, id }) or a thing from the daily plan ({ kind }).
export const stopThumb = s => (LIVE.has(s.kind) ? thumbOf(s.id, drawnThumb(s)) : drawnThumb(s));
const LIVE = new Set(['scene', 'talk']);      // these have a real-looking picture (js/people.js); the drawing is shown when it can't be loaded
function drawnThumb(s) {
  const L = LES[s.id]; if (L && (s.kind === 'lesson' || s.kind === 'middle')) return small(L[0], L[1], L[3]);
  if (s.kind === 'scene' && SCENE[s.id]) return small(SCENE[s.id], GROUND[s.id] || 'teal'); if (s.kind === 'story' && STORY[s.id]) return small(STORY[s.id], ['red', 'blue', 'sun', 'teal', 'pink', 'leaf'][(+s.id.slice(1) - 1) % 6]); if (s.kind === 'talk') return small(TALK[s.id] || 'talk', GROUND[s.id] || 'pink');
  const x = about(s), t = tintOf(s.kind + s.id), w = word1(s); if (x) return small(x, t); if (w) return small(...tileOn(w, t));
  const k = KIND[s.kind] || ['book', 'teal']; return small(k[0], k[1]);
}
const BACK = { about: 'cafe', opinion: 'cafe', listen: ['flat', 'leaf'], ask: ['flat', 'sun'], theme: ['flat', 'pink'], scene: 'cafe', story: 'park', build: ['flat', 'red'], text: 'desk', pairs: ['flat', 'sun'], chart: ['flat', 'blue'], tricky: ['flat', 'pink'], grammar: ['flat', 'leaf'], words: ['flat', 'sun'], mock: 'desk', listening: 'metro', reading: 'desk', speaking: 'cafe', writing: 'desk' };
export function stopSpec(s) {
  const L = LES[s.id]; if (L && (s.kind === 'lesson' || s.kind === 'middle')) return L[2];
  if (s.kind === 'scene') return [SPOT[s.id] || 'cafe', ['p1', 112, 220, 1.25], [SCENE[s.id] || 'talk', 210, TALL.test(SCENE[s.id]) ? 212 : 164, .72], ['p5', 306, 222, 1.2]];
  if (s.kind === 'talk') { const x = s.id === 'r06' ? 'parcel' : TALK[s.id] || 'talk'; return [PLACE[s.id] || 'cafe', [talkFace(s.id), 124, 230, 1.25], TALL.test(x) ? [x, 284, 222, 1.3] : [x, 284, 180, 1.15]]; }
  if (s.kind === 'story') return ['park', [STORY[s.id] || 'book', 200, 150, 1.5]];
  const x = about(s); if (x && s.kind === 'ask') return [+s.id.slice(1) % 2 ? 'street' : 'cafe', ['p4', 112, 220, 1.25], [x, 210, TALL.test(x) ? 212 : 164, .72], ['p7', 306, 222, 1.2]];
  if (x && s.kind === 'about') return ['cafe', ['p2', 112, 220, 1.25], [x, 210, TALL.test(x) ? 212 : 164, .72], ['p6', 306, 222, 1.2]];
  const w = word1(s); if (w) { const t = tintOf(s.kind + s.id), [a, b] = wordPlace(w, +String(s.id).replace(/\D/g, '') || hash(w)); return b ? [['flat', t], [a, 118, 206, 1.5], [b, 270, 118, 1.4, { t: w }]] : [['flat', t], [a, 200, a === 'wflags' ? 128 : 150, a === 'wflags' ? 2.6 : a === 'tile' ? 1.45 : 1.62, { t: w, i: INK[t] }]]; }
  if (x) return [['flat', tintOf(s.kind + s.id)], TALL.test(x) ? [x, 200, 206, 1.7] : [x, 200, 148, 1.58]];
  const k = KIND[s.kind] || ['book']; return [BACK[s.kind] || ['flat', k[1]], [k[0], 200, 148, 1.6]];
}
const SPOT = { s01: 'street', s02: 'street', s03: 'desk', s04: 'park', s05: 'room', s08: 'street', s09: 'street', s10: 'room', s12: 'room', s13: 'room', s14: 'room', s15: 'room', s16: 'park', s07: 'room' };
export const stopPicture = (s, o) => ((s.kind === 'lesson' || s.kind === 'middle') && hasPhoto(LES[s.id]?.[0]) && !LES[s.id][2]?.some(x => x[4]?.n || x[4]?.t) ? photoOf(LES[s.id][0], picture(stopSpec(s), o)) : LIVE.has(s.kind) ? stillOf(s.id, picture(stopSpec(s), o)) : picture(stopSpec(s), o));

// Words: the picture on a word card shows what the word means. Words without one get the picture of the lesson.
const MON = ['JANV', 'FÉVR', 'MARS', 'AVRIL', 'MAI', 'JUIN', 'JUIL', 'AOÛT', 'SEPT', 'OCT', 'NOV', 'DÉC'];
const M = {}; const add = (o, list) => list.split('|').forEach(w => { M[w] = o; });
add(['sun', 'blue'], 'bonjour|le soleil|il fait beau|été|l\'été|bonne journée|matin|le matin'); add(['moon', 'navy'], 'bonsoir|bonne nuit|le soir|minuit'); add(['wave', 'teal'], 'salut|au revoir|à demain|bonjour !'); add(['heart', 'pink'], 'merci|merci beaucoup|aimer|bon|de rien'); add(['yes', 'sand'], 'oui|ça va bien|c\'est correct|il n\'y a pas de problème|je suis d\'accord'); add(['no', 'sand'], 'non|jamais'); add(['empty', 'red'], 'rien'); add(['hello', 'sand'], 'enchanté|bienvenue|beau');
add(['ask', 'teal'], 'ça va ?|et vous ?|et toi ?|une question|quoi ?|comment ?|pourquoi ?|qu\'est-ce que c\'est ?|est-ce que vous parlez anglais ?'); add(['dunno', 'teal'], 'je ne comprends pas|je ne sais pas'); add(['slow', 'sand'], 'plus lentement'); add(['again', 'teal'], 'pouvez-vous répéter ?'); add(['handshake', 'sun'], 's\'il vous plaît|avec|vous êtes'); add(['talk', 'teal'], 'parler|je parle|vous parlez|jaser|je parle un peu français|je parle anglais'); add(['flag', 'sand'], 'français|France|j\'apprends le français');
add(['mug', 'sun'], 'café|un café|je voudrais un café|un breuvage|j\'aime le café'); add(['glass', 'sand'], 'eau|l\'eau|de l\'eau|j\'ai soif'); add(['milk', 'leaf'], 'lait|du lait'); add(['wine', 'sand'], 'vin'); add(['bread', 'teal'], 'pain|du pain'); add(['cheese', 'teal'], 'du fromage'); add(['meat', 'sand'], 'de la viande'); add(['hen', 'teal'], 'du poulet'); add(['veg', 'sand'], 'des légumes'); add(['apple', 'sun'], 'une pomme'); add(['eggs', 'teal'], 'des œufs'); add(['plate', 'red'], 'le dîner|manger|nous mangeons|je vais manger|j\'ai faim'); add(['soup', 'teal'], 'le souper'); add(['pot', 'sand'], 'la cuisine');
add(['house', 'blue'], 'maison|une maison|j\'habite à Toronto'); add(['houses', 'teal'], 'rue|où habitez-vous ?'); add(['city', 'sun'], 'la ville|le centre-ville'); add(['tower', 'sand'], 'Paris'); add(['leaf', 'sand'], 'je suis au Canada'); add(['hotel', 'teal'], 'hôtel'); add(['mountain', 'sand'], 'montagne'); add(['cat', 'teal'], 'chat'); add(['tree', 'red'], 'Noël'); add(['party', 'teal'], 'fête|vendredi soir'); add(['gift', 'teal'], 'c\'est|j\'ai');
add(['book', 'teal'], 'un livre|le livre'); add(['books', 'pink'], 'les livres|la bibliothèque'); add(['phone', 'sun'], 'un téléphone|un cellulaire'); add(['table', 'teal'], 'une table|la table'); add(['car', 'sun'], 'une voiture|un char|en voiture|une voiture rouge'); add(['bus', 'teal'], 'en autobus'); add(['desk', 'sun'], 'le bureau|le travail|je travaille|je vais au travail'); add(['door', 'sand'], 'la porte'); add(['mail', 'sun'], 'un courriel');
add(['family', 'sun'], 'famille|mes parents'); add(['p2', 'red'], 'la mère|elle|elle est|elle a'); add(['p8', 'pink'], 'la femme'); add(['p4', 'leaf'], 'ma sœur|une amie'); add(['p7', 'sun'], 'père|le père|il|il est|il a'); add(['p3', 'teal'], 'le mari|un ami|l\'ami'); add(['studentm', 'blue'], 'mon frère'); add(['kids', 'leaf'], 'enfant|les enfants'); add(['boy', 'teal'], 'garçon|le fils'); add(['girl', 'sun'], 'la fille'); add(['olds', 'teal'], 'les grands-parents'); add(['two', 'pink'], 'nous|on|nous sommes|nous avons|les amis|nous allons|on y va !'); add(['men', 'sun'], 'ils|ils sont|ils ont|ils vont'); add(['women', 'teal'], 'elles'); add(['p1', 'sand'], 'moi|je|je suis|je m\'appelle Sam'); add(['group', 'sand'], 'vous'); add(['p4', 'teal'], 'tu|tu es|tu as'); add(['tired', 'navy'], 'je suis fatigué'); add(['bigs', 'sand'], 'grand / grande'); add(['kids', 'sand'], 'petit|petit / petite');
add(['worker', 'blue'], 'un employé / une employée'); add(['studentm', 'sand'], 'un étudiant'); add(['student', 'sand'], 'une étudiante'); add(['cook', 'red'], 'un cuisinier'); add(['nurse', 'sand'], 'une infirmière'); add(['teacher', 'sun'], 'un professeur'); add(['seller', 'teal'], 'un vendeur'); add(['driver', 'sun'], 'un chauffeur'); add(['doctor', 'teal'], 'un médecin');
add(['pricey', 'teal'], 'combien ça coûte ?|c\'est combien ?|combien ?|cinq dollars|c\'est cher'); add(['bill', 'teal'], 'l\'addition, s\'il vous plaît|le loyer'); add(['card', 'sun'], 'par carte'); add(['money', 'sand'], 'en argent comptant'); add(['bag', 'teal'], 'un sac|c\'est tout'); add(['bags', 'teal'], 'magasiner|acheter'); add(['tag', 'sun'], 'en solde'); add(['look', 'sun'], 'chercher'); add(['tv', 'sun'], 'regarder'); add(['head', 'teal'], 'écouter');
add(['bank', 'sand'], 'la banque|à la banque'); add(['pharm', 'teal'], 'la pharmacie'); add(['shop', 'teal'], 'l\'épicerie|le dépanneur'); add(['hospital', 'blue'], 'l\'hôpital'); add(['school', 'blue'], 'l\'école'); add(['station', 'teal'], 'la gare|où est la gare ?'); add(['veg', 'teal'], 'au marché'); add(['left', 'sun'], 'à gauche'); add(['right', 'sun'], 'à droite'); add(['up', 'sun'], 'tout droit'); add(['near', 'teal'], 'près d\'ici|ce n\'est pas loin'); add(['far', 'teal'], 'loin|je viens de loin'); add(['pin', 'teal'], 'où ?'); add(['beside', 'teal'], 'à côté de'); add(['face', 'teal'], 'en face de'); add(['front', 'teal'], 'devant'); add(['behind', 'teal'], 'derrière'); add(['inb', 'teal'], 'dans'); add(['onb', 'teal'], 'sur'); add(['under', 'teal'], 'sous'); add(['p4', 'pink'], 'qui ?');
add(['bed', 'pink'], 'la chambre|le lit'); add(['bath', 'blue'], 'la salle de bain'); add(['sofa', 'sun'], 'le salon'); add(['key', 'teal'], 'la clé'); add(['window', 'sun'], 'la fenêtre'); add(['cold', 'teal'], 'il fait froid|moins dix'); add(['hot', 'sand'], 'il fait chaud'); add(['rain', 'teal'], 'il pleut'); add(['coldc', 'blue'], 'il neige|la neige'); add(['snowman', 'blue'], 'l\'hiver'); add(['wind', 'blue'], 'il vente');
add(['headache', 'sand'], 'j\'ai mal à la tête|la tête'); add(['belly', 'sand'], 'le ventre'); add(['back', 'teal'], 'le dos|j\'ai mal au dos'); add(['hand', 'teal'], 'la main'); add(['foot', 'sand'], 'le pied'); add(['ill', 'pink'], 'je suis malade'); add(['help', 'sand'], 'j\'ai besoin d\'aide'); add(['coat', 'teal'], 'un manteau|ce manteau'); add(['boots', 'teal'], 'des bottes'); add(['tuque', 'blue'], 'une tuque'); add(['gloves', 'pink'], 'des gants'); add(['pants', 'sand'], 'un pantalon'); add(['shirt', 'red'], 'une chemise|cette chemise'); add(['shoes', 'sand'], 'des souliers'); add(['toobig', 'teal'], 'trop grand');
for (const [w, n, f, t] of [['blanc / blanche', 'white', '#fff', 'teal'], ['noir / noire', 'black', '#1b1f22', 'sand'], ['rouge', 'red', K.red, 'sand'], ['bleu / bleue', 'blue', K.blue, 'sand'], ['bleu', 'blue', K.blue, 'sand'], ['vert / verte', 'green', K.leaf, 'sand'], ['jaune', 'yellow', K.yel, 'teal'], ['brun', 'brown', '#7a4a2b', 'teal'], ['gris', 'grey', '#8d979c', 'sand']]) { M[w] = ['c_' + n, t]; O['c_' + n] = () => O.blob({ f }); }
'lundi mardi mercredi jeudi vendredi samedi dimanche'.split(' ').forEach((d, i) => { M[d] = ['cal', TINTS[i % 5], { t: d.slice(0, 3).toUpperCase() }]; }); 'janvier février mars avril mai juin juillet août septembre octobre novembre décembre'.split(' ').forEach((m, i) => { M[m] = ['cal', ['blue', 'blue', 'leaf', 'leaf', 'pink', 'sun', 'sun', 'sun', 'red', 'red', 'sand', 'blue'][i], { t: MON[i] }]; }); add(['cal', 'pink', { t: '1 MAI' }], 'le premier mai|je suis né en mai'); add(['cal', 'teal'], 'quand ?|quel jour ?|un rendez-vous|aujourd\'hui');
for (const [w, h, m] of [['quelle heure est-il ?', 10, 10], ['il est une heure', 1, 0], ['il est huit heures', 8, 0], ['huit heures et demie', 8, 30], ['neuf heures et quart', 9, 15], ['midi', 12, 0], ['quinze heures', 15, 0], ['dix-neuf heures trente', 19, 30]]) M[w] = ['clock', h > 12 ? 'navy' : 'sun', { h, m }];
M.quatre = ['num', 'sun', { n: '4' }];
// The words of Québec (co36 and co37 in core-words.json).
const QC_WORDS = `tempo blue|un abri d'auto
pate sand|le pâté chinois
sneaker teal|une espadrille
handbag pink|une sacoche
snowfall blue|une bordée
snowblower red|une souffleuse
scraper blue|un grattoir
thaw blue|le dégel
pothole sand|un nid-de-poule
shack sand|une cabane à sucre
syrup sun|la tire
bean sand|une fève
potato leaf|une patate
blueberry blue|un bleuet
cranberry red|une canneberge
soda red|une boisson gazeuse
chips sun|une croustille
donut pink|un beigne
gum teal|une gomme|gomme
peanut sand|une arachide
watermelon leaf|un melon d'eau
bsugar sand|la cassonade
meatpie sun|une tourtière
flyer blue|une circulaire
furnace red|une fournaise
radiator teal|une chaufferette
vacuum red|une balayeuse
mop teal|une vadrouille
washcloth pink|une débarbouillette
pacifier pink|une suce
diaper blue|une couche
dishtowel sand|un linge à vaisselle
weekend sun|une fin de semaine
desk blue|une job
two teal|un coloc
building blue|un condo
laptop teal|clavarder
mail red|un pourriel
news sand|une infolettre
school leaf|une session
idcard blue|la carte soleil
pills teal|une prescription
bus blue|débarquer
clock sun|présentement
bored sand|tanné
bored blue|plate
thumbup sun|écœurant
laugh sun|niaiser
talk teal|placoter
angry red|la chicane
group leaf|une gang
rink blue|un aréna
snowmobile sun|une motoneige
bags pink|un centre d'achats
wave teal|à la prochaine
mosquito sand|un maringouin
goose blue|une outarde
deer leaf|un chevreuil
skunk leaf|une moufette
hello sun|avoir hâte
thumbup leaf|faire du pouce
coins sun|une piastre`;
// Words that no drawing was ever made for: a photo of something that shows the meaning, or a typical case of it (a labyrinth for "compliqué").
const SHOWN = `hair pink|un cheveu
bucket sand|un seau
lamb leaf|nourrir
ceiling sand|un plafond
hose sun|un tuyau
corridor sand|un couloir
footsteps sand|une trace
gnome pink|quétaine
bench sand|un itinérant
trophy sun|la réussite
candle navy|une panne d'électricité
castle sand|un siècle
maze leaf|compliqué|complexe|une difficulté
drums pink|une batterie
typewriter teal|un écrivain
lunch sand|un lunch
slice sand|une tranche
clover leaf|une chance
lab teal|une analyse|tester
rainbow blue|spectaculaire
knot pink|attacher
museum sand|une visite|visiter|un visiteur
belly pink|enceinte
weights blue|en forme|un effort|renforcer|physique|fort
yoga leaf|le bien-être|le corps
worried sand|gêné|timide|désolé|une crainte|regretter|un regret
hello sun|poli|la politesse|présenter
sofa teal|paresseux
think sun|deviner|supposer|la mémoire|retenir
heart pink|un sentiment|une émotion|apprécier
angry pink|se disputer|se plaindre|un conflit|une plainte|un reproche|reprocher|accuser
laugh sun|un plaisir|se moquer de
dunno sand|un malentendu
sad blue|avoir honte|une peine|une perte
nose sand|une odeur
eater sun|un goût
bill sand|une addition|les taxes|une dette|les impôts|un paiement
pillow blue|doux
wolf sand|mordre
scraper blue|gratter
run leaf|bouger|agir
two sun|rejoindre|accompagner|croiser|rassurer
car blue|emmener
map leaf|se perdre|une région
camera teal|touristique
flyer sun|une affiche|afficher|distribuer
wrench teal|manuel|entretenir
student sun|débutant|une étude|un apprentissage
bank blue|un prêt|retirer
percent pink|bon marché
gift sun|tout neuf
books sand|le vocabulaire|la grammaire|un récit|relire
aa sun|l'orthographe
diploma leaf|une bourse|obtenir
pencil sun|un verbe|décrire
pen blue|souligner|noter
laptop blue|publier|un utilisateur
mail sun|transmettre|cordialement|informer
phone teal|un rappel
kite blue|un loisir
crowd blue|populaire|assister à|nombreux
rocket navy|passionnant
flag pink|un ministre|canadien
talk teal|un interprète|une langue maternelle|proposer|exprimer|convaincre|un argument|un traducteur
eyes blue|un témoin|visible
stopsign pink|obéir|freiner|un frein
parcel sand|s'installer|un livreur|un colis
key sun|appartenir à
solar leaf|durable
forest leaf|une ressource
no pink|empêcher|s'opposer à|contester
yes leaf|valable
stars navy|espérer
list sun|résumer|un ordre|une consigne|un contenu
hand sand|tenir
ball leaf|lancer
chart blue|évoluer|développer|un taux
palette pink|créer
eraser pink|supprimer
tired blue|abandonner
storm navy|empirer
boss blue|exiger|gérer|mener|un gestionnaire|sérieux|la gestion|responsable
bulb sun|une initiative
road leaf|l'avenir|continuer|un kilomètre
sun sun|clair|la clarté
warn sun|se méfier de|important|la prudence|grave|un règlement
medal sun|meilleur|féliciter|supérieur|remarquable
beach blue|agréable
suitcase pink|prêt
money leaf|un million|une subvention
paper sand|un tas
gauge blue|dépasser
chair teal|une absence|absent
loud pink|déranger
hush blue|un silence
broken sand|un dommage|échapper
finish leaf|arriver à|finalement
target pink|exactement|précisément|une précision|précis
clock sun|retarder|un moment
metro blue|un usager
steth teal|traiter
planet blue|une origine
court sand|un ministère|un jugement|juger|une administration
group teal|communautaire|une organisation|participer|collectif|un organisme
sums navy|multiplier|un comptable
megaphone pink|déclarer|encourager
again teal|reprendre|refaire|retourner|revenir
masks pink|un rôle|imiter
building blue|une compagnie|moderne|une coopérative
vacuum pink|un aspirateur
detour sun|un panneau
city navy|un boulevard|une avenue
crosswalk sand|une traversée
door sand|un rez-de-chaussée|un accès
mail blue|un facteur
kids sun|un éducateur
teacher sun|former
scared pink|surprendre
lights leaf|circuler
help pink|sauver|urgent
soldier leaf|courageux
rabbit leaf|vivant
handshake leaf|une promesse|promettre|négocier|conclure
helmet sun|équiper
stairs sand|en haut
scales sand|juste|neutre
gardener leaf|un producteur
bags pink|consommer|la consommation
bottle teal|réutilisable
glass blue|contenir
cal sun|mensuel
closedsign pink|C'est fermé le dimanche.
freetag leaf|L'entrée est gratuite.
soup blue|Ma soupe est froide.
tag leaf|C'est moins cher au marché.
menu sand|Vous avez choisi ?
parcel leaf|Je viens chercher un colis.
furnace blue|Le chauffage ne marche pas.|Le chauffage est compris.
sugar sand|Ajoutez une tasse de sucre.
ice blue|Je suis tombé sur la glace.
card pink|J'ai perdu ma carte.|J'ai oublié ma carte.
metro teal|Il faut changer de ligne.
eraser sun|J'ai fait une erreur.
phoner sand|Pouvez-vous me rappeler ?
clock blue|Il faut vérifier l'horaire.
worker sun|l'expérience|J'ai deux ans d'expérience.
look teal|curieux
p5 sand|une tante
p3 teal|un adulte
right leaf|suivant
warehouse sand|une réserve
empty sand|vide
hot sand|désert
stopw pink|immédiatement|expirer
gear teal|l'efficacité
lift teal|un niveau
hockey blue|un club
news sand|une information|récent|une critique
hospital blue|une urgence
milk sand|pareil|identique
studentm teal|un cousin
bulb teal|intelligent`;
for (const line of (QC_WORDS + '\n' + SHOWN + '\n' + TALK_WORDS + '\n' + MORE_WORDS + '\n' + CARD_WORDS).split('\n')) { const [k, ...W] = line.split('|'), [o, t] = k.split(' '), [n, x] = o.split(':'); W.forEach(w => { M[w] ||= x ? [n, t, { n: x }] : [n, t]; }); }
// Nouns alone, for the dictionary and "le or la?": 'object tint|noun|noun'. Only things that a picture shows without doubt.
const NOUN = {}; for (const line of `desk sun|emploi
money sand|salaire|paie|caution
two pink|collègue|voisin
cal leaf|horaire|réservation
folder sun|dossier
bulb teal|projet
chart blue|rapport|budget
group sand|équipe|réunion
building teal|immeuble
factory sand|entreprise
talk teal|entretien|entrevue
list sand|tâche|contrat|ordonnance
mug sun|pause
exam teal|examen|test|évaluation
worker blue|profession
houses teal|appartement
city sun|quartier
parcel leaf|déménagement
bath blue|salle de bains|baignoire
shower sand|douche
plug sun|prise
bill teal|facture|ticket
pin teal|adresse|destination
key leaf|location
chair sun|chaise|siège
sofa sun|meuble
tooth blue|dentiste
pharm teal|pharmacien|pharmacie
ill pink|rhume|fièvre|toux
headache sand|mal de tête
leg sand|genou|jambe
pills teal|médicament|comprimé
moon navy|sommeil
bed blue|repos
steth pink|clinique
hospital blue|urgence
heart pink|santé
tired navy|fatigue
doctor teal|consultation
plane blue|voyage|aéroport|avion
road leaf|trajet|route
train teal|train|métro
bus teal|bus|autobus
bike leaf|vélo
car sun|taxi|garage
passport sand|passeport
suitcase teal|valise|bagage|bagages
clock red|retard
map leaf|plan
station teal|station
signs leaf|direction
sea sun|plage|mer
mountain sand|excursion
cheese teal|fromage
butter blue|beurre
rice red|riz
salt blue|sel
teacup leaf|thé
glass sand|jus|boisson
hen teal|poulet
fish sand|poisson
eggs teal|œuf|oeuf
apple sun|fruit|pomme
veg sand|légume|légumes|marché|salade
plate red|repas|déjeuner|dîner|assiette
soup teal|soupe
banana blue|banane
orange teal|orange
strawberry leaf|fraise
flour teal|farine
meat sand|viande
shop teal|magasin|boutique
tag sun|prix|vente
basket teal|panier
cart sun|chariot
bags teal|achat|achats
money leaf|comptant|argent
shirt red|vêtement|vêtements
hat sun|chapeau
gift teal|cadeau
card sun|carte bancaire
percent leaf|réduction|rabais
seller teal|vendeur
p4 red|vendeuse
p8 sun|professeure
coat teal|veste|manteau
palette sand|couleur
teacher sun|cours|leçon|professeur
student sand|élève
book teal|cahier|lecture
pencil sun|devoir|crayon
medal blue|résultat
books pink|dictionnaire
laptop sun|ordinateur
tv sun|écran
school blue|classe
mail sun|lettre
eraser sun|gomme
greentree sun|arbre
ball teal|balle|ballon
cherry teal|cerise
flag sand|drapeau
melon teal|melon
flower sun|fleur
giraffe teal|girafe
plant sand|jardin
kangaroo teal|kangourou
moto sun|moto
wall teal|mur
kiwi sun|kiwi
zebra leaf|zèbre
feather sand|plume
cake teal|gâteau
fire navy|feu`.split('\n')) { const [k, ...W] = line.split('|'); W.forEach(w => { NOUN[w] ||= k.split(' '); }); }
// "la voiture" and "voiture" find the picture of "une voiture". le livre and la livre stay apart: g = m or f.
const noun = (w, g) => (g !== 'f' && (M['un ' + w] || M['le ' + w] || M['du ' + w])) || (g !== 'm' && (M['une ' + w] || M['la ' + w] || M['de la ' + w])) || M["l'" + w] || M['des ' + w] || M['les ' + w] || NOUN[w] || M[w] || null;
const TWO = { 'pêche': /^(a )?peach/i, carte: /^(?!.*map).*(menu|card)/i, 'entrée': /entr(y|ance)/i, voler: /fly/i, partie: /game/i, glace: /cream/i };      // the same word with another meaning: no picture
// A word as the cards write it, without its extras: "l'épicerie (f.)", "parler — je parle", "le voisin / la voisine", "avoir mal à…".
const bare = s => s.replace(/\s*\([^)]*\)/g, '').split(/ — | \/ /)[0].replace(/^le\/la /, 'le ').replace(/…$/, '').trim();
// it = { fr, en, g? }: the picture of its meaning, or null. g (m, f or mf) = fr is a noun alone, without its small word. A number shows its digits, a letter shows itself.
export function wordArt(it) {
  const raw = (it.fr || '').replace(/’/g, "'").trim(), fr = bare(raw), two = TWO[fr.replace(/^(la|une) |^l'/, '')]; if (two?.test(it.en || '')) return null; if (M[raw] || M[fr]) return M[raw] || M[fr];
  const n = /^(\d{1,4})\b(?!\s*(p\.m|a\.m))/.exec(it.en || ''); if (n && !/dollar|heure|ans/.test(fr)) return ['num', tintOf(fr), { n: n[1] }];
  const a = /^(?:(?:(un|le|du)|(une|la|de la)|des|les)\s+|l'|de l')(\S.*)$/.exec(fr); if (a) return noun(a[3], a[1] ? 'm' : a[2] ? 'f' : '');
  return it.g ? noun(fr, it.g) : null;
}
// One thing on one colour: [object, colour].
export const onePicture = (w, o = {}) => picture([['flat', w[1]], TALL.test(w[0]) ? [w[0], 200, 171, 1.64, w[2]] : [w[0], 200, 146, 1.6, w[2]]], o);
export function wordPicture(it, stop, o = {}) {
  const w = wordArt(it); return w ? onePicture(w, o) : stop ? stopPicture(stop, o) : '';
}
// The words that wait for a review, as a hand of three cards with their pictures. '' when fewer than three of them have one.
export function deckPicture(its, { foot = false } = {}) {
  const A = [], late = []; for (const it of its) { const w = wordArt(it); if (!w || TALL.test(w[0]) || /^(yes|no|c_.+|tile)$/.test(w[0]) || [...A, ...late].some(a => a[0] === w[0])) continue; (/^(num|cal|clock|wave|again|up|left|right|arrow\w+)$/.test(w[0]) ? late : A).push(w); if (A.length === 3) break; }
  const [a, b, d] = [...A, ...late]; if (!d) return '';
  const card = (w, x, y, turn, s) => at(x, y, s, `<g class="pop">${r('#fff', -46, -58, 92, 116, 13) + r(TINT[w[1]][0], -38, -50, 76, 78, 8) + (hasPhoto(w[0]) && !w[2] ? `<image href="${photoSrc(w[0], true)}" x="-38" y="-50" width="76" height="78" preserveAspectRatio="xMidYMid slice"/>` : at(0, -11, .7, object(w[0], w[2]))) + r('#ccd8dc', -24, 38, 48, 7, 3.5)}</g>`, turn);
  return `<svg class="art" viewBox="0 ${foot ? 18 : 0} 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${B.flat({ c: TINT.leaf })}${card(b, 106, 158, -13, 1.12)}${card(d, 294, 158, 13, 1.12)}${card(a, 200, 146, 0, 1.4)}</svg>${foot ? bank : ''}`;
}
// A letter or a sound of the first lessons: on wooden-toy tiles, the capital and the small one.
export function letterPicture(fr, k = 0) {
  k = Math.max(0, k);
  const C = [['#fff', K.teal], [K.yel, K.ink], [K.teal, '#fff'], [K.ink, '#fff']], t = TINTS[k % 5], c = C[t === 'sun' ? 2 : k % 4], up = fr === fr.toUpperCase() && fr !== fr.toLowerCase(), one = [...fr].length;
  return picture([['flat', t], ...(up ? [['tile', 134, 128, 1.45, { t: fr, f: c[0], i: c[1] }], ['tile', 268, 146, 1.2, { t: fr.toLowerCase(), f: '#fff', i: K.teal }]] : [['tile', 200, 142, one > 2 ? 1.45 : 1.6, { t: fr, f: c[0], i: c[1] }]])], { foot: true });
}
// The front of a word card: the word alone, in front of a room out of focus (so that nothing gives the answer away); without photos on the colour that its picture stands on. next = the card under it in the pile.
// turn = the card the other way round: the picture and the meaning are there, the French is what you look for (a picture with the word written on it stays away).
export function wordCard(it, open, next, more, turn) {
  const say = turn ? it.en : it.fr, lang = turn ? 'en' : 'fr', w = wordArt(it), t = w?.[1] || tintOf(it.fr), bare = it.fr.toLowerCase().replace(/^(une?|les?|la) |^l['’]/, ''), pic = (open || (turn && w && !wordPicture(it).replace(/<[^>]*>/g, ' ').toLowerCase().includes(bare))) && w, n = Math.max(...say.split(/[\s-]+/).map(x => x.length), say.length / 2.6, 4), flat = picture([['flat', t]]), room = pic ? '' : roomOf(hash('room' + it.fr), flat);
  return `<div class="deck">${next ? '<i></i>' : ''}${more ? '<i class="b2"></i>' : ''}<div class="wpic face">${pic ? wordPicture(it) : room}${pic ? '' : `<div class="big${room !== flat ? ' lit' : t === 'navy' ? ' pale' : ''}" lang="${lang}" style="--n:${n.toFixed(1)}">${say.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`)}</div>`}</div></div>${pic ? `<div class="big" lang="${lang}">${say.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`)}</div>` : ''}`;
}
export const wordThumb = (it, k = 0) => { const w = wordArt(it); return w ? small(w[0], w[1], w[2]) : ''; };
// The same for a scene or a sentence game: what it is about.
export const stopObject = s => { const n = s.kind === 'scene' ? SCENE[s.id] : about(s); return n ? photoOf(n, `<svg viewBox="0 0 100 100" aria-hidden="true">${TALL.test(n) ? at(50, 56, .8, object(n)) : at(50, 50, .96, object(n))}</svg>`) : ''; };
// The thing alone, without a coloured ground (the Feed has its own).
export const wordObject = it => { const w = wordArt(it); if (!w) return ''; const d = `<svg viewBox="0 0 100 100" aria-hidden="true">${TALL.test(w[0]) ? at(50, 56, .8, object(w[0], w[2])) : at(50, 50, .96, object(w[0], w[2]))}</svg>`; return w[2] ? onSign([[w[0], 0, 0, 1, w[2]]], d) : photoOf(w[0], d); };
