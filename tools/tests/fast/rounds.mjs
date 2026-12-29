// Quick rounds (js/drills.js) from the first question to the end, the word pages, the steps of shadowing, the settings, and the pictures of words (js/art.js).
import { boot, state, ROOT } from './kit.mjs';
import fs from 'node:fs';
let bad = 0;
const ok = (x, what, more = '') => { if (!x) bad++; console.log(x ? 'ok ' : 'BAD', what, x ? '' : more); };
const flat = s => String(s ?? '').replace(/\s+/g, ' ').trim();
const J = f => JSON.parse(fs.readFileSync(ROOT + '/' + f));
let p = await boot({ st: state(46) });
const { $, $$ } = p;

// 1. All five rounds: every question can be answered, says right or wrong, and the last page counts right
for (const kind of ['mix', 'gender', 'verbs', 'verbs/present', 'numbers', 'sounds', 'linking']) {
  await p.go('#/drill/' + kind); let right = 0, n = 0; const b = [];
  for (; n < 12 && $('.zbar'); n++) {
    if (!flat($('h2.zq')?.textContent)) b.push('no task'); if (!$('.host :is(svg,img.art),.wpic :is(svg,img.art),.vmsg')) b.push('no picture'); if (!$('#hear') && kind !== 'mix') b.push('no sound');
    if ($('#ans')) { $('#ans').value = n ? 'zzz' : ''; p.click('#check'); if (!n) { if ($('#next')) b.push('an empty answer counted'); $('#ans').value = 'zzz'; p.click('#check'); } }
    else p.click('[data-ch]');
    if ($('.goodnote.dans')) right++; else if (!$('.note.dans')) b.push('no answer shown');
    if ($('#ans') ? !$('#ans').disabled : $$('.choice.right').length !== 1) b.push('the right one is not shown');
    if ((kind === 'linking' || kind === 'mix') && /Fill/.test($('h2.zq').textContent) && ($('.says').textContent.includes('__') || flat($('.says .filled').textContent) !== flat($('.choice.right span').textContent))) b.push('the gap is not filled');
    p.click('#next'); await p.wait(2);
  }
  ok(!b.length && n === 10 && $('.fin .finring') && $('#again'), kind + ', ten questions', [...new Set(b)].join(', ') + ' n=' + n);
  ok(right === 10 ? /All right/.test(p.text()) : p.text().includes(`${right} of 10 right`), kind + ', the last page counts right', right);
  p.click('#again'); ok($('.zbar') && $('h2.zq'), kind + ', another round starts');
}
ok(p.store().drills.gender.n === 10, 'answers are saved');
{ // Mixed grammar: also for somebody who has done no lesson yet; what went wrong comes back first, with the way to its lesson
  const q = await boot({ st: state(46) }), said = () => flat(q.$('.says')?.textContent); await q.go('#/drill/mix'); const miss = [];
  for (let n = 0; n < 10; n++) { const s = said(); q.click('[data-ch]'); if (q.$('.note.dans')) miss.push(s); if (!q.$('.dans a[href^="#/lesson/g"]')) miss.push('no lesson'); q.click('#next'); }
  q.click('#again'); const again = []; for (let n = 0; n < 10; n++) { again.push(said()); q.click('[data-ch]'); q.click('#next'); } ok(miss.length && miss.every(s => again.includes(s)), 'mixed grammar: what was wrong comes back in the next round', [miss, again]); q.close();
}

// 2. A word page: picture, meaning, sentences, its lessons with their pictures
await p.go('#/word/pain'); await p.until('.wordcard', 6000, 'the word page');
ok($('.wordcard .wpic :is(svg,img.art)') && $('.zword').textContent === 'pain' && $$('a[href^="#/zero/"] .thumb :is(svg,img.art)').length >= 1, 'word page: picture and lessons');
await p.go('#/word/cependant'); await p.until('.wordcard', 6000, 'a word without a picture'); ok(!$('.wpic') && $('.zword').textContent === 'cependant', 'a word without a picture works too');

// 3. Shadowing: a step stays ticked, the timer runs and stops
await p.go('#/shadow'); ok($('.unitcover :is(svg,img.art)') && $$('.check input').length === 5 && $('a[target=_blank]'), 'shadowing: picture, five steps, the link');
const c = $('.check input'); c.checked = true; c.dispatchEvent(new p.W.Event('change')); p.click('#tm'); ok(/Pause/.test($('#tm').textContent), 'the timer runs'); p.click('#tm');
await p.go('#/today'); await p.go('#/shadow'); ok($('.check input').checked, 'the step is still ticked');

// 4. Settings: every choice is there and is kept
await p.go('#/settings');
for (const [id, v, key] of [['theme', 'dark', 'theme'], ['npd', '15', 'newPerDay'], ['pron', 'ne', 'pron'], ['dings', 'off', 'dings'], ['enh', 'some', 'enHelp'], ['acc', 'fr', 'accent'], ['pathSel', 'some', 'path']]) {
  const s = $('#' + id); if (!s) { ok(0, 'setting ' + id); continue; } s.value = v; ok(s.value === v, id + ' has this choice', v); s.dispatchEvent(new p.W.Event('change')); await p.wait(5);
  const S = p.store(), got = key === 'path' ? S.path : S.settings[key]; ok(String(got) === (id === 'dings' ? 'false' : v), id + ' is kept', got);
}
ok($('#bk') && $('#rs') && $('#upd') && $('#testv') && $('a[href="#/credits"]') && $('a[href="#/real"]') && $('#view [data-pace],#view .speed'), 'backup, update, voices, credits and the speed slider are there');

// 5. One minute a day: somebody asks, and there are sentences to use
await p.go('#/challenge'); ok($('.host .zword') && $$('[data-say]').length === 3, 'one minute a day'); await p.go('#/tricky'); ok($('.wpic :is(svg,img.art)') && $('#go'), 'tricky letters starts with a picture');
ok(!p.errs.length, 'no errors', p.errs.slice(0, 2));

// 6. Pictures of words: the thing exists, a small word in front changes nothing, le livre is not la livre
const A = await import(ROOT + '/js/art.js'); const src = fs.readFileSync(ROOT + '/js/art.js', 'utf8'), names = [...src.matchAll(/^([a-z]+\d?) (teal|sun|red|leaf|pink|navy|blue|sand)\|/gm)].map(m => m[1]);
const PH = J('data/v2/photos.json').of, FA = J('data/v2/live.json').faces, none = names.filter(n => n !== 'bubble' && A.object(n) === A.object('bubble') && !PH[n] && !FA[n]);      // a drawing, a photo or a picture made with Blender: one of them must exist
ok(names.length > 60 && !none.length, 'every noun has a real thing', none);
const w = (fr, g, en = '') => A.wordArt({ fr, g, en })?.[0];
ok(w('la voiture') === 'car' && w('voiture', 'f') === 'car' && w('une valise') === 'suitcase', 'la voiture, voiture, une valise'); ok(w('livre', 'm') === 'book' && !w('livre', 'f'), 'le livre, la livre'); ok(!w('pêche', 'f', 'peach') && w('la pêche', '', 'fishing'), 'a peach is not fishing'); ok(!w('voiture') && !w('le') && !w('à la'), 'other words stay without a picture');
const G = J('data/v2/gender.json').nouns, k = G.filter(n => A.wordArt({ fr: n.noun, en: n.en, g: n.g })).length; ok(k > 180, `${k} of ${G.length} nouns have a picture`);
p.close(); console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
