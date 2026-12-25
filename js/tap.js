// Tap any French word (inside elements marked lang="fr" class="tapfr") to see its English meaning
// from data/v2/glossary.json, hear it, and Save it to "My words" (reviewed with FSRS like the word cards).
// Also: real recordings (Lingua Libre) and Tatoeba sentences on word cards.
import { state, save, today } from './store.js';
import { C } from './content.js';
import { speak, stop, voiceStatus, atPace, heard } from './speech.js';
import { esc, toast } from './ui.js';
import { pronHtml, speedHtml } from './say.js';
import { dropSheet, hop } from './motion.js';

const ELISION = /^(?:l|d|j|m|t|s|n|c|qu|jusqu|lorsqu|puisqu|quoiqu)['’]/i;
const clean = w => w.toLowerCase().replace(/’/g, "'").replace(/^[^\p{L}]+|[^\p{L}'-]+$/gu, '');

export function lookup(raw) {
  const g = C.gloss || {};
  const w = clean(raw);
  const tries = [w, w.replace(ELISION, ''), w.replace(/-(?:je|tu|il|elle|on|nous|vous|ils|elles|t-il|t-elle)$/, ''), w.split('-')[0]];
  for (const t of tries) if (t && g[t]) return { form: t, ...g[t] };
  return { form: w.replace(ELISION, '') || w, lemma: null, en: null };
}

// Word at the tap point, plus the sentence around it.
function wordAt(x, y, host) {
  let node, off;
  if (document.caretPositionFromPoint) { const p = document.caretPositionFromPoint(x, y); if (!p) return null; node = p.offsetNode; off = p.offset; }
  else if (document.caretRangeFromPoint) { const r = document.caretRangeFromPoint(x, y); if (!r) return null; node = r.startContainer; off = r.startOffset; }
  if (!node || node.nodeType !== 3 || !host.contains(node)) return null;
  const t = node.textContent; const isW = c => /[\p{L}'’-]/u.test(c);
  let a = off, b = off;
  if (!isW(t[a] || '') && isW(t[a - 1] || '')) a = b = off - 1;
  while (a > 0 && isW(t[a - 1])) a--;
  while (b < t.length && isW(t[b])) b++;
  const word = t.slice(a, b).replace(/^['’-]+|['’-]+$/g, '');
  if (!/\p{L}/u.test(word)) return null;
  // sentence: text of the host up to/after the word, cut at . ! ? or a new line
  const pre = document.createRange(); pre.setStart(host, 0); pre.setEnd(node, a);
  const all = host.textContent; const pos = pre.toString().length;
  let s = pos, e = pos;
  while (s > 0 && !/[.!?\n]/.test(all[s - 1])) s--;
  while (e < all.length && !/[.!?\n]/.test(all[e])) e++;
  const sentence = all.slice(s, Math.min(all.length, e + 1)).replace(/^[\s:—-]+/, '').trim();
  return { word, sentence };
}

let sheet;
function close() { if (sheet) { dropSheet(sheet); sheet = null; } }
function show(word, sentence) {
  close();
  const L = lookup(word);
  const id = 'my-' + (L.lemma || L.form).replace(/\s+/g, '_');
  const saved = !!state.myWords[id];
  sheet = document.createElement('div');
  sheet.className = 'sheet'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-label', 'Word meaning');
  sheet.innerHTML = `<div class="spread"><div><b lang="fr" style="font-size:1.25rem">${esc(word)}</b>${L.lemma && L.lemma !== clean(word) ? ` <span class="muted small">(${esc(L.lemma)})</span>` : ''}</div><button class="ghost" data-x aria-label="Close">✕</button></div>
    ${pronHtml(L.form)}
    ${L.en ? `<div style="font-size:1.1rem;margin:4px 0">${esc(L.en)}</div>` : `<div class="muted small">Not in the word list yet. You can still save it and type the meaning.</div><input type="text" id="tapEn" placeholder="Meaning in English (optional)" style="margin-top:6px">`}
    <div data-ne></div>
    ${sentence ? `<div class="small muted" style="margin-top:6px" lang="fr">“${esc(sentence)}”</div>` : ''}
    <div class="row" style="margin-top:10px"><button data-say>🔊 Hear it</button><button class="primary grow" data-save ${saved ? 'disabled' : ''}>${saved ? '✓ In My words' : '＋ Save to My words'}</button></div>${speedHtml({ voice: false })}
`;
  document.body.appendChild(sheet);
  // Nepali, and words the lessons don't have, come from the dictionary (js/search.js), loaded on the first tap
  const mine = sheet;
  import('./search.js').then(async m => {
    await m.loadDict(); if (sheet !== mine) return;
    const d = m.dictRow(L.lemma) || m.dictRow(L.form); const slot = mine.querySelector('[data-ne]'); if (!d || !slot) return;
    slot.innerHTML = `${!L.en ? `<div style="font-size:1.1rem">${esc(d.en)}</div>` : ''}${d.ne ? `<div lang="ne" style="font-size:1.1rem">${esc(d.ne)}</div>` : ''}<a class="small" href="#/word/${encodeURIComponent(d.fr)}">Open in the dictionary</a>`;
    const own = mine.querySelector('#tapEn'); if (own && !own.value) { own.value = d.en; own.previousElementSibling.hidden = true; own.hidden = true; }
  }).catch(() => { });
  sheet.querySelector('[data-x]').onclick = close;
  sheet.querySelector('[data-say]').onclick = () => speak(word, { rate: state.settings.rate });
  sheet.querySelector('[data-save]').onclick = () => { hop(sheet.querySelector('[data-save]'));
    const en = L.en || sheet.querySelector('#tapEn')?.value.trim() || '';
    state.myWords[id] = { id, fr: L.lemma || L.form, form: word, en, ex: sentence || '', date: today() };
    save(); toast('Saved to My words ✓'); close();
  };
}

export function initTap() {
  document.addEventListener('click', e => {
    if (sheet && !sheet.contains(e.target)) { close(); return; }
    if (document.body.dataset.mode === 'exam') return;               // no help during a mock test
    const host = e.target.closest?.('.tapfr');
    if (!host || e.target.closest('button,a,input,textarea,select,label,.blur')) return;
    if (String(getSelection?.() || '').trim()) return;                // user is selecting text
    const hit = wordAt(e.clientX, e.clientY, host);
    if (hit) show(hit.word, hit.sentence);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  addEventListener('hashchange', () => { close(); try { cur?.pause(); } catch { } });
}

// A saved word stands without its small word ("chien"). The card of the same thing ("un chien") lends it the picture (g, see wordArt) and the Nepali meaning, when both mean the same in English.
let twins = null, had = 0;
const inEnglish = s => (s.toLowerCase().match(/[a-z]{2,}/g) || []).filter(w => !/^(to|the|an|of|for|in|on|at)$/.test(w));
function twin(fr, en) {
  if (had !== C.words.length) {
    had = C.words.length; twins = {};
    for (const w of C.words) { const a = /^(?:(?:(un|le|du)|(une|la)|les|des)\s+|l')(\S+)$/.exec(w.fr.replace(/’/g, "'").replace(/\s*\(.*$/, '')); if (a) (twins[a[3]] ||= []).push({ fr: w.fr, en: inEnglish(w.en), g: a[1] ? 'm' : a[2] ? 'f' : 'mf' }); }
  }
  const E = inEnglish(en); return (twins[fr] || []).find(t => t.en.some(w => E.includes(w)));
}
// "My words" as word-card objects for the FSRS queue. A word saved in the dictionary has its Nepali behind the English one ("dog · कुकुर").
export function myWordList() {
  return Object.values(state.myWords).map(m => {
    const [en, ne] = (m.en || '(add a meaning)').split(/ · (?=[\u0900-\u097F])/), t = twin(m.fr, en);
    return { id: m.id, pack: 'mine', fr: m.fr, en, ne: ne || C.v2.nepali?.w?.[t?.fr] || '', ...(t ? { g: t.g } : {}), ex: m.ex, exEn: '', pron: '', qc: '', mine: true };
  });
}

// What the voice should read: no "(f.)", no "…", and "blanc / blanche" becomes "blanc, blanche".
export const sayText = t => t.split('—')[0].replace(/\(.*?\)/g, '').replace(/…/g, '').replace(/^le\/la\s/, '').replace(/\s*\/\s*/g, ', ').trim();
// Real recordings (Lingua Libre) are stored per bare word: "le pain" → "pain".
const bare = t => sayText(t).split(',')[0].replace(/\s*[?!.]+$/, '').replace(/^(?:les?|la|une?|des|du|de la|de l'|mon|ma)\s+(?=\S)|^(?:de )?l'/, '').trim();
export function recording(t) { return C.v2.lingualibre?.audio?.[bare(t)] || null; }
let cur;
export function playRecording(a, fallback) {
  try { cur?.pause(); } catch { }
  cur = atPace(new Audio(a.url)); heard(() => playRecording(a, fallback)); let failed = false; const at = location.hash;
  const fail = () => { if (!failed) { failed = true; if (location.hash === at) fallback?.(); } };      // not on the next screen
  cur.onerror = fail; cur.play().catch(fail);
}
// The whole card is read by the phone voice (so you also hear le / la); a one-word card uses the real recording.
export function playWord(w, rate) {
  const text = sayText(w.fr); const a = recording(w.fr);
  const tts = () => speak(text, { rate });
  try { cur?.pause(); } catch { }
  if (a && (bare(w.fr) === text || voiceStatus() === 'none')) playRecording(a, tts); else tts();
}
export function recordingCredit(w) {
  const a = recording(w.fr);
  return a ? `<div class="small muted"><button class="ghost" data-rec>🎙 Real person</button> <a href="${esc(a.page)}" target="_blank" rel="noopener">${esc(a.speaker)}</a>, Lingua Libre (${esc(a.license)})</div>` : '';
}
// Tatoeba sentence block for a word card.
export function wordExtras(w) {
  const t = C.v2.tatoeba?.sentences?.[w.id];
  if (!t) return '';
  return `<div class="tatoeba"><div class="small muted">Real sentence · <a href="https://tatoeba.org/en/sentences/show/${Number(t.fr_id)}" target="_blank" rel="noopener">Tatoeba #${Number(t.fr_id)}</a> (CC BY 2.0 FR)</div>
    <div>${t.audio ? `<button class="ghost" data-tat="${esc(t.audio.url)}" data-txt="${esc(t.fr)}" aria-label="Play recording">🔊</button>` : `<button class="ghost" data-say="${esc(t.fr)}">🔊</button>`} <i lang="fr" class="tapfr">${esc(t.fr)}</i></div>
    <div class="muted small">${esc(t.en)}${t.audio ? ` · 🎙 ${esc(t.audio.author)} (${esc(t.audio.license)})` : ''}</div></div>`;
}
export function wireExtras(root, rate, w) {
  const rb = root.querySelector('[data-rec]'); if (rb) rb.onclick = () => { stop(); playRecording(recording(w.fr)); };
  root.querySelectorAll('[data-tat]').forEach(b => b.onclick = () => {
    try { cur?.pause(); } catch { }
    cur = atPace(new Audio(b.dataset.tat)); heard(() => b.click());
    cur.onerror = () => speak(b.dataset.txt, { rate });
    cur.play().catch(() => speak(b.dataset.txt, { rate }));
  });
}
