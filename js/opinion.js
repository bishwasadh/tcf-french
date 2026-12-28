// Give your opinion (data/v2/opinion.json, source tools/opinion-src.txt): speaking task 3, up to four and a half minutes without time to prepare.
// 30 questions in two groups; the second has the themes that candidates report most often in 2026. One question = four words, one side (yes or no), two or three reasons that each bring an example, the other side, an end: a whole talk made of right sentences.
// Then what each kind of sentence is for, the talk without reading, the talk with only its first words, and an examiner who is not convinced. Nobody marks it.
// Kept in state.zero under the question's id (op01 ...): side, r = the chosen reasons, both = the sides that were done. What is not finished waits in localStorage.
import { state, save, today, dayRec, bump, keepBest } from './store.js';
import { C } from './content.js';
import { stop, quizClip } from './speech.js';
import { $, esc, render, onLeave, shuffle, toast, fmtTime, SKIP, onSkip, onBack, tally } from './ui.js';
import { pronHtml, speedHtml } from './say.js';
import { rowsHtml, wireRows } from './ladder.js';
import { recordBox } from './recbox.js';
import { saveRound } from './learn.js';
import { ding, hush } from './ding.js';
import { stopPic, mark, fin, art } from './social.js';
import { stopPicture } from './art.js';
import { icon } from './icons.js';
import { host, examiner } from './host.js';
import { sayIt as say, LISTEN, withoutReading, examinerAsks, possible, mineHtml } from './aloud.js';

export const opinions = () => C.v2.opinion?.topics || [];
export const opinionsDone = () => opinions().filter(t => state.zero[t.id]).length;
export const nextOpinion = () => opinions().find(t => !state.zero[t.id]) || null;
export const opinionToday = () => opinions().some(t => state.zero[t.id]?.date === today());
const PAGE = { back: '#/opinion', tab: 'practice' }, all = s => document.querySelectorAll('#view ' + s);

// ---------- The talk ----------
// me = { side: 'yes' | 'no', r: [0, 2] }. The first words are the same in every talk, so they are learned once.
const FIRST = [['D\'abord, ', 'First, '], ['En plus, ', 'Also, '], ['Enfin, ', 'Finally, ']];
// What a sentence starts with: "À mon avis…", "Je pense que…", "C'est vrai que…", "Par exemple…"
const first = fr => { const m = /^(C'est vrai|Je \p{L}+) qu['e]/u.exec(fr); return (m ? m[1] + ' que' : fr.split(',')[0]) + '…'; };
const talkOf = (t, me) => {
  const s = t.sides.find(x => x.k === me.side) || t.sides[0], R = me.r.map((k, n) => [s.r[k], n]);
  return [{ job: 'What I think', fr: s.pos[0], en: s.pos[1] }, ...R.flatMap(([[fr, en, ex, exEn], n]) => [{ job: ['First reason', 'Second reason', 'Third reason'][n], kind: 'reason', fr: FIRST[n][0] + fr, en: FIRST[n][1] + en }, { job: 'An example', kind: 'example', fr: ex, en: exEn }]),
    { job: 'The other side', kind: 'but', fr: s.but[0], en: s.but[1] }, { job: 'The end', kind: 'end', fr: s.end[0], en: s.end[1] }];
};
const JOBS = { reason: 'It gives a reason', example: 'It gives an example', but: 'It looks at the other side', end: 'It ends the talk' };
const KEY = id => 'draft-' + id;
const draftOf = id => { try { const d = JSON.parse(localStorage.getItem(KEY(id))); return d && /^(yes|no)$/.test(d.side) && Array.isArray(d.r) && d.r.length > 1 && d.r.every(k => k >= 0 && k < 3) ? { side: d.side, r: [...new Set(d.r)].sort() } : null; } catch { return null; } };
// About 100 words a minute is slow and clear.
const secsOf = rows => Math.round(rows.reduce((a, m) => a + m.fr.split(' ').length, 0) * .6 / 5) * 5;

