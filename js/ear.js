// Hands-free lessons (listen, think, hear the answer) and the daily one-minute challenge.
// With our own voices a whole lesson is one long recording (track.js), so it goes on when the phone is locked. With the phone's voice the screen has to stay on.
import { state, save, today, dayRec, bump, isDue } from './store.js';
import { C } from './content.js';
import { speak, speakEn, stop, clipUrl, lineUrls, usesOwnVoice as teacherVoice, voiceName } from './speech.js';
import { buildTrack, track } from './track.js';
import { middleLessons } from './middle.js';
import { chapters } from './stories.js';
import { sexOf } from './people.js';
import { recordings } from './recordings.js';
import { $, esc, render, onLeave, shuffle, fmtTime, niceDay, toast } from './ui.js';
import { sayText } from './tap.js';
import { pronHtml, speedHtml } from './say.js';
import * as REC from './recorder.js';
import { stayOn } from './awake.js';
import { halfway, keepHalfway, dropHalfway } from './halfway.js';
import { wordLessons, nextEar, lessonDone, missedOpen } from './learn.js';
import { stage } from './path.js';
import { finishHtml } from './road.js';
import { stopPic, mark, fin, art } from './social.js';
import { host } from './host.js';
import { answerHtml, wireAnswers } from './v2.js';

