// Type like in the exam: every letter of every line has its keys on both keyboards, a lesson goes from the first key to the end, by keys, by taps and with a
// phone's own keyboard, and the French keys work in the writing boxes only when they are switched on.   node tools/tests/fast/typing.mjs
import path from 'node:path'; import { boot, state, ROOT } from './kit.mjs';
let bad = 0; const ok = (c, m, x = '') => { if (!c) { bad++; console.log('BAD', m, x); } else console.log('ok ', m); };
const p = await boot({ st: state(6), hash: '#/typing', w: 1400, h: 900, coarse: false });
for (const k of ['window', 'document', 'localStorage', 'matchMedia', 'speechSynthesis', 'Audio', 'location', 'addEventListener', 'Element', 'HTMLElement', 'CSS', 'MutationObserver', 'IntersectionObserver', 'requestAnimationFrame']) globalThis[k] ??= k === 'window' ? p.W : typeof p.W[k] === 'function' && !/^[A-Z]/.test(k) ? p.W[k].bind(p.W) : p.W[k];
const T = await import(path.join(ROOT, 'js/typing.js'));

// 1. The keys. The places are from the two layouts for Canada: CSA (é è à ç have keys) and Canadian French (^ ` ¸ and then the letter).
const type = (s, L) => { const m = { dead: '' }; return [...s].map(c => { const w = T.way(c, L); return w ? w.map(k => T.stroke(m, k.code, k.shift, L)).join('') : `[${c}?]`; }).join(''); };
for (const l of ['a', 'b']) {
  const L = T.KEYS[l], off = T.LESSONS.flatMap(x => x.items.map(i => i[0])).filter(s => type(s, L) !== s);
  ok(!off.length, `keyboard ${l}: every line can be typed`, off.map(s => `${s} > ${type(s, L)}`).join(' | '));
}
const at = (c, l) => (T.way(c, T.KEYS[l]) || []).map(k => (k.shift ? 'Shift+' : '') + k.code).join(' ');
const WANT = {
  a: { é: 'Slash', è: 'Quote', à: 'Backslash', ç: 'BracketRight', ù: 'IntlBackslash', ê: 'BracketLeft KeyE', ë: 'Shift+BracketLeft KeyE', "'": 'Shift+Comma', '"': 'Shift+Period', '?': 'Shift+Digit6', ':': 'Shift+Semicolon', É: 'Shift+Slash', À: 'Shift+Backslash' },
  b: { é: 'Slash', è: 'Quote KeyE', à: 'Quote KeyA', ç: 'BracketRight KeyC', ù: 'Quote KeyU', ê: 'BracketLeft KeyE', ë: 'Shift+BracketRight KeyE', "'": 'Shift+Comma', '"': 'Shift+Digit2', '?': 'Shift+Digit6', '/': 'Shift+Digit3', '<': 'Backslash', É: 'Shift+Slash', À: 'Quote Shift+KeyA' },
};
for (const l of ['a', 'b']) for (const [c, w] of Object.entries(WANT[l])) if (at(c, l) !== w) ok(false, `keyboard ${l}, ${c}`, `${at(c, l)} and not ${w}`);
{ const m = { dead: '' }, L = T.KEYS.a; T.stroke(m, 'BracketLeft', false, L); ok(T.stroke(m, 'KeyT', false, L) === 't' && !m.dead, 'an accent before a letter that has none is lost'); }
ok(T.LESSONS.length === 8 && T.LESSONS.every(x => x.items.length >= 8 && x.items.every(i => i.length === 2 && i[0] && i[1])), 'eight lessons with meanings');
const msg = T.LESSONS[7].items.map(i => i[0]).join(' ').split(/\s+/).filter(x => /[\p{L}\p{N}]/u.test(x)).length;
ok(msg >= 60 && msg <= 70, 'the message is as long as the first text of the exam', msg);