// ---------- List ----------
const row = t => { const d = state.zero[t.id]; return `<li data-k="speaking"><a class="zrow" href="#/opinion/${t.id}">${stopPic({ kind: 'opinion', id: t.id }, mark(d))}<span class="grow">${esc(t.title_en)}<span class="small muted sub">${d ? (d.both?.length > 1 ? 'Both sides done' : `Your side: <span lang="fr">${d.side === 'yes' ? 'oui' : 'non'}</span>`) : `<span lang="fr">${esc(t.q[0])}</span>`}</span></span></a></li>`; };
const link = (href, face, name, sub) => `<li data-k="speaking"><a class="zrow" href="${href}">${art(...face)}<span class="grow">${name}<span class="small muted sub">${sub}</span></span></a></li>`;
function screenList() {
  const L = opinions(), n = opinionsDone(), nx = nextOpinion();
  render('Give your opinion', `<section class="lead"><h2>${n ? `${n} of ${L.length} talks ready` : 'Say what you think, and why'}</h2><p>In the last speaking task the examiner asks what you think about something, and you talk for up to 4 and a half minutes. You get no time to prepare. Every talk here has the same plan, so on the day you only need the ideas. One question takes about 10 minutes.</p></section>
    ${nx ? `<a class="btn primary wide startbtn" href="#/opinion/${nx.id}">${n ? 'Next' : 'Start'}: ${esc(nx.title_en)}</a>` : ''}
    <section class="group" style="margin-top:28px"><h3>Practise it</h3><ul class="rows list">${n ? link('#/opinion/debate', ['talk', 'teal'], 'Like in the exam', 'One question, then the examiner keeps asking') : ''}${link('#/opinion/help', ['help', 'red'], 'When you need time', 'Eight sentences that save you')}${link('#/theme', ['cards', 'leaf'], 'Words by theme', 'Words for 15 themes that come up often')}</ul></section>
    ${[...new Set(L.map(t => t.g))].map(g => `<section class="group"><h3>${esc(g)} <span class="muted">${L.filter(t => t.g === g && state.zero[t.id]).length} of ${L.filter(t => t.g === g).length}</span></h3><ul class="rows list">${L.filter(t => t.g === g).map(row).join('')}</ul></section>`).join('')}
    <details class="tip"><summary>The plan of every talk</summary><p>What you think. A reason, with an example. A second reason, with an example. The other side, and why you still think so. One sentence to end.</p><p>The examiner may stop you and say the opposite. That is not a bad sign: answer what was said instead of saying your reason again.</p></details>
    <p class="small muted">Written for this app. No French teacher has checked it yet.</p>`, { back: '#/practice', tab: 'practice' });
}
function screenHelp() {
  const L = C.v2.opinion.help; render('When you need time', `<section class="lead"><h2>Eight sentences that save you</h2><p>They give you a few seconds to think, or let you say no in a polite way. Learn two of them well.</p></section>${rowsHtml(L, { one: true })}`, PAGE); onLeave(wireRows(L));
}

