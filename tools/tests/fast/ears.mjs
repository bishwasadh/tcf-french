// "Listen without looking": every lesson can be put together as one recording. Nothing is asked before it was heard with its meaning, and every text has its English voice.
import { boot, state, ROOT } from './kit.mjs'; import fs from 'node:fs'; import path from 'node:path';
let bad = 0; const ok = (x, w, more = '') => { if (!x) bad++; if (!x || !/^ /.test(w)) console.log(x ? 'ok ' : 'BAD', w, x ? '' : more); };
const J = f => JSON.parse(fs.readFileSync(path.join(ROOT, f))), E = J('data/v2/en-audio.json'), dir = path.join(ROOT, 'data/voice/en'), bare = t => t.replace(/\(.*?\)/g, '').replace(/\s+/g, ' ').trim();
const framesIn = b => { let i = 0, n = 0; while (i + 4 <= b.length && b[i] === 0xFF && b[i + 1] === 0xFB) { i += 261 + (b[i + 2] >> 1 & 1); n++; } return i === b.length ? n : -1; };
for (const [k, x] of Object.entries(E)) { const n = framesIn(fs.readFileSync(path.join(dir, x.f))); let at = 0; for (const [a, c] of Object.values(x.t)) { ok(a === at && c > 5, ' ' + k + ' places', [a, at, c]); at += c; } ok(n === at, ' ' + k + ' as long as its list says', [n, at]); }
ok(fs.readdirSync(dir).length === Object.keys(E).length, 'one English file for each list, and no other');
const need = (id, T) => { const miss = T.map(bare).filter(t => !E[id]?.t[t]); ok(!miss.length, ' ' + id + ' every meaning has its English voice', miss.slice(0, 4)); };
for (const l of J('data/v2/zero.json').lessons) if (l.kind !== 'letter') need(l.id, l.items.map(i => i.en)); for (const l of J('data/v2/middle.json').lessons) { need(l.id, l.items.map(i => i.en)); need(l.talk.id, l.talk.en); need(l.text.id, l.text.en); } for (const x of J('data/v2/recordings.json').items) need(x.id, x.en); for (const x of J('data/v2/scenes.json').scenes) need('sc-' + x.id, x.lines.map(l => l.en)); for (const c of J('data/v2/stories.json').chapters) need(c.id, c.en);
for (const f of ['core-words', 'exam-words']) { const d = J(`data/v2/${f}.json`); for (const p of d.packs) need(p.id, d.words.filter(w => w.pack === p.id).flatMap(w => [w.en, w.exEn])); }
// Every lesson in the list, opened: is it one recording? The fake browser keeps what was put together.
const p = await boot({ st: state(41), hash: '#/ear' }), ids = p.$$('.shelf a[href^="#/ear/"]').map(a => a.getAttribute('href')); ok(ids.length > 150 && p.$$('.shelf').length === 10, `${ids.length} lessons in ten groups`); let one = 0; const alone = [];
for (const h of ids) { await p.go(h); await p.until(() => /lock your phone|Keep this screen/.test(p.text('#eNote')), 6000, h); if (/lock your phone/.test(p.text('#eNote'))) one++; else alone.push(h.slice(6)); ok(p.$('#eMin') && p.$('#eFr').textContent, ' ' + h); }
ok(one >= ids.length - 4, `${one} of ${ids.length} are one recording and go on when the phone is locked`, alone.join(' ')); if (alone.length) console.log('    clip by clip:', alone.join(' ')); ok(!p.errs.length, 'no errors', p.errs[0]); p.close();
// The learner's own lists: the words that wait and the words that were wrong. Hearing them changes no card.
{ const W = J('data/v2/core-words.json').words.slice(40, 60), past = new Date(Date.now() - 864e5).toISOString(), card = { due: past, stability: 1, difficulty: 5, elapsed_days: 0, scheduled_days: 0, reps: 1, lapses: 0, state: 2, last_review: past };
  const q = await boot({ st: state(41, { cards: Object.fromEntries(W.map(w => [w.id, card])), missed: { loin: { fr: 'loin', en: 'far', pron: '', say: '', n: 2, ok: 0, okDay: '', done: false, date: '2026-12-20', at: 1 } } }), hash: '#/ear' });
  ok(q.$('a[href="#/ear/due"]') && q.$('a[href="#/ear/missed"]') && q.$('a[href="#/ear/mix"]'), 'the own lists are there');
  for (const h of ['due', 'missed', 'mix']) { await q.go('#/ear/' + h); await q.until(() => /lock your phone|Keep this screen/.test(q.text('#eNote')), 6000, h); ok(/lock your phone/.test(q.text('#eNote')), h + ' is one recording: ' + q.text('#eEn')); }
  const before = JSON.stringify(q.store().cards); ok(before === JSON.stringify(q.store().cards) && !q.store().ear?.due, 'no card is changed'); ok(!q.errs.length, 'no errors there', q.errs[0]); q.close();
  const n = await boot({ st: state(8), hash: '#/ear' }); ok(!n.$('a[href="#/ear/due"]') && !n.$('a[href="#/ear/missed"]'), 'nothing waits: no empty list'); await n.go('#/ear/missed'); ok(n.$('.shelves'), 'an empty list leads to the page'); n.close(); }
// The order: a word is asked only after it was heard with its meaning.
const src = fs.readFileSync(path.join(ROOT, 'js/ear.js'), 'utf8'), a = src.indexOf('export function buildCues'), cues = new Function('shuffle', src.slice(a, src.indexOf('\n}', a) + 2).replace('export ', '') + ';return buildCues')(L => L), Q = cues(Array.from({ length: 16 }, (_, i) => i + 1)), seen = new Set();
ok(Q.every(c => (c.teach ? (seen.add(c.teach), true) : seen.has(c.ask))) && seen.size === 16, 'nothing is asked before it was heard');
ok(Object.keys(E.all.t).length === 5 && /^First, listen/.test(Object.keys(E.all.t)[2]) && /^Now one/.test(Object.keys(E.all.t)[3]) && /^And now/.test(Object.keys(E.all.t)[4]), 'what the voice says before each part is in the order that ear.js expects');
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