// 2. The page, and a lesson with the keys of a computer
ok(p.$$('a[href^="#/typing/"]').length === 9 && p.$('.kb') && p.$$('.kb button').length > 55, 'the list, with the keyboard', p.$$('a[href^="#/typing/"]').length + ' ' + p.$$('.kb button').length);
ok(/Concordia/.test(p.text()), 'says where it read about the keyboard');
const press = (q, code, shiftKey = false, on = null) => { const e = new q.W.KeyboardEvent('keydown', { code, key: 'x', shiftKey, bubbles: true, cancelable: true }); (on || q.W.document.body).dispatchEvent(e); return e.defaultPrevented; };
const zero = q => { const s = JSON.parse(q.W.localStorage.getItem('tcf-french-state-v1')); return (s.state || s).zero; };
for (const l of ['a', 'b']) {
  await p.go('#/typing'); p.$(`[data-l="${l}"]`).click(); await p.wait(5); await p.go('#/typing/2');
  ok(p.$('#go') && p.$('.kb .hot'), `keyboard ${l}: the lesson first shows its keys`); p.$('#go').click(); await p.wait(5);
  let wrong = 0, dark = '';
  for (let n = 0; n < 40 && p.$('#tt'); n++) {
    const s = p.$('#tt').getAttribute('aria-label');
    if (!wrong) { press(p, 'KeyZ'); wrong = 1; ok(p.$('#tt.no') && !p.$$('#tt .ok').length, 'a wrong key does not go on'); }
    for (const c of s) for (const k of T.way(c, T.KEYS[l])) { if (!p.$$('.kb .hot').some(b => b.dataset.k === k.code)) dark += c; press(p, k.code, k.shift); }
    await p.wait(290);
  }
  const z = zero(p)['ty-2']; ok(!dark, `keyboard ${l}: the next key always lights up`, dark);
  ok(p.$('.fin') && z?.wpm > 0 && z.of - z.right === 1, `keyboard ${l}: to the end, one wrong key counted`, JSON.stringify(z));
}

// 3. In a writing box: only when it is switched on
await p.go('#/typing'); p.$('[data-l="a"]').click(); await p.wait(5);
const box = async on => { await p.go('#/typing'); const k = p.$('#kon'); if (k.checked !== on) { k.checked = on; k.dispatchEvent(new p.W.Event('change')); } await p.go('#/writing'); if (!p.$('textarea[lang=fr]')) { const a = p.$$('#view a[href^="#/writing/"],#view a[href^="#/write/"]')[0]; if (a) await p.go(a.getAttribute('href')); } if (!p.$('textarea[lang=fr]')) await p.go('#/firsttext/1'); return p.$('textarea[lang=fr]'); };
let b = await box(false); ok(b && !press(p, 'Slash', false, b), 'off: the box works like before', p.text().slice(0, 80));
b = await box(true); let heard = 0;
if (b) {
  b.value = ''; b.focus(); b.addEventListener('input', () => heard++);
  for (const c of "J'ai été à l'hôpital, ça va ?") for (const k of T.way(c, T.KEYS.a)) press(p, k.code, k.shift, b);
  ok(b.value === "J'ai été à l'hôpital, ça va ?" && heard > 20, 'on: French letters in the writing box', b.value);
  const e = new p.W.KeyboardEvent('keydown', { code: 'KeyV', key: 'v', ctrlKey: true, bubbles: true, cancelable: true }); b.dispatchEvent(e); ok(!e.defaultPrevented, 'Ctrl belongs to the browser');
  ok(!press(p, 'Backspace', false, b) && !press(p, 'Enter', false, b), 'Backspace and Enter work as always');
}
await p.go('#/search'); const f = p.$('#view input'); ok(f && !press(p, 'Slash', false, f), 'the search stays as it is'); await box(false); ok(!p.errs.length, 'no errors', p.errs[0]); p.close();

// 4. On a phone: tap the picture, or type with its own keyboard
const q = await boot({ st: state(6), hash: '#/typing/1' }); q.$('#go').click(); await q.wait(5);
const s = q.$('#tt').getAttribute('aria-label'); for (const c of s) { const [k] = T.way(c, T.KEYS.a); q.$(`.kb [data-k="${k.code}"]`).click(); } await q.wait(290);
ok(q.$('#tt') && q.$('#tt').getAttribute('aria-label') !== s, 'a word by tapping the picture');
q.$('#mine').click(); await q.wait(5); ok(!q.$('.kb'), 'its own keyboard hides the picture');
const s2 = q.$('#tt').getAttribute('aria-label'), O = q.$('#own'); ok(!press(q, 'Slash', false, O), 'keys of a phone are left alone');
O.value = s2; O.dispatchEvent(new q.W.Event('input', { bubbles: true })); await q.wait(290); ok(q.$('#tt') && q.$('#tt').getAttribute('aria-label') !== s2, 'a word with the keyboard of the phone');
ok(!q.errs.length, 'no errors on a phone', q.errs[0]); q.close();
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
