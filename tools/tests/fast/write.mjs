// Write it step by step: all 12 texts from the task to the saved text, an empty part, a draft that waits, the example, the plan, the pages that lead there.
import { boot, state, day, ROOT } from './kit.mjs';
import fs from 'node:fs';
let bad = 0;
const ok = (x, what) => { if (!x) bad++; console.log(x ? 'ok ' : 'BAD', what); };
const flat = s => String(s ?? '').replace(/\s+/g, ' ').trim();
const G = JSON.parse(fs.readFileSync(ROOT + '/data/v2/write.json')).guides, local = { 'tcf-french-hello': '1' };
const st = () => state(46, { settings: { teacher: 'device', theme: 'auto', rate: .9 } });
const p = await boot({ st: st(), local }); const { $, $$ } = p, click = s => p.click(s);
const put = (el, v) => { el.value = v; el.dispatchEvent(new p.W.Event('input')); };
const whole = g => flat(g.parts.map(x => x.fr).join('\n'));

async function write(g, miss) {
  const b = []; await p.go('#/write/' + g.id); const t = flat(p.text());
  if (!t.includes(flat(g.fr)) || !t.includes(flat(g.en)) || g.docs.some(d => !t.includes(flat(d[0]))) || $$('.need li').length !== g.need.length) b.push('the task is not all there');
  click('#nx'); if ($$('[data-r]').length !== 6 || !$('[data-pace]')) b.push('phrases or slider'); click('#nx');
  for (let k = 0; k < 5; k++) {
    const q = flat($('.zq').textContent), w = g.words.find(x => flat(x[0]) === q), own = g.q.find(x => flat(x.q) === q), ch = $$('[data-i]');
    if (ch.length !== 3 || !(w || own)) { b.push('question ' + q); break; }
    const right = ch.findIndex(c => flat(c.textContent) === flat(w ? w[1] : own.ch[own.a])), wrong = miss && !k;
    ch[wrong ? (right + 1) % 3 : right].click();
    if (!$('.fbar.' + (wrong ? 'badf' : 'good')) || $$('.choice.right').length !== 1 || (own && !flat($('.fbar').textContent).includes(flat(own.why)))) b.push('after question ' + (k + 1));
    click('#next');
  }
  for (let k = 0; k < g.parts.length - 1; k++) {
    const c = $$('[data-p]').find(x => flat(x.textContent) === g.parts[k].l); if (!c) { b.push('plan ' + k); break; }
    if (!k) { const no = $$('[data-p]').find(x => x !== c); no.click(); if (!no.disabled || $('.plan')) b.push('a wrong tap counts'); }
    c.click();
  }
  if ($$('.plan li').length !== g.parts.length) b.push('the plan is not complete'); click('#nx');
  for (const [k, x] of g.parts.entries()) {
    if (flat($('.lead h2').textContent) !== x.l || $$('[data-s]').length !== x.start.length || !flat($('#ex').textContent).includes(flat(x.fr))) b.push('part ' + (k + 1));
    if (g.docs.length && k < 3 && !flat(p.text()).includes(flat(g.docs[1][0]))) b.push('documents are gone');
    $$('[data-s]')[0].click(); const s = $('#txt').value; if (!s.trim() || s.includes('…')) b.push('start: ' + s);
    put($('#txt'), x.fr); click('#nx');
  }
  if (flat($('#txt').value) !== whole(g)) b.push('the whole text is not whole');
  if (!/good length/.test($('#cnt').textContent)) b.push($('#cnt').textContent);
  if (!$('#chk [data-check]')) b.push('no check'); return b;
}
for (const g of G) {
  const miss = g === G[1], b = await write(g, miss); click('#save'); const S = p.store(), w = S.writings.at(-1), z = S.zero[g.id] || {};
  if (w?.prompt !== g.id || w.task !== g.task || w.words !== g.n || z.words !== g.n || z.right !== (miss ? 4 : 5) || z.of !== 5) b.push('not saved well ' + JSON.stringify(z));
  if (p.W.localStorage.getItem('draft-' + g.id)) b.push('the draft is still there'); if (!/The right length/.test(p.text())) b.push('no word about the length');
  ok(!b.length, `${g.id} ${g.task} ${g.title_en} ${b.slice(0, 3).join('; ')}`);
}
await p.go('#/write'); ok(/12 of 12 written/.test(p.text()) && $$('.zrow[href^="#/write/"]').length === 12 && !$('.startbtn'), 'list when all are written');
ok(!p.errs.length, 'no errors ' + (p.errs[0] || '')); p.close();

