// Nothing in the app may be closed or hidden (owner, 2026-12-25: "do not keep any lesson hidden or locked").
// Opens every lesson, scene, step, text, talk and test with no progress at all, and looks for locks and grey lines on every list.
import { boot, state, ROOT } from './kit.mjs';
import fs from 'node:fs';
const J = f => JSON.parse(fs.readFileSync(`${ROOT}/data/v2/${f}.json`)); let n = 0, bad = 0; const ok = (x, what) => { n++; if (!x) { bad++; console.log('FAIL', what); } };
const A = {                                              // what there is: list page and the address of each thing in it
  '#/zero': J('zero').lessons.map(x => '#/zero/' + x.id), '#/build': J('blocks').blocks.map(x => '#/build/' + x.id), '#/scene': J('scenes').scenes.map(x => '#/scene/' + x.id),
  '#/ladder': J('ladder').climbs.map(x => '#/ladder/' + x.id), '#/examfr': J('examfr').lessons.map(x => '#/examfr/' + x.id), '#/almost': J('almost').lessons.map(x => '#/almost/' + x.id), '#/writeback': Object.keys(J('writing-simple').texts).map(x => '#/writeback/' + x), '#/join': [...J('join').parts.flatMap(p => p.items.map(x => '#/join/' + x.id)), '#/join/mix'], '#/repair': [...J('repair').groups.flatMap(g => g.items.map(x => '#/repair/' + x.id)), '#/repair/mix'], '#/firstear': [...J('firstear').sets.map(x => '#/firstear/' + x.id), '#/firstear/exam'], '#/reads': J('readsteps').steps.map(x => '#/reads/' + x.id), '#/ask': J('ask').sets.map(x => '#/ask/' + x.id), '#/firsttext': J('first-texts').texts.map(x => '#/firsttext/' + x.id),
  '#/verbs': J('verbs').verbs.map(x => '#/verb/' + x.id), '#/grammar': J('grammar').lessons.map(x => '#/lesson/' + x.id), '#/middle': J('middle').lessons.map(x => '#/middle/' + x.id), '#/story': J('stories').chapters.map(x => '#/story/' + x.id),
  '#/talk': J('talks').talks.map(x => '#/talk/' + x.id), '#/theme': J('themes').themes.map(x => '#/theme/' + x.id), '#/ear': J('zero').lessons.filter(l => l.kind !== 'letter').map(x => '#/ear/' + x.id),
  '#/long': J('long').texts.map(x => '#/long/' + x.id), '#/sets': J('core-words').packs.map(x => '#/sets/' + x.id), '#/write': J('write').guides.map(x => '#/write/' + x.id), '#/about': J('about').topics.map(x => '#/about/' + x.id), '#/recordings': J('recordings').items.map(x => '#/recordings/' + x.id), '#/opinion': J('opinion').topics.map(x => '#/opinion/' + x.id), '#/pairs': ['first', 'e', 'u', 'eu', 'anon', 'anin', 'onin', 'end', 'rl'].map(x => '#/pairs/' + x),
};
const LIB = 'zero middle story dictionary charts tricky sets words missed wordlist grammar verbs drills answer ladder reads pairs scene ear listening recordings reading long real dictation build firsttext writing repair join writeback mytexts mistakes repeat about ask opinion challenge theme talk questions speaking record quicktest placement mock timed exam'.split(' ').map(x => '#/' + x);
const LOCK = /opens? (later|after)|these open|this opens|for later:|unlock|locked/i;
const shut = p => { const m = LOCK.exec(p.text()); return m ? m[0] : p.$('#view .zrow.off, #view [aria-disabled=true]') ? 'a grey line' : ''; };
for (const [name, st] of [['new', null], ['five lessons', state(5)], ['course done', state(46)]]) {
  const p = await boot({ st, local: { 'tcf-french-hello': '1' } });
  await p.go('#/gone/1'); ok(p.W.location.hash === '#/today' && p.$('#tabs .on')?.dataset.tab === 'today', name + ': an unknown address goes home'); await p.go('#/word/100%'); ok(!/could not open/.test(p.text()), name + ': a lone % in an address');
  await p.go('#/practice');
  for (const h of LIB) ok(p.$(`#view a[href="${h}"]`), `${name}: Library has ${h}`);
  ok(!shut(p), name + ': Library shows something closed');
  for (const h of ['#/today', '#/settings', '#/progress', '#/road', ...LIB]) { await p.go(h); ok(!shut(p), `${name}: ${h} shows something closed: ${shut(p)}`); }
  for (const h in A) { await p.go(h); for (const a of A[h]) ok(p.$(`#view a[href="${a}"]`), `${name}: ${h} has no link to ${a}`); }
  // The way there is open too: each address shows its own page, not the list.
  if (name === 'new') for (const h in A) {
    await p.go(h); const page = () => p.text('#title') + p.text().slice(0, 60), list = page();
    for (const a of A[h]) { await p.go(a); ok(p.W.location.hash === a && page() !== list && !shut(p), 'does not open: ' + a); }
  }
  for (const lv of ['A1', 'A2', 'B1', 'B2']) for (const k of ['listening', 'reading']) { await p.go(`#/${k}/${lv}`); ok(p.$('#view .chip')?.textContent === lv, `${name}: ${k} ${lv}`); }
  await p.go('#/wordlist'); const packs = p.$$('#view a[href^="#/wordlist/"]').map(a => a.getAttribute('href').replace('wordlist', 'words'));
  ok(packs.length > 40, name + ': every word pack is listed'); for (const h of [packs[0], packs[5], packs.at(-1)]) { await p.go(h.replace('words', 'wordlist')); ok(p.$(`#view a[href="${h}"]`) && p.$$('.book [data-word]').length > 8, `${name}: ${h} opens as pictures and can be learned`); } await p.go(packs.at(-1)); ok(p.$('.flash'), name + ': cards of the last pack open');
  for (const w of ['Weather', 'apartment']) {
    await p.go('#/search'); p.$('#sq').value = w; p.$('#sq').dispatchEvent(new p.W.Event('input', { bubbles: true })); await p.until('#view a.zrow', 4000).catch(() => { });      // a busy computer needs longer than a fixed wait
    ok(!shut(p) && p.$('#view a.zrow'), `${name}: search for ${w}`);
  }
  ok(!p.errs.length, name + ': errors ' + p.errs[0]); p.close();
}
console.log(n, 'checks:', bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
