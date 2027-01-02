import { todaysLesson, screenGrammar, screenLesson } from './grammar.js';
import { loopBtn } from './loop.js';
import { hoursCard, startClock, wireHours, fourRings } from './hours.js';
import { state, save, today, addDays, daysBetween, dayRec, bump, onSave, exportBackup, importBackup, put, keepText, onFull, storageFull,
  sync, initSync, onSync, signIn, signOutUser, resetPassword, syncNow, takeNew, setCalm, dropWord, isDue } from './store.js';
import { C, loadContent, TAGS } from './content.js';
import { speak, stop, playLines, hasVoice, voiceStatus, VOICE_HELP, setMainAccent, setPace, setTeacher, hasTeachers, hasExamVoices, warm, hushAside, unlock, isSounding, isIOS, isStandalone } from './speech.js';
import { nclc, nclcLabel, TARGET, MAX, estimateFromLevels } from './scoring.js';
import { fsrs, generatorParameters, createEmptyCard, Rating } from '../vendor/ts-fsrs.js';
import { $, esc, onLeave, runCleanup, toast, copy, render, fmtTime, niceDay, wc, fr, block, accentBar, SKIP, onSkip, onBack, setShown } from './ui.js';
import { initTap, playWord, wordExtras, wireExtras, recordingCredit, myWordList } from './tap.js';
import * as V2 from './v2.js';
import * as DR from './drills.js';
import * as Z from './zero.js';
import { leftHalfway, warmLesson } from './zero.js';
import { screenTalks, talksDone, talkCount, nextTalk, talkToday } from './talks.js';
import { fitDay, inHours, LENGTHS, USUAL } from './dayplan.js';
import { screenStories, chapters, chaptersDone, chapterDue, chapterToday } from './stories.js';
import { screenMiddleList, nextMiddle, middleLessons, middleDone, middleToday } from './middle.js';
import { screenBuild } from './build.js';
import { screenScene } from './scenes.js';
import { screenEar, screenChallenge, nextEars } from './ear.js';
import { screenFeed } from './feed.js';
import { nextBlock, nextScene, nextEar, markMissed, markKnown, missedNow, missedOpen, roundsOf } from './learn.js';
import { TOOLS, dailyTool, screenAnswer, screenDictation, screenPairs, screenMissed, screenFirstText, screenQuickTest } from './practice.js';
import { screenCharts } from './charts.js';
import { screenTricky } from './tricky.js';
import { initMock, screenMock, screenMockStart, screenMockRun, screenMockResult, screenMockReview, screenMockScore, screenTimed } from './mock.js';
import { screenExam, sampleLinks } from './exam.js';
import { screenAsk, askSets, asked } from './ask.js';
import { initLadder, screenLadder, climbs, climbsDone, climbToday, nextClimb, whoHtml, firstRow, SLOW_STEP } from './ladder.js';
import { screenTheme, themes, themesDone, nextTheme, themeToday } from './themes.js';
import { initKeys, keysHelp } from './keys.js';
import { firstToday, nextFirst, firstDone, firstSets, screenFirstear } from './firstear.js';
import { screenExamFr, nextFr, frToday, frDone } from './examfr.js';
import { screenAlmost, nextAlmost } from './almost.js';
import { screenJoin, joins, joinsDone, nextJoin, joinToday } from './join.js';
import { screenCanDo, canRow } from './cando.js';
import { screenLearners, learnersRow } from './learners.js';
import { screenGame, screenCase } from './detective.js';
import { screenMyTexts, textsLine } from './mytexts.js';
import { screenWriteback, nextBack, backTitle, backToday, backsDone } from './writeback.js';
import { screenRepair, repairs, repairsDone, nextRepair, repairToday } from './repair.js';
import { initReadsteps, screenReadsteps, readsteps, readstepsDone, nextReadstep, readstepToday } from './readsteps.js';
import { initLong, screenLong, longTexts, longDone, nextLong, longToday } from './long.js';
import { initSets, screenSets, setsDone, allSets, nextSet, listFace } from './sets.js';
import { screenWrite, guides, guidesDone, nextGuide, guideToday, guideRows } from './write.js';
import { initRecordings, screenRecordings, recordings, recordingsDone, nextRecording, recordingToday } from './recordings.js';
import { screenAbout, abouts, aboutsDone, nextAbout, aboutToday } from './about.js';
import { screenOpinion, opinions, opinionsDone, nextOpinion, opinionToday } from './opinion.js';
import { screenVerbs, verbs, verbsStarted, nextVerb, verbToday, verbTitle } from './verbs.js';
import { screenTyping, initTyping, typingDone, LESSONS as TYPING } from './typing.js';
import { initSearch, screenSearch, screenDictionary, screenWord } from './search.js';
import { piecesHtml } from './pieces.js';
import { pronHtml, noseHint, neHtml, speedHtml, showPace, speakPanel, wordByWord, wireWords } from './say.js';
import { initIcons } from './icons.js';
import { hearSettings } from './feedback.js';
import { screenHome, screenUnit, countWords, stopsOn, cityHtml, lights, DAY, finishHtml } from './road.js';
import { ding } from './ding.js';
import { turnPage, streakUp, swapLook, rise } from './motion.js';
import { canBuzz, setBuzz } from './touch.js';
import { photoOf, savePictures, stillOf } from './photos.js';
import { picture, deckPicture, stopPicture, wordCard, wordArt, topicThumb, object, TINT } from './art.js';
import { byKind, kindHtml, kindSentences, checksOf, fitOf } from './topickinds.js';
import { initCopies, offerCopy, copiesBox } from './copies.js';
import { art, nums, wordWall, wireWall, stopPic, pic, lazyArt, wordBar, fillBar, mark } from './social.js';
import { host } from './host.js';
import { stage, fromZero, zeroLessons, zeroDone, nextZero, a1Done, NEED, practicePool } from './path.js';
import { airHtml, airLine, airOn } from './onair.js';
import { paperHtml } from './papers.js';
import { enMode, EN_LABEL, SKILL_OF, KIND_EN, TIPS, tipCard, enHtml } from './help.js';