const q = await boot({ st: st(), local }), L = G.filter(g => g.task === 't2'); await q.go('#/writing/t2');
ok(L.every(g => q.$(`a[href="#/write/${g.id}"]`)), 'the page of a task leads to its four texts');
await q.go('#/write/' + L[0].id); q.click('#skip'); ok(q.$('#txt') && /Part 1 of/.test(q.$('#title').textContent), 'you can write at once, nothing is closed');
const t = q.$('#txt'); t.value = 'Bonjour. '; t.setSelectionRange(9, 9); t.dispatchEvent(new q.W.Event('input')); q.$$('[data-s]')[0].click();
ok(/^Bonjour\. \S/.test(t.value) && !/ {2}/.test(t.value), 'a start goes where the cursor is: ' + t.value);
q.click('#nx'); q.click('#nx'); ok(/Part 2/.test(q.$('#title').textContent), 'an empty part asks once'); q.click('#nx'); ok(/Part 3/.test(q.$('#title').textContent), 'and can be left out');
await q.go('#/today'); await q.go('#/write/' + L[0].id); ok(/Go on with my text/.test(q.$('#skip').textContent), 'the draft waits');
q.click('#skip'); ok(/Part 2/.test(q.$('#title').textContent), 'and goes on at the first empty part'); q.click('#bk'); ok(q.$('#txt').value.startsWith('Bonjour.'), 'with what was written');
await q.go('#/search'); q.$('#sq').value = L[0].title_en; q.$('#sq').dispatchEvent(new q.W.Event('input', { bubbles: true }));
ok(await q.until(`#view a[href="#/write/${L[0].id}"]`, 4000).catch(() => null), 'the search finds one'); ok(!q.errs.length, 'no errors ' + (q.errs[0] || '')); q.close();

