// The two-minute drill for the letters that are hard for the learner: G and J, H, R, U, Q (U first, because Q is k + U).
// It runs by itself like a teacher: small parts, time to say each one, then joined together, then many times.
// Sounds are real people at 0.7 speed. The app never judges how the learner speaks; it only asks what they hear.
import { state, save, today, dayRec, bump } from './store.js';
import { $, esc, render, onLeave, shuffle } from './ui.js';
import { icon } from './icons.js';
import { ding } from './ding.js';
import { saveRound, roundsOf } from './learn.js';
import { LETTERS, sound, halt, wait, keepClips } from './charts.js';

// A step: what to do, a hint, the sounds in order, what to show, the lips (wide, or closing to a circle).
const S = (show, text, hint, snd = [], lips = '') => ({ show, text, hint, snd, lips });
export const DRILL = [
  { id: 'GJ', name: 'G and J', loop: [['G', 'gé'], ['J', 'ji']], steps: [
    S('zh', 'Hum and say “zh”', 'The middle of the English word “measure”.', ['+zh']),
    S('zh + ay', 'Join them: G', 'G rhymes with “day”.', ['+zh', '+ay', 'gé']),
    S('zh + ee', 'Join them: J', 'J rhymes with “see”.', ['+zh', 'i', 'ji'])], ask: [['G', 'J'], ['J', 'G']] },
  { id: 'H', name: 'H', loop: [['H', 'ache']], steps: [
    S('ah', 'Open your mouth: “ah”', 'As in “father”.', ['a']),
    S('sh', 'Now “sh”', 'As in “fish”. Round your lips a little. It is not s.', ['+sh']),
    S('ah + sh', 'Join them: H', 'ahsh, आश्', ['a', '+sh', 'ache'])], ask: [['H', 'S']] },
  { id: 'R', name: 'R', loop: [['R', 'erre']], steps: [
    S('eh', 'Say “air”, but stop before the r', 'Only the start stays: “eh”.'),
    S('r', 'Gargle softly, without water', 'The tip of your tongue stays down. The sound comes from the throat.'),
    S('eh + r', 'Join them: R', 'Listen for the soft end.', ['erre'])], ask: [['R', 'L']] },
  { id: 'U', name: 'U', loop: [['U', 'u']], steps: [
    S('ee', 'Say “ee” and hold it', 'As in “see”.', ['i'], 'wide'),
    S('ee → ü', 'Tongue still. Push your lips into a small circle', 'Like a kiss. The sound changes by itself.', ['i', 'u'], 'close'),
    S('ü', 'Now start with the small circle', 'Say “ee” inside it. Not “oo”.', ['u'], 'round')], ask: [['U', 'I']] },
  { id: 'Q', name: 'Q', loop: [['Q', 'ku']], steps: [
    S('key', 'Say the English word “key”', 'Hold the end: “keeee”.', [], 'wide'),
    S('key → kü', 'Say it again, and push your lips into a small circle', 'Do not move your tongue.', ['u'], 'close'),
    S('k + ü', 'Join them: Q', 'Not “koo”. Lips in a circle from the start.', ['u', 'ku'], 'round')], ask: [['Q', 'K']] },
];
const byKey = Object.fromEntries(LETTERS.map(x => [x.k, x]));
export const trickyDone = () => roundsOf('tricky').some(r => r.date === today());
const PREF = 'tcf-french-tricky-slow'; const slowOn = () => { try { return localStorage.getItem(PREF) !== '0'; } catch { return true; } };
const mouth = l => (l ? `<svg class="dmouth ${l}" viewBox="0 0 120 70" role="img" aria-label="${l === 'wide' ? 'Lips wide, like a smile' : 'Lips in a small circle'}"><ellipse class="lip" cx="60" cy="35" rx="50" ry="17"/><ellipse class="gap" cx="60" cy="35" rx="38" ry="6"/></svg>` : '');

