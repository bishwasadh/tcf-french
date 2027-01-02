// State, saving, backup and Firebase sync.
import { firebaseConfig } from '../firebase-config.js';

const KEY = 'tcf-french-state-v1';

export function today(d = new Date()) {
  const z = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
}
export function daysBetween(a, b) {
  return Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 86400000);
}
export function addDays(day, n) {
  const d = new Date(day + 'T12:00'); d.setDate(d.getDate() + n); return today(d);
}

// Does this word card come back now? After minutes: at that minute. After a day or more: from the morning of that day, not only at the hour it was learned.
export const isDue = (c, now = new Date()) => !!c && (new Date(c.due) <= now || (c.scheduled_days >= 1 && new Date(c.due) < new Date(now).setHours(24, 0, 0, 0)));

function blank() {
  return {
    v: 1, createdAt: today(), updatedAt: 0,
    settings: { theme: 'auto', rate: 0.9, newPerDay: 10 },
    placement: null,          // {date, listening, reading, writing, speaking}
    cards: {},                // wordId -> ts-fsrs card (JSON)
    newIntro: {},             // day -> number of new words introduced
    done: {},                 // itemId -> {ok, date, n}
    mistakes: {},             // key -> {key, skill, itemId, src, type, date, fixed, fixedDate, n}
    days: {},                 // day -> {blocks:{...}, counts:{...}}
    mocks: {},                // attemptId -> {mockId, date, listening, reading, writing, speaking, ...}
    activeMock: null,
    phrases: {},              // phraseId -> {ok, date}
    writings: [],             // every text the learner saved, never cut: {id, date, task, prompt, text, words, mark, lvl}
    // Version 2
    myWords: {},              // id -> {id, fr, lemma, en, ex, date, at}  (tap-a-word "Save": keepWord() and dropWord())
    grammar: {},              // lessonId -> {date, right, of}
    drills: {},               // kind -> {n, ok, date}; drills.wrong: {itemKey: n}
    shadow: {},               // day -> {id, mins}
    repeat: {},               // sentenceId -> {best, date}
    checkpoint: null,         // {date, mockDate, all5}
    // Start from zero (v3)
    path: null,               // null/'zero' = starting from zero, 'some' = already knows some French
    zero: {},                 // lessonId -> {date, right, of}
    scenes: {},               // sceneId -> {date, right, of, role}
    build: {},                // sentence block id -> {date, right, of}
    feed: {},                 // feed card key -> {date, n, know}
    ear: {},                  // hands-free lesson id -> {date, n}
    missed: {},               // French text -> {fr, en, n, ok, okDay, done, at}  (words you miss)
    rounds: {},               // round id -> {k, date, at, r, of}  (results of short practice)
    cases: {},                // case of the game -> {date, at, n, right, of, left} (js/detective.js)
    skips: {},                // step of the course the learner went past without finishing it -> day (it stays open and is not done)
    stage2At: null,           // day the full TCF plan opened
    // Only there when needed, for two devices (merge): setAt: setting -> when it was chosen · gone: id of a word of myWords that was taken out -> {at, day, ex}
  };
}

// Until v5.15 the listening questions had their own speed list (rate). Now one slider (pace) does it all: a speed chosen there moves to the slider, once.
function oneSpeed(s) {
  const t = s.settings; if (t && t.rate !== .9) { if (t.rate > 0) t.pace = Math.round(Math.max(.5, Math.min(1.3, (t.pace || 1) * t.rate / .9)) * 10) / 10; t.rate = .9; }
  return s;
}
// true = something was saved, but it could not be read. It is put aside, never overwritten, and js/copies.js offers the copy of the day before.
export let damaged = false;
let last = null, ran = 'null';                            // what this window last read or wrote, and the running test it knew then (see "Two windows")
export let state = load();
function load() {
  let raw = null;
  try {
    raw = last = localStorage.getItem(KEY); const s = JSON.parse(raw);
    if (s && s.v === 1) ran = JSON.stringify(s.activeMock || null);
    if (s && s.v === 1) return oneSpeed(Object.assign(blank(), s));
  } catch (e) { /* see below */ }
  if (raw) { damaged = true; try { if (!localStorage.getItem(KEY + '-damaged')) localStorage.setItem(KEY + '-damaged', raw); } catch { } }
  return blank();
}

