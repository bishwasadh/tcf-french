// The start of the app: index.html asks for every file of the program at once, and for the lessons before the program is there.
// Every lesson file is fetched one time only, and the app still starts when the early lines are missing or fail.
import { boot, state, ROOT } from './kit.mjs';
import fs from 'node:fs'; import path from 'node:path';
let bad = 0; const ok = (x, what, more = '') => { if (!x) bad++; console.log(x ? 'ok ' : 'BAD', what, x ? '' : more); };
const text = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), html = text('index.html'), seen = [];
(function walk(f) { if (seen.includes(f)) return; seen.push(f); for (const m of text(f).matchAll(/^\s*(?:import|export)\b[^;'"]*?from\s*'([^']+)'|^import\s*'([^']+)'/gm)) walk(path.posix.normalize(path.posix.join(path.posix.dirname(f), m[1] || m[2]))); })('js/app.js');
const have = [...html.matchAll(/modulepreload" href="([^"]+)"/g)].map(m => m[1]);
ok(seen.length > 60, 'the program was read', seen.length); ok(seen.every(f => f === 'js/app.js' || have.includes(f)), 'index.html asks for every file of the program (add a line with modulepreload)', seen.filter(f => !have.includes(f))); ok(have.every(f => seen.includes(f)) && new Set(have).size === have.length, 'and for nothing else', have.filter(f => !seen.includes(f)));
const man = JSON.parse(text('data/manifest.json')), all = [man.words, man.placement, man.speaking, man.writing, ...man.listening, ...man.reading, ...man.mocks, ...Object.values(man.v2)];
const data = p => p.W.__f.filter(u => /^data\/.*json$/.test(u) && !Object.values(man.later || {}).includes(u));
for (const early of [true, false]) {
  const p = await boot({ st: state(41), early }), D = data(p); ok(p.$('.home') && !p.errs.length, (early ? 'with' : 'without') + ' the early lines the app starts', p.errs[0]);
  ok(all.every(f => D.filter(u => u === f).length === 1) && D.filter(u => u === 'data/manifest.json').length === 1, 'each lesson file is fetched once', D.filter((u, k) => D.indexOf(u) !== k)); if (early) ok(!Object.keys(p.W.tcfEarly).length, 'and nothing is left over', Object.keys(p.W.tcfEarly)); p.close();
}
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
