// The screen stays on while the app speaks by itself or listens. An iPhone goes dark after 30 seconds without a tap, and then a story, a talk, the hands-free Feed or a recording stops.
// One lock for everybody: stayOn() gives back the function that lets go. The lock is lost whenever the app goes to the back, so it is asked for again when it returns.
const who = new Set(); let lock = null, asking = false;
function ask() {
  if (lock || asking || !who.size || document.hidden || !navigator.wakeLock) return; asking = true;
  navigator.wakeLock.request('screen').then(l => { asking = false; lock = l; l.addEventListener?.('release', () => { if (lock === l) lock = null; }); if (!who.size) free(); }).catch(() => { asking = false; });
}
function free() { const l = lock; lock = null; l?.release().catch(() => { }); }
document.addEventListener('visibilitychange', () => { if (document.hidden) free(); else ask(); });
export function stayOn() { const me = {}; who.add(me); ask(); return () => { who.delete(me); if (!who.size) free(); }; }
// A voice is heard (js/wave.js). The screen may go dark again some seconds after the last one: time enough for a silence between two lines or a turn to repeat.
let voice = null, later = 0; const PAUSE = 20000;
export function voiceOn(on) { clearTimeout(later); if (on) voice ||= stayOn(); else if (voice) later = setTimeout(() => { voice(); voice = null; }, PAUSE); }