// ---------- Which settings were chosen, and when ----------
// save() sees by itself that a setting has changed since the last time and notes the moment. So a setting somebody chose wins over a standard value nobody touched.
let seen = { ...state.settings };
function noteSettings() {
  const now = state.settings; for (const k of new Set([...Object.keys(now), ...Object.keys(seen)])) if (now[k] !== seen[k]) { const at = state.setAt ||= {}; at[k] = Math.max(Date.now(), (at[k] || 0) + 1); }
  seen = { ...now };
}

// A round with skipped questions is not a full result, so it never takes the place of a better one from before.
export const keepBest = (old, right, of, skipped) => (skipped && old?.of > 0 && old.right / old.of > right / Math.max(1, of) ? { right: old.right, of: old.of } : { right, of });

// ---------- My words: saved, and taken out again ----------
// A word that is taken out leaves a note (gone), or another device that still has it would bring it back. A word saved later than its note stays.
export function keepWord(w) { state.myWords[w.id] = { ...w, date: today(), at: Math.max(Date.now(), (state.gone?.[w.id]?.at || 0) + 1) }; }
export function dropWord(id) {
  const w = state.myWords[id]; if (!w) return; const day = today();
  (state.gone ||= {})[id] = { at: Math.max(Date.now(), w.at || 0), day: (w.date || '') > day ? w.date : day, ...(w.at ? {} : { ex: w.ex || '' }) };
  delete state.myWords[id]; delete state.cards[id];
}
// Was this word taken out after it was saved? Words from before 5.92 know only the day they were saved. On that same day it must be the very same one; when in doubt it stays.
const isGone = (w, g) => !!g && (w.at ? w.at <= g.at : (w.date || '') < g.day || (w.date === g.day && (w.ex || '') === g.ex));
const joinGone = (a, b) => { const G = { ...a }; for (const [id, g] of Object.entries(b || {})) if (!(G[id]?.at >= g.at)) G[id] = g; return G; };
// The learner brings back a copy or opens a backup on purpose: the words in it that were taken out on this device are wanted again.
export function wanted(s) { for (const [id, w] of Object.entries(s.myWords || {})) if (state.gone?.[id] && !state.myWords[id]) w.at = Math.max(Date.now(), state.gone[id].at + 1); return s; }

const listeners = new Set();
export function onSave(fn) { listeners.add(fn); }

// A browser gives the app about 5 MB, room for a few thousand texts beside the progress. When something does not fit, nothing is thrown away to make room:
// it stays in the open app, and app.js says so on every page until it is stored (onFull).
let full = false; const fullListeners = new Set();
export const storageFull = () => full;
export function onFull(fn) { fullListeners.add(fn); }
// Stores one thing on this device. false = it is not stored.
export function put(key, value) {
  let ok = true; try { localStorage.setItem(key, value); } catch (e) { ok = false; console.warn(e); }
  if ((key === KEY || !ok) && full === ok) { full = !ok; fullListeners.forEach(fn => fn()); }
  return ok;
}

// true = everything is stored on this device
export function save() {
  noteSettings(); state.updatedAt = Date.now();
  look(); const ok = store(); wrote = Date.now();
  listeners.forEach(fn => fn());
  changed();
  return ok;
}

