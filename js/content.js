// Loads all study content listed in data/manifest.json.
// New content batches are added by dropping new files into data/ and listing them in the manifest.
export const C = { words: [], packs: [], listening: [], reading: [], mocks: [], placement: null, speaking: null, writing: null, byId: {} };

async function get(path) {
  const r = await fetch(path);
  if (!r.ok) throw new Error('Could not load ' + path);
  return r.json();
}

export async function loadContent() {
  const man = await get('data/manifest.json');
  const [words, place, speak, write, ...rest] = await Promise.all([
    get(man.words), get(man.placement), get(man.speaking), get(man.writing),
    ...man.listening.map(get), ...man.reading.map(get), ...man.mocks.map(get),
  ]);
  C.packs = words.packs; C.words = words.words;
  C.placement = place; C.speaking = speak; C.writing = write;
  const nL = man.listening.length, nR = man.reading.length;
  C.listening = rest.slice(0, nL).flatMap(f => f.items);
  C.reading = rest.slice(nL, nL + nR).flatMap(f => f.items);
  C.mocks = rest.slice(nL + nR);
  for (const it of C.listening) { it.skill = 'listening'; C.byId[it.id] = it; }
  for (const it of C.reading) { it.skill = 'reading'; C.byId[it.id] = it; }
  for (const m of C.mocks) {
    m.listening.forEach(it => { it.skill = 'listening'; C.byId[it.id] = it; });
    m.reading.forEach(it => { it.skill = 'reading'; C.byId[it.id] = it; });
  }
  for (const w of C.words) C.byId[w.id] = w;
  return C;
}

export const TAGS = {
  detail: 'Missed a detail',
  number: 'Numbers, prices, times, dates',
  vocab: 'Unknown word or expression',
  gist: 'Main idea or purpose',
  inference: 'Implied meaning or attitude',
  speed: 'Too fast / connected speech',
};