const view = () => $('#view');
// New word: French, English, French slowly, French. Then it comes back after 1, 3 and 6 other words: "How do you say …?", time to think, answer twice.
// seed: the same lesson always has the same order, so it can go on where it stopped.
const steady = seed => { let h = 7; for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0; return a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { h = (h * 1103515245 + 12345) & 0x7fffffff; const j = (h >> 8) % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }; };
export function buildCues(items, seed = '') {
  const mixUp = seed ? steady(seed) : shuffle;
  const Q = []; const back = [];
  const flush = n => { for (let k = 0; k < back.length; k++) if (back[k].at <= n) { Q.push({ ask: back[k].it }); back.splice(k--, 1); } };
  items.forEach((it, n) => { Q.push({ teach: it }); back.push({ it, at: n + 1 }, { it, at: n + 3 }, { it, at: n + 6 }); flush(n); });
  mixUp(back.filter((x, k) => back.findIndex(y => y.it === x.it) === k)).forEach(x => Q.push({ ask: x.it }));
  return Q.filter((c, k) => !(c.ask && Q[k - 1] && (Q[k - 1].ask || Q[k - 1].teach) === c.ask && Q.length > 4));
}
// The English is a computer voice of its own (data/voice/en, tools/voices/english.py): one file for each list, with the place of every text in it.
let EN = null; const enVoices = () => (EN ||= fetch('data/v2/en-audio.json').then(r => (r.ok ? r.json() : null)).catch(() => { EN = null; return null; }));
const bareEn = t => t.replace(/\(.*?\)/g, '').replace(/\s+/g, ' ').trim(), MANY = 16;
// Everything there is to hear, in groups: the lessons, then the words for level 5 and of the exam in parts of 16, each with its example sentence, and the story.
const parts = f => { const d = C.v2[f]; return (d?.packs || []).flatMap(p => { const W = d.words.filter(w => w.pack === p.id), n = Math.ceil(W.length / MANY), k = Math.ceil(W.length / n); return Array.from({ length: n }, (_, i) => ({ id: `${p.id}-${i + 1}`, from: p.id, title: `${p.name}, part ${i + 1}`, items: W.slice(i * k, i * k + k) })); }); };
// Whole sentences: the ones of "Repeat after me" by topic, and the phrases for the three speaking tasks. 9 at most in one lesson.
const TOPICS = { work: 'Work', home: 'At home', food: 'Food', travel: 'Travel', health: 'Health', shopping: 'Shopping', family: 'Family', technology: 'Phone and computer', housing: 'Finding a home', 'life-canada': 'Life in Canada' };
const cut = (id, from, title, L) => { const n = Math.ceil(L.length / 9), k = Math.ceil(L.length / n); return Array.from({ length: n }, (_, i) => ({ id: `${id}-${i + 1}`, from, title: n > 1 ? `${title}, part ${i + 1}` : title, items: L.slice(i * k, i * k + k) })); };
const sentences = () => { const S = C.v2.repeat?.sentences || [], K = [...new Set(S.map(x => x.lvl + '|' + x.topic))]; return K.flatMap(k => { const [l, t] = k.split('|'); return cut(`rp-${l}-${t}`, 'rp-' + t, `${TOPICS[t] || t} (${l})`, S.filter(x => x.lvl === l && x.topic === t)); }); };
const phrases = () => (C.speaking?.tasks || []).flatMap(t => cut('sp-' + t.id, 'sp-' + t.id, t.name.replace(/ · /, ': '), t.phrases));
// Conversations and short texts of the everyday lessons, and the long recordings, easy ones first: all of it once, then sentence by sentence with the English, then all of it again.
const whole = (x, title, from) => ({ id: x.id, from, title, lines: x.lines, en: x.en, first: true });
// The first conversations ("Scenes in Canada"): the learner's own lines and the other person's, each with the voice of its face.
const scenes = () => (C.v2.scenes?.scenes || []).map(x => ({ ...whole({ id: 'sc-' + x.id, lines: x.lines.map(l => [l.who, l.fr]), en: x.lines.map(l => l.en) }, x.title, 'sc-' + x.id), who: x.lines.map(l => sexOf(x.id, l.who === 'S' ? 0 : 1)), need: x.after }));
const talks = () => middleLessons().flatMap(l => [whole(l.talk, l.title, l.talk.id), whole(l.text, l.text.title, l.text.id)].map(u => ({ ...u, need: l.id })));
const long = () => recordings().map(x => whole(x, `${x.title_en} (${x.lvl})`, x.id)).sort((a, b) => a.title.slice(-3).localeCompare(b.title.slice(-3)));
// The example sentences of the grammar lessons: the rule is heard five times, then the learner says the sentences.
// A new lesson comes into this list when its sentences have our own voices: a voice of the phone stops when the phone is locked.
const own = l => { const V = Object.values(C.v2.voices || {}).filter(v => v?.files); return !V.length || l.examples.every(([t]) => V.some(v => v.files[t] || v.files[t[0].toLowerCase() + t.slice(1)])); };
const grammar = () => (C.v2.grammar?.lessons || []).filter(own).map(l => ({ id: l.id, from: l.id, title: `${l.title_en} (${l.lvl})`, items: l.examples.map(x => ({ fr: x[0], en: x[1] })) }));
let G = null;
const groups = () => (G ||= [
  { id: 'first', name: 'First words', face: ['wave', 'teal'], units: wordLessons().map(l => ({ id: l.id, from: l.id, title: l.title, kind: 'lesson', items: l.items })) },
  { id: 'scene', name: 'First conversations', face: ['mask', 'teal'], units: scenes() },
  { id: 'every', name: 'Everyday life', face: ['bus', 'red'], units: middleLessons().map(l => ({ id: l.id, from: l.id, title: l.title, kind: 'middle', items: l.items })) },
  { id: 'talk', name: 'Conversations and short texts', face: ['talk', 'teal'], units: talks() },
  { id: 'long', name: 'Long recordings', face: ['head', 'blue'], units: long() },
  { id: 'story', name: 'The story', face: ['books', 'leaf'], units: chapters().map(c => ({ id: c.id, from: c.id, title: c.title_en, kind: 'story', lines: c.lines, en: c.en })) },
  { id: 'gram', name: 'Grammar in sentences', face: ['blocks', 'sun'], units: grammar() },
  { id: 'say', name: 'Useful sentences', face: ['talk', 'pink'], units: sentences() },
  { id: 'speak', name: 'Phrases for the speaking exam', face: ['mic', 'red'], units: phrases() },
  { id: 'five', name: 'Words for level 5', face: ['cards', 'sun'], units: parts('core-words') },
  { id: 'exam', name: 'Words of the exam', face: ['medal', 'blue'], units: parts('exam-words') },
].filter(g => g.units.length));
const all = () => groups().flatMap(g => g.units), heardOf = g => g.units.filter(u => state.ear[u.id]).length;
const mix = () => { const L = wordLessons(), known = L.filter(l => lessonDone(l.id)); return { id: 'mix', title: 'Mixed review', items: shuffle((known.length ? known : L.slice(0, 3)).slice(-6).flatMap(l => l.items.map(it => ({ ...it, from: l.id })))).slice(0, 12) }; };
// For the plan of the day: a lesson that was learned but not heard yet, then the first conversations and those of finished lessons, the sentences of finished grammar lessons, the words for level 5, sentences, long recordings and the words of the exam, one part after the other. They are taught in the recording itself.
export const nextEars = () => { const n = nextEar(); if (n) return n; const G = groups(), f = (id, t = () => true) => G.find(g => g.id === id)?.units.find(u => !state.ear[u.id] && t(u)); return f('scene', u => state.zero[u.need]) || f('every', u => state.zero[u.id]) || f('talk', u => state.zero[u.need]) || f('gram', u => state.grammar[u.id]) || (stage() === 0 ? null : f('five') || f('say') || f('long') || f('exam')) || null; };      // the long sentences for NCLC 5 wait until the beginner course is done
// The learner's own lists, made new each time: the latest lessons mixed, the words that wait for a review, and the words that were wrong. Hearing them changes no card: a review needs an answer.
const waiting = () => { const now = new Date(), at = w => new Date(state.cards[w.id].due); return C.words.filter(w => state.cards[w.id] && w.en && isDue(state.cards[w.id], now)).sort((a, b) => at(a) - at(b)).slice(0, MANY); };
const OWN = { mix, due: () => ({ id: 'due', title: 'Words that wait for you', items: waiting() }), missed: () => ({ id: 'missed', title: 'Words you miss', items: missedOpen().slice(0, MANY).map(m => ({ ...m, ...C.words.find(w => w.fr === m.fr) })) }) };
const after = u => { const g = groups().find(x => x.units.includes(u)); return g?.units[g.units.indexOf(u) + 1] || null; };
// The next lesson that can be one recording: with the phone locked, one that needs the voice of the phone is passed over.
const following = async u => { for (let x = after(u); x; x = after(x)) { const ready = await sound(x); if (ready) return { u: x, ready }; } return null; };
const word = c => c.teach || c.ask;
const sayFr = it => it.say || sayText(it.fr);

