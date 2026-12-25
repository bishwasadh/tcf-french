// Safety copies of the progress. Once a day, before the learner does anything, the progress as it stands goes into a second box of the browser (IndexedDB), apart from
// the one the app writes to after every answer. If a fault ever damages the progress, the days before are still there. Nothing leaves the device.
// Bringing a copy back joins it with what is there now (merge in store.js), so it can only add. Test: tools/tests/fast/copies.mjs
import { state, today, merge, replaceState, onSave, damaged } from './store.js';
import { esc, niceDay, toast } from './ui.js';

const DB = 'tcf-copies', STORE = 'days', DAYS = 7;      // the newest seven days with work in them
const open = () => new Promise((res, rej) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: 'day' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
async function tx(mode, fn) {
  const d = await open(); try { return await new Promise((res, rej) => { const t = d.transaction(STORE, mode), out = fn(t.objectStore(STORE)); t.oncomplete = () => res(out?.result); t.onerror = t.onabort = () => rej(t.error); }); } finally { d.close(); }
}
const count = o => Object.keys(o || {}).length;
// How much a learner has done, in words that mean something: { lessons, words, texts, all }
export function workOf(s) {
  const lessons = Object.entries(s.zero || {}).filter(([k, v]) => /^[nzm]\d\d$/.test(k) && v?.of).length, words = count(s.cards), texts = (s.writings || []).length;
  return { lessons, words, texts, all: count(s.zero) + words + texts + count(s.done) + count(s.rounds) + count(s.grammar) + count(s.mocks) + count(s.scenes) + count(s.build) };
}
const several = (n, one, more) => (n ? `${n} ${n === 1 ? one : more}` : '');
export const workText = w => [several(w.lessons, 'lesson', 'lessons'), several(w.words, 'word', 'words'), several(w.texts, 'text', 'texts')].filter(Boolean).join(', ') || 'some practice';
export const copies = async () => { try { return ((await tx('readonly', s => s.getAll())) || []).sort((a, b) => (a.day < b.day ? 1 : -1)); } catch { return []; } };

let done = '';      // the day that has its copy
export async function keepCopy() {
  const day = today(), w = workOf(state); if (done === day || !w.all) return; done = day; const json = JSON.stringify(state);
  try {
    const L = await copies(); if (!L.some(c => c.day === day)) { await tx('readwrite', s => s.put({ day, at: Date.now(), json, work: w })); for (const c of L.slice(DAYS - 1)) await tx('readwrite', s => s.delete(c.day)); }
  } catch (e) { console.warn(e); }
  stay();
}
// Asks the browser not to clear this app when it needs room. Safari and Chrome decide without a question; Firefox asks the learner, so it is asked once.
async function stay() {
  try { const S = navigator.storage; if (!S?.persist || (await S.persisted?.())) return; const fox = /firefox/i.test(navigator.userAgent); if (fox && localStorage.getItem('tcf-stay')) return; localStorage.setItem('tcf-stay', '1'); await S.persist(); } catch { }
}
export function initCopies() { keepCopy(); onSave(() => { if (done !== today()) keepCopy(); }); }

// Adds what is missing now, and takes nothing away. true = there was such a copy
export async function bringBack(day) {
  const c = (await copies()).find(x => x.day === day); if (!c) return false;
  const old = JSON.parse(c.json), now = merge(state, old); if (!workOf(state).all) { now.settings = old.settings || now.settings; now.path = old.path || now.path; now.createdAt = old.createdAt || now.createdAt; } replaceState(now); return true;
}

// ---- What the learner sees ----
// On a device whose progress is gone or damaged, although a copy is there: a card on the first screen.
export async function offerCopy(view, after) {
  if (workOf(state).all) return; const at = location.hash, c = (await copies()).find(x => x.work?.all); if (!c || location.hash !== at || document.getElementById('cpbox')) return;
  const host = document.createElement('div'); host.id = 'cpbox'; view.prepend(host); host.innerHTML = `<div class="note" role="alert"><b>Your progress is still on this device</b><p>${damaged ? 'What the app had saved could not be read, but there is' : 'There is'} a copy from ${esc(niceDay(c.day))}: ${esc(workText(c.work))}.</p><button class="primary wide" id="cpback">Bring it back</button></div>`;
  host.querySelector('#cpback').onclick = async () => { if (await bringBack(c.day)) { toast('Your progress is back ✓'); after(); } };
}
// In the settings, under the backup.
export async function copiesBox(host, after) {
  const L = await copies(); if (!host?.isConnected) return;
  const ios = /iphone|ipad/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), alone = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  host.innerHTML = `${ios && !alone ? '<p class="small muted">On an iPhone or iPad, put the app on your Home Screen: Share, then Add to Home Screen. Safari can clear what a website has saved after 7 days without a visit.</p>' : ''}
    ${L.length ? `<details><summary>Safety copies on this device</summary><p class="small muted">The app keeps the progress of your last ${DAYS} days by itself. Bringing one back adds what is missing. It takes nothing away.</p><ul class="list">${L.map(c => `<li class="spread"><span>${esc(niceDay(c.day))}<span class="small muted sub">${esc(workText(c.work || workOf(JSON.parse(c.json))))}</span></span><button data-day="${esc(c.day)}">Bring back</button></li>`).join('')}</ul></details>` : ''}`;
  host.querySelectorAll('[data-day]').forEach(b => b.onclick = async () => { b.disabled = true; if (await bringBack(b.dataset.day)) { toast('Added to your progress ✓'); after(); } });
}
