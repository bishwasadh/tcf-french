// node tools/tests/taps.mjs [SEED] [SECONDS] [LESSONS]   An impatient learner: opens pages at random and taps whatever is there, also twice, too early, or while leaving.
// Reports errors, words like "undefined", pages with nothing to tap, results with more right answers than questions, and lost progress.
// Not one of the fast tests, because it is random. A seed gives the same taps again. Run a few seeds side by side after a change of practice pages.
import { boot, state, lessons, ROOT } from './fast/kit.mjs';
import fs from 'node:fs';
const J = f => JSON.parse(fs.readFileSync(`${ROOT}/data/v2/${f}.json`)), first = +process.argv[2] || 1, secs = +process.argv[3] || 40, n = Math.min(41, +(process.argv[4] ?? 41));
let seed = first, found = 0; const rnd = () => { let t = seed += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }, pick = a => a[Math.floor(rnd() * a.length)];
const say = (...x) => { found++; console.log(...x.map(v => String(v).slice(0, 420))); };
process.on('unhandledRejection', e => say('ERROR later', e?.stack || e, '|', trail.slice(-5).join(' > ')));
// Every page there is, one list for each kind, so that rare kinds are opened as often as common ones
const ids = (h, L) => L.map(x => h + '/' + x.id), ROUTES = [
  ids('#/zero', J('zero').lessons), ids('#/build', J('blocks').blocks), ids('#/scene', J('scenes').scenes), ids('#/ladder', J('ladder').climbs), ids('#/examfr', J('examfr').lessons), ids('#/almost', J('almost').lessons), Object.keys(J('writing-simple').texts).map(x => '#/writeback/' + x),
  [...J('join').parts.flatMap(p => ids('#/join', p.items)), '#/join/mix'], [...J('repair').groups.flatMap(g => ids('#/repair', g.items)), '#/repair/mix'], [...ids('#/firstear', J('firstear').sets), '#/firstear/exam'], ids('#/reads', J('readsteps').steps), ids('#/ask', J('ask').sets), ids('#/firsttext', J('first-texts').texts),
  ids('#/verb', J('verbs').verbs), ids('#/lesson', J('grammar').lessons), ids('#/middle', J('middle').lessons), ids('#/story', J('stories').chapters), ids('#/talk', J('talks').talks), ids('#/theme', J('themes').themes), ids('#/ear', J('zero').lessons.filter(l => l.kind !== 'letter')), ids('#/long', J('long').texts), ids('#/sets', J('core-words').packs),
  ids('#/write', J('write').guides), ids('#/about', J('about').topics), ids('#/recordings', J('recordings').items), ids('#/opinion', J('opinion').topics), ['first', 'e', 'u', 'eu', 'anon', 'anin', 'onin', 'end', 'rl'].map(x => '#/pairs/' + x), ['A1', 'A2', 'B1', 'B2'].flatMap(l => ['#/listening/' + l, '#/reading/' + l]), ['1', '2', '3', '4', '5'].map(x => '#/exam/' + x), ['#/charts', '#/charts/alphabet', '#/charts/vowels', '#/charts/grammar'],
  ...'today settings progress road search feed words wordlist missed drills answer dictation repeat real typing mistakes mytexts challenge questions speaking record quicktest placement mock timed exam practice tests tricky dictionary writing listening reading cando library'.split(' ').map(x => ['#/' + x]),
];
const TEXTS = ['bonjour', 'Je suis étudiant.', '', '42', 'ça va', 'x'.repeat(200), "J'habite à Oshawa et je travaille beaucoup. Hier, je suis allé au marché avec ma sœur."];
const AVOID = /reset|erase|delete|sign (in|out)|google|restore|start again from zero/i, ODD = /\bundefined\b|\bNaN\b|\[object|\bnull\b|Infinity/, done = lessons().map(l => l.id).slice(0, n), seen = new Set(), trail = [], kinds = new Set();
const p = await boot({ st: state(n), local: { 'tcf-french-hello': '1' }, hash: '#/today' }); let errs = 0, taps = 0; const W = p.W, D = W.document, end = Date.now() + secs * 1000;
W.URL.createObjectURL = () => 'blob:x'; W.URL.revokeObjectURL = () => { }; D.execCommand = () => true;      // this made-up browser has none of them
while (Date.now() < end) {
  const h = pick(pick(ROUTES)); await p.go(h); trail.push('GO ' + h); kinds.add(h.split('/')[1]);
  for (let i = 0, k = 4 + rnd() * 34; i < k && Date.now() < end; i++) {
    for (const e of p.$$('#view input, #view textarea')) if (!e.disabled && !/file|checkbox|radio|range/.test(e.type) && rnd() < .5) { e.value = pick(TEXTS); e.dispatchEvent(new W.Event('input', { bubbles: true })); if (rnd() < .3) e.dispatchEvent(new W.KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); }
    const all = p.$$('#view button, #view summary, #view label, .fbar button, .fbar a, dialog button, #view a[href^="#"]').filter(e => !e.disabled && !AVOID.test(e.id + ' ' + e.textContent)), B = all.filter(e => e.tagName !== 'A' || rnd() < .15);
    if (!all.length && !seen.has(W.location.hash)) { seen.add(W.location.hash); await p.wait(300); if (!p.$$('#view button, #view a').length) say('NOTHING TO TAP', W.location.hash, trail.slice(-4).join(' > ')); }
    if (!B.length) break;
    const e = pick(B), name = (e.textContent || e.getAttribute('aria-label') || e.id || '').trim().replace(/\s+/g, ' ').slice(0, 26), at = W.location.hash; trail.push(`${at} [${name}]`); taps++;
    e.click(); if (rnd() < .12 && e.isConnected && !e.disabled) { e.click(); trail.push('again'); }      // a second tap on something that is gone cannot happen on a phone
    if (rnd() < .3) await p.wait(rnd() < .2 ? 400 : 8);
    if (W.location.hash !== at) { await p.wait(20); if (rnd() < .5) break; }
    const t = p.text('body'), m = ODD.exec(t), key = m && W.location.hash.replace(/\d+/g, 'N') + m[0];
    if (m && !seen.has(key)) { seen.add(key); say('ODD WORD', m[0], W.location.hash, '…' + t.slice(Math.max(0, m.index - 60), m.index + 40) + '…', trail.slice(-3).join(' > ')); }
    while (p.errs.length > errs) { const x = String(p.errs[errs++]); if (!/^Uncaught \[/.test(x)) say('ERROR', x.replace(/\s+at .*kit\.mjs:\d+:\d+\), /g, ' at '), '|', trail.slice(-6).join(' > ')); }
  }
  const s = p.store() || {}; for (const [id, r] of Object.entries(s.zero || {})) if ((r.right > r.of || r.right < 0) && !seen.has('r' + id)) { seen.add('r' + id); say('RESULT', id, JSON.stringify(r), trail.slice(-12).join(' > ')); }
  if (done.some(x => !s.zero?.[x])) { say('LOST PROGRESS', trail.slice(-6).join(' > ')); break; }
}
console.log(`seed ${first}, ${n} lessons: ${taps} taps on ${kinds.size} kinds of pages:`, found ? 'BAD ' + found : 'PASS'); process.exit(found ? 1 : 0);
