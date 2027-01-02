// Opens every address of the app in six states of progress. Reports errors, empty screens, "undefined", dead links and buttons without a name.
import { boot, state, ROOT } from './kit.mjs';
import fs from 'node:fs';
const src = fs.readFileSync(ROOT + '/js/app.js', 'utf8'); const RUN = ['mockrun', 'mockresult', 'mockreview', 'mockscore'];
const part = src.slice(src.indexOf('const routes = {'), src.indexOf('function route()'));
const names = [...part.matchAll(/(?:^|[,{])\s*(\w+)\s*:\s*(?:screen|\(\)|id|n =>|DR|V2|Z)/gm)].map(m => m[1]).filter(n => !RUN.includes(n));
const more = 'unit/1 unit/2 unit/9 tests long/lr01 long/lr24 write/wr01 write/wr12 about about/ab01 about/ab12 about/help opinion opinion/op01 opinion/op12/no opinion/help recordings recordings/lh01 recordings/lh20 sets/co01 sets/co01/1 sets/exam2/3 ask/a01 zero/z20 middle/m01 story/s01 build/b02 scene/s05 ear/z12 lesson/today lesson/g01 drill/mix drill/gender drill/verbs drill/numbers charts/alphabet charts/vowels charts charts/spelling charts/numbers charts/days charts/articles charts/pronouns charts/mine charts/questions charts/small charts/describing charts/verbs pairs/first word/bonjour talk/r01 timed/writing timed/s/3/travel ladder/c01 ladder/c20 examfr examfr/xf1 examfr/xf4 firstear firstear/fe01 firstear/fe12 firstear/exam join join/jn01 join/sy10 join/mix repair repair/tm01 repair/tm30 repair/mix reads/rd01 reads/rd14 reads/rd15 theme/travel theme/culture'.split(' ');
const S = {
  new: null, some: state(5), half: state(20), course: state(46), full: { v: 1, path: 'some' },
  exam: state(46, { stage2At: '2026-12-20', placement: { date: '2026-12-20', listening: 200, reading: 200, writing: 4, speaking: 4 } }),
};
let bad = 0; const known = new Set([...names, ...RUN]);
for (const s in S) {
  const p = await boot({ st: S[s] });
  for (const r of [...names, ...more]) {
    const e0 = p.errs.length; await p.go('#/' + r); await p.wait(10); const t = p.text(), b = [];
    if (p.errs.length > e0) b.push(p.errs.slice(e0)[0]);
    if (t.length < 15) b.push('empty');
    if (p.W.document.body.dataset.page === 'today' && !p.$('.home') && r !== 'today') b.push('a page that is not the home screen uses its layout');
    const odd = /.{0,40}(undefined|NaN|\[object|null (min|of)).{0,30}/.exec(t); if (odd) b.push('text: ' + odd[0]);
    for (const a of p.$$('a[href^="#/"]')) { const n = a.getAttribute('href').slice(2).split('/')[0]; if (!known.has(n)) b.push('dead link ' + a.getAttribute('href')); }
    for (const x of p.$$('button,a')) if (!x.textContent.trim() && !x.getAttribute('aria-label')) b.push('no name: ' + x.outerHTML.slice(0, 80));
    if (b.length) { bad++; console.log(s, r, [...new Set(b)].slice(0, 3)); }
  }
  p.close();
}
console.log(names.length + more.length, 'addresses, 6 states:', bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
