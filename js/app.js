import { state, save, today, addDays, daysBetween, dayRec, bump, onSave, exportBackup, importBackup,
  sync, initSync, onSync, signIn, signOutUser, resetPassword, pullRemote } from './store.js';
import { C, loadContent, TAGS } from './content.js';
import { speak, stop, playLines, hasVoice, voiceStatus, VOICE_HELP, setMainAccent, setPace, setTeacher, hasTeachers } from './speech.js';
import { POINTS, nclc, nclcLabel, TARGET, MAX, mockScore, estimateFromLevels } from './scoring.js';
import { fsrs, generatorParameters, createEmptyCard, Rating } from '../vendor/ts-fsrs.js';
import { $, esc, onLeave, runCleanup, toast, copy, render, fmtTime, wc, fr, block } from './ui.js';
import { initTap, playWord, wordExtras, wireExtras, recordingCredit, myWordList } from './tap.js';
import * as V2 from './v2.js';
import * as DR from './drills.js';
import * as Z from './zero.js';
import { screenBuild } from './build.js';
import { screenScene } from './scenes.js';
import { screenEar, screenChallenge, challengeOpen } from './ear.js';
import { screenFeed } from './feed.js';
import { nextBlock, nextScene, nextEar, markMissed, markKnown, missedNow, missedOpen, roundsOf } from './learn.js';
import { TOOLS, toolOpen, dailyTool, screenAnswer, screenDictation, screenPairs, screenMissed, screenFirstText, screenQuickTest } from './practice.js';
import { screenCharts } from './charts.js';
import { recordBox } from './recbox.js';
import { initSearch, screenSearch, screenDictionary, screenWord } from './search.js';
import { pronHtml, speedHtml, speakPanel, wordByWord, wireWords } from './say.js';
import { initIcons } from './icons.js';
import { sceneHtml, trainHtml } from './art.js';
import { stage, fromZero, zeroLessons, zeroDone, nextZero, a1Done, NEED, practicePool } from './path.js';
import { enMode, EN_LABEL, SKILL_OF, KIND_EN, tipCard, enHtml } from './help.js';

const VERSION = '5.4.0';
const view = $('#view');
const F = fsrs(generatorParameters({ enable_fuzz: true, maximum_interval: 120 }));

// ---------------- Daily plan ----------------
const ISO_WEEK_START = d => { const x = new Date(d + 'T12:00'); const k = (x.getDay() + 6) % 7; x.setDate(x.getDate() - k); return today(x); };
function wordQueueSize() { const q = wordQueue(); return q.length; }
function weekMock() {
  const ws = ISO_WEEK_START(today());
  return Object.values(state.mocks).find(m => m.date >= ws) || null;
}
function planFor(day = today()) {
  const dow = new Date(day + 'T12:00').getDay(); // 0 Sun, 6 Sat
  const d = dayRec(day); const c = d.counts;
  const m = weekMock();
  const lrDone = m && m.listening != null && m.reading != null;
  const wsDone = m && m.wDone && m.sDone;
  const blocks = [];
  const wordsLeft = wordQueueSize();
  const add = (id, ico, name, min, href, target, unit, doneNow) => blocks.push({ id, ico, name, min, href, target, unit, done: d.blocks[id] || doneNow, have: c[id] || 0 });
  const weekday = dow >= 1 && dow <= 5;
  const st = stage();
  // One extra step a day in the beginner stages: put sentences together, listen to a scene, or a lesson for the ears.
  const extras = () => {
    const b = nextBlock(), s = nextScene(), e = nextEar();
    if (b || c.build) add('build', '🔗', b ? 'Build sentences: ' + b.title : 'Build sentences', 8, b ? '#/build/' + b.id : '#/build', null, '', (c.build || 0) > 0);
    else if (s || c.scenes) add('scenes', '💬', s ? 'Scene: ' + s.title : 'Scene', 8, s ? '#/scene/' + s.id : '#/scene', null, '', (c.scenes || 0) > 0);
    const t = dailyTool(); if (t) add('prac', t.ico, t.name, 5, '#/' + t.id, null, '', (c.prac || 0) > 0);
    if (st === 0 && (e || c.ear)) add('ear', '🎧', 'Listen without looking', 6, e ? '#/ear/' + e.id : '#/ear', null, '', (c.ear || 0) > 0);
  };
  if (st < 2) {
    // Beginner steps (see path.js). Same plan every day, no tests, no catch-up pressure.
    if (st === 0) {
      const nz = nextZero();
      add('zero', '🔤', `Lesson ${zeroLessons().indexOf(nz) + 1}: ${nz.title}`, 20, '#/zero/' + nz.id, 2, 'lessons');
      if (Object.keys(state.cards).length || wordsLeft || c.words) add('words', '🃏', 'Review my words', 10, '#/words', null, '', wordsLeft === 0 && (c.zero || 0) > 0);
      extras();
    } else {
      add('words', '🃏', 'Word cards', 15, '#/words', null, '', wordsLeft === 0);
      add('listening', '🎧', 'Listening (easy)', 20, '#/listening', 4, 'questions');
      add('reading', '📖', 'Reading (easy)', 15, '#/reading', 3, 'questions');
      if (C.v2.grammar) { const L = V2.todaysLesson(); add('grammar', '📐', `Grammar: ${L.title_en || L.title}`, 10, '#/lesson/today', null, '', !!Object.values(state.grammar).find(g => g.date === day)); }
      if (C.v2.repeat) add('repeat', '🗣️', 'Repeat after me', 10, '#/repeat/A1', 5, 'sentences');
      const rb = blocks.find(b => b.id === 'repeat'); if (rb) rb.have = c.speaking || 0;
      extras();
    }
    blocks.missed = 0;
    for (const b of blocks) if (b.target && b.have >= b.target) b.done = true;
    return blocks;
  }
  if (dow === 6 && !lrDone) {
    add('words', '🃏', 'Word cards', 15, '#/words', null, '', wordsLeft === 0);
    add('mockLR', '📝', 'Weekly mock: listening + reading', 95, '#/mock', null, '', lrDone);
    add('speaking', '🗣️', 'Speaking phrases', 10, '#/speaking', 4, 'phrases');
  } else if (dow === 0 && !wsDone) {
    add('words', '🃏', 'Word cards', 15, '#/words', null, '', wordsLeft === 0);
    add('mockWS', '📝', 'Weekly mock: writing + speaking', 75, '#/mock', null, '', wsDone);
    add('listening', '🎧', 'Listening', 30, '#/listening', 5, 'questions');
  } else {
    add('words', '🃏', 'Word cards', 25, '#/words', null, '', wordsLeft === 0);
    add('listening', '🎧', 'Listening', 35, '#/listening', 6, 'questions');
    add('reading', '📖', 'Reading', 25, '#/reading', 4, 'questions');
    add('speaking', '🗣️', 'Speaking phrases', 20, '#/speaking', 8, 'phrases');
    add('writing', '✍️', 'Writing', 15, '#/writing', 1, 'text');
  }
  // Version 2 blocks (only when their content exists)
  if (weekday && C.v2.grammar) { const L = V2.todaysLesson(); add('grammar', '📐', `Grammar: ${L.title_en || L.title}`, 10, '#/lesson/today', null, '', !!Object.values(state.grammar).find(g => g.date === day)); }
  if (weekday && C.v2.shadowing) add('shadowing', '🗣️', 'Shadowing a real clip', 20, '#/shadow', null, '', (state.shadow[day]?.mins || 0) >= 15);
  // Weakest skill gets +10 min (nothing else is cut)
  const weak = V2.weakestSkill();
  const wb = blocks.find(b => b.id === weak);
  if (wb) { wb.min += 10; wb.weak = true; if (wb.target) wb.target += { listening: 2, reading: 1, speaking: 3, writing: 0 }[weak]; }
  // Easy catch-up: each missed weekday adds a third of its work to the next 3 days
  const missed = weekday ? V2.missedDays().length : 0;
  if (missed) for (const b of blocks) if (V2.EXTRA[b.id]) { b.target += V2.EXTRA[b.id] * missed; b.min += 3 * missed; b.catchUp = true; }
  blocks.missed = missed;
  for (const b of blocks) if (b.target && b.have >= b.target) b.done = true;
  return blocks;
}
function markBlocks() {
  const d = dayRec(); let changed = false;
  for (const b of planFor()) if (b.done && !d.blocks[b.id]) { d.blocks[b.id] = true; changed = true; }
  return changed;
}
function dayCounts(day) {
  const d = state.days[day]; if (!d) return false;
  return Object.values(d.blocks).filter(Boolean).length >= 2;
}
function streak() {
  let n = 0, day = today();
  if (!dayCounts(day)) day = addDays(day, -1);
  while (dayCounts(day)) { n++; day = addDays(day, -1); }
  return n;
}
function updateStreak() { const n = streak(); $('#streak').textContent = n ? `🔥 ${n}` : ''; $('#streak').title = n ? `${n} days in a row` : ''; }

