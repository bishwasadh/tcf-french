// Phone voice (text-to-speech) and speech recognition helpers.
import { watch, wave } from './wave.js';
const synth = window.speechSynthesis;
let voices = [];
function loadVoices() { voices = synth ? synth.getVoices().filter(v => /^fr/i.test(v.lang)) : []; }
if (synth) { loadVoices(); synth.onvoiceschanged = loadVoices; }

// The app teaches Canadian French: 'main' = the device's Canadian voice first (Settings can switch it to France).
let mainAccent = 'qc'; let clips = {}; let clip = null;
export const setMainAccent = a => { mainAccent = a === 'fr' ? 'fr' : 'qc'; };
// The learner's own speed: one slider (speedHtml in say.js) for every sound in the app. Each sound has its usual speed, the slider multiplies it.
// Only the tests leave it out (real: true), so they stay like the exam.
let pace = 1, now = null, again = null, row = -1, last = null;   // now = the latest player, again = restarts the device voice, row = the token of several sounds in a row, last = the latest sound
const paced = (base, real) => Math.max(.5, Math.min(1.4, base * (real ? 1 : pace)));
// Every player gets its speed here, so the slider also changes a sound that is already playing. The voice does not get higher or lower.
export function atPace(player, base = 1, real = false) { now = { player, base, real }; player.preservesPitch = player.webkitPreservesPitch = true; player.defaultPlaybackRate = player.playbackRate = paced(base, real); return player; }
export function setPace(p) { pace = Math.max(.4, Math.min(1.4, Number(p) || 1)); if (now && !now.player.paused) atPace(now.player, now.base, now.real); }
// The learner's own recordings use the browser's player.
document.addEventListener('play', e => { if (e.target.matches?.('audio')) atPace(e.target); }, true);
export const isSounding = () => !!(again || endPlay || (now && !now.player.paused));
// The voice that is heard at this moment, for the lips of the people in the pictures (people.js). src is empty for the device's own voice.
export function voiceNow() {
  const p = now && !now.player.paused && !now.player.ended && !/^(data|blob):/.test(now.player.src) ? now.player : null;
  return p ? { on: p.currentTime > 0, src: p.src, t: p.currentTime, rate: p.playbackRate } : { on: !!(again && document.body.classList.contains('sounding')), src: '', t: 0, rate: 1 };
}
export const inRow = () => row === token;                       // also true in the short silence between two lines
export const respeak = () => again?.();                         // the device voice cannot change its speed in the middle: it says the line once more
export const heard = fn => { last = { fn, on: document.querySelector('[data-pace]') }; };
export const lastHeard = slider => (last?.on === slider ? last.fn : null);      // only a sound of the screen the slider is on
export const setClips = m => { clips = m || {}; };   // backup recordings for devices with no French voice at all
export const hasClip = t => !!clips[t] || !!voiceUrl(t) || (t[0] === '~' && !!humanUrl(t.slice(1)));
// A question where the sound is the only clue may only use a sound that was checked: our own clips, not the phone's voice (unless that is the chosen voice).
export const quizClip = t => !!voiceUrl(t) || (t[0] === '~' && !!humanUrl(t.slice(1))) || teacher === 'device' || mainAccent !== 'qc' || !hasTeachers();
// Real people saying the 26 letter names (data/v2/human.json). They are used for every "who speaks", so a letter always sounds right.
let human = {};
export const setHuman = h => { human = h || {}; };
// Words that never came out clearly with our own voices: a real person says them (speaker DenisdeShawi, Lingua Libre, played from Wikimedia Commons). Without internet the device says them.
let real = {};
export const setReal = a => { real = a || {}; };
const realUrl = t => { const a = real[t.trim()]; return a?.speaker === 'DenisdeShawi' && teacher !== 'device' && mainAccent === 'qc' ? a.url : null; };
function humanUrl(t) { for (const k of teacher === 'm' ? ['m'] : ['w']) if (human[k]?.files?.[t]) return human[k].dir + human[k].files[t]; return null; }
// The app's own two Canadian voices: 'w' woman, 'm' man. 'device' = the phone's or computer's voice.
let voiceSets = {}; let teacher = 'w';
const plain = t => t.toLowerCase().replace(/’/g, "'").replace(/\s*[.!…]+\s*$/, '').replace(/…/g, '').replace(/\s+/g, ' ').trim();   // "Merci !" can use the clip of "merci"; a question keeps its own
export const setVoiceSets = v => {
  voiceSets = {};
  for (const k of ['w', 'm']) { const f = v?.[k]?.files; if (!f) continue; const loose = {}; for (const t in f) loose[plain(t)] ||= f[t]; voiceSets[k] = { dir: v[k].dir, f, loose }; }
};
export const setTeacher = v => { teacher = ['w', 'm', 'device'].includes(v) ? v : 'w'; };
export const ownClip = (t, who) => !!voiceUrl(t, who);
export const voiceName = () => teacher;
export const usesOwnVoice = () => hasTeachers() && teacher !== 'device' && mainAccent === 'qc';
export const clipUrl = (t, who) => voiceUrl(t, who);      // for track.js
export const hasTeachers = () => !!(voiceSets.w && voiceSets.m);
function voiceUrl(t, who = teacher) {      // who: this person first, for two people who talk to each other (firstear.js)
  if (!voiceSets[teacher] || mainAccent !== 'qc') return null;
  for (const s of [voiceSets[who], voiceSets[who === 'w' ? 'm' : 'w']]) { const n = s && (s.f[t] || (t[0] === '~' ? null : s.loose[plain(t)])); if (n) return s.dir + n; }   // a clip of the other person is clearer than the phone's voice
  return null;
}
// One player for all clips: iPhones only let a player start by itself after it has once been started by a tap.
const player = watch(new Audio()); player.preload = 'auto'; let endPlay = null;
// A sound can stop in two ways that no player reports: the clip never arrives (weak internet), or a phone call, another app or pulled-out headphones pause it.
// Without this a lesson waits for ever. dead() = nothing has moved for eight seconds, cut() = paused by something outside the app. Returns the way to switch it off.
const STALL = 8000;
export function guardSound(p, dead, cut) {
  let at = -1, still = 0, off = false; const end = () => { off = true; clearInterval(id); p.removeEventListener('pause', paused); };
  const paused = () => setTimeout(() => { if (!off && p.paused && !p.ended) cut(); }, 400);
  const id = setInterval(() => { if (p.paused || p.currentTime !== at) { at = p.currentTime; still = 0; } else if ((still += 500) >= STALL) dead(); }, 500);
  p.addEventListener('pause', paused); return end;
}
// A sound with a player of its own: a real person's recording from the internet, or the learner's own voice. stop() and every other sound end it, so two voices
// never speak at once and nothing goes on after the page is left. true = heard to the end, false = stopped, null = could not play.
let endAside = null;
export const hushAside = () => endAside?.(false);
export function playAside(url, base = 1) {
  stop(); const a = atPace(watch(new Audio(url)), base);
  return new Promise(res => {
    const fin = r => { if (endAside !== fin) return; endAside = null; free(); a.onended = a.onerror = null; a.pause(); res(r); }, free = guardSound(a, () => fin(null), () => fin(false));
    endAside = fin; a.onended = () => fin(true); a.onerror = () => fin(null); a.play().catch(() => fin(null));
  });
}
const late = () => dispatchEvent(new Event('voice-late'));      // js/app.js says why another voice speaks
function playUrl(url, rate, real) {
  endPlay?.(false); endAside?.(false);
  return new Promise(res => {
    const fin = r => { if (endPlay === fin) { endPlay = null; free(); player.onended = player.onerror = null; res(r); } };   // true = played, false = stopped, null = could not play
    const lost = () => { if (endPlay !== fin) return; late(); fin(null); };
    const free = guardSound(player, () => { if (endPlay === fin) player.pause(); lost(); }, () => fin(false));
    endPlay = fin; player.onended = () => fin(true); player.onerror = lost;
    player.src = url; atPace(player, rate, real);
    player.play().catch(e => (/NotAllowed|Abort/.test(e?.name) ? fin(null) : lost()));
  });
}
// Call this in a tap: afterwards an iPhone lets the exam start the next recordings by itself.
export const SILENCE = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQIAAACAgA==';
export function unlock() {
  try { endPlay?.(false); player.src = SILENCE; player.play().catch(() => { }); } catch { }
  try { if (synth) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; synth.speak(u); } } catch { }
}
// The device's voice. Until Safari 27, cancel() also swallowed the line that was given right after it: so it is only called while something speaks, and the next line waits a moment.
let cancelled = -1e9, turn = 0;
function cancelVoice() { if (!synth || (synth.speaking === false && synth.pending === false)) return; synth.cancel(); cancelled = performance.now(); }
const score = v => (/enhanced|premium|natural|neural/i.test(v.name) ? 10 : 0) + (v.localService ? 1 : 0);
export function pickVoice(accent) {
  if (accent === 'main') accent = mainAccent;
  if (!voices.length) loadVoices();
  const want = accent === 'qc' ? /fr[-_]CA/i : accent === 'fr' ? /fr[-_]FR/i : /fr/i;
  const list = voices.filter(v => want.test(v.lang)).sort((a, b) => score(b) - score(a));
  return list[0] || voices.sort((a, b) => score(b) - score(a))[0] || null;
}
export function hasVoice(accent) { const v = pickVoice(accent); return !!v && (accent === 'qc' ? /CA/i.test(v.lang) : true); }
export const ttsAvailable = !!synth;
// 'ok' = a French voice exists, 'none' = voices loaded but no French, 'unknown' = not loaded yet.
export function voiceStatus() {
  if (!synth) return 'none';
  const all = synth.getVoices(); loadVoices();
  return !all.length ? 'unknown' : voices.length ? 'ok' : 'none';
}

