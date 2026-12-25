// The keyboard of a computer: 1 to 4 (or A to D) picks an answer, Enter goes on, P plays the sound, the left arrow goes back one step, / opens the search.
// The word cards and the Feed have their own keys (app.js, feed.js); while something is being typed, and during a test, nothing here goes on by itself.
const $ = s => document.querySelector(s), on = b => (b && !b.disabled && !b.closest('[hidden]') ? b : null);
const first = (...S) => { for (const s of S) for (const b of document.querySelectorAll(s)) if (on(b)) return b; return null; };
const answers = () => { const G = [...document.querySelectorAll('#view .choices,#view .pairrow,#view .dpick')].filter(on); return G.length === 1 ? [...G[0].querySelectorAll('.choice,.pairbtn')] : []; };

export function press(e) {
  const t = e.target, exam = document.body.dataset.mode === 'exam';
  if (e.defaultPrevented || e.repeat || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || document.onkeydown || $('.feed') || $('.sheet')) return null;
  if (t?.closest?.('input,textarea,select,[contenteditable],[role=slider]')) return null;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key, n = '1234'.indexOf(k) >= 0 ? '1234'.indexOf(k) : 'abcd'.indexOf(k);
  if (n >= 0 && k.length === 1) { const L = answers(); return L.some(b => b.matches('.right,.wrong')) ? null : on(L[n]); }
  if (k === 'Enter') return exam || (t?.closest?.('button,a,summary') && !t.closest('.choice.sel')) ? null : first('.fbar .primary', '#view .navrow .primary', '#view .startbtn', '#view .choices ~ button.primary', '#view section.now .btn', '#view .btn.primary');
  if (k === 'p') return exam ? null : first('#view #hear', '#view #play', '#view [data-say]');
  if (k === 'ArrowLeft') return exam ? null : first('#view .navrow #pv');
  if (k === 'ArrowRight') return exam ? null : first('.fbar .primary', '#view .navrow .primary', '#view button.startbtn');
  if (k === '/') return exam || document.body.classList.contains('focus') ? null : first('#findBtn');
  return null;
}
export function initKeys() { document.addEventListener('keydown', e => { const b = press(e); if (b) { e.preventDefault(); b.click(); } }); }
export const keysHelp = () => `<div class="card kbds"><h2>Keys on a computer</h2><ul class="rows">${[['1', '4', 'pick an answer'], ['Enter', '', 'go on'], ['P', '', 'play the sound'], ['←', '', 'go back one step'], ['/', '', 'search']]
  .map(([a, b, t]) => `<li class="kbdrow"><span><kbd>${a}</kbd>${b ? ` to <kbd>${b}</kbd>` : ''}</span><span>${t}</span></li>`).join('')}</ul></div>`;