const meta = b => `${b.min} min${b.target ? `, ${Math.min(b.have, b.target)} of ${b.target} ${b.unit}` : b.id === 'words' ? `, ${wordQueueSize()} waiting` : ''}${b.weak ? ', extra time for your weakest skill' : ''}${b.catchUp ? ', with a little catch-up' : ''}`;
function screenToday() {
  if (markBlocks()) save();
  const blocks = planFor(); const cp = V2.checkpoint(); const st = stage(); const nz = nextZero();
  const doneN = blocks.filter(b => b.done).length; const next = blocks.find(b => !b.done); const left = blocks.filter(b => !b.done).reduce((a, b) => a + b.min, 0);
  const day = new Date().toLocaleDateString('en-CA', { weekday: 'long', month: 'long', day: 'numeric' });
  const first = st === 0 && !zeroDone(); let html = '';
  const go = (href, label) => `<a class="btn go" href="${href}">${label}</a>`;
  // The big tile: the city, the next thing to do, one round button. The whole tile can be tapped.
  const big = (when, name, text, href, label, more = '') => `<section class="now city">${sceneHtml()}<div class="txt${name.length > 17 ? ' long' : ''}">${trainHtml()}<p class="when">${when}</p><h2>${name}</h2>${text ? `<p>${text}</p>` : ''}${more}</div><a class="btn go" href="${href}" aria-label="${label}">▶</a></section>`;
  if (st === 2 && !state.placement) html += `<section class="now"><h2>Find your starting level</h2><p>A short test, about 15 minutes. Your plan is then built to fit you.</p>${go('#/placement', 'Start the test')}</section>`;
  else if (next) { const z = st === 0 && next.id === 'zero', half1 = z && Z.leftHalfway(nz.id);
    html += big(z ? `Lesson ${zeroLessons().indexOf(nz) + 1} of ${zeroLessons().length}` : `About ${next.min} minutes`, esc(z ? nz.title : next.name), first && !half1 ? 'You start with sounds, in English. No reading and no speaking needed yet.' : half1 ? 'Carry on where you stopped' : '', next.href, half1 ? 'Carry on' : first ? 'Start your first lesson' : doneN ? 'Continue' : 'Start', first ? '<p class="small"><a href="#" id="notZero">I already know some French</a></p>' : '');
  } else html += big(esc(day), 'Done for today', '<span lang="fr">Bien joué !</span> (Well done!)', '#/feed', 'Relax with the Feed');
  if (cp.status === 'due') html += `<section class="lead"><h2>Month-3 checkpoint</h2><p>You have studied for 12 weeks. Take one full mock test this week. If every skill reaches NCLC 5, your goal moves up to NCLC 7.</p><a class="btn wide" href="#/mock">Go to the mock test</a></section>`;
  // The rest of today's plan as colour tiles (see "tiles" in look.css). Words show how many wait, a scene shows its first lines.
  const isTalk = b => b.id === 'scenes' && !b.done && !!nextScene();
  const tile = (b, i) => { const sc = isTalk(b) && nextScene(); const n = b.id === 'words' && !b.done && wordQueueSize();
    return `<li data-k="${b.id === 'ear' ? 'listening' : SKILL_OF[b.id] || 'extra'}" class="${sc ? 'wide' : i === 0 && odd ? 'full' : ''}"><a class="zrow ${b.done ? 'did' : ''}" href="${b.href}">${sc ? `<span class="talk" lang="fr">${sc.lines.slice(0, 2).map(l => `<span>${esc(l.fr)}</span>`).join('')}</span>` : n ? `<span class="count">${n}</span>` : `<span class="ico">${b.done ? '✓' : b.ico}</span>`}<span class="grow">${n ? 'Words to review' : esc(sc ? sc.title : b.name)}<span class="small muted sub">${n ? `${b.min} min` : meta(b)}</span></span></a></li>`; };
  const others = blocks.filter(b => b !== next); const half = others.filter(b => !isTalk(b)); const odd = half.length % 2; const rest = [...half, ...others.filter(isTalk)];
  if (rest.length) html += `<section class="group"><h3>${next && rest.length ? 'Also today' : 'Your plan'} <span class="muted">${doneN} of ${blocks.length} done${left ? `, about ${Math.round(left / 5) * 5 || 5} min left` : ''}</span></h3>${blocks.missed ? `<p class="small muted">You missed ${blocks.missed} day${blocks.missed > 1 ? 's' : ''}. A little extra is spread over the next days. No need to do it all at once.</p>` : ''}
    <ul class="rows js">${rest.map(tile).join('')}</ul></section>`;
  if (challengeOpen()) { const c = dayRec().counts.challenge; html += `<section class="group"><h3>If you feel like it</h3><ul class="rows"><li data-k="speaking"><a class="zrow ${c ? 'did' : ''}" href="#/challenge"><span class="ico">${c ? '✓' : '🎤'}</span><span class="grow">One minute of talking<span class="small muted sub">Record yourself and hear how you improve</span></span></a></li></ul></section>`; }
  const L = C.v2.grammar && st > 0 ? V2.todaysLesson() : null;
  if (L && enMode() !== 'none') html += `<section class="lead"><h3>${esc(L.title_en || L.title)}</h3><p>${esc(L.explain)}</p>${L.examples?.[0] ? `<p><span lang="fr" class="tapfr">${esc(L.examples[0][0])}</span><br><span class="muted">${esc(L.examples[0][1])}</span></p>` : ''}</section>`;
  if (st < 2) html += pathCard(st);
  const openM = Object.values(state.mistakes).filter(m => !m.fixed).length;
  html += `<ul class="rows list">${openM ? row('#/mistakes', '📒', 'Mistakes to fix', `${openM} waiting`, 'writing') : ''}<li><button class="zrow plain" id="forClaude"><span class="ico">📋</span><span class="grow">Copy today for Claude<span class="small muted sub">Your mistakes and topic, ready to paste</span></span></button></li></ul>`;
  if (voiceStatus() === 'none') html += `<div class="note"><b>Using a backup voice.</b> This device has no French voice, so you hear recordings from France. ${esc(VOICE_HELP)}</div>`;
  render(new Date().getHours() >= 18 ? 'Bonsoir !' : 'Bonjour !', html, { tab: 'today' });
  if ($('#notZero')) $('#notZero').onclick = e => { e.preventDefault(); if (!confirm('Skip the beginner course and open the full TCF plan? You can change this any time in More › Settings.')) return; state.path = 'some'; save(); screenToday(); };
  $('#forClaude').onclick = () => copy(V2.forClaudeText());
}

// The three steps from zero to the full TCF plan.
function pathCard(st) {
  const L = zeroLessons().length;
  const s = [['Beginner course', `${zeroDone()} of ${L} lessons`],
    ['First real practice', st === 1 ? `Listening ${Math.min(a1Done('listening'), NEED.listening)} of ${NEED.listening}, reading ${Math.min(a1Done('reading'), NEED.reading)} of ${NEED.reading}` : 'Short, easy listening and reading'],
    ['Full TCF training', 'All levels, speaking, writing and mock tests']];
  return `<section class="group"><h3>Your road</h3><ol class="steps">${s.map(([n, d], i) => `<li class="${i < st ? 'ok' : i === st ? 'on' : ''}"><b>${n}</b><span class="small muted">${d}</span></li>`).join('')}</ol><p class="small"><a href="#/road">How people get from zero to the exam</a></p></section>`;
}
function screenRoad() {
  const S = [['Sounds first, then listening every day', 'Common advice is 15 to 20 minutes a day, with Quebec voices from the start. In this app: the first lessons, “Listen without looking”, and the Feed.'],
    ['Small pieces, then sentences', 'You reuse a few short pieces, like c\'est and je voudrais, with new words. In this app: “Build sentences”.'],
    ['Writing early', 'One learner who started from zero reached level 7 in three skills after 14 months, but writing was one level short and took two more months. In this app: you type what you hear from the first word lessons.'],
    ['Speaking and recording yourself', 'One learner who reached level 7 while working full-time practised one-on-one and recorded himself. In this app: “One minute of talking”. A real person to talk to helps a lot, too.'],
    ['Exam practice last', 'Mock tests do not help much before you can follow simple French. That is why the app opens them later.']];
  render('From zero to the exam', `<section class="lead"><h2>It takes months, and that is normal</h2><p>Guides for complete beginners give about 12 to 18 months of regular study for NCLC 7. NCLC 5 comes earlier. Steady days matter more than long ones.</p></section><ol class="steps road">${S.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ol>
    <p class="small muted">These learner stories come from language schools, which like to share their successes. Read them as examples, not promises. Read more: <a href="https://www.languagenext.com/blog/clb-7-french-timeline/" target="_blank" rel="noopener">LanguageNext</a>, <a href="https://www.frenchclass.in/blog/varshil-tcf-exam-experience/" target="_blank" rel="noopener">French Class</a>, <a href="https://tcfcad.com/en/blog/tcf-canada-from-scratch.html" target="_blank" rel="noopener">TCFcad</a>.</p>`, { back: '#/today', tab: 'today' });
}
const row = (href, ico, name, sub, k = 'extra') => `<li data-k="${k}"><a class="zrow" href="${href}"><span class="ico">${ico}</span><span class="grow">${esc(name)}<span class="small muted sub">${sub}</span></span></a></li>`;

// ---------------- Words (FSRS) ----------------
function packOrder() { return C.packs.map(p => p.id); }
function allWords() { return [...C.words, ...myWordList()]; }
function wordQueue() {
  const now = new Date();
  const mine = myWordList();
  const due = [...C.words, ...mine].filter(w => state.cards[w.id] && new Date(state.cards[w.id].due) <= now)
    .sort((a, b) => new Date(state.cards[a.id].due) - new Date(state.cards[b.id].due));
  const left = Math.max(0, Math.max(state.settings.newPerDay || 10, stage() === 0 ? 20 : 0) - (state.newIntro[today()] || 0));
  const order = packOrder();
  const st = stage(); const zd = w => !!(w.zl && state.zero[w.zl]);
  // New words: in the beginner course only words from finished lessons. Course words never appear before their lesson.
  const allowed = w => (w.course ? zd(w) : st === 0 ? zd(w) : fromZero() ? !w.zl || zd(w) : true);
  const hard = w => (state.missed[w.fr] && !state.missed[w.fr].done ? 0 : 1);   // words you got wrong come first
  const fresh = C.words.filter(w => !state.cards[w.id] && allowed(w)).sort((a, b) => hard(a) - hard(b) || order.indexOf(a.pack) - order.indexOf(b.pack)).slice(0, left);
  const myFresh = mine.filter(w => !state.cards[w.id]); // words you saved yourself skip the daily limit
  return [...due, ...myFresh, ...fresh];
}
const ivl = card => { const ms = new Date(card.due) - new Date(); const m = Math.round(ms / 60000); if (m < 60) return `${Math.max(1, m)} min`; const h = Math.round(m / 60); if (h < 24) return `${h} h`; const d = Math.round(h / 24); return d < 31 ? `${d} d` : `${Math.round(d / 30)} mo`; };
function reviveCard(c) { return { ...c, due: new Date(c.due), last_review: c.last_review ? new Date(c.last_review) : undefined }; }

