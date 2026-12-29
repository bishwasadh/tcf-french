// node back_steps.mjs   The other steps of the course (sentences to build, grammar, listening, reading, scenes, asking, stories, sound pairs, dictation) and the other kinds of practice (words that look like English, the French of the exam, word sets, verbs, better sentences, typical mistakes, long texts, long recordings, themes, opinions, talking about yourself, writing):
// every screen has a way back to the one before it, and the way on works again after it. back.mjs does the same for the lessons.
import fs from 'node:fs';
import { boot, state, ROOT } from './kit.mjs';
let bad = 0, n = 0; const ok = (c, w, x = '') => { n++; if (!c) { bad++; console.log('BAD', w, x); } };
const J = f => JSON.parse(fs.readFileSync(ROOT + '/data/v2/' + f + '.json', 'utf8')), first = L => L[0].id;
const all = ['#/build/' + first(J('blocks').blocks), '#/lesson/' + first(J('grammar').lessons), '#/ladder/' + first(J('ladder').climbs), '#/firstear/' + first(J('firstear').sets), '#/reads/' + first(J('readsteps').steps),
  '#/scene/' + first(J('scenes').scenes), '#/ask/' + first(J('ask').sets), '#/story/' + (J('stories').chapters || J('stories').stories?.[0]?.chapters || J('stories').items)[0].id, '#/pairs/first', '#/dictation/words',
  '#/almost/kn01', '#/examfr/' + first(J('examfr').lessons), '#/sets/co01/1', '#/verb/' + first(J('verbs').verbs) + '/present/go', '#/join/' + J('join').parts[0].items[0].id, '#/repair/' + J('repair').groups[0].items[0].id, '#/long/' + first(J('long').items || J('long').texts), '#/recordings/lh01', '#/theme/travel', '#/opinion/op03', '#/about/' + first(J('about').topics), '#/write/' + first(J('write').guides), ...['change/A1', 'change/B1', 'mix', 'gender', 'verbs', 'numbers', 'sounds', 'linking'].map(k => '#/drill/' + k)];
for (const hash of all) {
  const p = await boot({ st: state(46), local: { 'tcf-french-hello': '1' } }), { $, $$ } = p; await p.go(hash);
  const sign = () => [$('.zbar i')?.style.width, ...['h2', '.zq', '.zword', '.askline', '.ladq', '.pairrow'].map(s => $(s)?.textContent.trim())].join('|');
  // A round of sound pairs is dealt anew when you go back to the pairs before it, so there only the number of the question is compared.
  const same = (a, b) => a === b || (/pairs/.test(hash) && !!a.split('|')[0] && a.split('|')[0] === b?.split('|')[0]);
  const way = () => $('#skq') || $('#nx') || $('#yes') || $('#show') || [...$$('[data-p]')].sort((a, b) => a.dataset.p - b.dataset.p)[0], on = async () => { way().click(); await p.wait(4); }, past = [], tried = new Set(); let backs = 0;
  for (let k = 0; k < 60 && !$('.fin') && !$('#save') && way(); k++) {
    const now = sign();
    if (k) ok($$('#pv').length === 1 || $('#bk'), `${hash} screen ${k + 1}: one way back`, now);
    if (!tried.has(now) && ($('#pv') || $('#bk')) && k) { tried.add(now); ($('#pv') || $('#bk')).click(); await p.wait(4); ok(same(sign(), past.at(past.at(-1) === now ? -2 : -1)), `${hash} screen ${k + 1}: back is the one before`, [sign(), past.at(-1)]); backs++; for (let j = 0; j < 4 && !same(sign(), now) && way(); j++) await on(); ok(same(sign(), now), `${hash} screen ${k + 1}: and on again`, [sign(), now]); }
    if (past.at(-1) !== now) past.push(now); await on();      // some screens open in two or three taps
  }
  ok(($('.fin') || $('#save')) && backs, `${hash}: to the end`, [past.length, backs, sign()]); ok(!p.errs.length, hash + ': no errors', p.errs[0]); console.log(hash, past.length, 'screens'); p.close();
}
console.log(`${n} checks: ${bad ? bad + ' BAD' : 'PASS'}`); process.exit(bad ? 1 : 0);