// ---------- Two windows of the app on one device ----------
// Each window has its own copy of the progress in memory, so the older one could write over what the other has just saved. Before every save it therefore looks whether
// something new is stored. If so, both are joined (merge() drops nothing) in what is written, and the page itself takes it in at the next quiet moment (takeNew).
let beside = null, test = null;                             // test: the one that runs in the other window. It is kept in what is stored, but never opens here by itself
const carried = () => JSON.stringify(state.activeMock || null) === ran;      // this window has not touched the running test, so the word of the other one counts
function look() {
  let raw = null; try { raw = localStorage.getItem(KEY); } catch { } if (!raw || raw === last) return;
  let s; try { s = JSON.parse(raw); } catch { return; } if (s?.v !== 1) return;
  last = raw; beside = Object.assign(blank(), s);
  test = s.activeMock || null; if (!test && carried() && !/^#\/mockrun/.test(location.hash)) { state.activeMock = null; ran = 'null'; }      // it has ended there
}
function store() {
  const mine = !carried(), all = beside ? merge(state, beside) : state, json = JSON.stringify(!mine && test ? { ...all, activeMock: test } : all), ok = put(KEY, json);
  if (ok) { last = json; if (mine) { test = state.activeMock || null; ran = JSON.stringify(test); } } return ok;
}
// Another window has saved, or this one slept meanwhile (a phone tells a sleeping window nothing).
const glance = () => {
  look(); if (!beside) return;
  // Two windows that save in the same moment do not see each other yet, and the later one wins. So the first looks whether its own work is still there, and adds it once more if not.
  const theirs = { ...beside, updatedAt: Infinity }, lost = Date.now() - wrote < 3000 && (!same(merge(theirs, state), theirs) || (!test && !!state.activeMock));      // later than that it was seen, and what is missing was undone there on purpose
  if (lost) { clearTimeout(mend); mend = setTimeout(() => { look(); if (store()) beside = JSON.parse(last); if (takeNew()) taken(); }, 200 + Math.random() * 400); } else if (takeNew()) taken();
};
let mend = null, wrote = 0;
if (typeof addEventListener === 'function') { addEventListener('storage', e => { if (e.key === KEY) glance(); }); addEventListener('pageshow', glance); document.addEventListener('visibilitychange', () => { if (!document.hidden) glance(); }); }
// A text the learner has finished. All of them are kept. Call save() after it, and remove the draft only when save() says true.
export function keepText(t) { const w = { id: Date.now().toString(36), date: today(), ...t }; state.writings.push(w); return w; }
// The texts of two devices, or of a device and a backup: every one of them, in the order they were written.
const joinTexts = (a = [], b = []) => {
  const all = new Map(a.map(w => [w.id, w])); for (const w of b) if (!all.has(w.id) || (w.mark && !all.get(w.id).mark)) all.set(w.id, w);
  return [...all.values()].sort((x, y) => (x.date === y.date ? (x.id < y.id ? -1 : x.id > y.id ? 1 : 0) : x.date < y.date ? -1 : 1));
};
// For the study clock: adds seconds to what is saved on this device and touches nothing else, so a page left open can never write old progress over new.
export function addSeconds(n) {
  try {
    const s = JSON.parse(localStorage.getItem(KEY)); if (!s) return;
    const d = (s.days ||= {})[today()] ||= { blocks: {}, counts: {} }; d.counts.sec = (d.counts.sec || 0) + n;
    look(); last = JSON.stringify(s); localStorage.setItem(KEY, last); dayRec().counts.sec = d.counts.sec;
  } catch (e) { console.warn(e); }
}
export function replaceState(s) {
  state = oneSpeed(Object.assign(blank(), s)); seen = { ...state.settings }; beside = null; try { last = localStorage.getItem(KEY); } catch { }      // on purpose: this takes the place of what is stored
  save();
}

export function dayRec(day = today()) {
  if (!state.days[day]) state.days[day] = { blocks: {}, counts: {} };
  return state.days[day];
}
export function bump(kind, n = 1) {
  const d = dayRec(); d.counts[kind] = (d.counts[kind] || 0) + n;
}

// ---------- Backup / restore ----------
export function exportBackup() {
  const drafts = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i), v = localStorage.getItem(k); if (k.startsWith('draft-') && v) drafts[k] = v; }      // what you have begun to write
  const name = `tcf-french-backup-${today()}.json`, blob = new Blob([JSON.stringify({ ...state, drafts }, null, 1)], { type: 'application/json' });
  // On an iPhone a download from the Home Screen app opens a page without a way back (WebKit bug 290847). There the share sheet does it: "Save to Files".
  if (/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
    const files = [new File([blob], name, { type: blob.type })];
    if (navigator.canShare?.({ files })) { navigator.share({ files }).catch(e => { if (e.name !== 'AbortError') download(blob, name); }); return; }
  }
  download(blob, name);
}
function download(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
export async function importBackup(file) {
  let read; try { read = JSON.parse(await file.text()); } catch { } const { drafts, ...s } = read || {};
  if (s.v !== 1) throw new Error('This is not a TCF French backup file.');
  s.writings = joinTexts(s.writings, state.writings);      // the progress is the one of the backup, but no text gets lost
  if (state.gone) { wanted(s); s.gone = joinGone(s.gone, state.gone); }
  for (const [k, v] of Object.entries(drafts || {})) if (k.startsWith('draft-') && typeof v === 'string' && !localStorage.getItem(k)) put(k, v);
  replaceState(s); if (full) throw new Error('The backup is open, but it could not be stored on this device.');
}

// ---------- Merge (so two devices never wipe each other's work) ----------
function later(a, b, field) { return (a?.[field] || '') >= (b?.[field] || '') ? a : b; }
// Each setting by itself: the one chosen last wins. Where nobody knows when (chosen before 5.92), a chosen value wins over the standard one, and between two chosen ones the newer device.
const FIRST = blank().settings, untouched = (k, v) => v == null || v === FIRST[k];
function joinSettings(out, other) {
  const x = out.settings ||= {}, y = oneSpeed({ settings: { ...other.settings } }).settings, X = out.setAt || {}, Y = other.setAt || {}, at = { ...X };
  for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) {
    const tx = X[k] || 0, ty = Y[k] || 0; if (ty > tx || (!tx && !ty && untouched(k, x[k]) && !untouched(k, y[k]))) x[k] = y[k]; if (ty > tx) at[k] = ty;
  }
  if (Object.keys(at).length) out.setAt = at;
}
function joinWords(out, other) {
  const G = joinGone(out.gone, other.gone), W = {}, when = w => [w.date || '', w.at || 0];
  for (const id of new Set([...Object.keys(out.myWords), ...Object.keys(other.myWords || {})])) {
    const [p, q] = [out.myWords[id], other.myWords?.[id]].filter(w => w && !isGone(w, G[id])); if (!p) continue;
    const [d, t] = when(p), [e, u] = q ? when(q) : when(p); W[id] = e > d || (e === d && u > t) ? q : p;
  }
  out.myWords = W; if (!Object.keys(G).length) return; out.gone = G; for (const id of Object.keys(G)) if (!W[id]) delete out.cards[id];
}
export function merge(a, b) {
  const aNewer = (a.updatedAt || 0) >= (b.updatedAt || 0);
  const out = oneSpeed(structuredClone(aNewer ? a : b));
  const other = aNewer ? b : a;
  for (const k of ['cards', 'newIntro', 'done', 'mistakes', 'days', 'mocks', 'phrases', 'myWords', 'grammar', 'drills', 'shadow', 'repeat', 'zero', 'scenes', 'ear', 'build', 'feed', 'missed', 'rounds', 'skips', 'cases']) out[k] ||= {};
  out.writings ||= [];
  // cards: keep the one reviewed most recently
  for (const [k, c] of Object.entries(other.cards || {})) {
    const mine = out.cards[k];
    if (!mine || (c.last_review || '') > (mine.last_review || '')) out.cards[k] = c;
  }
  for (const [k, v] of Object.entries(other.newIntro || {})) out.newIntro[k] = Math.max(v, out.newIntro[k] || 0);
  for (const [k, v] of Object.entries(other.done || {})) out.done[k] = out.done[k] ? later(out.done[k], v, 'date') : v;
  for (const [k, v] of Object.entries(other.mistakes || {})) {
    const m = out.mistakes[k];
    if (!m) out.mistakes[k] = v;
    else { m.fixed = m.fixed || v.fixed; m.n = Math.max(m.n || 1, v.n || 1); }
  }
  for (const [k, v] of Object.entries(other.days || {})) {
    const d = out.days[k] || (out.days[k] = { blocks: {}, counts: {} });
    for (const [blk, x] of Object.entries(v.blocks || {})) if (x) d.blocks[blk] = true;
    for (const [c, n] of Object.entries(v.counts || {})) d.counts[c] = Math.max(n, d.counts[c] || 0);
  }
  for (const [k, v] of Object.entries(other.mocks || {})) {
    const m = out.mocks[k];
    if (!m) out.mocks[k] = v;
    else for (const f of Object.keys(v)) if (m[f] == null && v[f] != null) m[f] = v[f];   // answers, texts and marks from both
  }
  for (const [k, v] of Object.entries(other.phrases || {})) out.phrases[k] = out.phrases[k] ? later(out.phrases[k], v, 'date') : v;
  if (!out.placement && other.placement) out.placement = other.placement;
  // Version 2: keep whichever record is newer; never drop one that only the other device has.
  joinSettings(out, other); joinWords(out, other);
  for (const k of ['grammar', 'shadow', 'repeat', 'zero', 'scenes', 'ear', 'build', 'feed', 'skips', 'cases']) for (const [id, v] of Object.entries(other[k] || {})) out[k][id] = out[k][id] ? later(out[k][id], v, 'date') : v;
  for (const k of ['missed', 'rounds']) for (const [id, v] of Object.entries(other[k] || {})) if (!out[k][id] || (v.at || 0) > (out[k][id].at || 0)) out[k][id] = v;
  for (const [id, v] of Object.entries(other.drills || {})) {
    const m = out.drills[id];
    if (!m) out.drills[id] = v;
    else if (id === 'wrong') { for (const [w, n] of Object.entries(v)) m[w] = Math.max(n, m[w] || 0); }
    else if ((v.n || 0) > (m.n || 0)) out.drills[id] = v;
  }
  // A running test belongs to the device it runs on (a = this device). It never jumps to the other one, and signing in never ends it.
  out.activeMock = a.activeMock || null;
  out.path ||= other.path || null; out.stage2At ||= other.stage2At || null;
  if (!out.checkpoint && other.checkpoint) out.checkpoint = other.checkpoint;
  out.writings = joinTexts(out.writings, other.writings);
  out.createdAt = [a.createdAt, b.createdAt].filter(Boolean).sort()[0] || out.createdAt;
  out.updatedAt = Math.max(a.updatedAt || 0, b.updatedAt || 0);
  return out;
}

