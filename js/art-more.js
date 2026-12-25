// More pictures for word cards, drawn like the ones in art.js: around the point 0,0, inside 100 x 100. art.js hands over its colours and shapes.
// MORE_WORDS says which word shows which picture: 'object tint|word|word'. The objects can be old ones from art.js too.
export const more = ({ K, p, c, e, r, l, at, T, O }) => {
  const S = '#d69a6c', OR = '#f28a2e', VI = '#8a4fa0', eyes = (x, y, q = 4) => c(K.ink, -x, y, q) + c(K.ink, x, y, q);
  const jar = (f, s) => r(f, -28, -20, 56, 60, 11) + r(K.woodd, -30, -36, 60, 17, 5) + r(K.white, -21, 0, 42, 24, 4) + T(K.ink, 0, 17, 13, s, 700, 'lang="fr"');
  const shaker = (f, ink, s) => p(f, 'M-18-12h36l7 52q-25 6-50 0z') + p(K.grey, 'M-19-10q0-28 19-28t19 28z') + c(K.ink, -7, -24, 2) + c(K.ink, 0, -29, 2) + c(K.ink, 7, -24, 2) + T(ink, 0, 24, 26, s);
  const star = (f, x = 0, y = 0, s = 1) => at(x, y, s, p(f, 'M0-42l12 28 31 3-24 20 8 31L0 23l-27 17 8-31-24-20 31-3z'));
  const puff = (f, x = 0, y = 0, s = 1) => at(x, y, s, p(f, 'M-34 16c-16 0-18-22-2-24 0-18 24-24 32-10 12-8 28 0 26 14 14 2 12 20-2 20z'));
  const pine = (x, y, s) => at(x, y, s, r(K.woodd, -5, 28, 10, 16) + p(K.leafd, 'M0-14l34 46h-68z') + p(K.leaf, 'M0-30l28 38h-56z') + p('#7cc58d', 'M0-46l20 30h-40z'));
  return {
    // animals
    cow: () => p(K.white, 'M-28-14l-18-4 5 15 14 3zM28-14l18-4-5 15-14 3z') + l(K.wood, 7, 'M-16-30l-5-12M16-30l5-12') + e(K.white, 0, 0, 30, 33) + p(K.ink, 'M-29-8q-4-24 16-25l5 18q-8 16-21 7z') + e(K.pink, 0, 25, 23, 15) + c(K.deep, -8, 25, 3) + c(K.deep, 8, 25, 3) + c(K.white, -13, -6, 5) + eyes(13, -6),
    horse: () => p(K.wood, 'M-8 46V12l-22 8q-13 0-12-13 4-14 26-30l2-20 12 12q30 8 32 38v39z') + p(K.woodd, 'M-2-32q34 4 34 42v36H18q6-54-20-78z') + c(K.ink, -8, -10, 4) + c(K.woodd, -34, 8, 2.6),
    pig: () => p(K.rose, 'M-34-14l-3-26 23 9zM34-14l3-26-23 9z') + c(K.pink, 0, 2, 37) + e(K.rose, 0, 12, 17, 13) + c(K.deep, -6, 12, 3.2) + c(K.deep, 6, 12, 3.2) + eyes(15, -9),
    sheep: () => [[-24, -12, 17], [0, -22, 19], [24, -12, 17], [-28, 10, 16], [28, 10, 16], [-14, 26, 16], [14, 26, 16]].map(a => c(K.white, ...a)).join('') + e(K.ink, 0, 6, 17, 21) + c(K.white, -6, 0, 3.6) + c(K.white, 6, 0, 3.6) + p(K.ink, 'M-16-2l-14 4 12 8zM16-2l14 4-12 8z'),
    rabbit: () => e(K.grey, -13, -26, 9, 22) + e(K.grey, 13, -26, 9, 22) + e(K.pink, -13, -24, 4.5, 15) + e(K.pink, 13, -24, 4.5, 15) + c(K.grey, 0, 14, 29) + eyes(11, 9) + e(K.rose, 0, 18, 5, 3.6) + r(K.white, -5, 25, 10, 10, 2) + l(K.ink, 2, 'M-34 18l14 2M34 18l-14 2'),
    bird: () => p(K.blue, 'M-32 4q0-32 32-32 27 0 30 26 9 6 17 2-6 28-38 29-39 3-41-25z') + p(K.yel, 'M-31-8l-15 7 15 7z') + c(K.white, -14, -9, 6.5) + c(K.ink, -15, -9, 3.4) + p(K.navy, 'M-4 0q22-6 30 10-20 12-30-10z') + l(K.gold, 4, 'M-4 29v13M10 29v13'),
    bear: () => c(K.woodd, -25, -27, 12) + c(K.woodd, 25, -27, 12) + c(K.wood, -25, -27, 6) + c(K.wood, 25, -27, 6) + c(K.woodd, 0, 3, 37) + e(K.cream, 0, 17, 18, 15) + e(K.ink, 0, 9, 7, 5) + l(K.ink, 3, 'M0 14v6M-7 22q7 6 14 0') + eyes(15, -7),
    fish: () => p(K.blue, 'M-44 2q24-32 56-12l30-20q-8 32 0 60l-30-18q-32 20-56-10z') + p(K.mint, 'M-44 2q24 30 56 10-4-6-4-10z') + c(K.white, -22, -5, 6.5) + c(K.ink, -23, -5, 3.4) + l(K.white, 4, 'M-4-14q9 14 0 26'),
    bee: () => e(K.pale, -6, -22, 13, 20) + e(K.pale, 17, -20, 12, 18) + e(K.yel, 0, 10, 36, 24) + p(K.ink, 'M-8-13q-4 22 0 45l10 2q-4-24 0-48zM15-11q-4 20 0 40l9-5q-3-16 0-30z') + eyes(0, 0, 0) + c(K.ink, -24, 6, 4) + l(K.ink, 3, 'M36 10h9'),
    bug: () => l(K.ink, 5, 'M-30-6l-12-8M-32 12h-13M-28 28l-11 9M30-6l12-8M32 12h13M28 28l11 9M-7-34l-8-10M7-34l8-10') + c(K.ink, 0, -22, 16) + c(K.red, 0, 10, 32) + l(K.ink, 4, 'M0-20v62') + [[-14, 0], [14, 0], [-14, 22], [14, 22]].map(([x, y]) => c(K.ink, x, y, 5.5)).join(''),
    hive: () => e(K.gold, 0, -28, 20, 12) + e(K.yel, 0, -12, 30, 14) + e(K.gold, 0, 6, 36, 15) + e(K.yel, 0, 24, 32, 14) + c(K.woodd, 0, 22, 9) + at(34, -30, .32, O.bee?.() || ''),
    // food
    salt: () => shaker(K.white, K.teal, 'S'), pepper: () => shaker(K.ink, K.white, 'P'), honey: () => jar(K.gold, 'MIEL'), jam: () => jar(K.rose, 'FRUITS'),
    syrup: () => p('#9a4a1e', 'M-12-34h24v16q18 6 18 24v28q0 8-8 8h-44q-8 0-8-8V6q0-18 18-24z') + r(K.red, -13, -44, 26, 12, 3) + r(K.cream, -30, 6, 60, 26) + at(0, 19, .24, O.leaf()),
    flour: () => p(K.cream, 'M-30-30q30 8 60 0l4 70q-34 6-68 0z') + p(K.white, 'M-30-30q-2-10 6-10 24 6 48 0 8 0 6 10-30 8-60 0z') + T(K.woodd, 0, 16, 15, 'FARINE', 700, 'lang="fr"'),
    rice: () => p(K.white, 'M-38 4q2-30 38-30T38 4z') + p(K.teal, 'M-44 2h88q-4 40-30 40h-28q-26 0-30-40z') + l(K.grey, 3, 'M-18-8l5 3M-4-16l5-2M10-8l5-3M22-2l-4-3M-28-1l4-3') + l(K.woodd, 5, 'M14-20l26-24M22-16l24-20'),
    teacup: () => l(K.white, 8, 'M28-6c20-4 20 24-2 24') + p(K.white, 'M-32-16h62v24q0 24-22 24h-18q-22 0-22-24z') + e(OR, -1, -16, 31, 7) + l(K.grey, 2.5, 'M-8-14q-2 16 2 20') + r(K.leaf, -14, 4, 16, 18, 2) + e(K.grey, 0, 38, 42, 5),
    meatcut: () => p('#c9444f', 'M-40-4q0-28 34-28 40 0 46 24 4 30-30 34-50 4-50-30z') + p(K.white, 'M-14-10q0-10 12-10t12 10-12 10-12-10z') + c('#c9444f', -2, -10, 4) + l('#f6b7bc', 4, 'M14 8q12-2 16-12'),
    onion: () => p('#c98ac0', 'M0-34q8 12 26 20 16 10 12 28-6 24-38 24T-38 14q-4-18 12-28Q-8-22 0-34z') + l('#a8629f', 3, 'M-4-20q-22 24-8 52M4-20q22 24 8 52') + l(K.leaf, 6, 'M0-32v-12M-2-32l-9-9M2-32l9-9'),
    carrot: () => l(K.leaf, 7, 'M0-18v-26M-2-18l-15-20M2-18l15-20') + p(OR, 'M-19-14q19-12 38 0L3 44q-3 4-6 0z') + l(K.deep, 3, 'M-10 0h12M4 12h-10M-3 24h8'),
    potato: () => at(0, 2, 1, e(K.wood, 0, 0, 43, 29) + [[-20, -8], [4, 8], [22, -10], [-6, -16], [26, 8]].map(([x, y]) => c(K.woodd, x, y, 3)).join(''), -18),
    pear: () => l(K.woodd, 5, 'M0-30q2-10 8-14') + p(K.leaf, 'M8-36q14-10 22 0-12 8-22 0z') + p('#b9cf4a', 'M0-32q15 0 15 18 0 9 11 19 9 10 5 24-6 15-31 15t-31-15q-4-14 5-24 11-10 11-19 0-18 15-18z') + e('#d8e68a', -12, 16, 6, 11),
    grapes: () => l(K.woodd, 5, 'M0-26v-18') + p(K.leaf, 'M2-34q16-16 30-4-10 16-30 4z') + [[-22, -14], [0, -14], [22, -14], [-11, 4], [11, 4], [-22, 4], [22, 4], [0, 20], [-13, 21], [13, 21], [0, 36]].map(([x, y]) => c(VI, x, y, 11.5) + c('#b184c4', x - 3, y - 4, 3)).join(''),
    pie: () => p(K.gold, 'M-46 6h92l-12 28q-34 8-68 0z') + p('#fbd98d', 'M-44 6q4-34 44-34T44 6z') + l(K.gold, 5, 'M-20-18L-4 4M0-26l16 28M20-18L4 4M0-26l-16 28') + l(K.woodd, 5, 'M-46 6h92'),
    crepes: () => e(K.white, 0, 30, 46, 10) + [22, 12, 2, -8].map((y, i) => e(i % 2 ? '#fbd98d' : K.gold, 0, y, 36, 9)).join('') + p('#9a4a1e', 'M-22-12q22-10 44 0 4 8 0 18-5 4-6-6-8 6-14 0-2 16-8 4-12 4-16-16z') + r('#fff3b0', -8, -22, 16, 11, 2),
    snack: () => at(-14, 8, .72, O.apple()) + at(24, 14, .5, O.milk()),
    // home
    fridge: () => r(K.pale, -27, -46, 54, 90, 8) + l(K.grey, 3, 'M-27-14h54') + r(K.grey, -19, -34, 5, 14, 2.5) + r(K.grey, -19, -6, 5, 20, 2.5) + r(K.ink, -20, 44, 10, 4) + r(K.ink, 10, 44, 10, 4) + r(K.yel, 6, -36, 12, 12, 2),
    knife: () => at(0, 0, 1, p(K.white, 'M-7-46q20 12 18 52H-7z') + p(K.grey, 'M-7-46q8 20 6 52h-6z') + r(K.woodd, -8, 6, 17, 40, 6) + c(K.cream, 0, 16, 2) + c(K.cream, 0, 34, 2), 28),
    fork: () => at(0, 0, 1, l(K.white, 6, 'M-13-44v22q0 12 13 12t13-12v-22M0-44v88'), 28), spoon: () => at(0, 0, 1, e(K.white, 0, -26, 15, 20) + e(K.grey, 0, -26, 9, 13) + r(K.white, -3.5, -10, 7, 54, 3.5), 28),
    pan: () => r(K.ink, 14, -6, 34, 9, 4) + c(K.ink, -12, 0, 33) + c('#33464d', -12, 0, 26) + p(K.white, 'M-30-2q2-18 18-14 18-4 18 12 4 16-14 16-22 2-22-14z') + c(K.yel, -12, 0, 8),
    lamp: () => p(K.yel, 'M-17-44h34l15 36h-64z') + r(K.woodd, -3, -8, 6, 42) + r(K.woodd, -19, 34, 38, 9, 4) + l(K.gold, 3, 'M14-8v12'),
    mirror: () => e(K.gold, 0, -8, 29, 38) + e(K.pale, 0, -8, 23, 32) + l(K.white, 6, 'M-11-20l14-13M-12-6L8-24') + r(K.gold, -4, 28, 8, 10) + r(K.gold, -20, 36, 40, 7, 3),
    curtain: () => r(K.pale, -30, -36, 60, 72) + c(K.yel, 10, -14, 9) + p(K.red, 'M-42-40h30q2 46-14 80h-16zM42-40H12q-2 46 14 80h16z') + l(K.deep, 3, 'M-32-38q0 40-3 76M-22-38q0 40-8 70M32-38q0 40 3 76M22-38q0 40 8 70') + r(K.woodd, -48, -46, 96, 7, 3.5),
    towel: () => r(K.woodd, -40, -40, 80, 7, 3.5) + r(K.blue, -27, -38, 54, 78, 4) + r(K.white, -27, 14, 54, 6) + r(K.white, -27, 25, 54, 6) + l(K.navy, 2, 'M-13-32v40'),
    soap: () => at(0, 10, 1, r(K.pink, -36, -14, 72, 36, 15) + r(K.white, -20, -5, 40, 17, 8), -6) + c(K.white, -22, -26, 9) + c(K.white, 0, -34, 6) + c(K.white, 20, -24, 11) + c(K.pale, 17, -27, 3.5),
    trash: () => p(K.grey, 'M-28-20h56l-6 62h-44z') + r('#6d7f88', -35, -31, 70, 11, 5) + r('#6d7f88', -11, -41, 22, 10, 4) + l(K.white, 4, 'M-13-8l3 38M0-8v38M13-8l-3 38'),
    tap: () => p(K.grey, 'M-40-18h44q26 0 26 28v8H14v-6q0-12-12-12h-42z') + r('#6d7f88', -12, -34, 9, 18) + r(K.red, -26, -42, 37, 10, 5) + r('#6d7f88', -46, -24, 9, 30, 3) + p(K.blue, 'M22 26q8 10 8 14a8 8 0 0 1-16 0q0-4 8-14z'),
    lock: () => l(K.grey, 9, 'M-17-6v-14q0-20 17-20t17 20v14') + r(K.gold, -29, -8, 58, 50, 8) + c(K.ink, 0, 12, 6.5) + r(K.ink, -3, 12, 6, 17, 3),
    armchair: () => r(K.red, -32, -36, 64, 56, 16) + r(K.deep, -46, -8, 20, 42, 9) + r(K.deep, 26, -8, 20, 42, 9) + r('#ff9a80', -26, 6, 52, 18, 7) + r(K.woodd, -36, 34, 8, 9) + r(K.woodd, 28, 34, 8, 9),
    fence: () => r(K.wood, -46, -8, 92, 8) + r(K.wood, -46, 18, 92, 8) + [-36, -12, 12, 36].map(x => p(K.white, `M${x - 8} 40v-60l8-12 8 12v60z`)).join(''),
    rug: () => l(K.yel, 3, 'M-42 22v8M-30 22v8M-18 22v8M-6 22v8M6 22v8M18 22v8M30 22v8M42 22v8M-28-20v-6M-17-20v-6M-6-20v-6M6-20v-6M17-20v-6M28-20v-6') + p(K.red, 'M-31-21h62l15 45h-92z') + p(K.yel, 'M-26-15h52l11 33h-74z') + p(K.red, 'M-22-11h44l8 25h-60z') + p(K.teal, 'M0-9l15 11L0 13-15 2z') + p(K.white, 'M0-4l8 6-8 6-8-6z'),
    cupboard: () => r(K.woodd, -25, 34, 9, 10, 2) + r(K.woodd, 16, 34, 9, 10, 2) + r(K.wood, -32, -40, 64, 78, 5) + r(K.woodd, -36, -45, 72, 9, 4) + r(S, -26, -30, 24, 62, 3) + r(S, 2, -30, 24, 62, 3) + r(K.wood, -21, -24, 14, 22, 2) + r(K.wood, 7, -24, 14, 22, 2) + r(K.wood, -21, 5, 14, 21, 2) + r(K.wood, 7, 5, 14, 21, 2) + c(K.yel, -5, 2, 2.4) + c(K.yel, 5, 2, 2.4),
    shelf: () => at(-2, -22, .62, r(K.red, -44, -20, 14, 46, 2) + r(K.yel, -28, -14, 12, 40, 2) + r(K.teal, -14, -22, 15, 48, 2) + r(K.blue, 4, -10, 12, 36, 2) + p(K.leaf, 'M34-4q-14-26 0-34 14 8 0 34z') + r(K.wood, 24, 2, 20, 24, 3)) + r(K.woodd, -46, -6, 92, 8, 2) + p(K.woodd, 'M-36 2h8v14zM36 2h-8v14z') + at(0, 24, .4, O.mug()) + r(K.woodd, -46, 42, 92, 7, 2),
    plunger: () => l(K.grey, 11, 'M-30 30L14-14') + p(K.grey, 'M8-30q-2-14 14-16l-6 12 10 8 12-6q-2 18-18 16z') + c(K.ink, -30, 30, 3),
    // clothes
    dress: () => p(K.rose, 'M-14-44q14 12 28 0l10 24-10 10 24 50h-76l24-50-10-10z') + r(K.yel, -15, -13, 30, 6, 2), skirt: () => p(K.teal, 'M-20-30h40l26 66h-92z') + r(K.teald, -21, -38, 42, 10, 3) + l(K.teald, 3, 'M-10-26l-12 60M10-26l12 60M0-26v61'),
    sock: () => p(K.blue, 'M-18-44h30v44l22 18q10 16-8 24-18 4-44-22z') + r(K.white, -18, -44, 30, 11, 2) + p(K.navy, 'M30 16q12 14-4 24-8 2-14-2 14-6 10-29zM-18 0h16l-10 26q-6-8-6-14z'),
    specs: () => l(K.ink, 6, 'M-45 0a18 18 0 1 0 36 0 18 18 0 1 0-36 0M9 0a18 18 0 1 0 36 0 18 18 0 1 0-36 0M-9-2q9-7 18 0') + c(K.pale, -27, 0, 14.5) + c(K.pale, 27, 0, 14.5) + l(K.white, 4, 'M-34-2l8-7M20-2l8-7'),
    scarf: () => p(K.red, 'M-34-26q34-18 68 0 4 14-6 20l6 44-18 4-6-40q-26 8-42-6z') + l(K.white, 4, 'M-30-20q30-14 60 0M13 12l17-3M15 22l17-3') + l(K.red, 4, 'M18 42v5M25 41v5M32 39v5'),
    watch: () => r(K.woodd, -11, -47, 22, 94, 6) + c(K.gold, 0, 0, 27) + c(K.white, 0, 0, 21) + l(K.ink, 4, 'M0 2v-14M0 2l9 5') + r(K.gold, 26, -4, 6, 8, 2), button: () => c(K.teal, 0, 0, 38) + c(K.teald, 0, 0, 29) + [[-8, -8], [8, -8], [-8, 8], [8, 8]].map(([x, y]) => c(K.white, x, y, 4.5)).join('') + l(K.yel, 3.5, 'M-8-8L8 8M8-8L-8 8'),
    yarn: () => c(K.rose, -4, 4, 34) + l('#f7c0ce', 3.5, 'M-32-8q28-16 52 4M-37 8q34-18 66 6M-30 24q26-18 54-4M-16-26q-16 30 0 60M8-28q18 28 2 62') + l(K.rose, 4, 'M22 28q14 12 24 4') + l(K.woodd, 5, 'M-6-10L36-44'), ring: () => l(K.gold, 8, 'M-24 14a24 24 0 1 0 48 0 24 24 0 1 0-48 0') + p(K.mint, 'M-14-34h28l8 12L0-8-22-22z') + p(K.white, 'M-14-34h12l2 12h-22zM0-22h22L0-8z'),
    // nature
    cloud: () => puff(K.white, 0, 0, 1.15) + puff(K.pale, 12, 14, .6), storm: () => puff(K.grey, 0, -14, 1.15) + p(K.yel, 'M4 0h16L6 20h12l-24 26 8-20H-8z') + l(K.blue, 5, 'M-24 10l-5 14M-10 14l-3 8M30 10l-5 14'), ice: () => l(K.white, 7, 'M0-42v84M-36-21l72 42M36-21l-72 42') + l(K.white, 5, 'M-10-36l10 9 10-9M-10 36l10-9 10 9M-37-9l13-3-4-13M37 9l-13 3 4 13M37-9l-13-3 4-13M-37 9l13 3-4 13'),
    sea: () => c(K.mint, 0, 0, 45) + c(K.yel, 14, -18, 11) + p(K.blue, 'M-45 4q11-9 22 0t23 0 23 0 22 0q-4 41-45 41T-45 4z') + l(K.white, 4, 'M-28 18q8-6 16 0t16 0M-6 31q8-6 16 0'),
    star: () => star(K.yel, 0, 2), stars: () => star(K.yel, -14, 6, .66) + star('#fff0b8', 24, -22, .42) + star('#fff0b8', 28, 26, .28), pine: () => pine(0, 2, 1), forest: () => pine(-26, 8, .72) + pine(26, 8, .72) + pine(0, 2, .95), greentree: () => r(K.woodd, -6, 8, 12, 36, 3) + c(K.leaf, -18, -4, 20) + c(K.leaf, 18, -4, 20) + c(K.leafd, 0, -20, 23) + c(K.leaf, 0, 2, 17), flower: () => l(K.leafd, 6, 'M0 0v44') + p(K.leaf, 'M0 34q-4-22-28-20 4 22 28 20zM0 26q4-18 24-16-4 18-24 16z') + [0, 60, 120, 180, 240, 300].map(a => `<g transform="translate(0 -14) rotate(${a})">${e(K.rose, 0, -17, 9, 13)}</g>`).join('') + c(K.yel, 0, -14, 9),
    plant: () => p(K.leaf, 'M0 6q-34-6-32-38 30 4 32 38z') + p(K.leafd, 'M0 6q34-6 32-38-30 4-32 38z') + p(K.leaf, 'M0 4q-12-26 0-50 12 24 0 50z') + p(K.red, 'M-26 6h52l-6 36h-40z') + r(K.deep, -30, 2, 60, 10, 3),
    stone: () => p(K.grey, 'M-42 30q-6-26 14-36 10-26 38-18 30 4 32 32 6 20-6 24-40 8-78-2z') + p('#c4d0d5', 'M-20-4q10-18 28-14-4 12-28 14z') + l('#8397a0', 3, 'M8 4l12 12M-20 14h14'), sand: () => p(K.yel, 'M-46 34q16-30 40-30 34 0 52 30z') + p(K.gold, 'M-46 34q16-10 46-6t46 6z') + at(18, -8, 1, r(K.woodd, -2, -28, 4, 34) + p(K.red, 'M2-28l22 8-22 8z')) + c(K.gold, -14, 16, 2) + c(K.gold, 2, 12, 2) + c(K.gold, -4, 22, 2),
    fire: () => p(K.red, 'M4-46q6 20 22 32 16 18 10 36-10 24-36 24T-36 24q-6-20 10-36 2 10 10 12 2-28 20-46z') + p(K.yel, 'M4-6q14 14 14 28-2 18-18 18t-18-16q0-12 10-20 0 8 6 8 6-6 6-18z'), planet: () => c(K.blue, 0, 0, 42) + p(K.leaf, 'M-30-28q14-16 32-13-2 14-14 18 2 12-14 14-12-4-4-19zM8-8q20-8 32 2-2 24-16 30-14-4-12-16-8-8-4-16zM-26 12q12-4 18 8 0 12-8 18-14-10-10-26z') + l(K.white, 3, 'M-32-8q-4 10 2 20'),
    drop: () => p(K.red, 'M0-44q31 40 31 56a31 31 0 0 1-62 0q0-16 31-56z') + p('#ff9a80', 'M-18 12q0-10 8-18 0 14 2 24-10 4-10-6z'), water: () => p(K.blue, 'M0-44q31 40 31 56a31 31 0 0 1-62 0q0-16 31-56z') + p(K.pale, 'M-18 12q0-10 8-18 0 14 2 24-10 4-10-6z'), branch: () => l(K.woodd, 9, 'M-44 30Q0 20 40-34M-4 10l-8-32M16-6l26 6') + [[-14, -30], [44, 2], [40, -40], [-24, 14]].map(([x, y]) => e(K.leaf, x, y, 11, 8)).join(''),
    field: () => c(K.mint, 0, 0, 45) + c(K.yel, -14, -18, 10) + p(K.leaf, 'M-45 2q45-16 90 0-2 43-45 43T-45 2z') + l(K.gold, 5, 'M-30 8L-22 34M-10 4l-4 38M10 4l4 38M30 8l-8 26'), barn: () => p(K.red, 'M-38-8L0-40l38 32v48h-76z') + l(K.white, 5, 'M-42-6L0-41l42 35') + r(K.white, -16, 6, 32, 34) + l(K.red, 4, 'M-14 8l28 30M14 8l-28 30') + r(K.white, -7, -20, 14, 12, 2),
    // body
    tooth: () => p(K.white, 'M-28-30q14-10 28-3 14-7 28 3 11 14 1 35-6 14-8 32-4 9-10-5l-5-19q-6-8-12 0l-5 19q-6 14-10 5-2-18-8-32-10-21 1-35z') + l(K.pale, 5, 'M-20-18q-4 10 1 20'), nose: () => p(S, 'M-4-42q8 0 10 14 2 26 18 40 10 16-6 22-8 8-18 2-10 6-18-2-16-6-6-22 14-14 12-40-2-14 8-14z') + e('#a86b43', -9, 26, 5, 3) + e('#a86b43', 9, 26, 5, 3), leg: () => p(S, 'M-16-46h28q4 34-4 50l2 26 26 8q6 8 0 8h-46q-8 0-6-12-10-40 0-80z') + p(K.blue, 'M-20-46h34l1 22h-36z'),
    arm: () => p(S, 'M-34 40q-14-38 4-58 8-24 22-24 12 2 8 12l-14 4q8 4 6 10-12 8-10 22 28-16 50 0 14 20-2 34-26 10-64 0z') + l('#a86b43', 3, 'M10 8q10 4 12 14'), scales: () => r(K.woodd, -3.5, -36, 7, 68, 3) + r(K.woodd, -22, 32, 44, 9, 4) + l(K.woodd, 6, 'M-34-28h68') + c(K.gold, 0, -38, 7) + l(K.gold, 3, 'M-34-28l-11 28M-34-28l11 28M34-28l-11 28M34-28l11 28') + p(K.gold, 'M-48 0h28q-2 14-14 14T-48 0zM20 0h28q-2 14-14 14T20 0z'),
    // city, travel
    church: () => p(K.cream, 'M-14-10L0-30l14 20v50h-28z') + p(K.cream, 'M-42 8h84v32h-84z') + p(K.red, 'M-46 10l12-16h20v16zM46 10L34-6H14v16z') + p(K.red, 'M-18-8L0-34 18-8l-5 2L0-24-13-6z') + l(K.ink, 4, 'M0-36v-11M-5-43H5') + p(K.navy, 'M-7 40V24q7-10 14 0v16z') + r(K.blue, -32, 18, 9, 13, 4) + r(K.blue, 23, 18, 9, 13, 4), factory: () => puff(K.grey, 14, -34, .5) + r('#6d7f88', 20, -26, 14, 44) + p(K.red, 'M-46 40V2l22 15V2l22 15V2l22 15h26v23z') + [-36, -14, 8, 30].map(x => r(K.yel, x - 5, 24, 11, 9, 1)).join(''),
    plane: () => at(0, 0, 1, p(K.white, 'M0-48q9 10 9 26l37 22v11L9 1v22l13 10v8L0 35l-22 6v-8L-9 23V1l-37 10V0l37-22q0-16 9-26z') + p(K.red, 'M46 0v11L30 6V-9zM-46 0v11l16-5V-9zM-9 23l-13 10v8L0 35l22 6v-8L9 23z') + e(K.navy, 0, -32, 4.5, 7), 42), tent: () => p(K.red, 'M0-38L46 36h-92z') + p(K.deep, 'M0-38L46 36H18z') + p(K.navy, 'M0-10l17 46h-34z') + l(K.woodd, 4, 'M0-38l-5-8M0-38l5-8') + r(K.leafd, -48, 34, 96, 6, 3),
    lights: () => r(K.ink, -20, -46, 40, 92, 12) + c(K.red, 0, -27, 12) + c(K.yel, 0, 0, 12) + c(K.leaf, 0, 27, 12), cone: () => p(OR, 'M-9-40H9l17 68h-52z') + p(K.white, 'M-14-20h28l5 18h-38z') + r(OR, -40, 28, 80, 11, 4), helmet: () => p(K.yel, 'M-38 14q0-46 38-46t38 46z') + r(K.gold, -46, 12, 92, 11, 5) + r(K.gold, -6, -38, 12, 46, 4) + l('#fbe39a', 5, 'M-26 4q2-14 10-20'),
    tractor: () => p(K.leaf, 'M-20-36h26l6 24h26q8 0 8 8v20h-66z') + p(K.pale, 'M-14-30h15l4 18h-19z') + l(K.ink, 6, 'M34-12v-16') + c(K.ink, -20, 20, 23) + c(K.yel, -20, 20, 10) + c(K.ink, 32, 28, 14) + c(K.yel, 32, 28, 6),
    firetruck: () => r(K.red, -46, -14, 62, 40, 4) + p(K.red, 'M18-24h16q10 2 13 20v30H18z') + p(K.pale, 'M23-17h10q5 2 7 13H23z') + l(K.white, 5, 'M-44-24h54M-38-28v9M-26-28v9M-14-28v9M-2-28v9') + r(K.yel, -46, 6, 93, 6) + c(K.ink, -26, 28, 11) + c(K.ink, 28, 28, 11) + c(K.grey, -26, 28, 4.5) + c(K.grey, 28, 28, 4.5) + r(K.blue, 22, -33, 10, 9, 3), badge: () => p(K.navy, 'M0-46l38 14q2 58-38 78-40-20-38-78z') + p(K.blue, 'M0-36l29 11q0 44-29 60-29-16-29-60z') + star(K.yel, 0, 0, .46), wheel: () => l(K.ink, 11, 'M-38 0a38 38 0 1 0 76 0 38 38 0 1 0-76 0') + l(K.ink, 9, 'M-34-4h68M0 4v32') + c('#33464d', 0, 0, 13),
    ticketbox: () => at(0, 0, 1, p(K.yel, 'M-46-24h92v14q-10 2-10 10t10 10v14h-92V10q10-2 10-10t-10-10z') + l(K.woodd, 3, 'M16-20v5M16-8v5M16 4v5M16 16v5') + l(K.woodd, 5, 'M-28-8h32M-28 6h22'), -12), signs: () => r(K.woodd, -4, -44, 8, 90, 3) + p(K.teal, 'M-34-36h54l14 11-14 11h-54z') + p(K.red, 'M34-6h-54l-14 11 14 11h54z'), waterfall: () => p(K.grey, 'M-46-34h30v74h-30zM16-34h30v74H16z') + p(K.blue, 'M-18-34h36v66h-36z') + l(K.white, 4, 'M-10-30v50M0-30v54M10-30v48') + e(K.white, 0, 36, 32, 9) + p(K.leaf, 'M-46-40h32v9h-32zM14-40h32v9H14z'),
    // things, free time, work
    ball: () => c(K.white, 0, 0, 40) + p(K.ink, 'M0-15l14 10-5 16H-9l-5-16zM-13-38q13-5 26 0L0-28zM38-10q4 14-6 28L25 2zM-38-10q-4 14 6 28L-25 2zM-20 34q8 6 16 6l-6-13zM20 34q-8 6-16 6l6-13z'), balloon: () => e(K.red, 0, -10, 29, 35) + p(K.red, 'M0 22l7 9H-7z') + l(K.ink, 2.6, 'M0 30q8 8-2 16') + e('#ff9a80', -11, -22, 5, 9), hockey: () => l(K.wood, 8, 'M28-44L0 24q-4 12-34 12') + l(K.ink, 8, 'M-14 35h-20') + e(K.ink, 26, 34, 18, 7) + e('#33464d', 26, 30, 18, 6), skis: () => l(K.red, 8, 'M-26-40v66q0 14 12 16M-6-40v66q0 14 12 16') + l(K.ink, 4, 'M20-40v80M34-40v80') + l(K.ink, 3, 'M15 30h10M29 30h10') + r(K.navy, -30, -4, 28, 10, 3),
    skate: () => p(K.white, 'M-24-40h26l2 32 28 12q10 6 8 16h-64z') + l(K.red, 4, 'M-6-26h12M-6-14h14') + l(K.grey, 6, 'M-26 34h58q10 0 12-8') + r(K.grey, -16, 20, 7, 14) + r(K.grey, 14, 20, 7, 14), guitar: () => at(0, 0, 1, r(K.woodd, -5, -46, 10, 50, 2) + r(K.ink, -8, -48, 16, 14, 3) + c(K.wood, 0, 4, 18) + c(K.wood, 0, 26, 23) + c(K.ink, 0, 14, 7.5) + r(K.woodd, -10, 32, 20, 5, 2) + l(K.cream, 1.6, 'M-2-36v70M2-36v70'), 32),
    piano: () => r(K.ink, -45, -34, 90, 68, 7) + r(K.white, -39, -6, 78, 34, 2) + l(K.grey, 2, 'M-28-6v34M-17-6v34M-6-6v34M5-6v34M16-6v34M27-6v34') + [-28, -17, 5, 16, 27].map(x => r(K.ink, x - 3.5, -6, 7, 20, 1)).join('') + r(K.red, -39, -13, 78, 5), notes: () => l(K.ink, 6, 'M-18 26v-52l40-10v50') + e(K.ink, -28, 28, 13, 10) + e(K.ink, 12, 16, 13, 10) + l(K.ink, 9, 'M-18-24l40-10'), palette: () => p(K.wood, 'M-4-36q46-2 48 34 0 14-16 14-18-2-14 14 0 12-14 10-46-4-46-38 2-32 42-34z') + c(K.red, -22, -8, 7) + c(K.yel, -4, -20, 7) + c(K.blue, 18, -14, 7) + c(K.leaf, -22, 12, 7), pencil: () => at(0, 0, 1, r(K.yel, -10, -34, 20, 58) + r(K.gold, -10, -34, 7, 58) + p(K.cream, 'M-10 24h20L0 46z') + p(K.ink, 'M-4 37h8l-4 9z') + r(K.pink, -10, -46, 20, 9, 3) + r(K.grey, -10, -38, 20, 6), 35),
    laptop: () => r(K.ink, -36, -36, 72, 52, 6) + r(K.mint, -30, -30, 60, 40, 2) + p(K.grey, 'M-46 18h92l-7 14h-78z') + r('#6d7f88', -10, 20, 20, 5, 2) + l(K.teal, 5, 'M-20-18h26M-20-6h16'), keys: () => r(K.ink, -47, -24, 94, 48, 8) + [-14, 0, 13].flatMap((y, i) => (i === 2 ? [[-38, y, 14], [-20, y, 40], [24, y, 14]] : [-38, -24, -10, 4, 18, 32].map(x => [x, y, 8]))).map(([x, y, w]) => r(K.white, x, y - 3, w, 8, 2)).join(''), printer: () => r(K.white, -24, -44, 48, 32, 2) + r('#6d7f88', -42, -16, 84, 38, 7) + r(K.ink, -30, 4, 60, 7, 3) + r(K.white, -24, 8, 48, 34, 2) + l(K.grey, 4, 'M-14 20h28M-14 30h20') + c(K.leaf, 32, -6, 3.5), cmouse: () => l(K.ink, 4, 'M0-30q0-14 16-14') + r(K.white, -24, -32, 48, 74, 24) + l(K.grey, 3, 'M-24-4h48M0-32v28') + r(K.red, -4, -22, 8, 14, 4), battery: () => r(K.grey, -10, -46, 20, 8, 3) + r(K.ink, -24, -39, 48, 84, 8) + r(K.leaf, -17, -8, 34, 46, 4) + p(K.yel, 'M4-6l-14 24h9l-4 18L10 12H1z'), folder: () => p(K.gold, 'M-44-30h30l9 11h49v52h-88z') + p(K.yel, 'M-44-10h88v43q0 5-5 5h-78q-5 0-5-5z'), chain: () => at(-14, 13, 1, l(K.teal, 9, 'M-4-13h10a13 13 0 0 1 0 26h-16a13 13 0 0 1-11-20'), -45) + at(14, -13, 1, l(K.navy, 9, 'M4 13H-6a13 13 0 0 1 0-26h16a13 13 0 0 1 11 20'), -45), plug: () => l(K.ink, 6, 'M0 18v10q0 14-20 14') + l(K.grey, 7, 'M-12-44v18M12-44v18') + p(K.teal, 'M-24-26h48v18q0 28-24 28t-24-28z'),
    diploma: () => r(K.cream, -44, -32, 88, 58, 4) + l(K.woodd, 3, 'M-38-26h76v46h-76z') + l(K.ink, 4, 'M-22-12h44M-16 0h32') + c(K.red, 22, 22, 11) + p(K.red, 'M14 28l-3 18 11-7 11 7-3-18z') + c(K.yel, 22, 22, 5), target: () => c(K.red, 0, 0, 42) + c(K.white, 0, 0, 32) + c(K.red, 0, 0, 22) + c(K.white, 0, 0, 12) + c(K.red, 0, 0, 5) + l(K.woodd, 5, 'M2-2l34-34') + p(K.yel, 'M30-46l2 12 12 2-10 8-10-2-2-10z'), vote: () => r(K.blue, -38, -4, 76, 44, 5) + r(K.navy, -24, -8, 48, 8, 3) + p(K.white, 'M-18-44h36v38h-36z') + l(K.leaf, 6, 'M-9-28l7 7 12-14') + p(K.navy, 'M-14 12h28v5h-28z'), dove: () => p(K.white, 'M-40-8q14-6 26 2-2-26 16-36 4 16 12 24 14-6 26 4-10 4-12 16-6 28-36 26-24-2-28-22-2-8-4-14z') + p(K.gold, 'M40-14l10 2-9 5z') + c(K.ink, 28, -13, 2.6) + l(K.leaf, 4, 'M46-10q0 14-10 18') + e(K.leaf, 44, 2, 5, 3) + e(K.leaf, 34, 8, 5, 3), ruler: () => at(0, 0, 1, r(K.yel, -47, -14, 94, 28, 3) + l(K.woodd, 3, 'M-36-14v12M-24-14v8M-12-14v12M0-14v8M12-14v12M24-14v8M36-14v12'), -24), weigh: () => r(K.teal, -40, -30, 80, 68, 10) + p(K.white, 'M-26-2q0-20 26-20T26-2z') + l(K.red, 4, 'M0-4l9-13') + l(K.grey, 3, 'M-18-6l3 2M18-6l-3 2M0-18v3') + r(K.teald, -46, -36, 92, 9, 4) + r(K.ink, -30, 38, 12, 5) + r(K.ink, 18, 38, 12, 5),
    // for "Reading, step by step"
    signs: () => r(K.grey, -4, -6, 8, 50, 2) + c(K.red, -17, -16, 25) + r(K.white, -32, -21, 30, 10, 3) + c(K.leafd, 21, 6, 20) + l(K.white, 6, 'M12 6l7 7 12-14'),
    calc: () => r(K.navy, -30, -42, 60, 84, 9) + r(K.mint, -22, -34, 44, 18, 4) + T(K.ink, 0, -19.6, 15, '15÷3') + [0, 1, 2].map(y => [0, 1, 2].map(x => r(x === 2 ? K.yel : K.white, -22 + x * 16, -8 + y * 16, 12, 12, 3)).join('')).join(''),
    turn: () => r(K.grey, -4, 14, 8, 32, 2) + p(K.yel, 'M0-46l38 38L0 30l-38-38z') + l(K.ink, 7, 'M-10 12v-18q0-10 10-10h8') + p(K.ink, 'M6-28l18 12L6-4z'),
    trap: () => r(K.wood, -42, 12, 84, 22, 5) + r(K.woodd, -42, 28, 84, 8, 4) + p(K.yel, 'M-14 12l4-24 30 12v12z') + c(K.gold, -4, 2, 4) + c(K.gold, 8, 6, 3) + l(K.grey, 5, 'M-34 14v-44h66') + c(K.red, 34, -30, 6),
    gamepad: () => p(K.navy, 'M-28-22h56q17 2 19 24l2 16q0 14-11 13-8-1-17-15h-42q-9 14-17 15-11 1-11-13l2-16q2-22 19-24z') + l(K.white, 7, 'M-24-11v18M-33-2h18') + c(K.red, 21, -9, 5) + c(K.yel, 31, 2, 5), percent: () => at(0, 0, 1, p(K.red, 'M-44-20L-22-42h64v84h-64l-22-22z') + c(K.white, -28, 0, 5) + T(K.white, 10, 17, 46, '%'), 0), coins: () => e(K.gold, -12, 30, 26, 9) + e(K.yel, -12, 24, 26, 9) + e(K.gold, -12, 16, 26, 9) + e(K.yel, -12, 10, 26, 9) + c(K.gold, 18, -14, 24) + c(K.yel, 18, -14, 19) + T(K.woodd, 18, -4, 28, '$'), handbag: () => l(K.woodd, 6, 'M-18-12q0-30 18-30t18 30') + p(K.red, 'M-36-12h72l8 50q-44 8-88 0z') + p(K.deep, 'M-36-12h72l3 18H-39z') + r(K.gold, -6, 0, 12, 12, 3), recycle: () => at(0, 4, 1, [0, 120, 240].map(a => `<g transform="rotate(${a})">${p(K.leaf, 'M-10-44h16l12 20 8-5-6 22-22-6 8-5-8-13-12 20-14-8z')}</g>`).join('')), solar: () => c(K.yel, 24, -26, 13) + p(K.navy, 'M-34-12h56l14 38h-84z') + l(K.mint, 3, 'M-41 7h70M-15-12l-6 38M4-12l5 38'), masks: () => at(-16, -8, 1, p(K.yel, 'M-28-30q28 10 56 0 2 58-28 66-30-8-28-66z') + eyes(12, -8) + p('#7d2418', 'M-14 8h28q-2 16-14 16T-14 8z'), -8) + at(20, 12, .86, p(K.blue, 'M-28-30q28 10 56 0 2 58-28 66-30-8-28-66z') + eyes(12, -8) + l(K.ink, 4, 'M-12 18q12-14 24 0'), 9),
    passport: () => r(K.navy, -30, -42, 60, 84, 6) + l(K.yel, 3.5, 'M-15-8a15 15 0 1 0 30 0 15 15 0 1 0-30 0M-15-8h30M0-23q-12 15 0 30 12-15 0-30') + T(K.yel, 0, 28, 10, 'PASSEPORT', 700, 'lang="fr"'), scissors: () => l(K.grey, 8, 'M-16-42L12 14M16-42L-12 14') + c(K.ink, 0, -9, 3) + l(K.red, 7, 'M-32 28a11 11 0 1 0 22 0 11 11 0 1 0-22 0M10 28a11 11 0 1 0 22 0 11 11 0 1 0-22 0'), walk: () => r(K.blue, -42, -42, 84, 84, 12) + c(K.white, 4, -26, 7) + l(K.white, 8, 'M2-14L0 8M0 8l-12 24M0 8l12 10 2 14M0-10l-14 10M4-8l14 10'), hurry: () => c(K.red, 0, 4, 34) + c(K.white, 0, 4, 26) + r(K.red, -6, -44, 12, 12, 2) + l(K.ink, 5, 'M0 4v-16M0 4l12 6'), smoke: () => puff(K.grey, 4, -24, .9) + puff('#c4d0d5', -14, -6, .5) + at(0, 24, .5, O.fire?.() || ''), flood: () => at(0, -8, .8, O.house()) + p(K.blue, 'M-46 14q11-9 23 0t23 0 23 0 23 0v28h-92z') + l(K.white, 4, 'M-32 28q8-6 16 0t16 0 16 0'),
    megaphone: () => at(0, 0, 1, p(K.red, 'M-34-10L26-38v66l-60-18z') + r(K.white, -42, -12, 12, 24, 4) + p(K.deep, 'M-24 12l14 4v16q-12 4-14-4z') + l(K.yel, 5, 'M36-26l9-6M38-5h9M36 16l9 6'), 0), stairs: () => p(K.wood, 'M-44 40V26h22V10H0V-6h22v-16h22v62z') + l(K.woodd, 5, 'M-44 26h22V10H0V-6h22v-16h22'), arrowdown: () => p(K.red, 'M-14-42h28V0h20L0 42-34 0h20z'), arrowup: () => p(K.leaf, 'M-14 42h28V0h20L0-42-34 0h20z'),
  };
};
export const MORE_WORDS = `cow leaf|une vache
horse sand|un cheval
pig teal|un cochon|du porc
sheep leaf|un mouton
rabbit leaf|un lapin
hen teal|une poule
bird sand|un oiseau
bear leaf|un ours|la chasse|sauvage
fish sand|du poisson|la pêche|attraper
bee blue|une abeille
bug leaf|un insecte|une mouche|un moustique|nuisible
hive blue|une ruche
salt blue|du sel|salé
pepper sand|du poivre
honey blue|du miel
jam teal|de la confiture
syrup leaf|du sirop d'érable|une érablière
flour teal|de la farine
rice red|du riz
teacup pink|du thé
meatcut sand|du bœuf|cru
onion leaf|un oignon
carrot blue|une carotte
potato leaf|une pomme de terre|éplucher
pear pink|une poire
grapes sand|du raisin
pie teal|une tarte|une part|une portion
crepes blue|une crêpe
snack sun|une collation
veg sand|végétarien
fridge sun|un frigo
knife red|un couteau
fork teal|une fourchette
spoon blue|une cuillère
pan sand|une poêle|cuire
pot teal|une casserole
lamp navy|une lampe|éclairer
mirror pink|un miroir
curtain sand|un rideau
towel sand|une serviette
soap blue|un savon
trash leaf|une poubelle|vider
tap sand|un robinet|couler
lock teal|une serrure
bed blue|un drap|se coucher|s'endormir
armchair blue|un fauteuil
rug pink|un tapis
fence leaf|une clôture|une cour
shelf sun|une étagère|ranger
cupboard sand|une armoire
plunger blue|un plombier
broom sun|balayer
key sand|un concierge|emménager
dress sun|une robe|à la mode|s'habiller
skirt pink|une jupe
sock red|une chaussette
shoes sand|une chaussure|une pointure
handbag teal|un sac à main
button pink|un bouton
yarn teal|la laine|le coton
specs sun|des lunettes
watch teal|une montre
ring blue|un bijou
shirt sun|une taille|repasser|usagé
scarf blue|un foulard
p6 teal|une barbe
tag sun|une marque|une promotion
rain blue|la pluie|une averse
cloud blue|un nuage|le ciel
storm navy|un orage
ice blue|le verglas|geler
snowman blue|neiger|la poudrerie|une tempête de neige
broom blue|déneiger
water sand|humide|un litre|fondre
sea sand|la mer|une île|se baigner
sea leaf|un lac
forest sand|une forêt
mountain leaf|une colline|un paysage
planet sand|la terre|l'environnement|le climat
sand blue|le sable
stone leaf|une pierre
leafs sand|une feuille
branch blue|une branche|le bois
stars navy|une étoile
moon navy|la lune
field sand|un champ|une récolte|une herbe
barn leaf|une ferme|une grange
tractor leaf|un fermier
greentree sand|une ombre
plant sand|une plante|pousser
water leaf|arroser
tooth teal|une dent|dentaire
nose blue|un nez
lips sun|une bouche
ear sun|une oreille
hello blue|un visage|content|un sourire|rire|la joie|le bonheur
heart teal|un cœur|l'amour|adorer
arm blue|un bras|une épaule|une force
hand sun|un doigt|toucher
leg sun|une jambe
belly sun|un estomac
drop sand|le sang
weigh sun|un poids|peser|grossir|maximal
ruler teal|mesurer|une longueur|une hauteur|un mètre
arm pink|la peau
pills leaf|un traitement|soigner
steth sand|un soin|un spécialiste
ill blue|souffrir|une température
tired blue|épuisé
headache sand|une blessure
bed teal|se réveiller
men sun|un homme|un copain|l'amitié
olds sand|un retraité|vieillir|un aîné|une grand-mère|un grand-père|la retraite
p7 sun|un oncle
boy blue|un neveu|grandir
girl sun|une nièce|une poupée
two pink|un couple|un mariage
kids sun|la jeunesse|un adolescent|l'enfance
handshake teal|serrer|faire connaissance|remercier
wave sand|saluer
bubble sun|raconter|une phrase
lips red|embrasser
church sand|une église
factory sand|une usine
city sand|un bâtiment|un édifice|urbain
houses leaf|une mairie|une municipalité
masks sand|un théâtre|une scène
ball leaf|un stade|le soccer|un joueur
signs sand|un carrefour|un détour|un itinéraire
lights sand|un feu de circulation
walk sand|un piéton
road sand|une autoroute|un chemin|une carte routière
cone blue|un chantier|interdit
helmet blue|un ouvrier|une construction|construire
car leaf|conduire|rouler|un bouchon
wheel sand|un conducteur|un automobiliste
bus blue|un terminus|une navette
ticketbox blue|un guichet
firetruck sand|un pompier
fire navy|un incendie
badge sand|un policier|la loi
plane sand|un avion|décoller|atterrir|embarquer|une escale
tent leaf|une tente|le camping
waterfall leaf|une chute
hotel sun|une auberge|un hébergement
map sand|un guide|un touriste|une découverte
passport sand|un visa|une douane|une frontière
diploma blue|un diplôme
worker sand|engager|un recruteur
p3 red|un candidat
scissors sand|un coiffeur
laptop sand|un informaticien|informatique
news sand|un journaliste|un journal|les nouvelles|une revue
scales sand|un avocat|un droit|une égalité
group sand|une communauté|une société|une population|un syndicat|un travail d'équipe
megaphone blue|une grève|une publicité|crier|un débat
coins teal|la monnaie|un revenu|une prime|une épargne
bill sand|un paiement|une dépense|une amende
percent teal|un rabais|un pourcentage|une moyenne
cards sun|le crédit
gift teal|emballer
shop sun|un marchand|un commerçant|une vitrine
group teal|une file d'attente
num sand|compter|un nombre|un chiffre
book sand|une histoire|un titre|un auteur|un lecteur|étudier
pencil blue|un crayon|un stylo|corriger|rédiger|un brouillon
list sand|une note|un bulletin|un résumé|un texte
school leaf|une rentrée|un cégep|secondaire
exam sand|une épreuve
teacher leaf|enseigner|un tableau
bulb sand|une solution|une ampoule|inventer|résoudre
target blue|un but|un objectif|atteindre|décider
keys sand|un clavier
cmouse teal|une souris
printer sand|une imprimante|imprimer|copier
folder teal|un fichier
lock blue|un mot de passe|un secret|cacher
chain sand|un lien
phone sun|un texto|téléphoner|télécharger|raccrocher
battery sand|une pile|un chargeur
plug sand|brancher
tv sand|la télévision|une chaîne|un film
radio sand|la radio
notes sun|une chanson|chanter|un chanteur
guitar blue|une guitare
piano sand|un piano
palette teal|un dessin|dessiner|une image
bear pink|un jouet
balloon blue|un ballon|s'amuser
hockey blue|le hockey
skis blue|le ski
skate blue|patiner
party teal|danser|une danse|un festival|une soirée
vote sand|voter|une élection|un élu
flag sand|un gouvernement|la citoyenneté|l'immigration|national
dove blue|la paix
planet navy|un étranger
recycle sand|le recyclage|trier
leafs teal|écologique
solar leaf|l'énergie solaire
smoke sand|la fumée|le réchauffement|polluant
flood sand|une inondation|une fuite d'eau
arrowdown sand|une baisse|baisser
arrowup sand|une hausse|améliorer
clock sun|une durée|un instant|un délai
cal sand|un mois|annuel
flower blue|le printemps
moon blue|rêver|un rêve
door sun|frapper|entrer|une sortie
stairs sand|une étape|descendre
station sand|un départ|un retour
no sand|refuser|avoir tort|faux
yes sun|vrai|approuver|exact|parfait
heart sun|aider|gentil|prendre soin de
ask sand|un doute|une demande
look sand|observer|remarquer|la recherche|un chercheur
again sand|recommencer|encore
star blue|excellent|exceptionnel|célèbre`;