// What to do when the device has no French voice (menu names checked Dec 2026).
export const VOICE_HELP = /iPad|iPhone|iPod/.test(navigator.userAgent)
  ? 'On iPhone: Settings › Accessibility › Read & Speak (older iPhones: Spoken Content) › Voices › French. Download a voice, then reopen the app.'
  : /Windows/.test(navigator.userAgent)
    ? 'On Windows: Settings › Time & language › Language & region › Add a language › French (Canada). Keep “Text-to-speech” ticked, and leave “Set as my Windows display language” unticked. Then restart the browser.'
    : 'Add a French text-to-speech voice in your device settings, then reopen the app. The app also works well on an iPhone.';

// English prompts for the hands-free lessons.
export function speakEn(text) {
  return new Promise(res => {
    if (!synth) return res(false);
    const u = new SpeechSynthesisUtterance(text); const v = synth.getVoices().filter(x => /^en/i.test(x.lang)).sort((a, b) => /CA|US/.test(b.lang) - /CA|US/.test(a.lang) || score(b) - score(a))[0];
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-CA';
    u.rate = .95; let d = false; const f = ok => { if (!d) { d = true; clearTimeout(g); res(ok); } };
    const g = setTimeout(() => f(true), 2500 + text.length * 120); u.onend = () => f(true); u.onerror = () => f(false); synth.speak(u);
  });
}

