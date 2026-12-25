// The keyboard of a computer: 1 to 4 and A to D pick, Enter goes on, P plays, the left arrow goes back, / searches. It must never do anything by itself
// while something is typed, in a test, on the word cards (they have their own keys) or together with Ctrl.
import { boot, state, ROOT } from './kit.mjs';
import fs from 'node:fs';
let bad = 0; const ok = (x, what, more = '') => { if (!x) { bad++; console.log('BAD', what, more); } else console.log('ok ', what); };
const key = (p, k, on = null, o = {}) => { const e = new p.W.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...o }); (on || p.W.document.body).dispatchEvent(e); return e.defaultPrevented; };
let p = await boot({ st: state(41), w: 1400, h: 900, coarse: false });

// 1. A lesson from the first word to the end with the keyboard alone
await p.go('#/zero/z02'); const first = p.text(); let n = 0, back = null; const mem = new Map();      // what was right the last time a question came
for (; n < 250 && !p.$('.fin'); n++) {
  const inp = p.$('#view input:not([type=range])'), L = p.$$('#view .choice'), was = p.text();
  if (p.$('.fbar')) key(p, 'Enter');
  else if (inp) { ok(!key(p, '1', inp) && !key(p, 'p', inp) && !key(p, '/', inp), 'keys stay letters while you type'); inp.value = 'a'; inp.dispatchEvent(new p.W.Event('input', { bubbles: true })); key(p, 'Enter', inp); if (!p.$('.fbar')) p.$('#ck')?.click(); }
  else if (L.length) { const T = L.map(b => b.textContent.trim()), id = p.$('#view .zq,#view h2')?.textContent + [...T].sort() + (p.W.__p.at(-1) || '') + (p.W.__said.at(-1) || ''), k = Math.max(0, T.indexOf(mem.get(id))); key(p, n % 2 ? '1234'[k] : 'ABCD'[k]); mem.set(id, p.$('.choice.right')?.textContent.trim()); ok(p.$('.choice.right') || p.$('.fbar') || p.text() !== was, 'an answer picked with a key', was.slice(0, 80)); if (n < 30) { const f = p.$('.fbar')?.textContent; key(p, '2'); ok(p.$('.fbar')?.textContent === f, 'a second key does not change it'); } }
  else { if (back === null && p.$('#pv:not([disabled])')) { const at = () => p.$('#view .pron')?.textContent, here = at(); key(p, 'ArrowLeft'); back = at() !== here; ok(back, 'the left arrow goes back'); while (at() !== here && n < 250 && !p.$('.choice') && key(p, 'ArrowRight')) n++; ok(at() === here, 'and the right arrow forward'); } if (p.$('#hear') && n < 4) { p.W.__p.length = p.W.__said.length = 0; key(p, 'p'); await p.wait(20); ok(p.W.__p.length + p.W.__said.length, 'P plays the sound'); } if (p.$('#dk')) p.click('#dk'); else if (p.$('#sk')) p.click('#sk'); else if (!key(p, 'Enter')) p.$('#view .navrow button:last-child,#nx')?.click(); }
  await p.wait(3);
}
ok(p.$('.fin') && p.text() !== first, 'a whole lesson with the keyboard', n + ' ' + p.text().slice(0, 120));

// 2. Reading questions: choose, then Enter checks. Even when the answer still has the focus from a click
await p.go('#/reading/A1'); key(p, '3'); ok(p.$$('.choice.sel').length === 1 && p.$$('.choice')[2].classList.contains('sel'), '3 chooses the third answer'); const s = p.$('.choice.sel'); key(p, 'b'); ok(p.$$('.choice')[1].classList.contains('sel'), 'B changes it to the second');
key(p, 'Enter', p.$('.choice.sel')); ok(p.$('.fbar') && p.$('.choice.right'), 'Enter checks it'); const q = p.text(); key(p, 'Enter'); await p.wait(20); ok(p.text() !== q && !p.$('.choice.right'), 'Enter again: the next question');
ok(!key(p, '1', null, { ctrlKey: true }) && !key(p, 'p', null, { metaKey: true }) && !p.$('.choice.sel'), 'Ctrl and Cmd belong to the browser');
ok(!key(p, 'Enter', p.$('#backBtn')), 'Enter on a button is that button'); key(p, '/'); await p.wait(30); ok(p.W.location.hash === '#/search', '/ opens the search');

// 3. The word cards and the Feed keep their own keys
const w = await boot({ st: state(41), hash: '#/words', w: 1400, h: 900, coarse: false }); if (w.$('#show')) { key(w, 'Enter'); ok(w.$('#show'), 'Enter does nothing on a word card'); w.W.document.body.dispatchEvent(new w.W.KeyboardEvent('keydown', { code: 'Space', key: ' ', bubbles: true })); ok(!w.$('#show'), 'Space still shows the answer'); } w.close();
await p.go('#/feed'); ok(!key(p, 'Enter') && !key(p, '1'), 'the Feed has its own keys');

// 4. In a mock test the numbers choose, but nothing goes on or ends by a key
await p.go('#/mock'); (p.$('#newMock') || p.$('a[href*="mockstart"]')).click(); await p.wait(30); await p.go(p.$$('a[href*="mockstart"]').find(a => /reading/.test(a.getAttribute('href'))).getAttribute('href')); p.$('#go,#start,#view .primary').click(); await p.wait(40);
ok(p.W.document.body.dataset.mode === 'exam', 'a test is running', p.text().slice(0, 100)); key(p, '2'); ok(p.$('.choice.sel'), 'numbers choose in a test'); p.click('#nx'); await p.wait(20); const m = p.text(); key(p, 'Enter'); key(p, 'ArrowRight'); key(p, 'ArrowLeft'); key(p, 'p'); key(p, '/'); await p.wait(20); ok(p.text() === m && /mockrun/.test(p.W.location.hash), 'no key leaves the question', p.W.location.hash);

// 5. The Profile page says which keys there are, and a phone does not see it
ok(!p.errs.length, 'no errors', p.errs[0]); p.close(); p = await boot({ st: state(3), hash: '#/settings' }); ok(p.$('.kbds') && p.$$('.kbds kbd').length === 6, 'the keys are listed'); p.close();
const css = fs.readFileSync(ROOT + '/look.css', 'utf8'); ok(/\.kbds\{display:none\}[\s\S]*pointer:fine\)\{\.kbds\{display:block\}/.test(css), 'only where there is a mouse');
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
