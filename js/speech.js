// Phone voice (text-to-speech) and speech recognition helpers.
import { watch, wave } from './wave.js';
const synth = window.speechSynthesis;
let voices = [];
function loadVoices() { voices = synth ? synth.getVoices().filter(v => /^fr/i.test(v.lang)) : []; }
if (synth) { loadVoices(); synth.onvoiceschanged = loadVoices; }

// The app teaches Canadian French: 'main' = the device's Canadian voice first (Settings can switch it to France).
let mainAccent = 'qc'; let clips = {}; let clip = null;
export const setMainAccent = a => { mainAccent = a === 'fr' ? 'fr' : 'qc'; };
// The learner's own speed (the slider). It applies to the teaching voice, not to exam recordings with a set accent.
let pace = 1;
export const setPace = p => { pace = Math.max(.4, Math.min(1.4, Number(p) || 1)); };
export const setClips = m => { clips = m || {}; };   // backup recordings for devices with no French voice at all
export const hasClip = t => !!clips[t] || !!voiceUrl(t) || (t[0] === '~' && !!humanUrl(t.slice(1)));
// A question where the sound is the only clue may only use a sound that was checked: our own clips, not the phone's voice (unless that is the chosen voice).
export const quizClip = t => !!voiceUrl(t) || (t[0] === '~' && !!humanUrl(t.slice(1))) || teacher === 'device' || mainAccent !== 'qc' || !hasTeachers();
// Real people saying the 26 letter names (data/v2/human.json). They are used for every "who speaks", so a letter always sounds right.
let human = {};
export const setHuman = h => { human = h || {}; };
function humanUrl(t) { for (const k of teacher === 'm' ? ['m'] : ['w']) if (human[k]?.files?.[t]) return human[k].dir + human[k].files[t]; return null; }
// The app's own two Canadian voices: 'w' woman, 'm' man. 'device' = the phone's or computer's voice.
let voiceSets = {}; let teacher = 'w';
const plain = t => t.toLowerCase().replace(/’/g, "'").replace(/\s*[.!…]+\s*$/, '').trim();   // "Merci !" can use the clip of "merci"; a question keeps its own
export const setVoiceSets = v => {
  voiceSets = {};
  for (const k of ['w', 'm']) { const f = v?.[k]?.files; if (!f) continue; const loose = {}; for (const t in f) loose[plain(t)] ||= f[t]; voiceSets[k] = { dir: v[k].dir, f, loose }; }
};
export const setTeacher = v => { teacher = ['w', 'm', 'device'].includes(v) ? v : 'w'; };
export const hasTeachers = () => !!(voiceSets.w && voiceSets.m);
function voiceUrl(t) {
  if (!voiceSets[teacher] || mainAccent !== 'qc') return null;
  for (const s of [voiceSets[teacher], voiceSets[teacher === 'w' ? 'm' : 'w']]) { const n = s && (s.f[t] || (t[0] === '~' ? null : s.loose[plain(t)])); if (n) return s.dir + n; }   // a clip of the other person is clearer than the phone's voice
  return null;
}
// One player for all clips: iPhones only let a player start by itself after it has once been started by a tap.
const player = watch(new Audio()); player.preload = 'auto'; let endPlay = null;
function playUrl(url, rate) {
  endPlay?.(false);
  return new Promise(res => {
    const fin = r => { if (endPlay === fin) { endPlay = null; player.onended = player.onerror = null; res(r); } };   // true = played, false = stopped, null = could not play
    endPlay = fin; player.onended = () => fin(true); player.onerror = () => fin(null);
    player.src = url; player.preservesPitch = true; player.defaultPlaybackRate = player.playbackRate = Math.max(.5, Math.min(1.4, rate));
    player.play().catch(() => fin(null));
  });
}
// Call this in a tap: afterwards an iPhone lets the exam start the next recordings by itself.
const SILENCE = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQIAAACAgA==';
export function unlock() {
  try { endPlay?.(false); player.src = SILENCE; player.play().catch(() => { }); } catch { }
  try { if (synth) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; synth.speak(u); } } catch { }
}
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
export function stop() { token++; if (synth) synth.cancel(); try { clip?.pause(); player.pause(); } catch { } endPlay?.(false); }

