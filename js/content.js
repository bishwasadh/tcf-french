// Loads all study content listed in data/manifest.json.
// New content batches are added by dropping new files into data/ and listing them in the manifest.
import { fill } from './verbforms.js';
import { setPhotos } from './photos.js';
import { setClips, setVoiceSets, setHuman, setReal, setExamVoices } from './speech.js';
export const C = { words: [], packs: [], listening: [], reading: [], mocks: [], placement: null, speaking: null, writing: null, byId: {}, v2: {} };

// The first visit on a weak line takes a while: the start page counts, so nobody thinks that it is stuck. Later starts are over before the line is seen.
let got = 0, all = 0; const count = p => p.then(x => { got++; const say = document.querySelector('.boot p span'); if (say && all > 9) say.textContent = `, ${Math.min(99, Math.round(got / all * 100))}%`; return x; });
const get = path => count(load(path));
async function load(path) {
  const early = window.tcfEarly?.[path]; if (early) { delete window.tcfEarly[path]; try { return await early; } catch { } }      // index.html has asked for it already; if that went wrong, once more here
  const r = await fetch(path);
  if (!r.ok) throw new Error('Could not load ' + path);
  return r.json();
}

export async function loadContent() {
  const man = await get('data/manifest.json'); all = 5 + man.listening.length + man.reading.length + man.mocks.length + Object.keys(man.v2 || {}).length;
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
  C.listening.push(...C.mocks.flatMap(m => m.listening.slice(0, 4)));      // a mock test now starts with four questions from firstear.js, so its own first four are for practice
  for (const w of C.words) C.byId[w.id] = w;
  await loadV2(man.v2 || {});
  return C;
}

// Version 2 files are optional: the app still works if one is missing or broken.
// C.v2.<name> is the parsed file, or null. Names: grammar, verbs, gender, sounds, linking, repeat,
// question-bank, writing-templates, links, shadowing, lingualibre, tatoeba, glossary.
async function loadV2(list) {
  const names = Object.keys(list);
  const res = await Promise.allSettled(names.map(n => get(list[n])));
  names.forEach((n, i) => { C.v2[n] = res[i].status === 'fulfilled' ? res[i].value : null; });
  setPhotos(C.v2.live, C.v2.photos, C.v2.city);
  try { (C.v2.verbs?.verbs || []).forEach(fill); } catch { C.v2.verbs = null; }      // the forms of every verb, from its stems
  // Glossary: also index the 175 word cards themselves, so tapping a card word always works.
  // English help for practice questions (v2.1): data/v2/en-practice.json → item.en
  for (const [id, e] of Object.entries(C.v2['en-practice']?.items || {})) if (C.byId[id]) C.byId[id].en = e;
  // "Start from zero" words become word cards once their lesson is done (w.zl = lesson id).
  const zl = [...(C.v2.zero?.lessons || []), ...(C.v2.middle?.lessons || []).map(l => ({ ...l, pack: 'middle', items: l.items.filter(it => !it.s) }))].filter(l => !['letter', 'dialog'].includes(l.kind));
  if (zl.length) {
    C.packs.unshift({ id: 'zero', name: 'First words (from your lessons)' }, { id: 'middle', name: 'Everyday words (from your lessons)' });
    const seen = new Map(C.words.map(w => [w.fr, w]));
    // A word that is a card of the exam or level 5 lists already stays that card: a lesson that came later must not take it away with what was learned.
    const later = new Set(['exam-words', 'core-words'].flatMap(k => (C.v2[k]?.words || []).map(w => w.fr)));
    for (const l of zl) l.items.forEach((it, n) => {
      const w = seen.get(it.fr);
      if (w) { w.zl ||= l.id; return; }
      if (later.has(it.fr)) return;
      const nw = { id: `${l.id}-${n + 1}`, pack: l.pack || 'zero', fr: it.fr, en: it.en, pron: it.pron || '', note: it.note || '', qc: '', ex: '', exEn: '', zl: l.id, course: true };
      seen.set(it.fr, nw); C.words.push(nw); C.byId[nw.id] = nw;
    });
  }
  // The words the exam questions use most (tools/build_exam_words.py): new cards after all the others.
  const X = C.v2['exam-words'];
  if (X) { const have = new Set(C.words.map(w => w.fr)); C.packs.push(...X.packs); for (const x of X.words) if (!have.has(x.fr)) { const w = { pron: '', note: '', qc: '', ...x }; C.words.push(w); C.byId[w.id] = w; } }
  // 800 words for NCLC 5 that no lesson teaches (tools/build_core.py). They are learned in sets of eight (sets.js) and are ordinary cards after that.
  const K = C.v2['core-words'];
  if (K) { const have = new Set(C.words.map(w => w.fr)); C.packs.push(...K.packs); for (const x of K.words) if (!have.has(x.fr)) { const w = { pron: '', note: '', qc: '', ...x }; C.words.push(w); C.byId[w.id] = w; } }
  // Words by theme (themes.js) become cards when their theme is done. A word that is taught somewhere else stays as it is.
  const have = new Set(C.words.map(w => w.fr)); C.packs.push({ id: 'theme', name: 'Words by theme (for speaking)' });
  for (const t of C.v2.themes?.themes || []) [...t.need, ...t.good, ...t.but].forEach(([fr, en], n) => { if (have.has(fr)) return; const w = { id: `t-${t.id}-${n + 1}`, pack: 'theme', fr, en, pron: '', note: '', qc: '', ex: '', exEn: '', zl: 't-' + t.id, course: true }; C.words.push(w); C.byId[w.id] = w; });
  // Questions about the long texts (long.js), so that the mistake notebook can ask them again.
  for (const t of C.v2.long?.texts || []) for (const q of t.q) C.byId[q.id] = { ...q, skill: 'reading', lvl: t.lvl, kind: t.kind, title: t.title, text: t.fr.join('\n\n'), long: t.id, en: { q: q.q_en, ch: q.en, title: t.title_en, text: t.en.join('\n\n') } };
  // The same for the long recordings (recordings.js): three ordinary listening questions about one recording. rec = where the voice clips are.
  for (const t of C.v2.recordings?.items || []) for (const q of t.q) C.byId[q.id] = { ...q, skill: 'listening', lvl: t.lvl, acc: t.acc, lines: t.lines, rec: t.id, man: t.man, en: { q: q.q_en, ch: q.en, lines: t.en } };
  for (const x of C.v2['writing-examples']?.topics || []) C.writing.tasks.find(t => t.id === x.id.split('-')[0])?.prompts.push(x);   // more topics (tools/writing-src.txt)
  const g = C.v2.glossary?.entries || {};
  C.gloss = g;
  setClips(C.v2.clips?.files); setVoiceSets(C.v2.voices); setHuman(C.v2.human); setReal(C.v2.lingualibre?.audio); setExamVoices(C.v2['exam-voices']);
  for (const w of C.words) {
    const head = w.fr.split('—')[0].trim().toLowerCase();
    if (!head.includes(' ') && !g[head]) g[head] = { lemma: head, en: w.en.split('—')[0].trim() };
  }
}

export const TAGS = {
  detail: 'Missed a detail',
  number: 'Numbers, prices, times, dates',
  vocab: 'Unknown word or expression',
  gist: 'Main idea or purpose',
  inference: 'Implied meaning or attitude',
  speed: 'Too fast / connected speech',
};