export function screenOpinion(id, part) {
  if (id === 'help') return screenHelp(); if (id === 'debate' && opinionsDone()) return debate();
  const t = opinions().find(x => x.id === id); if (!t) return screenList();
  const old = state.zero[t.id], title = t.title_en, STEPS = 12; let me = draftOf(t.id) || (old ? { side: old.side, r: [...old.r] } : { side: 'yes', r: [0, 1] }), halt = null, off = null, read = [0, 0]; const T = tally();      // read: how many sentences were there without reading, of how many
  if (part === 'yes' || part === 'no') me = { side: part, r: me.side === part ? me.r : [0, 1] };
  const clear = () => { hush(); if (halt) halt(); halt = null; if (off) off(); off = null; stop(); }; onLeave(clear);
  const top = n => `<div class="zbar" role="progressbar" aria-label="Progress" aria-valuenow="${n}" aria-valuemax="${STEPS}"><i style="width:${Math.round(n / STEPS * 100)}%"></i></div>`;
  const keep = () => { try { localStorage.setItem(KEY(t.id), JSON.stringify(me)); } catch { } };
  const go = (sel, f) => { const b = $(sel); if (b) b.onclick = () => { clear(); f(); }; };

  const before = f => onBack(() => { clear(); f(); });

  // 1. The question and four words.
  const intro = () => {
    const R = [t.q, ...t.words];
    render(title, `${top(0)}<div class="wpic low">${stopPicture({ kind: 'opinion', id: t.id }, { foot: true })}</div><section class="lead"><h2 lang="fr">${esc(t.title)}</h2><p>${esc(t.title_en)}. First the question, then four words for it.</p></section>${rowsHtml(R, { pics: true })}
      <div class="navrow">${old || draftOf(t.id) ? '<button id="bk">My talk</button>' : ''}<button class="primary grow" id="nx">Next</button></div>`, PAGE);
    halt = wireRows(R); go('#nx', () => quiz(0)); go('#bk', talk);
  };
  // One question with three answers. item = { q, fr, en, ch, a, ear }: ear = by ear only, when there is a real voice for it.
  const ask = (n, it, next, back) => {
    const { q, fr, en, ch, a, by, note = '' } = it;
    const ear = by && quizClip(fr);
    render(title, `${top(n)}<h2 class="zq">${q}</h2>${by === 'examiner' ? host(ear ? '<p>Listen to my question.</p>' : `<div class="zword" lang="fr">${esc(fr)}</div>`, { who: examiner(), tint: 'teal', long: fr.length > 38 }) : ear ? '' : `<div class="${fr.length > 38 ? 'zen' : 'zword'}" lang="fr">${esc(fr)}</div>`}${LISTEN}${speedHtml()}<div class="choices">${ch.map((c, i) => `<button class="choice" data-c="${i}"><span>${esc(c)}</span></button>`).join('')}</div>${SKIP}`, PAGE); onSkip(() => { T.pass(it.slot || it); clear(); next(); }); before(back);
    $('#hear').onclick = () => say(fr); $('#slow').onclick = () => say(fr, .6); say(fr);
    all('[data-c]').forEach(b => b.onclick = () => {
      const ok = ch[+b.dataset.c] === a; T.first(it.slot || it, ok); all('[data-c]').forEach((x, i) => { x.disabled = true; if (ch[i] === a) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
      const el = document.createElement('div'); el.className = 'fbar ' + (ok ? 'good' : 'badf'); el.setAttribute('role', 'status');
      el.innerHTML = `<div class="in"><div class="msg">${ok ? 'Correct' : 'Not quite'}</div><div class="small fbit"><b lang="fr">${esc(fr)}</b> = ${esc(en)}${note || pronHtml(fr)}</div><div class="row"><button class="primary" id="next">Next</button></div></div>`;
      document.body.appendChild(el); document.body.classList.add('hasbar'); go('#next', next); $('#next').focus({ preventScroll: true }); ding(ok);
    });
  };
  // 2. What is it about? What do two of the words mean?
  const cap = s => s[0].toUpperCase() + s.slice(1), three = (a, L) => shuffle([a, ...shuffle([...new Set(L)].filter(x => x !== a)).slice(0, 2)]);
  const W = shuffle(t.words).slice(0, 2), Q = [{ q: 'What is the question about?', fr: t.q[0], en: t.q[1], a: cap(t.about), ch: three(cap(t.about), opinions().map(x => cap(x.about))), by: 'examiner' }, ...W.map(([fr, en]) => ({ q: 'What does it mean?', fr, en, a: en, ch: three(en, t.words.map(w => w[1])), by: 'ear' }))];
  const quiz = k => (k < Q.length ? ask(1 + k, Q[k], () => quiz(k + 1), () => (k ? quiz(k - 1) : intro())) : side());
  // 3. Yes or no. The easier side is the better one.
  const side = (loud = true) => {
    const s = t.sides.find(x => x.k === me.side);
    render(title, `${top(4)}<h2 class="zq">Which side do you take?</h2><p class="muted">There is no right answer. Take the side you can explain more easily, even if you think something else.</p>
      <div class="pickchips" role="group" aria-label="Choose">${t.sides.map(x => `<button data-side="${x.k}" aria-pressed="${x === s}"><b lang="fr">${esc(x.say[0])}</b><span>${esc(x.say[1])}</span></button>`).join('')}</div>
      <button class="mysay" id="hear"><span class="play" aria-hidden="true">${icon('sound')}</span><span><b lang="fr">${esc(s.pos[0])}</b>${pronHtml(s.pos[0])}<span class="mean">${esc(s.pos[1])}</span></span></button>${speedHtml()}
      <div class="navrow"><button class="primary grow" id="nx">I say it like this</button></div>`, PAGE);
    $('#hear').onclick = () => say(s.pos[0]); if (loud) say(s.pos[0]);
    all('[data-side]').forEach(b => b.onclick = () => { if (me.side !== b.dataset.side) me = { side: b.dataset.side, r: [0, 1] }; keep(); side(); $(`[data-side="${me.side}"]`)?.focus({ preventScroll: true }); });
    go('#nx', () => { keep(); reasons(); }); before(() => quiz(Q.length - 1));
  };
  // 4. Two reasons, or three for a longer talk.
  const reasons = () => {
    const s = t.sides.find(x => x.k === me.side);
    render(title, `${top(5)}<h2 class="zq">Choose two reasons</h2><p class="muted">Tap to hear a reason and to take it. Each one brings its own example. Take all three for a longer talk.</p>${speedHtml()}
      <div class="reasons">${s.r.map(([fr, en], k) => `<button class="mysay" data-r="${k}" aria-pressed="${me.r.includes(k)}"><span class="play" aria-hidden="true">${icon('check')}</span><span><b lang="fr">${esc(cap(fr))}</b>${pronHtml(fr)}<span class="mean">${esc(cap(en))}</span></span></button>`).join('')}</div>
      <div class="navrow"><button id="bk">Other side</button><button class="primary grow" id="nx"></button></div>`, PAGE);
    const label = () => { const b = $('#nx'); b.textContent = me.r.length < 2 ? 'Take two reasons' : `Take these ${me.r.length === 2 ? 'two' : 'three'}`; b.disabled = me.r.length < 2; }; label();
    all('[data-r]').forEach(b => b.onclick = () => { const k = +b.dataset.r, on = me.r.includes(k); me.r = on ? me.r.filter(x => x !== k) : [...me.r, k].sort(); b.setAttribute('aria-pressed', !on); label(); if (!on) say(s.r[k][0]); else stop(); });
    go('#bk', () => { me = { side: me.side === 'yes' ? 'no' : 'yes', r: [0, 1] }; side(); }); go('#nx', () => { keep(); deal(); jobs(0); }); before(side);
  };
  // 5. What each kind of sentence is for: its first words tell you.
  let J = [];
  const deal = () => { const M = talkOf(t, me), one = kind => shuffle(M.filter(m => m.kind === kind))[0]; J = [one('example'), ...shuffle([one('but'), shuffle([one('end'), one('reason')])[0]])].map((m, k) => { const what = { reason: 'one more reason', example: 'an example', but: 'the other side', end: 'the end' }[m.kind];
    return { slot: 'job' + k, q: 'What is this sentence for?', fr: m.fr, en: m.en, a: JOBS[m.kind], ch: three(JOBS[m.kind], Object.values(JOBS)), note: `<p style="margin:8px 0 0">When you hear <b lang="fr">${esc(first(m.fr))}</b>, ${what} is coming.</p>` }; }); };
  const jobs = k => (J[k] ? ask(6 + k, J[k], () => jobs(k + 1), () => (k ? jobs(k - 1) : reasons())) : talk());
  // 6. The whole talk: hear it, repeat it.
  const talk = () => {
    clear(); const M = talkOf(t, me);
    render('My talk', `${top(9)}<section class="lead"><h2>This is your talk</h2><p lang="fr">${esc(t.q[0])}</p></section>${rowsHtml(M.map(m => [m.fr, m.en]), { one: true })}
      <div class="navrow"><button id="bk">Change it</button><button class="primary grow" id="nx">Say it without reading</button></div>`, PAGE);
    all('.grows .crow').forEach((b, k) => b.insertAdjacentHTML('afterbegin', `<small>${M[k].job}</small>`)); halt = wireRows(M.map(m => [m.fr, m.en]));
    go('#bk', side); go('#nx', aloud); before(() => (J.length ? jobs(J.length - 1) : reasons()));
  };
  let again = null;
  const aloud = () => { again = withoutReading(talkOf(t, me), { bar: top(10), page: PAGE, back: talk, done: (k, of) => { read = [k, of]; whole(); } }); };
  // 7. All of it in one go, with only the first words to look at.
  const plan = M => `<ol class="steps themeplan">${M.map(m => `<li><b lang="fr">${esc(first(m.fr))}</b><span class="small muted">${m.job}</span></li>`).join('')}</ol>`;
  const whole = () => {
    clear(); const M = talkOf(t, me);
    off = examinerAsks(t.q, { bar: top(11), page: PAGE, text: 'Listen, then give your whole talk.', max: 270, button: 'I said it', answer: { title: 'Look at my talk', html: mineHtml(M) }, more: `<h3>Your plan</h3>${plan(M)}`, back: () => { clear(); again(); } });
    go('#nx', () => push(0));
  };
  // 8. The examiner says something against it, or wants to know more.
  const push = k => {
    const s = t.sides.find(x => x.k === me.side), q = s.ask[k]; if (!q) return end();
    off = examinerAsks(q, { bar: top(12), page: PAGE, head: `Question ${k + 1} of ${s.ask.length}`, text: k ? 'And one more thing.' : 'I am not sure I agree. Answer what I say.', answer: possible(q[2], q[3]), back: () => { clear(); if (k) push(k - 1); else whole(); } }); go('#nx', () => push(k + 1));
  };
  const end = () => {
    const M = talkOf(t, me), was = state.zero[t.id], both = [...new Set([...(was?.both || []), me.side])], secs = secsOf(M), { right, asked, skipped } = T.sum();
    state.zero[t.id] = { date: today(), ...keepBest(was, right + read[0], asked + read[1], skipped), side: me.side, r: me.r, both, times: (was?.times || 0) + 1 }; bump('speaking', M.length + 2); dayRec(); save(); try { localStorage.removeItem(KEY(t.id)); } catch { }
    const nx = nextOpinion(), d = opinionsDone(), other = me.side === 'yes' ? 'no' : 'yes', L = opinions().length;
    render(title, `${fin({ stop: { kind: 'opinion', id: t.id }, right: 1, of: 1, title: both.length > 1 ? 'You can talk for both sides' : was ? 'You said it once more' : 'Your talk is ready', text: `${M.length} sentences, about ${secs < 60 ? `${secs} seconds` : secs < 75 ? 'one minute' : 'a minute and a half'} when you speak slowly. In the exam you have up to 4 and a half minutes, so add an example from your own life. ${d < L ? `${d} of ${L} questions done.` : `All ${L} questions are done.`}` })}
      <div class="ends"><a class="btn wide primary startbtn" href="#/today">Back to your path</a>${both.length < 2 ? `<a class="btn wide" href="#/opinion/${t.id}/${other}">Now take the other side</a>` : ''}<a class="btn wide" href="#/opinion/debate">Like in the exam</a>${nx ? `<a class="btn wide" href="#/opinion/${nx.id}">Next: ${esc(nx.title_en)}</a>` : ''}</div>`, PAGE);
  };
  if (part === 'yes' || part === 'no') side(); else intro();
}

// ---------- Like in the exam: one question from the finished ones, then the examiner keeps asking; one clock, one recording ----------
function debate() {
  const t = shuffle(opinions().filter(x => state.zero[x.id]))[0], z = state.zero[t.id], s = t.sides.find(x => x.k === z.side), M = talkOf(t, z);
  const S = [{ q: t.q, talk: true }, ...s.ask.map(q => ({ q })), ...shuffle(C.v2.opinion.more).slice(0, 2).map(q => ({ q, start: true }))];
  let i = 0, off = null, tick = null, t0 = 0; onLeave(() => { clearInterval(tick); stop(); if (off) off(); });
  const intro = () => {
    render('Like in the exam', `<div class="wpic low">${stopPicture({ kind: 'opinion', id: t.id }, { foot: true })}</div><section class="lead"><h2>One question, then four more</h2><p>First give your whole talk. Then the examiner asks more, and does not always agree. The task lasts up to 4 minutes 30, so the clock counts to that.</p></section><div class="navrow"><button class="primary grow" id="nx">Start</button></div>`, PAGE);
    $('#nx').onclick = run;
  };
  // The page stays the same from the first to the last question, so one recording can go on.
  const run = () => {
    render('Like in the exam', `<p class="small muted"><span class="timer" id="ck">0:00</span> of up to 4:30</p><div id="qq"></div>${speedHtml()}<div id="rb"></div><div class="navrow"><button class="primary grow" id="nx"></button></div>`, PAGE);
    t0 = Date.now(); tick = setInterval(() => { const c = $('#ck'); if (c) c.textContent = fmtTime((Date.now() - t0) / 1000); }, 500); off = recordBox($('#rb'), { kind: 'ask', prompt: S.map(x => x.q[0]).join(' '), max: 300 });
    const draw = () => {
      const x = S[i], [fr, en, a, aEn] = x.q;
      $('#qq').innerHTML = `${host(`<b class="small">Question ${i + 1} of ${S.length}</b><p>${x.talk ? 'Listen, then tell me what you think.' : i === 1 ? 'I am not sure I agree.' : 'I would like to know more.'}</p>`, { who: examiner(), tint: 'teal' })}${LISTEN}<details class="tip"><summary>Read the question</summary><p lang="fr" class="tapfr"><b>${esc(fr)}</b></p><p class="small muted">${esc(en)}</p></details><details class="tip"><summary>${x.talk ? 'Look at my talk' : x.start ? 'How an answer can start' : 'A possible answer'}</summary>${x.talk ? mineHtml(M) : `<p lang="fr" class="tapfr">${esc(a)}</p><p class="small muted">${esc(aEn)}</p>`}</details>`;
      $('#nx').textContent = i + 1 < S.length ? 'Next question' : 'Finish'; $('#hear').onclick = () => say(fr, .95); $('#slow').onclick = () => say(fr, .7); say(fr, .95);
      $('#nx').onclick = () => { stop(); i++; if (i < S.length) draw(); else done(); };
    };
    draw();
  };
  const done = () => {
    const secs = Math.round((Date.now() - t0) / 1000); clearInterval(tick); if (off) off(); off = null; saveRound('opinion', S.length, S.length, { id: t.id, secs }); bump('speaking', S.length); dayRec(); save();
    render('Like in the exam', `${fin({ stop: { kind: 'opinion', id: t.id }, title: `${S.length} questions answered`, text: `It took ${fmtTime(secs)}. ${secs < 150 ? 'Next time, add one example from your own life to each answer.' : 'That is close to the length in the exam.'}` })}
      <div class="ends"><a class="btn wide primary startbtn" href="#/today">Back to your path</a><a class="btn wide" href="#/opinion">All questions</a></div>`, PAGE);
  };
  intro();
}
