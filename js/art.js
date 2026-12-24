// The city on the big tile of Today: Montréal in winter, drawn by hand as shapes. Evening sky, night sky after 8 pm.
const SKY = { dusk: ['#2a2560', '#a2508a', '#ff9d6b'], night: ['#0d1238', '#3a2f7a', '#8a4a8c'] };
export function partOfDay(h = new Date().getHours()) { return h >= 20 || h < 5 ? 'night' : 'dusk'; }
const at = (n, k) => { const v = Math.sin(n * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };          // same "random" places every time
// Now and then somebody switches a light off and on again (about one window in four).
const blink = n => (at(n, 17) < .26 ? ` class="win" style="--d:${(7 + at(n, 4) * 9).toFixed(1)}s;--w:-${(at(n, 12) * 14).toFixed(1)}s"` : '');
// A tower with its lit windows. x, y = top left, w wide, down to the ground at 176.
function tower(x, y, w, n, fill, lit) {
  let win = ''; for (let r = 0; y + 9 + r * 8 < 156; r++) for (let c = 0; c * 7 + 9 < w; c++) if (at(n * 31 + r * 5 + c, n) < lit) win += `<rect${blink(n * 9 + r * 3 + c)} x="${x + 4 + c * 7}" y="${y + 7 + r * 8}" width="3" height="4"/>`;
  return `<path fill="${fill}" d="M${x} ${y}h${w}V176h-${w}z"/><g fill="#ffd98a">${win}</g>`;
}
const tree = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-34 9-18H5L13-4H7L16 10H-16L-7-4H-13L-5-18H-9z"/>`;
export function sceneHtml(part = partOfDay()) {
  const [a, b, c] = SKY[part], lit = part === 'night' ? .72 : .6;
  const [far, mid, near] = part === 'night' ? ['#2c2a68', '#241f58', '#15143f'] : ['#6a3f78', '#3a2f6b', '#282658'];
  const stars = Array.from({ length: 34 }, (_, i) => `<circle cx="${Math.round(at(i, 3) * 390)}" cy="${Math.round(at(i, 8) * 70 + 4)}" r="${i % 4 ? .8 : 1.3}"/>`).join('');
  const snow = Array.from({ length: 22 }, (_, i) => `<i style="left:${Math.round(at(i, 5) * 100)}%;--d:${(6 + at(i, 2) * 6).toFixed(1)}s;--w:-${(at(i, 9) * 12).toFixed(1)}s;--s:${i % 3 ? 3 : 5}px"></i>`).join('');
  return `<div class="scene" aria-hidden="true"><svg viewBox="92 14 236 168" preserveAspectRatio="xMidYMax slice">
    <defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient></defs>
    <path fill="url(#sky)" d="M0 0h390v190H0z"/><g fill="#fff" opacity=".8">${stars}</g>
    <circle cx="229" cy="38" r="11" fill="${part === 'night' ? '#f4f0dc' : '#ffe2a8'}"/>
    <path fill="${far}" d="M0 176V122C40 104 70 78 112 74c40-4 62 24 104 34 50 12 110 8 174 22v46z"/>
    <path stroke="#ffeec2" stroke-width="2.2" stroke-linecap="round" d="M112 73V56M106.500 61.500h11"/>
    ${tower(150, 84, 26, 1, mid, lit)}${tower(212, 92, 30, 2, mid, lit)}${tower(272, 104, 24, 3, mid, lit)}
    <path fill="${mid}" d="M330 176c2-34 12-62 38-80 4-2 7 1 5 4-10 18-12 46-10 76z"/><path stroke="${mid}" stroke-width="1.400" d="M369 98 312 158M367 104 322 162M365 110 332 166"/><path fill="${mid}" d="M292 176c4-14 24-20 46-20s34 8 38 20z"/>
    <path fill="${near}" d="M178 176V66l17-20 17 20v110z"/><g fill="#ffd98a">${Array.from({ length: 32 }, (_, i) => at(i, 6) < lit ? `<rect${blink(i)} x="${182 + (i % 4) * 7}" y="${72 + (i >> 2) * 10}" width="4" height="5"/>` : '').join('')}</g>
    ${tower(244, 62, 25, 5, near, lit)}<path stroke="${near}" stroke-width="2.500" d="M256.500 62V40"/>${tower(118, 104, 28, 6, near, lit)}
    <circle class="beacon" cx="256.500" cy="39" r="2.200" fill="#ff6b5c"/>
    <g class="smoke" fill="#e9dcf5">${[0, 1, 2].map(i => `<circle cx="140" cy="98" r="4" style="--w:${i * 1.7}s"/>`).join('')}</g><path fill="${near}" d="M137 96h6v9h-6z"/>
    <path class="star" stroke="#fff" stroke-width="1.300" stroke-linecap="round" d="M150 26l16-6"/>
    <path fill="#fff" opacity="${part === 'night' ? .55 : .8}" d="M178 66l17-20 17 20-3 1-14-15-14 15zM244 60h25v3h-25zM118 102h28v3h-28z"/>
    <g fill="${near}">${tree(24, 166, 1)}${tree(48, 170, .75)}${tree(4, 172, .8)}${tree(88, 172, .7)}${tree(300, 172, .7)}</g>
    <path fill="var(--night)" d="M0 172c60-12 120-4 190-6s130-10 200 2v22H0z"/></svg><div class="snow">${snow}</div></div>`;
}
// The train drives in when Today opens, and leaves and comes back every half minute (see .train in look.css).
export const trainHtml = () => `<svg class="train" viewBox="0 0 150 34" aria-hidden="true"><path fill="#f3f6fb" d="M0 2h128c12 0 20 11 21 25v5H0z"/><path fill="#1c8fe3" d="M0 22h148l1 5v5H0z"/><g fill="#ffdf94"><rect x="5" y="7" width="17" height="11" rx="2.500"/><rect x="27" y="7" width="17" height="11" rx="2.500"/><rect x="66" y="7" width="17" height="11" rx="2.500"/><rect x="88" y="7" width="17" height="11" rx="2.500"/></g><path fill="#14264d" d="M121 7h7c7 0 12 5 14 11h-21z"/><path fill="none" stroke="#b9c7e4" stroke-width="1.500" d="M49 6h12v24H49zM55 6v24"/><circle cx="144" cy="25" r="2.200" fill="#fff6cf"/></svg>`;
