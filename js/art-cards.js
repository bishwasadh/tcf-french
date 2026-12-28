// Pictures for the everyday words, the word cards and the words of the exam, drawn like the ones in art.js: around the point 0,0, inside 100 x 100.
// CARD_WORDS says which word shows which picture: 'object tint|word|word'. num:3 is the number 3. The objects can come from art.js, art-more.js or art-talk.js too.
// A word without a clear picture is left out: a wrong picture teaches a wrong meaning.
export const forCards = ({ K, p, c, e, r, l, at, T, O, who }) => {
  const S = '#d69a6c', OR = '#f28a2e', LI = '#cfd8dc';
  const tick = (x, y, s = 1, f = K.leafd) => at(x, y, s, l(f, 8, 'M-14 0l10 11 18-22'));
  const leafOf = (x, y, s, rot = 0, f = K.leaf) => at(x, y, s, p(f, 'M0 14Q-16-4 0-20 16-4 0 14z'), rot);
  const sheet = (inside, x = 0, y = 0, s = 1) => at(x, y, s, p(K.white, 'M-32-44h46l18 18v66q0 4-4 4h-60q-4 0-4-4v-80q0-4 4-4z') + p(LI, 'M14-44l18 18H18q-4 0-4-4z') + inside);
  const rows = (ys, x = -22, w = 44, f = LI) => ys.map(y => r(f, x, y, w, 5, 2.5)).join('');
  const cal = inside => r(K.white, -40, -34, 80, 76, 9) + p(K.red, 'M-40-14v-11q0-9 9-9h62q9 0 9 9v11z') + r(K.ink, -24, -44, 7, 18, 3.5) + r(K.ink, 17, -44, 7, 18, 3.5) + inside;
  const face = o => c('#2b1d18', 0, -14, 34) + c(S, 0, 2, 36) + p('#2b1d18', 'M-36-2q0-36 36-36t36 36q-14-16-28-17-24 0-44 17z') + o;
  // A body in movement: a head, a coloured body line, arms and legs.
  const body = (hx, hy, trunk, arms, legs, f = K.red) => l(K.navy, 10, legs) + l(S, 8, arms) + l(f, 17, trunk) + c(S, hx, hy, 11) + p('#2b1d18', `M${hx - 11} ${hy - 1}q-1-12 11-12t11 11q-10-5-22 1z`);
  const board = (f, s, size) => l(K.woodd, 4, 'M0-40l-26 22M0-40l26 22') + c(K.ink, 0, -40, 4) + r(f, -46, -20, 92, 46, 8) + l(K.white, 3, 'M-39-13h78v32h-78z') + T(K.white, 0, 11, size, s, 800, 'lang="fr"');
  const bowl = f => p(f, 'M-42 0h84q-2 38-34 40h-16Q-40 38-42 0z');
  const speaker = p(K.navy, 'M-40-14h16l24-22v72L-24 14h-16z');
  const drum = (f, inside) => r(K.white, -36, -44, 72, 88, 8) + r(LI, -36, -44, 72, 18, 8) + c(K.red, -24, -35, 4) + c(K.grey, -12, -35, 4) + r(K.pale, 4, -40, 24, 10, 3) + c(K.grey, 0, 9, 27) + c(f, 0, 9, 21) + inside;
  const tooth = Array.from({ length: 8 }, (_, i) => `<rect x="-8" y="-44" width="16" height="20" rx="4" fill="${K.navy}" transform="rotate(${i * 45})"/>`).join('');
  const compass = s => c(K.white, 0, 0, 44) + `<circle cx="0" cy="0" r="40" fill="none" stroke="${K.navy}" stroke-width="5"/>` + at(0, 0, 1, p(K.red, 'M0-19l8 19h-16z') + p(LI, 'M0 19l8-19h-16z'), { N: 0, E: 90, S: 180, O: 270 }[s]) + c(K.ink, 0, 0, 3.4) + [['N', 0, -28], ['E', 28, 0], ['S', 0, 28], ['O', -28, 0]].map(([t, x, y]) => (t === s ? T(K.red, x, y + 6, 17, t, 800) : T(K.grey, x, y + 4.5, 13, t, 700))).join('');
  const pie = (d, s) => c(K.white, 0, 0, 44) + c(LI, 0, 0, 38) + (d ? p(K.red, d) : c(K.red, 0, 0, 38)) + (s ? T(K.white, ...s, 700) : '');
  const watch = (d, m = '') => c(K.white, 0, 0, 44) + p('#ffd665', d) + `<circle cx="0" cy="0" r="41" fill="none" stroke="${K.navy}" stroke-width="6"/>` + l(K.ink, 5, 'M0 0v-26M0 0h18') + c(K.red, 0, 0, 4.5) + m;
  const tuft = (x, y) => l(K.leafd, 4, `M${x} ${y}l-5-10M${x} ${y}v-13M${x} ${y}l5-10`);
  return {
    // signs and things on paper
    opensign: () => board(K.leafd, 'OUVERT', 17.5), closedsign: () => board(K.deep, 'FERMÉ', 20), rentsign: () => r(K.woodd, -4, -10, 8, 56, 2) + r(K.red, -45, -40, 90, 48, 6) + T(K.white, 0, -9, 18, 'À LOUER', 800, 'lang="fr"'),
    stopsign: () => r(K.grey, -4, 20, 8, 28, 2) + p(K.white, 'M-18-46h36l26 26v24L18 30h-36L-44 4v-24z') + p(K.deep, 'M-16-41h32l23 23v20L16 25h-32L-39 2v-20z') + T(K.white, 0, -1, 19, 'ARRÊT', 800, 'lang="fr"'),
    freetag: () => at(0, 0, 1, p(K.leafd, 'M-44 0l26-28h56q6 0 6 6v44q0 6-6 6h-56z') + c(K.white, -26, 0, 5) + T(K.white, 13, 11, 30, '0 $', 800), -8),
    paper: () => sheet(rows([-22, -10, 2, 14, 26])), form: () => sheet([-26, -8, 10].map(y => r(K.white, -22, y, 44, 12, 3) + `<rect x="-22" y="${y}" width="44" height="12" rx="3" fill="${K.pale}" stroke="${K.teal}" stroke-width="2"/>`).join('') + r(K.leaf, -22, 29, 24, 9, 4), -8, 0, .94) + at(27, 18, .9, p(K.yel, 'M-5-34h10v50H-5z') + p(K.cream, 'M-5 16h10L0 28z') + p(K.ink, 'M-2 23h4L0 28z') + r(K.rose, -5, -40, 10, 8, 3), 24),
    signature: () => sheet(rows([-24, -13, -2]) + l(LI, 2, 'M-22 32h44') + l(K.blue, 3.6, 'M-20 27q8-20 11-8t8-2 5 8 9-9 5 8 10-3'), -6, 0, .94) + at(32, 0, .82, p(K.navy, 'M-5-34h10v48H-5z') + p(K.grey, 'M-5 14h10L0 28z'), 32),
    cv: () => sheet(r(K.mint, -24, -34, 24, 28, 3) + c(S, -12, -23, 6) + p(K.teal, 'M-22-6q1-11 10-11t10 11z') + T(K.navy, 14, -10, 17, 'CV', 800) + rows([4, 15, 26])),
    recipe: () => sheet(T(K.deep, 0, -20, 12, 'Recette', 800, 'lang="fr"') + rows([-10, 0, 10, 20], -8, 32) + [-7.5, 2.5, 12.5, 22.5].map(y => c(K.leaf, -18, y, 3.6)).join(''), -8, 0, .94) + at(32, 6, .92, l(K.wood, 6, 'M0 0v36') + e(K.wood, 0, -12, 10, 14), 12),
    nametag: () => r(K.red, -46, -32, 92, 66, 9) + T(K.white, 0, -14, 12, 'je m\'appelle', 700, 'lang="fr"') + r(K.white, -40, -8, 80, 34, 3) + T(K.navy, 0, 17, 25, 'Sam', 700),
    idcard: () => r(K.white, -46, -31, 92, 62, 8) + p(K.teal, 'M-46-17v-6q0-8 8-8h76q8 0 8 8v6z') + r(K.mint, -38, -10, 28, 34, 3) + c(S, -24, 0, 7.5) + p(K.navy, 'M-36 24q1-14 12-14t12 14z') + rows([-7, 4, 15], -2, 38), week: () => cal([0, 1, 2, 3, 4, 5, 6].map(i => r(i > 4 ? K.yel : K.mint, -36 + i * 10.4, -4, 8.6, 34, 2.5)).join('')), weekend: () => cal(r(K.yel, -33, -6, 30, 38, 5) + r(K.yel, 3, -6, 30, 38, 5) + T(K.ink, -18, 21, 22, 'S', 800) + T(K.ink, 18, 21, 22, 'D', 800)),
    calyes: () => cal(tick(0, 14, 1.25)), calnext: () => cal(p(K.teal, 'M-24 8H2V-4l24 18L2 32V20h-26z')), calback: () => cal(p(K.navy, 'M24 8H-2V-4l-24 18L-2 32V20h26z')),
    code: () => r(K.navy, -32, -46, 64, 92, 10) + r(K.pale, -24, -38, 48, 20, 4) + [-14, -5, 4, 13].map(x => c(K.navy, x + .5, -28, 3.2)).join('') + [0, 1, 2].map(y => [0, 1, 2].map(x => r(K.white, -24 + x * 17, -10 + y * 17, 14, 13, 3)).join('')).join(''),
    apps: () => r(K.ink, -29, -47, 58, 94, 11) + r(K.white, -24, -40, 48, 80, 5) + [K.red, K.yel, K.leaf, K.blue, K.rose, K.teal].map((f, i) => r(f, -18 + i % 2 * 20, -33 + Math.floor(i / 2) * 22, 16, 16, 4.5)).join('') + r(LI, -10, 33, 20, 3.5, 1.7),
    web: () => r(K.white, -46, -36, 92, 72, 7) + p(K.navy, 'M-46-20v-9q0-7 7-7h78q7 0 7 7v9z') + c(K.red, -37, -28, 3) + c(K.yel, -28, -28, 3) + c(K.leaf, -19, -28, 3) + c(K.blue, 0, 8, 21) + `<g fill="none" stroke="#fff" stroke-width="2.6"><ellipse cx="0" cy="8" rx="9" ry="21"/><path d="M-21 8h42M-18-3h36M-18 19h36"/></g>`,
    metro: () => l(K.red, 9, 'M-42 24h26L10-22h32') + [[-42, 24], [-16, 24], [-3, 1], [10, -22], [42, -22]].map(([x, y]) => c(K.white, x * .98, y, 7.5) + c(K.navy, x * .98, y, 4)).join(''),
    // doors, arrows, marks
    goout: () => r(K.navy, -44, -44, 46, 88, 3) + r(K.yel, -37, -37, 32, 81) + p(K.wood, 'M-37-37l20 9v72l-20 0z') + c(K.yel, -22, 6, 2.6) + p(K.red, 'M-6-9h24v-14L46 0 18 23V9H-6z'), comein: () => r(K.navy, -2, -44, 46, 88, 3) + r(K.yel, 5, -37, 32, 81) + p(K.wood, 'M37-37l-14 9v72h14z') + p(K.leafd, 'M-46-9h24v-14L6 0l-28 23V9h-24z'),
    swap: () => p(K.teal, 'M-42-26h48v-14l36 22L6 4v-14h-48z') + p(K.red, 'M42 26H-6v14l-36-22L-6-4v14h48z'), thumbup: () => r(K.blue, -42, -4, 18, 44, 4) + p(S, 'M-20 0q14-8 16-26 0-16 10-16 12 2 8 26h22q10 1 9 11l-6 32q-2 10-12 11h-32q-8 0-15-6z') + l('#c08457', 2.6, 'M22 0h20M20 12h19M18 24h18'),
    thumbdown: () => r(K.red, -42, -40, 18, 44, 4) + p(S, 'M-20 0q14 8 16 26 0 16 10 16 12-2 8-26h22q10-1 9-11l-6-32q-2-10-12-11h-32q-8 0-15 6z') + l('#c08457', 2.6, 'M22 0h20M20-12h19M18-24h18'),
    play: () => c(K.leafd, 0, 0, 42) + p(K.white, 'M-13-22q0-6 6-3l30 21q5 4 0 8l-30 21q-6 3-6-3z'), finish: () => r(K.woodd, -40, -46, 7, 92, 3) + [0, 1, 2, 3].map(y => [0, 1, 2, 3, 4].map(x => r((x + y) % 2 ? K.white : K.ink, -33 + x * 15, -42 + y * 14, 15.4, 14.4)).join('')).join(''),
    wide: () => r(K.white, -46, -20, 92, 40, 6) + p(K.teal, 'M-42 0l18-15v9h48v-9L42 0 24 15V6h-48v9z'), narrow: () => r(K.white, -13, -44, 26, 88, 6) + p(K.red, 'M-15 0l-14-13v8h-17V5h17v8zM15 0l14-13v8h17V5H29v8z'),
    round: () => c(K.red, 0, 0, 40) + e('#ff9376', -13, -15, 10, 7), square: () => r(K.blue, -37, -37, 74, 74, 3) + r('#7db6ea', -29, -29, 22, 9, 4), third: () => pie('M0 0V-38A38 38 0 0 1 32.9 19z'), halfpie: () => pie('M0-38a38 38 0 0 1 0 76z'), whole: () => pie(''),
    fullday: () => watch('M0-38a38 38 0 1 1-.1 0z'), halfday: () => watch('M0-38a38 38 0 0 1 0 76z'), moretime: () => watch('M0 0V-38A38 38 0 0 1 38 0z', c(K.leafd, 29, 29, 17) + l(K.white, 5, 'M29 20v18M20 29h18')),
    gauge: () => c(K.white, 0, 0, 44) + `<path d="M-29 21A36 36 0 1 1 29 21" fill="none" stroke="${LI}" stroke-width="9" stroke-linecap="round"/><path d="M15-33A36 36 0 0 1 29 21" fill="none" stroke="${K.red}" stroke-width="9" stroke-linecap="round"/>` + l(K.ink, 5, 'M0 0l19-15') + c(K.ink, 0, 0, 6) + T(K.navy, 0, 33, 13, 'km/h', 700),
    compassN: () => compass('N'), compassS: () => compass('S'), compassE: () => compass('E'), compassO: () => compass('O'), think: () => at(-14, 14, .6, who({ s: 1, t: K.teal })) + c(K.white, 9, -7, 4) + c(K.white, 15, -15, 5.5) + p(K.white, 'M8-22c-8-2-6-14 2-14 2-10 18-12 22-4 10-2 14 10 6 15-2 5-22 6-30 3z') + [17, 25, 33].map(x => c(K.teal, x, -30, 2.6)).join(''),
    // food
    bottle: () => r(K.leafd, -8, -46, 16, 24, 3) + r(K.red, -9, -47, 18, 9, 3) + p(K.leafd, 'M-8-26h16q2 10 9 14 4 3 4 9v42q0 8-8 8h-26q-8 0-8-8V-3q0-6 4-9 7-4 9-14z') + r(K.cream, -21, 4, 42, 22, 1) + r(K.leaf, -12, 11, 24, 7, 3), oil: () => r(K.woodd, -6, -47, 12, 10, 3) + p('#e9b81f', 'M-7-38H7q0 16 8 22 5 4 5 10v43q0 8-8 8h-24q-8 0-8-8V-6q0-6 5-10 8-6 8-22z') + r(K.white, -20, 3, 40, 26, 1) + e('#6f8f2a', -4, 16, 6, 8) + leafOf(8, 16, .55, 40, K.leafd),
    fruits: () => c(K.red, -18, -8, 17) + l(K.woodd, 4, 'M-18-24q1-8 6-12') + c(OR, 17, -6, 17) + p(K.yel, 'M-6-30q20 22 34 8 2-6-3-7-16 6-27-6z') + leafOf(20, -24, .5, 60) + bowl(K.blue) + r('#fff', -18, 38, 36, 6, 3), salad: () => leafOf(-24, 0, 1.1, -40, '#7cc58d') + leafOf(-6, -10, 1.3, -8) + leafOf(14, -8, 1.2, 25, '#7cc58d') + leafOf(28, 0, 1, 50) + c(K.red, 4, -4, 10) + c(K.red, -22, 0, 8) + bowl(K.white) + r(LI, -18, 38, 36, 6, 3),
    sugar: () => [[-22, 14, 0], [22, 14, 0], [0, -20, 0]].map(([x, y]) => at(x, y, 1, p(K.white, 'M0-20l22 10v22L0 24l-22-12v-22z') + p(LI, 'M0 2v22l-22-12v-22zM0 2z') + p('#e8eef0', 'M0 2l22-12v22L0 24z'))).join(''), icecream: () => p('#d99c4f', 'M-17 2h34L0 48z') + l('#b87a30', 2.4, 'M-11 4l16 30M11 4L-5 34M0 4l9 18M0 4l-9 18') + c(K.pink, -11, -8, 15) + c(K.cream, 11, -8, 15) + c('#7d4b2a', 0, -27, 15) + c(K.red, 3, -43, 5),
    corn: () => p(K.yel, 'M0-46q18 12 17 46-2 32-17 40-15-8-17-40-1-34 17-46z') + [-26, -14, -2, 10].map(y => [-8, 0, 8].map(x => c(K.gold, x, y, 2.6)).join('')).join('') + p(K.leafd, 'M-2 46Q-34 26-28-14q18 22 26 60z') + p(K.leaf, 'M2 46Q34 26 28-14 10 8 2 46z'), chocolate: () => at(0, 0, 1, r('#6b3a1f', -26, -44, 52, 88, 5) + [0, 1].map(x => [0, 1, 2].map(y => r('#8a4f2d', -21 + x * 22, -39 + y * 19, 20, 16, 3)).join('')).join('') + p(K.red, 'M-29 14l8 5 8-5 9 5 8-5 9 5 8-5 8 5v29h-58z') + r(K.cream, -18, 26, 36, 9, 3), 14),
    pasta: () => e(K.white, 0, 14, 46, 26) + e(LI, 0, 12, 34, 17) + l('#f2c14e', 5, 'M-26 12q8-16 18-4t14-6 16 8M-22 18q10-14 22-2t20-6M-14 2q12-14 26 2') + e(K.deep, 0, 0, 15, 8) + leafOf(3, -6, .5, 20) + c(K.red, -6, -2, 4), croissant: () => at(0, 4, 1, p('#d98a2b', 'M-46 18q-2-46 46-48 48 2 46 48-3 6-9 1-10-20-37-20t-37 20q-6 5-9-1z') + p('#eeb25a', 'M-14-26q14-6 28 0L10 0H-10zM-20-23l6 24-12 5-12-14q7-10 18-15zM20-23l-6 24 12 5 12-14q-7-10-18-15z')),
    tomato: () => e(K.red, 0, 8, 40, 34) + e('#ff9376', -16, -4, 9, 6) + p(K.leafd, 'M0-20l-24-8 14 13-8 11 14-7 4 13 4-13 14 7-8-11 14-13z') + l(K.leafd, 5, 'M0-22q0-10 6-16'), chili: () => p(K.red, 'M-24-24q18-14 26 4 8 34 40 44-6 8-24 4-34-8-40-38z') + p('#ff9376', 'M-10-20q8 24 22 36-16-6-24-28z') + l(K.leafd, 7, 'M-18-26q-4-12-16-14') + p(K.leafd, 'M-30-20q8-14 28-8-8 2-10 8-10-2-18 0z'), mixbowl: () => at(8, -14, 1, l(K.grey, 5, 'M0-2v-28') + `<g fill="none" stroke="${K.grey}" stroke-width="3.4"><ellipse cx="0" cy="14" rx="12" ry="18"/><ellipse cx="0" cy="14" rx="4.5" ry="18"/></g>` + r(K.red, -4, -36, 8, 22, 4), 22) + p(K.cream, 'M-36 2q10-8 20-2t18-2 34 4v6h-72z') + bowl(K.teal) + l(K.mint, 4, 'M-28 14q3 12 12 18'),
    addbowl: () => c(K.cream, -8, -22, 6) + c(K.red, 10, -32, 6) + c(K.leaf, -2, -38, 5) + p(K.cream, 'M-36 2q18-9 36-3t36 3v6h-72z') + bowl(K.red) + c(K.white, 28, 26, 16) + l(K.leafd, 6, 'M28 17v18M19 26h18'), picnic: () => l(K.woodd, 6, 'M-26-6q0-34 26-34t26 34') + r(K.wood, -40, -8, 80, 46, 7) + l(K.woodd, 3, 'M-40 8h80M-40 22h80M-20-8v46M0-8v46M20-8v46') + p(K.red, 'M-34-10h42l-8 24q-14 6-26 0z') + c(K.white, -18, -2, 3) + c(K.white, -6, 4, 3), dish: () => r(LI, -46, 24, 92, 7, 3.5) + p(K.grey, 'M-38 22q0-40 38-42 38 2 38 42z') + p('#d5dee2', 'M-28 16q2-24 22-28-12 12-12 28z') + c(K.navy, 0, -24, 6),
    // the house
    radiator: () => [-32, -16, 0, 16, 32].map(x => r(K.white, x - 6, -14, 12, 54, 6)).join('') + r(LI, -40, -4, 80, 5) + r(LI, -40, 26, 80, 5) + [-22, 0, 22].map(x => l(K.red, 5, `M${x}-22q-7-6 0-12t0-12`)).join(''), oven: () => r(K.white, -40, -44, 80, 88, 7) + r(K.navy, -33, -14, 66, 48, 5) + r(OR, -27, -8, 54, 36, 3) + e(K.wood, 0, 17, 18, 8) + l(K.grey, 2.5, 'M-27 24h54') + l(K.grey, 5, 'M-26-20h52') + [-26, -9, 9, 26].map(x => c(K.ink, x, -33, 4.6)).join(''),
    microwave: () => r(K.grey, -47, -30, 94, 60, 7) + r(K.navy, -40, -22, 58, 44, 4) + e(K.yel, -11, 12, 20, 5) + e(K.red, -11, 5, 12, 8) + r(K.pale, 24, -22, 16, 10, 2) + [0, 1, 2].map(y => c(K.white, 28, -4 + y * 9, 2.8) + c(K.white, 37, -4 + y * 9, 2.8)).join(''), washer: () => drum(K.blue, p('#aad3f7', 'M-20 10q8-8 14 0t14 0 12 0q-2 19-20 20-18-1-20-20z') + c(K.white, -7, 3, 3) + c(K.white, 5, -1, 2.4)), dryer: () => drum(OR, [-9, 0, 9].map(x => l(K.white, 3.4, `M${x} 21q-6-6 0-12t0-12`)).join('')),
    circus: () => l(K.woodd, 4, 'M0-30v-14') + p(K.red, 'M0-46l20 7-20 7z') + p(K.white, 'M-40-2h80v38h-80z') + p(K.red, 'M-40-2h16v38h-16zM-8-2H8v38H-8zM24-2h16v38H24z') + p(K.red, 'M0-32Q-16-10-46-2q0 8 8 8t8-8q0 8 7.500 8t7.500-8q0 8 7.500 8T0-2q0 8 7.500 8T15-2q0 8 7.500 8T30-2q0 8 8 8t8-8Q16-10 0-32z') + p(K.white, 'M0-32Q-10-10-15-2q0 8 7.500 8T0-2q0 8 7.500 8T15-2Q10-10 0-32z') + p(K.navy, 'M0 8q-11 12-13 28h26Q11 20 0 8z'),
    kite: () => l(K.navy, 3, 'M-14 24q-14 6-8 13t-10 9') + p(K.yel, 'M-26 30l10 5-9 7zM-24 40l-12-2 6 11z') + p(K.red, 'M14-46L42-12 14-6z') + p(K.yel, 'M14-46l-28 28 28 12z') + p(K.teal, 'M42-12L-14 26 14-6z') + p(K.blue, 'M-14-18l28 12-28 32z') + l(K.white, 2.5, 'M14-46L-14 26M-14-18L42-12'),
    basement: () => p(K.leafd, 'M-48 8h96v6h-96z') + p(K.red, 'M-34-20L0-46l34 26z') + r(K.cream, -28, -20, 56, 30) + r(K.mint, -18, -12, 13, 12, 1) + r(K.woodd, 6, -13, 12, 23, 1) + r(K.woodd, -48, 14, 96, 32) + r(K.yel, -28, 14, 56, 26) + l(K.woodd, 3, 'M12 14v5h7v6h7v7') + r(K.navy, -20, 26, 16, 14, 2), balcony: () => r(K.wood, -46, -46, 92, 92, 3) + r(K.navy, -20, -34, 40, 46, 2) + r(K.mint, -16, -30, 15, 42) + r(K.mint, 1, -30, 15, 42) + r(K.white, -38, 12, 76, 6, 2) + [-34, -22, -10, 2, 14, 26].map(x => r(K.white, x, 16, 5, 22)).join('') + r(K.white, -42, 36, 84, 7, 2) + leafOf(-29, 6, .6, -20) + leafOf(29, 6, .6, 20),
    floorboards: () => p(K.wood, 'M-28-20h56l20 56h-96z') + l(K.woodd, 2.6, 'M-14-20l-10 56M0-20v56M14-20l10 56M-33-6h22M-7 8H7M13-4h20M-42 18h20') + r(K.pale, -46, -44, 92, 24), wrench: () => at(0, 0, 1, r(K.grey, -7, -22, 14, 66, 6) + p(K.grey, 'M-20-28q0-14 12-18v16h16v-16q12 4 12 18 0 16-20 18-20-2-20-18z') + c('#fff', 0, 36, 3.6), 38), gear: () => tooth + c(K.navy, 0, 0, 32) + c(K.white, 0, 0, 13), spray: () => p(K.teal, 'M-20 0q0-10 10-14h12q10 4 10 14v38q0 6-6 6h-20q-6 0-6-6z') + r(K.white, -16, 10, 24, 18, 3) + r(K.ink, -9, -22, 12, 10) + p(K.red, 'M-22-40h28q6 2 6 10v8h-18l-4 10h-6l2-10h-8z') + [[24, -38], [36, -44], [36, -30], [46, -38], [27, -26], [44, -22]].map(([x, y]) => c(K.blue, x, y, 3)).join(''),
    // weather, sea, land
    weather: () => c(K.yel, 14, -20, 19) + p(K.white, 'M-30 16c-18 0-19-24-2-26 1-20 28-26 36-10 14-9 32 0 29 16 15 3 13 20-2 20z') + [-20, 0, 20].map(x => l(K.blue, 5, `M${x} 26l-5 14`)).join(''), thermo: () => r(K.white, -13, -46, 26, 70, 13) + c(K.white, 0, 26, 20) + r(K.red, -5, -18, 10, 44, 4) + c(K.red, 0, 26, 13) + [-34, -24, -14, -4].map(y => r(K.navy, 16, y, 12, 3, 1.5)).join(''),
    beach: () => c(K.yel, -28, -30, 12) + p(K.blue, 'M-48 14h96v14h-96z') + p('#f2d08a', 'M-48 24q48-10 96 0v20h-96z') + l(K.woodd, 5, 'M14-24l-8 58') + p(K.red, 'M-22-14q6-34 40-30 32 6 26 40-10-8-20-4-10-10-22-6-10-6-24 0z') + p(K.white, 'M2-10q0-24 16-34 12 14 6 36-10-8-22-2z'), river: () => p(K.leaf, 'M-46-30h92v74h-92z') + p(K.leafd, 'M-46-30l18-14 18 14 20-16 20 16 16-10v10z') + p(K.blue, 'M-2-30h8q12 16-4 30t10 44h-40q-14-26 8-42t18-32z') + l(K.white, 2.6, 'M-6 26q6-5 12 0M-14 12q5-4 10 0'), bridge: () => p(K.blue, 'M-48 26h96v18h-96z') + l(K.deep, 6, 'M-24-34v66M24-34v66') + l(K.deep, 3.4, 'M-48-2q18-8 24-30 24 38 48 0 6 22 24 30') + l(K.deep, 2.4, 'M-12-18v22M0-13v17M12-18v22') + r(K.ink, -48, 4, 96, 8, 1) + l(K.white, 2.6, 'M-38 36q6-5 12 0M22 36q6-5 12 0'),
    boat: () => p(K.white, 'M-26-22h50l6 20h-62z') + [-20, -7, 6].map(x => r(K.blue, x, -15, 9, 7, 1.5)).join('') + r(K.red, 0, -42, 12, 20, 2) + p(K.navy, 'M-46-2h92l-12 28h-66q-10-6-14-28z') + l(K.white, 3, 'M-38 8h74') + p(K.blue, 'M-48 24q12-8 24 0t24 0 24 0 24 0v18h-96z'), trail: () => p(K.leaf, 'M-46-10h92v54h-92z') + p('#efd3a0', 'M4-10h6q14 16-8 26t18 28h-44q-14-18 12-28T4-10z') + [[-32, -12, .9], [30, -10, .75], [34, 18, .8]].map(([x, y, s]) => at(x, y, s, r(K.woodd, -3, 6, 6, 12) + p(K.leafd, 'M0-36l19 44h-38z'))).join(''), cabin: () => p(K.leafd, 'M-48 36h96v8h-96z') + r(K.wood, -32, -8, 64, 46) + l(K.woodd, 2.6, 'M-32 2h64M-32 13h64M-32 24h64') + p(K.navy, 'M-42-6L0-40 42-6z') + r(K.woodd, 14, -38, 9, 18) + r(K.navy, -8, 12, 16, 26, 1) + r(K.yel, 15, 8, 11, 11, 1) + r(K.yel, -26, 8, 11, 11, 1),
    drysoil: () => c(K.yel, 0, -26, 16) + p(K.wood, 'M-46 2h92v42h-92z') + l(K.woodd, 3.4, 'M-46 16l18 4 8-18M-28 20l6 24M-22 32l24-6-4-24M2 26l10 18M2 26l22-4 6-20M24 22l22 8M24 22l4 22'), 
    // on the road
    ambulance: () => p(K.white, 'M-46-24h58v-8h0v8q18 0 24 10l10 14v24h-92z') + r(K.red, -46, 4, 92, 7) + r(K.blue, -2, -33, 16, 9, 3) + p(K.pale, 'M16-18h10q5 0 8 6l5 9H16z') + p(K.red, 'M-27-19h8v6h6v8h-6v6h-8v-6h-6v-8h6z') + c(K.ink, -26, 25, 10) + c(K.ink, 26, 25, 10) + c(K.grey, -26, 25, 4) + c(K.grey, 26, 25, 4), busstop: () => r(K.grey, -34, -30, 6, 76, 2) + c(K.blue, -31, -30, 17) + r(K.white, -40, -39, 18, 13, 3) + r(K.blue, -37, -36, 12, 5, 1) + c(K.white, -36, -24, 2.4) + c(K.white, -26, -24, 2.4) + r(K.navy, -6, -22, 52, 7, 2) + r(K.pale, 0, -15, 40, 46) + l(K.navy, 4, 'M0-15v60M40-15v60') + r(K.wood, 6, 18, 28, 6, 2) + l(K.woodd, 3, 'M10 24v20M30 24v20'), gaspump: () => r(K.red, -34, -42, 46, 82, 6) + r(K.white, -26, -34, 30, 22, 3) + T(K.navy, -11, -17, 15, '$', 800) + r(K.ink, -40, 38, 58, 7, 2) + p(K.white, 'M-11-6q12 14 12 20t-12 9-12-9 12-20z') + l(K.ink, 5, 'M12-10h8q6 0 6 8v22q0 8 7 8t7-8v-34l-12-12'),
    crosswalk: () => r('#56656d', -46, -40, 92, 84, 5) + [-38, -21, -4, 13, 30].map(x => p(K.white, `M${x} 36l${2 + x * -.1} -30h9l${1 + x * .03} 30z`)).join('') + at(0, -14, .62, c(K.yel, 0, -28, 9) + l(K.yel, 9, 'M0-14v20M0 4l-10 22M0 4l12 20M0-10l-14 12M0-10l14 10')), barrel: () => r(K.navy, -28, -42, 56, 84, 8) + r('#2c6b8d', -32, -20, 64, 6, 3) + r('#2c6b8d', -32, 14, 64, 6, 3) + p(K.ink, 'M0-10q12 13 12 18t-12 8-12-8 12-18z') + c(K.white, 0, 2, 0),
    // animals
    dog: () => p(K.woodd, 'M-26-28q-20-2-20 20 0 18 12 20l12-14zM26-28q20-2 20 20 0 18-12 20L22-2z') + c(K.wood, 0, -4, 31) + e(K.cream, 0, 12, 19, 16) + e(K.ink, 0, 3, 7, 5) + l(K.ink, 2.8, 'M0 8v6q-6 6-11 1M0 14q6 6 11 1') + p(K.rose, 'M-5 17h10v6q-1 6-5 6t-5-6z') + c(K.ink, -12, -9, 4) + c(K.ink, 12, -9, 4), moose: () => p(K.gold, 'M-12-20q-8-2-14-6l-18 2q-4-14-2-22l9 9 3-13 9 12 7-10 4 15q4 6 7 8zM12-20q8-2 14-6l18 2q4-14 2-22l-9 9-3-13-9 12-7-10-4 15q-4 6-7 8z') + p(K.woodd, 'M-15-22h30l4 32q2 30-19 32-21-2-19-32z') + e('#6d3d20', 0, 30, 18, 13) + c(K.ink, -8, 28, 2.6) + c(K.ink, 8, 28, 2.6) + c(K.white, -9, -6, 4.4) + c(K.white, 9, -6, 4.4) + c(K.ink, -9, -6, 2.4) + c(K.ink, 9, -6, 2.4),
    wolf: () => p(K.grey, 'M-34-44l22 16h24l22-16 2 36q-2 12-12 18L0 44l-24-34q-10-6-12-18z') + p(K.white, 'M-30 0q14-2 18 12L0 40l12-28q4-14 18-12-2 8-8 11L0 44l-22-33q-6-3-8-11z') + p(K.navy, 'M-29-34l12 10-10 8zM29-34L17-24l10 8z') + e(K.ink, 0, 35, 6, 5) + p(K.yel, 'M-20-8l12 4-10 3zM20-8L8-4l10 3z') + c(K.ink, -14, -4, 2) + c(K.ink, 14, -4, 2), squirrel: () => p(K.deep, 'M10 40q34 2 34-34 0-40-28-42-18 2-14 18 14-6 16 10 0 14-18 22z') + p(K.wood, 'M-30 42q-4-40 18-46 20 2 20 46z') + c(K.wood, -16, -14, 16) + p(K.wood, 'M-22-36l10 12-14 4z') + c(K.ink, -21, -16, 3) + c(K.ink, -32, -10, 2.4) + e(K.woodd, -32, 14, 8, 9) + r('#6d3d20', -40, 4, 16, 6, 3) + p(K.cream, 'M-24 40q-2-24 10-28 8 6 8 28z'),
    whale: () => p(K.navy, 'M-46 8q2-32 38-32 26 0 34 18 3 6 7 2 1-8-2-14-8-1-11-10 11-3 17 5 5-9 13-9 1 12-7 17 5 40-39 45-50 2-50-22z') + p(K.pale, 'M-45 10q20 8 44 6-10 14-24 14-16-4-20-20z') + c(K.white, -28, -4, 4) + c(K.ink, -28, -4, 2) + l(K.blue, 4, 'M-12-28v-10M-12-38q-8-8-14 0M-12-38q8-8 14 0'),
    // people
    baby: () => c(S, 0, 2, 38) + p('#2b1d18', 'M-6-34q4-14 14-8-8 2-4 8z') + c(S, -38, 4, 7) + c(S, 38, 4, 7) + c(K.ink, -14, 0, 4) + c(K.ink, 14, 0, 4) + c('#e88f7a', -23, 12, 5) + c('#e88f7a', 23, 12, 5) + e(K.blue, 0, 17, 12, 8) + c(K.yel, 0, 17, 5), boss: () => who({ s: 0, t: K.navy, h: '#5b3a22' }) + p(K.white, 'M-12 6L0 24 12 6 6 2H-6z') + p(K.red, 'M-4 9h8l3 30-7 8-7-8z'), interview: () => at(-25, 2, .62, who({ s: 2, t: K.red, st: 'long' })) + at(26, 2, .62, who({ s: 0, t: K.navy, talk: 1 })) + r(K.wood, -48, 28, 96, 10, 3) + p(K.white, 'M-8 20h22l3 8h-28z') + at(6, -38, .34, O.bubble()),
    bald: () => who({ s: 0, st: 'bald', t: K.leafd }), thief: () => who({ s: 0, st: 'bald', t: '#3a4a52' }) + p(K.ink, 'M-26-38q26-10 52 0l0 12q-14 6-22-1h-8q-8 7-22 1z') + c(K.white, -10, -32, 4) + c(K.white, 10, -32, 4) + c(K.ink, -10, -32, 2) + c(K.ink, 10, -32, 2) + p(K.ink, 'M-25-42q-2-22 25-22t25 22q-24-8-50 0z') + [12, 26, 40].map(y => l(K.white, 5, `M${-30 - y / 4} ${y}h${60 + y / 2}`)).join(''), 
    angry: () => face(l(K.ink, 5, 'M-22-10l15 6M22-10L7-4') + c(K.ink, -13, 4, 4) + c(K.ink, 13, 4, 4) + l(K.ink, 4.5, 'M-13 25q13-12 26 0') + p(K.red, 'M-40-34l8 4-4-10 9 5-1-10 7 8-6 12-12 0z')), scared: () => face(c(K.white, -13, 0, 8) + c(K.white, 13, 0, 8) + c(K.ink, -13, 1, 3.4) + c(K.ink, 13, 1, 3.4) + e('#7d2418', 0, 23, 8, 10) + l(K.ink, 3, 'M-22-14l12-4M22-14l-12-4')), laugh: () => face(l(K.ink, 4.5, 'M-21 0q7-8 14 0M7 0q7-8 14 0') + p('#7d2418', 'M-18 10h36q-2 20-18 20T-18 10z') + p(K.white, 'M-15 10h30v5h-30z') + p('#7fc4f0', 'M-27 2q-7 10 0 13 7-3 0-13zM27 2q-7 10 0 13 7-3 0-13z')), cry: () => face(l(K.ink, 4.5, 'M-21 0q7 6 14 0M7 0q7 6 14 0') + l(K.ink, 4.5, 'M-11 24q11-10 22 0') + p('#5fa6e3', 'M-17 5h8v26q-4 5-8 0zM9 5h8v26q-4 5-8 0z')), worried: () => face(l(K.ink, 4, 'M-22-10l13-5M22-10L9-15') + c(K.ink, -13, 0, 4) + c(K.ink, 13, 0, 4) + l(K.ink, 4.5, 'M-13 22q6-6 13 0t13 0') + p('#7fc4f0', 'M30-18q-8 11 0 15 8-4 0-15z')), proud: () => face(l(K.ink, 4.5, 'M-20-2q6 6 13 0M7-2q6 6 13 0M-14 15q14 14 28 0') + at(0, -40, .34, O.star ? O.star() : '')), throat: () => who({ s: 1, sad: 1, t: K.leaf }) + e(K.red, 0, 1, 8, 9) + l('#ff9376', 3, 'M-15-1q-5 4 0 9M15-1q5 4 0 9'), voice: () => at(-14, 14, .68, who({ s: 2, st: 'curly', t: K.yel, talk: 1 })) + l(K.red, 5, 'M14-20q8 9 0 18M23-27q14 16 0 32M32-34q20 23 0 46'),
    fall: () => body(-20, 4, 'M-12 14L14 20', 'M-10 12l-22 20M-8 14l-4-26', 'M14 20l18-22M14 20l26-4', K.red) + e(K.blue, 4, 42, 40, 5) + l(K.white, 4, 'M24-34l6-8M36-30l8-6M-34-14l-8-4'), run: () => body(12, -34, 'M6-18L-4 8', 'M6-18l20 8 8-10M6-18l-20 4-4 16', 'M-4 8l18 12-4 22M-4 8l-14 16-20 0', K.teal) + l(K.white, 4, 'M-46-16h14M-48-4h12M-44 8h8'), jump: () => body(0, -34, 'M0-20V2', 'M0-18l-24-14M0-18l24-14', 'M0 2l-20 10 4 16M0 2l20 10-4 16', K.leaf) + e(K.navy, 0, 44, 26, 4), yoga: () => body(0, -34, 'M0-18V10', 'M0-16l-20 12 -10 18M0-16l20 12 10 18', 'M0 14l-30 6 32 10M0 14l30 6-32 10', K.rose) + r(K.leafd, -46, 34, 92, 8, 4), sit: () => l(K.woodd, 7, 'M-22-26v68M-22 12h36v30') + body(-4, -32, 'M-6-16L-8 8', 'M-6-14l18 14 8-2', 'M-6 10h26v30', K.blue),
    // sound, health, school, shop
    loud: () => speaker + l(K.red, 6, 'M12-14q8 14 0 28M23-24q15 24 0 48M34-34q22 34 0 68'), hush: () => speaker + l(K.red, 7, 'M14-14l28 28M42-14L14 14'), syringe: () => at(0, 0, 1, r(K.white, -11, -24, 22, 48, 3) + r(K.leaf, -11, 0, 22, 24, 3) + l(K.grey, 2, 'M-11-14h8M-11-4h8M-11 6h8') + r(K.navy, -4, -42, 8, 20) + r(K.navy, -13, -47, 26, 7, 3) + r(K.navy, -15, -27, 30, 6, 3) + r(K.grey, -4, 24, 8, 6) + r(K.grey, -1.4, 30, 2.8, 18), 45), cigarette: () => at(0, 10, 1, r(K.white, -20, -6, 60, 12, 2) + r(OR, -44, -6, 26, 12, 2) + r(K.red, 36, -6, 8, 12, 2), -14) + l(K.grey, 4.5, 'M40-10q-8-8 0-16t0-18'), flask: () => p(K.white, 'M-12-42h24v26l26 48q4 12-10 12h-56q-14 0-10-12l26-48z') + p(K.leaf, 'M-22 8h44l13 25q3 8-6 8h-58q-9 0-6-8z') + c(K.white, -8, 22, 5) + c(K.white, 10, 28, 4) + c(K.white, 4, 14, 3) + r(K.navy, -16, -46, 32, 7, 3), sums: () => r(K.white, -44, -44, 88, 88, 12) + l(K.red, 8, 'M-24-36v24M-36-24h24M12-24h24') + l(K.blue, 8, 'M-33 15l18 18M-15 15l-18 18M12 24h24') + c(K.blue, 24, 13, 4.6) + c(K.blue, 24, 35, 4.6),
    briefcase: () => l(K.woodd, 7, 'M-16-22v-10q0-6 6-6h20q6 0 6 6v10') + r(K.wood, -44, -24, 88, 62, 9) + p(K.woodd, 'M-44-15q0-9 9-9h70q9 0 9 9v15q-22 12-44 12T-44 0z') + r(K.yel, -8, 4, 16, 13, 3), backpack: () => l(K.navy, 6, 'M-12-34q0-12 12-12t12 12') + p(K.red, 'M-32-6q0-30 32-30t32 30v40q0 10-10 10h-44q-10 0-10-10z') + p(K.deep, 'M-24 14h48v20q0 6-6 6h-36q-6 0-6-6z') + r(K.yel, -6, 11, 12, 8, 2) + l(K.deep, 4, 'M-22-8h44') + r(K.leaf, -40, 6, 10, 28, 5) + r(K.leaf, 30, 6, 10, 28, 5), pocket: () => r(K.blue, -46, -46, 92, 92, 6) + p('#2f73b5', 'M-28-18h56v42L0 40l-28-16z') + l(K.yel, 2.6, 'M-23-12h46v33L0 34l-23-13z') + r(K.leaf, -12, -34, 26, 20, 2) + l(K.yel, 2.6, 'M-46-34h92'), magnet: () => p(K.red, 'M-38-38h24v38q0 14 14 14t14-14v-38h24V2q-2 36-38 38Q-36 38-38 2z') + r(K.white, -38, -42, 24, 15, 1) + r(K.white, 14, -42, 24, 15, 1), snowshoe: () => [-19, 19].map(x => at(x, 0, 1, p(K.wood, 'M0-46q16 2 16 30 0 34-12 52l-4 10-4-10q-12-18-12-52 0-28 16-30z') + p(K.cream, 'M0-39q10 3 10 23 0 26-10 42-10-16-10-42 0-20 10-23z') + l(K.wood, 2, 'M-9-22L9-6M9-22L-9-6M-9-2L8 14M9-2L-8 14') + r(K.deep, -9, -8, 18, 9, 3), x / 3)).join(''), compost: () => p(K.leafd, 'M-34-20h68l-7 60q-1 5-6 5h-42q-5 0-6-5z') + r(K.leaf, -39, -30, 78, 12, 5) + c(K.white, 0, 13, 17) + leafOf(-3, 12, .75, -18) + leafOf(6, 18, .5, 40) + l(OR, 5, 'M-22-34q10-10 22-4') + c(K.red, 14, -36, 8), dirty: () => O.shirt() + [[-10, 4, 9], [12, 18, 7], [6, -4, 5], [-6, 24, 5]].map(([x, y, q]) => c('#7a4a26', x, y, q)).join(''), charger: () => r(K.white, -36, -44, 46, 88, 7) + r(K.navy, -28, -36, 30, 20, 3) + p(K.yel, 'M-10-8l-14 24h10l-4 18 16-26h-10z') + l(K.ink, 5, 'M10 4h8q8 0 8 9v12q0 8 7 8t7-8V-2') + r(K.ink, 33, -20, 14, 18, 4) + r(K.ink, 35, -27, 3, 8) + r(K.ink, 42, -27, 3, 8), locker: () => [-31, 0, 31].map((x, i) => r([K.blue, K.red, K.blue][i], x - 14, -46, 28, 92, 3) + l(K.white, 2.4, `M${x - 7}-34h14M${x - 7}-28h14M${x - 7}-22h14`) + c(K.white, x + 7, 2, 2.6)).join(''),
  };
};
export const CARD_WORDS = `toaster sand|un grille-pain
coffeemaker sand|une cafetière
cookie sand|un biscuit
mushroom leaf|un champignon
pizza sun|une pizza
pastry sand|une pâtisserie
drawer sand|un tiroir
tablet blue|une tablette
ladder sand|une échelle
jar teal|un bocal|un pot
breakfast sun|un petit-déjeuner
menu sand|un menu
mattress blue|un matelas
laundry blue|le linge|la lessive
harbour blue|un port
fountain blue|une fontaine
terrace leaf|une terrasse
mechanic sand|un mécanicien
gardener leaf|un jardinier
sauce sun|une sauce
leather sand|le cuir
elephant leaf|énorme|gros
canyon sand|profond
escalator sand|un escalator
warehouse sand|un entrepôt
dam blue|un barrage
sewing sand|coudre
plastic blue|le plastique
pillow blue|mou
court sand|un tribunal
soldier sand|une guerre
sofa sand|un canapé
corn sun|du maïs
locker sand|un casier
clock sand|une horloge
frame sand|un cadre
parcel sand|un carton
tower blue|haut
stone sand|dur
fruits leaf|un aliment|alimentaire
salad leaf|sain|un régime
sock teal|une paire
factory sand|fabriquer|produire
armchair sand|confortable|le confort
stamp sand|collectionner
recycle leaf|recycler
slow leaf|la lenteur
tv sand|une émission
opensign sand|ouvert|ouvrir|une ouverture|une réouverture
closedsign sand|fermé|fermer|une fermeture
rentsign blue|à louer|louer
stopsign sand|arrêter|cesser|s'arrêter
freetag sun|gratuit|gratuitement|la gratuité
paper teal|un document|un papier|une page|un article
form blue|un formulaire|remplir|une inscription|s'inscrire|une candidature|postuler
signature sand|signer
cv blue|le CV
recipe sand|une recette
nametag sand|s'appeler|un nom|un prénom|le nom|le prénom
idcard teal|un permis|un abonnement|un membre|un citoyen|la carte d'assurance maladie
week sand|une semaine|la semaine|un horaire|l'horaire|la semaine dernière|un jour ouvrable
weekend sun|la fin de semaine|une fin de semaine
calyes leaf|disponible|libre|confirmer|une confirmation|une réservation|réserver
calnext sun|demain|le lendemain|reporter|repousser|prochain|la semaine prochaine
calback sand|hier|la veille|autrefois
code sun|un code
apps blue|une application
web blue|en ligne|un site|numérique
metro sand|la ligne|une ligne|une correspondance
goout teal|sortir|partir|quitter|repartir|démissionner
comein sand|arriver|venir|une arrivée|accueillir
swap leaf|changer|un échange|échanger|remplacer|modifier|transformer
thumbup sand|d'accord|un avantage|accepter|recommander|positif
thumbdown teal|un inconvénient|mauvais|pire|critiquer
play sun|commencer|un début
finish red|finir|terminer
wide teal|large|élargir
narrow teal|étroit|serré
round teal|rond
square sand|carré
third teal|un tiers
halfpie teal|une moitié
whole teal|entier|total
fullday teal|à temps plein
halfday teal|à temps partiel|le temps partiel
moretime sand|le temps supplémentaire|les heures supplémentaires
gauge sand|une vitesse|la rapidité|vite|rapidement
compassN sand|le nord
compassS sand|le sud
compassE sand|l'est
compassO sand|l'ouest
think sand|je pense que|à mon avis|selon moi|réfléchir|imaginer|une opinion|croire|penser
bottle sand|une bouteille
oil teal|de l'huile
fruits sun|les fruits|un fruit
salad teal|l'entrée|une salade
sugar blue|le sucre|sucré
icecream teal|la crème glacée|un dessert
corn teal|le blé d'Inde
chocolate sun|du chocolat
pasta red|des pâtes
croissant teal|un croissant
tomato sun|une tomate
chili sand|épicé
mixbowl sand|mélanger
addbowl teal|ajouter
picnic leaf|un pique-nique
dish red|un plat|servir|un serveur|la nourriture
radiator sand|chauffé
oven sand|le four
microwave sun|un micro-ondes|réchauffer
washer sand|la laveuse|laver
dryer blue|la sécheuse
basement sand|le sous-sol
balcony blue|un balcon
floorboards teal|un plancher
wrench sun|la réparation|une rénovation|installer|un technicien|une panne|régler|réparer
gear sun|fonctionner|un système|automatique
spray sun|nettoyer|un nettoyage|propre
weather teal|la météo|quel temps fait-il ?
thermo blue|un degré
beach teal|le congé|une plage
river sand|une rivière|un fleuve
bridge sun|un pont
boat sand|un bateau|le traversier|une croisière
trail blue|un sentier|une piste
cabin blue|un chalet|une cabane
drysoil blue|une sécheresse|sec
ambulance sand|l'urgence|une ambulance
busstop sun|l'arrêt d'autobus|un arrêt
gaspump sand|l'essence
crosswalk sand|un passage piéton|traverser
barrel sand|le pétrole
dog blue|un chien
moose leaf|un orignal
wolf blue|un loup
squirrel leaf|un écureuil
whale sand|une baleine
baby teal|un bébé
boss sand|le patron|le gérant|l'employeur|un directeur|un chef|diriger
interview sand|l'entrevue
bald teal|chauve
thief sand|un voleur|voler
angry teal|fâché|la colère
scared blue|la peur|craindre
laugh teal|drôle|amusant
cry sand|pleurer
worried sand|inquiet
proud leaf|fier
throat sand|la gorge
voice teal|une voix
fall sand|tomber|glissant
run sun|courir|se dépêcher
jump sand|sauter
yoga blue|le yoga
sit sand|s'asseoir|assis
loud sand|le bruit|sonore|audio
hush sand|tranquille|calme|silencieux|se taire
syringe sand|un vaccin
cigarette blue|fumer
flask sun|la science
sums sand|les mathématiques
briefcase teal|l'emploi
backpack leaf|une randonnée
pocket sand|une poche
magnet sand|attirer
snowshoe blue|une raquette
compost sand|le compost
dirty teal|sale
charger sand|une borne
locker sand|un vestiaire
moon navy|tard
clock teal|l'heure|ponctuel|maintenant
hurry red|en retard
film sand|le cinéma|une séance
frame teal|le musée|une peinture|une œuvre
two sun|se retrouver
two leaf|un colocataire
pie leaf|un morceau|une partie
apple leaf|frais
seller sand|vendre|le comptoir|un caissier
hot sand|chaud
cold teal|froid
parcel sand|un objet|déposer
truck blue|livrer|transporter|déplacer
dunno sand|oublier|ignorer|un oubli
house leaf|un logement|rester|rentrer|un domicile|une résidence|chez|se sentir chez soi|habiter
sofa leaf|meublé
p4 sand|une personne|quelqu'un
group sun|un groupe|le personnel|un participant|un comité|une association
crowd sun|un public
cook sand|préparer
knife blue|couper
mug teal|une tasse
glass teal|un verre
pencil sand|les devoirs
pen sun|écrire
kids leaf|garder
party sun|inviter
gift pink|une surprise|offrir|donner
hello sun|heureux
coldc navy|une tempête
ice blue|la glace
shovel blue|une pelle
greentree leaf|dehors|extérieur
bench leaf|un parc
gloves sand|des mitaines
warn sand|attention|prudent|un risque|risquer|un danger|en danger|un avertissement|prévenir
plaster sand|guérir|blessé
num:2e sun|deuxième
num:3e teal|troisième
num:10 teal|une dizaine
num:100 sun|une centaine
num:×2 sand|doubler|le double
bank teal|un compte
card teal|une carte de débit|la carte de débit|payer|payant
cake pink|la date de naissance|un âge
puzzle sand|manquer
look teal|chercher du travail|trouver|une enquête|consulter
eyes teal|voir
cart sand|un client|la clientèle|un supermarché|un consommateur|un acheteur
student sun|apprendre|réviser
list teal|commander|organisé|une liste|un programme
teacher sand|expliquer|une conférence|une présentation
no teal|une erreur|une faute|se tromper|impossible
phoner sun|joindre|appeler|un appel|allô|contacter
bubble teal|un message|répondre|une réponse|un commentaire|dire
ask pink|demander|interroger
photo teal|se souvenir|une photo|une photographie
megaphone sand|annoncer|une annonce|signaler|un discours
news teal|une nouvelle
houses sun|un habitant|un résident|le voisin|un voisinage
trash sand|les déchets|jeter
arrowdown teal|réduire|diminuer
arrowup teal|une augmentation|un progrès|augmenter
heart pink|préférer
tag teal|coûter|un tarif|un coût|un montant|valoir|une valeur
pricey teal|coûter les yeux de la tête
bags sun|le centre commercial
veg teal|les légumes
sock teal|les bas
coins sand|le dollar|une économie
money teal|l'argent|riche
pin sun|l'adresse|un lieu|un endroit
phone blue|le numéro de téléphone
women sun|le collègue
building sand|l'entreprise|l'immeuble|l'appartement
handshake sand|embaucher|une rencontre
clock navy|le quart de travail
shirt blue|l'uniforme
key sun|le propriétaire
plug sun|l'électricité|électrique
stairs sun|l'étage|un escalier|monter
hospital sand|la clinique sans rendez-vous
pharm sand|le pharmacien
pills blue|l'ordonnance
headache blue|avoir mal à|la douleur
ill sun|la grippe|tousser
nurse teal|l'infirmier
flower pink|l'allergie|joli
tooth sand|le dentiste
bus sun|l'autobus|un transport
plane blue|l'aéroport|le vol
left sand|tourner à gauche
lights blue|le feu (de circulation)
signs blue|un choix|choisir
hotel sand|l'hôtel
ticketbox sand|l'aller-retour
map blue|la carte
cal leaf|une année
plate sand|un restaurant
timer sand|durer|patient|la patience|une période|longtemps
swim blue|une piscine|la natation|un nageur|un bassin
music sun|la musique|un concert
p2 sand|madame|une maman
p3 sand|monsieur
ruler sun|long
ball sand|un sport|un match|jouer|sportif
bulb blue|une lumière|allumer
badge teal|la sécurité
planet teal|le monde
flag teal|un pays|un francophone
book teal|un roman
books teal|une librairie|emprunter
suitcase blue|un voyageur|un passager|un immigrant
near teal|proche
bike teal|un cycliste|cyclable
school sand|une université|scolaire|primaire
fridge blue|un réfrigérateur
medal sun|réussir|un succès
recycle teal|un bac
gamepad sun|un jeu
wheel teal|un pneu
mountain teal|magnifique
olds sun|âgé|vieux
olds leaf|une génération
lips pink|une langue
leaf leaf|naturel
helmet sand|un casque
tools sun|du matériel
lock sand|un cadenas
worker teal|un travailleur
talk sun|une conversation|discuter|une discussion|la communication|parler
weights teal|lourd|soulever|lever
palette sand|peindre
walk teal|une promenade|se promener|marcher|aller
skate sand|une patinoire
leafs blue|l'automne
pot teal|bouillir
jam3 teal|un embouteillage
car sand|un véhicule
ear teal|entendre
plant blue|cultiver
field leaf|un gazon|un terrain
wind sand|un air
doctor sun|un docteur
desk teal|travailler
bell sun|sonner|une sonnette
mirror sand|une cabine d'essayage
eraser teal|effacer
masks teal|un acteur
broken sand|cassé|casser|abîmer|détruire
slow teal|lent
parking sand|stationner
moretime teal|prolonger
umbrella teal|une protection
sad sand|triste
fish sand|la pêche
eggs teal|un ingrédient
yes leaf|possible|valide
helmet teal|un ingénieur
bulb leaf|comprendre
coat sun|mettre
book sun|lire
bed navy|dormir
bed sun|se lever
hand sand|prendre
handshake teal|connaître`;
