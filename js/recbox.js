// A small "record yourself" box for longer speaking tasks. Recordings stay on this device (recorder.js).
import { today } from './store.js';
import { stop } from './speech.js';
import { esc, fmtTime, toast } from './ui.js';
import * as REC from './recorder.js';
import { answerPanel } from './feedback.js';

// kind = which list the recording belongs to. Returns a function that switches the microphone off (call it when leaving).
export function recordBox(box, { kind, prompt, max = 270, onSaved, onMark } = {}) {
  let rec = null, t0 = 0, tick, last = null, url = null, msg = '', gone = false;
  const free = () => { if (url) URL.revokeObjectURL(url); url = null; };
  // Also when the page is left or a call comes in the middle: what was said is kept.
  const end = async () => {
    clearInterval(tick); const x = rec; if (!x) return; rec = null; const r = await x.stop();
    if (r.secs < (gone ? 5 : 2)) { if (!gone) { msg = 'That was too short, so it was not saved.'; draw(); } return; }
    const item = { id: kind + Date.now().toString(36), kind, date: today(), week: 0, prompt, blob: r.blob, mime: r.mime, secs: r.secs };
    try { await REC.putRec(item); if (gone) toast('Your recording is saved on this device.'); } catch { toast('Could not save the recording.'); }
    onSaved?.(); if (gone) return; free(); last = item; url = URL.createObjectURL(r.blob); draw();
  };
  const draw = () => {
    if (!box.isConnected) return;
    if (!REC.canRecord) { box.innerHTML = '<p class="small muted">This browser cannot record here. You can still say it out loud.</p>'; return; }
    box.innerHTML = `${rec ? '<button class="wide live" data-stop>■ Stop <span data-ck>0:00</span></button>' : `<button class="wide" data-rec>🎤 ${last ? 'Record again' : 'Record your answer'}</button>`}
      ${msg ? `<div class="note">${esc(msg)}</div>` : ''}
      ${last && !rec ? `<p class="small muted" style="margin:10px 0 0">Your answer, ${fmtTime(last.secs)}. Listen to yourself. It stays on this device.</p><audio controls src="${url}"></audio><button class="small" data-del>Delete it</button><div data-chk style="margin-top:12px"></div>` : ''}`;
    if (last && !rec) answerPanel(box.querySelector('[data-chk]'), { blob: last.blob, max, onMark });
    const on = (s, f) => { const b = box.querySelector(s); if (b) b.onclick = f; };
    on('[data-rec]', async () => {
      stop(); msg = ''; box.querySelector('[data-rec]').disabled = true;
      try { const r = await REC.start(null, () => end()); if (gone) { r.stop(); return; } rec = r; t0 = Date.now(); tick = setInterval(() => { const s = (Date.now() - t0) / 1000; const c = box.querySelector('[data-ck]'); if (c) c.textContent = fmtTime(s); if (s >= max) box.querySelector('[data-stop]')?.click(); }, 500); }
      catch (e) { msg = e.name === 'NotAllowedError' ? 'The microphone is blocked for this site. Allow it in your browser settings.' : 'The microphone did not start.'; }
      draw();
    });
    on('[data-stop]', () => end());
    on('[data-del]', async () => { if (!confirm('Delete this recording? It cannot be undone.')) return; await REC.delRec(last.id); last = null; free(); draw(); });
  };
  draw();
  return () => { gone = true; end(); free(); };
}