function screenWords() {
  let queue = wordQueue(); let i = 0; let shown = false;
  const totalKnown = Object.keys(state.cards).length;
  const draw = () => {
    if (i >= queue.length) {
      markBlocks(); save();
      if (!totalKnown && !i && stage() === 0) { render('Word cards', `<div class="card center"><div class="big">🃏</div><h2>Your words will appear here</h2><p class="muted">Finish your first lesson. Its words then become cards, and the app shows each one again just before you would forget it.</p></div><a class="btn primary wide startbtn" href="#/zero/${nextZero().id}">Start the first lesson ›</a>`, { tab: 'words' }); return; }
      render('Word cards', `<div class="card center"><div class="big">✓</div><h2>All caught up</h2><p class="muted">You have ${Object.keys(state.cards).length} words in review. ${stage() === 0 ? 'New words come with your next lesson.' : 'New words come tomorrow.'}</p><a class="btn wide" href="#/wordlist">Browse all words</a></div>${missedNow().length ? `<a class="btn wide" style="margin-bottom:8px" href="#/missed">Practise the words you miss (${missedNow().length})</a>` : ''}<a class="btn primary wide" href="#/today">Back to today</a>`, { tab: 'words' });
      return;
    }
    const w = queue[i];
    const isNew = !state.cards[w.id];
    const pack = w.mine ? { name: 'My words' } : C.packs.find(p => p.id === w.pack);
    let rates = '';
    if (shown) {
      const card = isNew ? createEmptyCard(new Date()) : reviveCard(state.cards[w.id]);
      const opts = [[Rating.Again, 'Again'], [Rating.Hard, 'Hard'], [Rating.Good, 'Good'], [Rating.Easy, 'Easy']];
      rates = `<div class="rate">${opts.map(([r, n]) => `<button data-rate="${r}">${n}<small>${ivl(F.next(card, new Date(), r).card)}</small></button>`).join('')}</div>`;
    }
    render('Word cards', `
      <div class="spread small muted" style="margin-bottom:8px"><span>${i + 1} / ${queue.length}${isNew ? ' · <b class="warn">new</b>' : ''}</span><span>${esc(pack?.name || '')}</span></div>
      <div class="card flash center">
        <div class="big" lang="fr">${esc(w.fr)}</div>
        <div><button class="ghost" id="hear">🔊 Listen</button></div>
        ${shown ? `<hr style="border:0;border-top:1px solid var(--line);width:100%">
          <div style="font-size:1.25rem;font-weight:600">${esc(w.en)}</div>
          ${pronHtml(w.fr, w.pron)}
          ${w.note ? `<div class="muted small">${esc(w.note)}</div>` : ''}
          ${recordingCredit(w)}
          ${w.qc ? `<div class="note" style="text-align:left">🍁 <b>Quebec:</b> ${esc(w.qc)}</div>` : ''}
          ${w.ex ? `<div style="text-align:left;margin-top:6px"><button class="ghost" data-say="${esc(w.ex)}">🔊</button> <i lang="fr" class="tapfr">${esc(w.ex)}</i><div class="muted small">${esc(w.exEn)}</div></div>` : ''}
          <div style="text-align:left">${wordExtras(w)}</div>` : ''}
      </div>
      ${shown ? rates : `<button class="primary wide" id="show">Show answer</button>`}<p class="small muted center keys" style="margin:8px 0 0">On a computer: Space = show · 1 2 3 4 = rate · P = play</p>
      <p class="small muted center" style="margin-top:12px">${totalKnown} words learned so far · <a href="#/wordlist">browse</a></p>`, { tab: 'words' });
    view.querySelectorAll('[data-say]').forEach(b => b.onclick = () => speak(b.dataset.say, { rate: state.settings.rate }));
    wireExtras(view, state.settings.rate, w);
    $('#hear').onclick = () => playWord(w, state.settings.rate);
    const s = $('#show'); if (s) s.onclick = () => { shown = true; draw(); playWord(w, state.settings.rate); };
    // Keyboard on PC/laptop: Space = show answer, 1–4 = Again/Hard/Good/Easy, P = play.
    const key = e => { if (e.target.closest('input,textarea,select')) return;
      if (e.code === 'Space' && $('#show')) { e.preventDefault(); $('#show').click(); }
      else if (/^[1-4]$/.test(e.key)) view.querySelector(`[data-rate="${e.key}"]`)?.click();
      else if (e.key === 'p') $('#hear')?.click(); };
    document.onkeydown = key; onLeave(() => { if (document.onkeydown === key) document.onkeydown = null; });
    view.querySelectorAll('[data-rate]').forEach(b => b.onclick = () => {
      const r = Number(b.dataset.rate);
      const card = isNew ? createEmptyCard(new Date()) : reviveCard(state.cards[w.id]);
      const next = F.next(card, new Date(), r).card;
      if (r === Rating.Again) markMissed(w); else if (r >= Rating.Good) markKnown(w.fr);
      state.cards[w.id] = JSON.parse(JSON.stringify(next));
      if (isNew) state.newIntro[today()] = (state.newIntro[today()] || 0) + 1;
      bump('words'); save();
      if (new Date(next.due) - new Date() < 15 * 60000) queue.push(w); // comes back this session
      i++; shown = false; draw();
    });
  };
  draw();
}

function screenWordList() {
  const packs = [...(Object.keys(state.myWords).length ? [{ id: 'mine', name: 'My words (saved by tapping)' }] : []), ...C.packs];
  const html = `<p class="small muted">Tip: tap any French word in the app to see its meaning and save it here.</p>` + packs.map(p => {
    const ws = allWords().filter(w => w.pack === p.id);
    const n = ws.filter(w => state.cards[w.id]).length;
    return `<div class="card"><h2>${esc(p.name)} <span class="chip">${n}/${ws.length}</span></h2><ul class="list">${ws.map(w => `<li><div class="spread"><span><b lang="fr">${esc(w.fr)}</b> — ${esc(w.en)}</span><span>${w.mine ? `<button class="ghost" data-del="${esc(w.id)}" aria-label="Remove">🗑</button>` : ''}<button class="ghost" data-word="${esc(w.id)}" aria-label="Listen">🔊</button></span></div>${w.qc ? `<div class="small muted">🍁 ${esc(w.qc)}</div>` : ''}${w.mine && w.ex ? `<div class="small muted" lang="fr">${esc(w.ex)}</div>` : ''}</li>`).join('')}</ul></div>`;
  }).join('');
  render('All words', html, { back: '#/words', tab: 'words' });
  view.querySelectorAll('[data-word]').forEach(b => b.onclick = () => playWord(allWords().find(w => w.id === b.dataset.word), state.settings.rate));
  view.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { if (!confirm('Remove this word from My words?')) return; delete state.myWords[b.dataset.del]; delete state.cards[b.dataset.del]; save(); screenWordList(); });
}

// ---------------- Practice hub ----------------
// One clear next step on top, then short groups. Things that are not open yet wait in one closed list.
function screenPractice() {
  const st = stage(); const n = k => Object.keys(state[k] || {}).length; const miss = missedNow().length;
  const doneL = C.listening.filter(x => state.done[x.id]).length, doneR = C.reading.filter(x => state.done[x.id]).length;
  const B = C.v2.blocks?.blocks || [], S = C.v2.scenes?.scenes || [];
  const lastOf = id => { const r = roundsOf(id).pop(); return r ? `Last time ${r.r} of ${r.of} right` : ''; };
  const tool = id => { const t = TOOLS.find(x => x.id === id); return { open: toolOpen(t), after: t.after, html: row('#/' + id, t.ico, t.name, lastOf(id) || t.sub, t.k), name: t.name }; };
  const items = {
    listen: [tool('answer'), tool('pairs'), { open: !!nextScene() || n('scenes'), after: S[0]?.after, name: 'Scenes in Canada', html: row('#/scene', '💬', 'Scenes in Canada', `${n('scenes')} of ${S.length} done`, 'listening') },
      { open: toolOpen({ after: 'z01' }), after: 'z01', name: 'Listen without looking', html: row('#/ear', '🎧', 'Listen without looking', 'For walking, cooking or the bus', 'listening') }],
    write: [tool('dictation'), { open: !!nextBlock() || n('build'), after: B[0]?.after, name: 'Build sentences', html: row('#/build', '🔗', 'Build sentences', `${n('build')} of ${B.length} done`, 'grammar') }, tool('firsttext')],
    speak: [tool('repeat'), { open: challengeOpen(), after: 'z18', name: 'One minute of talking', html: row('#/challenge', '🎤', 'One minute of talking', 'A new topic every day', 'speaking') }],
  };
  const group = (t, h) => (h ? `<section class="group"><h3>${t}</h3><ul class="rows">${h}</ul></section>` : '');
  const openOf = k => items[k].filter(x => x.open).map(x => x.html).join('');
  const later = Object.values(items).flat().filter(x => !x.open); const no = id => zeroLessons().findIndex(l => l.id === id) + 1;
  const course = row('#/zero', '🔤', 'Beginner course', fromZero() || zeroDone() ? `${zeroDone()} of ${zeroLessons().length} lessons` : 'Sounds, first words, first sentences', 'grammar') + row('#/charts', '🔤', 'Charts to tap and hear', 'Alphabet, vowels, small grammar tables', 'reading');
  const test = row('#/quicktest', '🎯', 'Short timed test', lastOf('test') || '12 questions in 15 minutes', 'mock') + row('#/mock', '📝', 'Full mock test', 'All 4 parts, with the real TCF Canada times', 'mock');
  const words = row('#/missed', '🔁', 'Words you miss', miss ? `${miss} to practise` : missedOpen().length ? 'Done for today' : 'Words you get wrong come here', 'words') + row('#/wordlist', '🃏', 'All words', `${C.words.length} words`, 'words');
  const exam = group('Exam skills', row('#/listening', '🎧', 'Listening', `${doneL} of ${C.listening.length} done`, 'listening') + row('#/reading', '📖', 'Reading', `${doneR} of ${C.reading.length} done`, 'reading') + row('#/questions', '🗣️', 'Speaking questions', 'Record your answer, tasks 1, 2 and 3', 'speaking') + row('#/writing', '✍️', 'Writing', 'Tasks 1, 2 and 3 with word counter', 'writing') + row('#/mistakes', '📒', 'Mistake notebook', `${Object.values(state.mistakes).filter(m => !m.fixed).length} to fix`, 'writing'))
    + group('More practice', row('#/grammar', '📐', 'Grammar lessons', C.v2.grammar ? `${n('grammar')} of ${C.v2.grammar.lessons.length} done` : 'Coming soon', 'grammar') + row('#/drills', '🎯', 'Drills', 'Gender, verbs, numbers, linking words', 'grammar') + row('#/speaking', '💬', 'Speaking phrases', 'Useful sentences for the exam', 'speaking') + row('#/record', '🎙️', 'Weekly recording', 'A longer talk, once a week', 'speaking') + row('#/real', '📻', 'Real French', 'Free radio, TV, podcasts and practice sites', 'extra'));
  // The next step: words you missed, or today's short practice, or the first lesson.
  const t = dailyTool(); const first = !t && nextZero();
  const now = miss >= 3 ? ['Words you miss', `${miss} words you got wrong are waiting. It takes a few minutes.`, '#/missed', 'Practise them'] : t ? [t.name, t.sub + '. About 5 minutes.', '#/' + t.id, 'Start'] : first ? ['Start with your first lesson', 'Practice opens after it, one part at a time.', '#/zero/' + first.id, 'Start the lesson'] : null;
  const mine = group('Listen', openOf('listen')) + group('Write', openOf('write')) + group('Speak, if you want to', openOf('speak'));
  render('Practice', `${now ? `<section class="now"><p class="when">Good to do now</p><h2>${now[0]}</h2><p>${now[1]}</p><a class="btn go" href="${now[2]}">${now[3]}</a></section>` : ''}
    ${st === 0 ? group('Learn', course) + mine : mine + exam}
    ${group('Your words', words)}
    ${later.length ? `<details class="later"><summary>Opens later (${later.length})</summary><ul class="rows">${later.map(x => `<li><div class="zrow off"><span class="znum">🔒</span><span class="grow">${esc(x.name)}<span class="small muted sub">After lesson ${no(x.after)}</span></span></div></li>`).join('')}</ul></details>` : ''}
    ${st === 0 ? `<details class="later"><summary>For later: exam practice</summary><p class="small muted">Made for after the beginner course. Your plan opens these step by step.</p>${group('Test yourself', test)}${exam}</details>` : group('Test yourself', test) + group('Learn', course)}`, { tab: 'practice' });
}

function nextItem(pool) {
  const fresh = pool.find(x => !state.done[x.id]);
  if (fresh) return { item: fresh, recycled: false };
  const wrong = pool.filter(x => state.done[x.id] && !state.done[x.id].ok);
  const sorted = (wrong.length ? wrong : pool).slice().sort((a, b) => (state.done[a.id].date < state.done[b.id].date ? -1 : 1));
  return { item: sorted[0], recycled: true };
}
function recordAnswer(item, ok, src = 'practice') {
  const prev = state.done[item.id];
  state.done[item.id] = { ok, date: today(), n: (prev?.n || 0) + 1 };
  const key = item.id;
  if (!ok) {
    const m = state.mistakes[key];
    if (m && !m.fixed) m.n = (m.n || 1) + 1;
    else state.mistakes[key] = { key, skill: item.skill, itemId: item.id, src, type: item.tag || 'detail', date: today(), fixed: false, n: 1 };
  } else if (state.mistakes[key] && !state.mistakes[key].fixed) {
    state.mistakes[key].fixed = true; state.mistakes[key].fixedDate = today();
    toast('Mistake fixed ✓');
  }
}

