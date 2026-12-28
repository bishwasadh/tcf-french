// Made by tools/build_cast.py. In these listening questions the first person you hear is the man, in all others the woman.
const M = {
  L1: '1 2 4 6 7 8 10 13 14 15 17 21 22 25 27 28 29 31 33 38',
  L2: '1 3 4 11 14 15 19 20 23 25 28 35 42',
  L3: '2 6 7 9 10 11 15 17 18 19 23 24 25 26 28 29 30 32 34 37 38',
  L4: '1 2 4 7 9 10 11 14 15 18 23 29 31 32 37 38 39 40 41',
  L5: '1 2 3 4 5 6 7 8 9 10 14 17 23 25 30 34 35 39 41',
  L6: '2 4 6 9 10 14 17 19 27 29 30 35 37 39 40 41 42',
  L7: '1 6 10 11 12 15 17 18 19 29 30 34 39 40 41',
  L8: '1 2 6 7 10 11 14 17 19 20 22 23 25 35 37 39 41',
  L9: '1 4 6 7 8 9 10 19',
};
export const manFirst = id => { const [a, n] = id.split('-'); return !!M[a]?.split(' ').includes(String(+n)); };
