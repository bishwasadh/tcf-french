// A learner who has done everything: today, or last week. The home screen on each day of the week, every page, and every lesson, talk and set opens. No error, no empty page, no "undefined".
// Why: until 5.79.0 the home screen of the exam plan could not open once a role-play was finished, and no test had a learner with a finished one.
import { boot, veteran, day, ROOT } from './kit.mjs';
import fs from 'node:fs';
const J = f => JSON.parse(fs.readFileSync(`${ROOT}/data/v2/${f}.json`)), src = fs.readFileSync(ROOT + '/js/app.js', 'utf8'), RUN = ['mockrun', 'mockresult', 'mockreview', 'mockscore'], part = src.slice(src.indexOf('const routes = {'), src.indexOf('function route()'));
const names = [...part.matchAll(/(?:^|[,{])\s*(\w+)\s*:\s*(?:screen|\(\)|id|n =>|DR|V2|Z)/gm)].map(m => m[1]).filter(n => !RUN.includes(n)), known = new Set([...names, ...RUN]);
const each = { zero: J('zero').lessons, middle: J('middle').lessons, story: J('stories').chapters, build: J('blocks').blocks, scene: J('scenes').scenes, ladder: J('ladder').climbs, examfr: J('examfr').lessons, almost: J('almost').lessons, join: J('join').parts.flatMap(p => p.items), repair: J('repair').groups.flatMap(g => g.items), firstear: J('firstear').sets, reads: J('readsteps').steps, ask: J('ask').sets, verb: J('verbs').verbs, lesson: J('grammar').lessons, talk: J('talks').talks, theme: J('themes').themes, long: J('long').texts, sets: J('core-words').packs, write: J('write').guides, about: J('about').topics, recordings: J('recordings').items, opinion: J('opinion').topics, firsttext: J('first-texts').texts, writeback: Object.keys(J('writing-simple').texts).map(id => ({ id })) };
let bad = 0, n = 0; const ok = (x, what, more = '') => { if (!x) bad++; console.log(x ? 'ok ' : 'BAD', what, x ? '' : more); };
const look = async (p, h) => {
  const e0 = p.errs.length; await p.go('#/' + h); await p.wait(4); n++; const t = p.text(), b = []; if (p.errs.length > e0) b.push(p.errs[e0]); if (t.length < 15) b.push('empty'); if (p.W.document.body.dataset.page === 'today' && h !== 'today') b.push('shows the home screen');
  const odd = /.{0,40}(undefined|NaN|\[object|null (min|of)).{0,30}/.exec(t); if (odd) b.push('text: ' + odd[0]); for (const a of p.$$('a[href^="#/"]')) { const x = a.getAttribute('href').slice(2).split('/')[0]; if (!known.has(x)) b.push('dead link ' + a.getAttribute('href')); } return b.length ? `${h}: ${[...new Set(b)].slice(0, 2).join(' | ')}` : '';
};
for (const [what, when] of [['today', day(0)], ['last week', day(-7)]]) {
  const p = await boot({ st: veteran(when) }), off = []; for (const h of names) { const r = await look(p, h); if (r) off.push(r); } if (when === day(0)) for (const k in each) for (const x of each[k]) { const r = await look(p, `${k}/${x.id}`); if (r) off.push(r); }
  ok(!off.length, `all done ${what}: every page opens (${n})`, off.slice(0, 12).join('\n  ')); p.close();
}
for (let d = 0; d < 7; d++) for (const [st, name] of [[veteran(day(d), {}), 'done that day'], [veteran(day(d - 5)), 'done before'], [veteran(day(d), { path: null, stage2At: null }), 'from zero']]) {
  const p = await boot({ st, days: d }), t = p.text(), w = new p.W.Date().toLocaleDateString('en-CA', { weekday: 'long' }); await p.go('#/practice'); await p.go('#/today'); if (p.errs.length || !p.$('.home') || p.$$('.home a[href]').length < 5 || /undefined|NaN/.test(t + p.text())) ok(false, `${w}, ${name}: the home screen`, p.errs[0] || t.slice(0, 200)); n++; p.close();
}
ok(true, 'the home screen on seven days, for three learners'); console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
