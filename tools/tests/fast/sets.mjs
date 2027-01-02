// Words in sets of eight: every question has one right answer and three clear others, the words become cards, wrong ones come back, old lists still work, the numbers are true.
import { boot, state, ROOT } from './kit.mjs';
import fs from 'node:fs';
let bad = 0, pieces = 0;
const ok = (x, what) => { if (!x) bad++; console.log(x ? 'ok ' : 'BAD', what); };
const flat = s => String(s ?? '').replace(/\s+/g, ' ').trim();
const K = JSON.parse(fs.readFileSync(ROOT + '/data/v2/core-words.json')), local = { 'tcf-french-hello': '1' };
const st = () => state(46, { settings: { teacher: 'device', theme: 'auto', rate: .9 } });
const p = await boot({ st: st(), local }); const { $, $$ } = p, click = s => p.click(s);
const first = s => s.split(/[;(—]/)[0].trim(), HOLE = '\u00a0';

async function play(id, n, L, miss = 0) {
  const b = []; await p.go(`#/sets/${id}/${n}`); let asked = 0, extra = 0, missed = 0;
  for (let step = 0; step < 60; step++) {
    if ($('#play') && $('#nx')) {
      const m = $$('.mword'); if (m.length !== Math.ceil(L.length / 2) || !$('[data-pace]') || m.some(x => !x.querySelector('.mean').textContent.trim() || !x.querySelector('.pron').textContent.trim())) b.push('meet page');
      click('#nx'); continue;
    }
    const ch = $$('[data-i]'); if (!ch.length) break;
    const again = /Once more/.test(p.text()), gap = !!$('.gapq'); let w;
    if (gap) { const sen = $('.gapq').textContent; w = L.find(x => x.ex.replace(x.gap, HOLE) === sen); if (!w || !p.text().includes(flat(w.exEn))) { b.push('gap ' + sen); break; } }
    else w = L.find(x => x.fr === flat(($('.zq') || $('.guess h2 [lang]')).textContent)), pieces += !!$('.guess .bits');
    if (!w) { b.push('unknown question'); break; }
    const want = gap ? w.gap[0].toLowerCase() + w.gap.slice(1) : first(w.en), T = ch.map(c => flat(c.textContent)), i = T.indexOf(want);
    if (T.length !== 4 || new Set(T).size !== 4 || i < 0) b.push(`choices for ${w.fr}: ${T.join(' / ')}`);
    const wrong = !again && missed < miss; if (wrong) missed++; if (again) extra++; else asked++;
    ch[wrong ? (i + 1) % T.length : i].click();
    if (!$('.fbar.' + (wrong ? 'badf' : 'good')) || (gap && !flat($('.gapq').textContent).includes(flat(w.ex)))) b.push('bar after ' + w.fr);
    click('#next');
  }
  if (asked !== L.length * 2) b.push(`${asked} questions`); if (miss && !extra) b.push('nothing came back'); if (!miss && extra) b.push('came back for nothing'); return b;
}
const pick = K.packs.map((x, i) => [x, i % 4 + 1]);
for (const [x, n] of pick) {
  const L = K.words.filter(w => w.pack === x.id).slice(n * 8 - 8, n * 8), b = await play(x.id, n, L, x.id === 'co02' ? 2 : 0), S = p.store();
  if (L.some(w => !S.cards[w.id])) b.push('no cards'); if (!S.zero[`set-${x.id}-${n}`]) b.push('not saved'); ok(!b.length, `${x.name}, set ${n} ${b.slice(0, 3).join('; ')}`);
}
const S = p.store(), days = w => (new Date(S.cards[w.id].due) - new Date()) / 864e5, D = K.words.filter(w => w.pack === 'co02').slice(8, 16).map(days);
ok(D.filter(d => d < .1).length === 2 && D.filter(d => d > 1.5 && d < 3).length === 6, 'a missed word waits at once, the others come back in two days: ' + D.map(d => d.toFixed(1)));
ok(Object.values(S.missed).filter(m => !m.done).length === 2, 'missed words are in the words you miss'); ok(Object.values(S.newIntro)[0] === pick.length * 8, 'they count as the new words of today');
await p.go('#/sets'); ok($$('.zrow').length === K.packs.length + 12 && /Start: /.test(p.text()), 'the list: ' + $$('.zrow').length + ' lists');
const c1 = +/(\d+) of 100/.exec(p.text())[1]; ok(c1 > 0 && c1 < 95, `words you know in the exams: ${c1} of 100`);
await p.go('#/sets/exam1/1'); ok($$('.mword').length === 4, 'the exam words of before can be learned in sets too');
await p.go('#/sets/verbs/1'); ok($$('.mword').length === 4 && $('.crow b').textContent === 'être', 'and the key verbs');
await p.go('#/words/co05'); ok(p.$('#got') && /New word/.test(p.text()), 'a list as cards, a new word is shown first');
await p.go('#/wordlist'); const books = $$('a[href^="#/wordlist/"]').map(a => a.getAttribute('href')); let shown = 0, listed = 0;
for (const h of books) { await p.go(h); shown += $$('.book [data-word]').length; await p.go(h + '/list'); listed += $$('.wlist li').length; } ok(shown > 2000 && listed === shown, `All words shows ${shown} as pictures and ${listed} as a list`);
await p.go('#/wordlist/housing'); const tile = $('.book [data-word]'); tile.click(); ok(tile.classList.contains('open') && tile.querySelector('.m').textContent.length > 3, 'a tap shows the meaning'); $$('.book [data-word]')[3].click(); ok($$('.book .open').length === 1, 'one at a time');
ok(pieces > 5, pieces + ' questions show the pieces of the word'); ok(!p.errs.length, 'no errors ' + (p.errs[0] || '')); p.close();
const q = await boot({ st: null, local }); await q.go('#/sets'); ok(/0 of 100/.test(q.text()) && q.$('.startbtn'), 'open on the first day too'); q.close();
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