let token = 0;
export function stop() { token++; again = null; endAside?.(false); cancelVoice(); try { clip?.pause(); player.pause(); } catch { } endPlay?.(false); }

// One sound or letter name, twice. The alphabet: a real person saying the letter. held = a single sound, spoken long by the woman or the man
// ("~~é" in voices.json), because the real recordings are very short. Falls back to the device voice.
export async function speakSound(t, rate = .85, held = false) {
  stop(); const me = row = token; heard(() => speakSound(t, rate, held));
  try { return await twice(t, rate, me, held); } finally { if (row === me) row = -1; }
}
async function twice(t, rate, me, held) {
  const mine = k => voiceSets[teacher]?.f[k] && voiceUrl(k), long = mine('~~' + t);   // only the chosen person's long sound: the other person's comes last
  const own = (held && long) || humanUrl(t) || long || voiceUrl('~' + t) || voiceUrl('~~' + t);
  if (own) {
    for (let k = 0; k < 2; k++) {
      const ok = await playUrl(own, rate / .85); if (me !== token || ok === false) return false;
      if (ok === null) { if (k) return false; break; } if (k) return true;
      await new Promise(r => setTimeout(r, 600)); if (me !== token) return false;
    }
  }
  const f = clips['~' + t];
  if (!f) { for (let k = 0; k < 2; k++) { await speak(t, { rate: rate * .75 }); if (me !== token) return false; if (!k) await new Promise(r => setTimeout(r, 600)); if (me !== token) return false; } return true; }
  const a = clip = atPace(watch(new Audio('data/audio/' + f)), rate / .85);
  for (let k = 0; k < 2; k++) {
    const ok = await new Promise(r => { a.onended = () => r(true); a.onerror = () => r(null); a.play().catch(() => r(null)); });
    if (me !== token) return false; if (ok === null) return k ? false : speak(t, { rate });
    if (!k) { await new Promise(r => setTimeout(r, 600)); if (me !== token) return false; a.currentTime = 0; }
  }
  return true;
}
// For a question by ear: a single word is said once, then once more slowly. alive() says if the question is still open.
export async function speakQuiz(text, rate, alive, who) {
  const me = row = token;
  try {
    if (await speak(text, { rate, who }) === false || text.trim().split(/\s+/).length > 2) return;
    await new Promise(r => setTimeout(r, 700)); if (alive()) await speak(text, { rate: SLOW, who });
  } finally { if (row === me) row = -1; }
}
export const SLOW = .6;   // about 0.7 of the normal speed; slower than that the phone smears the sound
export async function speak(text, { accent = 'main', rate = 0.9, real = false, who } = {}) {
  const asked = { accent, rate, real, who }; heard(() => speak(text, asked)); again = null;      // as it was asked: accent changes below, and with it the repeat took the device's voice, which an iPhone keeps silent without a tap
  endAside?.(false);
  if (accent === 'main') {
    accent = mainAccent; const own = voiceUrl(text, who) || realUrl(text);
    if (own) { cancelVoice(); try { clip?.pause(); } catch { } const ok = await playUrl(own, rate / .85, real); if (ok !== null) return ok; }
    else endPlay && (player.pause(), endPlay(false));
  }
  if (clips[text] && voiceStatus() !== 'ok') return new Promise(res => {
    try { clip?.pause(); } catch { }
    clip = atPace(watch(new Audio('data/audio/' + clips[text])), rate / .85, real);
    clip.onended = () => res(true); clip.onpause = () => res(false); clip.onerror = () => res(false); clip.play().catch(() => res(false));
  });
  return new Promise(resolve => {
    if (!synth) return resolve(false);
    const v = pickVoice(accent); let u, guard, done = false;
    const fin = ok => { if (!done) { done = true; if (again === redo) again = null; clearTimeout(guard); wave(false); resolve(ok); } };
    const say = () => {
      const mine = u = new SpeechSynthesisUtterance(text); const r = rate * (real ? 1 : pace);
      if (v) { u.voice = v; u.lang = v.lang; } else u.lang = accent === 'qc' ? 'fr-CA' : 'fr-FR';
      u.rate = r; u.onstart = () => { if (!done) wave(true); }; u.onend = () => { if (u === mine) fin(true); }; u.onerror = () => { if (u === mine) fin(false); };
      // Safety net: some browsers never fire onend.
      clearTimeout(guard); guard = setTimeout(() => fin(true), 1500 + text.length * 140 / r);
      const my = ++turn, was = token, go = () => { if (u !== mine || done) return; if (my !== turn || was !== token) return fin(false); synth.speak(mine); };
      if (isIOS && performance.now() - cancelled < 60) setTimeout(go, 80); else go();
    };
    const redo = () => { if (done || real) return; u = null; cancelVoice(); say(); };
    again = redo; say();
  });
}