// ---------- Firebase sync (email + password only) ----------
export const sync = { enabled: !!(firebaseConfig && firebaseConfig.apiKey), user: null, status: 'off', fb: null };
const syncListeners = new Set();
export function onSync(fn) { syncListeners.add(fn); }
function setStatus(s) { sync.status = s; syncListeners.forEach(fn => fn()); }

let missed = 0;
async function fb() {
  if (sync.fb) return sync.fb;
  // Before Safari 27.3 a part that did not arrive once counts as broken until the page is loaded again, whatever the line does. Under another address it is a new one.
  const m = await import('../vendor/firebase.js' + (missed ? '?again=' + missed : '')).catch(e => { missed++; throw e; });
  const app = m.initializeApp(firebaseConfig);
  const auth = m.getAuth(app);
  try { await m.setPersistence(auth, m.indexedDBLocalPersistence); } catch { await m.setPersistence(auth, m.browserLocalPersistence); }
  const db = m.getFirestore(app);
  sync.fb = { m, auth, db };
  return sync.fb;
}

export async function initSync() {
  if (!sync.enabled) return;
  try {
    const { m, auth } = await fb();
    m.onAuthStateChanged(auth, async user => {
      if (user?.uid !== sync.user?.uid) { takeNew(true); known = ''; }
      sync.user = user ? { email: user.email, uid: user.uid } : null;
      setStatus(user ? 'signed-in' : 'signed-out');
      if (user) await syncNow();
    });
    // By itself, without a button: when you come back to the app, when the internet is back, when you leave it with something new, and now and then while it is open.
    const back = () => { if (document.visibilityState !== 'hidden' && (dirty || Date.now() - lastRun > 5000)) syncNow(); }, leave = () => { if (dirty) syncNow(); };
    document.addEventListener('visibilitychange', () => (document.visibilityState === 'hidden' ? leave() : back()));
    addEventListener('focus', back); addEventListener('pageshow', e => { if (e.persisted) back(); }); addEventListener('pagehide', leave);
    addEventListener('online', () => syncNow()); addEventListener('offline', () => { if (sync.user) setStatus('offline'); });
    setInterval(() => { if (document.visibilityState !== 'hidden') back(); }, 300000);
  } catch (e) {      // the part for the account did not arrive: once more when the line is back, or after a while
    console.warn(e); setStatus(navigator.onLine ? 'error' : 'offline'); if (sync.fb || missed > 8) return;
    let gone = false; const go = () => { if (gone) return; gone = true; removeEventListener('online', go); initSync(); }; addEventListener('online', go); setTimeout(go, Math.min(300000, 5000 * 2 ** missed));
  }
}