// One listening or reading question in practice mode (explanations, replay, transcript).
function practiceItem(item, { title, back, onNext, note = '' }) {
  let picked = null, answered = false, cur = -1, playing = false;
  const isL = item.skill === 'listening';
  const mode = enMode(); const en = item.en || null;
  let showEn = mode === 'lots', showWhy = mode === 'lots';
  const tip = tipCard(item.tag);
  const lvlChip = `<span class="chip">${item.lvl}</span>${isL ? `<span class="chip">${{ qc: 'Quebec voice', fr: 'France voice', mix: 'Mixed voices' }[item.acc] || ''}</span>` : `<span class="chip">${esc(item.kind || '')}${KIND_EN[item.kind] ? ` (${KIND_EN[item.kind]})` : ''}</span>`}<span class="chip">${esc(TAGS[item.tag] || '')}</span>`;
  const E = (s, cls) => showEn ? enHtml(s, cls) : '';
  const draw = () => {
    const evSet = new Set(item.ev || []);
    const lines = isL ? item.lines.map((l, i) => `<div class="line ${i === cur ? 'now' : ''} ${answered && evSet.has(i) ? 'ev' : ''}" data-line="${i}"><span class="sp">${esc(l[0])}:</span>${esc(l[1])}${E(en?.lines?.[i])}</div>`).join('') : '';
    let text = '';
    if (!isL) {
      let t = esc(item.text);
      if (answered && item.ev) t = t.replace(esc(item.ev), `<mark class="ev">${esc(item.ev)}</mark>`);
      text = `<div class="text tapfr" lang="fr">${t}</div>${showEn && en?.text ? `<div class="text-en en" lang="en">${esc(en.text)}</div>` : ''}`;
    }
    const enBtn = en && mode !== 'none' ? `<button class="enbtn ${showEn ? 'on' : ''}" id="enT">${showEn ? 'Hide English' : 'Show English'}</button>` : '';
    render(title, `
      ${note}${tip}
      <div class="skillhead" data-k="${item.skill}"><span class="dot"></span><b>${isL ? 'Listening' : 'Reading'}</b><span class="grow"></span>${enBtn}</div>
      <div class="row" style="margin-bottom:6px">${lvlChip}</div>
      ${item.title ? `<h3 style="margin:4px 0">${esc(item.title)}</h3>` : ''}
      ${text}
      ${isL ? `<div class="player">
        <button id="play" class="primary" data-item="${item.id}">${playing ? '■ Stop' : '▶ Play'}</button>
        <button id="prev" title="Back one sentence" aria-label="Back one sentence">⏮</button>
        <button id="again" title="Replay this sentence" aria-label="Replay this sentence">🔁</button>
        <button id="nextL" title="Forward one sentence" aria-label="Forward one sentence">⏭</button>
        <select id="rate" style="width:auto" aria-label="Voice speed">${[0.7, 0.8, 0.9, 1, 1.1].map(r => `<option value="${r}" ${r === state.settings.rate ? 'selected' : ''}>${r}×</option>`).join('')}</select>
      </div><div class="small muted">Press ▶ to listen. ⏮ ⏭ jump one sentence, 🔁 replays it. Slower speed = easier.</div>` : ''}
      <div class="card" style="margin-top:10px"><b lang="fr" class="tapfr">${esc(item.q)}</b>${E(en?.q)}
      <div class="small muted" style="margin-top:4px">Pick one answer, then press Check.</div>
      <div class="choices">${item.ch.map((c, i) => {
        let cls = '';
        if (answered) cls = i === item.a ? 'right' : i === picked ? 'wrong' : '';
        else if (i === picked) cls = 'sel';
        return `<button class="choice ${cls}" data-ch="${i}" ${answered ? 'disabled' : ''}><span>${'ABCD'[i]}. ${esc(c)}${E(en?.ch?.[i])}</span></button>${answered && showWhy ? `<div class="why">${i === item.a ? '<b>✓ Right:</b> ' : ''}${esc(item.why[i])}</div>` : ''}`;
      }).join('')}</div>
      ${answered ? '' : `<button class="primary wide" id="check" ${picked == null ? 'disabled' : ''}>Check answer</button>`}
      </div>
      ${isL ? `<div class="transcript ${answered ? '' : 'blur'}" id="tr"><div class="lines tapfr" lang="fr">${lines}</div><div class="cover">Tap to show the words (transcript)</div></div>` : ''}
    `, { back });
    if (answered) {
      const ok = picked === item.a;
      const bar = document.createElement('div');
      bar.className = 'fbar ' + (ok ? 'good' : 'badf'); bar.setAttribute('role', 'status');
      bar.innerHTML = `<div class="in"><div class="msg">${ok ? '✓ Correct!' : `✗ Not quite. The answer is ${'ABCD'[item.a]}.`}</div>${ok ? '' : '<div class="small" style="margin:-4px 0 8px">Saved in your mistake notebook to practise again.</div>'}<div class="row">${showWhy ? '' : '<button id="why">Why?</button>'}<button class="primary" id="next">Next ›</button></div></div>`;
      document.body.appendChild(bar); document.body.classList.add('hasbar');
    }
    wire();
  };
  const playFrom = async (from, to) => {
    playing = true; draw();
    await playLines(item, from, to ?? item.lines.length - 1, { rate: state.settings.rate, onLine: i => { if (i >= 0) cur = i; highlight(); } });
    playing = false; const p = $('#play'); if (p && view.contains(p) && p.dataset.item === item.id) p.textContent = '▶ Play';
  };
  const highlight = () => view.querySelectorAll('.line').forEach(el => el.classList.toggle('now', Number(el.dataset.line) === cur));
  const wire = () => {
    view.querySelectorAll('[data-ch]').forEach(b => b.onclick = () => { picked = Number(b.dataset.ch); draw(); });
    const ck = $('#check'); if (ck) ck.onclick = () => { answered = true; stop(); playing = false; recordAnswer(item, picked === item.a); bump(item.skill); markBlocks(); save(); draw(); };
    const nx = $('#next'); if (nx) nx.onclick = () => { stop(); onNext(); };
    const wy = $('#why'); if (wy) wy.onclick = () => { showWhy = true; draw(); view.querySelector('.choice.right')?.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
    const et = $('#enT'); if (et) et.onclick = () => { showEn = !showEn; draw(); };
    if (!isL) return;
    $('#play').onclick = () => { if (playing) { stop(); playing = false; draw(); } else playFrom(cur < 0 || cur >= item.lines.length - 1 ? 0 : cur); };
    $('#prev').onclick = () => playFrom(Math.max(0, cur - 1), Math.max(0, cur - 1));
    $('#again').onclick = () => playFrom(Math.max(0, cur), Math.max(0, cur));
    $('#nextL').onclick = () => { const n = Math.min(item.lines.length - 1, cur + 1); playFrom(n, n); };
    $('#rate').onchange = e => { state.settings.rate = Number(e.target.value); save(); };
    const tr = $('#tr'); tr.onclick = () => tr.classList.remove('blur');
  };
  onLeave(stop);
  draw();
}

function screenPool(skill) {
  const pool = practicePool(skill === 'listening' ? C.listening : C.reading);
  const go = () => {
    const { item, recycled } = nextItem(pool);
    const note = recycled ? `<div class="note">You've done every ${skill} question in this batch. These are repeats (wrong ones first) until the next content batch is added.</div>` : '';
    const c = dayRec().counts[skill] || 0;
    practiceItem(item, { title: `${skill === 'listening' ? 'Listening' : 'Reading'} · ${c} today`, back: '#/practice', onNext: go, note });
  };
  go();
}

// ---------------- Mistake notebook ----------------
function screenMistakes() {
  const open = Object.values(state.mistakes).filter(m => !m.fixed && C.byId[m.itemId]);
  const fixed = Object.values(state.mistakes).filter(m => m.fixed).length;
  const groups = {};
  for (const m of open) { const k = m.skill + '|' + m.type; (groups[k] ||= []).push(m); }
  const sorted = Object.entries(groups).sort((a, b) => b[1].length - a[1].length);
  let html = `<div class="card"><div class="spread"><div><b>${open.length}</b> to fix</div><div class="ok"><b>${fixed}</b> fixed</div></div><p class="small muted" style="margin:6px 0 0">A mistake is marked fixed when you answer it right later. Start with the biggest group.</p></div>`;
  if (!sorted.length) html += `<div class="card center muted">No open mistakes. 🎉</div>`;
  sorted.forEach(([k, list], idx) => {
    const [skill, type] = k.split('|');
    html += `<div class="card"><div class="spread"><div><b>${skill === 'listening' ? '🎧' : '📖'} ${esc(TAGS[type] || type)}</b><div class="small muted">${list.length} question${list.length > 1 ? 's' : ''}${idx === 0 ? ' · biggest group, fix first' : ''}</div></div><a class="btn ${idx === 0 ? 'primary' : ''}" href="#/fix/${skill}/${type}">Practise</a></div></div>`;
  });
  html += `<a class="btn wide" href="#/fix/all/all">Practise only my mistakes (all)</a>`;
  render('Mistake notebook', html, { back: '#/practice', tab: 'practice' });
}
function screenFix(skill, type) {
  const list = Object.values(state.mistakes).filter(m => !m.fixed && C.byId[m.itemId] && (skill === 'all' || (m.skill === skill && m.type === type)))
    .sort((a, b) => (a.date < b.date ? -1 : 1)).map(m => C.byId[m.itemId]);
  let i = 0;
  const go = () => {
    if (i >= list.length) { render('Mistakes', `<div class="card center"><div class="big">✓</div><p>Group finished.</p></div><a class="btn primary wide" href="#/mistakes">Back to notebook</a>`, { back: '#/mistakes' }); return; }
    const item = list[i++];
    practiceItem(item, { title: `Fixing mistakes · ${i}/${list.length}`, back: '#/mistakes', onNext: go });
  };
  go();
}

// ---------------- Speaking phrase drills ----------------
function screenSpeaking(taskId) {
  const tasks = C.speaking.tasks;
  const task = tasks.find(t => t.id === taskId) || tasks[0];
  const order = task.phrases.slice().sort((a, b) => (state.phrases[a.id]?.ok ? 1 : 0) - (state.phrases[b.id]?.ok ? 1 : 0) || ((state.phrases[a.id]?.date || '') < (state.phrases[b.id]?.date || '') ? -1 : 1));
  let i = 0, off = null;
  const draw = () => {
    const p = order[i % order.length]; const c = dayRec().counts.speaking || 0; if (off) off();
    render('Speaking phrases', `${V2.speakTabs('speaking')}
      <div class="tabs2">${tasks.map(t => `<button class="${t.id === task.id ? 'on' : ''}" data-task="${t.id}">${esc(t.short)}</button>`).join('')}</div>
      <div class="card"><b>${esc(task.name)}</b><div class="small muted">${esc(task.info)}</div>
        ${task.model ? `<details style="margin-top:8px"><summary>Model answer</summary><p><button class="ghost" data-say="${esc(task.model.fr)}">🔊</button> <span lang="fr" class="tapfr">${esc(task.model.fr)}</span></p><p class="small muted">${esc(task.model.en)}</p></details>` : ''}
      </div>
      <section class="learncard"><div class="zword tapfr" lang="fr">${esc(p.fr)}</div><div class="zen">${esc(p.en)}</div>${pronHtml(p.fr)}
        <div class="row hearrow"><button class="primary" id="hear">🔊 Listen</button><button id="slow">🐢 Slower</button></div>${speedHtml()}<div id="sp"></div>${wordByWord(p.fr)}</section>
      <div class="row"><button class="grow" id="again">↻ Again later</button><button class="primary grow" id="ok">✓ Got it</button></div>
      <p class="center small muted">${c} practised today, phrase ${(i % order.length) + 1} of ${order.length}</p>`, { back: '#/practice', tab: 'practice' });
    const say = (t, r) => { stop(); speak(t, { rate: r }); };
    view.querySelectorAll('[data-say]').forEach(b => b.onclick = () => say(b.dataset.say, state.settings.rate));
    $('#hear').onclick = () => say(p.fr, state.settings.rate); $('#slow').onclick = () => say(p.fr, .6);
    view.querySelectorAll('[data-task]').forEach(b => b.onclick = () => { location.hash = '#/speaking/' + b.dataset.task; });
    V2.wireTabs(); wireWords(view); off = speakPanel($('#sp'), p);
    const next = ok => { stop(); state.phrases[p.id] = { ok, date: today() }; bump('speaking'); markBlocks(); save(); i++; draw(); };
    $('#ok').onclick = () => next(true);
    $('#again').onclick = () => next(false);
  };
  onLeave(() => { stop(); if (off) off(); });
  draw();
}

// ---------------- Writing ----------------
function screenWriting(taskId, promptId) {
  const tasks = C.writing.tasks;
  const task = tasks.find(t => t.id === taskId) || tasks[0];
  const k = (daysBetween(state.createdAt, today()) + 0) % task.prompts.length;
  const prompt = task.prompts.find(p => p.id === promptId) || task.prompts[Math.abs(k)];
  const draftKey = 'draft-' + task.id + '-' + prompt.id;
  const draft = localStorage.getItem(draftKey) || '';
  render('Writing', `
    <div class="tabs2">${tasks.map(t => `<button class="${t.id === task.id ? 'on' : ''}" data-task="${t.id}">${esc(t.short)}</button>`).join('')}</div>
    <div class="card"><b>${esc(task.name)}</b> <span class="chip">${task.min}–${task.max} words</span>
      <p style="margin:8px 0 0" lang="fr" class="tapfr">${esc(prompt.fr)}</p><p class="small muted" style="margin:4px 0 0">${esc(prompt.en)}</p>
      <label class="small muted" style="display:block;margin-top:10px">Choose another topic<select id="topic">${task.prompts.map((p, i) => `<option value="${p.id}" ${p === prompt ? 'selected' : ''}>${i + 1}. ${esc(p.en)}</option>`).join('')}</select></label></div>
    <textarea id="txt" lang="fr" spellcheck="false" autocapitalize="sentences" placeholder="Écrivez ici…">${esc(draft)}</textarea>
    <div class="counter" id="cnt"></div>
    ${V2.writingHelpHtml(task.id)}
    <div class="card" style="margin-top:10px"><b>Self-check</b>${C.writing.checklist[task.id].map((c, i) => `<label class="check"><input type="checkbox" data-c="${i}"> <span>${esc(c)}</span></label>`).join('')}</div>
    <button class="primary wide" id="save">Save this text</button>
    ${state.writings.filter(w => w.task === task.id).length ? `<details style="margin-top:12px"><summary>My saved texts (${state.writings.filter(w => w.task === task.id).length})</summary>${state.writings.filter(w => w.task === task.id).slice(-5).reverse().map(w => `<div class="card small"><div class="muted">${w.date} · ${w.words} words</div><div style="white-space:pre-wrap">${esc(w.text)}</div></div>`).join('')}</details>` : ''}
  `, { back: '#/practice', tab: 'practice' });
  view.querySelectorAll('[data-task]').forEach(b => b.onclick = () => { location.hash = '#/writing/' + b.dataset.task; });
  $('#topic').onchange = e => { location.hash = `#/writing/${task.id}/${e.target.value}`; };
  const ta = $('#txt'), cnt = $('#cnt');
  const upd = () => {
    const n = wc(ta.value);
    cnt.textContent = `${n} words · aim for ${task.min}–${task.max}` + (n && n < task.min ? ` · ${task.min - n} more needed` : n > task.max ? ` · ${n - task.max} too many` : '');
    cnt.className = 'counter ' + (n < task.min ? 'low' : n > task.max ? 'high' : 'okc');
    localStorage.setItem(draftKey, ta.value);
  };
  ta.oninput = upd; upd();
  V2.wireWritingHelp(ta);
  $('#save').onclick = () => {
    const n = wc(ta.value); if (n < 10) { toast('Write a bit more first.'); return; }
    state.writings.push({ id: Date.now().toString(36), date: today(), task: task.id, prompt: prompt.id, text: ta.value, words: n });
    state.writings = state.writings.slice(-60);
    bump('writing'); markBlocks(); save();
    localStorage.removeItem(draftKey);
    toast('Saved ✓'); location.hash = '#/today';
  };
}

// ---------------- Placement test ----------------
function screenPlacement() {
  const P = C.placement;
  const items = [...P.listening.map(x => ({ ...x, skill: 'listening' })), ...P.reading.map(x => ({ ...x, skill: 'reading' }))];
  let i = -1; const res = [];
  const self = { writing: [], speaking: [] };
  const step = () => {
    i++;
    if (i < items.length) return question(items[i]);
    if (i === items.length) return selfCheck();
  };
  const intro = () => render('Placement test', `<div class="card"><h2>About 15 minutes</h2><p>${P.listening.length} listening and ${P.reading.length} reading questions, from easy to harder, then a few yes/no questions about writing and speaking.</p><p class="muted small">No explanations until the end. It's fine to guess. This only sets your starting point.</p><button class="primary wide" id="go">Start</button></div>`, { back: '#/today' });
  const question = it => {
    let picked = null, played = false;
    const draw = () => {
      render(`Placement · ${i + 1}/${items.length}`, `
        <div class="row" style="margin-bottom:6px"><span class="chip">${it.skill === 'listening' ? '🎧 Listening' : '📖 Reading'}</span></div>
        ${it.skill === 'reading' ? `<div class="text">${esc(it.text)}</div>` : `<button class="primary wide" id="play">${played ? '🔁 Play again' : '▶ Play'}</button>`}
        <div class="card" style="margin-top:10px"><b>${esc(it.q)}</b><div class="choices">${it.ch.map((c, k) => `<button class="choice ${k === picked ? 'sel' : ''}" data-ch="${k}">${'ABCD'[k]}. ${esc(c)}</button>`).join('')}</div>
        <button class="primary wide" id="nx" ${picked == null ? 'disabled' : ''}>Next ›</button></div>`, { back: '#/today' });
      const pl = $('#play'); if (pl) pl.onclick = async () => { played = true; pl.textContent = '…'; const me = i; await playLines(it, 0, it.lines.length - 1, { rate: 0.9 }); if (me === i) draw(); };
      view.querySelectorAll('[data-ch]').forEach(b => b.onclick = () => { picked = Number(b.dataset.ch); draw(); });
      $('#nx').onclick = () => { stop(); res.push({ skill: it.skill, lvl: it.lvl, ok: picked === it.a }); step(); };
    };
    draw();
  };
  const selfCheck = () => {
    render('Placement · writing & speaking', `
      <div class="card"><b>Writing — can you already…</b>${P.selfWriting.map((q, k) => `<label class="check"><input type="checkbox" data-w="${k}"> <span>${esc(q)}</span></label>`).join('')}</div>
      <div class="card"><b>Speaking — can you already…</b>${P.selfSpeaking.map((q, k) => `<label class="check"><input type="checkbox" data-s="${k}"> <span>${esc(q)}</span></label>`).join('')}</div>
      <button class="primary wide" id="fin">See my starting level</button>`, { back: '#/today' });
    $('#fin').onclick = () => {
      const w = view.querySelectorAll('[data-w]:checked').length, s = view.querySelectorAll('[data-s]:checked').length;
      const to20 = n => [2, 4, 5, 6, 7][Math.min(n, 4)];
      const L = estimateFromLevels(res.filter(r => r.skill === 'listening'));
      const R = estimateFromLevels(res.filter(r => r.skill === 'reading'));
      state.placement = { date: today(), listening: L, reading: R, writing: to20(w), speaking: to20(s) };
      save(); results();
    };
  };
  const results = () => {
    const p = state.placement;
    render('Your starting level', `<div class="card"><table class="sc"><tr><th>Skill</th><th>Estimate</th><th>NCLC</th></tr>
      ${['listening', 'reading', 'writing', 'speaking'].map(k => `<tr><td>${k[0].toUpperCase() + k.slice(1)}</td><td>${p[k]} / ${MAX[k]}</td><td>${nclcLabel(nclc(k, p[k]))}</td></tr>`).join('')}</table>
      <p class="small muted">This is a rough estimate from a short test. Your weekly mock tests will replace it with real scores.</p></div>
      <div class="card"><b>Review</b><ul class="list">${items.map((it, k) => `<li class="small">${res[k].ok ? '<span class="ok">✓</span>' : '<span class="bad">✗</span>'} ${esc(it.q)} — <b>${esc(it.ch[it.a])}</b><div class="muted">${esc(it.why[it.a])}</div></li>`).join('')}</ul></div>
      <a class="btn primary wide" href="#/today">Go to today's plan</a>`, { back: '#/today' });
  };
  intro(); $('#go').onclick = step;
}

// ---------------- Mock tests ----------------
const SECTIONS = {
  listening: { name: 'Listening', mins: 35 },
  reading: { name: 'Reading', mins: 60 },
  writing: { name: 'Writing', mins: 60 },
  speaking: { name: 'Speaking', mins: 12 },
};
function currentAttempt() {
  const list = Object.entries(state.mocks).sort((a, b) => (a[1].date < b[1].date ? 1 : -1));
  const open = list.find(([, m]) => !(m.listening != null && m.reading != null && m.wDone && m.sDone) && daysBetween(m.date, today()) < 7);
  return open ? open[0] : null;
}
function pickMock() {
  const taken = new Set(Object.values(state.mocks).map(m => m.mockId));
  const fresh = C.mocks.find(m => !taken.has(m.id));
  if (fresh) return { mock: fresh, repeat: false };
  const lastUse = id => Object.values(state.mocks).filter(m => m.mockId === id).map(m => m.date).sort().pop() || '';
  return { mock: C.mocks.slice().sort((a, b) => (lastUse(a.id) < lastUse(b.id) ? -1 : 1))[0], repeat: true };
}
function screenMock() {
  if (state.activeMock) { location.hash = '#/mockrun'; return; }
  let aid = currentAttempt();
  const past = Object.entries(state.mocks).sort((a, b) => (a[1].date < b[1].date ? 1 : -1));
  let html = '';
  if (!aid) {
    const { mock, repeat } = pickMock();
    html += `<div class="card"><h2>Weekly mock test</h2><p>Real TCF Canada timing: listening 35 min (39 questions), reading 60 min (39 questions), writing 60 min (3 tasks), speaking 12 min (3 tasks). You can do the sections on different days of the same week.</p>
      <p class="small muted">No going back to earlier questions. Listening plays only once.</p>
      ${repeat ? `<div class="note">You've taken every mock in the app. This one (${esc(mock.name)}) is a repeat until the next content batch arrives.</div>` : ''}
      <button class="primary wide" id="newMock">Start ${esc(mock.name)}</button></div>`;
  } else {
    const m = state.mocks[aid]; const mock = C.mocks.find(x => x.id === m.mockId);
    html += `<div class="card"><h2>${esc(mock?.name || 'Mock')} <span class="chip">started ${m.date}</span></h2>
      ${Object.entries(SECTIONS).map(([k, s]) => {
        const done = k === 'writing' ? m.wDone : k === 'speaking' ? m.sDone : m[k] != null;
        const score = m[k] != null ? `${m[k]}/${MAX[k]} · NCLC ${nclcLabel(nclc(k, m[k]))}` : done ? 'enter score' : `${s.mins} min`;
        return `<div class="block ${done && m[k] != null ? 'done' : ''}"><span class="grow"><b>${s.name}</b><span class="small muted">${score}</span></span>${!done ? `<button class="primary" data-sec="${k}">Start</button>` : (k === 'writing' || k === 'speaking') ? `<a class="btn" href="#/mockscore/${aid}/${k}">${m[k] != null ? 'Edit' : 'Enter /20'}</a>` : `<a class="btn" href="#/mockreview/${aid}/${k}">Review</a>`}</div>`;
      }).join('')}</div>`;
  }
  if (past.length) html += `<div class="card"><h3 style="margin-top:0">Past mocks</h3><table class="sc"><tr><th>Date</th><th>L</th><th>R</th><th>W</th><th>S</th></tr>${past.map(([id, m]) => `<tr><td>${m.date}</td>${['listening', 'reading', 'writing', 'speaking'].map(k => `<td>${m[k] ?? '—'}${m[k] != null ? `<div class="small muted">N${nclcLabel(nclc(k, m[k]))}</div>` : ''}</td>`).join('')}</tr>`).join('')}</table></div>`;
  render('Mock test', html, { back: '#/practice', tab: 'practice' });
  const nm = $('#newMock');
  if (nm) nm.onclick = () => {
    const { mock } = pickMock(); const id = 'A' + Date.now().toString(36);
    state.mocks[id] = { mockId: mock.id, date: today() }; save(); screenMock();
  };
  view.querySelectorAll('[data-sec]').forEach(b => b.onclick = () => {
    const sec = b.dataset.sec;
    if (!confirm(`Start ${SECTIONS[sec].name}? The ${SECTIONS[sec].mins}-minute timer starts now and you can't go back to earlier questions.`)) return;
    state.activeMock = { aid, section: sec, idx: 0, answers: [], start: Date.now(), end: Date.now() + SECTIONS[sec].mins * 60000, played: false, texts: ['', '', ''] };
    save(); location.hash = '#/mockrun';
  });
}

