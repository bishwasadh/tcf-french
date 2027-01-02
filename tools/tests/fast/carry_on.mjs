// Every lesson of the beginner course left at every kind of step and opened again: "Carry on" shows that step.   node tools/tests/fast/carry_on.mjs
import { boot, state, lessons } from './kit.mjs';
let bad = 0, n = 0; const ok = (c, m, x = '') => { n++; if (!c) { bad++; console.log('BAD', m, x); } };
const L = lessons(), p = await boot({ st: state(0), hash: '#/today' }), box = p.W.localStorage, KEY = 'tcf-french-place';
for (const l of L) {
  box.removeItem(KEY); await p.go('#/zero/' + l.id); const kinds = new Set(); let first = null;
  for (let t = 0; t < 30 && !first; t++) { (p.$('[data-g]') || p.$('#nx') || p.$('#next') || p.$('#skip'))?.click(); await p.wait(6); first = JSON.parse(box.getItem(KEY) || 'null'); }
  if (!first) { ok(false, l.id + ' keeps no place'); continue; }
  for (let i = 1; i < first.S.length; i++) {
    const s = first.S[i], kind = s.t + (s.kind || s.q || ''); if (kinds.has(kind) && !(s.t === 'learn' && i < 9)) continue; kinds.add(kind);
    await p.go('#/today'); box.setItem(KEY, JSON.stringify({ ...first, i })); await p.go('#/zero/' + l.id); const b = p.$('#nx'); if (!/Carry on/.test(b?.textContent)) { ok(false, `${l.id} step ${i}: no "Carry on"`, b?.textContent); continue; }
    b.click(); await p.wait(6); const t = p.text('#view'); ok(!/could not open|did not load/.test(t) && !/^Carry on/.test(p.$('#nx')?.textContent || ''), `${l.id} step ${i} (${kind})`, t.slice(0, 80)); if (p.errs.length) { ok(false, l.id + ' ' + kind, p.errs.splice(0).join().slice(0, 160)); }
  }
}
console.log(`${n} checks: ${bad ? bad + ' BAD' : 'PASS'}`); process.exit(bad ? 1 : 0);
