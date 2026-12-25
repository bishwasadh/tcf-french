// Where the things in the pictures stand: a wall, a floor, and light. One thing in front of the same coloured dots again and again looks like a
// template, so there are eight places, and the name of the thing decides which one it gets (always the same one). Drawn like everything else, with a few shapes.
// [a, b, d] = the three tones of a colour (TINT in art.js): the wall, the light on it, the floor. Size 400 x 300; wide screens show more of it at the sides.
export function makeSets({ K, p, c, e, r, l, at, T }) {
  const wall = f => r(f, -300, -20, 1000, 370), floor = f => r(f, -300, 198, 1000, 160), lines = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const drift = [[34, 40, 4], [88, 96, 3], [140, 28, 3], [196, 66, 4], [250, 22, 3], [304, 84, 4], [362, 36, 3], [52, 150, 3], [330, 148, 3], [388, 118, 4], [-60, 60, 4], [-120, 120, 3], [460, 70, 4], [520, 130, 3]];
  const SET = {
    disc: (a, b, d) => wall(a) + c(b, 200, 150, 126) + floor(d),
    arch: (a, b, d) => wall(a) + p(b, 'M88 200v-74a112 112 0 0 1 224 0v74z') + p(d, 'M88 200v-74A112 112 0 0 1 200 14v8A104 104 0 0 0 98 126v74z') + floor(d),
    light: (a, b, d) => wall(a) + p(b, 'M34-20h84l74 218h-84zM140-20h84l74 218h-84z') + floor(d) + `<path fill="${b}" fill-opacity=".34" d="M108 198h84l60 110h-84zM214 198h84l60 110h-84z"/>`,
    stripes: (a, b, d) => wall(a) + `<path fill="${b}" d="${lines(17, i => `M${-272 + i * 56}-20h26v220h-26z`)}"/>` + r('#fff', -300, 190, 1000, 9) + floor(d),
    tiles: (a, b, d) => wall(a) + `<path fill="none" stroke="${b}" stroke-width="4" d="${lines(6, i => `M-300 ${i * 40 - 6}h1000`)}${lines(6, i => lines(13, k => `M${-280 + k * 80 + (i % 2) * 40} ${i * 40 - 46}v40`))}"/>` + r(b, -300, 192, 1000, 8) + floor(d),
    hills: (a, b, d) => wall(a) + c(b, 318, 66, 40) + p(b, 'M-300 206c110-46 210-60 330-34s190-30 300-16 230 40 370 0v200h-1000z') + p(d, 'M-300 226c130-34 260-36 380-12s210-22 330-12 170 20 290-4v160h-1000z'),
    snow: (a, b, d) => wall(a) + drift.map(([x, y, q]) => c('#fff', x, y, q)).join('') + p(b, 'M-300 204c120-34 240-30 350-12s200-20 300-12 200 26 350-6v190h-1000z') + p('#fff', 'M-300 226c140-26 260-22 380-8s200-18 320-10 180 16 300-4v160h-1000z'),
    room: (a, b, d) => wall(a) + r(b, -300, 116, 1000, 84) + `<path fill="none" stroke="${a}" stroke-width="4" d="${lines(13, i => `M${-272 + i * 80} 130h56v50h-56z`)}"/>` + r('#fff', -300, 110, 1000, 7) + r('#fff', -300, 192, 1000, 8) + floor(d),
  };
  const IN = ['light', 'stripes', 'arch', 'tiles', 'disc', 'room'], OUT = ['hills', 'disc'], COLD = ['snow', 'hills', 'snow'];
  // What belongs outside gets hills, or snow on the cold colours. Everything else stands in a room.
  const OUTSIDE = /^(bus|train|car|bike|motor|plane|boat|road|signs|busstop|crosswalk|house|houses|city|building|shop|bank|pharm|hospital|school|hotel|station|cabin|tower|tent|tree|greentree|leaf|leafs|flower|mountain|snowman|boots|tuque|gloves|coat|coldc|hockey|sun|rain|wind|planet|kite|balloon|picnic|cow|horse|dog|bird|dove|giraffe|zebra|kangaroo|pig|sheep|hen|swim|map|pin|bench|bridge|barn|kids|group|wsign|wcine|wbus|wflags)$/;
  // The same places small, 100 x 100, for lists and circles. A person fills the picture and needs no floor.
  const SMALL = {
    disc: (a, b) => c(b, 50, 48, 37), arch: (a, b) => p(b, 'M20 100V46a30 30 0 0 1 60 0v54z'), light: (a, b) => p(b, 'M4 0h26l28 100H32zM44 0h26l28 100H72z'), hills: (a, b) => c(b, 82, 20, 13) + p(b, 'M0 62q26-18 52-6t48-8v52H0z'),
    stripes: (a, b) => `<path fill="${b}" d="M6 0h12v100H6zM31 0h12v100H31zM56 0h12v100H56zM81 0h12v100H81z"/>`,
  };
  const smallNames = Object.keys(SMALL);
  return {
    // k = a number that stays the same for the same picture. n = the first thing in it; without one there is no floor: a word is written on it.
    big: ([a, b, d], k, n, cold) => { if (!n) return wall(a) + `<g transform="translate(-4 -54) scale(4.080)">${SMALL[smallNames[k % smallNames.length]](a, b)}</g>`; const L = OUTSIDE.test(n) ? (cold ? COLD : OUT) : IN; return SET[L[k % L.length]](a, b, d); },
    small: ([a, b, d], k, person) => { const n = smallNames[k % smallNames.length]; return `<path fill="${a}" d="M0 0h100v100H0z"/>${SMALL[n](a, b)}${person ? '' : r(d, 0, 74, 100, 26)}`; },
    // The shadow under a thing. Things that hang in the air have a small soft one further down.
    shade: (x, y, s, hangs) => { const base = y + 45 * s; return !hangs ? `<ellipse cx="${x}" cy="${Math.min(base, 262).toFixed(0)}" rx="${(40 * s).toFixed(0)}" ry="${(6 * s).toFixed(1)}" fill-opacity=".16"/>` : `<ellipse cx="${x}" cy="240" rx="${(30 * s).toFixed(0)}" ry="${(5 * s).toFixed(1)}" fill-opacity=".1"/>`; },
  };
}