function screenMockRun() {
  const A = state.activeMock;
  if (!A) { location.hash = '#/mock'; return; }
  const m = state.mocks[A.aid]; const mock = C.mocks.find(x => x.id === m.mockId);
  const sec = A.section;
  let tick;
  const timerHtml = () => `<span class="timer" id="timer"></span>`;
  const startTimer = onEnd => {
    const t = () => { const left = (A.end - Date.now()) / 1000; const el = $('#timer'); if (el) { el.textContent = '⏱ ' + fmtTime(left); el.classList.toggle('low', left < 300); } if (left <= 0) { clearInterval(tick); onEnd(); } };
    tick = setInterval(t, 1000); t(); onLeave(() => clearInterval(tick));
  };
  if (sec === 'listening' || sec === 'reading') {
    const items = mock[sec];
    const finish = () => {
      clearInterval(tick); stop();
      while (A.answers.length < items.length) A.answers.push(null);
      m[sec] = mockScore(items, A.answers); m[sec[0] + 'Ans'] = A.answers; m[sec + 'Date'] = today();
      // Wrong mock answers go to the mistake notebook; mock answers don't count as practice.
      items.forEach((it, k) => { if (A.answers[k] !== it.a) { const had = state.done[it.id]; recordAnswer(it, false, 'mock'); if (had) state.done[it.id] = had; else delete state.done[it.id]; } });
      dayRec().blocks[m.listening != null && m.reading != null ? 'mockLR' : 'mockPart'] = true;
      state.activeMock = null; save(); location.hash = `#/mockreview/${A.aid}/${sec}`;
    };
    const draw = () => {
      if (A.idx >= items.length) return finish();
      const it = items[A.idx]; let picked = A.answers[A.idx] ?? null;
      render(`${SECTIONS[sec].name} · ${A.idx + 1}/39`, `
        <div class="spread" style="margin-bottom:8px"><span class="chip">${it.lvl} · ${POINTS[it.lvl]} pts</span>${timerHtml()}</div>
        ${sec === 'reading' ? `${it.title ? `<h3 style="margin:4px 0">${esc(it.title)}</h3>` : ''}<div class="text">${esc(it.text)}</div>` : `<button class="primary wide" id="play" ${A.played ? 'disabled' : ''}>${A.played ? 'Played (once only)' : '▶ Play — once only'}</button>`}
        <div class="card" style="margin-top:10px"><b>${esc(it.q)}</b><div class="choices">${it.ch.map((c, k) => `<button class="choice ${k === picked ? 'sel' : ''}" data-ch="${k}">${'ABCD'[k]}. ${esc(c)}</button>`).join('')}</div>
        <button class="primary wide" id="nx" ${picked == null ? 'disabled' : ''}>Confirm and go to next ›</button>
        <button class="ghost wide small" id="skip">Skip (counts as wrong)</button></div>
        <button class="ghost wide small muted" id="end">End this section now</button>`, { back: null });
      const pl = $('#play');
      if (pl) pl.onclick = async () => { A.played = true; save(); pl.disabled = true; pl.textContent = '🔊 Playing…'; const me = A.idx; await playLines(it, 0, it.lines.length - 1, { rate: 1 }); if (me === A.idx && $('#play')) $('#play').textContent = 'Played (once only)'; };
      view.querySelectorAll('[data-ch]').forEach(b => b.onclick = () => { picked = Number(b.dataset.ch); view.querySelectorAll('[data-ch]').forEach(x => x.classList.toggle('sel', Number(x.dataset.ch) === picked)); $('#nx').disabled = false; });
      const adv = val => { stop(); A.answers[A.idx] = val; A.idx++; A.played = false; save(); draw(); };
      $('#nx').onclick = () => adv(picked);
      $('#skip').onclick = () => adv(null);
      $('#end').onclick = () => { if (confirm('End the section? Unanswered questions count as wrong.')) finish(); };
    };
    startTimer(finish); draw();
  } else if (sec === 'writing') {
    const W = mock.writing;
    const finish = () => {
      clearInterval(tick);
      m.wTexts = A.texts.slice(); m.wDone = true; m.writingDate = today();
      state.writings.push(...A.texts.map((t, k) => ({ id: Date.now().toString(36) + k, date: today(), task: W[k].task, prompt: 'mock', text: t, words: wc(t) })));
      dayRec().blocks.mockPart = true;
      state.activeMock = null; save(); location.hash = `#/mockscore/${A.aid}/writing`;
    };
    render('Mock · Writing', `
      <div class="spread" style="margin-bottom:8px"><span class="small muted">3 tasks · 60 min total</span>${timerHtml()}</div>
      ${W.map((t, k) => `<div class="card"><b>Task ${k + 1}</b> <span class="chip">${t.min}–${t.max} words</span><p style="margin:6px 0">${esc(t.fr)}</p><p class="small muted" style="margin:0 0 6px">${esc(t.en)}</p>
        <textarea data-t="${k}" lang="fr" spellcheck="false">${esc(A.texts[k])}</textarea><div class="counter" data-cn="${k}"></div></div>`).join('')}
      <button class="primary wide" id="fin">Finish writing</button>`);
    const upd = (k, ta) => { const n = wc(ta.value), t = W[k]; const el = view.querySelector(`[data-cn="${k}"]`); el.textContent = `${n} words · ${t.min}–${t.max}`; el.className = 'counter ' + (n < t.min ? 'low' : n > t.max ? 'high' : 'okc'); };
    view.querySelectorAll('[data-t]').forEach(ta => { const k = Number(ta.dataset.t); upd(k, ta); ta.oninput = () => { A.texts[k] = ta.value; upd(k, ta); clearTimeout(ta._s); ta._s = setTimeout(save, 1500); }; });
    $('#fin').onclick = () => { if (confirm('Finish the writing section?')) finish(); };
    startTimer(finish);
  } else if (sec === 'speaking') {
    const S = mock.speaking;
    const finish = () => { clearInterval(tick); m.sDone = true; m.speakingDate = today(); dayRec().blocks.mockPart = true; state.activeMock = null; save(); location.hash = `#/mockscore/${A.aid}/speaking`; };
    const forClaude = `TCF Canada speaking mock — please be my examiner (serious mode) and mark me out of 20 at the end.\n\nTask 1 (2 min, no prep): ${S[0].fr}\nTask 2 (5 min 30 s incl. 2 min prep, role-play): ${S[1].fr}\nTask 3 (4 min 30 s, no prep, opinion): ${S[2].fr}`;
    render('Mock · Speaking', `
      <div class="spread" style="margin-bottom:8px"><span class="small muted">12 min total</span>${timerHtml()}</div>
      <div class="note">Do this part on a voice call with Claude, or record your answers here and listen to them afterwards. For the call: copy the tasks, start the call, paste them, and Claude plays the examiner. Afterwards, type Claude's mark out of 20 into the app.</div>
      <button class="wide" id="cp">📋 Copy the 3 tasks for Claude</button>
      ${S.map((t, k) => `<div class="card"><b>Task ${k + 1}</b> <span class="chip">${esc(t.time)}</span><p style="margin:6px 0">${esc(t.fr)}</p><p class="small muted" style="margin:0">${esc(t.en)}</p><div data-rb="${k}" style="margin-top:10px"></div></div>`).join('')}
      <button class="primary wide" id="fin">I've finished speaking</button>`);
    $('#cp').onclick = () => copy(forClaude);
    view.querySelectorAll('[data-rb]').forEach(b => onLeave(recordBox(b, { kind: 'mock', prompt: S[b.dataset.rb].fr, max: [120, 330, 270][b.dataset.rb] })));
    $('#fin').onclick = finish;
    startTimer(() => toast('Time is up for speaking.'));
  }
}

