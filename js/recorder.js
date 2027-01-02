// Weekly self-recording. Audio stays on this device (IndexedDB). It is not synced and not in backups.
import { micLight } from './glow.js';
import { isIOS, isStandalone } from './speech.js';
import { stayOn } from './awake.js';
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
// Why the microphone did not start, and what to do about it on this device. An installed app on an iPhone is asked again at each start (WebKit bug 327237), so there closing it is enough.
export function micWhy(e) {
  if (e?.name === 'NotAllowedError') return 'The microphone is blocked. ' + (isIOS && isStandalone ? 'Close the app completely, open it again, and tap “Allow” when the iPhone asks.' : isIOS ? 'Open the page menu beside the address, tap “Website Settings”, and set the microphone to “Allow”.' : 'Press the sign in front of the address at the top, and allow the microphone.');
  if (e?.name === 'NotFoundError') return 'No microphone was found. Is it connected?';
  if (e?.name === 'NotReadableError' || e?.name === 'AbortError') return 'Another app is using the microphone, perhaps a phone call. End it, then try again.';
  return 'The microphone did not start. Try again.';
}
// start() → returns { stop(): Promise<{blob, mime, secs}> }. With a microphone from openMic(), that one is used and stays open.
// onCut: called once when something outside the app ends the recording (a phone call, or on an iPhone another app): time to stop and keep it.
export async function start(open, onCut) {
  const stream = open || await openMic();
  const m = mime(); let rec; try { rec = new MediaRecorder(stream, m ? { mimeType: m } : undefined); } catch (e) { if (!open) stream.getTracks().forEach(t => t.stop()); throw e; }      // the microphone never stays on after a fault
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