export async function signIn(email, pass, create) {
  const { m, auth } = await fb();
  if (create) await m.createUserWithEmailAndPassword(auth, email, pass);
  else await m.signInWithEmailAndPassword(auth, email, pass);
}
export async function signOutUser() { const { m, auth } = await fb(); await m.signOut(auth); }
export async function resetPassword(email) { const { m, auth } = await fb(); await m.sendPasswordResetEmail(auth, email); }

// ---------- Two devices, one progress ----------
// One sync always does the same three things: read what the account has, join it with what is here (merge() drops nothing), and write only when the account
// lacks something. So a device with old progress can never write it over newer progress.
// What came from another device goes into the page only at a quiet moment (setCalm in js/app.js): never into a lesson, a test or a text that is open.
let dirty = false, timer = null, running = null, again = false, lastRun = 0, tries = 0;
let known = '';                                            // the text of the account that this device has already joined
let waiting = null;                                        // progress of another device that still has to go into this one
let calm = () => true, taken = () => { }, fresh = () => { };
export const setCalm = (isCalm, onTaken, onFresh) => { calm = isCalm; taken = onTaken; fresh = onFresh; };
const PAUSE = 2500, APART = 15000;                         // after a change, and between two syncs while you work
function syncIn(ms) { clearTimeout(timer); timer = setTimeout(() => syncNow(), ms); }
function changed() { dirty = true; if (sync.user) syncIn(Math.max(PAUSE, APART - (Date.now() - lastRun))); }
// Puts waiting progress into this device. True when there was some.
export function takeNew(now = false) {
  if (!(waiting || beside) || !(now || calm())) return false;
  const write = !!waiting; if (beside) state = merge(state, beside); if (waiting) state = merge(state, waiting); seen = { ...state.settings }; beside = waiting = null; if (write) { look(); store(); } listeners.forEach(fn => fn()); fresh(); return true;
}
// The same work? The order of the keys, the time and a running test don't count.
const NOT = new Set(['updatedAt', 'activeMock']);
function same(a, b, top = true) {
  if (a === b) return true; if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) return (a ?? null) === (b ?? null);
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (!(top && NOT.has(k)) && !same(a[k], b[k], false)) return false;
  return true;
}
const inTime = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('no answer')), ms))]);      // a phone that slept may never get one
async function once() {
  const { m, db } = await fb(), ref = m.doc(db, 'users', sync.user.uid), snap = await m.getDoc(ref), from = snap.metadata;
  if (from?.fromCache || from?.hasPendingWrites) throw new Error('not the answer of the account');      // on a bad connection the browser may answer with what it remembers: that may be old, so nothing is joined or written
  const text = snap.exists() ? snap.data().state : '';
  if (text && text !== known) { const s = JSON.parse(text); waiting = waiting ? merge(s, waiting) : s; }      // unreadable: stop here, never write over it
  const at = state.updatedAt, { json, left } = forCloud(waiting ? merge(state, waiting) : state); sync.onlyHere = left;
  if (!text || !same(JSON.parse(json), JSON.parse(text))) { await m.setDoc(ref, { state: json, updatedAt: Math.max(at || 0, waiting?.updatedAt || 0) }); known = json; } else known = text;
  if (state.updatedAt === at) dirty = false;
}
export function syncNow() {
  if (!sync.user) return Promise.resolve();
  if (!navigator.onLine) { setStatus('offline'); return Promise.resolve(); }
  if (running) { again = true; return running; }
  clearTimeout(timer); setStatus('syncing');
  return running = (async () => {
    try { do { again = false; lastRun = Date.now(); await inTime(once(), 25000); } while (again && dirty); tries = 0; sync.lastSync = new Date(); setStatus('synced'); }
    catch (e) { console.warn(e); setStatus(navigator.onLine ? 'error' : 'offline'); if (navigator.onLine && tries < 5) syncIn(20000 * 2 ** tries++); }
    finally { running = null; again = false; if (dirty && sync.status === 'synced') syncIn(APART); }
    if (takeNew()) taken();
  })();
}

// The account takes one document of 1 MB at most. When everything is bigger than that, the oldest texts stay on this device only (merge() keeps the texts of both sides,
// so nothing is lost by it), and after them the old results of short practice. Settings says how many texts that are.
const CLOUD = 1000000, bytes = s => new TextEncoder().encode(s).length;
export function forCloud(s, max = CLOUD) {
  let json = JSON.stringify(s), over = bytes(json) - max; if (over <= 0) return { json, left: 0 };
  let left = 0; for (const w of s.writings) { if (over <= 0) break; over -= bytes(JSON.stringify(w)) + 1; left++; }
  const c = { ...s, writings: s.writings.slice(left) }; if (over > 0) c.rounds = Object.fromEntries(Object.entries(s.rounds).sort((a, b) => b[1].at - a[1].at).slice(0, 300));
  return { json: JSON.stringify(c), left };
}