// ---------- A word alone: it stands where words stand in a city ----------
// Things with a word on them, drawn around 0,0 in 100 x 100 like the others: a street sign, a blackboard, a string of flags, a cinema, a bus, a speech bubble.
export function wordThings({ K, p, c, r, l, T }) {
  const fit = (w, room, most) => Math.min(most, room / ([...w].length * .6)).toFixed(1), fr = 'lang="fr"';
  return {
    wsign: ({ t }) => r('#7d8f98', -3.5, -10, 7, 58, 2) + r(K.teald, -48, -42, 96, 42, 7) + `<rect x="-43.500" y="-37.500" width="87" height="33" rx="4" fill="none" stroke="#fff" stroke-width="2.500"/>` + T('#fff', 0, -21 + fit(t, 78, 25) * .35, fit(t, 78, 25), t, 700, fr) + p('#fff', 'M-50-39c0-8 8-11 15-9 4-7 17-7 22-2 6-6 20-5 24 1 7-5 18-4 22 2 9-3 18 1 17 8-8-3-14 1-20 0-10-2-16 2-24 0s-16 1-24 0-14 3-32 0z'),
    wboard: ({ t }) => l(K.woodd, 6, 'M-27 20l-9 26M27 20l9 26') + r(K.wood, -46, -44, 92, 68, 5) + r('#23423f', -40, -38, 80, 56, 2) + T('#fff', 0, -10 + fit(t, 70, 32) * .36, fit(t, 70, 32), t, 600, fr) + r(K.wood, -34, 18, 68, 6, 2) + r(K.yel, 10, 14, 15, 5, 2) + r('#fff', -8, 14, 12, 5, 2),
    wflags: ({ t }) => { const L = [...t], n = L.length, w = Math.min(26, 92 / n), F = [K.red, K.yel, K.teal, '#fff']; const y = x => -34 + 13 * (1 - (x / 50) ** 2); return `<path d="M-54 ${y(-54).toFixed(1)}Q0-8 54 ${y(54).toFixed(1)}" fill="none" stroke="${K.ink}" stroke-width="2.500"/>` + L.map((x, i) => { const X = (i - (n - 1) / 2) * w, Y = y(X), f = F[i % 4], h = w * 1.32; return `<g transform="translate(${X.toFixed(1)} ${Y.toFixed(1)}) rotate(${(-X * .28).toFixed(1)})">${p(f, `M${(-w / 2 + 1).toFixed(1)} 0h${(w - 2).toFixed(1)}v${(h * .72).toFixed(1)}L0 ${h.toFixed(1)}l${(-w / 2 + 1).toFixed(1)}-${(h * .28).toFixed(1)}z`)}${T(f === '#fff' ? K.teal : f === K.yel ? K.ink : '#fff', 0, (h * .6).toFixed(1), (w * .74).toFixed(1), x, 700, fr)}</g>`; }).join(''); },
    wcine: ({ t }) => r(K.navy, -30, 10, 60, 34) + r(K.lit, -24, 18, 20, 26, 1) + r(K.lit, 4, 18, 20, 26, 1) + r(K.deep, -44, 8, 88, 8, 2) + r(K.red, -50, -44, 100, 54, 8) + r('#fff6dd', -42, -36, 84, 38, 3) + T(K.ink, 0, -17 + fit(t, 72, 28) * .35, fit(t, 72, 28), t, 700, fr) + [-40, -24, -8, 8, 24, 40].map(x => c(K.yel, x, -40, 2) + c(K.yel, x, 6, 2)).join(''),
    wbus: ({ t }) => r(K.ink, -36, 34, 16, 12, 3) + r(K.ink, 20, 34, 16, 12, 3) + r(K.blue, -46, -46, 92, 84, 13) + r('#0d1a20', -38, -40, 76, 25, 5) + T('#ffc247', 0, -27.500 + fit(t, 64, 21) * .35, fit(t, 64, 21), t, 700, fr) + r(K.pale, -38, -10, 76, 26, 5) + l('#fff', 3, 'M-8 14 6-8') + c(K.yel, -33, 27, 5) + c(K.yel, 33, 27, 5) + r('#fff', -14, 23, 28, 9, 2),
    wsay: ({ t }) => p('#fff', 'M-50-32q0-14 14-14h72q14 0 14 14v30q0 14-14 14H-8l-22 20V12h-6q-14 0-14-14z') + T(K.teal, 0, -17 + fit(t, 80, 34) * .36, fit(t, 80, 34), t, 700, fr),
  };
}
// Which of them a word gets. n = its number in the lessons, so neighbours differ. people = who says it in the picture with the bubble.
export function wordPlace(w, n) {
  const long = [...w].length, letters = /^\p{L}+$/u.test(w), A = ['wsign', 'wboard', long <= 6 && 'wsay', letters && long > 1 && long < 6 && 'wflags', letters && long < 8 && 'wcine', letters && long > 1 && long < 8 && 'wbus', long < 4 && 'tile'].filter(Boolean), k = A[n % A.length];
  return k === 'wsay' ? [['p1', 'p2', 'p3', 'p4', 'p5', 'p7', 'p8'][n % 7], k] : [k];
}
