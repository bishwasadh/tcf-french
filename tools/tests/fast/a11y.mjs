// node a11y.mjs   Can somebody use the app who can't see well, or who works without a mouse? On every page: fields with a name, no id twice, no button inside a button,
// everything that reacts to a click can be reached with the keyboard (the picture of a word card also turns with the button under it), and the text colours are strong enough on their ground, light and dark.
import { boot, state, ROOT } from './kit.mjs';
import fs from 'node:fs';
const src = fs.readFileSync(ROOT + '/tools/tests/fast/screens.mjs', 'utf8'), app = fs.readFileSync(ROOT + '/js/app.js', 'utf8');
const names = [...app.slice(app.indexOf('const routes = {'), app.indexOf('function route()')).matchAll(/(?:^|[,{])\s*(\w+)\s*:\s*(?:screen|\(\)|id|n =>|DR|V2|Z)/gm)].map(m => m[1]).filter(n => !/^mock(run|result|review|score)$/.test(n));
const more = /const more = '([^']+)'/.exec(src)[1].split(' ');
const found = new Map(), add = (w, r) => found.set(w, [...(found.get(w) || []), r]);
const p = await boot({ st: state(46, { stage2At: '2026-12-20', placement: { date: '2026-12-20', listening: 200, reading: 200, writing: 4, speaking: 4 } }) });
for (const r of [...names, ...more]) {
  await p.go('#/' + r); await p.wait(5); const D = p.W.document;
  for (const x of D.querySelectorAll('input:not([type=hidden]):not([hidden]),select,textarea')) { const named = x.getAttribute('aria-label') || x.getAttribute('aria-labelledby') || x.closest('label')?.textContent.trim() || (x.id && D.querySelector(`label[for="${x.id}"]`)) || x.placeholder; if (!named) add('field without a name: ' + x.outerHTML.slice(0, 70), r); }
  const ids = [...D.querySelectorAll('[id]')].map(x => x.id).filter(Boolean), twice = ids.filter((x, i) => ids.indexOf(x) !== i); for (const t of new Set(twice)) add('id twice: ' + t, r);
  for (const x of D.querySelectorAll('button button,a a,a button,button a,summary button,summary a')) add('one button inside another: ' + x.outerHTML.slice(0, 70), r);
  for (const x of D.querySelectorAll('main div,main span,main li,main p,main section')) if (typeof x.onclick === 'function' && !x.matches('.wpic.face') && !x.hasAttribute('tabindex') && !x.querySelector('button,a,input,summary')) add('reacts to a click, but the keyboard can\'t reach it: ' + x.outerHTML.slice(0, 70), r);
  if (D.querySelectorAll('h1').length !== 1) add('not one first heading: ' + D.querySelectorAll('h1').length, r);
}
ok(!p.errs.length, 'no errors', p.errs[0]); p.close();
let bad = 0; function ok(c, w, x = '') { if (!c) { bad++; console.log('BAD', w, x); } else console.log('ok ', w); }
ok(!found.size, `${names.length + more.length} pages can be used by everybody`); for (const [w, L] of found) console.log('   ', w, '|', L.length, 'pages:', L.slice(0, 4).join(' '));
// Colours: 4.5 to 1 is the least for text, 3 to 1 for large text and signs (WCAG 2.1 AA).
{ const css = fs.readFileSync(ROOT + '/look.css', 'utf8'), blocks = [...css.matchAll(/:root[^{]*\{([^}]*--text[^}]*)\}/g)].map(m => [m[0].split('{')[0].trim(), Object.fromEntries([...m[1].matchAll(/--([\w-]+):\s*(#[0-9a-f]{3,8})\b/gi)].map(x => [x[1], x[2]]))]);
  const rgb = h => { h = h.slice(1); if (h.length < 6) h = [...h].map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255); }, lum = h => { const [r, g, b] = rgb(h).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; }, con = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
  ok(blocks.length >= 2, 'light and dark colours found', blocks.length);
  for (const [n, c] of blocks) for (const t of ['text', 'muted', 'brand', 'good', 'bad', 'link', 'say']) for (const g of ['bg', 'card', 'chip']) if (c[t] && c[g]) { const v = con(c[t], c[g]); if (v < 4.5) ok(false, `${n}: ${t} ${c[t]} on ${g} ${c[g]} is only ${v.toFixed(2)} to 1`); }
}
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