// The list of topics: 26 for tasks 1 and 2, 30 for task 3, all with a name, a picture, a plan and a good example of the right length; the first topic of the day is one you never wrote.
{ const X = JSON.parse(fs.readFileSync(ROOT + '/data/v2/writing-examples.json')), z = await boot({ st: state(46, { writings: Array.from({ length: 25 }, (_, i) => ({ id: 'w' + i, date: day(0), task: 't1', prompt: 't1-' + (i + 1), text: 'Bonjour à tous.', words: 3 })) }), local });
  for (const t of ['t1', 't2', 't3']) {
    await z.go('#/writing/' + t + '/all'); const R = [...z.$$('.rows a')]; const n = t === 't3' ? 30 : 26; ok(R.length === n && R.every(a => a.querySelector('svg,img.art') && !/undefined/.test(a.innerHTML)) && new Set(R.map(a => a.querySelector('.grow').firstChild.textContent)).size === n, t + ' has ' + n + ' topics with a name', R.length);
    for (const a of R) { const id = a.getAttribute('href').split('/').pop(); await z.go(a.getAttribute('href')); const s = z.text(); if (!z.$('#txt') || !s.includes(X.examples[id].plan[0]) || !s.includes(X.examples[id].text.split('\n')[1])) ok(false, id + ' opens with its plan and example'); }
  }
  // The groups: every topic stands in exactly one, each has three beginnings with their English, and on the page of a topic the plus puts one into the text.
  { const src = fs.readFileSync(ROOT + '/js/topickinds.js', 'utf8').replace(/^import .*$/gm, ''), { KINDS, kindOf, byKind } = await import('data:text/javascript,' + encodeURIComponent('const esc = x => x;' + src)), all = Object.keys(X.examples), ids = KINDS.flatMap(k => k.ids);
    ok(ids.length === all.length && new Set(ids).size === ids.length && all.every(i => ids.includes(i)), 'every topic stands in one group', all.filter(i => !ids.includes(i)).concat(ids.filter((i, k) => ids.indexOf(i) !== k || !all.includes(i))));
    ok(KINDS.every(k => k.say.length === 3 && k.say.every(s => s.length === 2 && s[0].split(' ').length < 14)) && byKind({ id: 't1', prompts: [{ id: 't1-2' }, { id: 't1-99' }] }).at(-1).topics[0].id === 't1-99', 'three beginnings for each, and a new topic is never lost');
    for (const t of ['t1', 't2', 't3']) { await z.go('#/writing/' + t + '/all'); const n = KINDS.filter(k => k.task === t).length; ok(z.$$('#view .group').length === n && z.$$('#view details.ksay').length === n && new RegExp(t === 't3' ? 'belong to ' + n + ' themes' : 'only ' + n + ' kinds').test(z.text()), `${t}: ${n} groups`); }
    await z.go('#/writing/t1/t1-16'); const box = z.$$('#view details').find(d => /Three beginnings that help/.test(d.textContent)), k = kindOf('t1-16'); ok(box && box.textContent.includes(k.name) && box.querySelectorAll('[data-ins]').length === 3, 'the page of a topic shows the sentences of its kind'); box.querySelector('[data-ins]').click(); ok(z.$('#txt').value.trim() === k.say[0][0].replace(/ …$/, ''), 'the plus puts a beginning into the text', z.$('#txt').value); z.$('#txt').value = ''; z.$('#txt').dispatchEvent(new z.W.Event('input')); }
  // The self-check fits the topic: tu to a friend and vous to everybody else, as in both examples; an ad asks for no greeting.
  { const src = fs.readFileSync(ROOT + '/js/topickinds.js', 'utf8').replace(/^import .*$/gm, ''), { checksOf } = await import('data:text/javascript,' + encodeURIComponent('const esc = x => x;' + src)), base = JSON.parse(fs.readFileSync(ROOT + '/data/writing.json')).checklist, S = JSON.parse(fs.readFileSync(ROOT + '/data/v2/writing-simple.json')).texts, bad = [];
    for (const id of Object.keys(X.examples)) { const L = checksOf(id, base[id.slice(0, 2)]); if (L.length !== base[id.slice(0, 2)].length || L.some(x => !x)) bad.push(id + ' lost a line');
      if (id.startsWith('t1')) for (const s of [S[id].fr.join('\n'), X.examples[id].text]) { const T = ' ' + s.toLowerCase().replace(/’/g, "'") + ' ', tu = (T.match(/[\s'-](tu|toi|te|ton|ta|tes)(?=[\s,.!?-])|\st'/g) || []).length, vs = (T.replace(/s'il vous pla[iî]t|rendez-vous/g, '').match(/[\s'-](vous|votre|vos)(?=[\s,.!?-])/g) || []).length; if (/"tu"/.test(L[2]) ? tu <= vs : tu > 0) bad.push(`${id} ${L[2].slice(0, 12)} tu ${tu} vous ${vs}`); if (/"Salut/.test(L[0]) !== /"tu"/.test(L[2])) bad.push(id + ' greeting'); } }
    ok(!bad.length, 'the self-check fits every topic', bad);
    const lab = async id => { await z.go('#/writing/' + id.slice(0, 2) + '/' + id); return z.$$('label.check').map(x => x.textContent).join('|'); };
    ok(/Cordialement/.test(await lab('t1-5')) && /"Salut/.test(await lab('t1-4')) && !/Greeting/.test(await lab('t1-20')) && /what I ask for/.test(await lab('t2-4')) && /passé composé/.test(await lab('t2-1')), 'each topic shows its own lines');
    await lab('t1-16'); const D = z.$$('#view details').filter(d => /Inviter|Demander des r|excuses/.test(d.querySelector('summary').textContent)); ok(D.length === 3 && /Demander des renseignements.*fits this topic/.test(D[0].querySelector('summary').textContent), 'the phrases that fit come first', D.length); }
  await z.go('#/writing/t1/all'); ok(z.$$('.rows .thumb.ok').length === 25 && /25 of 26 written/.test(z.text()), 'the written ones have a mark', z.$$('.rows .thumb.ok').length);
  await z.go('#/writing/t1'); ok(z.text().includes(X.topics.find(x => x.id === 't1-26').fr), 'the one you never wrote comes first'); ok(z.$('#topics').getAttribute('href') === '#/writing/t1/all', 'and the list is one tap away');
  // The simple example: another text than the richer one, with its English under every paragraph, on the page, after saving and after a text with the clock.
  const E = JSON.parse(fs.readFileSync(ROOT + '/data/v2/writing-simple.json')).texts; ok(Object.keys(E).length === 82 && Object.entries(E).every(([k, x]) => x.fr.length === x.en.length && x.fr.join('\n') !== X.examples[k].text), '82 simple examples');
  const long = t => { const S = t.split(/[.!?:]\s+|\n/).filter(x => x.trim().includes(' ')).map(x => x.split(/\s+/).length); return S.reduce((a, b) => a + b, 0) / S.length; }, A = Object.entries(E).map(([k, x]) => [long(x.fr.join('\n')), long(X.examples[k].text), k]);
  ok(A.every(([a]) => a < 11), 'their sentences are short', JSON.stringify(A.filter(([a]) => a >= 11))); console.log('ok  words in a sentence:', (A.reduce((a, b) => a + b[0], 0) / A.length).toFixed(1), 'and', (A.reduce((a, b) => a + b[1], 0) / A.length).toFixed(1), 'in the richer ones');
  const shows = async (id, w) => { ok(await z.until('[data-simple] .mtext', 3000).catch(() => null), w + ': the simple example is there'); const B = z.$('[data-simple]'); ok(B.textContent.replace(/[\u00a0\u202f]/g, ' ').includes(E[id].fr[1].replace(/[\u00a0\u202f]/g, ' ')) && B.classList.contains('noen'), w + ': the English waits'); B.querySelector('button').click(); ok(!B.classList.contains('noen') && B.textContent.includes(E[id].en[1]), w + ': and comes when you want it'); };
  await z.go('#/writing/t2/t2-19'); await shows('t2-19', 'writing page'); const f = z.$('#txt'); f.value = 'Bonjour à tous. Je viens du Népal et je veux parler de ma fête préférée.'; f.dispatchEvent(new z.W.Event('input')); z.click('#save'); await shows('t2-19', 'after saving');
  await z.go('#/timed/w/t3'); const T = z.text(), id3 = X.topics.concat(JSON.parse(fs.readFileSync(ROOT + '/data/writing.json')).tasks[2].prompts).find(x => T.includes(x.fr)).id; z.click('#go'); const g = z.$('#txt'); g.value = 'Il y a deux opinions sur cette question. Moi, je suis pour.'; g.dispatchEvent(new z.W.Event('input')); z.click('#fin'); await shows(id3, 'after a text with the clock');
  ok(!z.errs.length, 'no errors ' + (z.errs[0] || '')); z.close(); }
console.log(bad ? 'BAD ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