// Fetches the voices of a page before they are needed, three at a time, so a tap is heard at once also on weak internet, and a lesson that was opened goes on without any.
// The service worker keeps them (sw.js). A text without a clip of its own is left out.
const warmed = new Set(); let line = [], busy = 0;
const soundUrl = t => humanUrl(t) || voiceUrl('~' + t) || voiceUrl('~~' + t);
export function warm(texts, letter = false) {
  if (navigator.onLine === false || navigator.connection?.saveData) return;
  for (const t of texts) for (const u of t ? (letter ? [soundUrl(t), voiceSets[teacher]?.f['~~' + t] && voiceUrl('~~' + t)] : [voiceUrl(t)]) : []) if (u && !warmed.has(u)) { warmed.add(u); line.push(u); }
  const go = () => { while (busy < 3 && line.length) { const u = line.shift(); busy++; fetch(u).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(() => { warmed.delete(u); }).finally(() => { busy--; go(); }); } };
  go();
}

// Several short things in a row: [{ fr, who, k, gap }]. onItem(k) says which one is heard now, -1 = the end. true = heard to the end, false = stopped.
export async function speakRow(list, { rate = .85, real = false, onItem } = {}) {
  stop(); const me = row = token;
  try {
    for (const x of list) {
      if (x.k !== undefined) onItem?.(x.k);
      if (await speak(x.fr, { rate, real, who: x.who }) === false || me !== token) return false;
      await new Promise(r => setTimeout(r, x.gap ?? 600)); if (me !== token) return false;
    }
    return true;
  } finally { if (row === me) row = -1; if (me === token) onItem?.(-1); }
}

// Exam listening: every line has its own clip, with one voice for each person (data/v2/exam-voices.json).
let exam = {};
export const setExamVoices = v => { exam = v?.items ? v : {}; };
const clipsOf = item => exam.items?.[item.rec || item.id];      // rec: several questions about one long recording (recordings.js)
const examUrl = (item, i) => { const f = clipsOf(item)?.[i]; return f ? exam.dir + f : null; };
export const lineUrls = item => (item.lines || []).map((_, i) => examUrl(item, i));
export const hasExamVoices = item => !!clipsOf(item)?.some(Boolean);
// Fetch the clips of a question early, so it plays without waiting. The service worker keeps them.
export function preloadLines(item) { if (item?.lines) item.lines.forEach((_, i) => { const u = examUrl(item, i); if (u) fetch(u).catch(() => { }); }); }