// The steps of a lesson as sound: what is heard, how long the silence is, and when the answer may be read. null = not every sound has a clip, then the phone's voice helps (screenEar).
async function soundOf(u) {
  const E = await enVoices(); if (!E) return null;
  const en = (t, from) => { const b = bareEn(t), f = E[from]?.t[b] ? E[from] : Object.values(E).find(x => x.t[b]), c = f?.t[b]; if (!c) throw new Error('no English: ' + t); return { url: 'data/voice/en/' + f.f, cut: c }; };
  const fr = t => { const one = clipUrl(t); if (one) return [{ url: one }]; const P = t.split(/\s*,\s*/).map(x => clipUrl(x)); if (P.length < 2 || !P.every(Boolean)) throw new Error('no clip: ' + t); return P.flatMap((x, k) => (k ? [{ gap: 250 }] : []).concat({ url: x })); };
  const gap = ms => ({ gap: ms }), hello = [en(E.all && Object.keys(E.all.t)[0], 'all'), gap(1200)], bye = [gap(300), en(Object.keys(E.all.t)[1], 'all'), gap(400)];
  if (u.lines) {
    const L = u.who ? u.lines.map((l, k) => clipUrl(l[1], u.who[k])) : lineUrls(u); if (!L.length || !L.every(Boolean)) return null;
    const all = (say, last = []) => u.lines.map((l, k) => ({ teach: { fr: l[1], en: u.en[k] }, parts: [...(k ? [] : say), { url: L[k] }, gap(450), ...(k === L.length - 1 ? last : [])] })), tell = n => [gap(700), en(Object.keys(E.all.t)[n], 'all'), gap(900)];
    const S = u.lines.map((l, k) => ({ teach: { fr: l[1], en: u.en[k] }, parts: [...(u.first && !k ? tell(3) : []), { url: L[k] }, gap(500), en(u.en[k], u.from), gap(600), { url: L[k] }, gap(900)] }));
    const Q = u.first ? [...all(tell(2)), ...S, ...all(tell(4), bye)] : [...S, ...all([gap(1200)])]; return { ...await buildTrack(Q), cues: Q };
  }
  const can = it => { try { fr(sayFr(it)); en(it.en, u.from || it.from); return true; } catch { return false; } }, items = u.items.filter(can); if (!items.length || (!OWN[u.id] && items.length < u.items.length * .7)) return null;
  const Q = buildCues(items, OWN[u.id] ? '' : u.id), S = Q.map((c, k) => {
    const it = c.teach || c.ask, from = u.from || it.from, F = fr(sayFr(it)), ex = it.ex && it.exEn && clipUrl(it.ex) ? [{ url: clipUrl(it.ex) }] : null;
    const P = c.teach ? [...F, gap(500), en(it.en, from), gap(500), ...F, gap(900), ...(ex ? [...ex, gap(600), en(it.exEn, from), gap(600), ...ex, gap(900)] : [...F, gap(700)])] : [en(it.en, from), gap(2800 + Math.min(2600, 45 * it.fr.length)), { mark: true }, ...F, gap(900), ...F, gap(800)];
    return { ...c, parts: [...(k ? [] : hello), ...P, ...(k === Q.length - 1 ? bye : [])] };
  });
  return { ...await buildTrack(S), cues: S };
}
// The last few recordings are kept. Another voice (the woman's or the man's) is another recording.
const made = new Map(); const sound = u => {
  const k = u.id + voiceName(); if (OWN[u.id]) return soundOf(u).catch(() => null);
  if (!made.has(k)) { if (made.size > 3) made.delete(made.keys().next().value); made.set(k, soundOf(u).catch(() => { made.delete(k); return null; })); }
  return made.get(k);
};