// One sound or letter name, twice. The alphabet: a real person saying the letter. held = a single sound, spoken long by the woman or the man
// ("~~é" in voices.json), because the real recordings are very short. Falls back to the device voice.
export async function speakSound(t, rate = .85, held = false) {
  const mine = k => voiceSets[teacher]?.f[k] && voiceUrl(k), long = mine('~~' + t);   // only the chosen person's long sound: the other person's comes last
  const own = (held && long) || humanUrl(t) || long || voiceUrl('~' + t) || voiceUrl('~~' + t);
  if (own) {
    stop(); const me = token;
    for (let k = 0; k < 2; k++) {
      const ok = await playUrl(own, rate * pace / .85); if (me !== token || ok === false) return false;
      if (ok === null) { if (k) return false; break; } if (k) return true;
      await new Promise(r => setTimeout(r, 600)); if (me !== token) return false;
    }
  }
  const f = clips['~' + t];
  if (!f) { stop(); const me = token; for (let k = 0; k < 2; k++) { await speak(t, { rate: rate * .75 }); if (me !== token) return false; if (!k) await new Promise(r => setTimeout(r, 600)); if (me !== token) return false; } return true; }
  stop(); const me = token; const a = clip = watch(new Audio('data/audio/' + f)); a.playbackRate = Math.max(.5, Math.min(1.4, rate * pace / .85));
  for (let k = 0; k < 2; k++) {
    const ok = await new Promise(r => { a.onended = () => r(true); a.onerror = () => r(null); a.play().catch(() => r(null)); });
    if (me !== token) return false; if (ok === null) return k ? false : speak(t, { rate });
    if (!k) { await new Promise(r => setTimeout(r, 600)); if (me !== token) return false; a.currentTime = 0; }
  }
  return true;
}
// For a question by ear: a single word is said once, then once more slowly. alive() says if the question is still open.
export async function speakQuiz(text, rate, alive) {
  if (await speak(text, { rate }) === false || text.trim().split(/\s+/).length > 2) return;
  await new Promise(r => setTimeout(r, 700)); if (alive()) await speak(text, { rate: SLOW });
}
export const SLOW = .6;   // about 0.7 of the normal speed; slower than that the phone smears the sound
export async function speak(text, { accent = 'main', rate = 0.9 } = {}) {
  if (accent === 'main') {
    accent = mainAccent; rate *= pace; const own = voiceUrl(text);
    if (own) { if (synth) synth.cancel(); try { clip?.pause(); } catch { } const ok = await playUrl(own, rate / .85); if (ok !== null) return ok; }
    else endPlay && (player.pause(), endPlay(false));
  }
  if (clips[text] && voiceStatus() !== 'ok') return new Promise(res => {
    try { clip?.pause(); } catch { }
    clip = watch(new Audio('data/audio/' + clips[text])); clip.playbackRate = Math.max(.5, Math.min(1.4, rate / .85));
    clip.onended = () => res(true); clip.onpause = () => res(false); clip.onerror = () => res(false); clip.play().catch(() => res(false));
  });
  return new Promise(resolve => {
    if (!synth) return resolve(false);
    const u = new SpeechSynthesisUtterance(text);
    const v = pickVoice(accent);
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = accent === 'qc' ? 'fr-CA' : 'fr-FR';
    u.rate = rate;
    let done = false;
    const fin = ok => { if (!done) { done = true; clearTimeout(guard); wave(false); resolve(ok); } };
    u.onstart = () => { if (!done) wave(true); }; u.onend = () => fin(true); u.onerror = () => fin(false);
    // Safety net: some browsers never fire onend.
    const guard = setTimeout(() => fin(true), 1500 + text.length * 140 / rate);
    synth.speak(u);
  });
}

// Exam listening: every line has its own clip, with one voice for each person (data/v2/exam-voices.json).
let exam = {};
export const setExamVoices = v => { exam = v?.items ? v : {}; };
const examUrl = (item, i) => { const f = exam.items?.[item.id]?.[i]; return f ? exam.dir + f : null; };
export const hasExamVoices = item => !!exam.items?.[item.id]?.some(Boolean);
// Fetch the clips of a question early, so it plays without waiting. The service worker keeps them.
export function preloadLines(item) { if (item?.lines) item.lines.forEach((_, i) => { const u = examUrl(item, i); if (u) fetch(u).catch(() => { }); }); }

// Plays a script line by line. Without a clip, the device's voice reads the line: speaker A/B/C get different accents for an accent mix.
export function accentFor(item, speaker) {
  const a = item.acc || 'fr';
  if (a === 'mix') return speaker === 'A' ? 'qc' : 'fr';
  return a;
}
export async function playLines(item, from, to, { rate, onLine } = {}) {
  const my = ++token;
  if (synth) synth.cancel();
  if (endPlay) { player.pause(); endPlay(false); }
  for (let i = from; i <= to && i < item.lines.length; i++) {
    if (my !== token) return false;
    onLine && onLine(i);
    const [sp, text] = item.lines[i];
    const own = examUrl(item, i);
    if (!own || await playUrl(own, rate || 1) === null) { if (my !== token) return false; await speak(text, { accent: accentFor(item, sp), rate }); }
    if (my !== token) return false;
    await new Promise(r => setTimeout(r, 350));
  }
  onLine && onLine(-1);
  return my === token;
}

// ---------- Speech recognition ----------
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
export const srAvailable = !!SR;
export const isStandalone = window.navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
export const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

export async function listen(lang = 'fr-CA') {
  // iOS: recognition can hang if the phone voice was just speaking. Stop the voice first,
  // wait a moment, and always use a brand-new recogniser.
  stop();
  await new Promise(r => setTimeout(r, 350));
  return new Promise((resolve, reject) => {
    if (!SR) return reject(new Error('Speech recognition is not available here.'));
    const r = new SR();
    const guard = setTimeout(() => { try { r.abort(); } catch { } }, 12000);
    r.lang = lang; r.interimResults = false; r.maxAlternatives = 3; r.continuous = false;
    let got = false;
    r.onresult = e => { got = true; clearTimeout(guard); resolve([...e.results[0]].map(x => x.transcript)); };
    r.onerror = e => reject(new Error(e.error === 'not-allowed' ? 'Microphone permission was refused.' : e.error === 'network' ? 'Speech recognition needs internet.' : 'Speech recognition failed (' + e.error + ').'));
    r.onend = () => { clearTimeout(guard); if (!got) reject(new Error('No speech heard. Try again.')); };
    try { r.start(); } catch (e) { reject(e); }
  });
}

// Open this page in Safari (for when the Home Screen app can't use the mic).
export function safariUrl() {
  return 'x-safari-' + location.href;
}

// ---------- Text comparison ----------
export function norm(s) {
  return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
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