export function screenTricky() {
  const opt = { back: '#/charts', tab: 'practice' }; const hard = new Set(roundsOf('tricky').pop()?.hard || []);
  let at = 0, run = 0, right = 0, asked = 0, keep = false;
  const live = me => me === run; const halted = () => { run++; halt(); };
  const speed = () => (slowOn() ? .7 : 1);
  const top = i => `<ol class="dline" aria-label="Progress">${DRILL.map((d, k) => `<li class="${k < i ? 'ok' : k === i ? 'nx' : ''}">${d.id === 'GJ' ? 'G J' : d.id}</li>`).join('')}</ol>`;
  const turn = async (ms, me) => { const t = $('#turn'); if (t) { t.style.setProperty('--ms', ms + 'ms'); t.classList.remove('on'); t.offsetWidth; t.classList.add('on'); } await wait(ms); t?.classList.remove('on'); return live(me); };
  const card = (big, text, hint, extra = '') => { $('#card').innerHTML = `<div class="dbig" lang="fr">${esc(big)}</div>${extra}<h2>${esc(text)}</h2><p>${esc(hint)}</p>`; };

  const intro = () => {
    render('Tricky letters', `<section class="lead"><h2>Five sounds, two minutes</h2><p>It runs by itself. First listen, then say it out loud when you see “Your turn”. Every sound is built from small parts and joined at the end.</p>
      ${hard.size ? `<p>Last time these felt hard: <b>${DRILL.filter(d => hard.has(d.id)).map(d => d.name).join(', ')}</b>. You get more turns with them today.</p>` : ''}
      <p class="small muted">The sounds are real people. Nobody is marking how you speak.</p></section>
      <div class="dset"><div class="teacher" role="group" aria-label="Voice">${[['w', 'Woman'], ['m', 'Man']].map(([k, n]) => `<button data-teacher="${k}" aria-pressed="${(state.settings.teacher === 'm' ? 'm' : 'w') === k}">${n}</button>`).join('')}</div>
      <div class="teacher" role="group" aria-label="Speed of the sounds">${[['1', 'Slow, 0.7'], ['0', 'Normal']].map(([k, n]) => `<button data-slow="${k}" aria-pressed="${slowOn() === (k === '1')}">${n}</button>`).join('')}</div></div>
      <button class="primary wide startbtn" id="go">Start</button>`, opt);
    document.querySelectorAll('[data-slow]').forEach(b => b.onclick = () => { try { localStorage.setItem(PREF, b.dataset.slow); } catch { } document.querySelectorAll('[data-slow]').forEach(x => x.setAttribute('aria-pressed', x === b)); halted(); sound('gé', speed()); });
    $('#go').onclick = () => { at = 0; right = asked = 0; letter(); };
  };
  // One letter from start to end. "Again" and "Skip" both stop the running one first.
  const letter = async () => {
    halted(); const me = run, d = DRILL[at]; keep = false;
    render('Tricky letters', `${top(at)}<section class="learncard dcard"><div id="card"></div><div class="turn" id="turn"><i></i><span>Your turn</span></div></section>
      <div id="ask"></div><div class="navrow" id="nav"><button id="again">${icon('loop')} Again</button><button id="keep">Keep saying it</button><button class="primary" id="skip">Next</button></div>`, opt);
    $('#again').onclick = letter; $('#skip').onclick = next;
    $('#keep').onclick = () => (keep ? (keep = false, $('#keep').textContent = 'Keep saying it') : keepOn(d));
    for (const s of d.steps) {
      card(s.show, s.text, s.hint, mouth(s.lips)); await wait(1000); if (!live(me)) return;
      for (const [i, x] of s.snd.entries()) { if (i) { await wait(220); if (!live(me)) return; } await sound(x, speed()); if (!live(me)) return; }
      if (!await turn(s.snd.length ? 1900 : 2900, me)) return;
    }
    if (!await many(d, hard.has(d.id) ? 6 : d.loop.length > 1 ? 4 : 3, me)) return;
    question(d, d.ask.slice());
  };
  // The same sound many times, with a short gap to say it. keep = until the learner taps Enough.
  const many = async (d, n, me) => {
    for (let i = 0; keep || i < n; i++) {
      const [k, s] = d.loop[i % d.loop.length]; const x = byKey[k];
      card(k, 'Say it after me', `${x.en}, ${x.ne}`, mouth(d.steps.at(-1).lips)); $('#card .dbig').classList.add('beat');
      await sound(s, speed()); if (!live(me) || !await turn(keep ? 700 : 1150, me)) return false;
    }
    return true;
  };
  const keepOn = async d => { halted(); const me = run; keep = true; $('#ask').innerHTML = ''; $('#nav').hidden = false; $('#keep').textContent = 'Enough'; if (await many(d, 0, me)) question(d, d.ask.slice()); };
  // What do you hear? One question; for G and J two.
  const question = async (d, list) => {
    const q = list.shift(); if (!q) return next();
    halted(); const me = run; const want = q[0]; asked++; const play = () => { halt(); sound(byKey[want].snd, speed()); };
    $('#card').innerHTML = `<h2>Which one do you hear?</h2><div class="row hearrow"><button class="primary" id="hear">${icon('sound')} Listen again</button></div>`; $('#hear').onclick = play;
    $('#nav').hidden = true; $('#ask').innerHTML = `<div class="dpick">${shuffle(q).map(k => `<button class="pairbtn" data-k="${k}"><b lang="fr">${k}</b></button>`).join('')}</div>`; play();
    document.querySelectorAll('.dpick [data-k]').forEach(b => b.onclick = async () => {
      const ok = b.dataset.k === want; if (ok) right++; halt(); ding(ok); document.querySelectorAll('.dpick [data-k]').forEach(x => { x.disabled = true; if (x.dataset.k === want) x.classList.add('right'); }); if (!ok) b.classList.add('wrong');
      $('#card h2').textContent = ok ? 'Yes' : `It was ${want}: “${byKey[want].en}”`; if (!ok) { await wait(520); if (!live(me)) return; await sound(byKey[want].snd, speed()); } await wait(ok ? 750 : 900); if (live(me)) question(d, list);
    });
  };
  const next = () => { halted(); at++; if (at < DRILL.length) letter(); else finish(); };
  const finish = () => {
    saveRound('tricky', right, asked, { hard: [] }); const mine = roundsOf('tricky').pop(); dayRec(); bump('tricky'); save();
    render('Tricky letters', `<section class="lead center"><div class="bigicon">🎉</div><h2>Done for today</h2>${asked ? `<p>You heard the right letter ${right} of ${asked} times.</p>` : ''}<p>Which ones still feel hard to say? Tap them, and you get more turns with them next time.</p>
      <div class="dhard">${DRILL.map(d => `<button data-h="${d.id}" aria-pressed="false">${d.name}</button>`).join('')}</div></section><a class="btn primary wide startbtn" href="#/today">Back to the road</a><button class="wide btn2" id="more">Do it once more</button>`, opt);
    document.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); mine.hard = on ? [...mine.hard, b.dataset.h] : mine.hard.filter(x => x !== b.dataset.h); mine.at = Date.now(); hard.clear(); mine.hard.forEach(x => hard.add(x)); save(); });
    $('#more').onclick = () => { at = 0; right = asked = 0; letter(); };
  };
  onLeave(halted); intro(); keepClips(['+zh', '+ay', '+sh', 'gé', 'ji', 'i', 'a', 'ache', 'erre', 'u', 'ku', 'esse', 'elle', 'ka']);
}