// Plays a script line by line. Without a clip, the device's voice reads the line: speaker A/B/C get different accents for an accent mix.
export function accentFor(item, speaker) {
  const a = item.acc || 'fr';
  if (a === 'mix') return speaker === 'A' ? 'qc' : 'fr';
  return a;
}
export async function playLines(item, from, to, { rate, onLine, real = false } = {}) {
  const my = row = ++token;
  cancelVoice();
  if (endPlay) { player.pause(); endPlay(false); }
  for (let i = from; i <= to && i < item.lines.length; i++) {
    if (my !== token) return false;
    onLine && onLine(i);
    const [sp, text] = item.lines[i];
    const own = examUrl(item, i); heard(() => playLines(item, i, i, { rate, onLine, real }));
    const r = own ? await playUrl(own, rate || 1, real) : null; if (r === false) { if (my === token) onLine?.(-1); return false; }      // stopped, or cut off by a phone call
    if (r === null) { if (my !== token) return false; await speak(text, { accent: accentFor(item, sp), rate, real }); }
    if (my !== token) return false;
    await new Promise(r => setTimeout(r, 350));
  }
  if (row === my) row = -1;
  onLine && onLine(-1);
  return my === token;
}

// ---------- Speech recognition ----------
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
export const srAvailable = !!SR;
export const isStandalone = window.navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
export const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

const HEARFAULT = { 'not-allowed': 'The microphone is not allowed here. You can type instead.', network: 'Speech recognition needs internet.', 'no-speech': 'No speech heard. Try again.', 'audio-capture': 'No microphone was found, or another app is using it.',
  'service-not-allowed': isIOS ? 'Your iPhone does not listen here. Perhaps “Enable Dictation” is off: look in Settings, General, Keyboard. You can type instead.' : 'Speech recognition is switched off on this device. You can type instead.' };
export async function listen(lang = 'fr-CA') {
  // iOS: recognition can hang if the phone voice was just speaking. Stop the voice first,
  // wait a moment, and always use a brand-new recogniser.
  stop();
  await new Promise(r => setTimeout(r, 350));
  return new Promise((resolve, reject) => {
    if (!SR) return reject(new Error('Speech recognition is not available here.'));
    const r = new SR();
    // iOS 26 and 27 can go deaf: the microphone is on, but no word and no end ever comes (WebKit bug 321436). Only closing the app helps then.
    // The clock starts when the microphone is open, not while the phone still asks for permission, and it waits longer once somebody speaks.
    let guard; const wait = ms => { clearTimeout(guard); guard = setTimeout(() => { try { r.abort(); } catch { } reject(new Error('Your device did not pass on any words. Try again. If it stays like this, close the app and open it again.')); }, ms); };
    wait(60000); r.onstart = () => wait(12000); r.onspeechstart = () => wait(30000);
    r.lang = lang; r.interimResults = false; r.maxAlternatives = 3; r.continuous = false;
    let got = false;
    r.onresult = e => { got = true; clearTimeout(guard); resolve([...e.results[0]].map(x => x.transcript)); };
    r.onerror = e => { clearTimeout(guard); reject(new Error(HEARFAULT[e.error] || 'The device could not listen just now. Try again.')); };
    r.onend = () => { clearTimeout(guard); if (!got) reject(new Error('No speech heard. Try again.')); };
    try { r.start(); } catch (e) { clearTimeout(guard); reject(new Error('The device could not listen just now. Try again.')); }
  });
}

// Open this page in Safari (for when the Home Screen app can't use the mic).
export function safariUrl() {
  return 'x-safari-' + location.href;
}

// ---------- Text comparison ----------
export function norm(s) {
  return s.toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[\u0300-\u036f]/g, '')      // sœur = soeur: some keyboards have no œ
    .replace(/['’\-]/g, ' ').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
}
export function similarity(a, b) {
  const x = norm(a).split(' ').filter(Boolean), y = norm(b).split(' ').filter(Boolean);
  if (!x.length && !y.length) return 1;
  const d = Array.from({ length: x.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= y.length; j++) d[0][j] = j;
  for (let i = 1; i <= x.length; i++) for (let j = 1; j <= y.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
  return Math.max(0, 1 - d[x.length][y.length] / Math.max(x.length, y.length));
}
