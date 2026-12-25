// Listening and reading questions: the pictures around them never change a word, the recording can be stopped and started, an answer stays where it is.
import { boot, ROOT } from './kit.mjs';
import fs from 'node:fs';
let bad = 0;
const ok = (x, what, more = '') => { if (!x) bad++; console.log(x ? 'ok ' : 'BAD', what, x ? '' : more); };
const flat = s => String(s ?? '').replace(/\s+/g, ' ').trim();
const J = f => JSON.parse(fs.readFileSync(ROOT + '/' + f));
const all = k => (k === "reading" ? [1, 2, 3, 4, 5, 6, 7, 8, 9] : [1, 2, 3, 4, 5, 6, 7, 8]).flatMap(i => J(`data/${k}-${i}.json`).items);

// 1. Every reading text, with and without the marked proof, says exactly the same as in the data
const { paperHtml } = await import(ROOT + '/js/papers.js');
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const R = all('reading');
const wrong = [];
let marks = 0, plainOnes = 0;
const { JSDOM } = await import('node:module').then(m => m.createRequire((process.env.KIT || ROOT + '/../testkit') + '/x.js')('jsdom'));
const doc = new JSDOM('').window.document;
for (const x of R) for (const ev of [false, true]) {
  const t = ev && x.ev ? esc(x.text).replace(esc(x.ev), `<mark class="ev">${esc(x.ev)}</mark>`) : esc(x.text);
  const d = doc.createElement('div'); d.innerHTML = paperHtml(x, t);
  if (flat(d.querySelector('.text').textContent) !== flat(x.text)) wrong.push(x.id);
  if (t.includes('<mark')) { marks++; if (flat(d.querySelector('.text mark')?.textContent) !== flat(x.ev)) wrong.push(x.id + ' proof'); }
  if (!d.querySelector('.paper')) plainOnes++;
}
ok(!wrong.length, `${R.length} reading texts keep every word`, wrong.slice(0, 5));
ok(marks > 150, 'the proof is still marked', marks);
ok(!plainOnes, 'each kind of text has its own look', plainOnes);

// Two people in a recording are a woman and a man, each with a letter; one voice that only informs is a radio
Object.assign(globalThis, { document: doc, window: doc.defaultView, matchMedia: () => ({ matches: true, addEventListener() { } }), addEventListener() { }, localStorage: { getItem: () => null, setItem() { } }, location: { hash: '' } });
const { airHtml } = await import(ROOT + '/js/onair.js'), W = /^p[2458]$/;
const { object } = await import(ROOT + '/js/art.js');
const faces = Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map(n => ['p' + n, object('p' + n)]));
const L = all('listening'), odd = [];
for (const x of L) {
  const d = doc.createElement('div'); d.innerHTML = airHtml(x); const s = [...d.querySelectorAll('.spk')], names = [...new Set(x.lines.map(l => l[0]))];
  const probe = doc.createElement('div'), who = s.map(e => Object.keys(faces).find(k => { probe.innerHTML = `<svg>${faces[k]}</svg>`; return e.innerHTML.includes(probe.firstChild.innerHTML); }));
  if (s.length !== names.length || (names[0] === 'N' ? who[0] : who.some(w => !w) || (who.length === 2 && W.test(who[0]) === W.test(who[1])) || s.some((e, k) => e.querySelector('b')?.textContent !== names[k]))) odd.push(x.id + ' ' + who);
}
ok(!odd.length, `${L.length} recordings show the right people`, odd.slice(0, 6));

// 2. Listening: play, stop, play again, answer
const local = { 'tcf-french-hello': '1' };
const st = () => ({ v: 1, path: 'some' });
let p = await boot({ st: st(), local, ms: 30 });
await p.go('#/listening');
const id = p.$('.air').dataset.air, it = all('listening').find(x => x.id === id);
const label = () => p.$('#play').getAttribute('aria-label');
ok(p.$$('.air .spk').length === new Set(it.lines.map(l => l[0])).size, 'the people of the recording are there');
ok(p.$$('.bars i').length === it.lines.length, 'one bar for each sentence');
p.click('#play');
ok(label() === 'Stop' && p.$('.air.playing'), 'it plays');
await p.wait(15);
ok(p.$('.spk.on')?.dataset.sp === it.lines[0][0] && p.$('.bars i').className === 'run', 'the first person speaks');
p.click('#play');
ok(label() === 'Play' && !p.$('.playing') && !p.$('.spk.on'), 'and stops');
await p.wait(120);
ok(!p.$('.playing'), 'and stays quiet');
p.click('#play');
await p.until(() => p.$$('.bars .full').length === it.lines.length && !p.$('.playing'), 6000, 'the end');
ok(label() === 'Play', 'at the end it can play again');
p.click('#nextL'); await p.wait(5); p.click('#prev'); await p.wait(10);
ok(p.$('.air.playing'), 'pressing another button while it plays does not end it');
const list = p.$('.choices');
p.$$('[data-ch]')[0].click();
ok(p.$('.choices') === list && p.$('[data-ch].sel') && !p.$('#check').disabled, 'a chosen answer does not draw the page again');
p.$$('[data-ch]')[1].click();
ok(p.$$('.sel').length === 1, 'and can be changed');
p.click('#check');
ok(p.$$('.choice.right').length === 1 && p.$('.fbar'), 'checked');
ok(!p.$('.transcript.blur'), 'the words are open');
ok(p.store().done[id], 'and saved');
p.click('#next');
ok(p.$('.air') && p.$('.air').dataset.air !== id, 'the next one');
ok(!p.errs.length, 'no errors', p.errs[0]);
p.close();

// 3. Once only: no buttons to go back, the question comes after the recording
p = await boot({ st: { ...st(), settings: { hear: 'once' } }, local, ms: 5 });
await p.go('#/listening');
ok(!p.$('#prev') && !p.$('[data-pace]'), 'once only: just one button');
p.click('#play');
ok(p.$('#play').disabled, 'it cannot be pressed twice');
await p.until(() => !p.$('[data-ch]').closest('[hidden]'), 9000, 'the question');
ok(/Played once/.test(p.text()), 'it says that it was played');
p.close();

// 4. Reading: the page around the question
p = await boot({ st: st(), local });
await p.go('#/reading/B1');
ok(p.$('.paper .text.tapfr[lang=fr]'), 'the text can be tapped');
p.$$('[data-ch]')[2].click(); p.click('#check');
ok(p.$('.paper mark.ev'), 'the proof is marked after the answer');
ok(p.$('#enT'), 'English is one tap away');
ok(!p.errs.length, 'no errors', p.errs[0]);
p.close();
console.log(bad ? `${bad} PROBLEMS` : 'PASS');
process.exit(bad ? 1 : 0);