function screenMockReview(aid, sec) {
  const m = state.mocks[aid]; if (!m) { location.hash = '#/mock'; return; }
  const mock = C.mocks.find(x => x.id === m.mockId); const items = mock[sec]; const ans = m[sec[0] + 'Ans'] || [];
  const score = m[sec]; const n = nclc(sec, score);
  const right = items.filter((it, k) => ans[k] === it.a).length;
  render(`${SECTIONS[sec].name} result`, `
    <div class="card center"><div class="big">${score} / 699</div><div>NCLC <b>${nclcLabel(n)}</b> · ${right}/39 right</div>
      <div class="small muted">NCLC 5 needs ${TARGET[sec][5]} · NCLC 7 needs ${TARGET[sec][7]}</div></div>
    <div class="card"><b>Review</b><ul class="list">${items.map((it, k) => {
      const ok = ans[k] === it.a;
      return `<li><div>${ok ? '<span class="ok">✓</span>' : '<span class="bad">✗</span>'} <b>${k + 1}.</b> <span class="chip">${it.lvl}</span> ${esc(it.q)}</div>
        <div class="small">Your answer: ${ans[k] == null ? '—' : esc(it.ch[ans[k]])}${ok ? '' : ` · Right: <b>${esc(it.ch[it.a])}</b>`}</div>
        <details class="small"><summary>Why</summary>${it.ch.map((c, i) => `<div class="why">${'ABCD'[i]}. ${i === it.a ? '<b>✓</b> ' : ''}${esc(it.why[i])}</div>`).join('')}
        ${sec === 'listening' ? `<div class="transcript"><div class="lines tapfr" lang="fr">${it.lines.map((l, i) => `<div class="line ${(it.ev || []).includes(i) ? 'ev' : ''}"><span class="sp">${esc(l[0])}:</span>${esc(l[1])}</div>`).join('')}</div></div>` : `<div class="text tapfr" lang="fr">${esc(it.text).replace(esc(it.ev || '\u0000'), `<mark class="ev">${esc(it.ev)}</mark>`)}</div>`}</details></li>`;
    }).join('')}</ul></div>
    <a class="btn primary wide" href="#/mock">Back to mock test</a>`, { back: '#/mock' });
}

