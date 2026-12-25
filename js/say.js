// How to say it (English style + Devanagari), word-by-word help, and the optional "Try saying it" panel.
import { state } from './store.js';
import { C } from './content.js';
import { speak, stop, hasTeachers, listen, srAvailable, isStandalone, isIOS, safariUrl, similarity, norm } from './speech.js';
import { $, esc } from './ui.js';
import * as REC from './recorder.js';
import { sentencePanel } from './feedback.js';
import { canHear, hearReady } from './hear.js';
import { lookup, sayText } from './tap.js';

const phon = w => C.v2.phon?.w?.[w] || null;
const nep = fr => C.v2.phon?.t?.[fr] || phon(fr.toLowerCase())?.[1] || '';
// pron = the hand-written English style, if there is one. Settings: both (default) / en / ne.
export function pronHtml(fr, pron) {
  const m = state.settings.pron || 'both'; const en = pron || phon(String(fr).toLowerCase())?.[0] || byWord(String(fr)); const ne = nep(fr);
  return `<div class="pron">${m !== 'ne' || !ne ? (en ? `<span>${esc(en)}</span>` : '') : ''}${m !== 'en' && ne ? `<span lang="ne">${esc(ne)}</span>` : ''}</div>`;
}
// In Québec, t and d change before the sounds "ee" and "ü": tu = tsü, midi = mee-DZEE. Shown on the card of a new word, unless the voice is set to France.
export function quebecHtml(fr, pron) {
  if (state.settings.accent === 'fr' || !pron || !/[td][iuyîû]/i.test(fr)) return '';
  const qc = pron.replace(/[td](?=ee|ü|y)/gi, c => c + (c === c.toLowerCase() ? (c === 't' ? 's' : 'z') : c === 'T' ? 'S' : 'Z'));
  return qc === pron ? '' : `<p class="small muted qcsay">🍁 In Québec you often hear <b>${esc(qc)}</b></p>`;
}
// Woman or man. One listener in app.js handles every pair of buttons (data-teacher).
const teacherHtml = () => !hasTeachers() || state.settings.accent === 'fr' ? '' : `<div class="teacher" role="group" aria-label="Voice">${[['w', 'Woman'], ['m', 'Man']].map(([k, n]) => `<button data-teacher="${k}" aria-pressed="${(state.settings.teacher || 'w') === k}">${n}</button>`).join('')}</div>`;
// "Slow ——o—— Fast". One listener in app.js handles every slider (data-pace).
let voiceOpen = false;         // stays open or closed while you go through a lesson
const speedRow = () => `<label class="speed"><span>Slow</span><input type="range" data-pace min="0.5" max="1.3" step="0.1" value="${state.settings.pace || 1}" aria-label="Voice speed"><span>Fast</span></label>${teacherHtml()}`;
export const speedHtml = plain => plain ? speedRow() : `<details class="voice" ${voiceOpen ? 'open' : ''}><summary>${hasTeachers() && state.settings.accent !== 'fr' ? 'Speed and voice' : 'Speed'}</summary>${speedRow()}</details>`;
document.addEventListener('toggle', e => { if (e.target.matches?.('.voice')) voiceOpen = e.target.open; }, true);
const tokens = fr => fr.split(/\s+/).map(w => w.replace(/^[«"(]+|[»".,!?:;)]+$/g, '')).filter(w => /\p{L}/u.test(w));
const EL = { j: 'zh', n: 'n', d: 'd', l: 'l', qu: 'k', s: 's', m: 'm', t: 't' };   // j'habite = zh + habite
const wordEn = w => { const m = /^(j|n|d|l|qu|s|m|t)['’](.+)$/.exec(w); return phon(w)?.[0] || (m && phon(m[2]) ? EL[m[1]] + phon(m[2])[0] : null); };
const byWord = fr => { const p = tokens(fr.toLowerCase()).map(w => { const x = wordEn(w); return x && !x.includes('-') ? x.toLowerCase() : x; }); return p.length && p.every(Boolean) ? p.join(' ') : ''; };
export function wordByWord(fr) {
  const t = tokens(fr); if (t.length < 2) return '';
  return `<details class="wbw"><summary>Word by word</summary><div>${t.map(w => { const L = lookup(w); return `<button data-w="${esc(w)}"><b lang="fr">${esc(w)}</b><span>${esc((L.en || '').split(/[,(;]/)[0].trim() || '–')}</span></button>`; }).join('')}</div></details>`;
}
export const wireWords = root => root.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { stop(); speak(b.dataset.w, { rate: .7 }); });

// Did the phone hear the right thing? Words that sound the same (il / ils) and digits (15 / quinze) count as right.
const soundOf = s => tokens(s.toLowerCase().replace(/’/g, "'")).map(w => phon(w)?.[1] || norm(w)).join('');
export function understood(heard, it) {
  const t = sayText(it.fr);
  return heard.some(h => similarity(h, t) >= .8 || soundOf(h) === soundOf(t) || (it.en && norm(h) === norm(it.en.split('(')[0])));
}

// The panel: record yourself, play yourself next to the model, and see which words were clear (js/feedback.js). No score.
// Without the speech checker on the device, the browser's own recognition can say what it hears, where the browser has one.
export function speakPanel(box, it, { slow = .8 } = {}) {
  let rec = null, url = null, blob = null, own = false, busy = '', msg = '', timer; const model = () => speak(it.say || sayText(it.fr), { rate: slow });
  const me = () => new Promise(r => { const a = new Audio(url); a.onended = r; a.onerror = r; a.play().catch(r); });
  const micNote = isIOS && isStandalone ? ` <a href="${esc(safariUrl())}">Open in Safari</a> to use the microphone.` : '';
  box.innerHTML = '<div></div><div></div>'; const [ctl, chk] = box.children, can = canHear && !it.say && /\p{L}{2}/u.test(it.fr);
  const check = () => sentencePanel(chk, { blob, target: sayText(it.fr) });
  const draw = () => {
    if (!box.isConnected) return;
    ctl.innerHTML = `<div class="sayit">${REC.canRecord ? `<button id="sRec" class="${rec ? 'live' : ''}">${rec ? '■ Stop' : `🎤 ${url ? 'Record again' : 'Record me'}`}</button>` : ''}
      ${srAvailable && !it.say && !own ? `<button id="sHear" ${rec || busy ? 'disabled' : ''}>${busy === 'hear' ? 'Listening…' : '👂 What does it hear?'}</button>` : ''}
      ${url && !rec ? `<button id="sMe">▶ Me</button><button id="sBoth">▶ Me, then the model</button>${can && !own ? '<button id="sWhich">👂 Which words were clear?</button>' : ''}` : ''}</div>
      ${msg ? `<div class="saymsg" role="status">${msg}</div>` : ''}${!REC.canRecord && !srAvailable ? `<p class="small muted">This browser can't use the microphone here.${micNote} You can still say it out loud.</p>` : ''}`;
    const on = (id, f) => { const b = box.querySelector(id); if (b) b.onclick = f; };
    on('#sRec', async () => {
      if (rec) { clearTimeout(timer); const r = await rec.stop(); rec = null; if (url) URL.revokeObjectURL(url); blob = r.blob; url = URL.createObjectURL(blob); msg = ''; draw(); if (can && own) check(); await me(); await model(); return; }
      stop(); msg = ''; chk.innerHTML = '';
      try { rec = await REC.start(); timer = setTimeout(() => box.querySelector('#sRec')?.click(), 7000); } catch (e) { msg = (e.name === 'NotAllowedError' ? 'The microphone is blocked for this site.' : 'The microphone did not start.') + micNote; rec = null; }
      draw();
    });
    on('#sWhich', async () => { stop(); own = true; draw(); await check(); own = await hearReady(); draw(); });
    on('#sMe', () => { stop(); me(); });
    on('#sBoth', async () => { stop(); await me(); await model(); });
    on('#sHear', async () => {
      busy = 'hear'; msg = ''; draw();
      try { const h = await listen('fr-CA'); msg = understood(h, it) ? `<b class="ok">It understood you.</b> It heard “<span lang="fr">${esc(h[0])}</span>”.` : `It heard “<span lang="fr">${esc(h[0])}</span>”. Listen once more, then try again slowly.`; }
      catch (e) { msg = esc(e.message) + micNote; }
      busy = ''; draw();
    });
  };
  draw(); if (can) hearReady().then(r => { if (r) { own = true; if (!rec && !busy) draw(); } });
  return () => { clearTimeout(timer); if (rec) rec.stop().catch(() => { }); if (url) URL.revokeObjectURL(url); };
}
