// Weekly self-recording. Audio stays on this device (IndexedDB). It is not synced and not in backups.
import { micLight } from './glow.js';
import { isIOS } from './speech.js';
const DB = 'tcf-french-recordings', STORE = 'rec';
function db() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: 'id' });
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
}
async function tx(mode, fn) {
  const d = await db();
  return new Promise((res, rej) => { const t = d.transaction(STORE, mode); const out = fn(t.objectStore(STORE)); t.oncomplete = () => res(out?.result ?? out); t.onerror = () => rej(t.error); });
}
export const putRec = rec => tx('readwrite', s => s.put(rec));
export const delRec = id => tx('readwrite', s => s.delete(id));
export async function allRecs() { const r = await tx('readonly', s => s.getAll()); return (r || []).sort((a, b) => (a.date < b.date ? -1 : 1)); }

export const canRecord = !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
function mime() {                                                     // AAC first: iPhones cannot open Opus inside mp4 again to check it
  for (const m of ['audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg']) if (MediaRecorder.isTypeSupported?.(m)) return m;
  return '';
}
// While the page is set to "playback" (the walk, js/track.js) an iPhone refuses the microphone.
export const openMic = () => { try { if (navigator.audioSession?.type === 'playback') navigator.audioSession.type = 'auto'; } catch { } return navigator.mediaDevices.getUserMedia({ audio: true }); };
// The screen stays on while somebody speaks: an iPhone goes dark after 30 seconds without a tap, and that ends the recording.
function stayOn() {
  let lock = null, over = false; const ask = () => navigator.wakeLock?.request('screen').then(l => { if (over) l.release(); else lock = l; }).catch(() => { });
  const back = () => { if (!document.hidden) ask(); }; ask(); document.addEventListener('visibilitychange', back);
  return () => { over = true; document.removeEventListener('visibilitychange', back); lock?.release().catch(() => { }); };
}
// start() → returns { stop(): Promise<{blob, mime, secs}> }. With a microphone from openMic(), that one is used and stays open.
// onCut: called once when something outside the app ends the recording (a phone call, or on an iPhone another app): time to stop and keep it.
export async function start(open, onCut) {
  const stream = open || await openMic();
  const m = mime(); const rec = new MediaRecorder(stream, m ? { mimeType: m } : undefined);
  const chunks = []; const t0 = Date.now();
  rec.ondataavailable = e => e.data.size && chunks.push(e.data);
  rec.start(1000); const dark = micLight(stream), sleep = stayOn(); let over = false;
  const cut = () => { if (!over && onCut) { over = true; onCut(); } }, away = () => { if (document.hidden && isIOS) cut(); };
  rec.addEventListener('stop', cut); document.addEventListener('visibilitychange', away);
  return {
    stop: () => new Promise(res => {
      over = true; sleep(); document.removeEventListener('visibilitychange', away); dark();      // a phone call may have ended the recording already: then what was said before it is kept
      const done = rec.onstop = () => { if (!open) stream.getTracks().forEach(t => t.stop()); res({ blob: new Blob(chunks, { type: rec.mimeType || m || 'audio/webm' }), mime: rec.mimeType || m, secs: Math.round((Date.now() - t0) / 1000) }); };
      if (rec.state === 'inactive') done(); else rec.stop();
    }),
  };
}