function screenMockScore(aid, sec) {
  const m = state.mocks[aid]; if (!m) { location.hash = '#/mock'; return; }
  const mock = C.mocks.find(x => x.id === m.mockId);
  const forClaude = sec === 'writing' && m.wTexts ? `Please mark my TCF Canada writing mock out of 20 (TCF criteria) and list my main mistakes.\n\n` + mock.writing.map((t, k) => `TASK ${k + 1} (${t.min}-${t.max} words): ${t.fr}\nMY ANSWER (${wc(m.wTexts[k])} words):\n${m.wTexts[k]}`).join('\n\n') : '';
  render(`${SECTIONS[sec].name} score`, `
    ${sec === 'writing' ? `<div class="card"><p>Send your 3 texts to Claude for marking, then type the mark out of 20 here.</p><button class="wide" id="cp">📋 Copy my 3 texts for Claude</button></div>` : `<div class="card"><p>Type the mark out of 20 that Claude gave you on the voice call.</p></div>`}
    <div class="card"><label>Mark out of 20<input type="number" id="sc" min="0" max="20" step="1" inputmode="numeric" value="${m[sec] ?? ''}"></label>
    <p class="small muted">NCLC 5 needs 6/20 · NCLC 7 needs 10/20.</p>
    <button class="primary wide" id="sv">Save mark</button></div>
    <a class="btn wide" href="#/mock">Later</a>`, { back: '#/mock' });
  const cp = $('#cp'); if (cp) cp.onclick = () => copy(forClaude);
  $('#sv').onclick = () => {
    const v = Number($('#sc').value);
    if ($('#sc').value === '' || isNaN(v) || v < 0 || v > 20) { toast('Enter a number from 0 to 20.'); return; }
    m[sec] = Math.round(v);
    if (m.wDone && m.sDone) dayRec().blocks.mockWS = true;
    save(); toast(`Saved: NCLC ${nclcLabel(nclc(sec, m[sec]))}`); location.hash = '#/mock';
  };
}

// ---------------- Progress ----------------
const latest = V2.latest;
function screenProgress() {
  const goal7 = monthThreeGoal();
  const bars = ['listening', 'reading', 'writing', 'speaking'].map(k => {
    const l = latest(k); const max = MAX[k];
    const pct = l ? Math.min(100, (l.score / max) * 100) : 0;
    const mk = lvl => `<span class="mk" style="left:${(TARGET[k][lvl] / max) * 100}%"><span>N${lvl}</span></span>`;
    const n = l ? nclc(k, l.score) : null;
    return `<div><div class="spread"><b>${k[0].toUpperCase() + k.slice(1)}</b><span>${l ? `${l.score}/${max} · NCLC <b class="${n >= (goal7 ? 7 : 5) ? 'ok' : ''}">${nclcLabel(n)}</b>` : '<span class="muted">no score yet</span>'}</span></div>
      <div class="bar"><i style="width:${pct}%"></i>${mk(5)}${mk(7)}</div>${l ? `<div class="small muted" style="margin:0 0 12px">${esc(l.src)}</div>` : ''}</div>`;
  }).join('');
  const last7 = [...Array(7)].map((_, k) => addDays(today(), -k));
  const acc = skill => {
    const vals = Object.entries(state.done).filter(([id, d]) => C.byId[id]?.skill === skill && last7.includes(d.date));
    return vals.length ? `${Math.round(vals.filter(([, d]) => d.ok).length / vals.length * 100)}% of ${vals.length}` : '—';
  };
  const weeks = daysBetween(state.createdAt, today()) / 7;
  const st = stage(), run = streak(); const week = last7.slice().reverse(); const inDay = d => Object.entries(state.days[d]?.counts || {}).reduce((a, [k, n]) => a + (k === 'feed' ? 0 : n), 0);
  const tile = (n, t) => `<div class="tile"><b>${n}</b><span>${t}</span></div>`;
  const miss = missedOpen().length;
  const ROUNDS = [['answer', 'Listen and answer'], ['pairs', 'Sound pairs'], ['dictation', 'Type what you hear'], ['test', 'Short timed test']];
  const scores = ROUNDS.map(([k, n]) => { const L = roundsOf(k); if (!L.length) return ''; const x = L[L.length - 1], f = L[0]; return `<li><a class="zrow" href="#/${k === 'test' ? 'quicktest' : k}"><span class="grow">${n}<span class="small muted sub">${L.length === 1 ? 'First time' : `${L.length} times, first score ${f.r} of ${f.of}`}</span></span><b>${x.r} of ${x.of}</b></a></li>`; }).join('');
  const exam = `<div class="card"><h2>Goal: NCLC ${goal7 ? '7' : '5'} in all 4 skills</h2>${bars}
      <div class="small muted">Lines mark NCLC 5 and 7. Scores come from your latest mock (or the placement test until then).</div></div>
    ${(() => { const cp = V2.checkpoint(); const w = V2.weakestSkill();
      return `<div class="card"><h3 style="margin-top:0">📍 Month-3 checkpoint</h3>${cp.status === 'wait' ? `<p class="small">In ${cp.daysLeft} days (after week 12) a full mock decides whether your goal moves up to NCLC 7.</p>` : cp.status === 'due' ? `<p class="small">Due now: take one full mock (all 4 parts).</p><a class="btn primary" href="#/mock">Mock test</a>` : `<p class="small">Mock of ${esc(cp.mock.date)}: ${['listening', 'reading', 'writing', 'speaking'].map(k => `${k[0].toUpperCase()} N${nclcLabel(cp.levels[k])}`).join(' · ')}</p><p class="${cp.all5 ? 'ok' : ''}"><b>${cp.all5 ? 'On track: goal is now NCLC 7 ⭐' : 'Goal stays NCLC 5 for now. Keep going!'}</b></p>`}
        ${w ? `<p class="small muted">Weakest skill right now: <b>${w}</b> (gets +10 min in the daily plan).</p>` : ''}</div>`; })()}
    <a class="btn wide" href="#/mock">Mock tests</a>
    <p class="center small"><a href="#/placement">Retake placement test</a></p>`;
  render('Progress', `<section class="lead"><h2>${run ? `${run} day${run > 1 ? 's' : ''} in a row` : 'Your week'}</h2>
      <div class="week">${week.map(d => { const on = dayCounts(d), some = inDay(d) > 0; return `<div class="${on ? 'on' : some ? 'some' : ''}"><i>${on ? '✓' : some ? '•' : ''}</i><span>${new Date(d + 'T12:00').toLocaleDateString('en-CA', { weekday: 'short' })}</span><span class="vh">${on ? 'done' : some ? 'started' : 'no practice'}</span></div>`; }).join('')}</div>
      <p class="small muted">A day gets a check when you finish 2 things from your plan. A missed day takes nothing away.</p></section>
    <div class="tiles4">${fromZero() ? tile(`${zeroDone()}<small> of ${zeroLessons().length}</small>`, 'lessons') : tile(Object.keys(state.grammar).length, 'grammar lessons')}${tile(Object.keys(state.cards).length, 'words in your cards')}${tile(Object.values(state.days).reduce((a, d) => a + (d.counts?.speaking || 0), 0), 'times you spoke')}${tile(state.writings.length, 'texts written')}</div>
    <section class="group"><h3>Your practice scores</h3>${scores ? `<ul class="rows">${scores}</ul>` : '<p class="muted">Your scores show up here after your first short practice.</p>'}</section>
    ${miss ? `<ul class="rows">${row('#/missed', '🔁', 'Words you miss', `${miss} on your list`, 'words')}</ul>` : ''}
    ${st < 2 ? pathCard(st) : ''}
    ${st < 2 ? '' : exam}
    <details class="later"><summary>More numbers</summary><div class="card"><table class="sc">
      <tr><td>Listening questions right, last 7 days</td><td>${acc('listening')}</td></tr>
      <tr><td>Reading questions right, last 7 days</td><td>${acc('reading')}</td></tr>
      <tr><td>Grammar lessons done</td><td>${Object.keys(state.grammar).length}</td></tr>
      <tr><td>Shadowing, last 7 days</td><td>${last7.reduce((a, d) => a + (state.shadow[d]?.mins || 0), 0)} min</td></tr>
      <tr><td>Open exam mistakes</td><td>${Object.values(state.mistakes).filter(m => !m.fixed).length}</td></tr>
      <tr><td>Weeks studying</td><td>${weeks.toFixed(1)}</td></tr></table></div></details>
    ${st < 2 ? `<details class="later"><summary>For later: exam scores</summary>${exam}</details>` : ''}`, { back: '#/settings', tab: 'settings' });
}
const monthThreeGoal = V2.monthThreeGoal;