function screenEars() {
  const nx = nextEars() || wordLessons().find(x => !state.ear[x.id]), row = u => `<li><a class="zrow" href="#/ear/${u.id}">${u.kind ? stopPic({ kind: u.kind, id: u.id }, mark(state.ear[u.id])) : art('cards', state.ear[u.id] ? 'leaf' : 'sun')}<span class="grow">${esc(u.title)}${state.ear[u.id] ? `<span class="small muted sub">Heard ${state.ear[u.id].n > 1 ? state.ear[u.id].n + ' times' : 'once'}</span>` : ''}</span></a></li>`;
  const own = (id, face, sub) => `<li><a class="zrow" href="#/ear/${id}">${art(...face)}<span class="grow">${OWN[id]().title}<span class="small muted sub">${sub}</span></span></a></li>`;
  render('Listen without looking', `<section class="lead"><h2>Lessons for your ears</h2><p>For walking, cooking or the bus. You hear the French and its meaning. Later you hear only the English, there is time to think, and then the French comes. You can lock your phone, the lesson goes on.</p>${nx ? `<a class="btn primary wide startbtn" href="#/ear/${nx.id}">${esc(nx.title)}</a>` : '<a class="btn primary wide startbtn" href="#/ear/mix">Mixed review</a>'}</section>
    <ul class="rows">${own('mix', ['again', 'sun'], '12 words from your latest lessons')}${waiting().length ? own('due', ['cards', 'teal'], `${waiting().length} word cards to hear, then answer them faster`) : ''}${missedOpen().length ? own('missed', ['bulb', 'pink'], `${Math.min(MANY, missedOpen().length)} words you got wrong`) : ''}</ul>
    <div class="shelves">${groups().map(g => `<details class="shelf" name="ears"><summary>${art(...g.face)}<span class="grow">${g.name}<span class="sub">${heardOf(g)} of ${g.units.length} heard</span></span></summary><ul class="rows">${g.units.map(row).join('')}</ul></details>`).join('')}</div>`, { back: '#/practice', tab: 'practice' });
}
export function screenEar(id) {
  let l = OWN[id] ? OWN[id]() : all().find(x => x.id === id); if (!l || !(l.items || l.lines).length) return screenEars();
  // Q = the steps, i = the step now, S = the lesson as one recording (null = clip by clip, with the phone's voice for what is missing)
  let Q = l.lines ? l.lines.map((x, k) => ({ teach: { fr: x[1], en: l.en[k] } })) : buildCues(l.items, OWN[id] ? '' : id), i = 0, on = false, run = 0, lock = null, S = null, open = true, soon = null;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const wake = v => { lock?.(); lock = v ? stayOn() : null; };
  let seen = ''; const show = (it, ask) => { const f = $('#eFr'), key = i + (ask ? '?' : ''); if (!f || seen === key) return; seen = key; f.innerHTML = ask ? '<span class="muted">…</span>' : esc(it.fr); f.classList.toggle('long', it.fr.length > 24); $('#eEn').textContent = it.en; $('#ePr').innerHTML = ask || l.lines ? '' : pronHtml(it.fr, it.pron); $('#eEx').innerHTML = !ask && it.ex && S ? `<span lang="fr">${esc(it.ex)}</span><span class="muted">${esc(it.exEn)}</span>` : ''; $('#eBar').style.width = Math.round((i + 1) / Q.length * 100) + '%'; $('#eSt').textContent = ask ? 'How do you say it?' : ''; };
  const btn = () => { const b = $('#ePlay'); if (b) b.classList.toggle('playing', on), b.innerHTML = on ? '<svg class="i" viewBox="0 0 24 24"><path d="M8.5 5.5v13M15.5 5.5v13" stroke-width="3"/></svg> Pause' : '▶ Play'; };
  const time = t => { let k = 0; while (k + 1 < S.at.length && S.at[k + 1] <= t + .02) k++; if (k !== i) { i = k; place(); } show(word(Q[k]), !!Q[k].ask && t < S.mark[k]); if (!soon && S.sec - t < 90 && after(l)) { const n = soon = {}; following(l).then(x => Object.assign(n, x)); } };
  // Where it stopped: kept on this device at every step, also when the phone closes the app. Not for the mixed lessons, which are new every time.
  const spot = () => 'ear-' + l.id, place = () => { if (!OWN[l.id]) keepHalfway(spot(), { i, of: Q.length }); };
  const goOn = () => { const p = !OWN[l.id] && halfway(spot()); if (!p || p.of !== Q.length) return; i = p.i; if (S) track.seek(S.at[i]); seen = ''; show(word(Q[i]), !!Q[i].ask); const e = $('#eSt'), b = $('#ePlay'); if (e) e.textContent = `You stopped at step ${i + 1} of ${Q.length}`; if (b && !on) b.textContent = '▶ Carry on'; };
  const use = s => { S = s; Q = s.cues; i = 0; track.open(s.blob, { title: l.title, time, end: ended, state: v => { on = v; btn(); }, back: () => jump(-1), next: () => jump(1) }); const n = $('#eNote'); if (n) n.textContent = NOTE; const m = $('#eMin'); if (m) m.textContent = `about ${Math.max(1, Math.round(s.sec / 60 / .95))} min`; goOn(); };
  const keep = () => { dropHalfway(spot()); if (!OWN[l.id]) state.ear[l.id] = { date: today(), n: (state.ear[l.id]?.n || 0) + 1 }; dayRec(); bump('ear'); save(); };
  // The phone is locked: the next lesson of the group begins by itself, its sound is ready already. With the screen on, the last page comes.
  function ended() { const nx = soon?.ready && document.hidden ? soon : null; if (!nx) return done(); keep(); l = nx.u; soon = null; seen = ''; draw(); use(nx.ready); track.play(); }
  const go = async () => {
    if (S) return track.play(); const me = ++run; on = true; btn();
    if (wanted) { track.warm(); $('#eSt').textContent = 'Getting the sound ready'; const s = await wanted; if (!open || me !== run) return; $('#eSt').textContent = ''; wanted = null; if (s) { use(s); return track.play(); } }
    wake(true);
    while (on && me === run && i < Q.length) {
      const c = Q[i], it = c.teach || c.ask, t = sayFr(it), en = bareEn(it.en); const ok = () => on && me === run;
      if (c.teach) { show(it); await speak(t, { rate: .85 }); if (!ok()) return; await wait(350); await speakEn(en); if (!ok()) return; await wait(350); await speak(t, { rate: .55 }); if (!ok()) return; await wait(500); await speak(t, { rate: .85 }); }
      else { show(it, true); await speakEn('How do you say: ' + en + '?'); if (!ok()) return; await wait(3200); if (!ok()) return; show(it); await speak(t, { rate: .85 }); if (!ok()) return; await wait(900); await speak(t, { rate: .85 }); }
      if (!ok()) return; await wait(700); if (!ok()) return; i++; place();
    }
    if (me === run && i >= Q.length) done();
  };
  const halt = () => { on = false; run++; if (S) track.pause(); else stop(); wake(false); btn(); };
  const done = () => {
    halt(); keep(); track.close(); const nx = after(l) || (l.kind === 'lesson' ? nextEar() : null), n = (l.items || l.lines).length;
    render(l.title, `${fin({ stop: { kind: 'ear', id: l.id }, title: 'Finished', text: l.lines ? l.first ? 'You heard all of it, three times.' : 'You heard the whole chapter.' : `You heard ${n} ${l.items?.[0].fr.length > 24 ? 'sentences' : 'words'}, several times each.` })}${stage() === 0 ? finishHtml() : `${nx ? `<a class="btn primary wide startbtn" href="#/ear/${nx.id}">Next: ${esc(nx.title)}</a>` : ''}<a class="btn wide" style="margin-top:8px" href="#/today">Back to your path</a>`}`, { back: '#/ear', tab: 'practice' });
  };
  const jump = d => { i = Math.max(0, Math.min(Q.length - 1, i + d)); place(); if (S) { track.seek(S.at[i]); return show(word(Q[i]), !!Q[i].ask); } const was = on; halt(); const c = Q[i]; show(c.teach || c.ask, !!c.ask); if (was) go(); };
  const AWAKE = 'Keep this screen open. The sound stops when the phone locks, so the app keeps the screen on while it plays.', NOTE = 'You can lock your phone, the lesson goes on. Then the next one starts by itself, until you press pause.';
  function draw() {
    render(l.title, `<div class="zbar"><i id="eBar" style="width:0"></i></div><section class="earcard"><p id="eSt" class="muted"></p><div class="zword" id="eFr" lang="fr">${esc(l.title)}</div><div class="zen" id="eEn">${l.lines ? `${l.lines.length} sentences` : `${l.items.length} ${l.items[0].fr.length > 24 ? 'sentences' : 'words'}`}, <span id="eMin">about ${Math.max(3, Math.round(Q.length * 9 / 60))} min</span></div><div id="ePr"></div><p id="eEx"></p></section>
    <div class="earbtns"><button id="eBack" aria-label="Back one">⏮</button><button class="primary" id="ePlay">▶ Play</button><button id="eFwd" aria-label="Skip">⏭</button></div>${speedHtml()}
    <p class="small muted center" id="eNote">${teacherVoice() ? '' : AWAKE}</p>`, { back: '#/ear', tab: 'practice' });
    // Another voice is chosen: the same lesson again from the same step, said by that voice.
    $('#view').querySelectorAll('[data-teacher]').forEach(b => b.addEventListener('click', () => setTimeout(change)));
    $('#ePlay').onclick = () => (on ? halt() : go()); $('#eBack').onclick = () => jump(-1); $('#eFwd').onclick = () => jump(1); onLeave(leave);
  }
  const change = async () => {
    if (!open || l.lines) return; const at = i, was = on; halt(); if (!teacherVoice()) { track.close(); S = wanted = null; $('#eNote').textContent = AWAKE; return; }
    const s = await sound(l); if (!open || !s) return; use(s); i = Math.min(at, Q.length - 1); if (i) { track.seek(S.at[i]); seen = ''; show(word(Q[i]), !!Q[i].ask); } if (was) track.play();
  };
  const leave = () => { open = false; halt(); track.close(); soon = null; };
  let wanted = teacherVoice() ? sound(l) : null; draw();
  wanted?.then(s => { if (!open || !wanted || on) return; wanted = null; if (s) use(s); else { $('#eNote').textContent = AWAKE; goOn(); } });
  if (!wanted) goOn();
}