const VERSION = '5.217.0';
const view = $('#view');
// A word you have known for a week or more comes every second time the other way round: you see the meaning and say the French before you hear it. Finding a
// word yourself keeps it longer than recognising it, and the speaking exam needs it (Kang, Gollan and Pashler, 2013).
const otherWay = (c, w) => !!c && !!w.en && c.stability >= 7 && c.reps % 2 === 1;
// Two French words for the same meaning (une erreur, une faute): whoever said the other one was right, too. Not for the same word with another article or ending.
const bare = s => s.toLowerCase().replace(/ \(.*?\)/g, '').replace(/^(une?|les?|la|des|du|de la) |^(de )?l['’]/, '').trim();
function alsoRight(w) {
  const en = w.en.toLowerCase().trim(), me = bare(w.fr), out = new Map();
  for (const x of allWords()) { const b = bare(x.fr); if (x.en?.toLowerCase().trim() === en && !b.startsWith(me) && !me.startsWith(b) && !out.has(b)) out.set(b, x.fr.replace(/ \(.*?\)/g, '')); }
  return [...out.values()];
}
const F = fsrs(generatorParameters({ enable_fuzz: true, maximum_interval: 120 }));
// The library counts days in UTC, and in Montréal the UTC day changes at 7 in the evening. So it gets the clock of this place: a night between two looks at a word is one day.
const nextCard = (c, now, r) => {
  const off = now.getTimezoneOffset() * 6e4, here = d => d && new Date(+new Date(d) - off), back = d => d && new Date(+d + off);
  const x = F.next({ ...c, due: here(c.due), last_review: here(c.last_review) }, here(now), r); return { ...x, card: { ...x.card, due: back(x.card.due), last_review: back(x.card.last_review) } };
};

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
  // Someone who started from zero gets a full mock test every fourth weekend (there are five, and one a week would use them up before they help), after twelve weeks every second one.
  // The other weekends are study days, with one short task against the clock. With the full plan from the start it is every weekend. Every test can be opened at any time.
  const wk = fromZero() ? Math.round(daysBetween(ISO_WEEK_START(state.stage2At || day), ISO_WEEK_START(day)) / 7) : -1, mocks = wk < 0 || (wk < 12 ? wk % 4 === 3 : wk % 2 === 0), study = weekday || !mocks;
  // One extra step a day in the beginner stages: put sentences together, listen to a scene, or a lesson for the ears.
  const extras = () => {
    const b = nextBlock(), s = nextScene(), e = nextEar();
    if (b || c.build) add('build', '🔗', b ? 'Build sentences: ' + b.title : 'Build sentences', 8, b ? '#/build/' + b.id : '#/build', null, '', (c.build || 0) > 0);
    else if (s || c.scenes) add('scenes', '💬', s ? 'Scene: ' + s.title : 'Scene', 8, s ? '#/scene/' + s.id : '#/scene', null, '', (c.scenes || 0) > 0);
    const t = dailyTool(); if (t) add('prac', t.ico, t.name, 5, '#/' + t.id, null, '', (c.prac || 0) > 0);
    if (st === 0 && (e || c.ear)) add('ear', '🎧', 'Listen without looking', 6, e ? '#/ear/' + e.id : '#/ear', null, '', (c.ear || 0) > 0);
    if (st > 0) earsNow();
  };
  // After the beginner course: words to hear on the way, with the phone in the pocket (ear.js).
  const earsNow = () => { const e = nextEars(); if (e || c.ear) add('ear', '🎧', e && !c.ear ? 'On the way: ' + e.title : 'Listen without looking', 10, e && !c.ear ? '#/ear/' + e.id : '#/ear', null, '', (c.ear || 0) > 0); };
  // After the beginner course: one everyday lesson a day (middle.js) until all of them are done.
  const mid = () => { const m = nextMiddle(); if (fromZero() && (m || middleToday())) add('middle', '🏙️', m && !middleToday() ? 'Lesson: ' + m.title : 'Everyday lesson', 15, m && !middleToday() ? '#/middle/' + m.id : '#/middle', null, '', middleToday()); const s = fromZero() && !chapterToday() && chapterDue(); if (s || (fromZero() && chapterToday())) add('story', '📕', s ? 'Story: ' + s.title : 'Story', 8, s ? '#/story/' + s.id : '#/story', null, '', chapterToday()); };
  // Listening starts with one step-by-step set a day (ladder.js), as long as there are new ones; its three questions count. Every third day it is a set of the first questions of the exam (firstear.js).
  const listenNow = name => { const f = !climbToday() && !firstToday() && firstDone() * 2 < climbsDone() && nextFirst(); if (f) return ['First questions: ' + f.title, 8, '#/firstear/' + f.id]; const n = !climbToday() && !firstToday() && nextClimb(); const r = !n && stage() === 2 && !recordingToday() && nextRecording(); return n ? ['Listening: ' + n.title, 10, '#/ladder/' + n.id] : r ? ['Long recording: ' + r.title_en, 12, '#/recordings/' + r.id] : [name, 15, '#/listening']; };      // then the long recordings (recordings.js)
  const examFr = () => !readstepToday() && !frToday() && frDone() * 3 < readstepsDone() && nextFr();      // after every third way of reading: what the instructions of the exam say (examfr.js)
  const cards = () => add('words', '🃏', 'Word cards', Math.min(25, Math.max(5, Math.round(wordsLeft * .5))), '#/words', null, '', wordsLeft === 0);      // about half a minute for each card
  const talkNow = lvl => { const t = !talkToday() && nextTalk(lvl); if (t || talkToday()) add('talk', '💬', t ? 'Ask and get answers: ' + t.title : 'Ask and get answers', 8, t ? '#/talk/' + t.id : '#/talk', null, '', talkToday()); };      // speaking task 2, one talk a day (talks.js)
  const verbNow = () => { const n = !verbToday() && nextVerb(); if (verbs().length && (n || verbToday())) add('verb', '📐', n ? `Verb: ${verbTitle(n)}` : 'Verbs', 4, n ? `#/verb/${n.v.id}/${n.t}` : '#/verbs', null, '', verbToday()); };      // one verb in one time a day (verbs.js)
  const repairNow = () => { const n = !repairToday() && nextRepair(); if (repairs().length) add('repair', '✏️', n ? `Typical mistake: ${n.title}` : 'Typical mistakes', 5, n ? `#/repair/${n.id}` : repairToday() ? '#/repair' : '#/repair/mix', null, '', repairToday()); };      // one typical mistake a day, the ones from your own texts first, then mixed rounds (repair.js)
  const changeNow = () => { if (C.v2.change && dow % 3 === 1) add('change', '🔄', 'Change the sentence', 4, '#/drill/change', null, '', false); };      // Monday, Thursday: one sentence said in other ways, out loud (drills.js)
  if (st < 2) {
    // Beginner steps (see path.js). Same plan every day, no tests, no catch-up pressure.
    if (st === 0) {
      const nz = nextZero();
      add('zero', '🔤', `Lesson ${zeroLessons().indexOf(nz) + 1}: ${nz.title}`, 20, '#/zero/' + nz.id, 2, 'lessons');
      if (Object.keys(state.cards).length || wordsLeft || c.words) add('words', '🃏', 'Review my words', 10, '#/words', null, '', wordsLeft === 0 && (c.zero || 0) > 0);
      extras();
    } else {
      mid();
      cards();
      add('listening', '🎧', ...listenNow('Listening (easy)'), 4, 'questions');
      { const x = examFr(), a = !x && dow % 2 && nextAlmost(), r = !x && !a && !readstepToday() && !frToday() && nextReadstep(); add('reading', '📖', x ? 'Exam French: ' + x.title : a ? 'Almost English: ' + a.title : r ? 'Reading: ' + r.title : 'Reading (easy)', 8, x ? '#/examfr/' + x.id : a ? '#/almost/' + a.id : r ? '#/reads/' + r.id : '#/reading', 3, 'questions'); }      // one way of reading a day (readsteps.js), as long as there are new ones; its four questions count
      if (C.v2.grammar) { const L = todaysLesson(); add('grammar', '📐', `Grammar: ${L.title_en || L.title}`, 10, '#/lesson/today', null, '', !!Object.values(state.grammar).find(g => g.date === day)); }
      verbNow(); repairNow(); changeNow();
      if (C.v2.repeat) add('repeat', '🗣️', 'Repeat after me', 5, '#/repeat/A1', 5, 'sentences');
      const rb = blocks.find(b => b.id === 'repeat'); if (rb) rb.have = c.speaking || 0;
      { const a = !aboutToday() && nextAbout(); if (a || aboutToday()) add('about', '🗣️', a ? 'About you: ' + a.title_en : 'About you', 10, a ? '#/about/' + a.id : '#/about', null, '', aboutToday()); }      // the first two minutes of the speaking exam, one topic a day
      talkNow('A2');
      extras();
    }
    blocks.missed = 0;
    for (const b of blocks) if (b.target && b.have >= b.target) b.done = true;
    return blocks;
  }
  if (mocks && dow === 6 && !lrDone) {
    add('words', '🃏', 'Word cards', 15, '#/words', null, '', wordsLeft === 0);
    add('mockLR', '📝', 'Mock test: listening and reading', 95, '#/mock', null, '', lrDone);
    add('speaking', '🗣️', 'Speaking phrases', 10, '#/speaking', 4, 'phrases');
  } else if (mocks && dow === 0 && !wsDone) {
    add('words', '🃏', 'Word cards', 15, '#/words', null, '', wordsLeft === 0);
    add('mockWS', '📝', 'Mock test: writing and speaking', 75, '#/mock', null, '', wsDone);
    add('listening', '🎧', 'Listening', 30, '#/listening', 5, 'questions');
  } else {
    if (!weekday && !mocks) { if (dow === 6) add('test', '⏱', 'Short timed test', 15, '#/quicktest', null, '', roundsOf('test').some(r => r.date === day)); else add('timed', '⏱', 'One task with the clock', 20, '#/timed', null, '', (c.timed || 0) > 0); }
    mid();
    cards();
    add('listening', '🎧', ...listenNow('Listening'), 6, 'questions');
    { const t = dow % 2 && !longToday() && nextLong(), x = !t && examFr(), a = !t && !x && (dow === 2 || dow === 6) && nextAlmost(), r = !t && !x && !a && !readstepToday() && !frToday() && nextReadstep(); add('reading', '📖', t ? 'Long text: ' + t.title_en : x ? 'Exam French: ' + x.title : a ? 'Almost English: ' + a.title : r ? 'Reading: ' + r.title : 'Reading', t ? 15 : 10, t ? '#/long/' + t.id : x ? '#/examfr/' + x.id : a ? '#/almost/' + a.id : r ? '#/reads/' + r.id : '#/reading', 4, 'questions'); }      // Monday, Wednesday, Friday: one text as long as in the exam (long.js); its three questions count. The other days: how to read, step by step
    { const t = nextTheme(); if (study && (t || themeToday())) add('theme', '🗣️', t && !themeToday() ? 'Words by theme: ' + t.title : 'Words by theme', 8, t && !themeToday() ? '#/theme/' + t.id : '#/theme', null, '', themeToday()); }      // one theme a day, all 15 in three weeks
    { const a = !aboutToday() && nextAbout(), o = !a && !aboutToday() && !opinionToday() && nextOpinion(); add('speaking', '🗣️', a ? 'About you: ' + a.title_en : o ? 'Your opinion: ' + o.title_en : 'Speaking phrases', o ? 15 : 10, a ? '#/about/' + a.id : o ? '#/opinion/' + o.id : '#/speaking', 8, a || o ? 'sentences' : 'phrases'); }      // the 12 topics of speaking task 1 first (about.js), then the 24 questions of task 3 (opinion.js), then the phrases
    talkNow();
    { const g = !guideToday() && nextGuide(); add('writing', '✍️', g ? 'Write: ' + g.title_en : 'Writing', 15, g ? '#/write/' + g.id : '#/writing', 1, 'text'); }      // the 12 guided texts first (write.js), then the exam topics
  }
  // Version 2 blocks (only when their content exists)
  if (study && C.v2.grammar) { const L = todaysLesson(); add('grammar', '📐', `Grammar: ${L.title_en || L.title}`, 10, '#/lesson/today', null, '', !!Object.values(state.grammar).find(g => g.date === day)); }
  if (study) { verbNow(); repairNow(); changeNow(); const wb = nextBack(); if (dow % 2 === 0 && (wb || backToday())) add('writeback', '✍️', wb && !backToday() ? `Write it back: ${backTitle(wb)}` : 'Write it back', 8, wb && !backToday() ? '#/writeback/' + wb.id : '#/writeback', null, '', backToday()); else { const n = !joinToday() && nextJoin(); if (joins().length) add('join', '🔗', n ? `Better sentences: ${n.title}` : 'Better sentences', 6, n ? '#/join/' + n.id : joinToday() ? '#/join' : '#/join/mix', null, '', joinToday()); } }      // Monday, Wednesday, Friday: joining sentences or saying them another way (join.js). Tuesday, Thursday: a short text written back from its English (writeback.js)
  if (study) earsNow();
  if (study && C.v2.shadowing) add('shadowing', '🗣️', 'Shadowing a real clip', 15, '#/shadow', null, '', (state.shadow[day]?.mins || 0) >= 15);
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
  return Object.values(d.blocks).filter(Boolean).length >= 2 || (stage() === 0 && stopsOn(day) >= DAY);     // two blocks of the plan, or a full day on the road
}
function streak() {
  let n = 0, day = today();
  if (!dayCounts(day)) day = addDays(day, -1);
  while (dayCounts(day)) { n++; day = addDays(day, -1); }
  return n;
}
let ran = null;                                          // the day count that was shown last
function updateStreak() { const n = streak(); if (n === ran) return; const s = $('#streak'); s.innerHTML = n ? `🔥 <b>${n}</b>` : ''; s.title = n ? `${n} days in a row` : ''; if (ran !== null && n > ran) setTimeout(() => streakUp(s), 30); ran = n; }

const meta = b => `${b.min} min${b.target ? `, ${Math.min(b.have, b.target)} of ${b.target} ${b.unit}` : b.id === 'words' ? `, ${wordQueueSize()} waiting` : ''}${b.weak || b.catchUp ? ', extra time' : ''}`;
function screenToday() {
  if (markBlocks()) save();
  const cp = V2.checkpoint(), st = stage(); let plan = [];
  if (st > 0) {
    const since = id => { for (let k = 1; k < 9; k++) if (state.days[addDays(today(), -k)]?.blocks?.[id]) return k; return 9; };
    plan = fitDay(planFor(), state.settings.dayMin || USUAL, since).map(b => ({ title: b.name, sub: meta(b), kind: PLAN_KIND[b.id] || b.id, id: b.href.split('/')[2], href: b.href, done: b.done, more: b.more, min: b.min }));
    if (cp.status === 'due') plan.unshift({ title: 'Month-3 checkpoint', sub: 'One full mock test this week. If every skill reaches NCLC 5, your goal moves up to NCLC 7', kind: 'mock', href: '#/mock', done: false });
    if (st === 2 && !state.placement) plan.unshift({ title: 'Find your starting level', sub: 'A short test, about 15 minutes', kind: 'placement', href: '#/placement', done: false });
  }
  const fresh = st === 0 && !zeroDone() && !leftHalfway(zeroLessons()[0]?.id); let met = false; try { met = !!localStorage.getItem('tcf-french-hello'); } catch { }
  if (fresh) setTimeout(() => offerCopy(view, screenToday));      // the progress is gone, but a copy is here (copies.js)
  if (fresh && !met) return screenHello();
  screenHome({ plan, length: LENGTHS.find(l => l[0] === (state.settings.dayMin || USUAL))?.[1] || '', firstTime: st === 0 && !zeroDone(), onKnow: () => { if (!confirm('Skip the beginner course and open the full TCF plan? You can change this any time in Profile.')) return; state.path = 'some'; save(); screenToday(); } });
}
// The very first time on a device: a picture, three lines, one word to hear, one button. Then the path.
function screenHello() {
  const met = () => { try { localStorage.setItem('tcf-french-hello', '1'); } catch { } };
  render('Bonjour !', `<div class="hellopic">${stillOf('s16', stopPicture({ kind: 'lesson', id: 'n01' }, { foot: true }))}</div><section class="lead hello"><h2>French from zero, one small step at a time</h2><p>You need nothing to start. A lesson takes about 8 minutes.</p>
      <ol class="steps"><li><b>Listen</b><span>Clear Canadian voices, as slow as you like</span></li><li><b>Understand</b><span>What it means, in English and with Nepali sounds</span></li><li><b>Say it</b><span>Only when you want to. Nobody is marking you</span></li></ol></section>
    <button class="wide btn2" id="hiHear">🔊 Hear your first word: <b lang="fr">bonjour</b></button>${speedHtml({ voice: false, replay: '#hiHear' })}
    <a class="btn primary wide startbtn" id="hiGo" href="#/zero/${zeroLessons()[0].id}">Start lesson 1</a>
    <p class="center small"><a href="#" id="hiRoad">Look around first</a>, or <a href="#/settings" id="hiIn">sign in</a> if you already use the app</p>`, { tab: 'today' });
  document.body.dataset.page = 'hello'; $('#subs').hidden = true;                    // not the home screen yet
  $('#hiHear').onclick = () => { stop(); speak('bonjour', { rate: .85 }); }; $('#hiGo').addEventListener('click', met); $('#hiIn').addEventListener('click', met);
  $('#hiRoad').onclick = e => { e.preventDefault(); met(); stop(); screenToday(); };
}
const PLAN_KIND = { scenes: 'scene', mockLR: 'mock', mockWS: 'mock', test: 'mock', timed: 'mock' };          // which picture (js/art.js) a thing of the plan has
// The three steps from zero to the full TCF plan.
function pathCard(st) {
  const L = zeroLessons().length;
  const s = [['Beginner course', `${zeroDone()} of ${L} lessons`],
    ['First real practice', st === 1 ? `Listening ${Math.min(a1Done('listening'), NEED.listening)} of ${NEED.listening}, reading ${Math.min(a1Done('reading'), NEED.reading)} of ${NEED.reading}` : 'Short, easy listening and reading'],
    ['Full TCF training', 'All levels, speaking, writing and mock tests']];
  return `<section class="group"><h3>Your path</h3><ol class="steps">${s.map(([n, d], i) => `<li class="${i < st ? 'ok' : i === st ? 'on' : ''}"><b>${n}</b><span class="small muted">${d}</span></li>`).join('')}</ol><p class="small"><a href="#/road">How people get from zero to the exam</a></p></section>`;
}
function screenRoad() {
  const S = [['Sounds first, then listening every day', 'Common advice is 15 to 20 minutes a day, with Quebec voices from the start. In this app: the first lessons, “Listen without looking”, and the Feed.'],
    ['Small pieces, then sentences', 'You reuse a few short pieces, like c\'est and je voudrais, with new words. In this app: “Build sentences”.'],
    ['Writing early', 'One learner who started from zero reached level 7 in three skills after 14 months, but writing was one level short and took two more months. In this app: you type what you hear from the first word lessons.'],
    ['Speaking and recording yourself', 'One learner who reached level 7 while working full-time practised one-on-one and recorded himself. In this app: “One minute of talking”. A real person to talk to helps a lot, too.'],
    ['Exam practice last', 'Mock tests do not help much before you can follow simple French. That is why the road brings them later. You can still open them any time.']];
  render('From zero to the exam', `<section class="lead"><h2>It takes months, and that is normal</h2><p>Guides for complete beginners give about 12 to 18 months of regular study for NCLC 7. NCLC 5 comes earlier. Steady days matter more than long ones.</p></section><ul class="rows">${learnersRow()}</ul><ol class="steps road">${S.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ol>
    <p class="small muted">The learner stories on this page come from language schools, which like to share their successes. Read them as examples, not promises. Read more: <a href="https://www.languagenext.com/blog/clb-7-french-timeline/" target="_blank" rel="noopener">LanguageNext</a>, <a href="https://www.frenchclass.in/blog/varshil-tcf-exam-experience/" target="_blank" rel="noopener">French Class</a>, <a href="https://tcfcad.com/en/blog/tcf-canada-from-scratch.html" target="_blank" rel="noopener">TCFcad</a>.</p>`, { back: '#/today', tab: 'today' });
}
// ico = [object, colour] of a picture in js/art.js.
const row = (href, ico, name, sub, k = 'extra') => `<li data-k="${k}"><a class="zrow" href="${href}">${Array.isArray(ico) ? art(...ico) : `<span class="ico">${ico}</span>`}<span class="grow">${esc(name)}<span class="small muted sub">${sub}</span></span></a></li>`;
// A picture with a name under it; two stand side by side.
const cover = (href, spec, name, sub) => `<li><a href="${href}"><span class="cover">${typeof spec === 'string' ? spec : picture(spec)}</span><b>${esc(name)}</b><small>${sub}</small></a></li>`;

// ---------------- Words (FSRS) ----------------
function packOrder() { return C.packs.map(p => p.id); }
function allWords() { return [...C.words, ...myWordList()]; }
function wordQueue() {
  const now = new Date();
  const mine = myWordList();
  const due = [...C.words, ...mine].filter(w => state.cards[w.id] && isDue(state.cards[w.id], now))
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

// The words of a finished set (sets.js) become cards. Right the first time: back in about two days. The others wait in "Words you miss" at once (markMissed).
function learnSet(L, ok) {
  const now = new Date(); let n = 0;
  for (const w of L) { if (state.cards[w.id]) continue; let c = createEmptyCard(now); for (const r of ok(w) ? [Rating.Good, Rating.Good] : [Rating.Again, Rating.Good, Rating.Good]) c = nextCard(c, now, r).card; state.cards[w.id] = JSON.parse(JSON.stringify(c)); n++; if (ok(w)) markKnown(w.fr); else markMissed(w); }
  state.newIntro[today()] = (state.newIntro[today()] || 0) + n; bump('words', L.length);
}
// #/words = today's cards · #/words/<pack> = the cards of one pack, from any level, 20 new ones at a time
function screenWords(only) {
  const now = new Date(), mine = allWords().filter(w => w.pack === only);
  let queue = mine.length ? [...mine.filter(w => state.cards[w.id] && isDue(state.cards[w.id], now)), ...mine.filter(w => !state.cards[w.id]).slice(0, 20)] : wordQueue(); let i = 0; let shown = false; const seen = new Set();
  // The last answer can be taken back: a swipe or a tap by mistake would send a word away for weeks.
  let last = null; const copyOf = x => (x === undefined ? undefined : JSON.parse(JSON.stringify(x))), putBack = (o, k, v) => { if (v === undefined) delete o[k]; else o[k] = v; };
  const UNDO = () => (last ? '<p class="center"><button class="ghost" id="undo">Undo my last answer</button></p>' : '');
  const wireUndo = () => { const b = $('#undo'); if (b) b.onclick = () => { const u = last; last = null; stop(); queue = u.queue; i = u.i; putBack(state.cards, u.w.id, u.card); putBack(state.missed, u.w.fr, u.missed); putBack(state.newIntro, u.day, u.intro); const c = dayRec(u.day).counts; c.words = Math.max(0, (c.words || 0) - 1); save(); shown = true; draw(); }; };
  const totalKnown = Object.keys(state.cards).length;
  const draw = () => {
    if (i >= queue.length) {
      markBlocks(); save();
      const none = !totalKnown && !i;
      render('Word cards', `<div class="card center">${art(none ? 'cards' : 'medal', 'sun', 'huge')}<h2>${none ? 'Your words will appear here' : 'All caught up'}</h2><p class="muted">${none ? 'The words of each lesson you finish become cards, and the app shows each one again just before you would forget it.' : `You have ${Object.keys(state.cards).length} words in review. ${stage() === 0 ? 'New words come with your next lesson.' : 'New words come tomorrow.'}`}</p><p class="muted">You can also learn eight new words now.</p><a class="btn wide" href="${nextSet() ? `#/sets/${nextSet().id}/${nextSet().n}` : '#/sets'}">Learn eight words</a><a class="btn wide" href="#/wordlist">Pick words</a></div>${!none && stage() === 0 ? finishHtml() : ''}${missedNow().length ? `<a class="btn wide" style="margin-bottom:8px" href="#/missed">Practise the words you miss (${missedNow().length})</a>` : ''}${none && nextZero() ? `<a class="btn primary wide startbtn" href="#/zero/${nextZero().id}">Start the first lesson</a>` : stage() === 0 ? '' : '<a class="btn primary wide" href="#/today">Back to the road</a>'}${UNDO()}`, { back: '#/practice', tab: 'practice' });
      wireUndo(); return;
    }
    const w = queue[i];
    const isNew = !state.cards[w.id], first = isNew && !(w.zl && state.zero[w.zl]) && !seen.has(w.id); if (first) shown = true;      // a word you never met is shown first and asked a few cards later
    const turn = !first && !shown && otherWay(state.cards[w.id], w);
    const also = shown && !first && otherWay(state.cards[w.id], w) ? alsoRight(w) : [];
    const pack = w.mine ? { name: 'My words' } : C.packs.find(p => p.id === w.pack);
    let rates = '';
    if (shown && !first) {
      const card = isNew ? createEmptyCard(new Date()) : reviveCard(state.cards[w.id]);
      const opts = [[Rating.Again, 'Again'], [Rating.Hard, 'Hard'], [Rating.Good, 'Good'], [Rating.Easy, 'Easy']];
      rates = `<div class="rate">${opts.map(([r, n]) => `<button data-rate="${r}">${n}<small>${ivl(nextCard(card, new Date(), r).card)}</small></button>`).join('')}</div>`;
    }
    render('Word cards', `
      <div class="spread small muted" style="margin-bottom:8px"><span>${first ? '<b class="warn">New word</b>' : `${i + 1} of ${queue.length}`}</span><span>${esc(pack?.name || '')}</span></div>
      <div class="card flash center">
        ${wordCard(w, shown, queue[i + 1], queue[i + 2], turn)}
        ${turn ? '<p class="muted" id="turned">Say it in French, then look.</p>' : `<div><button class="ghost" id="hear">🔊 Listen</button></div>${speedHtml()}`}
        ${shown ? `<div class="zen">${esc(w.en)}${neHtml(w.fr, false, w.ne)}</div>${also.length ? `
          <p class="small" id="also">Also right: <b lang="fr">${also.map(esc).join('</b>, <b lang="fr">')}</b></p>` : ''}
          ${pronHtml(w.fr, w.pron)}${noseHint([[w.fr, w.pron]])}
          ${w.note ? `<div class="muted small">${esc(w.note)}</div>` : ''}${piecesHtml(w.fr)}
          ${recordingCredit(w)}
          ${w.qc ? `<div class="note" style="text-align:left">🍁 <b>Quebec:</b> ${esc(w.qc)}</div>` : ''}
          ${w.ex ? `<div class="wex"><button class="ghost" data-say="${esc(w.ex)}" aria-label="Listen to the sentence">🔊</button><div><span lang="fr" class="tapfr">${esc(w.ex)}</span><div class="muted small">${esc(w.exEn)}</div></div></div>` : ''}
          <div style="text-align:left">${wordExtras(w)}</div>` : ''}
      </div>
      ${first ? `<button class="primary wide startbtn" id="got">Got it</button><p class="small muted center">A new word. In a few cards you will say what it means.</p>` : shown ? rates : `<button class="primary wide" id="show">Show answer</button>`}${first ? '' : '<p class="small muted center keys">With a keyboard: Space shows the answer, 1 to 4 choose, P plays it.</p>'}${rates ? '<p class="small muted center phoneonly">You can also swipe the picture: right for Good, left for Again.</p>' : ''}${UNDO()}
      <p class="small muted center" style="margin-top:12px"><a href="#/wordlist">${totalKnown ? `See the ${totalKnown === 1 ? 'word' : totalKnown + ' words'} you know` : 'See all words'}</a></p>`, { back: '#/practice', tab: 'practice' });
    wireUndo(); view.querySelectorAll('[data-say]').forEach(b => b.onclick = () => speak(b.dataset.say, { rate: state.settings.rate }));
    wireExtras(view, state.settings.rate, w);
    if (!turn) $('#hear').onclick = () => playWord(w, state.settings.rate);
    const s = $('#show'); if (s) view.querySelector('.face').onclick = () => s.click(); if (s) s.onclick = () => { shown = true; draw(); playWord(w, state.settings.rate); };
    if (first) { playWord(w, state.settings.rate); $('#got').onclick = () => { seen.add(w.id); queue.splice(i, 1); queue.splice(Math.min(queue.length, i + 3), 0, w); shown = false; draw(); }; }
    // Keyboard on PC/laptop: Space = show answer, 1–4 = Again/Hard/Good/Easy, P = play.
    const key = e => { if (e.target.closest('input,textarea,select')) return;
      if (e.code === 'Space' && $('#show,#got')) { e.preventDefault(); $('#show,#got').click(); }
      else if (/^[1-4]$/.test(e.key)) view.querySelector(`[data-rate="${e.key}"]`)?.click();
      else if (e.key === 'p') $('#hear')?.click(); };
    document.onkeydown = key; onLeave(() => { if (document.onkeydown === key) document.onkeydown = null; });
    view.querySelectorAll('[data-rate]').forEach(b => b.onclick = () => {
      const r = Number(b.dataset.rate); last = { w, i, queue: queue.slice(), card: copyOf(state.cards[w.id]), missed: copyOf(state.missed[w.fr]), day: today(), intro: state.newIntro[today()] };
      const card = isNew ? createEmptyCard(new Date()) : reviveCard(state.cards[w.id]);
      const next = nextCard(card, new Date(), r).card;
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

// All words (#/wordlist): one line for each list, and behind it a picture book. Tap a picture: you hear the word and see what it means.
const LISTFACE = { mine: ['cards', 'sand'], zero: ['aa', 'teal'], middle: ['city', 'blue'], theme: ['mic', 'pink'], verbs: ['talk', 'leaf'], basics: ['hello', 'sun'], daily: ['cart', 'red'], work: ['briefcase', 'blue'], housing: ['house', 'teal'], health: ['steth', 'pink'], travel: ['plane', 'sun'] };
const wordPacks = () => [...(Object.keys(state.myWords).length ? [{ id: 'mine', name: 'My words (saved by tapping)' }] : []), ...C.packs];
function screenWordList(id, how) {
  const all = allWords(), of = p => all.filter(w => w.pack === p.id), known = L => L.filter(w => state.cards[w.id]).length, packs = wordPacks(), P = packs.find(p => p.id === id);
  if (P) return screenWordBook(P, of(P), how);
  const line = p => { const L = of(p), n = known(L); return L.length ? `<li><a class="zrow" href="#/wordlist/${esc(p.id)}">${art(...(LISTFACE[p.id] || listFace(p.id)), mark(n === L.length))}<span class="grow">${esc(p.name)}<span class="small muted sub">${L.length === 1 ? '1 word' : `${L.length} words`}${n ? `, ${n} in your cards` : ''}</span></span></a></li>` : ''; };
  const G = [['From your lessons', p => /^(mine|zero|middle|theme)$/.test(p.id)], ['Everyday life', p => /^(verbs|basics|daily|work|housing|health|travel)$/.test(p.id)], ['Words for NCLC 5', p => /^co\d/.test(p.id)], ['More words from exam questions', p => !/^(mine|zero|middle|theme|verbs|basics|daily|work|housing|health|travel|co\d+)$/.test(p.id)]];
  render('All words', `<section class="lead"><h2>Every word in one place</h2><p>${all.length.toLocaleString('en-CA')} words, ${all.filter(w => wordArt(w)).length.toLocaleString('en-CA')} of them with a picture. Tap any French word in the app to see its meaning and save it here.</p></section>
    ${G.map(([t, f]) => { const h = packs.filter(f).map(line).join(''); return h ? `<section class="group"><h3>${t}</h3><ul class="rows list">${h}</ul></section>` : ''; }).join('')}`, { back: '#/practice', tab: 'practice' });
}
function screenWordBook(P, L, how) {
  const n = L.filter(w => state.cards[w.id]).length, list = how === 'list', drawn = L.filter(w => wordArt(w)).length, href = '#/wordlist/' + P.id, head = w => w.fr.split(' — ')[0];
  const more = w => `${w.qc ? `<div class="small muted">🍁 ${esc(w.qc)}</div>` : ''}${w.mine && w.ex ? `<div class="small muted" lang="fr">${esc(w.ex)}</div>` : ''}`;
  // The words with a picture first: they are the book. The others follow as coloured tiles.
  const book = () => `<div class="wgrid book" lang="fr">${[...L].sort((a, b) => !wordArt(a) - !wordArt(b)).map(w => `<button data-word="${esc(w.id)}">${wordArt(w) ? `<span class="wt" data-art="${esc(w.fr)}" data-en="${esc(w.en)}"></span><span class="w">${esc(head(w))}<span class="m" lang="en">${esc(w.en)}${neHtml(w.fr, false, w.ne)}</span></span>` : `<span class="noart"><span>${esc(head(w))}<span class="m" lang="en">${esc(w.en)}${neHtml(w.fr, false, w.ne)}</span></span></span>`}</button>`).join('')}</div>`;
  const rows = () => `<ul class="list wlist">${L.map(w => `<li><div class="spread">${wordArt(w) ? `<span class="thumb wt" data-art="${esc(w.fr)}" data-en="${esc(w.en)}"></span>` : ''}<span class="grow"><b lang="fr">${esc(w.fr)}</b> — ${esc(w.en)}${neHtml(w.fr, false, w.ne)}</span><span>${w.mine ? `<button class="ghost" data-del="${esc(w.id)}" aria-label="Remove">🗑</button>` : ''}<button class="ghost" data-word="${esc(w.id)}" aria-label="Listen">🔊</button></span></div>${more(w)}</li>`).join('')}</ul>`;
  render(P.name.replace(/ \(.*/, ''), `<section class="lead plain"><h2>${esc(P.name)}</h2><p>${L.length === 1 ? '1 word' : `${L.length} words`}, ${n} in your cards. ${list ? '' : 'Tap a word to hear it and see what it means.'}</p></section>
    <div class="row wbuttons">${n < L.length && !L.some(w => w.course || w.mine) ? `<a class="btn primary" href="#/sets/${esc(P.id)}">Learn eight at a time</a>` : ''}<a class="btn" href="#/words/${esc(P.id)}">${n < L.length ? 'Learn as cards' : 'Practise the cards'}</a></div>
    <nav class="tabs2" aria-label="How the words are shown"><a class="${list ? '' : 'on'}" ${list ? '' : 'aria-current="true"'} href="${href}">Pictures</a><a class="${list ? 'on' : ''}" ${list ? 'aria-current="true"' : ''} href="${href}/list">List</a></nav>${speedHtml({ stick: true })}${list || !drawn && P.id === 'mine' ? rows() : book()}`, { back: '#/wordlist', tab: 'practice' }); onLeave(lazyArt(view));
  view.querySelectorAll('[data-word]').forEach(b => b.onclick = () => { if (!list) { view.querySelectorAll('.book .open').forEach(x => x !== b && x.classList.remove('open')); b.classList.toggle('open'); } playWord(L.find(w => w.id === b.dataset.word), state.settings.rate); });
  view.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { if (!confirm('Remove this word from My words?')) return; dropWord(b.dataset.del); save(); if (Object.keys(state.myWords).length) screenWordList('mine', how); else location.hash = '#/wordlist'; });
}

// ---------------- Library and Tests ----------------
// Every part of the app as rows, used by both pages. A new page goes in one of the lists: G = lessons and games, R = the rest.
// Everything is there from the first day, and nothing is closed (owner, 2026-12-25). tools/tests/fast/open.mjs guards that.
function lists() {
  const st = stage(), n = k => Object.keys(state[k] || {}).length, miss = missedNow().length;
  const doneL = C.listening.filter(x => state.done[x.id]).length, doneR = C.reading.filter(x => state.done[x.id]).length;
  const B = C.v2.blocks?.blocks || [], S = C.v2.scenes?.scenes || [];
  const lastOf = id => { const r = roundsOf(id).pop(); return r ? `Last time ${r.r} of ${r.of} right` : ''; };
  const FACE = { answer: ['hello', 'teal'], pairs: ['ear', 'sun'], dictation: ['pen', 'blue'], firsttext: ['desk', 'pink'], repeat: ['again', 'leaf'] };
  const tool = id => { const t = TOOLS.find(x => x.id === id); return row('#/' + id, FACE[id] || ['ear', 'teal'], t.name, lastOf(id) || t.sub, t.k); };
  // Speaking, in the order of the exam: about yourself (task 1), asking (task 2), your opinion (task 3), then the rest. The Library shows all of it, the Tests page a part.
  const SP = {
    about: row('#/about', ['wave', 'teal'], 'Talk about yourself', aboutsDone() ? `${aboutsDone()} of ${abouts().length} answers ready` : 'Your own answers for speaking task 1', 'speaking'),
    ask: row('#/ask', ['ask', 'sun'], 'Ask out loud', asked() ? `${asked()} of ${askSets().length} done` : 'One question at a time. Like speaking task 2', 'speaking'),
    talk: row('#/talk', ['talk', 'pink'], 'Ask and get answers', talksDone() ? `${talksDone()} of ${talkCount()} talks done` : 'You ask, the app answers. Like speaking task 2', 'speaking'),
    opinion: row('#/opinion', ['bulb', 'blue'], 'Give your opinion', opinionsDone() ? `${opinionsDone()} of ${opinions().length} talks ready` : 'A whole talk, step by step. Like speaking task 3', 'speaking'),
    theme: row('#/theme', ['cards', 'leaf'], 'Words by theme', themesDone() ? `${themesDone()} of ${themes().length} themes done` : '12 words, then your own talk', 'speaking'),
    questions: row('#/questions', ['ask', 'teal'], 'Speaking questions', 'Record your answer, tasks 1, 2 and 3', 'speaking'),
    challenge: row('#/challenge', ['stopw', 'sun'], 'One minute of talking', 'A new topic every day', 'speaking'),
    repeat: tool('repeat'),
    speaking: row('#/speaking', ['bubble', 'sun'], 'Speaking phrases', 'Useful sentences for the exam', 'speaking'),
    record: row('#/record', ['mic', 'red'], 'Weekly recording', 'A longer talk, once a week', 'speaking'),
  };
  const G = {
    steps: row('#/ladder', ['up', 'leaf'], 'Listening, step by step', climbsDone() ? `${climbsDone()} of ${climbs().length} done` : 'Slow, normal, then once only', 'listening'),
    first: firstSets().length ? row('#/firstear', ['ear', 'pink'], 'The first questions of the exam', firstDone() ? `${firstDone()} of ${firstSets().length} sets done` : 'Pictures, and answers you only hear', 'listening') : '',
    listen: tool('answer') + '@steps' + tool('pairs') + row('#/scene', ['mask', 'teal'], 'Scenes in Canada', `${n('scenes')} of ${S.length} done`, 'listening') + row('#/ear', ['bus', 'red'], 'Listen without looking', 'For walking, cooking or the bus', 'listening'),
    write: tool('dictation') + row('#/build', ['puzzle', 'red'], 'Build sentences', `${n('build')} of ${B.length} done`, 'grammar') + tool('firsttext'),
    speak: Object.values(SP).join(''),
    test: row('#/exam', ['bulb', 'sand'], 'The exam in plain words', 'What happens, what to bring, the score you need', 'extra') + row('#/quicktest', ['stopw', 'sun'], 'Short timed test', lastOf('test') || '12 questions in 15 minutes', 'mock') + row('#/mock', ['exam', 'sand'], 'Full mock test', 'Real TCF Canada times, result as NCLC level', 'mock') + row('#/timed', ['timer', 'pink'], 'Timed writing and speaking', 'One task with the clock', 'mock') + row('#/placement', ['pin', 'teal'], 'Find your starting level', 'About 15 minutes', 'mock'),
  };
  G.listen = G.listen.replace('@steps', G.steps);
  const R = {
    road: row('#/zero', ['road', 'leaf'], 'The whole path', `${zeroDone()} of ${zeroLessons().length} beginner lessons done`, 'grammar') + (middleLessons().length ? row('#/middle', ['city', 'blue'], 'Everyday lessons', `${middleDone()} of ${middleLessons().length} done`, 'grammar') : ''),
    story: chapters().length ? row('#/story', ['book', 'red'], 'Stories', chaptersDone() ? `${chaptersDone()} of ${chapters().length} chapters done` : 'A story in short chapters, to read and hear', 'reading') : '',
    words: row('#/sets', ['cards', 'red'], 'Learn new words', `${setsDone()} of ${allSets().length} sets of eight done`, 'words') + row('#/words', ['cards', 'sun'], 'Review my words', `${wordQueueSize()} waiting`, 'words') + row('#/missed', ['again', 'teal'], 'Words you miss', miss ? `${miss} to practise` : missedOpen().length ? 'Done for today' : 'Words you get wrong come here', 'words') + row('#/wordlist', ['list', 'pink'], 'All words', `${C.words.length} words`, 'words'),
    grammar: row('#/grammar', ['blocks', 'leaf'], 'Grammar lessons', C.v2.grammar ? `${n('grammar')} of ${C.v2.grammar.lessons.length} done` : 'Coming soon', 'grammar') + (verbs().length ? row('#/verbs', ['blocks', 'sun'], 'Verbs', verbsStarted() ? `${verbsStarted()} of ${verbs().length} started` : `${verbs().length} verbs, seven times each`, 'grammar') : '') + row('#/drills', ['num', 'blue', '', { n: '1 2' }], 'Drills', 'Change a sentence, gender, verbs, numbers', 'grammar'),
    listen: row('#/listening', ['head', 'sun'], 'Listening questions', `${doneL} of ${C.listening.length} done`, 'listening') + row('#/recordings', ['radio', 'blue'], 'Long recordings', recordingsDone() ? `${recordingsDone()} of ${recordings().length} done` : 'As long as in the exam: 40 to 80 seconds', 'listening'),
    read: row('#/reads', ['target', 'leaf'], 'Reading, step by step', readstepsDone() ? `${readstepsDone()} of ${readsteps().length} done` : 'How to find the answer without knowing every word', 'reading') + row('#/reading', ['news', 'sand'], 'Reading questions', `${doneR} of ${C.reading.length} done`, 'reading') + row('#/long', ['look', 'teal'], 'Long texts', longDone() ? `${longDone()} of ${longTexts().length} read` : 'As long as in the exam, with the proof for each answer', 'reading'),
    write: row('#/writing', ['pen', 'blue'], 'Exam writing', `The three tasks. ${guidesDone()} of ${guides().length} written step by step`, 'writing') + row('#/typing', ['keys', 'teal'], 'Type like in the exam', typingDone() ? `${typingDone()} of ${TYPING.length} lessons done` : 'The French Canadian keyboard, and how fast you are', 'writing') + row('#/repair', ['trap', 'red'], 'Typical mistakes', repairsDone() ? `${repairsDone()} of ${repairs().length} done` : 'Find them and repair them, before the exam does', 'writing') + row('#/join', ['blocks', 'blue'], 'Better sentences', joinsDone() ? `${joinsDone()} of ${joins().length} done` : 'Join two short ones, or say one another way', 'writing') + row('#/writeback', ['again', 'leaf'], 'Write it back', backsDone() ? `${backsDone()} of 60 texts done` : 'Read a short text, then write it again from the English', 'writing') + row('#/mytexts', ['mail', 'teal'], 'My texts', textsLine(), 'writing') + row('#/mistakes', ['look', 'pink'], 'Mistake notebook', `${openMistakes()} to fix`, 'writing'),
    speak: ['about', 'talk', 'opinion', 'questions', 'theme', 'speaking', 'record'].map(x => SP[x]).join(''),
    real: row('#/real', ['radio', 'sand'], 'Real French', 'Free radio, TV, podcasts and practice sites', 'extra'),
  };
  return { st, miss, G, R, lastOf, group: (t, h) => (h ? `<section class="group"><h3>${t}</h3><ul class="rows">${h}</ul></section>` : '') };
}
// Library: the things you look up as pictures, then one line for each part.
function screenPractice() {
  const { miss, G, R } = lists();
  // A tap opens a line, and only one is open at a time. The open one is remembered until the app closes.
  let was = ''; try { was = sessionStorage.getItem('tcf-french-shelf') || ''; } catch { }
  const shelf = (id, face, name, sub, h) => (h ? `<details class="shelf" name="shelf" data-shelf="${id}" ${was === id ? 'open' : ''}><summary>${art(...face)}<span class="grow">${name}<span class="sub">${sub}</span></span></summary><ul class="rows">${h}</ul></details>` : '');
  // The small line says how much is inside.
  const texts = C.v2['first-texts']?.texts || [], N = k => (C.v2[k]?.[k] || []).length;
  render('Library', `${miss >= 3 ? `<section class="now">${art('again', 'teal')}<p class="when">Good to do now</p><h2>Words you miss</h2><p>${miss} words you got wrong are waiting. It takes a few minutes.</p><a class="btn go" href="#/missed">Practise them</a></section>` : ''}
    <ul class="grid2">${cover('#/dictionary', [['flat', 'red'], ['books', 200, 152, 1.9]], 'Dictionary', 'French, English, Nepali')}${cover('#/charts', [['flat', 'blue'], ['aa', 200, 152, 1.9]], 'Charts to tap and hear', 'Letters, numbers, verbs')}${cover('#/tricky', [['flat', 'pink'], ['lips', 200, 152, 1.9]], 'Tricky letters', 'G and J, H, R, U. 2 min')}${cover('#/words', deckPicture(wordQueue()) || [['flat', 'sun'], ['cards', 200, 152, 1.9]], 'Review my words', `${wordQueueSize()} waiting`)}</ul>
    <div class="shelves">${shelf('road', ['road', 'leaf'], 'Lessons and stories', `${zeroLessons().length + middleLessons().length} lessons, ${chapters().length} story chapters`, R.road + R.story + learnersRow())}
    ${shelf('words', ['cards', 'teal'], 'My words', `${C.words.length} words, ${miss ? `${miss} to practise` : `${wordQueueSize()} waiting`}`, R.words)}
    ${shelf('grammar', ['blocks', 'leaf'], 'Grammar', `${C.v2.grammar?.lessons.length || 0} lessons, and drills`, R.grammar)}
    ${shelf('listen', ['head', 'sun'], 'Listen and read', `${climbs().length + readsteps().length + N('scenes') + longTexts().length + recordings().length} lessons, ${C.listening.length + C.reading.length} questions`, G.listen + R.listen + R.read + R.real)}
    ${shelf('write', ['pen', 'blue'], 'Write', `${N('blocks') + repairs().length + joins().length + TYPING.length} lessons, ${texts.length + guides().length + C.writing.tasks.reduce((a, t) => a + t.prompts.length, 0)} texts`, G.write + R.write)}
    ${shelf('speak', ['mic', 'pink'], 'Speak', `${abouts().length + askSets().length + opinions().length + themes().length + talkCount()} lessons, for all three speaking tasks`, G.speak)}
    ${shelf('test', ['exam', 'sand'], 'Test yourself', `${C.mocks.length} full mock tests, short tests`, G.test)}</div>`, { tab: 'today' });
  document.querySelectorAll('.shelf').forEach(d => d.addEventListener('toggle', () => {
    try { if (d.open) sessionStorage.setItem('tcf-french-shelf', d.dataset.shelf); else if (sessionStorage.getItem('tcf-french-shelf') === d.dataset.shelf) sessionStorage.removeItem('tcf-french-shelf'); } catch { }
  }));
}
// Tests: the exam as one line, then the tests, then one part at a time to practise. Everything is on the page; the four buttons only choose which part you see.
const EXAM = [['listening', 'Listening', 35], ['reading', 'Reading', 60], ['writing', 'Writing', 60], ['speaking', 'Speaking', 12]];
// The four parts of the exam as one line, each as long as it takes. Under it: the minutes, and your level when there is one.
const examLine = () => `<div class="xline"><div aria-hidden="true">${EXAM.map(([k, , m]) => `<i style="flex:${m};background:var(--c-${k})"></i>`).join('')}</div><ul>${EXAM.map(([k, n, m]) => { const l = latest(k); return `<li style="--k:var(--c-${k})"><b>${n}</b>${m} min${l ? `<a href="#/progress">NCLC ${nclcLabel(nclc(k, l.score))}</a>` : ''}</li>`; }).join('')}</ul></div>`;
let part = '';      // the part that is open on the page
function screenTests() {
  const { st, G, R, lastOf } = lists(), done = Object.keys(state.mocks).length, P = { listening: G.steps + G.first + R.listen, reading: R.read, writing: R.write, speaking: R.speak };
  const T = {
    exam: ['#/exam', [['flat', 'sand'], ['bulb', 200, 146, 1.7]], 'The exam in plain words', 'What happens, what to bring', 'How the exam works'],
    quick: ['#/quicktest', [['flat', 'sun'], ['stopw', 200, 148, 1.8]], 'Short timed test', lastOf('test') || '12 questions, 15 minutes', 'Try 12 questions'],
    mock: ['#/mock', ['desk', ['exam', 176, 140, 1.7], ['stopw', 304, 106, .9]], 'Full mock test', done ? `${done} done so far` : 'All four parts, real times', 'Full mock test'],
    timed: ['#/timed', [['flat', 'pink'], ['pen', 142, 146, 1.4], ['mic', 268, 150, 1.35]], 'Timed writing and speaking', 'One task with the clock'],
    level: ['#/placement', [['flat', 'teal'], ['pin', 200, 148, 1.8]], 'Find your starting level', 'About 15 minutes', 'Find my level'],
  };
  const [one, two] = st === 0 ? ['exam', 'quick'] : st === 2 && !state.placement ? ['level', 'mock'] : ['mock', 'quick'], rest = ['quick', 'mock', 'timed', 'level', 'exam'], go = (k, c) => `<a class="btn ${c}" href="${T[k][0]}">${T[k][4]}</a>`;
  try { part ||= sessionStorage.getItem('tcf-french-part') || ''; } catch { } if (!P[part]) part = 'listening';
  render('Tests', `<article class="post first"><a class="pic" href="${T[one][0]}" aria-label="${T[one][4]}">${picture(['desk', ['exam', 140, 146, 1.42], ['stopw', 268, 154, 1.1]], { foot: true })}</a><div class="txt"><h2>The TCF Canada exam</h2><p>Four parts, 2 hours and 47 minutes in all.</p></div>
      ${examLine()}<div class="act two">${go(one, 'primary')}${go(two, '')}</div></article>
    <section class="group"><h3>Take a test</h3>${st === 0 ? '<p class="small muted">Made for after the beginner course. You can look around now.</p>' : ''}<ul class="grid2 strip">${rest.map(k => cover(T[k][0], T[k][1], T[k][2], T[k][3])).join('')}</ul></section>
    <section class="group" id="parts"><h3>Practise one part</h3><div class="tabs2" role="group" aria-label="Which part">${EXAM.map(([k, n]) => `<button data-part="${k}" class="${k === part ? 'on' : ''}" aria-pressed="${k === part}">${n}</button>`).join('')}</div>${EXAM.map(([k]) => `<ul class="rows" data-panel="${k}" ${k === part ? '' : 'hidden'}>${P[k]}</ul>`).join('')}</section>`, { tab: 'tests' });
  view.querySelectorAll('[data-part]').forEach(b => b.onclick = () => {
    part = b.dataset.part; try { sessionStorage.setItem('tcf-french-part', part); } catch { }
    view.querySelectorAll('[data-part]').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); view.querySelectorAll('[data-panel]').forEach(p => { p.hidden = p.dataset.panel !== part; if (!p.hidden) rise(p.children); });
  });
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

const HEAR = [['slow', 'Slow'], ['normal', 'Normal'], ['once', 'Once only']];
// One listening or reading question in practice mode (explanations, replay, transcript).
// was = what was done with this question before (picked), so that it opens with its answer when you come back to it. before = to the question before it.
function practiceItem(item, { title, back, onNext, onPass, note = '', was = {}, before = null }) {
  let picked = was.picked ?? null, answered = picked != null, cur = -1, playing = false;
  const isL = item.skill === 'listening';
  const mode = enMode(); const en = item.en || null;
  let showEn = mode === 'lots', showWhy = mode === 'lots';
  // How the recording is heard: slow, normal, or once only (then the question comes after it, like in the exam). The choice is kept.
  let hear = isL && HEAR.some(h => h[0] === state.settings.hear) ? state.settings.hear : 'normal', heard = false; const once = () => isL && hear === 'once' && !answered;
  const speedOf = () => (hear === 'slow' ? SLOW_STEP : 1) * (hasExamVoices(item) ? 1 : .9);
  const tip = tipCard(item.tag), firstOnes = isL && Object.keys(state.done).filter(id => C.byId[id]?.skill === 'listening').length < 3;
  const lvlChip = `<span class="chip">${item.lvl}</span>${isL && !hasExamVoices(item) ? `<span class="chip">${{ qc: 'Quebec voice', fr: 'France voice', mix: 'Mixed voices' }[item.acc] || ''}</span>` : isL ? '' : `<span class="chip">${esc(item.kind || '')}${KIND_EN[item.kind] && KIND_EN[item.kind] !== item.kind ? ` (${KIND_EN[item.kind]})` : ''}</span>`}<span class="chip">${esc((TIPS[item.tag] || [TAGS[item.tag] || ''])[0])}</span>`;
  const E = (s, cls) => showEn ? enHtml(s, cls) : '';
  const draw = () => {
    const evSet = new Set(item.ev || []);
    const lines = isL ? item.lines.map((l, i) => `<div class="line ${i === cur ? 'now' : ''} ${answered && evSet.has(i) ? 'ev' : ''}" data-line="${i}"><span class="sp">${esc(l[0])}:</span>${esc(l[1])}${E(en?.lines?.[i])}</div>`).join('') : '';
    let text = '';
    if (!isL) {
      let t = esc(item.text);
      if (answered && item.ev) t = t.replace(esc(item.ev), `<mark class="ev">${esc(item.ev)}</mark>`);
      text = `${paperHtml(item, t)}${showEn && en?.text ? `<div class="text-en en" lang="en">${esc(en.text)}</div>` : ''}`;
    }
    const enBtn = en && mode !== 'none' ? `<button class="enbtn ${showEn ? 'on' : ''}" id="enT">${showEn ? 'Hide English' : 'Show English'}</button>` : '';
    render(title, `
      ${note}
      <div class="qtop"><span class="chips">${title.startsWith(isL ? 'Listening' : 'Reading') ? '' : `<span class="chip">${isL ? 'Listening' : 'Reading'}</span>`}${lvlChip}</span>${enBtn}</div>
      ${item.title ? `<h3 style="margin:4px 0">${esc(item.title)}</h3>` : ''}
      ${text}
      ${once() ? `${airHtml(item, { mode: 'once', playing, heard })}${heard ? '' : `<p class="center muted">${AFTER}</p>`}` : isL ? `${airHtml(item, { playing, cur })}${speedHtml({ voice: false, replay: '#again' })}${firstOnes ? '<p class="small muted">Press the big button to listen. The small ones go back one sentence, say it again, or go on. Slower is easier.</p>' : ''}` : ''}
      ${isL && !answered ? `<div class="tabs2" role="group" aria-label="How you hear it">${HEAR.map(([k, n]) => `<button class="${k === hear ? 'on' : ''}" data-hear="${k}" aria-pressed="${k === hear}">${n}</button>`).join('')}</div>` : ''}
      <div class="card" style="margin-top:10px" ${once() && !heard ? 'hidden' : ''}><b lang="fr" class="tapfr">${esc(item.q)}</b>${E(en?.q)}${isL ? whoHtml(item) : ''}
      <div class="small muted" style="margin-top:4px">Pick one answer, then press Check.</div>
      <div class="choices">${item.ch.map((c, i) => {
        let cls = '';
        if (answered) cls = i === item.a ? 'right' : i === picked ? 'wrong' : '';
        else if (i === picked) cls = 'sel';
        return `<button class="choice ${cls}" data-ch="${i}" ${answered ? 'disabled' : ''}><span>${'ABCD'[i]}. ${esc(c)}${E(en?.ch?.[i])}</span></button>${answered && showWhy ? `<div class="why">${i === item.a ? '<b>✓ Right:</b> ' : ''}${esc(item.why[i])}</div>` : ''}`;
      }).join('')}</div>
      ${answered ? '' : `<button class="primary wide" id="check" ${picked == null ? 'disabled' : ''}>Check answer</button>${SKIP}`}
      </div>${tip.replace('class="tip"', 'class="tip after"')}
      ${isL && !once() ? `<div class="transcript ${answered ? '' : 'blur'}" id="tr"><div class="lines tapfr" lang="fr">${lines}</div><button class="cover">Tap to show the words (transcript)</button></div>` : ''}
      ${!isL && !item.long && ['B1', 'B2', 'C1', 'C2'].includes(item.lvl) && longTexts().length ? '<p class="small muted center">Texts get much longer in the exam. Try the <a href="#/long">long texts</a></p>' : ''}
      ${isL && !once() && !item.rec && ['B1', 'B2'].includes(item.lvl) && recordings().length ? '<p class="small muted center">Recordings get much longer in the exam. Try the <a href="#/recordings">long recordings</a></p>' : ''}
      ${isL && !once() && sampleLinks()[0] ? `<p class="small muted center">Want the exam makers' own recordings? <a href="${esc(sampleLinks()[0].url)}" target="_blank" rel="noopener">Official samples</a> (needs internet)</p>` : ''}
    `, { back });
    if (answered) {
      const ok = picked === item.a;
      const bar = document.createElement('div');
      bar.className = 'fbar ' + (ok ? 'good' : 'badf'); bar.setAttribute('role', 'status');
      bar.innerHTML = `<div class="in"><div class="msg">${ok ? 'Correct' : `Not quite. The answer is ${'ABCD'[item.a]}.`}</div>${ok ? '' : '<div class="small fbit">Saved in your mistake notebook to practise again.</div>'}<div class="row">${showWhy ? '' : '<button id="why">Why?</button>'}${before ? '<button id="pv" aria-label="Back to the question before">Back</button>' : ''}<button class="primary" id="next">Next</button></div></div>`;
      document.body.appendChild(bar); document.body.classList.add('hasbar');
      const r = view.querySelector('.choice.right'); if (r && r.getBoundingClientRect().bottom > innerHeight - bar.offsetHeight - 100) r.scrollIntoView({ block: 'center' });      // the bar must not hide the right answer
    }
    wire();
  };
  let turn = 0;
  const playFrom = async (from, to) => {
    const me = ++turn, rate = speedOf(); playing = true; airOn(item, true);
    const ok = await playLines(item, from, to ?? item.lines.length - 1, { rate, onLine: i => { if (me !== turn) return; if (i >= 0) { cur = i; airLine(item, i, rate); } highlight(); } });
    if (me !== turn) return;      // another sentence was started meanwhile
    playing = false; if (ok !== false && to == null) airLine(item, -1); airOn(item, false);
  };
  const highlight = () => view.querySelectorAll('.line').forEach(el => el.classList.toggle('now', Number(el.dataset.line) === cur));
  // The page is drawn again, but the answers stay where they are under the finger.
  const inPlace = fn => { const top = () => view.querySelector('.choices')?.getBoundingClientRect().top || 0, was = top(); fn(); const d = top() - was, right = view.querySelector('.choice.right'); window.scrollTo(0, (window.scrollY || 0) + d); const bar = $('.fbar'), r = right?.getBoundingClientRect(); if (bar && r && (r.bottom > innerHeight - bar.offsetHeight - 12 || r.top < 64)) right.scrollIntoView({ block: 'center' }); };
  const wire = () => {
    view.querySelectorAll('[data-ch]').forEach(b => b.onclick = () => { if (answered) return; picked = Number(b.dataset.ch); view.querySelectorAll('[data-ch]').forEach(x => x.classList.toggle('sel', x === b)); $('#check').disabled = false; });
    const ck = $('#check'); if (ck) ck.onclick = () => { if (picked == null || answered) return; answered = true; was.picked = picked; turn++; stop(); ding(picked === item.a); playing = false; recordAnswer(item, picked === item.a); bump(item.skill); markBlocks(); save(); inPlace(draw); };
    const nx = $('#next'); if (nx) nx.onclick = () => { stop(); onNext(); }; onSkip(() => { turn++; stop(); (onPass || onNext)(); });
    const pv = before && (() => { turn++; stop(); before(); }); if (!answered) onBack(pv); else if (pv) $('#pv').onclick = pv;
    const wy = $('#why'); if (wy) wy.onclick = () => { showWhy = true; draw(); view.querySelector('.choice.right')?.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
    const et = $('#enT'); if (et) et.onclick = () => { showEn = !showEn; inPlace(draw); };
    if (!isL) return;
    view.querySelectorAll('[data-hear]').forEach(b => b.onclick = () => { stop(); playing = false; cur = -1; hear = state.settings.hear = b.dataset.hear; turn++; save(); draw(); });
    if (once()) { $('#play').onclick = async () => { const me = ++turn; playing = true; $('#play').disabled = true; airOn(item, true); const ok = await playLines(item, 0, item.lines.length - 1, { rate: 1, real: true, onLine: i => { if (me === turn) airLine(item, i); } }); if (me !== turn || !view.querySelector('.air.once') || answered || !once()) return; playing = false; if (ok !== false) heard = true; draw(); }; return; }
    $('#play').onclick = () => { if (playing) { turn++; stop(); playing = false; airOn(item, false); } else playFrom(cur < 0 || cur >= item.lines.length - 1 ? 0 : cur); };
    $('#prev').onclick = () => playFrom(Math.max(0, cur - 1), Math.max(0, cur - 1));
    $('#again').onclick = () => playFrom(Math.max(0, cur), Math.max(0, cur));
    $('#nextL').onclick = () => { const n = Math.min(item.lines.length - 1, cur + 1); playFrom(n, n); };
    const tr = $('#tr'); tr.onclick = () => tr.classList.remove('blur');
  };
  onLeave(stop);
  draw();
}

// The questions of this visit: again() shows the one you are at, next() goes on (to one you came back from, or to a new one).
function trail(fresh, show) {
  const L = []; let at = -1;
  const again = () => show(L[at].item, { was: L[at].was, before: at ? () => { at--; again(); } : null });
  return () => { if (at + 1 >= L.length) { const item = fresh(); if (!item) return; L.push({ item, was: {} }); } at++; again(); };
}

// Every level is open. "My level" is the order that fits the learner; #/listening/B1 is one level.
function screenPool(skill, lvl) {
  const all = skill === 'listening' ? C.listening : C.reading, L = ['A1', 'A2', 'B1', 'B2'].filter(v => all.some(x => x.lvl === v)); if (!L.includes(lvl)) lvl = '';
  const pool = lvl ? all.filter(x => x.lvl === lvl) : practicePool(all);
  const tabs = `<nav class="tabs2" aria-label="Level">${['', ...L].map(v => `<a class="${v === lvl ? 'on' : ''}" ${v === lvl ? 'aria-current="true"' : ''} href="#/${skill}${v ? '/' + v : ''}">${v || 'My level'}</a>`).join('')}</nav>`;
  const passed = new Set();      // passed with Skip: not again as long as this page is open and other questions are left
  let recycled = false;
  const go = trail(() => { const rest = pool.filter(x => !passed.has(x.id)), n = nextItem(rest.length ? rest : pool); recycled = n.recycled; return n.item; }, (item, way) => {
    const note = recycled ? `<div class="note">You've done every ${skill} question in this batch. These are repeats (wrong ones first) until the next content batch is added.</div>` : '';
    const c = dayRec().counts[skill] || 0;
    practiceItem(item, { ...way, title: `${skill === 'listening' ? 'Listening' : 'Reading'}, ${c} today`, back: '#/practice', onNext: go, onPass: () => { passed.add(item.id); go(); }, note: tabs + note + (skill === 'listening' && !c && (!lvl || lvl === 'A1') ? firstRow() : '') });
  });
  go();
}

// ---------------- Mistake notebook ----------------
function screenMistakes() {
  const open = Object.values(state.mistakes).filter(m => !m.fixed && C.byId[m.itemId]);
  const fixed = Object.values(state.mistakes).filter(m => m.fixed).length;
  const groups = {};
  for (const m of open) { const k = m.skill + '|' + m.type; (groups[k] ||= []).push(m); }
  const sorted = Object.entries(groups).sort((a, b) => b[1].length - a[1].length);
  let html = `<section class="lead"><h2>${sorted.length ? 'Turn mistakes into points' : 'No open mistakes'}</h2><p>${sorted.length ? 'A mistake is marked fixed when you answer it right later. Start with the biggest group.' : 'When you miss a listening or reading question, it waits here until you get it right.'}</p>${nums([[open.length, 'to fix'], [fixed, 'fixed']])}${sorted.length ? `<a class="btn primary wide startbtn" href="#/fix/${sorted[0][0].replace('|', '/')}">Fix the biggest group</a>` : ''}</section><ul class="rows">`;
  sorted.forEach(([k, list], idx) => {
    const [skill, type] = k.split('|');
    html += `<li><a class="zrow" href="#/fix/${skill}/${type}">${art(skill === 'listening' ? 'head' : 'news', skill === 'listening' ? 'sun' : 'sand')}<span class="grow">${esc(TAGS[type] || type)}<span class="small muted sub">${list.length} ${skill} question${list.length > 1 ? 's' : ''}${idx === 0 ? ', the biggest group' : ''}</span></span></a></li>`;
  });
  html += `</ul>${sorted.length ? `<a class="btn wide" href="#/fix/all/all">Practise all my mistakes (${open.length})</a>` : '<div class="ends"><a class="btn wide primary" href="#/listening">Listening questions</a><a class="btn wide" href="#/reading">Reading questions</a></div>'}`;
  render('Mistake notebook', html, { back: '#/practice', tab: 'practice' });
}
function screenFix(skill, type) {
  const list = Object.values(state.mistakes).filter(m => !m.fixed && C.byId[m.itemId] && (skill === 'all' || (m.skill === skill && m.type === type)))
    .sort((a, b) => (a.date < b.date ? -1 : 1)).map(m => C.byId[m.itemId]);
  let i = 0;
  const go = trail(() => {
    if (i >= list.length) { render('Mistakes', `<div class="card center"><div class="big">✓</div><p>Group finished.</p></div><a class="btn primary wide" href="#/mistakes">Back to notebook</a>`, { back: '#/mistakes' }); return null; }
    return list[i++];
  }, (item, way) => practiceItem(item, { ...way, title: `Mistake ${list.indexOf(item) + 1} of ${list.length}`, back: '#/mistakes', onNext: () => go() }));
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
      ${host(`<div class="zword tapfr" lang="fr">${esc(p.fr)}</div>`, { tint: 'sun', long: p.fr.length > 38 })}
      <section class="learncard"><div class="zen">${esc(p.en)}</div>${pronHtml(p.fr)}
        <div class="row hearrow"><button class="primary" id="hear">🔊 Listen</button><button id="slow">🐢 Slower</button>${loopBtn()}</div>${speedHtml()}<div id="sp"></div>${wordByWord(p.fr)}</section>
      <div class="row"><button class="grow" id="again">↻ Again later</button><button class="primary grow" id="ok">✓ Got it</button></div>
      <p class="center small muted">${c} practised today, phrase ${(i % order.length) + 1} of ${order.length}</p>
      <div class="card"><b>${esc(task.name)}</b><div class="small muted">${esc(task.info)}</div>
        ${task.model ? `<details class="tpl"><summary>Model answer</summary><p><button class="ghost" data-say="${esc(task.model.fr)}">🔊</button> <span lang="fr" class="tapfr">${esc(task.model.fr)}</span></p><p class="small muted">${esc(task.model.en)}</p></details>` : ''}
      </div>`, { back: '#/practice', tab: 'practice' });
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
const taskTabs = (task, end = '') => `<div class="tabs2">${C.writing.tasks.map(t => `<button class="${t.id === task.id ? 'on' : ''}" data-task="${t.id + end}">${esc(t.short)}</button>`).join('')}</div>`;
const wireTabs = () => view.querySelectorAll('[data-task]').forEach(b => b.onclick = () => { location.hash = '#/writing/' + b.dataset.task; });
// All topics of one task. The green mark means that a text for it is saved.
function screenTopics(task) {
  const did = new Set(state.writings.map(w => w.prompt)), n = task.prompts.filter(p => did.has(p.id)).length;
  render('All topics', `${taskTabs(task, '/all')}
    <section class="lead"><h2>${esc(task.name)}</h2><p>${n ? `${n} of ${task.prompts.length} written` : `${task.prompts.length} topics`}, ${task.min} to ${task.max} words each. ${task.id === 't3' ? `They belong to ${byKind(task).length} themes` : `They are only ${byKind(task).length} kinds of text`}, so a few beginnings help you with many topics. Every topic has a plan and two good examples, a simple one and a richer one.</p></section>
    ${byKind(task).map(k => `<section class="group"><h3>${esc(k.name)}</h3>${k.what ? `<p class="small muted">${esc(k.what)}</p>` : ''}${kindSentences(k)}<ul class="rows list">${k.topics.map(p => `<li data-k="writing"><a class="zrow" href="#/writing/${task.id}/${p.id}">${pic(topicThumb(p.id), mark(did.has(p.id)))}<span class="grow">${esc(V2.topicName(p))}<span class="small muted sub">${esc(p.en)}</span></span></a></li>`).join('')}</ul></section>`).join('')}
    <p class="small muted">Written for this app, on the themes that come up most. They are not real exam questions.</p>`, { back: '#/writing/' + task.id, tab: 'practice' });
  wireTabs();
}
function screenWriting(taskId, promptId) {
  const task = C.writing.tasks.find(t => t.id === taskId) || C.writing.tasks[0];
  if (promptId === 'all') return screenTopics(task);
  const did = new Set(state.writings.map(w => w.prompt)), fresh = task.prompts.filter(p => !did.has(p.id)), pool = fresh.length ? fresh : task.prompts;      // another topic every day, first the ones you never wrote
  const prompt = task.prompts.find(p => p.id === promptId) || pool[Math.abs(daysBetween(state.createdAt, today())) % pool.length];
  const draftKey = 'draft-' + task.id + '-' + prompt.id;
  const draft = localStorage.getItem(draftKey) || '';
  render('Writing', `
    ${taskTabs(task)}
    ${nextGuide(task.id) ? `<ul class="rows list" style="margin-bottom:14px"><li data-k="writing"><a class="zrow" href="#/write/${nextGuide(task.id).id}">${stopPic({ kind: 'write', id: nextGuide(task.id).id })}<span class="grow">New to this task? Write one step by step<span class="small muted sub">Six phrases, a plan, then one small part at a time</span></span></a></li></ul>` : ''}
    <div class="card"><div class="taskhead">${pic(topicThumb(prompt.id))}<span class="grow"><b>${esc(task.name)}</b><span class="small muted sub">${task.min} to ${task.max} words</span></span></div>
      <p style="margin:12px 0 0" lang="fr" class="tapfr">${esc(prompt.fr)}</p><p class="small muted" style="margin:4px 0 0">${esc(prompt.en)}</p>
      <a class="btn wide" id="topics" style="margin-top:14px" href="#/writing/${task.id}/all">Choose another topic, ${task.prompts.length} in all</a></div>
    ${V2.planHtml(prompt.id)}${kindHtml(prompt.id)}
    ${accentBar('txt', true)}<textarea id="txt" lang="fr" autocorrect="off" spellcheck="false" autocapitalize="sentences" placeholder="Écrivez ici…">${esc(draft)}</textarea>
    ${wordBar(task.min, task.max)}<div class="counter" id="cnt"></div>
    ${V2.writingHelpHtml(task.id, fitOf(prompt.id))}
    ${V2.exampleHtml(prompt.id) ? `<details class="card" style="margin-top:10px"><summary>A simple example</summary><p class="small muted">Short sentences, enough for a first goal. Write your own text first: you learn more that way.</p>${V2.simpleHtml(prompt.id)}</details>
    <details class="card" style="margin-top:10px"><summary>A richer example</summary><p class="small muted">The same topic with longer sentences, for later.</p>${V2.exampleHtml(prompt.id)}</details>` : ''}
    <div class="card" style="margin-top:10px"><b>Self-check</b>${checksOf(prompt.id, C.writing.checklist[task.id]).map((c, i) => `<label class="check"><input type="checkbox" data-c="${i}"> <span>${esc(c)}</span></label>`).join('')}</div>
    <button class="primary wide" id="save">Save this text</button>
    ${guideRows(task.id)}
    ${state.writings.filter(w => w.task === task.id).length ? `<details class="tpl" style="margin-top:4px"><summary>My saved texts (${state.writings.filter(w => w.task === task.id).length})</summary>${state.writings.filter(w => w.task === task.id).slice(-5).reverse().map(w => `<div class="card small"><div class="muted">${niceDay(w.date)}, ${w.words} words${w.lvl ? `, rough level ${esc(w.lvl)}` : ''}</div><div style="white-space:pre-wrap">${esc(w.text)}</div></div>`).join('')}<a class="btn wide" id="alltexts" href="#/mytexts">See all my texts, ${state.writings.length} in all</a></details>` : ''}
  `, { back: '#/practice', tab: 'practice' });
  wireTabs(); V2.wireSimple();
  const ta = $('#txt'), cnt = $('#cnt');
  const upd = () => {
    const n = wc(ta.value);
    cnt.textContent = `${n} words, aim for ${task.min} to ${task.max}` + (n && n < task.min ? `. ${task.min - n} more needed` : n > task.max ? `. ${n - task.max} too many` : '');
    fillBar(n); cnt.className = 'counter ' + (n < task.min ? 'low' : n > task.max ? 'high' : 'okc');
    put(draftKey, ta.value);
  };
  ta.oninput = upd; upd();
  V2.wireWritingHelp(ta, task.id, prompt);
  $('#save').onclick = () => {
    const n = wc(ta.value); if (n < 10) { toast('Write a bit more first.'); return; }
    keepText({ task: task.id, prompt: prompt.id, text: ta.value, words: n, ...V2.draftMark() });
    bump('writing'); markBlocks(); if (save()) localStorage.removeItem(draftKey);
    if (!V2.exampleHtml(prompt.id)) { toast('Saved ✓'); location.hash = '#/today'; return; }
    render('Your text is saved', `<section class="lead"><h2>Now compare</h2><p>${V2.draftMark().lvl ? `Rough level of your text: <b>${esc(V2.draftMark().lvl)}</b>. ` : ''}Read the example too. Find one thing in it that you want to use next time.</p></section><b>Your text, ${n} words</b><div class="mtext" lang="fr" style="white-space:pre-wrap">${esc(ta.value)}</div>${V2.rulesFor(ta.value, task, prompt)}
      <b>A simple example</b>${V2.simpleHtml(prompt.id)}<details class="card" style="margin:14px 0"><summary>A richer example, for later</summary>${V2.exampleHtml(prompt.id)}</details><div class="ends"><a class="btn wide primary startbtn" href="#/today">Back to your path</a><a class="btn wide" href="#/writing/${task.id}/${prompt.id}">Write it again, better</a></div>`, { back: '#/writing', tab: 'practice' }); V2.wireSimple();
  };
}

// ---------------- Placement test ----------------
const AFTER = 'The question comes after the recording, like in the computer exam.';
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
  const intro = () => render('Placement test', `<section class="lead"><h2>Find where to start</h2><p>About 15 minutes: ${P.listening.length} listening and ${P.reading.length} reading questions, from easy to harder, then a few yes/no questions about writing and speaking.</p><p>No explanations until the end. It's fine to guess. This only sets your starting point.</p><button class="primary wide startbtn" id="go">Start</button></section>`, { back: '#/today' });
  const question = it => {
    let picked = null, played = false;
    const draw = () => {
      render(`Question ${i + 1} of ${items.length}`, `
        <div class="row" style="margin-bottom:6px"><span class="chip">${it.skill === 'listening' ? '🎧 Listening' : '📖 Reading'}</span></div>
        ${it.skill === 'reading' ? `<div class="text">${esc(it.text)}</div>` : `${airHtml(it, { mode: 'one', heard: played, label: played ? 'Play again' : 'Play' })}`}
        ${it.skill === 'listening' && !played ? `<p class="center muted">${AFTER}</p>` : `<div class="card" style="margin-top:10px"><b>${esc(it.q)}</b><div class="choices">${it.ch.map((c, k) => `<button class="choice ${k === picked ? 'sel' : ''}" data-ch="${k}">${'ABCD'[k]}. ${esc(c)}</button>`).join('')}</div>
        <button class="primary wide" id="nx" ${picked == null ? 'disabled' : ''}>Next</button></div>`}`, { back: '#/today' });
      const pl = $('#play'); if (pl) pl.onclick = async () => { airOn(it, true); pl.disabled = true; const me = i; await playLines(it, 0, it.lines.length - 1, { rate: 0.9, real: true, onLine: k => { if (me === i) airLine(it, k, .9); } }); if (me === i && pl.isConnected) { played = true; draw(); } };
      view.querySelectorAll('[data-ch]').forEach(b => b.onclick = () => { picked = Number(b.dataset.ch); draw(); });
      const nx = $('#nx'); if (nx) nx.onclick = () => { stop(); res.push({ skill: it.skill, lvl: it.lvl, ok: picked === it.a }); step(); };
    };
    draw();
  };
  const selfCheck = () => {
    render('Writing and speaking', `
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
      <p class="small muted">This is a rough estimate from a short test. Your mock tests will replace it with real scores.</p></div>
      <div class="card"><b>Review</b><ul class="list">${items.map((it, k) => `<li class="small">${res[k].ok ? '<span class="ok">✓</span>' : '<span class="bad">✗</span>'} ${esc(it.q)} — <b>${esc(it.ch[it.a])}</b><div class="muted">${esc(it.why[it.a])}</div></li>`).join('')}</ul></div>
      <a class="btn primary wide" href="#/today">Go to today's plan</a>`, { back: '#/today' });
  };
  intro(); $('#go').onclick = step;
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
  const st = stage(), run = streak(); const week = last7.slice().reverse(); const inDay = d => Object.entries(state.days[d]?.counts || {}).reduce((a, [k, n]) => a + (k === 'feed' || k === 'sec' ? 0 : n), 0);
  const tile = (n, t, pic, tint) => `<div class="tile" style="background:${TINT[tint][0]}"><b>${n}</b><span>${t}</span>${photoOf(pic, `<svg viewBox="-50 -50 100 100" aria-hidden="true">${object(pic)}</svg>`, true)}</div>`;
  const miss = missedOpen().length;
  const ROUNDS = [['answer', 'Listen and answer'], ['pairs', 'Sound pairs'], ['dictation', 'Type what you hear'], ['test', 'Short timed test']];
  const scores = ROUNDS.map(([k, n]) => { const L = roundsOf(k); if (!L.length) return ''; const x = L[L.length - 1], f = L[0]; return `<li><a class="zrow" href="#/${k === 'test' ? 'quicktest' : k}"><span class="grow">${n}<span class="small muted sub">${L.length === 1 ? 'First time' : `${L.length} times, first score ${f.r} of ${f.of}`}</span></span><b>${x.r} of ${x.of}</b></a></li>`; }).join('');
  const exam = `<div class="card"><h2>Goal: NCLC ${goal7 ? '7' : '5'} in all 4 skills</h2>${bars}
      <div class="small muted">Lines mark NCLC 5 and 7. Scores come from your latest mock, or from the last texts and answers that the app checked.</div></div>
    ${(() => { const cp = V2.checkpoint(); const w = V2.weakestSkill();
      return `<div class="card"><h3 style="margin-top:0">📍 Month-3 checkpoint</h3>${cp.status === 'wait' ? `<p class="small">In ${cp.daysLeft} days (after week 12) a full mock decides whether your goal moves up to NCLC 7.</p>` : cp.status === 'due' ? `<p class="small">Due now: take one full mock (all 4 parts).</p><a class="btn primary" href="#/mock">Mock test</a>` : `<p class="small">Mock of ${esc(niceDay(cp.mock.date))}: ${['listening', 'reading', 'writing', 'speaking'].map(k => `${k[0].toUpperCase()} N${nclcLabel(cp.levels[k])}`).join(', ')}</p><p class="${cp.all5 ? 'ok' : ''}"><b>${cp.all5 ? 'On track: goal is now NCLC 7 ⭐' : 'Goal stays NCLC 5 for now. Keep going!'}</b></p>`}
        ${w ? `<p class="small muted">Weakest skill right now: <b>${w}</b> (gets +10 min in the daily plan).</p>` : ''}</div>`; })()}
    <a class="btn wide" href="#/mock">Mock tests</a>
    <p class="center small"><a href="#/placement">Retake placement test</a></p>`;
  // The words you learned last, as a wall of pictures. Tap one to hear it.
  const seen = new Map(); for (const l of zeroLessons()) if (state.zero[l.id]) for (const it of l.kind === 'letter' ? l.phrases || [] : l.items) if (it.fr.length < 24) seen.set(it.fr, it); const wall = [...seen.values()].slice(-18).reverse(), L = lights();
  render('Progress', `${cityHtml({ tall: true, sweep: true })}<p class="won"><span class="lit"><i></i><span><b class="cnt">${L.on}</b> of ${L.all} words. Every new word lights up your city.</span></span></p>
    <section class="lead"><h2>${run ? `${run} day${run > 1 ? 's' : ''} in a row` : 'Your week'}</h2>
      <div class="week">${week.map(d => { const on = dayCounts(d), some = inDay(d) > 0; return `<div class="${on ? 'on' : some ? 'some' : ''}"><i>${on ? '✓' : some ? '•' : ''}</i><span>${new Date(d + 'T12:00').toLocaleDateString('en-CA', { weekday: 'short' })}</span><span class="vh">${on ? 'done' : some ? 'started' : 'no practice'}</span></div>`; }).join('')}</div>
      <p class="small muted">${stage() === 0 ? `A day gets a check when you finish ${DAY} stops.` : 'A day gets a check when you finish 2 things from your plan.'} A missed day takes nothing away.</p></section>
    ${fourRings()}
    <div class="tiles4">${fromZero() ? tile(`${zeroDone()}<small> of ${zeroLessons().length}</small>`, 'lessons', 'books', 'teal') : tile(Object.keys(state.grammar).length, 'grammar lessons', 'puzzle', 'teal')}${tile(Object.keys(state.cards).length, 'words in your cards', 'cards', 'sun')}${tile(Object.values(state.days).reduce((a, d) => a + (d.counts?.speaking || 0), 0), 'times you spoke', 'mic', 'pink')}${tile(state.writings.length, 'texts written', 'pen', 'blue')}</div>
    ${hoursCard()}
    ${wall.length ? `<section class="group"><h3 class="spread">Your newest words<a class="more" href="#/wordlist">All words</a></h3><div class="wrow">${wordWall(wall)}</div></section>` : ''}
    <section class="group"><h3>Your practice scores</h3>${scores ? `<ul class="rows">${scores}</ul>` : '<p class="muted">Your scores show up here after your first short practice.</p>'}</section>
    ${miss ? `<ul class="rows">${row('#/missed', ['again', 'teal'], 'Words you miss', `${miss} on your list`, 'words')}</ul>` : ''}
    ${canRow()}
    ${st < 2 ? pathCard(st) : ''}
    ${st < 2 ? '' : exam}
    <details class="later"><summary>More numbers</summary><div class="card"><table class="sc">
      <tr><td>Listening questions right, last 7 days</td><td>${acc('listening')}</td></tr>
      <tr><td>Reading questions right, last 7 days</td><td>${acc('reading')}</td></tr>
      <tr><td>Grammar lessons done</td><td>${Object.keys(state.grammar).length}</td></tr>
      <tr><td>Shadowing, last 7 days</td><td>${last7.reduce((a, d) => a + (state.shadow[d]?.mins || 0), 0)} min</td></tr>
      <tr><td>Open exam mistakes</td><td>${Object.values(state.mistakes).filter(m => !m.fixed).length}</td></tr>
      <tr><td>Weeks studying</td><td>${weeks.toFixed(1)}</td></tr></table></div></details>
    ${st < 2 ? `<details class="later"><summary>Exam scores</summary>${exam}</details>` : ''}`, { tab: 'progress' });
  wireWall(view); wireHours(view);
}
const monthThreeGoal = V2.monthThreeGoal;

// ---------------- Settings ----------------
const openMistakes = () => Object.values(state.mistakes).filter(m => !m.fixed).length;
// The Profile page is a short list. Each line says how it is set now and opens in place; which ones are open stays while you use the page.
const panes = new Set();
const PANE = {
  account: () => sync.user ? (sync.status === 'offline' ? 'Offline, it syncs when you are back' : 'Signed in, it syncs by itself') : sync.enabled ? 'Signed out: your progress is only on this device' : 'Your progress is saved on this device',
  learn: () => `${LENGTHS.find(l => l[0] === (state.settings.dayMin || USUAL))?.[1]} a day, ${state.settings.newPerDay} new words`,
  sound: () => `${hasTeachers() && state.settings.teacher !== 'device' ? state.settings.teacher === 'm' ? 'The man speaks' : 'The woman speaks' : 'This device speaks'}, speed ${state.settings.pace || 1}×`,
  look: () => ({ light: 'Light', dark: 'Dark' })[state.settings.theme] || 'Same as this device',
  hear: () => 'Shows which of your words were clear',
  backup: () => 'Keep a copy, or bring one back',
  keys: () => 'Answer without the mouse',
};
const pane = (id, face, name, h, more = '') => `<details class="shelf pane ${more}" data-pane="${id}" ${panes.has(id) ? 'open' : ''}><summary>${art(...face)}<span class="grow">${name}<span class="sub">${esc(PANE[id]())}</span></span></summary><div class="pbody">${h}</div></details>`;
const syncWords = () => ({ off: 'Connecting', 'signed-out': 'Signed out', 'signed-in': 'Signed in', syncing: 'Syncing…', synced: `Synced ✓${sync.lastSync ? ' at ' + sync.lastSync.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : ''}`, offline: 'Offline. Everything is saved here and syncs when you are back online.', error: 'Sync did not work just now. It tries again by itself.' })[sync.status] || sync.status;
function screenSettings(what) {      // #/settings/time = straight to the study time, from "Change it" on the home page
  if (what === 'time') panes.add('learn');
  if (sync.status === 'signed-out' && !panes.size) panes.add('account');
  const st = { off: 'Connecting', 'signed-out': 'Signed out', 'signed-in': 'Signed in', syncing: 'Syncing…', synced: 'Synced ✓', offline: 'Offline, saved when you are back online', error: 'Sync error' }[sync.status] || sync.status;
  const doneNow = zeroDone(), run = streak();
  render('Profile', `<section class="prof">${art(state.settings.teacher === 'm' ? 'p7' : 'p2', 'sun')}<div><h2>${doneNow ? `${doneNow} lesson${doneNow > 1 ? 's' : ''} done` : 'Welcome'}</h2><p>${sync.user ? `${esc(sync.user.email)}, ${esc(st).toLowerCase()}` : 'Saved on this device'}</p></div></section>
    ${nums([[run, run === 1 ? 'day in a row' : 'days in a row', '#/progress'], [Object.keys(state.cards).length, 'words', '#/wordlist'], [lights().on, 'lights in your city', '#/progress']])}
    <ul class="rows">${row('#/progress', ['medal', 'sun'], 'My progress', 'Scores, streak and goal', 'mock')}${row('#/road', ['road', 'leaf'], 'From zero to the exam', 'How long it takes, and what helped others', 'extra')}${openMistakes() ? row('#/mistakes', ['look', 'pink'], 'Mistakes to fix', `${openMistakes()} waiting`, 'writing') : ''}<li><button class="zrow plain" id="forClaude">${art('list', 'blue')}<span class="grow">Copy today for Claude<span class="small muted sub">Your mistakes and topic, ready to paste</span></span></button></li></ul>
    <div class="shelves">${pane('account', ['mail', 'teal'], 'Account and sync', `
      ${!sync.enabled ? `<p class="small muted">Sync isn't set up yet (Firebase config missing). Your progress is saved on this device. Use Backup below.</p>` :
      sync.user ? `<p>${esc(sync.user.email)}<br><span class="small muted" id="syncline" role="status">${esc(syncWords())}</span></p><p class="small muted">Your progress syncs by itself, also when you come back to the app. Sign in with the same email on each device.</p>${sync.onlyHere ? `<p class="small muted">Your account is full. Your ${sync.onlyHere} oldest texts are only on this device, so download a backup now and then.</p>` : ''}<div class="row"><button id="syncNow">Sync now</button><button id="out">Sign out</button></div>` :
      `<p class="small muted"><span id="syncline" role="status">${esc(syncWords())}</span>. Your progress is only on this device. Sign in once on each device, with the same email. After that it syncs by itself.</p>
       <form id="sign" novalidate><label class="field">Email<input type="email" id="em" name="email" autocomplete="username" autocapitalize="none" spellcheck="false" enterkeyhint="next"></label>
       <label class="field">Password, 6 characters or more<input type="password" id="pw" name="password" autocomplete="current-password" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go"></label>
       <p class="small"><button type="button" class="ghost" id="see" aria-pressed="false">Show password</button></p>
       <p class="small" id="signsay" role="alert" hidden></p>
       <div class="row"><button class="primary grow" id="in">Sign in</button><button type="button" class="grow" id="up">Create account</button></div></form>
       <p class="small"><a href="#" id="forgot">Forgot password?</a></p>`}`)}
    ${pane('learn', ['book', 'leaf'], 'Learning', `
      <label class="pref"><span>My starting point</span><select id="pathSel"><option value="zero">I start from zero</option><option value="some">I know some French</option></select></label>
      <p class="small muted">If you know some French, you get the full exam plan at once.</p>
      <label class="pref"><span>English help</span><select id="enh"><option value="auto">Auto (now: ${EN_LABEL[enMode()]})</option><option value="lots">Lots: English under every line</option><option value="some">Some: tap "Show English"</option><option value="none">None: French only</option></select></label>
      <p class="small muted">Auto gives you less English as your level goes up. Mock tests are always French only, like the real exam.</p>
      <label class="pref"><span>Time for French each day</span><select id="dayMin">${LENGTHS.map(([m, n]) => `<option value="${m}">${n}</option>`).join('')}</select></label>
      <p class="small muted">This sets how many stops your day has.</p>
      <label class="pref"><span>New words per day</span><select id="npd">${[5, 8, 10, 12, 15, 20].map(r => `<option value="${r}">${r}</option>`).join('')}</select></label>
      <label class="pref"><span>Write how it sounds in</span><select id="pron"><option value="both">English and नेपाली</option><option value="ne">नेपाली only</option><option value="en">English only</option></select></label>
      <label class="pref"><span>Meanings of words in</span><select id="mean"><option value="both">English and नेपाली</option><option value="en">English only</option></select></label>`)}
    ${pane('sound', ['head', 'sun'], 'Sound and voices', `
      <p class="prefh">Sound speed, for the whole app</p>${speedHtml({ open: true })}<p class="small muted">The same slider is on every screen with sound. Only the tests play at exam speed.</p>
      ${hasTeachers() ? `<label class="pref"><span>Who speaks</span><select id="teach"><option value="w">Woman (Canada)</option><option value="m">Man (Canada)</option><option value="device">This device's own voice</option></select></label>
      <p class="small muted">The woman and the man are computer voices. In exam listening both speak, one voice for each person.</p>` : ''}
      <label class="pref"><span>Main voice</span><select id="acc"><option value="qc">Canada (Quebec)</option><option value="fr">France</option></select></label>
      <p class="small muted">If your device has no Quebec voice, you hear the French one. On this device: Quebec ${hasVoice('qc') ? '✓' : '✗ (download a French (Canada) voice)'}, France ${hasVoice('fr') ? '✓' : '✗'}</p>
      <label class="pref"><span>Sounds for right and wrong answers</span><select id="dings"><option value="on">On</option><option value="off">Off</option></select></label>
      <label class="pref"><span>Quiet sounds of the place</span><select id="around"><option value="on">On</option><option value="off">Off</option></select></label><p class="small muted">In scenes and talks you softly hear the café, the bus or the street. Never in a test.</p>
      ${canBuzz() ? `<label class="pref"><span>Light tap you can feel</span><select id="buzz"><option value="off">Off</option><option value="on">On</option></select></label>
      <p class="small muted">Your iPhone taps your finger softly when you press an answer. If answers stop working, switch it off here.</p><button class="wide" id="buzzTry">Try the light tap</button>` : ''}
      <button class="wide" id="testv" style="margin-top:14px">🔊 Test voices</button>`)}
    ${pane('look', ['moon', 'blue'], 'Light or dark', `
      <label class="pref"><span>Theme</span><select id="theme"><option value="auto">Same as this device</option><option value="light">Light</option><option value="dark">Dark</option></select></label>`)}
    ${pane('hear', ['mic', 'pink'], 'Speech checker', '<div id="hearBox"></div>')}
    ${pane('backup', ['suitcase', 'sand'], 'Backup', `<div class="row"><button class="grow" id="bk" aria-label="Download backup">⬇︎ Download</button><label class="btn grow">⬆︎ Restore<input type="file" id="rs" accept="application/json,.json" hidden></label></div><div id="copies"></div>`)}
    ${pane('keys', ['keys', 'teal'], 'Keys on a computer', keysHelp(), 'kbds')}</div>
    <div class="card"><ul class="rows"><li><a class="zrow" href="#/real">${art('radio', 'leaf')}<span class="grow">Real French and useful links</span></a></li><li><button class="zrow plain" id="askHelp">${art('group', 'sun')}<span class="grow">Ask somebody to check the app<span class="small muted sub">Send a page to a person who speaks French or Nepali: 20 taps, 3 minutes</span></span></button></li><li><a class="zrow" href="#/credits">${art('heart', 'pink')}<span class="grow">Credits and licences</span></a></li></ul>
      <button class="wide" id="upd" style="margin-top:8px">Check for update</button><p class="small muted">TCF French v${VERSION}. ${C.listening.length} listening, ${C.reading.length} reading practice questions, ${C.mocks.length} mock test${C.mocks.length === 1 ? '' : 's'}, ${C.words.length} words.</p></div>`, { tab: 'settings' });
  $('#askHelp').onclick = async () => {      // check.html: the person hears or reads 20 things and sends the result back as a text
    const url = new URL('check.html', location.href.split('#')[0]).href;
    try { if (navigator.share) { await navigator.share({ title: 'TCF French', url }); return; } } catch (e) { if (e.name === 'AbortError') return; } copy(url, 'Link copied. Send it in a message.');
  };
  $('#pathSel').value = state.path === 'some' ? 'some' : 'zero'; $('#pathSel').onchange = e => { state.path = e.target.value; save(); toast('Your plan was updated ✓'); };
  $('#enh').value = state.settings.enHelp || 'auto'; $('#enh').onchange = e => { state.settings.enHelp = e.target.value; save(); screenSettings(); };
  $('#theme').value = ['light', 'dark'].includes(state.settings.theme) ? state.settings.theme : 'auto'; $('#npd').value = String(state.settings.newPerDay); $('#dayMin').value = String(state.settings.dayMin || USUAL);
  $('#mean').value = state.settings.mean || 'both'; $('#mean').onchange = e => { state.settings.mean = e.target.value; save(); };
  $('#pron').value = state.settings.pron || 'both'; $('#pron').onchange = e => { state.settings.pron = e.target.value; save(); };
  $('#acc').value = state.settings.accent || 'qc'; $('#acc').onchange = e => { state.settings.accent = e.target.value; setMainAccent(e.target.value); save(); screenSettings(); };
  if ($('#teach')) { $('#teach').value = state.settings.teacher || 'w'; $('#teach').onchange = e => { state.settings.teacher = e.target.value; setTeacher(e.target.value); save(); screenSettings(); }; }
  $('#dings').value = state.settings.dings === false ? 'off' : 'on'; $('#dings').onchange = e => { state.settings.dings = e.target.value === 'on'; save(); ding(true); };
  $('#around').value = state.settings.around === false ? 'off' : 'on'; $('#around').onchange = e => { state.settings.around = e.target.value === 'on'; save(); };
  if ($('#buzz')) { $('#buzz').value = state.settings.buzz === true ? 'on' : 'off'; $('#buzz').onchange = e => { state.settings.buzz = e.target.value === 'on'; save(); setBuzz(); }; $('#buzzTry').onclick = () => toast(state.settings.buzz === true ? 'Did you feel a light tap?' : 'Switch it on first, then press again.'); }
  hearSettings($('#hearBox')).then(() => { const b = $('#hearBox'); if (b && !b.innerHTML) b.closest('.pane').remove(); });      // a device that can't do it shows no empty line
  view.querySelectorAll(".pane").forEach(d => {
    d.addEventListener('toggle', () => (d.open ? panes.add(d.dataset.pane) : panes.delete(d.dataset.pane)));
    d.addEventListener('change', () => setTimeout(() => { const x = d.querySelector('.sub'); if (x) x.textContent = PANE[d.dataset.pane](); }));
  });
  $('#forClaude').onclick = () => copy(V2.forClaudeText());
  $('#theme').onchange = e => { state.settings.theme = e.target.value; swapLook(applyTheme); save(); };
  $('#npd').onchange = e => { state.settings.newPerDay = Number(e.target.value); save(); };
  $('#dayMin').onchange = e => { state.settings.dayMin = Number(e.target.value); save(); };
  if (what === 'time') setTimeout(() => { const s = $('#dayMin'); s?.scrollIntoView?.({ block: 'center' }); s?.focus({ preventScroll: true }); }, 60);
  $('#testv').onclick = async () => { if (hasTeachers() && state.settings.teacher !== 'device') await speak('bonjour'); await speak('Bonjour, je suis la voix du Québec.', { accent: 'qc' }); await speak('Bonjour, je suis la voix de France.', { accent: 'fr' }); };
  $('#bk').onclick = exportBackup; copiesBox($('#copies'), screenSettings);
  $('#rs').onchange = async e => { const f = e.target.files[0]; if (!f) return; if (!confirm('Replace the progress on this device with this backup? The texts you have written here stay.')) return; try { await importBackup(f); toast('Restored ✓'); screenSettings(); } catch (err) { toast(err.message); } };
  $('#upd').onclick = async () => { const r = await navigator.serviceWorker?.getRegistration(); if (r) { await r.update(); toast('Checked. If there is a new version, the app loads it by itself in a moment.'); } else location.reload(); };
  // The answer stays beside the button: a short note at the edge is easily missed while the keyboard is open.
  const SIGN = { 'auth/invalid-credential': 'Wrong email or password. No account yet? Tap “Create account”.', 'auth/wrong-password': 'Wrong password.', 'auth/user-not-found': 'There is no account with this email yet. Tap “Create account”.', 'auth/email-already-in-use': 'That email already has an account. Tap “Sign in”.', 'auth/network-request-failed': 'No internet connection. Your progress is safe on this device.',
    'auth/invalid-email': 'This email does not look right. Check it once more.', 'auth/missing-email': 'Type your email first.', 'auth/weak-password': 'This password is too easy. Take 6 characters or more.', 'auth/too-many-requests': 'Too many tries. Wait a few minutes, or tap “Forgot password?”.', 'auth/user-disabled': 'This account is switched off.' };
  const signSay = t => { const x = $('#signsay'); if (x) { x.textContent = t; x.hidden = !t; } }, signBad = e => signSay(SIGN[navigator.onLine ? e.code : 'auth/network-request-failed'] || 'That did not work just now. Try again in a moment.');
  const auth = async create => {
    const em = $('#em').value.trim(), pw = $('#pw').value, B = [$('#in'), $('#up')]; if (B[0].disabled) return;
    if (!em || pw.length < 6) { signSay('Enter your email and a password of 6 characters or more.'); $(em ? '#pw' : '#em').focus(); return; }
    signSay(''); B.forEach(b => b.disabled = true); const b = B[+create], was = b.textContent; b.textContent = 'One moment…';
    try { await signIn(em, pw, create); toast(create ? 'Account created ✓' : 'Signed in ✓'); } catch (e) { signBad(e); }
    B.forEach(x => x.disabled = false); b.textContent = was;
  };
  if ($('#in')) {
    $('#sign').onsubmit = e => { e.preventDefault(); auth(false); }; $('#up').onclick = () => auth(true);
    $('#see').onclick = e => { const p = $('#pw'), on = p.type === 'password'; p.type = on ? 'text' : 'password'; e.currentTarget.textContent = on ? 'Hide password' : 'Show password'; e.currentTarget.setAttribute('aria-pressed', on); };
    $('#forgot').onclick = async e => { e.preventDefault(); const em = $('#em').value.trim(); if (!em) { signSay('Type your email first.'); $('#em').focus(); return; } try { await resetPassword(em); signSay('An email is on its way. Look in the spam folder, too.'); } catch (x) { signBad(x); } };
  }
  if ($('#out')) { $('#out').onclick = async () => { await signOutUser(); }; $('#syncNow').onclick = () => syncNow(); }
}

function screenCredits() {
  render('Credits & licences', `<section class="lead"><h2>Thank you</h2><p>Who and what this app is built with, and the licence of each part.</p></section><div class="card small">${C.credits || ''}${V2.creditsV2()}</div>`, { back: '#/settings', tab: 'settings' });
}

function applyTheme() {
  const t = state.settings.theme;
  if (!['light', 'dark'].includes(t)) document.documentElement.removeAttribute('data-theme'); else document.documentElement.dataset.theme = t;      // without it look.css follows the device
  const dark = t === 'dark' || (t !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches); document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#0c1518' : '#ffffff');
}
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);

// ---------------- Router ----------------
const routes = {
  today: screenToday, tests: screenTests, unit: n => screenUnit(Number(n)), words: screenWords, wordlist: screenWordList, practice: screenPractice,
  listening: id => screenPool('listening', id), reading: id => screenPool('reading', id),
  speaking: screenSpeaking, writing: screenWriting, mistakes: screenMistakes, fix: screenFix,
  placement: screenPlacement, mock: screenMock, mockstart: screenMockStart, mockrun: screenMockRun, mockresult: screenMockResult, timed: screenTimed, mockreview: screenMockReview, mockscore: screenMockScore,
  progress: screenProgress, settings: screenSettings, credits: screenCredits,
  feed: screenFeed, build: screenBuild, scene: screenScene, ear: screenEar, challenge: screenChallenge, road: screenRoad,
  answer: screenAnswer, dictation: screenDictation, pairs: screenPairs, missed: screenMissed, firsttext: screenFirstText, quicktest: screenQuickTest,
  search: screenSearch, dictionary: screenDictionary, word: screenWord,
  zero: id => (id ? Z.screenZeroLesson(id) : Z.screenZero()), middle: id => (id ? Z.screenZeroLesson(id) : screenMiddleList()), story: screenStories, talk: screenTalks,
  exam: screenExam, examfr: screenExamFr, almost: screenAlmost, repair: screenRepair, join: screenJoin, writeback: screenWriteback, mytexts: screenMyTexts, cando: screenCanDo, learners: screenLearners, ask: screenAsk, ladder: screenLadder, firstear: screenFirstear, reads: screenReadsteps, theme: screenTheme, long: screenLong, write: screenWrite, about: screenAbout, opinion: screenOpinion, recordings: screenRecordings, sets: screenSets, verbs: () => screenVerbs(), verb: screenVerbs, typing: screenTyping, charts: screenCharts, tricky: screenTricky, grammar: screenGrammar, lesson: screenLesson, drills: DR.screenDrills, drill: DR.screenDrill,
  game: screenGame, case: screenCase,
  real: V2.screenReal, shadow: V2.screenShadow, repeat: V2.screenRepeat, questions: V2.screenQuestions, record: V2.screenRecord,
};
// The main pages: here nothing is half done, so progress from another device may come in.
const quiet = () => !state.activeMock && /^#\/(today|practice|game|tests|progress|settings)?$/.test(location.hash || '#/') && !document.activeElement?.matches?.('input,textarea,select');
const plain = x => { try { return decodeURIComponent(x); } catch { return x; } };      // a lone % in an address
function route() {
  hushAside(); runCleanup(); takeNew(); shownDay = today();
  const [name, ...args] = (location.hash.replace(/^#\/?/, '') || 'today').split('/');
  if (state.activeMock && name !== 'mockrun') { location.hash = '#/mockrun'; return; }
  if (!Object.hasOwn(routes, name)) { location.replace('#/today'); return; }      // an old or mistyped address: the home page under its own name, with its tab lit
  document.body.dataset.mode = name === 'mockrun' ? 'exam' : ''; document.body.classList.toggle('finding', name === 'search' || name === 'dictionary');
  const was = view.firstChild, at = location.hash, wrong = e => { pageFault(e, name, was, at); };
  try { const r = (routes[name] || screenToday)(...args.map(plain)); if (r?.then) { waitFor(was, at, r); r.catch(wrong); } } catch (e) { wrong(e); }
  updateStreak();
}
// A page that needs one more file, on weak internet: say so instead of showing the page before, and offer a new try when nothing comes.
const AGAINBTN = '<button class="primary wide" data-retry>Try again</button>';
function waitFor(was, at, work) {
  const here = () => location.hash === at, empty = () => view.firstChild === was || view.textContent.trim().length < 20;
  const a = setTimeout(() => { if (here() && view.firstChild === was) render('One moment', '<p class="muted">Loading…</p>', { back: '#/today' }); }, 700);
  const b = setTimeout(() => { if (here() && empty()) render('One moment', `<div class="card" role="alert"><b>The internet is very slow here</b><p>This page needs one more file. Your progress is safe.</p>${AGAINBTN}</div>`, { back: '#/today' }); }, 12000);
  const end = () => { clearTimeout(a); clearTimeout(b); }; work.then(end, end);
}
document.addEventListener('click', e => { if (e.target.closest?.('[data-retry]')) route(); });
// A file of the app itself opens under its link: from the Home Screen of an iPhone there would be no way back from it.
document.addEventListener('click', async e => {
  const a = e.target.closest?.('a[data-here]'); if (!a) return; e.preventDefault(); const p = a.closest('p'), was = p.nextElementSibling; if (was?.matches('.here')) { was.remove(); return; }
  try {
    const r = await fetch(a.getAttribute('href')); if (!r.ok) throw 0; const t = await r.text(), box = document.createElement('div'); box.className = 'here';
    if (/\.html$/.test(a.getAttribute('href'))) { box.append(...new DOMParser().parseFromString(t, 'text/html').querySelectorAll('body > p, body > ul')); box.querySelectorAll('a').forEach(x => { x.target = '_blank'; x.rel = 'noopener'; }); } else { box.textContent = t; box.style.whiteSpace = 'pre-wrap'; }
    p.after(box);
  } catch { toast('This list needs the internet.'); }
});
// A page that cannot open says so, with a way out and a way to a repair. The rest of the app goes on. Everything that is saved stays.
function pageFault(e, name, was, at) {
  setTimeout(() => { throw e; });      // still a fault for the console and for the tests
  if (location.hash !== at) return;
  // The words of Chrome, Firefox and Safari for a file that did not arrive: then a newer version does not help, a new try does.
  const net = navigator.onLine === false || e?.name === 'TimeoutError' || /Failed to fetch|NetworkError|Load failed|network connection|timed out/i.test(e?.message || '');
  const note = net ? `<div class="card" role="alert"><b>This page needs the internet once</b><p>One file did not arrive. Your progress is safe. After that the page also opens without internet.</p>${AGAINBTN}</div>` : `<div class="card" id="stuck" role="alert"><b>${view.firstChild === was ? 'This page could not open' : 'Something on this page did not load'}</b><p>Your progress is safe. A newer version may have a repair.</p><button class="primary wide" data-newest>Get the newest version</button><p class="small muted">${esc(String(e?.message || e).slice(0, 140))}</p></div>`;
  if (net) render('TCF French', note, { back: '#/today' }); else if (view.firstChild === was) render('TCF French', note + (name === 'today' ? '<a class="btn wide" href="#/practice">Open the Library</a>' : '<a class="btn wide" href="#/today">Back to your path</a>'), name === 'today' ? {} : { back: '#/today' }); else view.insertAdjacentHTML('afterbegin', note);
}

// Shown on every page as long as the newest work is not stored on this device (store.js). It takes nothing away.
function sayFull() {
  let n = $('#full'); if (!n) { n = document.createElement('div'); n.id = 'full'; n.className = 'note'; n.setAttribute('role', 'alert'); view.before(n); n.innerHTML = '<b>Not saved on this device</b><p>Your newest work could not be stored. The storage for this app may be full. Nothing was deleted: keep the app open and download a backup, then free some space on the device.</p><button class="wide" id="fullbk">Download a backup</button>'; n.querySelector('button').onclick = exportBackup; }
  n.hidden = !storageFull();
}
// When an iPhone needs room it closes an app from the Home Screen that waits in the background, and opens it again at its first page. So the page is noted when the app goes
// to the back, and within the same 45 minutes the app opens there again, like other apps do. Only once: a page that breaks the app is not opened a second time.
const PAGE = 'tcf-french-page', AGAIN = 45 * 60000;
function keepPage() { document.addEventListener('visibilitychange', () => { if (document.hidden) put(PAGE, JSON.stringify({ h: location.hash, y: Math.round(window.scrollY || 0), at: Date.now() })); }); }
function samePage() {
  let p = null; try { p = JSON.parse(localStorage.getItem(PAGE)); localStorage.removeItem(PAGE); } catch { } const age = Date.now() - p?.at;
  if (!p || !(age >= 0 && age < AGAIN) || !/^#\/./.test(p.h) || p.h === '#/today' || !/^(#\/(today)?)?$/.test(location.hash) || performance.getEntriesByType?.('navigation')[0]?.type === 'reload') return;
  history.replaceState(null, '', '#/today'); history.pushState(null, '', p.h); if (p.y > 80) setTimeout(() => { if (location.hash === p.h && (window.scrollY || 0) < 9) window.scrollTo(0, p.y); }, 350);
}
let toldLate = 0;
// On an iPhone the app is seldom really closed: it sleeps and wakes up where it was, perhaps the next morning. So when it wakes up (and once a minute) it looks:
// is it another day? Then the plan, the days in a row and the words of today are drawn again, on a main page only. Was the last look for a new version long ago? Then it asks.
const LOOK = 30 * 60000; let shownDay = today(), looked = Date.now();
function wake() {
  if (document.visibilityState === 'hidden') return;
  if (Date.now() - looked > LOOK && navigator.onLine !== false) { looked = Date.now(); navigator.serviceWorker?.getRegistration().then(r => r?.update()).catch(() => { }); }
  if (today() !== shownDay) { updateStreak(); if (quiet()) { shownDay = today(); route(); } }
}
async function boot() {
  applyTheme();
  try {
    await loadContent();
  } catch (e) { view.innerHTML = `<div class="card">Could not load the study content. Connect to the internet once, then reopen the app.<button class="primary wide" data-newest style="margin-top:14px">Get the newest version</button><p class="small muted">${esc(e.message)}</p></div>`; return; }
  document.addEventListener('visibilitychange', wake); addEventListener('focus', wake); addEventListener('pageshow', wake); setInterval(wake, 60000);
  // An iPhone plays nothing by itself until a tap has started a sound. The first tap anywhere does that, so the words of a lesson can speak when they appear.
  const first = e => { if (!e.isTrusted || isSounding()) return; document.removeEventListener('click', first, true); unlock(); }; if (isIOS) document.addEventListener('click', first, true);
  setShown(() => { if (document.body.dataset.mode !== 'exam') warm([...view.querySelectorAll('[lang=fr]')].slice(0, 40).map(e => e.textContent.trim()).filter(t => t && t.length < 200).slice(0, 14)); });      // the French that stands on a page is heard at once
  countWords(wordQueueSize, wordQueue); addEventListener('hashchange', () => turnPage(route));
  initMock({ recordAnswer }); initLadder({ recordAnswer }); initReadsteps({ recordAnswer }); initLong({ recordAnswer }); initRecordings({ recordAnswer }); initSets({ learn: learnSet }); initTap(); setBuzz(); initIcons(); initSearch(); initTyping(); initKeys(); setMainAccent(state.settings.accent); setPace(state.settings.pace); setTeacher(state.settings.teacher);
  document.addEventListener('click', e => {
    const b = e.target.closest?.('[data-teacher]'); if (!b) return;
    state.settings.teacher = b.dataset.teacher; setTeacher(b.dataset.teacher); save(); stop();
    document.querySelectorAll('[data-teacher]').forEach(x => x.setAttribute('aria-pressed', x.dataset.teacher === b.dataset.teacher)); if ($('#teach')) $('#teach').value = b.dataset.teacher;
    document.getElementById('hear')?.click();
  });
  // Only the lines that changed, so an open list or a half-typed password stays as it is. In or out of the account is another page.
  const whoNow = () => sync.user?.uid || (sync.status === 'signed-out' ? 'out' : ''); let who = whoNow(); onSync(() => { const w = whoNow(), other = w !== who; who = w; if (!location.hash.startsWith('#/settings')) return; if (other || !$('#syncline')) { screenSettings(); return; } $('#syncline').textContent = syncWords(); const x = document.querySelector('[data-pane=account] .sub'); if (x) x.textContent = PANE.account(); });
  setCalm(quiet, () => { if (/^#\/(today|progress|settings)?$/.test(location.hash || '#/')) route(); }, () => { setTeacher(state.settings.teacher || 'w'); setMainAccent(state.settings.accent || 'qc'); applyTheme(); });      // the voice and the look chosen on the other device
  // Text copied from a PDF can hold é as two signs, e and its accent. It looks the same, but would count as a mistake and as one word more.
  document.addEventListener('input', e => {
    const b = e.target, v = b.value; if (e.isComposing || typeof v !== 'string' || !/[\u0300-\u036f]/.test(v) || !b.matches('textarea,input[type=text],input[type=search],input:not([type])')) return;
    const k = v.slice(0, b.selectionStart).normalize('NFC').length; b.value = v.normalize('NFC'); b.setSelectionRange(k, k);
  }, true);
  onFull(sayFull); onSave(updateStreak); startClock(); initCopies(); onSave(() => { setPace(state.settings.pace); showPace(); });      // also when the speed comes from another device
  if (window.speechSynthesis) speechSynthesis.addEventListener?.('voiceschanged', () => { if (location.hash.startsWith('#/settings')) screenSettings(); });
  if (isStandalone) { samePage(); keepPage(); }
  route();
  initSync();
  fetch('data/credits.html').then(r => r.text()).then(t => { C.credits = t; if (location.hash === '#/credits') screenCredits(); }).catch(() => { });      // nobody waits for the licences
  addEventListener('voice-late', () => { if (Date.now() - toldLate < 60000) return; toldLate = Date.now(); toast(navigator.onLine === false ? 'No internet: your device reads this one' : 'Weak internet: your device reads this one'); });
  setTimeout(() => { const L = stage() === 0 ? zeroLessons() : fromZero() ? middleLessons() : [], n = L.indexOf(stage() === 0 ? nextZero() : nextMiddle()); if (n >= 0) L.slice(n, n + 3).forEach(warmLesson); }, 20000);      // the next three lessons also open without internet
  setTimeout(savePictures, 90000);      // the pictures for later, without internet
  // A new version starts by itself, but not while someone is in a test or a lesson, writes, records or reads a result: then at the next page.
  if ('serviceWorker' in navigator) { let had = !!navigator.serviceWorker.controller; navigator.serviceWorker.register('sw.js').catch(() => {}); navigator.serviceWorker.addEventListener('controllerchange', () => { if (!had) { had = true; return; } const go = () => { if (!state.activeMock && !document.body.classList.contains('focus') && !document.querySelector('#view .fb, #view .fb-wait, #view .fb-bar:not([hidden]), #view [data-chk], #view .reclive, #view .live, #view textarea:focus')) location.reload(); }; addEventListener('hashchange', () => setTimeout(go, 700)); go(); }); }
}
boot();