// ---------------- Settings ----------------
function screenSettings() {
  const st = { off: 'Connecting…', 'signed-out': 'Signed out', 'signed-in': 'Signed in', syncing: 'Syncing…', synced: 'Synced ✓', offline: 'Offline — will sync when back online', error: 'Sync error' }[sync.status] || sync.status;
  render('More', `
    <ul class="rows">${row('#/progress', '🎯', 'My progress', 'Scores, streak and goal', 'mock')}${row('#/road', '📍', 'From zero to the exam', 'How long it takes, and what helped others', 'extra')}</ul>
    <div class="card"><h2>Account & sync</h2>
      ${!sync.enabled ? `<p class="small muted">Sync isn't set up yet (Firebase config missing). Your progress is saved on this device. Use Backup below.</p>` :
      sync.user ? `<p>${esc(sync.user.email)}<br><span class="small muted">${esc(st)}</span></p><div class="row"><button id="syncNow">Sync now</button><button id="out">Sign out</button></div>` :
      `<p class="small muted">${esc(st)}. Sign in to sync progress between iPhone, PC and laptop.</p>
       <input type="email" id="em" placeholder="Email" autocomplete="username" style="margin-bottom:8px">
       <input type="password" id="pw" placeholder="Password (6+ characters)" autocomplete="current-password" style="margin-bottom:8px">
       <div class="row"><button class="primary grow" id="in">Sign in</button><button class="grow" id="up">Create account</button></div>
       <p class="small"><a href="#" id="forgot">Forgot password?</a></p>`}
    </div>
    <div class="card"><h2>Backup</h2><div class="row"><button class="grow" id="bk">⬇︎ Download backup</button><label class="btn grow">⬆︎ Restore<input type="file" id="rs" accept="application/json,.json" hidden></label></div></div>
    <div class="card"><h2>Settings</h2>
      <label>My starting point<select id="pathSel"><option value="zero">I start from zero</option><option value="some">I already know some French (full plan)</option></select></label>
      <label style="display:block;margin-top:8px">Theme<select id="theme"><option value="auto">Evening (dark)</option><option value="light">Light</option></select></label>
      <label style="display:block;margin-top:8px">English help<select id="enh"><option value="auto">Auto (now: ${EN_LABEL[enMode()]}), less as your level goes up</option><option value="lots">Lots: English under every line</option><option value="some">Some: tap "Show English"</option><option value="none">None: French only</option></select></label>
      <p class="small muted" style="margin:4px 0 0">Mock tests are always French only, like the real exam.</p>
      <label style="display:block;margin-top:8px">Voice speed</label>${speedHtml(true)}
      <label style="display:block;margin-top:8px">New words per day<select id="npd">${[5, 8, 10, 12, 15, 20].map(r => `<option value="${r}">${r}</option>`).join('')}</select></label>
      <label style="display:block;margin-top:8px">Show how to say a word in<select id="pron"><option value="both">English letters and Nepali (नेपाली)</option><option value="ne">Nepali (नेपाली) only</option><option value="en">English letters only</option></select></label>
      ${hasTeachers() ? `<label style="display:block;margin-top:8px">Who speaks<select id="teach"><option value="w">Woman (Canada)</option><option value="m">Man (Canada)</option><option value="device">This device's own voice</option></select></label>
      <p class="small muted" style="margin:4px 0 0">The woman and the man are computer voices.</p>` : ''}
      <label style="display:block;margin-top:8px">Main voice<select id="acc"><option value="qc">Canada (Quebec), France if missing</option><option value="fr">France</option></select></label>
      <p class="small muted">Voices: Quebec ${hasVoice('qc') ? '✓' : '✗ (download a French (Canada) voice)'} · France ${hasVoice('fr') ? '✓' : '✗'}</p>
      <button class="ghost" id="testv">🔊 Test voices</button></div>
    <div class="card"><a href="#/real">Real French & useful links</a> · <a href="#/credits">Credits & licences</a><p class="small muted">TCF French v${VERSION} · ${C.listening.length} listening, ${C.reading.length} reading practice questions, ${C.mocks.length} mock test${C.mocks.length === 1 ? '' : 's'}, ${C.words.length} words.</p><button class="small" id="upd">Check for update</button></div>`, { tab: 'settings' });
  $('#pathSel').value = state.path === 'some' ? 'some' : 'zero'; $('#pathSel').onchange = e => { state.path = e.target.value; save(); toast('Your plan was updated ✓'); };
  $('#enh').value = state.settings.enHelp || 'auto'; $('#enh').onchange = e => { state.settings.enHelp = e.target.value; save(); screenSettings(); };
  $('#theme').value = state.settings.theme === 'light' ? 'light' : 'auto'; $('#npd').value = String(state.settings.newPerDay);
  $('#pron').value = state.settings.pron || 'both'; $('#pron').onchange = e => { state.settings.pron = e.target.value; save(); };
  $('#acc').value = state.settings.accent || 'qc'; $('#acc').onchange = e => { state.settings.accent = e.target.value; setMainAccent(e.target.value); save(); screenSettings(); };
  if ($('#teach')) { $('#teach').value = state.settings.teacher || 'w'; $('#teach').onchange = e => { state.settings.teacher = e.target.value; setTeacher(e.target.value); save(); screenSettings(); }; }
  $('#theme').onchange = e => { state.settings.theme = e.target.value; applyTheme(); save(); };
  $('#npd').onchange = e => { state.settings.newPerDay = Number(e.target.value); save(); };
  $('#testv').onclick = async () => { if (hasTeachers() && state.settings.teacher !== 'device') await speak('bonjour'); await speak('Bonjour, je suis la voix du Québec.', { accent: 'qc' }); await speak('Bonjour, je suis la voix de France.', { accent: 'fr' }); };
  $('#bk').onclick = exportBackup;
  $('#rs').onchange = async e => { const f = e.target.files[0]; if (!f) return; if (!confirm('Replace the progress on this device with this backup?')) return; try { await importBackup(f); toast('Restored ✓'); screenSettings(); } catch (err) { toast(err.message); } };
  $('#upd').onclick = async () => { const r = await navigator.serviceWorker?.getRegistration(); if (r) { await r.update(); toast('Checked. If there is a new version, the app loads it by itself in a moment.'); } else location.reload(); };
  const auth = async create => {
    const em = $('#em').value.trim(), pw = $('#pw').value;
    if (!em || pw.length < 6) { toast('Enter your email and a password of 6+ characters.'); return; }
    try { await signIn(em, pw, create); toast(create ? 'Account created ✓' : 'Signed in ✓'); }
    catch (e) { toast(({ 'auth/invalid-credential': 'Wrong email or password.', 'auth/email-already-in-use': 'That email already has an account. Sign in instead.', 'auth/network-request-failed': 'No internet connection.' })[e.code] || e.message); }
  };
  if ($('#in')) { $('#in').onclick = () => auth(false); $('#up').onclick = () => auth(true); $('#forgot').onclick = async e => { e.preventDefault(); const em = $('#em').value.trim(); if (!em) return toast('Type your email first.'); try { await resetPassword(em); toast('Reset email sent.'); } catch (x) { toast(x.message); } }; }
  if ($('#out')) { $('#out').onclick = async () => { await signOutUser(); }; $('#syncNow').onclick = () => pullRemote(); }
}

function screenCredits() {
  render('Credits & licences', `<div class="card small">${C.credits || ''}${V2.creditsV2()}</div>`, { back: '#/settings', tab: 'settings' });
}

function applyTheme() {
  const t = state.settings.theme;
  if (t === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.dataset.theme = t;
}

// ---------------- Router ----------------
const routes = {
  today: screenToday, words: screenWords, wordlist: screenWordList, practice: screenPractice,
  listening: () => screenPool('listening'), reading: () => screenPool('reading'),
  speaking: screenSpeaking, writing: screenWriting, mistakes: screenMistakes, fix: screenFix,
  placement: screenPlacement, mock: screenMock, mockrun: screenMockRun, mockreview: screenMockReview, mockscore: screenMockScore,
  progress: screenProgress, settings: screenSettings, credits: screenCredits,
  feed: screenFeed, build: screenBuild, scene: screenScene, ear: screenEar, challenge: screenChallenge, road: screenRoad,
  answer: screenAnswer, dictation: screenDictation, pairs: screenPairs, missed: screenMissed, firsttext: screenFirstText, quicktest: screenQuickTest,
  search: screenSearch, dictionary: screenDictionary, word: screenWord,
  zero: id => (id ? Z.screenZeroLesson(id) : Z.screenZero()),
  charts: screenCharts, grammar: V2.screenGrammar, lesson: V2.screenLesson, drills: DR.screenDrills, drill: DR.screenDrill,
  real: V2.screenReal, shadow: V2.screenShadow, repeat: V2.screenRepeat, questions: V2.screenQuestions, record: V2.screenRecord,
};
function route() {
  runCleanup();
  const [name, ...args] = (location.hash.replace(/^#\/?/, '') || 'today').split('/');
  if (state.activeMock && name !== 'mockrun') { location.hash = '#/mockrun'; return; }
  document.body.dataset.mode = name === 'mockrun' ? 'exam' : ''; document.body.classList.toggle('finding', name === 'search' || name === 'dictionary');
  (routes[name] || screenToday)(...args.map(decodeURIComponent));
  updateStreak();
}

async function boot() {
  applyTheme();
  view.innerHTML = '<p class="center muted" style="margin-top:40px">Loading…</p>';
  try {
    await loadContent();
    C.credits = await (await fetch('data/credits.html')).text();
  } catch (e) { view.innerHTML = `<div class="card">Could not load the study content. Connect to the internet once, then reopen the app.<br><span class="small muted">${esc(e.message)}</span></div>`; return; }
  addEventListener('hashchange', route);
  initTap(); initIcons(); initSearch(); setMainAccent(state.settings.accent); setPace(state.settings.pace); setTeacher(state.settings.teacher);
  document.addEventListener('click', e => {
    const b = e.target.closest?.('[data-teacher]'); if (!b) return;
    state.settings.teacher = b.dataset.teacher; setTeacher(b.dataset.teacher); save(); stop();
    document.querySelectorAll('[data-teacher]').forEach(x => x.setAttribute('aria-pressed', x.dataset.teacher === b.dataset.teacher)); if ($('#teach')) $('#teach').value = b.dataset.teacher;
    document.getElementById('hear')?.click();
  });
  document.addEventListener('change', e => { if (!e.target.matches('[data-pace]')) return; state.settings.pace = Number(e.target.value); setPace(state.settings.pace); save(); document.getElementById('hear')?.click(); });
  onSync(() => { if (location.hash.startsWith('#/settings')) screenSettings(); });
  onSave(updateStreak);
  if (window.speechSynthesis) speechSynthesis.addEventListener?.('voiceschanged', () => { if (location.hash.startsWith('#/settings')) screenSettings(); });
  route();
  initSync();
  if ('serviceWorker' in navigator) { const had = !!navigator.serviceWorker.controller; navigator.serviceWorker.register('sw.js').catch(() => {}); navigator.serviceWorker.addEventListener('controllerchange', () => { if (!had) return; const go = () => { if (!state.activeMock && !document.body.classList.contains('focus')) location.reload(); }; addEventListener('hashchange', () => setTimeout(go)); go(); }); }
}
boot();
