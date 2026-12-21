// Weekly self-recording. Audio stays on this device (IndexedDB). It is not synced and not in backups.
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
function mime() {
  for (const m of ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg']) if (MediaRecorder.isTypeSupported?.(m)) return m;
  return '';
}
// start() → returns { stop(): Promise<{blob, mime, secs}> }
export async function start() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const m = mime(); const rec = new MediaRecorder(stream, m ? { mimeType: m } : undefined);
  const chunks = []; const t0 = Date.now();
  rec.ondataavailable = e => e.data.size && chunks.push(e.data);
  rec.start(1000);
  return {
    stop: () => new Promise(res => {
      rec.onstop = () => { stream.getTracks().forEach(t => t.stop()); res({ blob: new Blob(chunks, { type: rec.mimeType || m || 'audio/webm' }), mime: rec.mimeType || m, secs: Math.round((Date.now() - t0) / 1000) }); };
      rec.stop();
    }),
  };
}