// ---------- One minute a day ----------
const EASY = [
  ['Say hello and tell me your name.', [['Bonjour !', 'Hello!'], ["Je m'appelle …", 'My name is …'], ['Enchanté !', 'Nice to meet you!']], 'z18'],
  ['Say where you live and where you work or study.', [["J'habite à …", 'I live in …'], ['Je travaille à …', 'I work in …'], ['Je suis étudiant.', "I'm a student."]], 'z18'],
  ['Say how you are today.', [['Ça va bien.', "I'm fine."], ['Je suis fatigué.', "I'm tired."], ['Je suis content.', "I'm happy."]], 'z18'],
  ['Talk about your family.', [["J'ai un frère.", 'I have a brother.'], ["J'ai une sœur.", 'I have a sister.'], ['Ma mère habite à …', 'My mother lives in …']], 'z19'],
  ['Say what day it is, and what day you like.', [["Aujourd'hui, c'est lundi.", 'Today is Monday.'], ["J'aime le samedi.", 'I like Saturdays.'], ['Le dimanche, je suis à la maison.', "On Sundays I'm at home."]], 'z21'],
  ['Count as far as you can.', [['un, deux, trois', 'one, two, three'], ['dix, onze, douze', 'ten, eleven, twelve'], ['vingt, vingt et un', 'twenty, twenty-one']], 'z23'],
  ['Order something in a café.', [['Bonjour, je voudrais un café.', 'Hello, I would like a coffee.'], ["C'est combien ?", 'How much is it?'], ['Merci, bonne journée !', 'Thank you, have a good day!']], 'z27'],
  ['Describe something you can see right now.', [["C'est petit.", "It's small."], ["C'est rouge.", "It's red."], ["C'est très beau.", "It's very beautiful."]], 'z28'],
  ['Say what you like and what you don\'t like.', [["J'aime le café.", 'I like coffee.'], ["Je n'aime pas la neige.", "I don't like snow."], ["J'aime marcher.", 'I like walking.']], 'z32'],
  ['Say what you are going to do tomorrow.', [['Demain, je vais travailler.', 'Tomorrow I am going to work.'], ['Je vais étudier.', 'I am going to study.'], ['Je vais rester à la maison.', 'I am going to stay home.']], 'z34'],
  ['Talk about today\'s weather.', [['Il fait froid.', "It's cold."], ['Il neige.', "It's snowing."], ['Demain, il va faire beau.', "Tomorrow it's going to be nice."]], 'z36'],
  ['Describe your home.', [["J'habite dans un appartement.", 'I live in an apartment.'], ['Il y a une cuisine.', 'There is a kitchen.'], ["C'est un peu petit.", "It's a bit small."]], 'z35'],
];
const day = () => Math.floor(new Date(today() + 'T12:00').getTime() / 864e5);
export function todaysChallenge() {
  if (stage() === 2 && C.v2['question-bank']) { const q = C.v2['question-bank'].topics.flatMap(t => t.task3.map(x => ({ q: x, topic: t.en || t.topic }))); const x = q[day() % q.length]; return { fr: x.q, topic: x.topic, help: [['Je pense que …', 'I think that …'], ['Par exemple, …', 'For example, …'], ["D'un autre côté, …", 'On the other hand, …']] }; }
  const k = EASY.filter(x => lessonDone(x[2])), o = k.length ? k : EASY.slice(0, 1); const x = o[day() % o.length]; return x && { q: x[0], help: x[1] };
}
export async function screenChallenge() {
  const c = todaysChallenge(); const opt = { back: '#/practice', tab: 'practice' };
  let rec = null, t0, tick, recs = [], msg = '', gone = false; const urls = []; const url = r => { const u = URL.createObjectURL(r.blob); urls.push(u); return u; };
  onLeave(() => { gone = true; end(); urls.forEach(u => URL.revokeObjectURL(u)); stop(); });
  const load = async () => { try { recs = (await REC.allRecs()).filter(r => r.kind === 'day'); } catch { recs = []; } };
  // Also when the page is left or a call comes in the middle: what was said is kept.
  const end = async () => {
    clearInterval(tick); const x = rec; if (!x) return; rec = null; const r = await x.stop(); if (r.secs < 2) { if (!gone) { toast('Too short, not saved.'); draw(); } return; }
    try { await REC.putRec({ id: 'd' + Date.now().toString(36), kind: 'day', date: today(), week: 0, prompt: c.q || c.fr, blob: r.blob, mime: r.mime, secs: r.secs }); toast('Saved on this device'); } catch { toast('Could not save the recording.'); }
    dayRec(); bump('challenge'); bump('speaking'); save(); if (gone) return; await load(); if (!gone) draw();
  };
  const draw = () => {
    const last = recs[recs.length - 1], first = recs[0];
    render('One minute a day', `${host(`${c.topic ? `<small>${esc(c.topic)}</small>` : ''}<div class="zword${c.fr ? ' tapfr" lang="fr' : ''}">${esc(c.q || c.fr)}</div>`, { tint: 'sun', long: (c.q || c.fr).length > 30 })}
      <p class="muted">Talk for up to one minute. Short sentences are fine, and so are pauses.</p>
      ${!REC.canRecord ? '<div class="note">This browser cannot record here. You can still say it out loud.</div>' : rec ? '<button class="recbtn live" id="st"><span class="dot"></span><b id="ck">0:00</b>Stop and save</button><span class="tline run" style="--d:60s"><i></i></span>' : `<button class="recbtn" id="go"><span class="dot"></span>${last?.date === today() ? 'Record again' : 'Start talking'}</button>`}
      ${msg ? `<div class="note">${esc(msg)}</div>` : ''}
      <section class="group"><h3>Sentences you can use</h3><ul class="rows">${c.help.map(([f, e]) => `<li><button class="zrow plain" data-say="${esc(f.replace('…', ''))}"><span class="znum">🔊</span><span class="grow"><b lang="fr">${esc(f)}</b><span class="small muted sub">${esc(e)}</span></span></button></li>`).join('')}</ul>${speedHtml()}</section>${c.fr ? answerHtml(c.fr) : ''}
      ${last ? `<section class="group"><h3>Your recordings</h3><p class="small muted">Latest, ${niceDay(last.date)}, ${fmtTime(last.secs)}</p><audio controls preload="none" src="${url(last)}"></audio>${first !== last ? `<p class="small muted">Your first one, ${niceDay(first.date)}, ${fmtTime(first.secs)}</p><audio controls preload="none" src="${url(first)}"></audio>` : ''}<button class="small" id="dl">Delete the latest</button><p class="small muted">Recordings stay on this device only.</p></section>` : ''}`, opt);
    view().querySelectorAll('[data-say]').forEach(b => b.onclick = () => speak(b.dataset.say, { rate: .75 })); wireAnswers();
    if ($('#go')) $('#go').onclick = async () => { msg = ''; stop(); $('#go').disabled = true; try { const r = await REC.start(null, () => end()); if (gone) { r.stop(); return; } rec = r; t0 = Date.now(); draw(); tick = setInterval(() => { const s = (Date.now() - t0) / 1000; const k = $('#ck'); if (k) k.textContent = fmtTime(s); if (s >= 60) $('#st')?.click(); }, 500); } catch (e) { rec = null; if (gone) return; msg = e.name === 'NotAllowedError' ? 'The microphone is blocked for this site. Allow it in your browser settings.' : 'The microphone did not start.'; draw(); } };
    if ($('#st')) $('#st').onclick = () => end();
    if ($('#dl')) $('#dl').onclick = async () => { if (!confirm('Delete this recording? It cannot be undone.')) return; await REC.delRec(last.id); await load(); draw(); };
  };
  await load(); draw();
}
